"""Exercise release decisions without AWS credentials or a running database."""
import hashlib
import json
import os
from pathlib import Path
import struct
from tempfile import TemporaryDirectory
import unittest
from unittest.mock import MagicMock, patch

import cloudflare
import sync

load_persisted_state = sync.load_state
original_start_and_check = sync.start_and_check


class ArtifactTests(unittest.TestCase):
    def setUp(self):
        self.root = Path(self.enterContext(TemporaryDirectory()))
        data = self.root / 'data'
        self.assets = data / 'assets'
        artifacts = self.assets / 'artifacts-hash'
        artifacts.mkdir(parents=True)
        (artifacts / 'tag_matrix.npz').touch()
        (self.root / '.dvc').mkdir()
        self.chroma = self.root / 'backend/chroma_data.dvc'
        self.chroma.parent.mkdir()
        self.model = self.root / 'backend/artifacts/v1.dvc'
        self.model.parent.mkdir()
        self.backup = self.root / 'database/moviedb.sql.gz.dvc'
        self.backup.parent.mkdir()
        self.secrets = dict(DAGSHUB_TOKEN='token')
        self.release = dict(artifact_md5='artifacts-hash', chroma_md5='chroma-hash')
        self.pulled_vectors = bytes(40)
        self.pulled_backup = None
        self.enterContext(patch.multiple(sync, ROOT=self.root, DATA=data, CHROMA_DVC=self.chroma,
                                         ARTIFACT_DVC=self.model, BACKUP_DVC=self.backup))
        self.command = self.enterContext(patch.object(sync, 'call', side_effect=self.run_dvc))

    def write_snapshot(self, path, vector_bytes):
        segment = path / '4f0d37ab-f458-4563-a2a0-cd117a40fc63'
        segment.mkdir(parents=True)
        (path / 'chroma.sqlite3').touch()
        (segment / 'header.bin').write_bytes(
            struct.pack('<i6QiI3QdQ', 1, 0, 10, 2, 20, 12, 4, 0, 0, 16, 32, 16, 0.36, 100)
        )
        (segment / 'length.bin').write_bytes(struct.pack('<2f', 1.0, 1.0))
        for name in ('index_metadata.pickle', 'link_lists.bin'):
            (segment / name).touch()
        (segment / 'data_level0.bin').write_bytes(bytes(vector_bytes))
        return segment

    def write_dvc_manifest(self, pointer):
        checkout = pointer.with_suffix('')
        entries = [{'relpath': path.relative_to(checkout).as_posix(),
                    'md5': hashlib.md5(path.read_bytes()).hexdigest()}
                   for path in sorted(checkout.rglob('*')) if path.is_file()]
        manifest = json.dumps(entries).encode('utf-8')
        digest = hashlib.md5(manifest).hexdigest()
        cache = self.root / '.dvc/cache/files/md5' / digest[:2]
        cache.mkdir(parents=True, exist_ok=True)
        (cache / f'{digest[2:]}.dir').write_bytes(manifest)
        pointer.write_text(f'outs:\n- md5: {digest}.dir\n')

    def run_dvc(self, cmd, *, env=None):
        if 'pull' not in cmd:
            self.assertEqual(cmd[3:], ['config', '--local', 'cache.type', 'copy'])
            (self.root / '.dvc/config.local').touch()
            return
        options = cmd[cmd.index('pull') + 1:]
        self.assertEqual(options[:3], ['--force', '-r', 'origin-s3'])
        self.assertEqual(env['AWS_ACCESS_KEY_ID'], 'token')
        self.assertEqual(env['AWS_SECRET_ACCESS_KEY'], 'token')
        self.assertNotIn('AWS_SESSION_TOKEN', env)
        self.assertNotIn('AWS_SECURITY_TOKEN', env)
        self.assertNotIn('token', cmd)
        for path in options[3:]:
            pointer = self.root / path
            checkout = pointer.with_suffix('')
            if pointer == self.chroma:
                segment = self.write_snapshot(checkout, 40)
                self.write_dvc_manifest(pointer)
                (segment / 'data_level0.bin').write_bytes(self.pulled_vectors)
            elif pointer == self.model:
                checkout.mkdir()
                (checkout / 'tag_matrix.npz').write_bytes(b'tag matrix')
                self.write_dvc_manifest(pointer)
            else:
                self.assertEqual(pointer, self.backup)
                self.assertIsNotNone(self.pulled_backup)
                expected = hashlib.md5(b'postgres').hexdigest()
                pointer.write_text(f'outs:\n- md5: {expected}\n')
                checkout.write_bytes(self.pulled_backup)

    def test_chroma_update_downloads_only_changed_pointer_and_reuses_artifacts(self):
        with patch.dict(os.environ, AWS_ACCESS_KEY_ID='ec2-access-key', AWS_SESSION_TOKEN='ec2-session'):
            sync.prepare_assets({'DAGSHUB_TOKEN': 'token'}, self.release, False)
            self.assertEqual(os.environ['AWS_ACCESS_KEY_ID'], 'ec2-access-key')
            self.assertEqual(os.environ['AWS_SESSION_TOKEN'], 'ec2-session')
        self.assertIsNone(sync.chroma_snapshot_error(self.assets / 'chroma-hash'))
        self.assertFalse((self.root / '.dvc/config.local').exists())
        self.command.reset_mock()
        sync.prepare_assets({}, self.release, False)
        self.command.assert_not_called()

    def test_truncated_mounted_snapshot_gets_a_complete_replacement_at_a_new_path(self):
        old = self.assets / 'chroma-hash'
        self.write_snapshot(old, 21)
        sync.prepare_assets(self.secrets, self.release, False)
        new = self.assets / sync.chroma_asset(self.release)
        self.assertNotEqual(old, new)
        self.assertIn('is truncated', sync.chroma_snapshot_error(old))
        self.assertIsNone(sync.chroma_snapshot_error(new))
        self.command.reset_mock()
        sync.prepare_assets({}, self.release, False)
        self.command.assert_not_called()

    def test_truncated_download_is_rejected_before_it_can_replace_the_mount(self):
        old = self.assets / 'chroma-hash'
        self.write_snapshot(old, 21)
        self.pulled_vectors = bytes(19)
        with self.assertRaisesRegex(RuntimeError, 'Invalid Chroma snapshot from DVC.*truncated'):
            sync.prepare_assets(self.secrets, self.release, False)
        self.assertEqual(sync.chroma_asset(self.release), old.name)
        self.assertEqual(list(self.assets.glob('chroma-hash*')), [old])

    def test_header_with_only_the_52_byte_prefix_is_rejected(self):
        snapshot = self.assets / 'chroma-hash'
        segment = self.write_snapshot(snapshot, 40)
        header = segment / 'header.bin'
        header.write_bytes(header.read_bytes()[:52])
        self.assertIn('incomplete header.bin', sync.chroma_snapshot_error(snapshot))

    def test_length_file_shorter_than_one_float_per_vector_is_rejected(self):
        snapshot = self.assets / 'chroma-hash'
        segment = self.write_snapshot(snapshot, 40)
        (segment / 'length.bin').write_bytes(bytes(7))
        self.assertIn('length.bin is truncated (7 of 8 bytes)', sync.chroma_snapshot_error(snapshot))

    def test_same_size_corruption_fails_checksum_verification_before_mounting_chroma(self):
        self.pulled_vectors = b'\x01' + bytes(39)
        with self.assertRaisesRegex(RuntimeError, r'DVC checksum mismatch for .*data_level0\.bin'):
            sync.prepare_assets(self.secrets, self.release, False)
        self.assertFalse((self.assets / 'chroma-hash').exists())

    def test_backup_checksum_failure_prevents_publishing_verified_chroma(self):
        self.pulled_backup = b'corrupted'
        with self.assertRaisesRegex(RuntimeError, r'DVC checksum mismatch for .*moviedb\.sql\.gz'):
            sync.prepare_assets(self.secrets, self.release, True)
        self.assertFalse((self.assets / 'chroma-hash').exists())

    def test_initial_release_pulls_all_three_snapshots_together_from_s3(self):
        self.release['artifact_md5'] = 'new-artifacts-hash'
        self.pulled_backup = b'postgres'
        sync.prepare_assets(self.secrets, self.release, True)
        pulls = [call.args[0] for call in self.command.call_args_list if 'pull' in call.args[0]]
        self.assertEqual(len(pulls), 1)
        self.assertEqual(pulls[0][3:], ['pull', '--force', '-r', 'origin-s3', *(
            str(pointer.relative_to(self.root)) for pointer in (self.model, self.chroma, self.backup)
        )])
        self.assertEqual((self.assets / 'new-artifacts-hash/tag_matrix.npz').read_bytes(), b'tag matrix')
        self.assertIsNone(sync.chroma_snapshot_error(self.assets / 'chroma-hash'))
        self.assertEqual(self.backup.with_suffix('').read_bytes(), self.pulled_backup)

    def test_catalog_update_pulls_only_backup_from_s3_if_both_other_assets_are_healthy(self):
        self.write_snapshot(self.assets / 'chroma-hash', 40)
        self.pulled_backup = b'postgres'
        sync.prepare_assets(self.secrets, self.release, True)
        self.assertEqual(self.command.call_args.args[0][3:], [
            'pull', '--force', '-r', 'origin-s3', str(self.backup.relative_to(self.root))
        ])


