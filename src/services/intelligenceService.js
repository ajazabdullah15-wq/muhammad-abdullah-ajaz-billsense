/**
 * BillSense Intelligence Services:
 * - Feature 3: Abnormal Usage Detection
 * - Feature 4: Intelligent Saving Recommendations
 * - Feature 5: Monthly Comparison Reports (Current vs Previous, Elec vs Gas)
 * - Feature 6: Budget & Bill Alerts (75%, 90%, 100% + Slab Crossing)
 * Author: Muhammad Abdullah Ajaz (70206685) | LHPK 6017 Computing Project
 */

const { calculateTieredUtilityCost } = require('../forecastEngine');
const { DEFAULT_TARIFF_CONFIGS } = require('../config/tariffs');

/**
 * Feature 3: Abnormal Usage Detection
 * Flags any interval where daily consumption surges >= thresholdPct (default 35%)
 * above the preceding baseline daily average.
 */
function detectAbnormalUsage(intervals, tariffConfig = DEFAULT_TARIFF_CONFIGS.PKR_ELECTRICITY, thresholdPct = 35) {
  if (!Array.isArray(intervals) || intervals.length < 2) {
    return { anomalyDetected: false, anomalies: [], highestInterval: intervals?.[0] || null };
  }

  const anomalies = [];
  let runningSum = intervals[0].dailyRate;

  for (let i = 1; i < intervals.length; i += 1) {
    const prevAvg = runningSum / i;
    const cur = intervals[i];
    const pctIncrease = prevAvg > 0 ? Number((((cur.dailyRate - prevAvg) / prevAvg) * 100).toFixed(1)) : 0;

    if (pctIncrease >= thresholdPct) {
      const excessPerDay = Number((cur.dailyRate - prevAvg).toFixed(2));
      const excessUnitsInterval = Number((excessPerDay * cur.days).toFixed(1));
      const topRate = tariffConfig.slabs[tariffConfig.slabs.length - 1].rate;
      const estimatedExtraCost = Number((excessUnitsInterval * topRate).toFixed(2));

      anomalies.push({
        window: `Day ${cur.fromDay} to Day ${cur.toDay}`,
        observedDailyRate: cur.dailyRate,
        previousAverageRate: Number(prevAvg.toFixed(2)),
        pctIncrease,
        excessUnits: excessUnitsInterval,
        estimatedAdditionalCost: estimatedExtraCost,
        warning: `Unusual consumption detected (Day ${cur.fromDay}-${cur.toDay}): ${cur.dailyRate} units/day is +${pctIncrease}% above your prior average (${prevAvg.toFixed(2)} units/day).`,
        suggestions: [
          'Inspect high-load cooling/heating appliances (AC, geyser, electric heater) used during these days.',
          'Shift laundry, ironing, and water-pump cycles away from peak tariff hours.',
          'Check for faulty appliance thermostats or unintended overnight standby loads.'
        ]
      });
    }
    runningSum += cur.dailyRate;
  }

  const highestInterval = [...intervals].sort((a, b) => b.dailyRate - a.dailyRate)[0];
  return {
    anomalyDetected: anomalies.length > 0,
    anomalies,
    highestInterval
  };
}

/**
 * Feature 4: Intelligent Saving Recommendations
 */
function generateSavingRecommendations({ projectedUnits, peerComparison, anomalyReport, tariffConfig = DEFAULT_TARIFF_CONFIGS.PKR_ELECTRICITY }) {
  const recommendations = [];
  const co2Factor = tariffConfig.co2FactorPerUnit || 0.42;
  const currency = tariffConfig.currency || 'PKR';
  const topRate = tariffConfig.slabs[tariffConfig.slabs.length - 1].rate;

  const targetReductionUnits = Math.max(
    peerComparison.diffKwh > 0 ? peerComparison.diffKwh : 0,
    projectedUnits > 300 ? Number((projectedUnits - 295).toFixed(1)) : Number((projectedUnits * 0.08).toFixed(1))
  );

  const currentBill = calculateTieredUtilityCost(projectedUnits, tariffConfig).totalCost;
  const targetUnits = Math.max(0, Number((projectedUnits - targetReductionUnits).toFixed(1)));
  const targetBill = calculateTieredUtilityCost(targetUnits, tariffConfig).totalCost;
  const estimatedMoneySaved = Number(Math.max(0, currentBill - targetBill).toFixed(2));
  const estimatedCo2SavedKg = Number((targetReductionUnits * co2Factor).toFixed(2));

  if (anomalyReport?.highestInterval) {
    const hi = anomalyReport.highestInterval;
    recommendations.push({
      priority: 'High',
      title: `Curb Peak Load Observed on Days ${hi.fromDay}-${hi.toDay}`,
      detail: `Peak burn-rate hit ${hi.dailyRate} units/day. Trimming 2.5 units/day during similar peak windows saves ~${currency} ${Math.round(2.5 * 15 * topRate)} & ${(2.5 * 15 * co2Factor).toFixed(1)} kg CO2.`
    });
  }

  if (projectedUnits > 300 && tariffConfig.utilityType !== 'gas') {
    recommendations.push({
      priority: 'Critical',
      title: 'Stay Below 300 kWh Slab-4 Cliff',
      detail: `Crossing 300 kWh lifts marginal pricing to ${currency} ${topRate}/kWh. Raising AC/heater setpoint by 1-2°C reduces cooling/heating load by ~10-14%.`
    });
  }

  recommendations.push({
    priority: 'Medium',
    title: 'Eliminate Standby Vampire Loads & Shift Heavy Appliances',
    detail: `Unplugging idle chargers/set-top boxes and running washers on cold/eco cycles cuts ~25-35 units/month (~${(30 * co2Factor).toFixed(1)} kg CO2 saved).`
  });

  return {
    monthlySavingTargetUnits: Number(targetReductionUnits.toFixed(1)),
    targetProjectedUnits: targetUnits,
    estimatedMoneySaved,
    estimatedCo2SavedKg,
    highConsumptionWindow: anomalyReport?.highestInterval || null,
    recommendations
  };
}

