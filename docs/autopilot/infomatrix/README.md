# Infomatrix Asia: пакет материалов на английском [черновик]

Дата: 2026-12-08. Автор: автопилот. Статус: черновик для владельца. Правила, категории, даты и критерии Infomatrix Asia 2027 из этой среды получить не удалось (infomatrix.asia и sdu.edu.kz не открываются без браузера, см. `docs/autopilot/COMPETITIONS.md`), поэтому разделы ниже написаны по тому, что подтверждено в репозитории, а всё, что диктуют правила конкурса, оставлено `[в скобках]`. Перед подачей владелец сверяет текст с правилами 2027 года и подставляет недостающее.

Все числа ниже взяты из `research/results/` (движок `fao56.10`) и `research/README.md`. Это оценки по модели, а не измерения на поле. Реальных данных пилота в пакете нет.

## 0. Что нужно решить владельцу до подачи

| Вопрос | Статус |
|---|---|
| Категория Infomatrix Asia (программирование, системы управления, другая) | `[не определена; Su-Tech это бот плюс Arduino-стенд, подходят программирование или системы управления, выбрать по правилам 2027]` |
| Даты регистрации и финала 2027 | `[не подтверждены, смотреть infomatrix.asia]` |
| Возраст и состав команды (участники 10–18 лет, команда до 3 человек по правилам издания 2020) | `[сверить]` |
| Ограничение «проекты прошлых лет без существенных дополнений не принимаются» | `[сверить: проект уже подавался на другие конкурсы, на Infomatrix нет]` |
| Формат подачи (отчёт, презентация, видео, ограничения по объёму) | `[по правилам 2027]` |
| Стоимость участия | `[уточнить]` |
| Школа, город, наставник, контакты | `[владелец]` |

## 1. Project title and short description

**Title:** Su-Tech: explainable irrigation planning for Kazakhstan, from the FAO-56 water balance, in Telegram.

**Short description (about 60 words, edit to the length the form allows):**
Su-Tech is a Telegram bot and Mini App that tells a farmer whether to irrigate today and how many cubic metres to apply. It uses the FAO-56 root-zone water balance with weather data and shows every calculation step, so an agronomist can check it. A bench experiment with soil-moisture sensing and a relay pump is being prepared. Savings reported so far are model estimates, not field measurements.

## 2. Problem statement

- Irrigation in southern Kazakhstan often follows a fixed calendar or habit. A calendar cannot react to weather, so it either wastes water or leaves the crop stressed.
- Farmers need three answers: irrigate now or wait, how much water, and what the pump will cost.
- Tools that exist (for example CROPWAT) need expertise and a computer. A messenger bot lowers that barrier. `[Add a source for the share of Telegram users or smartphone use among farmers, if the owner finds one; do not state a number without a URL.]`
- External figures on water use in Central Asia (the 82 % figure and similar) are collected with URLs and status in `docs/pitch/EXTERNAL_FACTS.md`. Use only those marked verified there.

## 3. Method

1. **Water balance.** Daily root-zone depletion by FAO-56: total and readily available water (TAW, RAW), crop coefficient Kc, stress coefficient Ks. Reference evapotranspiration ET0 by Penman–Monteith (`bot/et0.py`); the bot takes ET0 from Open-Meteo. The engine reproduces FAO-56 Example 18 (3.88 mm/day against about 3.9).
2. **Decision.** The bot answers "irrigate now or wait" from the balance and gives a volume in m³, with pump time, energy and cost. `[Owner: state the exact trigger and dose rule from bot/water_balance.py in one sentence; the autopilot did not verify the wording.]`
3. **Correction by the farmer.** A soil-moisture observation (wet, normal, dry) and the logged watering update the balance.
4. **Two implementations.** Python (research and tests) and JavaScript (the live bot). 1,425 reference scenarios check that they agree. This shows the code matches itself, not that it matches reality.
5. **Computer study.** Five regions of Kazakhstan, 2021–2025, cotton and maize, drip and furrow, NASA POWER reanalysis weather. Su-Tech is compared with the best fixed calendar chosen afterwards to give at least 98 % of the same yield with the least water.

Yield is not measured. It is estimated with the FAO-33 relation using Ky values from the book.

## 4. System and hardware

- Bot and Mini App: `serverless/` (JavaScript), `bot/` (Python). Interface in Russian, Kazakh and English.
- Bench: Arduino soil-moisture meter and relay pump (`firmware/`). The firmware logic is tested on a computer only (`firmware/host_test/`); a hardware watchdog (4 s) was added and is not verified on a board. A stuck relay is not detected in timer mode.
- `[Add a photo and wiring diagram of the bench, and its cost, once the owner provides them.]`

## 5. Results (model estimates)

Engine `fao56.10`, 25 location-seasons per crop and method, same irrigation method for both strategies. Source: `research/results/simulation_summary.md`.

