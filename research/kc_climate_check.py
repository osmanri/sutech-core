"""How big would the FAO-56 eq. 62 climate correction of mid-season Kc be on the study weather?

The bot uses the tabulated Kc mid (cotton 1.18, maize 1.20) without the climate correction
  Kc_mid = Kc_tab + [0.04 (u2 - 2) - 0.004 (RHmin - 45)] (h / 3)^0.3        (FAO-56, eq. 62)
This script estimates that correction from the study weather (NASA POWER) for the mid-season window of the
bot's stage calendar, so it can be compared with the +-15 % Kc error range already tested in
research/results/misspecified.md. It is an estimate from reanalysis wind and humidity, which were not checked
against a station (see et0_crosscheck.py), and it does NOT change any study result.
Plant heights (cotton 1.35 m, maize 2.0 m) are the owner's/assistant's reading of FAO-56 Table 12: verify against the book.
Output: research/results/kc_climate_check.md.
"""
from __future__ import annotations

import json
from datetime import date, timedelta
from statistics import mean

from bot.crops_data import CROPS
from bot.et0 import sat_vapour_pressure
from research.simulate import LOCATIONS, PLANTING, ROOT, WEATHER_DIR, YEARS

OUT = ROOT / "research" / "results" / "kc_climate_check.md"
HEIGHT_M = {"cotton": 1.35, "corn": 2.0}


def correction(u2: float, rh_min: float, height_m: float) -> float:
    """FAO-56 eq. 62 increment to Kc mid (u2 limited to 1-6 m/s, RHmin to 20-80 % as the book prescribes for the method)."""
    u2 = min(max(u2, 1.0), 6.0)
    rh_min = min(max(rh_min, 20.0), 80.0)
    return (0.04 * (u2 - 2.0) - 0.004 * (rh_min - 45.0)) * (height_m / 3.0) ** 0.3


def mid_window(crop: str) -> tuple[int, int]:
    ini, dev, mid, _late = CROPS[crop][4]
    return ini + dev, ini + dev + mid


def season(crop: str, name: str, year: int) -> dict:
    raw = json.loads((WEATHER_DIR / f"power_{name}_{year}.json").read_text(encoding="utf-8"))
    p = raw["properties"]["parameter"]
    a, b = mid_window(crop)
    start = date(year, *PLANTING[crop])
    u, rh = [], []
    for i in range(a, b):
        k = (start + timedelta(days=i)).strftime("%Y%m%d")
        tmax, tmin, dew = p["T2M_MAX"][k], p["T2M_MIN"][k], p["T2MDEW"][k]
        ea = sat_vapour_pressure(min(dew, tmin))
        rh.append(100.0 * ea / sat_vapour_pressure(tmax))  # RHmin from dew point and Tmax (FAO-56 eq. 19 logic)
        u.append(p["WS2M"][k])
    kc_tab = CROPS[crop][3][1]
    inc = correction(mean(u), mean(rh), HEIGHT_M[crop])
    return dict(crop=crop, location=name, year=year, u2=mean(u), rh_min=mean(rh), kc_tab=kc_tab, inc=inc, pct=100 * inc / kc_tab)


def build() -> list[dict]:
    return [season(c, n, y) for c in HEIGHT_M for n in LOCATIONS for y in YEARS]


def write(rows: list[dict]) -> str:
    lines = ["# Climate correction of mid-season Kc (FAO-56 eq. 62) on the study weather", "",
             "Estimate only: reanalysis wind and humidity, no station check; heights from FAO-56 Table 12 as read by the assistant. "
             "The study and the bot do NOT apply this correction.", "",
             "| crop | location | year | mean u2, m/s | mean RHmin, % | Kc mid (table) | increment | increment, % of table Kc |",
             "|---|---|---|---|---|---|---|---|"]
    for r in rows:
        lines.append(f"| {r['crop']} | {r['location']} | {r['year']} | {r['u2']:.1f} | {r['rh_min']:.0f} | {r['kc_tab']:.2f} | "
                     f"{r['inc']:+.2f} | {r['pct']:+.1f} |")
    lines.append("")
    for crop in HEIGHT_M:
        pc = [r["pct"] for r in rows if r["crop"] == crop]
        lines.append(f"{crop}: increment {min(pc):+.1f} to {max(pc):+.1f} % of the table Kc (mean {mean(pc):+.1f} %) over {len(pc)} location-seasons.")
    lines += ["", "Reading: compare with the tested range `crop_uses_15pct_more` in `research/results/misspecified.md` "
              "(Su-Tech without a soil check then has 24.8 stress days, with a weekly check 0.1). "
              "If the increment is within +15 %, the tested scenario covers it; above that, the conclusion for the dry windy south is not covered.", ""]
    text = "\n".join(lines)
    OUT.write_text(text, encoding="utf-8")
    return text


if __name__ == "__main__":
    print(write(build()))
