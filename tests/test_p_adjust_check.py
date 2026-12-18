import unittest

from research import p_adjust_check as pc
from research.simulate import run_season, sutech_decider, truth_differs, season_weather, fetch_power, apply_study_engine


class PAdjustTests(unittest.TestCase):
    def test_footnote_reference_values(self):
        # FAO-56 Table 22 footnote: p = p_table + 0.04 (5 - ETc); at ETc = 5 mm/day nothing changes
        self.assertAlmostEqual(pc.adjusted_p(0.65, 5.0), 0.65, places=9)
        self.assertAlmostEqual(pc.adjusted_p(0.55, 8.0), 0.43, places=9)
        self.assertAlmostEqual(pc.adjusted_p(0.55, 2.0), 0.67, places=9)

    def test_limits(self):
        self.assertEqual(pc.adjusted_p(0.55, 30.0), 0.1)
        self.assertEqual(pc.adjusted_p(0.7, 0.0), 0.8)

    def test_every_location_season_is_covered_and_lowers_p(self):
        rows = pc.build()
        self.assertEqual(len(rows), 50)
        for r in rows:
            self.assertLessEqual(r["p_adj"], r["p_table"] + 1e-9)  # study weather: ETc above 5 mm/day in the mid season

    def test_neutral_p_mult_changes_nothing(self):
        apply_study_engine()
        w = season_weather(fetch_power("Turkestan", 43.30, 68.25, 2023), "cotton", 2023)
        def run(**kw):
            with truth_differs(**kw):
                d, _ = sutech_decider("cotton", "loam", "drip")
                s = run_season("cotton", "loam", "drip", w, d)
            return s.gross_mm, s.stress_days, s.eta
        self.assertEqual(run(), run(p_mult=1.0))
        self.assertGreaterEqual(run(p_mult=0.6)[1], run()[1])  # a lower real p cannot give fewer stress days


if __name__ == "__main__":
    unittest.main()