| Crop | Method | Su-Tech, m³/ha | Best equal-yield calendar, m³/ha | Water saved by Su-Tech |
|---|---|---:|---:|---:|
| Cotton | drip | 10,357 | 15,019 | 31 % |
| Cotton | furrow | 19,751 | 27,600 | 28 % |
| Maize | drip | 8,517 | 10,651 | 20 % |
| Maize | furrow | 15,781 | 19,525 | 19 % |

- Range 19–31 % in the model; Su-Tech used less water in 25 of 25 seasons for every combination. The earlier engine `fao56.6` gave 15–28 %; the tables are kept in `research/results/fao56.6/`.
- Against a plain calendar with the same mean dose, Su-Tech used 2–9 % more water but had no stress days, while the calendars had 38–70 stress days per season in the model. The saving exists only at equal yield and must always be stated that way.
- Random forecast errors changed little. A systematic ET0 bias accumulates; in the study a weekly soil-moisture check compensated for it. If the bot's parameters for a field are wrong, the saving can fall close to zero (`research/results/misspecified.md`).

## 6. Limitations (say them first, not last)

The single list is `docs/LIMITATIONS.md` (Russian). In English, for the jury:

- **Model against model.** Both the "real field" and Su-Tech use the same equations in the main series. No field or greenhouse measurement exists yet.
- **Weather source.** The study uses reanalysis weather; the live bot uses Open-Meteo. Seasonal ET0 from reanalysis looks high for Turkestan and Kyzylorda compared with a temperature-only Hargreaves estimate (`research/results/et0_crosscheck.md`). No weather station was available for comparison. Absolute numbers (m³/ha, tenge) may be overestimated; the relative comparison is less affected.
- **Simplifications.** Single crop coefficient with no separate soil evaporation; no climate correction of mid-season Kc; project rule for effective rainfall with no named source; clay and loam share one value.
- **Tests.** Tests show consistency between the two implementations, not agronomic correctness. The coefficient check was written by an AI assistant and is not yet confirmed by an agronomist.
- **Authorship.** The code was written with an AI assistant. This is stated openly in the project.
- **Pilot.** Two pots (one on a schedule, one by the bot's pot mode) is a pilot. It cannot support a statistical claim. The pot mode uses a sensor threshold and a dose set by the owner, so it does not test the FAO-56 engine (`docs/autopilot/PILOT_TWO_POTS.md`).

## 7. Pilot and experiment

- Full plan: 12 pots, 6 and 6, 4–6 weeks, pre-specified hypotheses (`experiment/PROTOCOL.md`, `experiment/PREREGISTRATION.md`, draft).
- Running now: two pots. Allowed wording: "a pilot that tests the measurement chain". Not allowed: "confirmed", "proved", any percentage of savings from two pots.
- `[Dates, crop, soil, scale, measurements: owner only. Do not fill in without real data.]`

## 8. Possible questions from the jury

| Question | Honest answer (basis) |
|---|---|
| Is this tested in the field? | No. It is a model study and a pilot is starting (§5–§7). |
| Why trust the water balance? | FAO-56 is the standard; the engine reproduces Example 18; the coefficients are not yet confirmed by an agronomist. |
| What is new compared with CROPWAT? | No comparison with CROPWAT was made. The difference is delivery (messenger, farmer correction, explainable steps). Novelty is not proved: only three literature searches were done (`paper/literature_log.md`). |
| What if the weather data is wrong? | A systematic bias accumulates; the soil-moisture check compensated for it in the simulation. Real classification errors by farmers are not measured. |
| Did you write the code? | Written with an AI assistant; the owner directs the work. Stated openly. |
| What is the cost? | Bench cost `[owner]`; the service price `[not set]`. The cost scenario in `docs/pitch/GREENHOUSE_BRIEF_EN.md` uses fictional inputs. |

## 9. Materials checklist

| Material | Source in the repository | Status |
|---|---|---|
| Project report in English (format and length per rules) | basis: sections 1–8 above, `paper/Su-Tech_paper_draft.md` | `[to write after rules are known]` |
| Presentation | `docs/pitch/files/Su-Tech*.pdf`, source `docs/pitch/deck-src/` (rebuilt 2026-12-07, Russian) | `[English version needed]` |
| Video | none | `[not made; length per rules]` |
| Live demo | Telegram bot `@Su_Tech_bot`, `/demo` | works, `[check on competition day]` |
| Code and reproduction | `README.en.md`, `REPRODUCE.md` | ready |
| Bench photos and measurements | none | `[owner]` |

## 10. Sources

- Allen, Pereira, Raes, Smith, *Crop Evapotranspiration* (FAO-56): https://www.fao.org/4/x0490e/x0490e00.htm
- Steduto et al., *Crop Yield Response to Water* (FAO-66, ch. 2): https://www.fao.org/4/i2800e/i2800e02.pdf
- Infomatrix Asia rules, 2020 edition (verify the current edition): https://sdu.edu.kz/en/rules/
- Infomatrix language requirement: https://sdu.edu.kz/en/icbcb-payment/
- Project research: `research/README.md`, `research/results/`
