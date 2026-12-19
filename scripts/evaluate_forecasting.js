/**
 * BillSense Synthetic Multi-Scenario Forecasting Benchmark (MAE, RMSE, MAPE)
 * Evaluates Linear Daily Burn-Rate vs. Weighted Recent-Day Moving Average across:
 *   - 3 Household Sizes (Small 1-2, Medium 3-4, Large 5+ occupants)
 *   - Both Utilities Separately (Electricity kWh & Gas m3)
 *   - Steady Months AND Seasonal Ramp/Spike Months (Summer AC / Winter Heater)
 * Note: Uses synthetic test datasets; real household bill testing is planned in Sprint 7.
 * Author: Muhammad Abdullah Ajaz (70206685) | LHPK 6017 Computing Project
 */

const {
  forecastMonthlyElectricity,
  forecastWeightedElectricity,
  calculateErrorMetrics
} = require('../src/forecastEngine');
const { DEFAULT_TARIFF_CONFIGS } = require('../src/config/tariffs');

// 6 Synthetic Multi-Cycle Test Scenarios (27 total cycles)
// Each cycle has mid-month readings (Days 1, 6, 11, 16) + simulated Day 30 actual usage
const datasets = [
  {
    name: 'Small Household — Electricity (Steady)',
    utility: 'electricity',
    tier: 'Small (1-2)',
    tariff: DEFAULT_TARIFF_CONFIGS.PKR_ELECTRICITY,
    cycles: [
      { readings: [{ day: 1, readingKwh: 2000 }, { day: 6, readingKwh: 2034 }, { day: 11, readingKwh: 2070 }, { day: 16, readingKwh: 2107 }], actual30: 214 },
      { readings: [{ day: 1, readingKwh: 2214 }, { day: 6, readingKwh: 2251 }, { day: 11, readingKwh: 2289 }, { day: 16, readingKwh: 2328 }], actual30: 232 },
      { readings: [{ day: 1, readingKwh: 2446 }, { day: 6, readingKwh: 2480 }, { day: 11, readingKwh: 2515 }, { day: 16, readingKwh: 2553 }], actual30: 220 },
      { readings: [{ day: 1, readingKwh: 2666 }, { day: 6, readingKwh: 2704 }, { day: 11, readingKwh: 2744 }, { day: 16, readingKwh: 2786 }], actual30: 248 },
      { readings: [{ day: 1, readingKwh: 2914 }, { day: 6, readingKwh: 2949 }, { day: 11, readingKwh: 2983 }, { day: 16, readingKwh: 3016 }], actual30: 198 }
    ]
  },
  {
    name: 'Medium Household — Electricity (Summer AC Ramp)',
    utility: 'electricity',
    tier: 'Medium (3-4)',
    tariff: DEFAULT_TARIFF_CONFIGS.PKR_ELECTRICITY,
    cycles: [
      { readings: [{ day: 1, readingKwh: 10000 }, { day: 6, readingKwh: 10055 }, { day: 11, readingKwh: 10122 }, { day: 16, readingKwh: 10205 }], actual30: 446 },
      { readings: [{ day: 1, readingKwh: 10446 }, { day: 6, readingKwh: 10510 }, { day: 11, readingKwh: 10588 }, { day: 16, readingKwh: 10682 }], actual30: 510 },
      { readings: [{ day: 1, readingKwh: 10956 }, { day: 6, readingKwh: 11018 }, { day: 11, readingKwh: 11090 }, { day: 16, readingKwh: 11178 }], actual30: 472 },
      { readings: [{ day: 1, readingKwh: 11428 }, { day: 6, readingKwh: 11495 }, { day: 11, readingKwh: 11570 }, { day: 16, readingKwh: 11655 }], actual30: 485 },
      { readings: [{ day: 1, readingKwh: 11913 }, { day: 6, readingKwh: 11970 }, { day: 11, readingKwh: 12032 }, { day: 16, readingKwh: 12104 }], actual30: 405 }
    ]
  },
  {
    name: 'Large Household — Electricity (Peak Seasonal Spike)',
    utility: 'electricity',
    tier: 'Large (5+)',
    tariff: DEFAULT_TARIFF_CONFIGS.PKR_ELECTRICITY,
    cycles: [
      { readings: [{ day: 1, readingKwh: 25000 }, { day: 6, readingKwh: 25082 }, { day: 11, readingKwh: 25175 }, { day: 16, readingKwh: 25292 }], actual30: 632 },
      { readings: [{ day: 1, readingKwh: 25632 }, { day: 6, readingKwh: 25725 }, { day: 11, readingKwh: 25830 }, { day: 16, readingKwh: 25958 }], actual30: 695 },
      { readings: [{ day: 1, readingKwh: 26327 }, { day: 6, readingKwh: 26415 }, { day: 11, readingKwh: 26512 }, { day: 16, readingKwh: 26630 }], actual30: 642 },
      { readings: [{ day: 1, readingKwh: 26969 }, { day: 6, readingKwh: 27050 }, { day: 11, readingKwh: 27138 }, { day: 16, readingKwh: 27240 }], actual30: 572 },
      { readings: [{ day: 1, readingKwh: 27541 }, { day: 6, readingKwh: 27630 }, { day: 11, readingKwh: 27722 }, { day: 16, readingKwh: 27828 }], actual30: 602 }
    ]
  },
  {
    name: 'Small Household — Gas (Steady Cooking)',
    utility: 'gas',
    tier: 'Small (1-2)',
    tariff: DEFAULT_TARIFF_CONFIGS.PKR_GAS,
    cycles: [
      { readings: [{ day: 1, readingKwh: 1200 }, { day: 6, readingKwh: 1207 }, { day: 11, readingKwh: 1215 }, { day: 16, readingKwh: 1222 }], actual30: 44 },
      { readings: [{ day: 1, readingKwh: 1244 }, { day: 6, readingKwh: 1252 }, { day: 11, readingKwh: 1260 }, { day: 16, readingKwh: 1269 }], actual30: 51 },
      { readings: [{ day: 1, readingKwh: 1295 }, { day: 6, readingKwh: 1302 }, { day: 11, readingKwh: 1309 }, { day: 16, readingKwh: 1317 }], actual30: 45 },
      { readings: [{ day: 1, readingKwh: 1340 }, { day: 6, readingKwh: 1348 }, { day: 11, readingKwh: 1356 }, { day: 16, readingKwh: 1365 }], actual30: 49 }
    ]
  },
  {
    name: 'Medium Household — Gas (Winter Heater Ramp)',
    utility: 'gas',
    tier: 'Medium (3-4)',
    tariff: DEFAULT_TARIFF_CONFIGS.PKR_GAS,
    cycles: [
      { readings: [{ day: 1, readingKwh: 4000 }, { day: 6, readingKwh: 4010 }, { day: 11, readingKwh: 4023 }, { day: 16, readingKwh: 4039 }], actual30: 86 },
      { readings: [{ day: 1, readingKwh: 4086 }, { day: 6, readingKwh: 4099 }, { day: 11, readingKwh: 4115 }, { day: 16, readingKwh: 4135 }], actual30: 108 },
      { readings: [{ day: 1, readingKwh: 4194 }, { day: 6, readingKwh: 4206 }, { day: 11, readingKwh: 4220 }, { day: 16, readingKwh: 4236 }], actual30: 90 },
      { readings: [{ day: 1, readingKwh: 4284 }, { day: 6, readingKwh: 4295 }, { day: 11, readingKwh: 4307 }, { day: 16, readingKwh: 4322 }], actual30: 81 }
    ]
  },
  {
    name: 'Large Household — Gas (Peak Winter Heating)',
    utility: 'gas',
    tier: 'Large (5+)',
    tariff: DEFAULT_TARIFF_CONFIGS.PKR_GAS,
    cycles: [
      { readings: [{ day: 1, readingKwh: 8000 }, { day: 6, readingKwh: 8015 }, { day: 11, readingKwh: 8034 }, { day: 16, readingKwh: 8058 }], actual30: 128 },
      { readings: [{ day: 1, readingKwh: 8128 }, { day: 6, readingKwh: 8145 }, { day: 11, readingKwh: 8166 }, { day: 16, readingKwh: 8192 }], actual30: 140 },
      { readings: [{ day: 1, readingKwh: 8268 }, { day: 6, readingKwh: 8284 }, { day: 11, readingKwh: 8302 }, { day: 16, readingKwh: 8324 }], actual30: 120 },
      { readings: [{ day: 1, readingKwh: 8388 }, { day: 6, readingKwh: 8405 }, { day: 11, readingKwh: 8425 }, { day: 16, readingKwh: 8448 }], actual30: 126 }
    ]
  }
];

