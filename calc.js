'use strict';

// Mexico SAT RESICO Personas Físicas (LISR Arts. 113-E / 113-F) vs
// Persona Física con Actividad Empresarial y Profesional (PFAE, Arts. 106 / 152, Anexo 8 RMF 2025-2026).
// All monetary amounts are computed in integer centavos (1 MXN = 100 centavos) for zero rounding drift.

const LAW_META = Object.freeze({
  region: 'MX',
  taxYear: '2025-2026',
  effectiveFrom: '2026-01-01',
  reviewDue: '2027-01-01',
  authority: 'SAT México · LISR Arts. 113-E, 113-F, 106, 152 y Anexo 8 RMF 2025/2026',
  officialUrl: 'https://www.sat.gob.mx/'
});

const RESICO_CAP_ANNUAL_CENTAVOS = 350_000_000; // MXN $3,500,000.00 / year
const MAX_AMOUNT_CENTAVOS = 10_000_000_000; // MXN $100,000,000.00 safety ceiling
const RESICO_B2B_WITHHOLD_BP = 125; // 1.25% Persona Moral retention (Art. 113-J LISR)
const PFAE_PROF_WITHHOLD_BP = 1000; // 10.00% Persona Moral professional services retention (Art. 106 LISR)

// Art. 113-E LISR: Monthly collected gross revenue (sin IVA), amounts in centavos, rates in basis points.
const RESICO_MONTHLY_BRACKETS = Object.freeze([
  Object.freeze({ upTo: 2_500_000, rateBp: 100 }),
  Object.freeze({ upTo: 5_000_000, rateBp: 110 }),
  Object.freeze({ upTo: 8_333_333, rateBp: 150 }),
  Object.freeze({ upTo: 20_833_333, rateBp: 200 }),
  Object.freeze({ upTo: 29_166_666, rateBp: 250 })
]);

// Art. 113-F LISR: Annual collected gross revenue (sin IVA), amounts in centavos, rates in basis points.
const RESICO_ANNUAL_BRACKETS = Object.freeze([
  Object.freeze({ upTo: 30_000_000, rateBp: 100 }),
  Object.freeze({ upTo: 60_000_000, rateBp: 110 }),
  Object.freeze({ upTo: 100_000_000, rateBp: 150 }),
  Object.freeze({ upTo: 250_000_000, rateBp: 200 }),
  Object.freeze({ upTo: 350_000_000, rateBp: 250 })
]);

