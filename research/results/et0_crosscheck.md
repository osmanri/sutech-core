# ET0 cross-check (study weather, 1 May + 195 days)

Internal consistency only: NASA POWER inputs, project Penman-Monteith (`bot/et0.py`). No weather station was used.

| location | year | PM study, mm | PM with u2 = 2 m/s, mm | Hargreaves, mm | mean POWER u2, m/s | Hargreaves / PM |
|---|---|---|---|---|---|---|
| Turkestan | 2021 | 1436 | 1128 | 961 | 3.9 | 0.67 |
| Turkestan | 2022 | 1385 | 1080 | 935 | 3.6 | 0.68 |
| Turkestan | 2023 | 1361 | 1080 | 932 | 3.6 | 0.68 |
| Turkestan | 2024 | 1261 | 1032 | 907 | 3.4 | 0.72 |
| Turkestan | 2025 | 1472 | 1134 | 971 | 3.7 | 0.66 |
| Shymkent | 2021 | 1087 | 1156 | 1009 | 1.7 | 0.93 |
| Shymkent | 2022 | 1071 | 1110 | 985 | 1.7 | 0.92 |
| Shymkent | 2023 | 1040 | 1114 | 988 | 1.7 | 0.95 |
| Shymkent | 2024 | 979 | 1050 | 952 | 1.6 | 0.97 |
| Shymkent | 2025 | 1103 | 1182 | 1038 | 1.7 | 0.94 |
| Kyzylorda | 2021 | 1393 | 1110 | 966 | 3.6 | 0.69 |
| Kyzylorda | 2022 | 1327 | 1076 | 936 | 3.4 | 0.71 |
| Kyzylorda | 2023 | 1294 | 1068 | 932 | 3.3 | 0.72 |
| Kyzylorda | 2024 | 1195 | 1008 | 888 | 3.3 | 0.74 |
| Kyzylorda | 2025 | 1355 | 1087 | 953 | 3.5 | 0.70 |
| Taraz | 2021 | 1174 | 1074 | 949 | 2.5 | 0.81 |
| Taraz | 2022 | 1103 | 1028 | 930 | 2.4 | 0.84 |
| Taraz | 2023 | 1140 | 1049 | 942 | 2.5 | 0.83 |
| Taraz | 2024 | 1037 | 988 | 913 | 2.3 | 0.88 |
| Taraz | 2025 | 1166 | 1090 | 972 | 2.4 | 0.83 |
| Taldykorgan | 2021 | 1040 | 988 | 866 | 2.4 | 0.83 |
| Taldykorgan | 2022 | 1040 | 988 | 881 | 2.3 | 0.85 |
| Taldykorgan | 2023 | 992 | 952 | 860 | 2.3 | 0.87 |
| Taldykorgan | 2024 | 951 | 930 | 853 | 2.2 | 0.90 |
| Taldykorgan | 2025 | 1050 | 992 | 887 | 2.4 | 0.84 |

Over 25 location-seasons: Hargreaves / PM = 0.66-0.97 (mean 0.81); PM with wind fixed at 2 m/s / PM study = 0.77-1.07 (mean 0.91).

Reading: if Hargreaves is far below PM, the study ET0 rests on reanalysis wind and humidity that were not checked against a station. Hargreaves itself is approximate, so this is a warning sign, not a correction.
