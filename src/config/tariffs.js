/**
 * BillSense Editable Tariff & Emission Configuration (Electricity & Gas Separate Slabs)
 * Supports progressive slabs, standing charges, taxes/additional charges, and PKR/GBP regions.
 * Author: Muhammad Abdullah Ajaz (70206685) | LHPK 6017 Computing Project
 */

const DEFAULT_TARIFF_CONFIGS = {
  PKR_ELECTRICITY: {
    regionName: 'Pakistan Residential Electricity (PKR)',
    currency: 'PKR',
    utilityType: 'electricity',
    unit: 'kWh',
    co2FactorPerUnit: 0.42, // kg CO2 / kWh
    standingCharge: 0,
    taxPct: 0,
    additionalCharges: 0,
    slabs: [
      { name: 'Slab 1 (0-100 kWh)', limit: 100, rate: 22.0 },
      { name: 'Slab 2 (101-200 kWh)', limit: 200, rate: 32.0 },
      { name: 'Slab 3 (201-300 kWh)', limit: 300, rate: 41.0 },
      { name: 'Slab 4 (300+ kWh)', limit: Infinity, rate: 52.0 }
    ]
  },
  PKR_GAS: {
    regionName: 'Pakistan Residential Gas (PKR)',
    currency: 'PKR',
    utilityType: 'gas',
    unit: 'm3',
    co2FactorPerUnit: 2.02, // kg CO2 / m3
    standingCharge: 400,    // Monthly fixed meter rent
    taxPct: 18.0,           // GST on gas
    additionalCharges: 0,
    slabs: [
      { name: 'Gas Slab 1 (0-50 m3)', limit: 50, rate: 45.0 },
      { name: 'Gas Slab 2 (51-100 m3)', limit: 100, rate: 85.0 },
      { name: 'Gas Slab 3 (100+ m3)', limit: Infinity, rate: 135.0 }
    ]
  },
  GBP_ELECTRICITY: {
    regionName: 'UK Residential Electricity (GBP)',
    currency: 'GBP',
    utilityType: 'electricity',
    unit: 'kWh',
    co2FactorPerUnit: 0.21,
    standingCharge: 18.0,
    taxPct: 5.0,
    additionalCharges: 0,
    slabs: [
      { name: 'Standard Tier (0-250 kWh)', limit: 250, rate: 0.24 },
      { name: 'High Usage Tier (250+ kWh)', limit: Infinity, rate: 0.29 }
    ]
  },
  GBP_GAS: {
    regionName: 'UK Residential Gas (GBP)',
    currency: 'GBP',
    utilityType: 'gas',
    unit: 'm3',
    co2FactorPerUnit: 2.02,
    standingCharge: 9.5,
    taxPct: 5.0,
    additionalCharges: 0,
    slabs: [
      { name: 'Standard Gas Tier (0-120 m3)', limit: 120, rate: 0.68 },
      { name: 'Peak Gas Tier (120+ m3)', limit: Infinity, rate: 0.82 }
    ]
  }
};

// Backwards-compatible aliases
DEFAULT_TARIFF_CONFIGS.PKR_RESIDENTIAL = DEFAULT_TARIFF_CONFIGS.PKR_ELECTRICITY;
DEFAULT_TARIFF_CONFIGS.GBP_RESIDENTIAL = DEFAULT_TARIFF_CONFIGS.GBP_ELECTRICITY;

const SEEDED_PEER_BENCHMARKS = {
  small:  { label: '1-2 occupants', avgKwh: 220, avgGasUnits: 45, source: 'seeded' },
  medium: { label: '3-4 occupants', avgKwh: 380, avgGasUnits: 75, source: 'seeded' },
  large:  { label: '5+ occupants',  avgKwh: 560, avgGasUnits: 110, source: 'seeded' }
};

module.exports = { DEFAULT_TARIFF_CONFIGS, SEEDED_PEER_BENCHMARKS };
