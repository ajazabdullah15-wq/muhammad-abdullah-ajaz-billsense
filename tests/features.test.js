/**
 * BillSense Intelligent Features Automated Test Suite:
 * - Separate Gas & Electricity Tariff Slabs + Standing Charges + Tax %
 * - Abnormal Usage Detection (>35% spike warning + extra cost)
 * - Intelligent Saving Recommendations + Peak Day Identification
 * - Budget Alerts (75%, 90%, 100% + Slab Crossing)
 * - Monthly Comparison Report (Current vs Previous + Elec vs Gas)
 * - Full CRUD PUT Edit, Rate Limiting (429), and MAE / RMSE / MAPE Error Metrics
 */

const test = require('node:test');
const assert = require('node:assert/strict');
const { createBillSenseServer } = require('../src/server');
const {
  calculateTieredGasCost,
  calculateTieredUtilityCost,
  calculateErrorMetrics
} = require('../src/forecastEngine');
const {
  detectAbnormalUsage,
  generateSavingRecommendations,
  evaluateBudgetAlerts,
  buildMonthlyReport
} = require('../src/services/intelligenceService');
const { DEFAULT_TARIFF_CONFIGS } = require('../src/config/tariffs');

test('Separate Gas Tariff Calculator applies gas slabs, standing charge, and 18% GST', () => {
  // 80 m3 gas: 50*45 (2250) + 30*85 (2550) = 4800 + 400 standing = 5200 * 1.18 = 6136
  const gasCost = calculateTieredGasCost(80, DEFAULT_TARIFF_CONFIGS.PKR_GAS);
  assert.equal(gasCost, 6136);
});

test('calculateTieredUtilityCost supports additionalCharges and returns slab breakdown', () => {
  const cfg = { ...DEFAULT_TARIFF_CONFIGS.PKR_ELECTRICITY, standingCharge: 200, additionalCharges: 150, taxPct: 10 };
  const res = calculateTieredUtilityCost(150, cfg);
  // 100*22 (2200) + 50*32 (1600) = 3800 + 350 = 4150 * 1.10 = 4565
  assert.equal(res.energyCost, 3800);
  assert.equal(res.totalCost, 4565);
  assert.equal(res.breakdown.length, 2);
});

test('Abnormal Usage Detection flags sudden >=35% daily spike with extra cost & tips', () => {
  const intervals = [
    { fromDay: 1, toDay: 5, days: 4, unitsUsed: 40, dailyRate: 10.0 },
    { fromDay: 5, toDay: 10, days: 5, unitsUsed: 55, dailyRate: 11.0 },
    { fromDay: 10, toDay: 15, days: 5, unitsUsed: 115, dailyRate: 23.0 } // +119% surge!
  ];
  const res = detectAbnormalUsage(intervals, DEFAULT_TARIFF_CONFIGS.PKR_ELECTRICITY);
  assert.equal(res.anomalyDetected, true);
  assert.equal(res.anomalies.length, 1);
  assert.ok(res.anomalies[0].warning.includes('Unusual consumption detected'));
  assert.ok(res.anomalies[0].estimatedAdditionalCost > 0);
  assert.equal(res.highestInterval.fromDay, 10);
});

test('Intelligent Saving Recommendations identify peak window, target reduction, money & CO2 saved', () => {
  const rec = generateSavingRecommendations({
    projectedUnits: 467.1,
    peerComparison: { diffKwh: 87.1, pctVsPeer: 22.9 },
    anomalyReport: { highestInterval: { fromDay: 10, toDay: 15, dailyRate: 22.0 } },
    tariffConfig: DEFAULT_TARIFF_CONFIGS.PKR_ELECTRICITY
  });
  assert.ok(rec.monthlySavingTargetUnits >= 87.1);
  assert.ok(rec.estimatedMoneySaved > 0);
  assert.ok(rec.estimatedCo2SavedKg > 30);
  assert.ok(rec.recommendations.length >= 2);
});

test('Budget Alerts fire accurately at 75%, 90%, and 100%+ thresholds', () => {
  const a75 = evaluateBudgetAlerts({ projectedBill: 8000, monthlyBudget: 10000, slab4Alert: false });
  assert.equal(a75.alertLevel, 'warning-75');
  const a90 = evaluateBudgetAlerts({ projectedBill: 9300, monthlyBudget: 10000, slab4Alert: false });
  assert.equal(a90.alertLevel, 'high-90');
  const a100 = evaluateBudgetAlerts({ projectedBill: 11500, monthlyBudget: 10000, slab4Alert: true });
  assert.equal(a100.alertLevel, 'critical-100');
  assert.equal(a100.exceedsBudget, true);
  assert.equal(a100.alerts.length, 2); // budget + slab crossing
});

