# Retrospective simulation: Su-Tech vs fixed calendar

25 location-seasons per crop/method (Turkestan, Shymkent, Kyzylorda, Taraz, Taldykorgan; 2021–2025), loam, same irrigation method for both strategies.
Model-vs-model on reanalysis weather — see LIMITATIONS in research/simulate.py.

| crop | method | strategy | water m³/ha (sd) | events | stress days | rel. yield | deep perc. mm | Su-Tech vs this (95% CI) | worst / best pair | Su-Tech used less in |
|---|---|---|---|---|---|---|---|---|---|---|
| corn | drip | calendar_3d | 8272 (1070) | 41 | 43.6 | 0.858 | 178 | 3.0 % [1.2; 4.8] | 10.9 / -5.9 | 6/25 |
| corn | drip | calendar_5d | 8071 (1044) | 24 | 44.5 | 0.849 | 177 | 5.6 % [3.7; 7.4] | 13.6 / -3.5 | 5/25 |
| corn | drip | calendar_5d_safe | 10802 (1581) | 24 | 6.2 | 0.992 | 271 | -20.9 % [-22.5; -19.3] | -14.5 / -30.5 | 25/25 |
| corn | drip | calendar_7d | 8003 (1036) | 17 | 43.9 | 0.840 | 176 | 6.5 % [4.6; 8.3] | 14.6 / -2.7 | 5/25 |
| corn | drip | calendar_best | 10651 (1498) | 124 | 8.0 | 0.994 | 254 | -19.9 % [-21.4; -18.4] | -13.8 / -28.7 | 25/25 |
| corn | drip | sutech | 8517 (1121) | 88 | 0.0 | 1.000 | 12 | — | — | — |
| corn | furrow | calendar_10d | 15446 (2007) | 12 | 38.2 | 0.858 | 149 | 2.1 % [-0.2; 4.4] | 12.3 / -8.8 | 8/25 |
| corn | furrow | calendar_10d_safe | 21483 (3500) | 12 | 5.4 | 0.991 | 295 | -26.2 % [-28.2; -24.3] | -18.1 / -38.4 | 25/25 |
| corn | furrow | calendar_14d | 14416 (1873) | 8 | 38.0 | 0.835 | 148 | 9.4 % [6.9; 11.9] | 20.3 / -2.3 | 3/25 |
| corn | furrow | calendar_7d | 15317 (1990) | 17 | 39.2 | 0.875 | 149 | 3.0 % [0.6; 5.3] | 13.2 / -8.0 | 8/25 |
| corn | furrow | calendar_best | 19525 (2822) | 24 | 6.3 | 0.992 | 227 | -19.0 % [-21.1; -17.1] | -11.9 / -30.4 | 25/25 |
| corn | furrow | sutech | 15781 (2292) | 18 | 0.0 | 1.000 | 2 | — | — | — |
| cotton | drip | calendar_3d | 9947 (1464) | 64 | 70.2 | 0.855 | 172 | 4.3 % [2.0; 6.6] | 12.2 / -5.8 | 8/25 |
| cotton | drip | calendar_5d | 9844 (1448) | 38 | 70.2 | 0.850 | 171 | 5.4 % [3.1; 7.7] | 13.3 / -4.8 | 7/25 |
| cotton | drip | calendar_5d_safe | 15249 (2496) | 38 | 7.3 | 0.994 | 473 | -31.8 % [-33.5; -30.0] | -23.6 / -40.6 | 25/25 |
| cotton | drip | calendar_7d | 9792 (1441) | 27 | 69.3 | 0.846 | 171 | 6.0 % [3.6; 8.2] | 13.9 / -4.3 | 6/25 |
| cotton | drip | calendar_best | 15019 (2440) | 194 | 9.6 | 0.994 | 449 | -30.7 % [-32.5; -29.0] | -22.9 / -39.6 | 25/25 |
| cotton | drip | sutech | 10357 (1494) | 117 | 0.0 | 1.000 | 25 | — | — | — |
| cotton | furrow | calendar_10d | 19422 (2832) | 19 | 60.1 | 0.869 | 143 | 1.7 % [-1.0; 4.2] | 11.2 / -10.0 | 10/25 |
| cotton | furrow | calendar_10d_safe | 29540 (4881) | 19 | 6.9 | 0.993 | 492 | -32.9 % [-34.9; -31.0] | -25.4 / -42.4 | 25/25 |
| cotton | furrow | calendar_14d | 18604 (2713) | 13 | 56.9 | 0.859 | 127 | 6.1 % [3.3; 8.8] | 16.1 / -6.1 | 7/25 |
| cotton | furrow | calendar_7d | 19320 (2817) | 27 | 63.8 | 0.877 | 132 | 2.2 % [-0.5; 4.8] | 11.8 / -9.6 | 9/25 |
| cotton | furrow | calendar_best | 27600 (4382) | 38 | 7.8 | 0.994 | 394 | -28.3 % [-30.4; -26.3] | -20.1 / -37.9 | 25/25 |
| cotton | furrow | sutech | 19751 (3201) | 23 | 0.0 | 1.000 | 5 | — | — | — |

Water-balance closure check: max |error| = 5.51e-12 mm over all 600 runs.
