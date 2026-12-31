'use strict';

// Compatibility adapter powered by self-contained calculator-kit engine + descriptor.
// Preserves the full public API surface of mx-resico-tax while eliminating duplicated formula math.
// Statutory source: SAT México · LISR Arts. 113-E, 113-F, 113-J, 106, 152 & Anexo 8 RMF 2025/2026.

const _mxKit = (typeof module !== 'undefined' && typeof require === 'function')
  ? require('./calc-kit.js')
  : globalThis.CalculatorKit;

const _mxDescriptor = (typeof module !== 'undefined' && typeof require === 'function')
  ? require('./calc-descriptor.js')
  : globalThis.CalculatorDescriptor;

const _mxEngine = _mxKit.createCalculatorEngine(_mxDescriptor);

const LAW_META = Object.freeze({
  region: _mxDescriptor.LAW_META.region,
  taxYear: _mxDescriptor.LAW_META.taxYear,
  effectiveFrom: _mxDescriptor.LAW_META.effectiveFrom,
  reviewDue: _mxDescriptor.LAW_META.reviewDue,
  authority: _mxDescriptor.LAW_META.authority,
  officialUrl: _mxDescriptor.LAW_META.officialUrl
});

const _p26 = _mxDescriptor.params.mx2026;
const _p25 = _mxDescriptor.params.mx2025;

const RESICO_CAP_ANNUAL_CENTAVOS = Number(_p26.resicoAnnualCap);
const MAX_AMOUNT_CENTAVOS = Number(_p26.maxAmountMinor);
const RESICO_B2B_WITHHOLD_BP = Number(_p26.resicoB2bWithholdBp);
const PFAE_PROF_WITHHOLD_BP = Number(_p26.pfaeProfWithholdBp);

function _buildResicoBrackets(tiers) {
  return Object.freeze(
    tiers
      .filter(t => t.upTo !== null)
      .map(t => Object.freeze({ upTo: Number(t.upTo), rateBp: Number(t.rateNum) }))
  );
}

function _buildPfaeRows(ranges) {
  return Object.freeze(
    ranges.map(r => Object.freeze({
      limInf: Number(r.limInf),
      limSup: r.max === null ? Infinity : Number(r.max),
      cuotaFija: Number(r.fixedMinor),
      rateBp: Number(r.rateBp)
    }))
  );
}

const RESICO_MONTHLY_BRACKETS = _buildResicoBrackets(_p26.resicoMonthlyTiers);
const RESICO_ANNUAL_BRACKETS = _buildResicoBrackets(_p26.resicoAnnualTiers);

const PFAE_TABLES = Object.freeze({
  '2025': Object.freeze({
    monthly: _buildPfaeRows(_p25.pfaeMonthlyRanges),
    annual: _buildPfaeRows(_p25.pfaeAnnualRanges)
  }),
  '2026': Object.freeze({
    monthly: _buildPfaeRows(_p26.pfaeMonthlyRanges),
    annual: _buildPfaeRows(_p26.pfaeAnnualRanges)
  })
});

function parseIsoUtcMs(isoDate) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(isoDate || ''));
  if (!m) return NaN;
  return Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
}

function isLawReviewDue(now = new Date()) {
  const dueMs = parseIsoUtcMs(LAW_META.reviewDue);
  if (!Number.isFinite(dueMs)) return false;
  const todayMs = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
  return todayMs >= dueMs;
}

function toCentavos(mxnInput, fallbackMxn = 0) {
  const n = Number(mxnInput);
  if (!Number.isFinite(n)) return Math.round(fallbackMxn * 100);
  const c = Math.round(n * 100);
  return Math.min(MAX_AMOUNT_CENTAVOS, Math.max(0, c));
}

function clampCentavos(centavosInput, fallback = 0) {
  const n = Number(centavosInput);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(MAX_AMOUNT_CENTAVOS, Math.max(0, Math.round(n)));
}

function clampPct(pctInput, fallback = 0) {
  const n = Number(pctInput);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(100, Math.max(0, Math.round(n)));
}

