const {
  forecastMonthlyElectricity,
  compareWithPeers,
  calculateMAPE
} = require('./forecastEngine');

const midMonthReadings = [
  { day: 1, readingKwh: 12400 },
  { day: 8, readingKwh: 12505 },
  { day: 15, readingKwh: 12618 }
];

const forecast = forecastMonthlyElectricity(midMonthReadings, 30);
const benchmark = compareWithPeers(forecast.projectedKwh, 'medium');
const sampleMape = calculateMAPE([390, 420, 465, 440], [405, 410, 452, 460]);

console.log('=== BillSense Sprint Zero Proof-of-Concept ===');
console.log('Mid-month forecast:', forecast);
console.log('Anonymised peer comparison:', benchmark);
console.log(`Sample validation MAPE: ${sampleMape}% (Target: <= 10%)`);
