/**
 * BillSense Predictive Forecasting, Progressive Tariff (Electricity & Gas),
 * Error Metrics (MAE, RMSE, MAPE), and Carbon Savings Engine
 * Author: Muhammad Abdullah Ajaz (70206685) | LHPK 6017 Computing Project
 */

const { DEFAULT_TARIFF_CONFIGS, SEEDED_PEER_BENCHMARKS } = require('./config/tariffs');

const ELECTRICITY_CO2_PER_KWH = 0.42;
const GAS_CO2_PER_UNIT = 2.02;
const PEER_BENCHMARKS = SEEDED_PEER_BENCHMARKS;

/**
 * Calculates progressive tiered utility cost (Electricity or Gas) with
 * standing charges, additional charges, and optional tax %.
 */
function calculateTieredUtilityCost(units, tariffConfig = DEFAULT_TARIFF_CONFIGS.PKR_ELECTRICITY) {
  if (typeof units !== 'number' || Number.isNaN(units) || units < 0) {
    throw new Error('Units must be a non-negative number');
  }

  let remaining = units;
  let energyCost = 0;
  let prevLimit = 0;
  const slabs = tariffConfig.slabs || DEFAULT_TARIFF_CONFIGS.PKR_ELECTRICITY.slabs;
  const breakdown = [];

  for (const slab of slabs) {
    const upper = (slab.limit === null || slab.limit === undefined) ? Infinity : slab.limit;
    const bandWidth = upper - prevLimit;
    const unitsInBand = Math.max(0, Math.min(remaining, bandWidth));
    const bandCost = Number((unitsInBand * slab.rate).toFixed(2));
    breakdown.push({ name: slab.name, rate: slab.rate, units: Number(unitsInBand.toFixed(1)), cost: bandCost });
    energyCost += bandCost;
    remaining -= unitsInBand;
    prevLimit = upper;
    if (remaining <= 0) break;
  }

  const standing = Number(tariffConfig.standingCharge || 0);
  const additional = Number(tariffConfig.additionalCharges || 0);
  const taxPct = Number(tariffConfig.taxPct || 0);
  const subtotal = energyCost + standing + additional;
  const taxAmount = Number(((subtotal * taxPct) / 100).toFixed(2));
  const totalCost = Number((subtotal + taxAmount).toFixed(2));

  return {
    energyCost: Number(energyCost.toFixed(2)),
    standingCharge: standing,
    additionalCharges: additional,
    taxAmount,
    totalCost,
    breakdown
  };
}

// Backwards-compatible scalar helper
function calculateTieredElectricityCost(kWh, tariffConfig = DEFAULT_TARIFF_CONFIGS.PKR_ELECTRICITY) {
  if (typeof kWh !== 'number' || Number.isNaN(kWh) || kWh < 0) {
    throw new Error('kWh must be a non-negative number');
  }
  return calculateTieredUtilityCost(kWh, tariffConfig).totalCost;
}

function calculateTieredGasCost(gasUnits, tariffConfig = DEFAULT_TARIFF_CONFIGS.PKR_GAS) {
  return calculateTieredUtilityCost(gasUnits, tariffConfig).totalCost;
}

function validateAndSortReadings(readings) {
  if (!Array.isArray(readings) || readings.length < 2) {
    throw new Error('At least two meter readings are required to forecast');
  }
  const sorted = [...readings].sort((a, b) => a.day - b.day);
  for (let i = 1; i < sorted.length; i += 1) {
    if (sorted[i].day <= sorted[i - 1].day) {
      throw new Error('Readings must have strictly increasing days');
    }
    const prevVal = sorted[i - 1].readingKwh ?? sorted[i - 1].readingValue;
    const curVal = sorted[i].readingKwh ?? sorted[i].readingValue;
    if (curVal < prevVal) {
      throw new Error('Latest meter reading cannot be lower than earlier reading');
    }
  }
  return sorted;
}

function getVal(r) {
  return r.readingKwh ?? r.readingValue;
}

function forecastMonthlyElectricity(readings, billingCycleDays = 30, tariffConfig = DEFAULT_TARIFF_CONFIGS.PKR_ELECTRICITY) {
  const sorted = validateAndSortReadings(readings);
  const first = sorted[0];
  const last = sorted[sorted.length - 1];
  const elapsedDays = last.day - first.day;
  const usedSoFar = getVal(last) - getVal(first);

  const dailyAverageKwh = usedSoFar / elapsedDays;
  const projectedKwh = Number((dailyAverageKwh * billingCycleDays).toFixed(1));
  const costDetail = calculateTieredUtilityCost(projectedKwh, tariffConfig);
  const topSlabThreshold = tariffConfig.utilityType === 'gas' ? 100 : 300;

  return {
    method: 'linear',
    utilityType: tariffConfig.utilityType || 'electricity',
    elapsedDays,
    usedSoFar: Number(usedSoFar.toFixed(1)),
    dailyAverageKwh: Number(dailyAverageKwh.toFixed(2)),
    projectedKwh,
    projectedBill: costDetail.totalCost,
    costDetail,
    slab4Alert: projectedKwh > topSlabThreshold
  };
}