function _minorToDecStr(centavos) {
  return _mxKit.formatMinorToDecimalString(BigInt(clampCentavos(centavos, 0)), 2, '.');
}

function _evalDateForYear(year) {
  return year === '2025' ? '2025-06-01' : '2026-01-01';
}

function normalizeConfig(input = {}) {
  const year = input.year === '2025' ? '2025' : '2026';
  const period = input.period === 'annual' ? 'annual' : 'monthly';
  const defaultGross = period === 'annual' ? 72_000_000 : 6_000_000;
  const defaultExp = period === 'annual' ? 14_400_000 : 1_200_000;
  const grossCentavos = input.grossCentavos != null
    ? clampCentavos(input.grossCentavos, defaultGross)
    : toCentavos(input.grossMxn, defaultGross / 100);
  const expenseCentavos = input.expenseCentavos != null
    ? clampCentavos(input.expenseCentavos, defaultExp)
    : toCentavos(input.expenseMxn, defaultExp / 100);
  const b2bSharePct = clampPct(input.b2bSharePct, 0);
  const pfaeProfWithhold = Boolean(input.pfaeProfWithhold);
  return { year, period, grossCentavos, expenseCentavos, b2bSharePct, pfaeProfWithhold };
}

function evaluateStrict(rawInputs = {}, year = '2026', options = {}) {
  const y = year === '2025' ? '2025' : '2026';
  return _mxEngine.evaluate(rawInputs, {
    evaluationDate: _evalDateForYear(y),
    now: options.now || new Date()
  });
}

function _formatComparisonFromOutputs(config, o) {
  const grossCentavos = config.grossCentavos;
  const expenseCentavos = config.expenseCentavos;
  const resicoIsr = Number(o.resicoIsrMinor);
  const pfaeIsr = Number(o.pfaeIsrMinor);
  const pfaeTaxable = Number(o.pfaeTaxableMinor);
  const resicoRateBp = Number(o.resicoRateBp);
  const pfaeMarginalRateBp = Number(o.pfaeMarginalRateBp);
  const breakEvenExpense = Number(o.breakEvenExpenseMinor);

  const resico = {
    eligible: Boolean(o.resicoEligible),
    period: config.period,
    bracketIndex: Number(o.resicoBracketIndex),
    rateBp: resicoRateBp,
    ratePct: resicoRateBp / 100,
    grossCentavos,
    annualizedCentavos: Number(o.resicoAnnualizedMinor),
    capAnnualCentavos: RESICO_CAP_ANNUAL_CENTAVOS,
    isrCentavos: resicoIsr,
    withheldCentavos: Number(o.resicoWithheldMinor),
    netPayableCentavos: Number(o.resicoNetPayableMinor),
    effectiveRatePct: grossCentavos > 0 ? (resicoIsr / grossCentavos) * 100 : 0,
    netCashCentavos: Number(o.resicoNetCashMinor)
  };

  const pfae = {
    year: config.year,
    period: config.period,
    bracketIndex: Number(o.pfaeBracketIndex),
    grossCentavos,
    expenseCentavos,
    taxableCentavos: pfaeTaxable,
    cuotaFijaCentavos: Number(o.pfaeCuotaFijaMinor),
    excessCentavos: Number(o.pfaeExcessMinor),
    marginalRateBp: pfaeMarginalRateBp,
    marginalRatePct: pfaeMarginalRateBp / 100,
    marginalTaxCentavos: Number(o.pfaeMarginalTaxMinor),
    isrCentavos: pfaeIsr,
    withheldCentavos: Number(o.pfaeWithheldMinor),
    netPayableCentavos: Number(o.pfaeNetPayableMinor),
    effectiveOnGrossPct: grossCentavos > 0 ? (pfaeIsr / grossCentavos) * 100 : 0,
    effectiveOnProfitPct: pfaeTaxable > 0 ? (pfaeIsr / pfaeTaxable) * 100 : 0,
    netAfterExpenseAndTaxCentavos: Number(o.pfaeNetCashMinor)
  };

  return {
    config,
    resico,
    pfae,
    winner: String(o.winnerCode),
    savingsCentavos: Number(o.savingsMinor),
    isrDiffCentavos: Number(o.isrDiffMinor),
    breakEven: {
      expenseCentavos: breakEvenExpense,
      ratioPct: grossCentavos > 0 ? (breakEvenExpense / grossCentavos) * 100 : 0
    }
  };
}

