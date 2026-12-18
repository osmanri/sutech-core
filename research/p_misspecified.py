"""Su-Tech against the strongest calendar when the REAL depletion fraction p is lower than the bot's.

research/p_adjust_check.py shows that on the study weather the FAO-56 Table 22 footnote would lower p below the
tabulated value the bot uses (mid-season ETc well above 5 mm/day). Here the real field has
  p_real = p_bot x p_mult,   p_mult = mean adjusted p / table p of the crop (from p_adjust_check)
while Su-Tech keeps deciding with the tabulated p. Same method as research/misspecified.py: the best equal-yield
calendar is searched on the REAL field; Su-Tech is run without a soil check and with the weekly three-level check.
The weather is reanalysis (ET0 probably high, see et0_crosscheck.py), so this is a stress test, not a prediction.
Run: python -m research.p_misspecified  ->  research/results/p_misspecified.{csv,md}
"""
from __future__ import annotations

import csv
import random
from statistics import mean

from bot.crops_data import CROPS
from research import p_adjust_check
from research.misspecified import CHECK_EVERY
from research.simulate import (apply_study_engine, KY, LOCATIONS, ROOT, YEARS, best_safe_calendar, calendar_decider, fetch_power,
                               mean_daily_demand, run_season, season_weather, sutech_decider, truth_differs)


def p_multipliers() -> dict[str, float]:
    rows = p_adjust_check.build()
    return {c: mean(r["p_adj"] for r in rows if r["crop"] == c) / CROPS[c][0] for c in ("cotton", "corn")}


def run(soil: str = "loam", methods=("drip", "furrow")) -> list[dict]:
    mult, rows = p_multipliers(), []
    for crop in ("cotton", "corn"):
        for scenario, pm in (("p_as_in_model", 1.0), ("p_real_lower", mult[crop])):
            with truth_differs(p_mult=pm):
                for method in methods:
                    for loc, (lat, lon) in LOCATIONS.items():
                        seasons = {y: season_weather(fetch_power(loc, lat, lon, y), crop, y) for y in YEARS}
                        demand = mean_daily_demand(crop, soil, method, list(seasons.values()))
                        n, m = best_safe_calendar(crop, soil, method, list(seasons.values()), demand)
                        for y, w in seasons.items():
                            cal = run_season(crop, soil, method, w, calendar_decider(n, demand * n * m))
                            for name, check in (("sutech_no_check", None), ("sutech_weekly_check", CHECK_EVERY)):
                                decide, _ = sutech_decider(crop, soil, method, check_every=check, categorical=bool(check),
                                                           rng=random.Random(0))
                                s = run_season(crop, soil, method, w, decide)
                                rows.append(dict(scenario=scenario, p_mult=round(pm, 3), crop=crop, method=method, location=loc, year=y,
                                                 strategy=name, water_m3_ha=s.gross_mm * 10, calendar_m3_ha=cal.gross_mm * 10,
                                                 stress_days=s.stress_days, calendar_stress_days=cal.stress_days,
                                                 rel_yield=s.relative_yield(KY[crop]), calendar_rel_yield=cal.relative_yield(KY[crop])))
    return rows


def write(rows: list[dict]) -> list[str]:
    out = ROOT / "research" / "results"
    with (out / "p_misspecified.csv").open("w", newline="", encoding="utf-8") as fh:
        w = csv.DictWriter(fh, fieldnames=list(rows[0]))
        w.writeheader()
        w.writerows(rows)
    lines = ["# Su-Tech when the real depletion fraction p is lower than the bot's (loam)", "",
             "Real p = bot p x p_mult (mean ETc-adjusted p of the crop on the study weather, FAO-56 Table 22 footnote). "
             "Reanalysis weather, probably high ET0: a stress test, not a prediction. Calendar = strongest equal-yield "
             "calendar searched on the REAL field. 5 regions x 5 seasons x 2 methods per row.", "",
             "| crop | scenario | p_mult | strategy | water vs calendar (mean / worst season) | seasons with less water | stress days (Su-Tech / calendar) | relative yield (Su-Tech mean / worst) |",
             "|---|---|---|---|---|---|---|---|"]
    for crop in ("cotton", "corn"):
        for scenario in ("p_as_in_model", "p_real_lower"):
            for strategy in ("sutech_no_check", "sutech_weekly_check"):
                rs = [r for r in rows if r["crop"] == crop and r["scenario"] == scenario and r["strategy"] == strategy]
                diff = [(r["water_m3_ha"] - r["calendar_m3_ha"]) / r["calendar_m3_ha"] * 100 for r in rs]
                lines.append(f"| {crop} | {scenario} | {rs[0]['p_mult']} | {strategy} | {mean(diff):+.1f} % / {max(diff):+.1f} % | "
                             f"{sum(d < 0 for d in diff)}/{len(rs)} | {mean(r['stress_days'] for r in rs):.1f} / "
                             f"{mean(r['calendar_stress_days'] for r in rs):.1f} | {mean(r['rel_yield'] for r in rs):.3f} / "
                             f"{min(r['rel_yield'] for r in rs):.3f} |")
    (out / "p_misspecified.md").write_text("\n".join(lines) + "\n", encoding="utf-8")
    return lines


if __name__ == "__main__":
    apply_study_engine()
    print("\n".join(write(run())))
