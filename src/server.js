/**
 * BillSense Full-Stack Layered REST API Server & Static Web App Host
 * Features:
 * - Salted scrypt + HMAC-SHA256 JWT Auth + Rate Limiting + Security Headers
 * - Complete Electricity & Gas Meter Reading CRUD (POST, GET, PUT edit, DELETE)
 * - Advanced Forecasting (Linear vs Weighted Moving Average + Low/Expected/High Confidence Band)
 * - Abnormal Usage Detection + Intelligent Saving Recommendations
 * - Monthly Budget & Bill Alerts (75%, 90%, 100% + Slab-4 Crossing)
 * - Monthly Comparison Report (Current vs Previous, Electricity vs Gas)
 * - UK GDPR Right to Erasure (DELETE /api/users/me)
 * Author: Muhammad Abdullah Ajaz (70206685) | LHPK 6017 Computing Project
 */

const fs = require('fs');
const path = require('path');
const http = require('http');
const { URL } = require('url');
const { hashPassword, verifyPassword, signToken, verifyToken } = require('./services/authService');
const {
  forecastMonthlyElectricity,
  forecastWeightedElectricity,
  compareWithPeers
} = require('./forecastEngine');
const {
  detectAbnormalUsage,
  generateSavingRecommendations,
  evaluateBudgetAlerts,
  buildMonthlyReport
} = require('./services/intelligenceService');
const { BillSenseRepository } = require('./repositories/memoryStore');

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', chunk => {
      raw += chunk;
      if (raw.length > 1e6) reject(new Error('Payload too large'));
    });
    req.on('end', () => {
      if (!raw) return resolve({});
      try { resolve(JSON.parse(raw)); }
      catch { reject(new Error('Invalid JSON payload')); }
    });
    req.on('error', reject);
  });
}

function sendJson(res, status, data) {
  res.writeHead(status, {
    'Content-Type': 'application/json',
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'DENY',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS'
  });
  res.end(JSON.stringify(data));
}

