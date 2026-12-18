# Retrospective simulation: Su-Tech vs fixed calendar

25 location-seasons per crop/method (Turkestan, Shymkent, Kyzylorda, Taraz, Taldykorgan; 2021–2025), loam, same irrigation method for both strategies.
Model-vs-model on reanalysis weather — see LIMITATIONS in research/simulate.py.

| crop | method | strategy | water m³/ha (sd) | events | stress days | rel. yield | deep perc. mm | Su-Tech vs this (95% CI) | worst / best pair | Su-Tech used less in |
|---|---|---|---|---|---|---|---|---|---|---|
| corn | drip | calendar_3d | 7394 (956) | 41 | 41.8 | 0.874 | 165 | 4.8 % [2.3; 7.4] | 16.2 / -6.0 | 6/25 |
| corn | drip | calendar_5d | 7214 (933) | 24 | 43.2 | 0.865 | 164 | 7.5 % [4.9; 10.0] | 19.1 / -3.7 | 4/25 |
| corn | drip | calendar_5d_safe | 9502 (1276) | 24 | 5.9 | 0.993 | 241 | -18.3 % [-20.4; -16.3] | -8.0 / -28.9 | 25/25 |
| corn | drip | calendar_7d | 7154 (925) | 17 | 43.2 | 0.857 | 164 | 8.4 % [5.8; 11.0] | 20.1 / -2.9 | 4/25 |
| corn | drip | calendar_best | 9430 (1238) | 124 | 6.8 | 0.995 | 228 | -17.7 % [-19.8; -15.7] | -7.7 / -28.7 | 25/25 |
| corn | drip | sutech | 7729 (932) | 85 | 0.0 | 1.000 | 21 | — | — | — |
| corn | furrow | calendar_10d | 13870 (1774) | 12 | 36.7 | 0.878 | 136 | 2.1 % [-1.2; 5.2] | 15.5 / -15.1 | 9/25 |
| corn | furrow | calendar_10d_safe | 18646 (2630) | 12 | 5.3 | 0.992 | 237 | -23.9 % [-26.4; -21.4] | -11.0 / -35.0 | 25/25 |
| corn | furrow | calendar_14d | 12945 (1656) | 8 | 37.1 | 0.856 | 136 | 9.4 % [5.9; 12.7] | 23.7 / -9.1 | 4/25 |
| corn | furrow | calendar_7d | 13754 (1760) | 17 | 37.7 | 0.892 | 138 | 2.9 % [-0.3; 6.1] | 16.4 / -14.4 | 9/25 |
| corn | furrow | calendar_best | 17249 (2391) | 24 | 5.9 | 0.994 | 200 | -17.8 % [-20.5; -15.1] | -4.1 / -29.5 | 25/25 |
| corn | furrow | sutech | 14155 (2108) | 16 | 0.0 | 1.000 | 5 | — | — | — |
| cotton | drip | calendar_3d | 8750 (1379) | 64 | 68.2 | 0.864 | 158 | 7.6 % [4.5; 11.0] | 26.8 / -5.4 | 4/25 |
| cotton | drip | calendar_5d | 8659 (1364) | 38 | 68.6 | 0.860 | 157 | 8.7 % [5.6; 12.1] | 28.2 / -4.4 | 3/25 |
| cotton | drip | calendar_5d_safe | 13231 (1887) | 38 | 8.6 | 0.993 | 401 | -29.1 % [-31.0; -27.1] | -20.0 / -38.4 | 25/25 |
| cotton | drip | calendar_7d | 8614 (1357) | 27 | 68.3 | 0.856 | 156 | 9.3 % [6.1; 12.7] | 28.8 / -3.9 | 3/25 |
| cotton | drip | calendar_best | 13058 (1783) | 194 | 11.1 | 0.994 | 382 | -28.2 % [-30.1; -26.3] | -19.9 / -37.2 | 25/25 |
| cotton | drip | sutech | 9352 (1211) | 111 | 0.0 | 1.000 | 44 | — | — | — |
| cotton | furrow | calendar_10d | 17209 (2625) | 19 | 60.3 | 0.880 | 123 | 2.6 % [-0.5; 5.6] | 18.8 / -11.7 | 8/25 |
| cotton | furrow | calendar_10d_safe | 25564 (3702) | 19 | 7.4 | 0.993 | 406 | -31.0 % [-33.2; -28.8] | -21.9 / -41.7 | 25/25 |
| cotton | furrow | calendar_14d | 16484 (2514) | 13 | 57.4 | 0.870 | 113 | 7.1 % [3.9; 10.3] | 24.0 / -7.9 | 6/25 |
| cotton | furrow | calendar_7d | 17118 (2611) | 27 | 62.4 | 0.887 | 117 | 3.2 % [0.1; 6.2] | 19.4 / -11.3 | 7/25 |
| cotton | furrow | calendar_best | 24063 (3267) | 38 | 9.2 | 0.993 | 330 | -26.8 % [-29.2; -24.5] | -16.7 / -38.3 | 25/25 |
| cotton | furrow | sutech | 17618 (2720) | 20 | 0.0 | 1.000 | 14 | — | — | — |

Water-balance closure check: max |error| = 4.55e-12 mm over all 600 runs.