// Anexo 8 RMF 2025 & 2026: PFAE progressive ISR tables (integer centavos & basis points).
const PFAE_TABLES = Object.freeze({
  '2025': Object.freeze({
    monthly: Object.freeze([
      Object.freeze({ limInf: 1, limSup: 74_604, cuotaFija: 0, rateBp: 192 }),
      Object.freeze({ limInf: 74_605, limSup: 633_205, cuotaFija: 1_432, rateBp: 640 }),
      Object.freeze({ limInf: 633_206, limSup: 1_112_801, cuotaFija: 37_183, rateBp: 1088 }),
      Object.freeze({ limInf: 1_112_802, limSup: 1_293_582, cuotaFija: 89_363, rateBp: 1600 }),
      Object.freeze({ limInf: 1_293_583, limSup: 1_548_771, cuotaFija: 118_288, rateBp: 1792 }),
      Object.freeze({ limInf: 1_548_772, limSup: 3_123_649, cuotaFija: 164_018, rateBp: 2136 }),
      Object.freeze({ limInf: 3_123_650, limSup: 4_923_300, cuotaFija: 500_412, rateBp: 2352 }),
      Object.freeze({ limInf: 4_923_301, limSup: 9_399_390, cuotaFija: 923_689, rateBp: 3000 }),
      Object.freeze({ limInf: 9_399_391, limSup: 12_532_520, cuotaFija: 2_266_517, rateBp: 3200 }),
      Object.freeze({ limInf: 12_532_521, limSup: 37_597_561, cuotaFija: 3_269_118, rateBp: 3400 }),
      Object.freeze({ limInf: 37_597_562, limSup: Infinity, cuotaFija: 11_791_232, rateBp: 3500 })
    ]),
    annual: Object.freeze([
      Object.freeze({ limInf: 1, limSup: 895_249, cuotaFija: 0, rateBp: 192 }),
      Object.freeze({ limInf: 895_250, limSup: 7_598_455, cuotaFija: 17_188, rateBp: 640 }),
      Object.freeze({ limInf: 7_598_456, limSup: 13_353_607, cuotaFija: 446_194, rateBp: 1088 }),
      Object.freeze({ limInf: 13_353_608, limSup: 15_522_980, cuotaFija: 1_072_355, rateBp: 1600 }),
      Object.freeze({ limInf: 15_522_981, limSup: 18_585_257, cuotaFija: 1_419_454, rateBp: 1792 }),
      Object.freeze({ limInf: 18_585_258, limSup: 37_483_788, cuotaFija: 1_968_213, rateBp: 2136 }),
      Object.freeze({ limInf: 37_483_789, limSup: 59_079_599, cuotaFija: 6_004_940, rateBp: 2352 }),
      Object.freeze({ limInf: 59_079_600, limSup: 112_792_684, cuotaFija: 11_084_274, rateBp: 3000 }),
      Object.freeze({ limInf: 112_792_685, limSup: 150_390_246, cuotaFija: 27_198_199, rateBp: 3200 }),
      Object.freeze({ limInf: 150_390_247, limSup: 451_170_737, cuotaFija: 39_229_417, rateBp: 3400 }),
      Object.freeze({ limInf: 451_170_738, limSup: Infinity, cuotaFija: 141_494_785, rateBp: 3500 })
    ])
  }),
  '2026': Object.freeze({
    monthly: Object.freeze([
      Object.freeze({ limInf: 1, limSup: 84_459, cuotaFija: 0, rateBp: 192 }),
      Object.freeze({ limInf: 84_460, limSup: 716_851, cuotaFija: 1_622, rateBp: 640 }),
      Object.freeze({ limInf: 716_852, limSup: 1_259_802, cuotaFija: 42_095, rateBp: 1088 }),
      Object.freeze({ limInf: 1_259_803, limSup: 1_464_464, cuotaFija: 101_168, rateBp: 1600 }),
      Object.freeze({ limInf: 1_464_465, limSup: 1_753_364, cuotaFija: 133_914, rateBp: 1792 }),
      Object.freeze({ limInf: 1_753_365, limSup: 3_536_283, cuotaFija: 185_684, rateBp: 2136 }),
      Object.freeze({ limInf: 3_536_284, limSup: 5_573_668, cuotaFija: 566_516, rateBp: 2352 }),
      Object.freeze({ limInf: 5_573_669, limSup: 10_641_050, cuotaFija: 1_045_709, rateBp: 3000 }),
      Object.freeze({ limInf: 10_641_051, limSup: 14_188_066, cuotaFija: 2_565_923, rateBp: 3200 }),
      Object.freeze({ limInf: 14_188_067, limSup: 42_564_199, cuotaFija: 3_700_969, rateBp: 3400 }),
      Object.freeze({ limInf: 42_564_200, limSup: Infinity, cuotaFija: 13_348_854, rateBp: 3500 })
    ]),
    annual: Object.freeze([
      Object.freeze({ limInf: 1, limSup: 1_013_511, cuotaFija: 0, rateBp: 192 }),
      Object.freeze({ limInf: 1_013_512, limSup: 8_602_211, cuotaFija: 19_459, rateBp: 640 }),
      Object.freeze({ limInf: 8_602_212, limSup: 15_117_619, cuotaFija: 505_137, rateBp: 1088 }),
      Object.freeze({ limInf: 15_117_620, limSup: 17_573_566, cuotaFija: 1_214_013, rateBp: 1600 }),
      Object.freeze({ limInf: 17_573_567, limSup: 21_040_369, cuotaFija: 1_606_964, rateBp: 1792 }),
      Object.freeze({ limInf: 21_040_370, limSup: 42_435_397, cuotaFija: 2_228_214, rateBp: 2136 }),
      Object.freeze({ limInf: 42_435_398, limSup: 66_884_014, cuotaFija: 6_798_192, rateBp: 2352 }),
      Object.freeze({ limInf: 66_884_015, limSup: 127_692_598, cuotaFija: 12_548_507, rateBp: 3000 }),
      Object.freeze({ limInf: 127_692_599, limSup: 170_256_797, cuotaFija: 30_791_081, rateBp: 3200 }),
      Object.freeze({ limInf: 170_256_798, limSup: 510_770_392, cuotaFija: 44_411_623, rateBp: 3400 }),
      Object.freeze({ limInf: 510_770_393, limSup: Infinity, cuotaFija: 160_186_246, rateBp: 3500 })
    ])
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

function calculateResico(grossCentavosInput, period = 'monthly', b2bSharePct = 0) {
  const grossCentavos = clampCentavos(grossCentavosInput, 0);
  const isAnnual = period === 'annual';
  const brackets = isAnnual ? RESICO_ANNUAL_BRACKETS : RESICO_MONTHLY_BRACKETS;
  const annualizedCentavos = isAnnual ? grossCentavos : grossCentavos * 12;
  const eligible = isAnnual
    ? grossCentavos <= RESICO_CAP_ANNUAL_CENTAVOS
    : grossCentavos <= RESICO_MONTHLY_BRACKETS[RESICO_MONTHLY_BRACKETS.length - 1].upTo;

  let bracketIndex = brackets.length - 1;
  for (let i = 0; i < brackets.length; i++) {
    if (grossCentavos <= brackets[i].upTo) {
      bracketIndex = i;
      break;
    }
  }
  const bracket = brackets[bracketIndex];
  const rateBp = bracket.rateBp;
  const isrCentavos = grossCentavos === 0 ? 0 : Math.round((grossCentavos * rateBp) / 10_000);
  const share = clampPct(b2bSharePct, 0);
  const b2bGrossCentavos = Math.round((grossCentavos * share) / 100);
  const withheldCentavos = Math.round((b2bGrossCentavos * RESICO_B2B_WITHHOLD_BP) / 10_000);
  const netPayableCentavos = isrCentavos - withheldCentavos;
  const effectiveRatePct = grossCentavos > 0 ? (isrCentavos / grossCentavos) * 100 : 0;

  return {
    eligible,
    period: isAnnual ? 'annual' : 'monthly',
    bracketIndex,
    rateBp,
    ratePct: rateBp / 100,
    grossCentavos,
    annualizedCentavos,
    capAnnualCentavos: RESICO_CAP_ANNUAL_CENTAVOS,
    isrCentavos,
    withheldCentavos,
    netPayableCentavos,
    effectiveRatePct
  };
}

function calculatePfae(grossCentavosInput, expenseCentavosInput, year = '2026', period = 'monthly', b2bSharePct = 0, profWithhold = false) {
  const grossCentavos = clampCentavos(grossCentavosInput, 0);
  const expenseCentavos = clampCentavos(expenseCentavosInput, 0);
  const y = year === '2025' ? '2025' : '2026';
  const p = period === 'annual' ? 'annual' : 'monthly';
  const table = PFAE_TABLES[y][p];

  const taxableCentavos = Math.max(0, grossCentavos - expenseCentavos);
  let bracketIndex = 0;
  let isrCentavos = 0;
  let cuotaFijaCentavos = 0;
  let marginalRateBp = table[0].rateBp;
  let excessCentavos = 0;
  let marginalTaxCentavos = 0;

  if (taxableCentavos > 0) {
    for (let i = 0; i < table.length; i++) {
      if (taxableCentavos <= table[i].limSup) {
        bracketIndex = i;
        break;
      }
    }
    const row = table[bracketIndex];
    cuotaFijaCentavos = row.cuotaFija;
    marginalRateBp = row.rateBp;
    excessCentavos = Math.max(0, taxableCentavos - row.limInf);
    marginalTaxCentavos = Math.round((excessCentavos * marginalRateBp) / 10_000);
    isrCentavos = cuotaFijaCentavos + marginalTaxCentavos;
  }

  const share = clampPct(b2bSharePct, 0);
  const b2bGrossCentavos = Math.round((grossCentavos * share) / 100);
  const withheldCentavos = profWithhold ? Math.round((b2bGrossCentavos * PFAE_PROF_WITHHOLD_BP) / 10_000) : 0;
  const netPayableCentavos = isrCentavos - withheldCentavos;
  const effectiveOnGrossPct = grossCentavos > 0 ? (isrCentavos / grossCentavos) * 100 : 0;
  const effectiveOnProfitPct = taxableCentavos > 0 ? (isrCentavos / taxableCentavos) * 100 : 0;
  const netAfterExpenseAndTaxCentavos = grossCentavos - expenseCentavos - isrCentavos;

  return {
    year: y,
    period: p,
    bracketIndex,
    grossCentavos,
    expenseCentavos,
    taxableCentavos,
    cuotaFijaCentavos,
    excessCentavos,
    marginalRateBp,
    marginalRatePct: marginalRateBp / 100,
    marginalTaxCentavos,
    isrCentavos,
    withheldCentavos,
    netPayableCentavos,
    effectiveOnGrossPct,
    effectiveOnProfitPct,
    netAfterExpenseAndTaxCentavos
  };
}

function findBreakEvenExpenses(grossCentavosInput, year = '2026', period = 'monthly') {
  const grossCentavos = clampCentavos(grossCentavosInput, 0);
  if (grossCentavos <= 0) return { expenseCentavos: 0, ratioPct: 0 };
  const resico = calculateResico(grossCentavos, period, 0);
  const targetIsr = resico.isrCentavos;

  // Binary search smallest deductible expense in [0, grossCentavos] where PFAE ISR <= RESICO ISR
  const atZero = calculatePfae(grossCentavos, 0, year, period, 0, false).isrCentavos;
  if (atZero <= targetIsr) return { expenseCentavos: 0, ratioPct: 0 };

  let lo = 0;
  let hi = grossCentavos;
  while (lo < hi) {
    const mid = Math.floor((lo + hi) / 2);
    const pfaeIsr = calculatePfae(grossCentavos, mid, year, period, 0, false).isrCentavos;
    if (pfaeIsr <= targetIsr) hi = mid;
    else lo = mid + 1;
  }
  return {
    expenseCentavos: lo,
    ratioPct: (lo / grossCentavos) * 100
  };
}

function evaluateComparison(input) {
  const config = normalizeConfig(input);
  const resico = calculateResico(config.grossCentavos, config.period, config.b2bSharePct);
  const pfae = calculatePfae(
    config.grossCentavos,
    config.expenseCentavos,
    config.year,
    config.period,
    config.b2bSharePct,
    config.pfaeProfWithhold
  );

  // Net cash kept after business expenses AND ISR (resico has 0 tax deduction for expenses, though cash outflow is still expenses + ISR)
  const resicoNetCashCentavos = config.grossCentavos - config.expenseCentavos - resico.isrCentavos;
  const pfaeNetCashCentavos = pfae.netAfterExpenseAndTaxCentavos;
  const isrDiffCentavos = pfae.isrCentavos - resico.isrCentavos; // positive => RESICO saves this much

  let winner = 'tie';
  if (!resico.eligible) winner = 'pfae_required';
  else if (isrDiffCentavos > 0) winner = 'resico';
  else if (isrDiffCentavos < 0) winner = 'pfae';

  const breakEven = findBreakEvenExpenses(config.grossCentavos, config.year, config.period);

  return {
    config,
    resico: {
      ...resico,
      netCashCentavos: resicoNetCashCentavos
    },
    pfae,
    winner,
    savingsCentavos: Math.abs(isrDiffCentavos),
    isrDiffCentavos,
    breakEven
  };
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
    calculateResico,
    calculatePfae,
    findBreakEvenExpenses,
    evaluateComparison
  };
}