function createBillSenseServer(repo = new BillSenseRepository(), opts = {}) {
  const rateLimitMax = opts.rateLimitMax ?? 200; // requests per minute per IP
  const rateWindowMs = opts.rateWindowMs ?? 60_000;
  const rateBuckets = new Map();

  function checkRateLimit(ip) {
    const now = Date.now();
    const bucket = rateBuckets.get(ip) || { count: 0, resetAt: now + rateWindowMs };
    if (now > bucket.resetAt) {
      bucket.count = 0;
      bucket.resetAt = now + rateWindowMs;
    }
    bucket.count += 1;
    rateBuckets.set(ip, bucket);
    return bucket.count <= rateLimitMax;
  }

  return http.createServer(async (req, res) => {
    const clientIp = req.socket?.remoteAddress || 'local';
    if (!checkRateLimit(clientIp)) {
      return sendJson(res, 429, { error: 'Rate limit exceeded. Please retry in 60 seconds.' });
    }
    if (req.method === 'OPTIONS') return sendJson(res, 204, {});

    const parsed = new URL(req.url, 'http://localhost');
    const pathname = parsed.pathname;

    // Serve Web App UI on root
    if (req.method === 'GET' && (pathname === '/' || pathname === '/index.html')) {
      const uiPath = path.join(__dirname, '..', 'prototype', 'index.html');
      if (fs.existsSync(uiPath)) {
        res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
        return res.end(fs.readFileSync(uiPath, 'utf8'));
      }
    }

    try {
      if (req.method === 'GET' && pathname === '/api/health') {
        return sendJson(res, 200, { status: 'ok', service: 'BillSense Intelligent API', studentId: '70206685' });
      }

      // POST /api/auth/register
      if (req.method === 'POST' && pathname === '/api/auth/register') {
        const body = await readJsonBody(req);
        if (!body.name || !body.email || !body.password) {
          return sendJson(res, 400, { error: 'name, email, and password are required' });
        }
        const passwordHash = hashPassword(body.password);
        const user = repo.createUser({
          name: body.name,
          email: body.email,
          passwordHash,
          householdTier: body.householdTier || 'medium',
          currency: body.currency || 'PKR',
          monthlyBudget: body.monthlyBudget ?? 16000
        });
        const token = signToken({ sub: user.id, email: user.email, tier: user.householdTier });
        return sendJson(res, 201, {
          token,
          user: { id: user.id, name: user.name, email: user.email, householdTier: user.householdTier, currency: user.currency }
        });
      }

      // POST /api/auth/login
      if (req.method === 'POST' && pathname === '/api/auth/login') {
        const body = await readJsonBody(req);
        const user = repo.findUserByEmail(body.email || '');
        if (!user || !verifyPassword(body.password || '', user.passwordHash)) {
          return sendJson(res, 401, { error: 'Invalid email or password' });
        }
        const token = signToken({ sub: user.id, email: user.email, tier: user.householdTier });
        return sendJson(res, 200, {
          token,
          user: { id: user.id, name: user.name, email: user.email, householdTier: user.householdTier, currency: user.currency }
        });
      }

      // Protected JWT Middleware
      const authHeader = req.headers.authorization || '';
      if (!authHeader.startsWith('Bearer ')) {
        return sendJson(res, 401, { error: 'Authorization Bearer token required' });
      }
      let claims;
      try { claims = verifyToken(authHeader.slice(7)); }
      catch (err) { return sendJson(res, 401, { error: err.message }); }

      const user = repo.findUserById(claims.sub);
      if (!user) return sendJson(res, 401, { error: 'Account no longer exists' });

      // GET /api/readings
      if (req.method === 'GET' && pathname === '/api/readings') {
        const utilityType = parsed.searchParams.get('utilityType');
        return sendJson(res, 200, { readings: repo.listReadings(user.id, utilityType) });
      }

      // POST /api/readings
      if (req.method === 'POST' && pathname === '/api/readings') {
        const body = await readJsonBody(req);
        const record = repo.addReading(user.id, {
          utilityType: body.utilityType || 'electricity',
          day: Number(body.day),
          readingKwh: Number(body.readingKwh),
          inputSource: body.inputSource || 'manual'
        });
        return sendJson(res, 201, { reading: record });
      }

      // PUT /api/readings/:id (Edit reading with monotonic validation)
      if (req.method === 'PUT' && pathname.startsWith('/api/readings/')) {
        const id = pathname.split('/').pop();
        const body = await readJsonBody(req);
        const updated = repo.updateReading(user.id, id, body);
        return sendJson(res, 200, { reading: updated });
      }

      // DELETE /api/readings/:id
      if (req.method === 'DELETE' && pathname.startsWith('/api/readings/')) {
        const id = pathname.split('/').pop();
        const removed = repo.deleteReading(user.id, id);
        return sendJson(res, removed ? 200 : 404, { deleted: removed });
      }

      // GET /api/forecast/current?utilityType=electricity|gas
      if (req.method === 'GET' && pathname === '/api/forecast/current') {
        const utilityType = parsed.searchParams.get('utilityType') || 'electricity';
        const readings = repo.listReadings(user.id, utilityType);
        const tariff = repo.getTariff(user.id, utilityType);
        const linear = forecastMonthlyElectricity(readings, 30, tariff);
        const weighted = forecastWeightedElectricity(readings, 30, tariff);
        const peer = compareWithPeers(weighted.projectedKwh, user.householdTier, tariff);
        const anomalyReport = detectAbnormalUsage(weighted.intervals, tariff);
        const recommendations = generateSavingRecommendations({
          projectedUnits: weighted.projectedKwh,
          peerComparison: peer,
          anomalyReport,
          tariffConfig: tariff
        });
        const budgetCfg = repo.getBudget(user.id);
        const budgetAlerts = evaluateBudgetAlerts({
          projectedBill: weighted.projectedBill,
          monthlyBudget: budgetCfg.monthlyBudget,
          slab4Alert: weighted.slab4Alert,
          currency: tariff.currency
        });

        return sendJson(res, 200, {
          utilityType,
          linearForecast: linear,
          weightedForecast: weighted,
          peerComparison: peer,
          anomalyReport,
          recommendations,
          budgetAlerts,
          disclaimer: 'Estimates exclude variable government taxes and Fuel Price Adjustments (FPA) unless configured.'
        });
      }

      // GET /api/reports/monthly
      if (req.method === 'GET' && pathname === '/api/reports/monthly') {
        const elecReadings = repo.listReadings(user.id, 'electricity');
        const gasReadings = repo.listReadings(user.id, 'gas');
        const elecTariff = repo.getTariff(user.id, 'electricity');
        const gasTariff = repo.getTariff(user.id, 'gas');
        const currentElec = elecReadings.length >= 2 ? forecastWeightedElectricity(elecReadings, 30, elecTariff) : null;
        const currentGas = gasReadings.length >= 2 ? forecastWeightedElectricity(gasReadings, 30, gasTariff) : null;
        const report = buildMonthlyReport({ currentElec, currentGas, currency: user.currency });
        return sendJson(res, 200, { report });
      }

      // PUT /api/tariffs/config
      if (req.method === 'PUT' && pathname === '/api/tariffs/config') {
        const body = await readJsonBody(req);
        const utilityType = body.utilityType || 'electricity';
        const updated = repo.updateTariff(user.id, body, utilityType);
        return sendJson(res, 200, { tariff: updated });
      }

      // PUT /api/budget
      if (req.method === 'PUT' && pathname === '/api/budget') {
        const body = await readJsonBody(req);
        const budget = repo.updateBudget(user.id, body.monthlyBudget);
        return sendJson(res, 200, { budget });
      }

      // DELETE /api/users/me (UK GDPR Right to Erasure)
      if (req.method === 'DELETE' && pathname === '/api/users/me') {
        const result = repo.deleteUserAndData(user.id);
        return sendJson(res, 200, { gdprErasureComplete: true, ...result });
      }

      return sendJson(res, 404, { error: 'Route not found' });
    } catch (err) {
      return sendJson(res, 400, { error: err.message });
    }
  });
}

if (require.main === module) {
  const PORT = Number(process.env.PORT || 4000);
  const server = createBillSenseServer();
  server.listen(PORT, () => console.log(`BillSense Full-Stack Server running on http://localhost:${PORT}`));
}

module.exports = { createBillSenseServer };
