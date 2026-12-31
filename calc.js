'use strict';

// Spain statutory sick leave (Incapacidad Temporal - IT) calculation engine.
// Single-engine adapter backed by calc-kit.js + calc-descriptor.js (LGSS Arts. 169-173, 2026).
const _esCk = typeof module !== 'undefined' && module.exports
  ? require('./calc-kit.js')
  : globalThis.CalculatorKit;
const _esDesc = typeof module !== 'undefined' && module.exports
  ? require('./calc-descriptor.js')
  : globalThis.CalculatorDescriptor;

if (!_esCk || !_esDesc) {
  throw new Error('es-baja-medica: calc-kit.js and calc-descriptor.js must load before calc.js');
}

const _esEngine = _esCk.createCalculatorEngine(_esDesc);

const LAW_META = Object.freeze({
  region: _esDesc.LAW_META.region,
  taxYear: _esDesc.LAW_META.taxYear,
  effectiveFrom: _esDesc.LAW_META.effectiveFrom,
  reviewDue: _esDesc.LAW_META.reviewDue,
  authority: _esDesc.LAW_META.authority,
  officialUrl: _esDesc.LAW_META.officialUrl,
  effectiveTo: _esDesc.LAW_META.effectiveTo,
  jurisdiction: _esDesc.LAW_META.jurisdiction,
  checkedAt: _esDesc.LAW_META.checkedAt,
  timeZone: _esDesc.LAW_META.timeZone,
  sources: Object.freeze([...(_esDesc.LAW_META.sources || [])]),
  exclusions: Object.freeze([...(_esDesc.LAW_META.exclusions || [])]),
  assumptions: Object.freeze([...(_esDesc.LAW_META.assumptions || [])])
});

const STORAGE_KEYS = Object.freeze({
  stateV1: 'es-baja-medica.state.v1',
  language: 'es-baja-medica.language'
});

const CONTINGENCIES = ['common', 'work'];
const MONTH_DIVISORS = [28, 29, 30, 31];
const QUICK_DAYS = [3, 7, 15, 20, 30, 60];
const MIN_BASE = 300;
const MAX_BASE = 15000;
const MIN_DAYS = 1;
const MAX_DAYS = 365;
const DEFAULT_EVAL_DATE = LAW_META.effectiveFrom;

function clampNumber(val, min, max, fallback) {
  const n = Number(val);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, n));
}

function roundCentsNumber(amount) {
  return Number(_esCk.roundMajorNumberToMinorBigInt(amount, 2)) / 100;
}

function formatMoneyInputString(amount) {
  const minor = _esCk.roundMajorNumberToMinorBigInt(amount, 2);
  return _esCk.formatMinorToDecimalString(minor, 2, '.');
}

function checkReviewDue(now = new Date()) {
  const base = _esCk.checkLawReviewDue(LAW_META, now);
  return Object.freeze({
    due: Boolean(base.due),
    localDate: base.localDate,
    reviewDue: LAW_META.reviewDue
  });
}

function normalizeConfig(input = {}) {
  const rawInput = input && typeof input === 'object' ? input : {};
  const contingency = rawInput.contingency === 'work' ? 'work' : 'common';
  const monthlyBase = roundCentsNumber(clampNumber(rawInput.monthlyBase, MIN_BASE, MAX_BASE, 1800));
  const rawDiv = Number(rawInput.monthDays);
  const monthDays = MONTH_DIVISORS.includes(rawDiv) ? rawDiv : 30;
  const leaveDays = Math.round(clampNumber(rawInput.leaveDays, MIN_DAYS, MAX_DAYS, 25));
  const chartMax = Math.max(30, leaveDays);
  const inspectDay = Math.round(clampNumber(rawInput.inspectDay, 1, chartMax, leaveDays));
  return { contingency, monthlyBase, monthDays, leaveDays, inspectDay };
}

function evaluate(input, options) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    return { ok: false, reason: 'invalid-input', errorField: null, outputs: null };
  }
  const evalDate = options && Object.prototype.hasOwnProperty.call(options, 'evaluationDate') && options.evaluationDate !== undefined
    ? options.evaluationDate
    : DEFAULT_EVAL_DATE;
  const now = options && options.now instanceof Date ? options.now : new Date();
  const payload = {
    contingency: input.contingency === undefined ? 'common' : String(input.contingency),
    monthlyBase: input.monthlyBase === undefined || input.monthlyBase === null ? '' : String(input.monthlyBase),
    monthDays: input.monthDays === undefined ? '30' : String(input.monthDays),
    leaveDays: input.leaveDays === undefined || input.leaveDays === null ? '' : String(input.leaveDays),
    inspectDay: input.inspectDay === undefined || input.inspectDay === null ? String(input.leaveDays ?? 1) : String(input.inspectDay)
  };
  const res = _esEngine.evaluate(payload, { evaluationDate: evalDate, now });
  if (!res || !res.actionsAllowed) {
    return {
      ok: false,
      reason: res?.reason || 'invalid-calculation',
      errorField: res?.errorField || null,
      reviewNotice: res?.reviewNotice || checkReviewDue(now),
      outputs: null
    };
  }
  const out = {
    ok: true,
    ruleSetId: res.snapshot.ruleSetId,
    evaluationDate: res.snapshot.evaluationDate,
    reviewNotice: res.snapshot.reviewNotice
  };
  for (const [k, v] of Object.entries(res.snapshot.outputs)) {
    out[k] = typeof v === 'bigint' ? v.toString() : v;
  }
  return out;
}

