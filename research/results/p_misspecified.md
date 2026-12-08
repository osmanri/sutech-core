# Su-Tech when the real depletion fraction p is lower than the bot's (loam)

Real p = bot p x p_mult (mean ETc-adjusted p of the crop on the study weather, FAO-56 Table 22 footnote). Reanalysis weather, probably high ET0: a stress test, not a prediction. Calendar = strongest equal-yield calendar searched on the REAL field. 5 regions x 5 seasons x 2 methods per row.

| crop | scenario | p_mult | strategy | water vs calendar (mean / worst season) | seasons with less water | stress days (Su-Tech / calendar) | relative yield (Su-Tech mean / worst) |
|---|---|---|---|---|---|---|---|
| cotton | p_as_in_model | 1.0 | sutech_no_check | -29.5 % / -20.1 % | 50/50 | 0.0 / 8.7 | 1.000 / 1.000 |
| cotton | p_as_in_model | 1.0 | sutech_weekly_check | -24.0 % / -4.2 % | 50/50 | 0.0 / 8.7 | 1.000 / 1.000 |
| cotton | p_real_lower | 0.786 | sutech_no_check | -33.2 % / -24.0 % | 50/50 | 0.5 / 10.7 | 1.000 / 0.999 |
| cotton | p_real_lower | 0.786 | sutech_weekly_check | -28.9 % / -14.1 % | 50/50 | 0.3 / 10.7 | 1.000 / 0.999 |
| corn | p_as_in_model | 1.0 | sutech_no_check | -19.4 % / -11.9 % | 50/50 | 0.0 / 7.2 | 1.000 / 1.000 |
| corn | p_as_in_model | 1.0 | sutech_weekly_check | -16.1 % / +1.0 % | 49/50 | 0.0 / 7.2 | 1.000 / 1.000 |
| corn | p_real_lower | 0.633 | sutech_no_check | -26.5 % / -19.3 % | 50/50 | 1.4 / 9.5 | 1.000 / 0.998 |
| corn | p_real_lower | 0.633 | sutech_weekly_check | -24.4 % / -11.0 % | 50/50 | 1.5 / 9.5 | 1.000 / 0.997 |
