import asyncio
import unittest
from collections import defaultdict
from unittest.mock import AsyncMock, patch

from chromadb.errors import InternalError as ChromaInternalError
from fastapi.testclient import TestClient

from app.config import settings
from app.main import app


class TestExplanationPages(unittest.TestCase):
    def test_allowed_origin_can_read_overlapping_custom_pages(self):
        entry = {
            "ranked": [{"movie_id": i} for i in range(12)],
            "explanations": {}, "locks": defaultdict(asyncio.Lock),
            "query": None, "req": None,
        }
        url = "/api/recommend/custom-test/explanations"
        client = TestClient(app, base_url="http://localhost")
        self.addCleanup(client.close)
        preflight = client.options(url, headers={
            "Origin": settings.cors_origins[0],
            "Access-Control-Request-Method": "GET",
            "Access-Control-Request-Headers": "cache-control,pragma",
        })
        self.assertEqual(preflight.status_code, 200)

        def explain(rows, *_):
            return {r["movie_id"]: str(r["movie_id"]) for r in rows}

        with (
            patch("app.api.recommend.paging.get", return_value=entry),
            patch("app.api.recommend.queries.get_movies", side_effect=lambda ids: dict.fromkeys(ids)),
            patch("app.api.recommend.explain.explain", new_callable=AsyncMock, side_effect=explain) as llm,
        ):
            for offset in (5, 7):
                response = client.get(url, params={"offset": offset, "limit": 5})
                self.assertEqual(response.status_code, 200)
                self.assertEqual(response.json()["explanations"], {str(i): str(i) for i in range(offset, offset + 5)})
            self.assertEqual([len(call.args[0]) for call in llm.await_args_list], [5, 2])


class TestRecommendationErrors(unittest.TestCase):
    def test_allowed_origin_receives_chroma_503_and_unhandled_500(self):
        client = TestClient(app, base_url="http://localhost", raise_server_exceptions=False)
        self.addCleanup(client.close)
        origin = settings.cors_origins[0]
        body = {"tag_weight": 0.5, "top_n": 20, "movie_ids": [984586]}
        preflight = client.options("/api/recommend", headers={
            "Origin": origin,
            "Access-Control-Request-Method": "POST",
            "Access-Control-Request-Headers": "content-type",
        })
        self.assertEqual(preflight.status_code, 200)
        self.assertEqual(preflight.headers["Access-Control-Allow-Origin"], origin)

        with (
            patch("app.api.recommend.paging.get", return_value=None),
            patch("app.api.recommend.recommender.retrieve_and_rank",
                  side_effect=ChromaInternalError("Error getting embedding")),
        ):
            response = client.post("/api/recommend", json=body, headers={"Origin": origin})
            self.assertEqual(response.status_code, 503)
            self.assertEqual(response.json(), {"detail": "Movie recommendations are temporarily unavailable."})
            self.assertEqual(response.headers["Cache-Control"], "no-store")
            self.assertEqual(response.headers["Access-Control-Allow-Origin"], origin)

        with (
            patch("app.api.recommend.paging.get", return_value=None),
            patch("app.api.recommend.recommender.retrieve_and_rank", side_effect=RuntimeError),
        ):
            response = client.post("/api/recommend", json=body, headers={"Origin": origin})
            self.assertEqual(response.status_code, 500)
            self.assertEqual(response.headers["Access-Control-Allow-Origin"], origin)
            self.assertIn("Origin", response.headers["Vary"])

            response = client.post("/api/recommend", json=body, headers={"Origin": "https://unlisted.invalid"})
            self.assertEqual(response.status_code, 500)
            self.assertNotIn("Access-Control-Allow-Origin", response.headers)
