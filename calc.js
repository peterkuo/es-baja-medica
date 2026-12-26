'use strict';

// Spain statutory sick leave (Incapacidad Temporal - IT) calculation engine.
// Based on Real Decreto Legislativo 8/2015 (LGSS) & Seguridad Social 2025-2026 rules.
const CONTINGENCIES = ['common', 'work'];
const MONTH_DIVISORS = [28, 29, 30, 31];
const QUICK_DAYS = [3, 7, 15, 20, 30, 60];
const MIN_BASE = 300;
const MAX_BASE = 15000;
const MIN_DAYS = 1;
const MAX_DAYS = 365;

function clampNumber(val, min, max, fallback) {
  const n = Number(val);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, n));
}

function roundCents(amount) {
  return Math.round((Number(amount) + Number.EPSILON) * 100) / 100;
}

function normalizeConfig(input = {}) {
  const contingency = input.contingency === 'work' ? 'work' : 'common';
  const monthlyBase = roundCents(clampNumber(input.monthlyBase, MIN_BASE, MAX_BASE, 1800));
  const rawDiv = Number(input.monthDays);
  const monthDays = MONTH_DIVISORS.includes(rawDiv) ? rawDiv : 30;
  const leaveDays = Math.round(clampNumber(input.leaveDays, MIN_DAYS, MAX_DAYS, 25));
  const chartMax = Math.max(30, leaveDays);
  const inspectDay = Math.round(clampNumber(input.inspectDay, 1, chartMax, leaveDays));
  return { contingency, monthlyBase, monthDays, leaveDays, inspectDay };
}

function dayRateInfo(day, contingency) {
  const d = Math.max(1, Math.round(Number(day) || 1));
  if (contingency === 'work') {
    return { day: d, rate: 0.75, pct: 75, payer: 'ss', tier: 'work75' };
  }
  if (d <= 3) return { day: d, rate: 0, pct: 0, payer: 'unpaid', tier: 'unpaid' };
  if (d <= 15) return { day: d, rate: 0.60, pct: 60, payer: 'employer', tier: 'emp60' };
  if (d <= 20) return { day: d, rate: 0.60, pct: 60, payer: 'ss', tier: 'ss60' };
  return { day: d, rate: 0.75, pct: 75, payer: 'ss', tier: 'ss75' };
}

function calculateBaja(input = {}) {
  const cfg = normalizeConfig(input);
  const dailyBase = cfg.monthlyBase / cfg.monthDays;
  const n = cfg.leaveDays;

  let tier1Days = 0; // Days 1-3 (0%)
  let tier2Days = 0; // Days 4-15 (60% employer)
  let tier3Days = 0; // Days 16-20 (60% SS)
  let tier4Days = 0; // Days 21+ (75% SS) or Work Day 1+ (75% Mutua/SS)

  if (cfg.contingency === 'work') {
    tier4Days = n;
  } else {
    tier1Days = Math.min(n, 3);
    tier2Days = Math.max(0, Math.min(n, 15) - 3);
    tier3Days = Math.max(0, Math.min(n, 20) - 15);
    tier4Days = Math.max(0, n - 20);
  }

  const tier1Pay = 0;
  const tier2Pay = roundCents(tier2Days * dailyBase * 0.60);
  const tier3Pay = roundCents(tier3Days * dailyBase * 0.60);
  const tier4Pay = roundCents(tier4Days * dailyBase * 0.75);

  const employerPay = tier2Pay;
  const ssPay = roundCents(tier3Pay + tier4Pay);
  const totalPay = roundCents(employerPay + ssPay);
  const fullBasePay = roundCents(n * dailyBase);
  const payLoss = roundCents(Math.max(0, fullBasePay - totalPay));
  const effectivePct = fullBasePay > 0 ? roundCents((totalPay / fullBasePay) * 100) : 0;
  const avgDailyPay = n > 0 ? roundCents(totalPay / n) : 0;

  return {
    config: cfg,
    dailyBase: roundCents(dailyBase),
    dailyBaseExact: dailyBase,
    fullBasePay,
    totalPay,
    employerPay,
    ssPay,
    payLoss,
    effectivePct,
    avgDailyPay,
    tiers: {
      unpaid: { days: tier1Days, rate: 0, pay: tier1Pay, payer: 'unpaid' },
      employer60: { days: tier2Days, rate: 0.60, pay: tier2Pay, payer: 'employer' },
      ss60: { days: tier3Days, rate: 0.60, pay: tier3Pay, payer: 'ss' },
      ss75: { days: tier4Days, rate: 0.75, pay: tier4Pay, payer: 'ss' }
    }
  };
}

function inspectDayStatus(day, input = {}) {
  const cfg = normalizeConfig(input);
  const chartMax = Math.max(30, cfg.leaveDays);
  const d = Math.round(clampNumber(day, 1, chartMax, cfg.leaveDays));
  const info = dayRateInfo(d, cfg.contingency);
  const dailyBase = cfg.monthlyBase / cfg.monthDays;
  const dayPay = roundCents(dailyBase * info.rate);
  const cum = calculateBaja({ ...cfg, leaveDays: d });
  return {
    day: d,
    rate: info.rate,
    pct: info.pct,
    payer: info.payer,
    tier: info.tier,
    dayPay,
    cumulativePay: cum.totalPay,
    cumulativeLoss: cum.payLoss
  };
}

if (typeof module !== 'undefined') {
  module.exports = {
    CONTINGENCIES,
    MONTH_DIVISORS,
    QUICK_DAYS,
    MIN_BASE,
    MAX_BASE,
    MIN_DAYS,
    MAX_DAYS,
    normalizeConfig,
    dayRateInfo,
    calculateBaja,
    inspectDayStatus
  };
}
