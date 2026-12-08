import unittest

from research import et0_crosscheck as c


class ET0CrosscheckTests(unittest.TestCase):
    def test_every_location_season_is_compared(self):
        rows = c.build()
        self.assertEqual(len(rows), 25)
        for r in rows:
            for key in ("pm", "pm_u2_2", "hargreaves"):
                self.assertGreater(r[key], 0)


if __name__ == "__main__":
    unittest.main()
