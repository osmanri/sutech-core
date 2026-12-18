"""Seasonal ET0 comparison NASA POWER vs Open-Meteo (research/et0_openmeteo.py), cached data only."""
import json
import tempfile
import unittest
from datetime import date, timedelta
from pathlib import Path
from unittest import mock

import research.et0_openmeteo as om


class OpenMeteoSeason(unittest.TestCase):
    def test_season_sum_takes_195_days_from_1_may(self):
        start = date(2023, 1, 1)
        days = [(start + timedelta(days=i)).isoformat() for i in range(365)]
        with tempfile.TemporaryDirectory() as d:
            Path(d, "X_2023.json").write_text(json.dumps({"daily": {"time": days, "et0_fao_evapotranspiration": [2.0] * 365}}), encoding="utf-8")
            with mock.patch.object(om, "WEATHER_DIR", Path(d)):
                self.assertAlmostEqual(om.openmeteo_season("X", 2023), 2.0 * om.SEASON_DAYS)

    def test_gap_in_the_season_is_an_error_not_a_zero(self):
        days = [(date(2023, 1, 1) + timedelta(days=i)).isoformat() for i in range(365)]
        et0 = [2.0] * 365
        et0[150] = None                                  # 31 May
        with tempfile.TemporaryDirectory() as d:
            Path(d, "X_2023.json").write_text(json.dumps({"daily": {"time": days, "et0_fao_evapotranspiration": et0}}), encoding="utf-8")
            with mock.patch.object(om, "WEATHER_DIR", Path(d)), self.assertRaises(ValueError):
                om.openmeteo_season("X", 2023)

    def test_cached_seasons_match_the_published_table(self):
        rows = om.build()
        self.assertEqual(len(rows), 25)
        text = om.OUT.read_text(encoding="utf-8")
        for r in rows:
            self.assertIn(f"| {r['location']} | {r['year']} | {r['power_pm']:.0f} | {r['openmeteo']:.0f} | {r['ratio']:.2f} |", text)
        # the finding quoted in research/README.md and docs/LIMITATIONS.md: Open-Meteo is lower, at most by about 18 %
        self.assertTrue(all(0.8 < r["ratio"] < 1.06 for r in rows))


if __name__ == "__main__":
    unittest.main()
