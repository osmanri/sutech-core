# Archive: study results of engine fao56.6

These are the published results from before 2026-12-07. They were computed with the bot engine without the drip
wetted-fraction correction (FAO-56 eq. 60, drip initial Kc x 0.35), engine version `fao56.6`.
They are kept unchanged for the record. The current results in `research/results/` use engine `fao56.10`.

Reproduce this archive (matches to floating-point noise):

    SUTECH_STUDY_WETTED_FRACTION=off python3 -m research.simulate --out <dir>

Furrow rows are identical in both versions; only drip changes (cotton saving 25 -> 31 %, maize 15 -> 20 %).
Observation-robustness results for both engines are in `../observation_robustness_historical.md` and `../observation_robustness_current.md`.
