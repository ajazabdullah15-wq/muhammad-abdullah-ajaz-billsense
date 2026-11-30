/**
 * BillSense Sprint Zero Proof-of-Concept Forecasting & Carbon Savings Engine
 * Author: Muhammad Abdullah Ajaz (70206685)
 * Module: LHPK6017 Computing Project
 */

// Emission factors (kg CO2 per unit)
const ELECTRICITY_CO2_PER_KWH = 0.42; // kg CO2 / kWh
const GAS_CO2_PER_UNIT = 2.02;        // kg CO2 / m3 (standard unit)

// Anonymised peer household monthly averages by household size tier
const PEER_BENCHMARKS = {
  small:  { label: '1-2 occupants', avgKwh: 220, avgGasUnits: 45 },
  medium: { label: '3-4 occupants', avgKwh: 380, avgGasUnits: 75 },
  large:  { label: '5+ occupants',  avgKwh: 560, avgGasUnits: 110 }
};

/**
 * Calculates tiered electricity bill cost using progressive tariff slabs.
 * Slabs reflect realistic residential utility pricing structures.
 */
function calculateTieredElectricityCost(kWh) {
  if (typeof kWh !== 'number' || Number.isNaN(kWh) || kWh < 0) {
    throw new Error('kWh must be a non-negative number');
  }

  let remaining = kWh;
  let totalCost = 0;

  const slabs = [
    { limit: 100, rate: 22.0 },
    { limit: 200, rate: 32.0 },
    { limit: 300, rate: 41.0 },
    { limit: Infinity, rate: 52.0 }
  ];

  let prevLimit = 0;
  for (const slab of slabs) {
    const bandWidth = slab.limit - prevLimit;
    const unitsInBand = Math.min(remaining, bandWidth);
    totalCost += unitsInBand * slab.rate;
    remaining -= unitsInBand;
    prevLimit = slab.limit;
    if (remaining <= 0) break;
  }

  return Number(totalCost.toFixed(2));
}

/**
 * Predicts full 30-day electricity usage and bill from mid-month readings
 * using simple linear daily burn-rate projection.
 */
function forecastMonthlyElectricity(readings, billingCycleDays = 30) {
  if (!Array.isArray(readings) || readings.length < 2) {
    throw new Error('At least two meter readings are required to forecast');
  }

  const sorted = [...readings].sort((a, b) => a.day - b.day);
  const first = sorted[0];
  const last = sorted[sorted.length - 1];
  const elapsedDays = last.day - first.day;

  if (elapsedDays <= 0) {
    throw new Error('Readings must span at least one day');
  }

  const usedSoFar = last.readingKwh - first.readingKwh;
  if (usedSoFar < 0) {
    throw new Error('Latest meter reading cannot be lower than earlier reading');
  }

  const dailyAverageKwh = usedSoFar / elapsedDays;
  const projectedKwh = Number((dailyAverageKwh * billingCycleDays).toFixed(1));
  const projectedBill = calculateTieredElectricityCost(projectedKwh);

  return {
    elapsedDays,
    usedSoFar: Number(usedSoFar.toFixed(1)),
    dailyAverageKwh: Number(dailyAverageKwh.toFixed(2)),
    projectedKwh,
    projectedBill
  };
}

/**
 * Compares projected household usage against an anonymised peer group
 * and estimates monetary and CO2 savings if aligned with peer average.
 */
function compareWithPeers(projectedKwh, householdTier = 'medium') {
  const peer = PEER_BENCHMARKS[householdTier];
  if (!peer) {
    throw new Error(`Unknown household tier: ${householdTier}`);
  }

  const diffKwh = Number((projectedKwh - peer.avgKwh).toFixed(1));
  const pctVsPeer = Number(((diffKwh / peer.avgKwh) * 100).toFixed(1));
  const excessKwh = Math.max(0, diffKwh);

  const currentCost = calculateTieredElectricityCost(projectedKwh);
  const peerCost = calculateTieredElectricityCost(peer.avgKwh);
  const potentialMoneySavings = Number(Math.max(0, currentCost - peerCost).toFixed(2));
  const potentialCo2SavingsKg = Number((excessKwh * ELECTRICITY_CO2_PER_KWH).toFixed(2));

  return {
    tier: householdTier,
    tierLabel: peer.label,
    peerAvgKwh: peer.avgKwh,
    diffKwh,
    pctVsPeer,
    potentialMoneySavings,
    potentialCo2SavingsKg
  };
}

/**
 * Calculates Mean Absolute Percentage Error (MAPE) for evaluating forecast accuracy.
 */
function calculateMAPE(actuals, predictions) {
  if (actuals.length !== predictions.length || actuals.length === 0) {
    throw new Error('Actuals and predictions must be non-empty arrays of equal length');
  }
  let sumAbsPct = 0;
  for (let i = 0; i < actuals.length; i += 1) {
    if (actuals[i] === 0) continue;
    sumAbsPct += Math.abs((actuals[i] - predictions[i]) / actuals[i]);
  }
  return Number(((sumAbsPct / actuals.length) * 100).toFixed(2));
}

module.exports = {
  ELECTRICITY_CO2_PER_KWH,
  GAS_CO2_PER_UNIT,
  PEER_BENCHMARKS,
  calculateTieredElectricityCost,
  forecastMonthlyElectricity,
  compareWithPeers,
  calculateMAPE
};
