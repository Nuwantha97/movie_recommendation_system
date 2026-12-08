import unittest

from app.api.movies import search_movies
from app.db.pool import close_pool, open_pool
from app.db.queries import search_tags
from app.schemas import RecommendRequest
from app.services.recommender import retrieve_and_rank


class TestCatalogSearch(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.pool = open_pool()
        cls.addClassCleanup(close_pool)

    def test_title_and_optional_year(self):
        cases = (
            ("Up", "Up", 2009), (" Up   2009 ", "Up", 2009),
            ("inception 2010", "Inception", 2010),
            ("AI 2001", "A.I. Artificial Intelligence", 2001),
            ("Blade Runner 2049", "Blade Runner 2049", 2017),
        )
        for query, title, year in cases:
            with self.subTest(query=query):
                rows = search_movies(q=query, limit=20, pool=self.pool)
                self.assertIn((title, year), [(r["title"], r["year"]) for r in rows])
                if query.strip().endswith(("2001", "2009", "2010")):
                    self.assertEqual((rows[0]["title"], rows[0]["year"]), (title, year))
                    self.assertTrue(all(r["year"] == year for r in rows))
        for query in ("U", " U 2009 "):
            self.assertEqual(search_movies(q=query, limit=20, pool=self.pool), [])

    def test_multi_category_tag_lookup_matches_each_category(self):
        categories = ["keywords", "director", "cast_members", "keywords"]
        for query in ("heis", "heist"):
            with self.subTest(query=query):
                expected = [
                    row
                    for tag_type in categories
                    for row in search_tags(self.pool, query, [tag_type], 5)
                ]
                self.assertTrue(expected)
                self.assertEqual(search_tags(self.pool, query, categories, 5), expected)

    def test_catalog_only_director_respects_filters(self):
        tag = {"tag_type": "director", "name": "강경화"}
        plot = "A family searches for missing memories in a small coastal town."
        search = RecommendRequest(plot_text=plot, tags=[tag], tag_weight=1.0)
        matches = retrieve_and_rank(search)["ranked"]
        movie = next(r for r in matches if r["movie_id"] == 1115566)
        self.assertEqual(movie["tag_score"], 1)
        self.assertEqual(movie["final_score"], 1)
        filtered = RecommendRequest(plot_text=plot, tags=[tag], tag_weight=1.0, original_language=["en"])
        self.assertNotIn(1115566, [r["movie_id"] for r in retrieve_and_rank(filtered)["ranked"]])