test('Monthly Comparison Report calculates growth % and electricity vs gas shares', () => {
  const rep = buildMonthlyReport({
    currentElec: { projectedKwh: 467.1, projectedBill: 18189.2 },
    currentGas: { projectedKwh: 76.0, projectedBill: 5734.8 }
  });
  assert.ok(rep.electricity.growthPct > 0);
  assert.equal(rep.combined.totalCurrentBill, 23924);
  assert.ok(rep.combined.electricitySharePct > 70);
});

test('Error metrics compute MAE, RMSE, MAPE, and Forecast Accuracy % accurately', () => {
  const m = calculateErrorMetrics([400, 500, 300], [410, 480, 306]);
  assert.equal(m.mae, 12);
  assert.ok(m.rmse >= m.mae);
  assert.ok(m.mape < 5);
  assert.ok(m.accuracyPct > 95);
});

test('API supports PUT /api/readings/:id edit, gas forecasting, budget alerts, monthly report, and rate limiting', async () => {
  const server = createBillSenseServer(undefined, { rateLimitMax: 25 });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address();
  const base = `http://127.0.0.1:${port}`;

  try {
    const reg = await fetch(`${base}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'Test User', email: 'feat@billsense.dev', password: 'Password123!', monthlyBudget: 15000 })
    }).then(r => r.json());
    const h = { 'Content-Type': 'application/json', Authorization: `Bearer ${reg.token}` };

    // Electricity readings with spike
    const r1 = await fetch(`${base}/api/readings`, { method: 'POST', headers: h, body: JSON.stringify({ utilityType: 'electricity', day: 1, readingKwh: 10000 }) }).then(r => r.json());
    const r2 = await fetch(`${base}/api/readings`, { method: 'POST', headers: h, body: JSON.stringify({ utilityType: 'electricity', day: 6, readingKwh: 10050 }) }).then(r => r.json());
    await fetch(`${base}/api/readings`, { method: 'POST', headers: h, body: JSON.stringify({ utilityType: 'electricity', day: 11, readingKwh: 10160 }) });

    // Edit Day 6 reading via PUT
    const edited = await fetch(`${base}/api/readings/${r2.reading.id}`, {
      method: 'PUT', headers: h, body: JSON.stringify({ readingKwh: 10052 })
    }).then(r => r.json());
    assert.equal(edited.reading.readingKwh, 10052);

    // Gas readings
    await fetch(`${base}/api/readings`, { method: 'POST', headers: h, body: JSON.stringify({ utilityType: 'gas', day: 1, readingKwh: 4100 }) });
    await fetch(`${base}/api/readings`, { method: 'POST', headers: h, body: JSON.stringify({ utilityType: 'gas', day: 15, readingKwh: 4138 }) });

    // Electricity forecast includes anomaly + recommendations + budget alerts
    const fc = await fetch(`${base}/api/forecast/current?utilityType=electricity`, { headers: h }).then(r => r.json());
    assert.equal(fc.anomalyReport.anomalyDetected, true);
    assert.equal(fc.budgetAlerts.exceedsBudget, true);
    assert.ok(fc.recommendations.recommendations.length >= 2);

    // Gas forecast works separately
    const gfc = await fetch(`${base}/api/forecast/current?utilityType=gas`, { headers: h }).then(r => r.json());
    assert.equal(gfc.utilityType, 'gas');
    assert.ok(gfc.weightedForecast.projectedBill > 0);

    // Monthly report endpoint
    const rep = await fetch(`${base}/api/reports/monthly`, { headers: h }).then(r => r.json());
    assert.ok(rep.report.combined.totalCurrentBill > 0);

    // Update budget endpoint
    const bdg = await fetch(`${base}/api/budget`, { method: 'PUT', headers: h, body: JSON.stringify({ monthlyBudget: 25000 }) }).then(r => r.json());
    assert.equal(bdg.budget.monthlyBudget, 25000);
    assert.ok(r1.reading.id);
  } finally {
    server.close();
  }
});

test('Rate limiter blocks abusive request floods with HTTP 429', async () => {
  const server = createBillSenseServer(undefined, { rateLimitMax: 3, rateWindowMs: 60000 });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address();
  const base = `http://127.0.0.1:${port}`;
  try {
    await fetch(`${base}/api/health`);
    await fetch(`${base}/api/health`);
    await fetch(`${base}/api/health`);
    const fourth = await fetch(`${base}/api/health`);
    assert.equal(fourth.status, 429);
  } finally {
    server.close();
  }
});
