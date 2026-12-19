# BillSense Forecasting Benchmark Report (Synthetic Test Datasets)

**Author:** Muhammad Abdullah Ajaz (`70206685`) | **Module:** LHPK 6017 Computing Project  
**Reproducible Script:** `npm run benchmark` (`node scripts/evaluate_forecasting.js`)

> **Important Methodological Note:** All 27 billing cycles evaluated below come from **synthetic test datasets** constructed to simulate steady usage and sudden seasonal load ramps (summer air-conditioning and winter gas heaters) across Small (1–2), Medium (3–4), and Large (5+) households. They validate the mathematical behaviour of the forecasting models, **not real-world household accuracy**. Evaluation against real multi-month residential utility bills is scheduled for Sprint 7.

## Why Weighted Moving Average Was Added Alongside Linear Burn-Rate
In Sprint 0, BillSense only extrapolated a flat linear daily burn-rate (`usedSoFar / elapsedDays * 30`). Testing showed that when consumption jumps midway through a billing cycle (such as turning on AC units in week 2), a flat linear average lags behind the new consumption level. Adding an exponentially weighted recent-day moving average places more weight on recent intervals so the forecast adapts faster to sudden usage changes.

## Synthetic Benchmark Results (MAE, RMSE, MAPE Across 27 Cycles / 6 Scenarios)

| Synthetic Test Scenario (Tier & Utility) | Linear MAE | Linear RMSE | Linear MAPE | Weighted MAE | Weighted RMSE | Weighted MAPE | Better Model |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| Small Household — Electricity (Steady) | 4.80 | 5.51 | **2.14%** | 3.90 | 4.20 | **1.75%** | Weighted MA |
| Medium Household — Electricity (Summer AC Ramp) | 31.20 | 31.67 | **6.71%** | 19.50 | 19.81 | **4.20%** | Weighted MA |
| Large Household — Electricity (Peak Seasonal Spike) | 37.00 | 37.77 | **5.86%** | 23.20 | 23.59 | **3.68%** | Weighted MA |
| Small Household — Gas (Steady Cooking) | 0.75 | 0.87 | **1.56%** | 0.63 | 0.83 | **1.29%** | Weighted MA |
| Medium Household — Gas (Winter Heater Ramp) | 7.25 | 7.50 | **7.85%** | 4.63 | 4.80 | **5.00%** | Weighted MA |
| Large Household — Gas (Peak Winter Heating) | 9.50 | 9.85 | **7.34%** | 5.75 | 6.05 | **4.44%** | Weighted MA |
| **Combined Synthetic Average (27 Cycles)** | **16.11** | **21.87** | **5.20%** | **10.26** | **13.71** | **3.37%** | **Weighted MA** |

## Observations & Next Validation Step
- On steady small-household test cycles, both models stay closely aligned (`1.29%–2.14%` MAPE).
- On mid-cycle ramp scenarios (summer AC and winter gas heaters), the Weighted Moving Average reduced error noticeably compared to Linear Burn-Rate (e.g., `6.71% → 4.20%` on Medium Electricity and `7.85% → 5.00%` on Medium Gas).
- Because synthetic data is cleaner than real residential meter logs, these figures represent an **initial algorithmic verification**. Sprint 7 will evaluate both models on real multi-month household electricity and gas bills to test whether the `<= 10%` MAPE objective (`OBJ-2`) holds under real-world noise.
