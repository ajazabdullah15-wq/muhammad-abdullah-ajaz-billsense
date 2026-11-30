const test = require('node:test');
const assert = require('node:assert/strict');
const {
  calculateTieredElectricityCost,
  forecastMonthlyElectricity,
  compareWithPeers,
  calculateMAPE
} = require('../src/forecastEngine');

test('calculateTieredElectricityCost computes progressive tariff slabs accurately', () => {
  assert.equal(calculateTieredElectricityCost(100), 2200);
  assert.equal(calculateTieredElectricityCost(250), 100 * 22 + 100 * 32 + 50 * 41);
});

test('forecastMonthlyElectricity projects 30-day usage and bill from mid-month readings', () => {
  const result = forecastMonthlyElectricity(
    [
      { day: 1, readingKwh: 1000 },
      { day: 11, readingKwh: 1150 }
    ],
    30
  );
  assert.equal(result.elapsedDays, 10);
  assert.equal(result.usedSoFar, 150);
  assert.equal(result.dailyAverageKwh, 15);
  assert.equal(result.projectedKwh, 450);
  assert.ok(result.projectedBill > 0);
});

test('compareWithPeers computes excess kWh, cost savings, and CO2 reduction', () => {
  const cmp = compareWithPeers(480, 'medium');
  assert.equal(cmp.peerAvgKwh, 380);
  assert.equal(cmp.diffKwh, 100);
  assert.equal(cmp.potentialCo2SavingsKg, 42);
  assert.ok(cmp.potentialMoneySavings > 0);
});

test('calculateMAPE stays under 10% target on realistic validation sample', () => {
  const mape = calculateMAPE([400, 450, 500], [412, 435, 515]);
  assert.ok(mape <= 10);
});

test('forecastMonthlyElectricity rejects decreasing meter readings', () => {
  assert.throws(
    () =>
      forecastMonthlyElectricity([
        { day: 1, readingKwh: 500 },
        { day: 5, readingKwh: 480 }
      ]),
    /cannot be lower/
  );
});
