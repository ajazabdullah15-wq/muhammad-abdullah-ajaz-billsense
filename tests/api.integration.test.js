/**
 * BillSense Automated API Integration, Security, Weighted Forecast & GDPR Test Suite
 * Run with: node --test tests/*.test.js
 * Author: Muhammad Abdullah Ajaz (70206685) | LHPK 6017 Computing Project
 */

const test = require('node:test');
const assert = require('node:assert/strict');
const { createBillSenseServer } = require('../src/server');
const { hashPassword, verifyPassword, signToken, verifyToken } = require('../src/services/authService');
const {
  calculateTieredElectricityCost,
  forecastWeightedElectricity,
  compareWithPeers
} = require('../src/forecastEngine');
const { DEFAULT_TARIFF_CONFIGS } = require('../src/config/tariffs');

test('AuthService hashes password with unique salt and verifies securely', () => {
  const h1 = hashPassword('BillSense2026!');
  const h2 = hashPassword('BillSense2026!');
  assert.notEqual(h1, h2);
  assert.equal(verifyPassword('BillSense2026!', h1), true);
  assert.equal(verifyPassword('WrongPassword!', h1), false);
});

test('AuthService rejects short passwords (<8 chars)', () => {
  assert.throws(() => hashPassword('short'), /at least 8/);
});

test('AuthService signs and verifies JWT token and rejects tampered signature', () => {
  const tok = signToken({ sub: 'user-1', tier: 'medium' }, 120);
  const decoded = verifyToken(tok);
  assert.equal(decoded.sub, 'user-1');
  assert.throws(() => verifyToken(tok + 'tampered'), /Invalid token signature/);
});

test('Tariff engine supports UK GBP config with standing charge and 5% VAT', () => {
  const gbpCost = calculateTieredElectricityCost(300, DEFAULT_TARIFF_CONFIGS.GBP_RESIDENTIAL);
  // 250*0.24 + 50*0.29 = 60 + 14.5 = 74.5 + 18 standing = 92.5 * 1.05 = 97.125 -> 97.13
  assert.equal(gbpCost, 97.13);
});

test('Weighted moving average reacts faster to mid-month AC load spike and returns confidence band', () => {
  const spikeReadings = [
    { day: 1, readingKwh: 10000 },
    { day: 6, readingKwh: 10050 },  // 10 kWh/day early
    { day: 11, readingKwh: 10110 }, // 12 kWh/day mid
    { day: 16, readingKwh: 10210 }  // 20 kWh/day sudden AC spike!
  ];
  const res = forecastWeightedElectricity(spikeReadings, 30);
  assert.equal(res.method, 'weighted-moving-average');
  assert.ok(res.weightedDailyRate > 14.0, 'Weighted rate should reflect recent spike');
  assert.ok(res.confidenceBand.lowKwh < res.confidenceBand.expectedKwh);
  assert.ok(res.confidenceBand.highKwh > res.confidenceBand.expectedKwh);
  assert.equal(res.slab4Alert, true);
});

test('Peer comparison returns zero savings when household is below peer average', () => {
  const peer = compareWithPeers(200, 'small');
  assert.equal(peer.potentialMoneySavings, 0);
  assert.equal(peer.potentialCo2SavingsKg, 0);
  assert.ok(peer.pctVsPeer < 0);
});

test('Full end-to-end HTTP API lifecycle: Register -> Auth -> CRUD -> Monotonic Guard -> Forecast -> Tariff -> GDPR Erasure', async () => {
  const server = createBillSenseServer();
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address();
  const base = `http://127.0.0.1:${port}`;

  try {
    // 1. Health endpoint
    const health = await fetch(`${base}/api/health`).then(r => r.json());
    assert.equal(health.status, 'ok');

    // 2. Unauthenticated request blocked
    const unauth = await fetch(`${base}/api/readings`);
    assert.equal(unauth.status, 401);

    // 3. Register user (Privacy: no address required)
    const regRes = await fetch(`${base}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Abdullah Ajaz',
        email: 'test@billsense.dev',
        password: 'SecurePassword123!',
        householdTier: 'medium'
      })
    });
    assert.equal(regRes.status, 201);
    const { token } = await regRes.json();
    const authHeaders = { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` };

    // 4. Add Day 1 and Day 15 meter readings
    const r1 = await fetch(`${base}/api/readings`, {
      method: 'POST', headers: authHeaders,
      body: JSON.stringify({ day: 1, readingKwh: 10218, inputSource: 'manual' })
    });
    assert.equal(r1.status, 201);

    const r2 = await fetch(`${base}/api/readings`, {
      method: 'POST', headers: authHeaders,
      body: JSON.stringify({ day: 15, readingKwh: 10436, inputSource: 'ocr' })
    });
    assert.equal(r2.status, 201);

    // 5. Monotonic validation rejects decreasing reading on Day 20
    const badReading = await fetch(`${base}/api/readings`, {
      method: 'POST', headers: authHeaders,
      body: JSON.stringify({ day: 20, readingKwh: 10300, inputSource: 'manual' })
    });
    assert.equal(badReading.status, 400);

    // 6. Forecast endpoint returns linear, weighted, peer & BCS disclaimer
    const fc = await fetch(`${base}/api/forecast/current`, { headers: authHeaders }).then(r => r.json());
    assert.equal(fc.linearForecast.projectedKwh, 467.1);
    assert.equal(fc.linearForecast.projectedBill, 18189.2);
    assert.equal(fc.peerComparison.potentialCo2SavingsKg, 36.58);
    assert.ok(fc.disclaimer.includes('FPA'));

    // 7. Editable Tariff Config update
    const tar = await fetch(`${base}/api/tariffs/config`, {
      method: 'PUT', headers: authHeaders,
      body: JSON.stringify({ standingCharge: 500, taxPct: 10 })
    }).then(r => r.json());
    assert.equal(tar.tariff.standingCharge, 500);

    // 8. UK GDPR Right to Erasure deletes user + readings
    const del = await fetch(`${base}/api/users/me`, { method: 'DELETE', headers: authHeaders }).then(r => r.json());
    assert.equal(del.gdprErasureComplete, true);
    assert.equal(del.deletedReadings, 2);

    // 9. Deleted account token is immediately rejected
    const afterDel = await fetch(`${base}/api/readings`, { headers: authHeaders });
    assert.equal(afterDel.status, 401);
  } finally {
    server.close();
  }
});
