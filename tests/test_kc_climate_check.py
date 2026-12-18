import unittest

from research import kc_climate_check as k


class KcClimateCheckTests(unittest.TestCase):
    def test_equation_62_reference_values(self):
        # FAO-56 eq. 62 with u2 = 2 and RHmin = 45 adds nothing; with u2 = 4, RHmin = 20 and h = 3 m it adds 0.08 + 0.10 = 0.18
        self.assertAlmostEqual(k.correction(2.0, 45.0, 3.0), 0.0, places=9)
        self.assertAlmostEqual(k.correction(4.0, 20.0, 3.0), 0.18, places=9)

    def test_limits_follow_the_book_ranges(self):
        self.assertAlmostEqual(k.correction(10.0, 5.0, 3.0), k.correction(6.0, 20.0, 3.0), places=9)

    def test_every_location_season_is_covered(self):
        rows = k.build()
        self.assertEqual(len(rows), 50)
        for r in rows:
            self.assertGreater(r["inc"], 0)


if __name__ == "__main__":
    unittest.main()