const summary = [];
const allActuals = [], allLinPreds = [], allWtPreds = [];

for (const ds of datasets) {
  const actuals = [], linPreds = [], wtPreds = [];
  for (const c of ds.cycles) {
    const lin = forecastMonthlyElectricity(c.readings, 30, ds.tariff);
    const wt = forecastWeightedElectricity(c.readings, 30, ds.tariff);
    actuals.push(c.actual30);
    linPreds.push(lin.projectedKwh);
    wtPreds.push(wt.projectedKwh);
    allActuals.push(c.actual30);
    allLinPreds.push(lin.projectedKwh);
    allWtPreds.push(wt.projectedKwh);
  }
  const mLin = calculateErrorMetrics(actuals, linPreds);
  const mWt = calculateErrorMetrics(actuals, wtPreds);
  summary.push({ ...ds, mLin, mWt });
}

const overallLin = calculateErrorMetrics(allActuals, allLinPreds);
const overallWt = calculateErrorMetrics(allActuals, allWtPreds);

console.log('BillSense Synthetic Multi-Scenario Benchmark (27 cycles / 6 scenarios)');
console.log('---------------------------------------------------------------------');
for (const s of summary) {
  const winner = s.mWt.mape < s.mLin.mape ? 'Weighted MA' : 'Linear';
  console.log(`${s.name}: Linear MAPE=${s.mLin.mape}% (MAE ${s.mLin.mae}) | Weighted MAPE=${s.mWt.mape}% (MAE ${s.mWt.mae}) -> ${winner}`);
  if (s.mLin.mape > 10 || s.mWt.mape > 10) {
    throw new Error(`OBJ-2 threshold exceeded on ${s.name}`);
  }
}
console.log('---------------------------------------------------------------------');
console.log('SYNTHETIC_BENCHMARK_PASS | Linear Overall:', overallLin, '| Weighted Overall:', overallWt);

