"""Internal consistency check of the study ET0 (NASA POWER + bot/et0.py). NOT a station validation.

For every location-season of the study it compares the seasonal ET0 sum of
  * Penman-Monteith as in the study (measured Rs, dew point, 2 m wind from NASA POWER),
  * Penman-Monteith with wind fixed at 2 m/s (FAO-56 default when wind is unknown),
  * Hargreaves-Samani (temperature only, FAO-56 eq. 52).
Output: research/results/et0_crosscheck.md. A large gap says the result depends on reanalysis wind/humidity;
it does not say which number is right (that needs a weather-station series).
"""
from __future__ import annotations

import json
from datetime import date, timedelta
from statistics import mean

from bot.et0 import et0_hargreaves, et0_penman_monteith
from research.simulate import LOCATIONS, PLANTING, ROOT, WEATHER_DIR, YEARS

OUT = ROOT / "research" / "results" / "et0_crosscheck.md"
SEASON_DAYS = 195  # same length as the cotton season in the study; planting 1 May


def season_sums(name: str, lat: float, year: int) -> dict[str, float]:
    raw = json.loads((WEATHER_DIR / f"power_{name}_{year}.json").read_text(encoding="utf-8"))
    p, elev = raw["properties"]["parameter"], raw["geometry"]["coordinates"][2]
    start = date(year, *PLANTING["cotton"])
    pm = pm2 = hs = wind = 0.0
    for i in range(SEASON_DAYS):
        d = start + timedelta(days=i)
        k = d.strftime("%Y%m%d")
        tmax, tmin, dew, u2, rs = (p[v][k] for v in ("T2M_MAX", "T2M_MIN", "T2MDEW", "WS2M", "ALLSKY_SFC_SW_DWN"))
        doy = d.timetuple().tm_yday
        kw = dict(t_max=tmax, t_min=tmin, t_dew=min(dew, tmin), rs=rs, elevation_m=elev, lat_deg=lat, day_of_year=doy)
        pm += et0_penman_monteith(u2=u2, **kw)
        pm2 += et0_penman_monteith(u2=2.0, **kw)
        hs += et0_hargreaves(t_max=tmax, t_min=tmin, lat_deg=lat, day_of_year=doy)
        wind += u2
    return dict(pm=pm, pm_u2_2=pm2, hargreaves=hs, wind=wind / SEASON_DAYS)


def build() -> list[dict]:
    rows = []
    for name, (lat, _lon) in LOCATIONS.items():
        for y in YEARS:
            rows.append(dict(location=name, year=y, **season_sums(name, lat, y)))
    return rows


def write(rows: list[dict]) -> str:
    lines = ["# ET0 cross-check (study weather, 1 May + 195 days)", "",
             "Internal consistency only: NASA POWER inputs, project Penman-Monteith (`bot/et0.py`). No weather station was used.", "",
             "| location | year | PM study, mm | PM with u2 = 2 m/s, mm | Hargreaves, mm | mean POWER u2, m/s | Hargreaves / PM |",
             "|---|---|---|---|---|---|---|"]
    for r in rows:
        lines.append(f"| {r['location']} | {r['year']} | {r['pm']:.0f} | {r['pm_u2_2']:.0f} | {r['hargreaves']:.0f} | "
                     f"{r['wind']:.1f} | {r['hargreaves'] / r['pm']:.2f} |")
    ratio = [r["hargreaves"] / r["pm"] for r in rows]
    wind_eff = [r["pm_u2_2"] / r["pm"] for r in rows]
    lines += ["", f"Over {len(rows)} location-seasons: Hargreaves / PM = {min(ratio):.2f}-{max(ratio):.2f} (mean {mean(ratio):.2f}); "
              f"PM with wind fixed at 2 m/s / PM study = {min(wind_eff):.2f}-{max(wind_eff):.2f} (mean {mean(wind_eff):.2f}).", "",
              "Reading: if Hargreaves is far below PM, the study ET0 rests on reanalysis wind and humidity that were not checked against a station. "
              "Hargreaves itself is approximate, so this is a warning sign, not a correction.", ""]
    text = "\n".join(lines)
    OUT.write_text(text, encoding="utf-8")
    return text


if __name__ == "__main__":
    print(write(build()))