/**
 * Feature 6: Budget & Bill Alerts (75%, 90%, 100% + Slab Crossing)
 */
function evaluateBudgetAlerts({ projectedBill, monthlyBudget, slab4Alert, currency = 'PKR' }) {
  if (!monthlyBudget || monthlyBudget <= 0) {
    return {
      budgetConfigured: false,
      utilizationPct: 0,
      alertLevel: slab4Alert ? 'slab-warning' : 'none',
      alerts: slab4Alert ? ['Slab-crossing alert: projected consumption crosses top progressive tariff tier.'] : []
    };
  }

  const utilizationPct = Number(((projectedBill / monthlyBudget) * 100).toFixed(1));
  const alerts = [];
  let alertLevel = 'ok';

  if (utilizationPct >= 100) {
    alertLevel = 'critical-100';
    alerts.push(`100% BUDGET EXCEEDED: Projected bill (${currency} ${projectedBill.toLocaleString()}) exceeds monthly budget (${currency} ${monthlyBudget.toLocaleString()}) by ${currency} ${(projectedBill - monthlyBudget).toFixed(2)}!`);
  } else if (utilizationPct >= 90) {
    alertLevel = 'high-90';
    alerts.push(`90% BUDGET ALERT: Projected bill has reached ${utilizationPct}% of your ${currency} ${monthlyBudget.toLocaleString()} monthly limit.`);
  } else if (utilizationPct >= 75) {
    alertLevel = 'warning-75';
    alerts.push(`75% BUDGET WARNING: Projected bill stands at ${utilizationPct}% of your monthly utility budget.`);
  }

  if (slab4Alert) {
    alerts.push('SLAB-CROSSING ALERT: Consumption is projected to enter the highest marginal tariff slab.');
  }

  return {
    budgetConfigured: true,
    monthlyBudget,
    projectedBill,
    utilizationPct,
    alertLevel,
    exceedsBudget: utilizationPct >= 100,
    alerts
  };
}

/**
 * Feature 5: Monthly Comparison Report (Current vs Previous Month + Electricity vs Gas)
 */
function buildMonthlyReport({ currentElec, previousElec, currentGas, previousGas, currency = 'PKR' }) {
  const prevElecUnits = previousElec?.projectedKwh ?? 415.0;
  const prevElecBill = previousElec?.projectedBill ?? 15480.0;
  const curElecUnits = currentElec?.projectedKwh ?? 0;
  const curElecBill = currentElec?.projectedBill ?? 0;

  const prevGasUnits = previousGas?.projectedKwh ?? 68.0;
  const prevGasBill = previousGas?.projectedBill ?? 4932.4;
  const curGasUnits = currentGas?.projectedKwh ?? 0;
  const curGasBill = currentGas?.projectedBill ?? 0;

  const elecGrowthPct = prevElecUnits > 0 ? Number((((curElecUnits - prevElecUnits) / prevElecUnits) * 100).toFixed(1)) : 0;
  const gasGrowthPct = prevGasUnits > 0 ? Number((((curGasUnits - prevGasUnits) / prevGasUnits) * 100).toFixed(1)) : 0;
  const totalCurrentBill = Number((curElecBill + curGasBill).toFixed(2));
  const totalPreviousBill = Number((prevElecBill + prevGasBill).toFixed(2));
  const totalCostGrowthPct = totalPreviousBill > 0 ? Number((((totalCurrentBill - totalPreviousBill) / totalPreviousBill) * 100).toFixed(1)) : 0;

  return {
    generatedAt: new Date().toISOString(),
    currency,
    electricity: {
      currentUnits: curElecUnits,
      previousUnits: prevElecUnits,
      growthPct: elecGrowthPct,
      currentBill: curElecBill,
      previousBill: prevElecBill
    },
    gas: {
      currentUnits: curGasUnits,
      previousUnits: prevGasUnits,
      growthPct: gasGrowthPct,
      currentBill: curGasBill,
      previousBill: prevGasBill
    },
    combined: {
      totalCurrentBill,
      totalPreviousBill,
      totalCostGrowthPct,
      electricitySharePct: totalCurrentBill > 0 ? Number(((curElecBill / totalCurrentBill) * 100).toFixed(1)) : 0,
      gasSharePct: totalCurrentBill > 0 ? Number(((curGasBill / totalCurrentBill) * 100).toFixed(1)) : 0
    }
  };
}

module.exports = {
  detectAbnormalUsage,
  generateSavingRecommendations,
  evaluateBudgetAlerts,
  buildMonthlyReport
};