function evaluateComparison(input) {
  const config = normalizeConfig(input);
  const res = evaluateStrict({
    period: config.period,
    grossMxn: _minorToDecStr(config.grossCentavos),
    expenseMxn: _minorToDecStr(config.expenseCentavos),
    b2bSharePct: String(config.b2bSharePct),
    pfaeProfWithhold: config.pfaeProfWithhold
  }, config.year);
  if (!res.actionsAllowed || !res.snapshot) {
    throw new Error(`Invalid calculation state: ${res.errorField || 'unknown'} (${res.reason || 'invalid'})`);
  }
  return _formatComparisonFromOutputs(config, res.snapshot.outputs);
}

function calculateResico(grossCentavosInput, period = 'monthly', b2bSharePct = 0) {
  const grossCentavos = clampCentavos(grossCentavosInput, 0);
  const p = period === 'annual' ? 'annual' : 'monthly';
  const share = clampPct(b2bSharePct, 0);
  const res = evaluateComparison({
    year: '2026',
    period: p,
    grossCentavos,
    expenseCentavos: 0,
    b2bSharePct: share,
    pfaeProfWithhold: false
  }).resico;
  return {
    eligible: res.eligible,
    period: res.period,
    bracketIndex: res.bracketIndex,
    rateBp: res.rateBp,
    ratePct: res.ratePct,
    grossCentavos: res.grossCentavos,
    annualizedCentavos: res.annualizedCentavos,
    capAnnualCentavos: res.capAnnualCentavos,
    isrCentavos: res.isrCentavos,
    withheldCentavos: res.withheldCentavos,
    netPayableCentavos: res.netPayableCentavos,
    effectiveRatePct: res.effectiveRatePct
  };
}

function calculatePfae(grossCentavosInput, expenseCentavosInput, year = '2026', period = 'monthly', b2bSharePct = 0, profWithhold = false) {
  const grossCentavos = clampCentavos(grossCentavosInput, 0);
  const expenseCentavos = clampCentavos(expenseCentavosInput, 0);
  const y = year === '2025' ? '2025' : '2026';
  const p = period === 'annual' ? 'annual' : 'monthly';
  const share = clampPct(b2bSharePct, 0);
  return evaluateComparison({
    year: y,
    period: p,
    grossCentavos,
    expenseCentavos,
    b2bSharePct: share,
    pfaeProfWithhold: Boolean(profWithhold)
  }).pfae;
}

function findBreakEvenExpenses(grossCentavosInput, year = '2026', period = 'monthly') {
  const grossCentavos = clampCentavos(grossCentavosInput, 0);
  if (grossCentavos <= 0) return { expenseCentavos: 0, ratioPct: 0 };
  const y = year === '2025' ? '2025' : '2026';
  const p = period === 'annual' ? 'annual' : 'monthly';
  return evaluateComparison({
    year: y,
    period: p,
    grossCentavos,
    expenseCentavos: 0,
    b2bSharePct: 0,
    pfaeProfWithhold: false
  }).breakEven;
}

if (typeof module !== 'undefined') {
  module.exports = {
    LAW_META,
    RESICO_CAP_ANNUAL_CENTAVOS,
    MAX_AMOUNT_CENTAVOS,
    RESICO_B2B_WITHHOLD_BP,
    PFAE_PROF_WITHHOLD_BP,
    RESICO_MONTHLY_BRACKETS,
    RESICO_ANNUAL_BRACKETS,
    PFAE_TABLES,
    parseIsoUtcMs,
    isLawReviewDue,
    toCentavos,
    clampCentavos,
    clampPct,
    normalizeConfig,
    evaluateStrict,
    calculateResico,
    calculatePfae,
    findBreakEvenExpenses,
    evaluateComparison
  };
}
