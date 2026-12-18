"""Seasonal ET0: the study's source (NASA POWER + our Penman-Monteith) against Open-Meteo, the bot's source.

Open-Meteo's archive ET0 (`et0_fao_evapotranspiration`, FAO-56 Penman-Monteith on ERA5 reanalysis) is what
the bot's provider computes; the study computes ET0 itself from NASA POWER (MERRA-2 reanalysis). Both are
reanalysis grids, NOT weather stations: agreement between them does not prove either is right, but a large
gap shows how much the absolute numbers (m3/ha, tenge) depend on the weather source.

Season = 195 days from 1 May, as in research/et0_crosscheck.py. Reads the cached files only:
    python -m research.simulate --source open-meteo --out research/results/open-meteo   # downloads once
    python -m research.et0_openmeteo                                                     # writes the table
"""
from __future__ import annotations

import json
from datetime import date, timedelta
from statistics import mean

from research.et0_crosscheck import SEASON_DAYS, season_sums
from research.simulate import LOCATIONS, PLANTING, ROOT, WEATHER_DIR, YEARS

OUT = ROOT / "research" / "results" / "et0_openmeteo.md"


def openmeteo_season(name: str, year: int) -> float:
    d = json.loads((WEATHER_DIR / f"{name}_{year}.json").read_text(encoding="utf-8"))["daily"]
    et0 = dict(zip(d["time"], d["et0_fao_evapotranspiration"], strict=True))
    start = date(year, *PLANTING["cotton"])
    days = [(start + timedelta(days=i)).isoformat() for i in range(SEASON_DAYS)]
    if any(et0.get(k) is None for k in days):
        raise ValueError(f"missing Open-Meteo ET0 in {name} {year}")
    return sum(float(et0[k]) for k in days)


def build() -> list[dict]:
    rows = []
    for name, (lat, _lon) in LOCATIONS.items():
        for y in YEARS:
            power = season_sums(name, lat, y)
            om = openmeteo_season(name, y)
            rows.append(dict(location=name, year=y, power_pm=power["pm"], openmeteo=om, ratio=om / power["pm"], wind=power["wind"]))
    return rows


def write(rows: list[dict]) -> str:
    lines = ["# Seasonal ET0: NASA POWER (study) vs Open-Meteo (bot's source)", "",
             f"Season = {SEASON_DAYS} days from 1 May. Both sources are reanalysis grids, not stations. Ratio = Open-Meteo / POWER.", "",
             "| location | year | POWER PM, mm | Open-Meteo, mm | ratio | POWER wind u2, m/s |", "|---|---|---|---|---|---|"]
    for r in rows:
        lines.append(f"| {r['location']} | {r['year']} | {r['power_pm']:.0f} | {r['openmeteo']:.0f} | {r['ratio']:.2f} | {r['wind']:.1f} |")
    lines += ["", "| location | mean ratio | min | max |", "|---|---|---|---|"]
    for name in LOCATIONS:
        rs = [r["ratio"] for r in rows if r["location"] == name]
        lines.append(f"| {name} | {mean(rs):.2f} | {min(rs):.2f} | {max(rs):.2f} |")
    rs = [r["ratio"] for r in rows]
    lines += ["", f"All 25 seasons: mean ratio {mean(rs):.2f}, range {min(rs):.2f}–{max(rs):.2f}."]
    text = "\n".join(lines) + "\n"
    OUT.write_text(text, encoding="utf-8")
    return text


if __name__ == "__main__":
    print(write(build()))
