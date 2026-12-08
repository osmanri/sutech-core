"""The pitch deck source (docs/pitch/deck-src/deck7.js) must quote the study tables, not older numbers.

The deck is built from deck7.js by build_deck.py; this test reads the source, so it runs without
PowerPoint, Node or the network. When the study is recomputed, this test says which slide to fix.
"""
import csv
import json
import os
import re
import unittest

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, "docs", "pitch", "deck-src")
RESULTS = os.path.join(ROOT, "research", "results")
COMBOS = [("cotton", "drip"), ("cotton", "furrow"), ("corn", "drip"), ("corn", "furrow")]   # chart order on slide 8


def read(name):
    with open(os.path.join(SRC, name), encoding="utf-8") as f:
        return f.read()


def rows(name):
    with open(os.path.join(RESULTS, name), encoding="utf-8") as f:
        return list(csv.DictReader(f))


class PitchDeckNumbers(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.deck = read("deck7.js")
        summary = {(r["crop"], r["method"], r["strategy"]): r for r in rows("simulation_summary.csv")}
        cls.best = [summary[(c, m, "calendar_best")] for c, m in COMBOS]
        cls.sutech = [summary[(c, m, "sutech")] for c, m in COMBOS]

    def chart(self, series):
        m = re.search(r"name: '" + series + r"', labels: \[[^\]]*\], values: \[([^\]]*)\]", self.deck)
        self.assertIsNotNone(m, f"chart series {series} not found")
        return [int(v) for v in m.group(1).split(",")]

    def test_chart_values_equal_the_study_table(self):
        self.assertEqual(self.chart("Su-Tech"), [round(float(r["water_m3_ha"])) for r in self.sutech])
        self.assertEqual(self.chart("Лучший график"), [round(float(r["water_m3_ha"])) for r in self.best])

    def test_headline_range_and_worst_season(self):
        savings = [-float(r["sutech_vs_this_pct"]) for r in self.best]
        worst = [-float(r["pair_max"]) for r in self.best]
        self.assertIn(f"'−{round(min(savings))}–{round(max(savings))}%'", self.deck)
        self.assertIn(f"худший сезон: {round(min(worst))}–{round(max(worst))}%", self.deck)
        self.assertTrue(all(r["sutech_less_water_in"] == "25" for r in self.best), "slide says 25 of 25 seasons")

    def test_soils_and_planting_dates_range(self):
        s = [float(r["saving_pct"]) for r in rows("robustness.csv")]
        self.assertIn(f"3 даты посева: {round(min(s))}–{round(max(s))}%", self.deck)

    def test_benefit_slide_water_per_hectare(self):
        su, best = round(float(self.sutech[0]["water_m3_ha"])), round(float(self.best[0]["water_m3_ha"]))
        group = lambda n: f"{n:,}".replace(",", " ")          # 10357 -> "10 357", as written on the slide
        self.assertIn(f"'−{group(round(best - su, -2))} м³'", self.deck)
        self.assertIn(f"хлопок, капля: {group(su)} вместо {group(best)} м³/га", self.deck)

    def test_no_numbers_from_the_old_engine_or_placeholders(self):
        for stale in ("11321", "15117", "9039", "10709", "15–28", "−15–28", "[__%]", "73', {", "14–17%", "Пилот: 5 хозяйств", "drops-duo", "'фото стенда'"):
            self.assertFalse(stale in self.deck, stale)

    def test_every_cited_source_is_listed(self):
        cited = set(re.findall(r"\[(\d)\]", self.deck))
        listed = set(re.findall(r"\['\[(\d)\] ", self.deck))
        self.assertTrue(cited, "slides cite sources as [n]")
        self.assertEqual(cited, listed)

    def test_photo_credits_come_from_photos_json(self):
        photos = json.loads(read("photos.json"))
        for p in photos:
            self.assertIn(p["license"], {"CC0", "CC BY 2.0", "CC BY 4.0", "CC BY-SA 4.0"})
            self.assertTrue(p["file"].startswith("File:"))
        used = set(re.findall(r"by\('(\w+)'\)", self.deck)) | set(re.findall(r"photo: '(\w+)'", self.deck))
        self.assertLessEqual(used - {"split"}, {p["name"] for p in photos})


class GreenhouseDeckNumbers(unittest.TestCase):
    def test_greenhouse_deck_uses_current_engine_numbers(self):
        src = read("greenhouse-en.cjs")
        self.assertNotIn("15–28", src)           # fao56.6 figure, replaced on 8 December 2026
        self.assertIn("19–31%", src)
        self.assertIn("not field measurements", src)


if __name__ == "__main__":
    unittest.main()