function dayRateInfo(day, contingency) {
  const d = Math.max(1, Math.round(Number(day) || 1));
  const cont = contingency === 'work' ? 'work' : 'common';
  const clampedForEngine = Math.min(MAX_DAYS, d);
  const res = _esEngine.evaluate({
    contingency: cont,
    monthlyBase: '1800',
    monthDays: '30',
    leaveDays: '1',
    inspectDay: String(clampedForEngine)
  }, { evaluationDate: DEFAULT_EVAL_DATE });
  const o = res.snapshot.outputs;
  const pct = Number(o.inspPct);
  return {
    day: d,
    rate: pct / 100,
    pct,
    payer: o.inspPayer,
    tier: o.inspTier
  };
}

function calculateBaja(input = {}) {
  const cfg = normalizeConfig(input);
  const res = _esEngine.evaluate({
    contingency: cfg.contingency,
    monthlyBase: formatMoneyInputString(cfg.monthlyBase),
    monthDays: String(cfg.monthDays),
    leaveDays: String(cfg.leaveDays),
    inspectDay: String(cfg.inspectDay)
  }, { evaluationDate: DEFAULT_EVAL_DATE });
  const o = res.snapshot.outputs;
  return {
    config: cfg,
    dailyBase: Number(o.dailyBaseCents) / 100,
    dailyBaseExact: cfg.monthlyBase / cfg.monthDays,
    fullBasePay: Number(o.fullBasePayCents) / 100,
    totalPay: Number(o.totalPayCents) / 100,
    totalBenefitExact: Number(o.totalBenefitCents) / 100,
    employerPay: Number(o.employerPayCents) / 100,
    ssPay: Number(o.ssPayCents) / 100,
    payLoss: Number(o.payLossCents) / 100,
    effectivePct: Number(o.effectiveBps) / 100,
    avgDailyPay: Number(o.avgDailyPayCents) / 100,
    ruleSetId: res.snapshot.ruleSetId,
    reviewNotice: res.snapshot.reviewNotice,
    tiers: {
      unpaid: { days: Number(o.tier1Days), rate: 0, pay: Number(o.tier1PayCents) / 100, payer: 'unpaid' },
      employer60: { days: Number(o.tier2Days), rate: 0.60, pay: Number(o.tier2PayCents) / 100, payer: 'employer' },
      ss60: { days: Number(o.tier3Days), rate: 0.60, pay: Number(o.tier3PayCents) / 100, payer: 'ss' },
      ss75: { days: Number(o.tier4Days), rate: 0.75, pay: Number(o.tier4PayCents) / 100, payer: 'ss' }
    }
  };
}

function inspectDayStatus(day, input = {}) {
  const cfg = normalizeConfig(input);
  const chartMax = Math.max(30, cfg.leaveDays);
  const d = Math.round(clampNumber(day, 1, chartMax, cfg.leaveDays));
  const res = _esEngine.evaluate({
    contingency: cfg.contingency,
    monthlyBase: formatMoneyInputString(cfg.monthlyBase),
    monthDays: String(cfg.monthDays),
    leaveDays: String(d),
    inspectDay: String(d)
  }, { evaluationDate: DEFAULT_EVAL_DATE });
  const o = res.snapshot.outputs;
  const pct = Number(o.inspPct);
  return {
    day: Number(o.inspDayClamped),
    rate: pct / 100,
    pct,
    payer: o.inspPayer,
    tier: o.inspTier,
    dayPay: Number(o.inspDayPayCents) / 100,
    cumulativePay: Number(o.totalPayCents) / 100,
    cumulativeLoss: Number(o.payLossCents) / 100
  };
}

function transformStateV1ToV2(v1) {
  const norm = normalizeConfig(v1);
  return {
    schemaVersion: 2,
    contingency: norm.contingency,
    monthlyBase: formatMoneyInputString(norm.monthlyBase),
    monthDays: String(norm.monthDays),
    leaveDays: String(norm.leaveDays),
    inspectDay: String(norm.inspectDay)
  };
}

function projectStateV2ToV1(v2) {
  if (!isValidStateV2(v2)) return { lossless: false, v1State: null };
  return {
    lossless: true,
    v1State: {
      contingency: v2.contingency,
      monthlyBase: Number(v2.monthlyBase),
      monthDays: Number(v2.monthDays),
      leaveDays: Number(v2.leaveDays),
      inspectDay: Number(v2.inspectDay),
      schemaVersion: 1
    }
  };
}

function isValidStateV2(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return false;
  if (raw.schemaVersion !== 2) return false;
  for (const k of ['contingency', 'monthlyBase', 'monthDays', 'leaveDays', 'inspectDay']) {
    if (!Object.prototype.hasOwnProperty.call(raw, k) || typeof raw[k] !== 'string') return false;
  }
  return evaluate(raw).ok === true;
}

if (typeof module !== 'undefined') {
  module.exports = {
    LAW_META,
    STORAGE_KEYS,
    DEFAULT_EVAL_DATE,
    CONTINGENCIES,
    MONTH_DIVISORS,
    QUICK_DAYS,
    MIN_BASE,
    MAX_BASE,
    MIN_DAYS,
    MAX_DAYS,
    checkReviewDue,
    normalizeConfig,
    evaluate,
    dayRateInfo,
    calculateBaja,
    inspectDayStatus,
    transformStateV1ToV2,
    projectStateV2ToV1,
    isValidStateV2
  };
}
