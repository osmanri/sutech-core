# Reproduce Su-Tech results

Everything below runs offline on a laptop. The weather is cached in `research/data/weather` (NASA POWER, five
regions of Kazakhstan, 2021–2025), so no internet is needed. Needs Python 3.11+ and Node 22+.

```bash
# 1. All tests (Python 349, bot 1 490+). The bot tests that need the website run when the submodule is present:
git clone --recurse-submodules https://github.com/osmanri/sutech-core.git && cd sutech-core
python3 run_tests.py
cd serverless && npm ci --ignore-scripts && node --experimental-loader ./test/sdk-loader.mjs --test $(ls test/*.test.js | grep -v transport) && cd ..

# 2. The main study: Su-Tech against the strongest fixed calendar at equal yield (about 20 s)
python3 -m research.simulate --source power          # -> research/results/simulation_summary.md and .csv

# 3. Robustness (wrong forecasts, wrong soil), and the study with a wrong model (real crop and soil differ from the bot)
python3 -m research.sensitivity                      # -> research/results/sensitivity_*.md
python3 -m research.robustness                       # -> research/results/robustness.md
python3 -m research.misspecified                     # -> research/results/misspecified.md

# 4. Regenerate the crop tables from the catalog and check nothing drifted
python3 crops/build.py --check
```

**Which engine produces the numbers.** Since 2026-12-07 every study script runs the CURRENT bot engine (`fao56.10`,
drip initial Kc x wetted fraction, FAO-56 eq. 60), so step 2 gives the numbers in `research/README.md`. The earlier published
numbers (engine `fao56.6`, no wetted-fraction correction) are kept in `research/results/fao56.6/` and are reproduced with
`SUTECH_STUDY_WETTED_FRACTION=off python3 -m research.simulate --out <dir>` (to floating-point noise, about 1e-16). Drip saving
changed from 25 to 31 % (cotton) and from 15 to 20 % (maize); furrow is identical.

**What these numbers are and are not.** A computer study of the FAO-56 balance on real weather. It is not a field
measurement. The pot experiment (`experiment/PROTOCOL.md`) and a field pilot are planned; no results from them exist yet.

**The engine itself.** `bot/water_balance.py` (Python reference) and `serverless/tgcloud/lib/balance.js` (live bot and the
website demo) must give the same numbers: 1 425 Python reference scenarios are checked in JavaScript on every change, and
5 000 random fields are checked against a re-derivation of the FAO-56 equations
(`serverless/test/independent-audit.test.js`; it shares the coefficient tables with the engine, so it catches
transcription errors in formulas, not wrong coefficients; see `docs/LIMITATIONS.md`). Coefficients and their sources: `docs/COEFFICIENT_CHECK.md`, `docs/METHOD.md`.