class CloudflareTests(unittest.TestCase):
    def test_first_deploy_uses_assigned_pages_domain_and_creates_api_record(self):
        with TemporaryDirectory() as tmp:
            envfile = Path(tmp) / 'env'
            env = dict(GITHUB_ENV=str(envfile), PAGES_PROJECT='movies', CLOUDFLARE_ACCOUNT_ID='account',
                       CLOUDFLARE_ZONE_ID='zone', VITE_API_BASE='https://api.example.com/api',
                       FRONTEND_ORIGIN='', EC2_PUBLIC_IP='192.0.2.1')
            project = dict(production_branch='main', subdomain='movies-abc.pages.dev')
            with patch.dict(os.environ, env), patch.object(cloudflare, 'api',
                                                          side_effect=[None, project, [], {}]) as api:
                cloudflare.main()
            self.assertIn('FRONTEND_ORIGIN=https://movies-abc.pages.dev', envfile.read_text())
            path, method, record = api.call_args.args
            self.assertEqual((path, method), ('zones/zone/dns_records', 'POST'))
            self.assertEqual(record['name'], 'api.example.com')
            self.assertFalse(record['proxied'])


class DeploymentTests(unittest.TestCase):
    def setUp(self):
        self.secrets = dict(RDS_APP_PASSWORD='pw', RDS_APP_USER='app_ro', RDS_PORT='5432',
                            RDS_HOST='db.example', GEMINI_API_KEY='key')
        self.enterContext(patch.dict(os.environ, RELEASE_SHA='a' * 40,
                                     SITE_ADDRESS='api.example', CORS_ORIGINS='["https://ui.example"]'))
        self.old = dict(active_db=sync.SLOTS[0], backup_md5=sync.dvc_md5(sync.BACKUP_DVC),
                        artifact_md5='1' * 32 + '.dir', chroma_md5='2' * 32 + '.dir',
                        git_sha='b' * 40, app_password_sha256=hashlib.sha256(b'pw').hexdigest())
        mocks = ['load_state', 'save_state', 'prepare_assets', 'provision_role', 'restore_dump',
                 'validate_database', 'setup_app_grants', 'call', 'start_and_check', 'rollback',
                 'cleanup']
        for name in mocks:
            setattr(self, name, self.enterContext(patch.object(sync, name)))
        self.conn = MagicMock()
        self.enterContext(patch.object(sync.subprocess, 'run', return_value=MagicMock(returncode=1)))
        self.backup = self.enterContext(patch.object(sync, 'BACKUP'))

    def test_origin_settings_and_health_check_follow_the_saved_release(self):
        for site, caddyfile, protocol, port in [
            ('http://dist.cloudfront.net', 'Caddyfile.cloudfront', 'http', 80),
            ('api.example', 'Caddyfile', 'https', 443),
        ]:
            with self.subTest(site=site):
                env = sync.compose_env(self.secrets, {**self.old, 'site': site})
                host = site.removeprefix('http://')
                self.assertEqual(env['CADDYFILE'], caddyfile)
                self.assertIn(f'"{host}"', env['ALLOWED_HOSTS'])
                with patch.object(sync.subprocess, 'run', return_value=MagicMock(returncode=0)):
                    original_start_and_check(sync.ROOT, env)
                args = self.call.call_args.args[0]
                self.assertIn(f'{host}:{port}:127.0.0.1', args)
                self.assertEqual(args[-1], f'{protocol}://{host}/health')

    def test_initial_import_promotes_only_after_health(self):
        self.load_state.return_value = {}
        self.start_and_check.side_effect = lambda *args: self.assertIn(
            'pending', self.save_state.call_args.args[1])
        sync.deploy(self.conn, self.secrets)
        self.restore_dump.assert_called_once_with(self.secrets, sync.SLOTS[0])
        self.assertEqual(self.save_state.call_args.args[1]['active_db'], sync.SLOTS[0])

    def test_model_update_keeps_database_and_selects_new_assets(self):
        self.load_state.return_value = self.old
        sync.deploy(self.conn, self.secrets)
        self.restore_dump.assert_not_called()
        _, candidate, restore = self.prepare_assets.call_args.args
        self.assertFalse(restore)
        self.assertEqual(candidate['active_db'], self.old['active_db'])
        self.assertEqual(candidate['chroma_md5'], sync.dvc_md5(sync.CHROMA_DVC))

    def test_deploy_mounts_the_repaired_asset_and_reuses_it_on_the_next_release(self):
        self.old['chroma_md5'] = sync.dvc_md5(sync.CHROMA_DVC)
        self.old['chroma_asset'] = self.old['chroma_md5'] + '-' + '3' * 32
        self.load_state.return_value = self.old
        repaired = self.old['chroma_md5'] + '-' + '4' * 32

        def prepare(secrets, candidate, restore):
            self.assertEqual(candidate['chroma_asset'], self.old['chroma_asset'])
            candidate['chroma_asset'] = repaired

        self.prepare_assets.side_effect = prepare
        sync.deploy(self.conn, self.secrets)
        self.assertEqual(Path(self.start_and_check.call_args.args[1]['CHROMA_PATH']).name, repaired)
        self.assertEqual(self.save_state.call_args.args[1]['chroma_asset'], repaired)

    def test_changed_dump_and_failed_health_roll_back(self):
        self.old['backup_md5'] = '0' * 32
        self.load_state.return_value = self.old
        self.start_and_check.side_effect = RuntimeError('failed health check')
        with self.assertRaisesRegex(RuntimeError, 'failed health'):
            sync.deploy(self.conn, self.secrets)
        self.restore_dump.assert_called_once_with(self.secrets, sync.SLOTS[1])
        self.rollback.assert_called_once()
        self.assertEqual(self.save_state.call_args.args[1], self.old)
        self.cleanup.assert_not_called()

    def test_interrupted_cutover_is_reconciled_before_restore(self):
        self.load_state.return_value = {**self.old, 'pending': dict(self.old)}
        sync.deploy(self.conn, self.secrets)
        self.rollback.assert_called_once()
        self.assertNotIn('pending', self.save_state.call_args_list[0].args[1])

    def test_unmanaged_slot_without_state_is_preserved(self):
        self.conn.execute.return_value.fetchone.return_value = None
        with TemporaryDirectory() as tmp, patch.object(sync, 'DATA', Path(tmp)), \
             patch.object(sync, 'database_exists', return_value=True):
            with self.assertRaisesRegex(RuntimeError, 'no matching deployment record'):
                load_persisted_state(self.conn, self.secrets)
        self.save_state.assert_not_called()


if __name__ == '__main__':
    unittest.main()