function forecastWeightedElectricity(readings, billingCycleDays = 30, tariffConfig = DEFAULT_TARIFF_CONFIGS.PKR_ELECTRICITY) {
  const sorted = validateAndSortReadings(readings);
  const first = sorted[0];
  const last = sorted[sorted.length - 1];
  const elapsedDays = last.day - first.day;
  const usedSoFar = getVal(last) - getVal(first);
  const remainingDays = Math.max(0, billingCycleDays - elapsedDays);

  let weightedSum = 0;
  let totalWeight = 0;
  const intervals = [];

  for (let i = 1; i < sorted.length; i += 1) {
    const dt = sorted[i].day - sorted[i - 1].day;
    const dk = getVal(sorted[i]) - getVal(sorted[i - 1]);
    const rate = dk / dt;
    const weight = i;
    intervals.push({
      fromDay: sorted[i - 1].day,
      toDay: sorted[i].day,
      days: dt,
      unitsUsed: Number(dk.toFixed(1)),
      dailyRate: Number(rate.toFixed(2))
    });
    weightedSum += rate * weight;
    totalWeight += weight;
  }

  const weightedDailyRate = weightedSum / totalWeight;
  const expectedKwh = Number((usedSoFar + weightedDailyRate * remainingDays).toFixed(1));

  const rates = intervals.map(x => x.dailyRate);
  const meanRate = rates.reduce((a, b) => a + b, 0) / rates.length;
  const variance = rates.reduce((acc, r) => acc + (r - meanRate) ** 2, 0) / rates.length;
  const stdDev = Math.sqrt(variance);
  const spreadPct = Math.max(0.05, Math.min(0.18, meanRate > 0 ? stdDev / meanRate : 0.05));

  const lowKwh = Number(Math.max(usedSoFar, expectedKwh * (1 - spreadPct)).toFixed(1));
  const highKwh = Number((expectedKwh * (1 + spreadPct)).toFixed(1));
  const costDetail = calculateTieredUtilityCost(expectedKwh, tariffConfig);
  const topSlabThreshold = tariffConfig.utilityType === 'gas' ? 100 : 300;

  return {
    method: 'weighted-moving-average',
    utilityType: tariffConfig.utilityType || 'electricity',
    elapsedDays,
    usedSoFar: Number(usedSoFar.toFixed(1)),
    weightedDailyRate: Number(weightedDailyRate.toFixed(2)),
    projectedKwh: expectedKwh,
    projectedBill: costDetail.totalCost,
    costDetail,
    intervals,
    confidenceBand: {
      lowKwh,
      expectedKwh,
      highKwh,
      lowBill: calculateTieredUtilityCost(lowKwh, tariffConfig).totalCost,
      highBill: calculateTieredUtilityCost(highKwh, tariffConfig).totalCost,
      spreadPct: Number((spreadPct * 100).toFixed(1))
    },
    slab4Alert: expectedKwh > topSlabThreshold
  };
}

function compareWithPeers(projectedUnits, householdTier = 'medium', tariffConfig = DEFAULT_TARIFF_CONFIGS.PKR_ELECTRICITY) {
  const peer = PEER_BENCHMARKS[householdTier];
  if (!peer) throw new Error(`Unknown household tier: ${householdTier}`);

  const isGas = tariffConfig.utilityType === 'gas';
  const peerAvg = isGas ? peer.avgGasUnits : peer.avgKwh;
  const diffKwh = Number((projectedUnits - peerAvg).toFixed(1));
  const pctVsPeer = Number(((diffKwh / peerAvg) * 100).toFixed(1));
  const excessUnits = Math.max(0, diffKwh);

  const currentCost = calculateTieredUtilityCost(projectedUnits, tariffConfig).totalCost;
  const peerCost = calculateTieredUtilityCost(peerAvg, tariffConfig).totalCost;
  const potentialMoneySavings = Number(Math.max(0, currentCost - peerCost).toFixed(2));
  const co2Factor = tariffConfig.co2FactorPerUnit || (isGas ? GAS_CO2_PER_UNIT : ELECTRICITY_CO2_PER_KWH);
  const potentialCo2SavingsKg = Number((excessUnits * co2Factor).toFixed(2));

  return {
    tier: householdTier,
    tierLabel: peer.label,
    peerAvgKwh: peerAvg,
    diffKwh,
    pctVsPeer,
    potentialMoneySavings,
    potentialCo2SavingsKg
  };
}

// Statistical Error Metrics: MAE, RMSE, MAPE (Hyndman & Athanasopoulos, 2021)
function calculateErrorMetrics(actuals, predictions) {
  if (!Array.isArray(actuals) || !Array.isArray(predictions) || actuals.length !== predictions.length || actuals.length === 0) {
    throw new Error('Actuals and predictions must be non-empty arrays of equal length');
  }
  let sumAbs = 0;
  let sumSq = 0;
  let sumAbsPct = 0;
  let pctCount = 0;

  for (let i = 0; i < actuals.length; i += 1) {
    const err = actuals[i] - predictions[i];
    sumAbs += Math.abs(err);
    sumSq += err * err;
    if (actuals[i] !== 0) {
      sumAbsPct += Math.abs(err / actuals[i]);
      pctCount += 1;
    }
  }
  const n = actuals.length;
  const mae = Number((sumAbs / n).toFixed(2));
  const rmse = Number(Math.sqrt(sumSq / n).toFixed(2));
  const mape = Number(((sumAbsPct / Math.max(1, pctCount)) * 100).toFixed(2));
  const accuracyPct = Number(Math.max(0, 100 - mape).toFixed(2));

  return { mae, rmse, mape, accuracyPct };
}

function calculateMAPE(actuals, predictions) {
  return calculateErrorMetrics(actuals, predictions).mape;
}

module.exports = {
  ELECTRICITY_CO2_PER_KWH,
  GAS_CO2_PER_UNIT,
  PEER_BENCHMARKS,
  calculateTieredUtilityCost,
  calculateTieredElectricityCost,
  calculateTieredGasCost,
  forecastMonthlyElectricity,
  forecastWeightedElectricity,
  compareWithPeers,
  calculateErrorMetrics,
  calculateMAPE
};
