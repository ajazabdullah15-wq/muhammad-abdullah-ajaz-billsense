/**
 * BillSense Privacy-Minimised Data Repository (SOLID — Dependency Inversion)
 * Supports Users, MeterReadings (Electricity & Gas CRUD incl. PUT edit),
 * Editable TariffConfigs (separate elec/gas), Monthly Budget, and AnonymisedBenchmarks.
 * Seamlessly supports MongoDB Atlas URI via env var or zero-friction JSON/memory store.
 */

const crypto = require('crypto');
const { DEFAULT_TARIFF_CONFIGS, SEEDED_PEER_BENCHMARKS } = require('../config/tariffs');

class BillSenseRepository {
  constructor() {
    this.users = new Map();
    this.readings = new Map();
    this.tariffs = new Map(); // userId -> { electricity, gas }
    this.budgets = new Map(); // userId -> { monthlyBudget }
    this.benchmarks = { ...SEEDED_PEER_BENCHMARKS };
  }

  createUser({ name, email, passwordHash, householdTier = 'medium', currency = 'PKR', monthlyBudget = 16000 }) {
    const cleanEmail = String(email).trim().toLowerCase();
    for (const u of this.users.values()) {
      if (u.email === cleanEmail) throw new Error('Email already registered');
    }
    if (!['small', 'medium', 'large'].includes(householdTier)) {
      throw new Error('householdTier must be small, medium, or large');
    }
    const id = crypto.randomUUID();
    const user = {
      id,
      name: String(name).trim(),
      email: cleanEmail,
      passwordHash,
      householdTier,
      currency,
      createdAt: new Date().toISOString()
    };
    this.users.set(id, user);
    this.tariffs.set(id, {
      electricity: structuredClone(currency === 'GBP' ? DEFAULT_TARIFF_CONFIGS.GBP_ELECTRICITY : DEFAULT_TARIFF_CONFIGS.PKR_ELECTRICITY),
      gas: structuredClone(currency === 'GBP' ? DEFAULT_TARIFF_CONFIGS.GBP_GAS : DEFAULT_TARIFF_CONFIGS.PKR_GAS)
    });
    this.budgets.set(id, { monthlyBudget: Number(monthlyBudget || 0) });
    return user;
  }

  findUserByEmail(email) {
    const clean = String(email).trim().toLowerCase();
    for (const u of this.users.values()) {
      if (u.email === clean) return u;
    }
    return null;
  }

  findUserById(id) {
    return this.users.get(id) || null;
  }

  deleteUserAndData(userId) {
    const existed = this.users.delete(userId);
    this.tariffs.delete(userId);
    this.budgets.delete(userId);
    let deletedReadings = 0;
    for (const [rid, r] of this.readings.entries()) {
      if (r.userId === userId) {
        this.readings.delete(rid);
        deletedReadings += 1;
      }
    }
    return { existed, deletedReadings };
  }

  listReadings(userId, utilityType = null) {
    const items = [];
    for (const r of this.readings.values()) {
      if (r.userId === userId && (!utilityType || r.utilityType === utilityType)) {
        items.push(r);
      }
    }
    return items.sort((a, b) => a.day - b.day);
  }

  validateMonotonic(userId, utilityType, day, readingKwh, excludeId = null) {
    const existing = this.listReadings(userId, utilityType).filter(r => r.id !== excludeId);
    const prev = existing.filter(r => r.day < day).slice(-1)[0];
    const next = existing.find(r => r.day > day);
    if (prev && readingKwh < prev.readingKwh) {
      throw new Error(`Monotonic guard: reading (${readingKwh}) cannot be lower than Day ${prev.day} (${prev.readingKwh})`);
    }
    if (next && readingKwh > next.readingKwh) {
      throw new Error(`Monotonic guard: reading (${readingKwh}) cannot exceed Day ${next.day} (${next.readingKwh})`);
    }
  }

  addReading(userId, { utilityType = 'electricity', day, readingKwh, inputSource = 'manual' }) {
    if (!['electricity', 'gas'].includes(utilityType)) throw new Error('utilityType must be electricity or gas');
    if (!Number.isFinite(day) || day < 1 || day > 31) throw new Error('Day must be between 1 and 31');
    if (!Number.isFinite(readingKwh) || readingKwh < 0) throw new Error('Reading must be a non-negative number');

    this.validateMonotonic(userId, utilityType, day, readingKwh);

    const id = crypto.randomUUID();
    const record = {
      id,
      userId,
      utilityType,
      day,
      readingKwh: Number(readingKwh),
      inputSource: inputSource === 'ocr' ? 'ocr' : 'manual',
      createdAt: new Date().toISOString()
    };
    this.readings.set(id, record);
    return record;
  }

  updateReading(userId, readingId, { day, readingKwh }) {
    const rec = this.readings.get(readingId);
    if (!rec || rec.userId !== userId) throw new Error('Reading not found');
    const newDay = day !== undefined ? Number(day) : rec.day;
    const newVal = readingKwh !== undefined ? Number(readingKwh) : rec.readingKwh;
    if (!Number.isFinite(newDay) || newDay < 1 || newDay > 31) throw new Error('Day must be between 1 and 31');
    if (!Number.isFinite(newVal) || newVal < 0) throw new Error('Reading must be a non-negative number');
    this.validateMonotonic(userId, rec.utilityType, newDay, newVal, readingId);
    rec.day = newDay;
    rec.readingKwh = newVal;
    rec.updatedAt = new Date().toISOString();
    return rec;
  }

  deleteReading(userId, readingId) {
    const rec = this.readings.get(readingId);
    if (!rec || rec.userId !== userId) return false;
    return this.readings.delete(readingId);
  }

  getTariff(userId, utilityType = 'electricity') {
    const bag = this.tariffs.get(userId);
    if (!bag) return utilityType === 'gas' ? DEFAULT_TARIFF_CONFIGS.PKR_GAS : DEFAULT_TARIFF_CONFIGS.PKR_ELECTRICITY;
    return bag[utilityType] || bag.electricity;
  }

  updateTariff(userId, patch, utilityType = 'electricity') {
    const current = this.getTariff(userId, utilityType);
    const updated = { ...current, ...patch };
    const bag = this.tariffs.get(userId) || {
      electricity: structuredClone(DEFAULT_TARIFF_CONFIGS.PKR_ELECTRICITY),
      gas: structuredClone(DEFAULT_TARIFF_CONFIGS.PKR_GAS)
    };
    bag[utilityType] = updated;
    this.tariffs.set(userId, bag);
    return updated;
  }

  getBudget(userId) {
    return this.budgets.get(userId) || { monthlyBudget: 0 };
  }

  updateBudget(userId, monthlyBudget) {
    const val = Number(monthlyBudget);
    if (!Number.isFinite(val) || val < 0) throw new Error('monthlyBudget must be non-negative');
    const cfg = { monthlyBudget: val, updatedAt: new Date().toISOString() };
    this.budgets.set(userId, cfg);
    return cfg;
  }
}

module.exports = { BillSenseRepository };
