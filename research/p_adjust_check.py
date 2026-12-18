"""How big would the FAO-56 depletion-fraction correction (Table 22 footnote) be on the study weather?

The bot uses the tabulated p (cotton 0.65, maize 0.55), which FAO-56 gives for ETc of about 5 mm/day, and the footnote
says to adjust it for the actual crop evapotranspiration:
  p = p_table + 0.04 (5 - ETc),  ETc in mm/day, p limited to 0.1 ... 0.8
This script estimates ETc in the mid-season window of the bot's stage calendar (study ET0 x table Kc mid) and the
resulting p. It is an estimate on reanalysis weather (not checked against a station, see et0_crosscheck.py) and it
does NOT change the engine or any study result. If ETc is above 5 mm/day, the true p is lower than the one the bot uses,
so the bot lets the soil dry more than the book allows.
Output: research/results/p_adjust_check.md.
"""
from __future__ import annotations

from datetime import date, timedelta
from statistics import mean

from bot.crops_data import CROPS
from research.simulate import LOCATIONS, PLANTING, ROOT, YEARS, fetch_power

OUT = ROOT / "research" / "results" / "p_adjust_check.md"


def adjusted_p(p_table: float, etc_mm_day: float) -> float:
    """FAO-56 Table 22 footnote: p = p_table + 0.04 (5 - ETc), limited to 0.1 ... 0.8."""
    return min(max(p_table + 0.04 * (5.0 - etc_mm_day), 0.1), 0.8)


def mid_window(crop: str) -> tuple[int, int]:
    ini, dev, mid, _late = CROPS[crop][4]
    return ini + dev, ini + dev + mid


def season(crop: str, name: str, year: int) -> dict:
    days = fetch_power(name, *LOCATIONS[name], year)
    a, b = mid_window(crop)
    start = date(year, *PLANTING[crop])
    et0 = [days[(start + timedelta(days=i)).isoformat()][0] for i in range(a, b)]
    kc_mid = CROPS[crop][3][1]
    etc = [kc_mid * v for v in et0]
    p_table = CROPS[crop][0]
    return dict(crop=crop, location=name, year=year, et0=mean(et0), etc=mean(etc), p_table=p_table,
                p_adj=adjusted_p(p_table, mean(etc)), share_above5=100.0 * sum(v > 5.0 for v in etc) / len(etc))


def build() -> list[dict]:
    return [season(c, n, y) for c in ("cotton", "corn") for n in LOCATIONS for y in YEARS]


def write(rows: list[dict]) -> str:
    lines = ["# Depletion fraction p adjusted for ETc (FAO-56 Table 22 footnote) on the study weather", "",
             "Estimate only: reanalysis weather, no station check. The study and the bot use the tabulated p without this adjustment.", "",
             "| crop | location | year | mean ET0 mid, mm/day | mean ETc mid, mm/day | p (table, used) | p (adjusted) | mid days with ETc > 5 mm, % |",
             "|---|---|---|---|---|---|---|---|"]
    for r in rows:
        lines.append(f"| {r['crop']} | {r['location']} | {r['year']} | {r['et0']:.1f} | {r['etc']:.1f} | {r['p_table']:.2f} | "
                     f"{r['p_adj']:.2f} | {r['share_above5']:.0f} |")
    lines.append("")
    for crop in ("cotton", "corn"):
        rs = [r for r in rows if r["crop"] == crop]
        lines.append(f"{crop}: adjusted p {min(r['p_adj'] for r in rs):.2f} to {max(r['p_adj'] for r in rs):.2f} "
                     f"(table {rs[0]['p_table']:.2f}, mean adjusted {mean(r['p_adj'] for r in rs):.2f}) over {len(rs)} location-seasons.")
    lines += ["", "Reading: the bot irrigates when the depletion reaches p x TAW. With a lower p the allowed depletion is smaller, "
              "so the bot's refill threshold is later than the book's by the difference in p. The 'soil holds 20 % less' scenario in "
              "`research/results/misspecified.md` changes the whole TAW; it is the closest tested case. "
              "This check does not rerun the study; adding the adjustment to the engine is the owner's decision.", ""]
    text = "\n".join(lines)
    OUT.write_text(text, encoding="utf-8")
    return text


if __name__ == "__main__":
    print(write(build()))
