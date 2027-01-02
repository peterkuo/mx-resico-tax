'use strict';

const el = id => document.getElementById(id);
const langStorageKey = 'mx-resico-tax.language';
const stateStorageKey = 'mx-resico-tax.state';
const stateV2StorageKey = 'mx-resico-tax.state.v2';
const language = el('language');
const dialog = document.querySelector('dialog');
const toast = el('toast');
const toastText = el('toastText');
const undoBtn = el('undoBtn');

let toastTimer = 0;
let undoHandler = null;

function hideToast() {
  clearTimeout(toastTimer);
  undoHandler = null;
  if (undoBtn) undoBtn.hidden = true;
  if (!toast) return;
  toast.classList.remove('show', 'has-action');
  if (typeof toast.hidePopover === 'function') {
    try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
  }
}

function showToast(message, options = {}) {
  if (!toast || !toastText) return;
  clearTimeout(toastTimer);
  toastText.textContent = String(message ?? '');
  if (typeof options.onUndo === 'function' && undoBtn) {
    undoHandler = options.onUndo;
    undoBtn.hidden = false;
    toast.classList.add('has-action');
  } else {
    undoHandler = null;
    if (undoBtn) undoBtn.hidden = true;
    toast.classList.remove('has-action');
  }
  if (typeof toast.showPopover === 'function') {
    try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
    try { toast.showPopover(); } catch {}
  }
  toast.classList.add('show');
  const durationMs = options.durationMs || (undoHandler ? 4200 : 1900);
  toastTimer = setTimeout(hideToast, durationMs);
}

if (undoBtn) {
  undoBtn.onclick = () => {
    const fn = undoHandler;
    hideToast();
    if (typeof fn === 'function') fn();
  };
}

let choice = matchLanguage(new URLSearchParams(location.search).get('lang'));
try { choice ||= matchLanguage(localStorage.getItem(langStorageKey)); } catch {}
el('version').textContent = RELEASE;
language.add(new Option('', 'auto'));
for (const [code, text] of Object.entries(messages)) language.add(new Option(text.name, code));

function currentLang() {
  return choice || detectLanguage(navigator.languages, navigator.language);
}

function currentStrings() {
  return messages[currentLang()] || messages.en;
}

const mxnFmt = (() => {
  try {
    return new Intl.NumberFormat('es-MX', {
      style: 'currency',
      currency: 'MXN',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });
  } catch {
    return null;
  }
})();

function formatMxn(centavos) {
  const mxn = centavos / 100;
  if (mxnFmt) return mxnFmt.format(mxn);
  const abs = Math.abs(mxn).toFixed(2);
  return (mxn < 0 ? '-$' : '$') + abs;
}

function formatPct(pct, decimals = 2) {
  return pct.toFixed(decimals) + '%';
}

const DEFAULT_STATE = Object.freeze({
  year: '2026',
  period: 'monthly',
  grossCentavos: 6_000_000,
  expenseCentavos: 1_200_000,
  b2bSharePct: 0,
  pfaeProfWithhold: false,
  tab: 'compare'
});

function isValidPersistedV1(obj) {
  return Boolean(
    obj &&
    typeof obj === 'object' &&
    !Array.isArray(obj) &&
    (obj.year === undefined || obj.year === '2025' || obj.year === '2026') &&
    (obj.period === undefined || obj.period === 'monthly' || obj.period === 'annual') &&
    (obj.grossCentavos === undefined || (Number.isSafeInteger(obj.grossCentavos) && obj.grossCentavos >= 0 && obj.grossCentavos <= MAX_AMOUNT_CENTAVOS)) &&
    (obj.expenseCentavos === undefined || (Number.isSafeInteger(obj.expenseCentavos) && obj.expenseCentavos >= 0 && obj.expenseCentavos <= MAX_AMOUNT_CENTAVOS)) &&
    (obj.b2bSharePct === undefined || (Number.isSafeInteger(obj.b2bSharePct) && obj.b2bSharePct >= 0 && obj.b2bSharePct <= 100))
  );
}

function isValidV2State(s) {
  return Boolean(
    s &&
    typeof s === 'object' &&
    !Array.isArray(s) &&
    s.schemaVersion === 2 &&
    (s.year === '2025' || s.year === '2026') &&
    (s.period === 'monthly' || s.period === 'annual') &&
    Number.isSafeInteger(s.grossCentavos) && s.grossCentavos >= 0 && s.grossCentavos <= MAX_AMOUNT_CENTAVOS &&
    Number.isSafeInteger(s.expenseCentavos) && s.expenseCentavos >= 0 && s.expenseCentavos <= MAX_AMOUNT_CENTAVOS &&
    Number.isSafeInteger(s.b2bSharePct) && s.b2bSharePct >= 0 && s.b2bSharePct <= 100 &&
    typeof s.pfaeProfWithhold === 'boolean' &&
    (s.tab === 'compare' || s.tab === 'brackets')
  );
}

function toV2State(src) {
  const cfg = normalizeConfig(src || DEFAULT_STATE);
  return {
    schemaVersion: 2,
    year: cfg.year,
    period: cfg.period,
    grossCentavos: cfg.grossCentavos,
    expenseCentavos: cfg.expenseCentavos,
    b2bSharePct: cfg.b2bSharePct,
    pfaeProfWithhold: cfg.pfaeProfWithhold,
    tab: src?.tab === 'brackets' ? 'brackets' : 'compare'
  };
}

function projectV2ToV1(v2) {
  return {
    lossless: true,
    v1State: {
      year: v2.year,
      period: v2.period,
      grossCentavos: v2.grossCentavos,
      expenseCentavos: v2.expenseCentavos,
      b2bSharePct: v2.b2bSharePct,
      pfaeProfWithhold: v2.pfaeProfWithhold,
      tab: v2.tab
    }
  };
}

const stateStore = CalculatorKit.createRevisionSafeStorage({
  appId: 'mx-resico-tax',
  legacyKey: stateStorageKey,
  v2Key: stateV2StorageKey,
  targetSchemaVersion: 2,
  defaultState: toV2State(DEFAULT_STATE),
  validateV2: isValidV2State,
  transformV1ToV2(v1) {
    if (!isValidPersistedV1(v1)) return null;
    return toV2State(v1);
  },
  projectV2ToV1
});

function parseStrictMoney(raw) {
  return CalculatorKit.parseStrictInputNumber(String(raw ?? ''), {
    digits: 2,
    decimal: '.',
    group: ',',
    allowGrouping: true,
    signed: false,
    min: 0n,
    max: BigInt(MAX_AMOUNT_CENTAVOS)
  });
}

function parseStrictPct(raw) {
  return CalculatorKit.parseStrictInputNumber(String(raw ?? ''), {
    digits: 0,
    decimal: '.',
    group: ',',
    allowGrouping: false,
    signed: false,
    min: 0n,
    max: 100n
  });
}

function parseHashState() {
  try {
    const h = (location.hash || '').replace(/^#/, '');
    if (!h || !h.includes('=')) return null;
    const sp = new URLSearchParams(h);
    if (!sp.has('g') && !sp.has('y') && !sp.has('p')) return null;
    const year = sp.get('y') === '2025' ? '2025' : '2026';
    const period = sp.get('p') === 'annual' ? 'annual' : 'monthly';
    const defG = period === 'annual' ? 72_000_000 : 6_000_000;
    const defE = period === 'annual' ? 14_400_000 : 1_200_000;

    let grossCentavos = defG;
    if (sp.has('g')) {
      const pg = parseStrictMoney(sp.get('g'));
      if (pg.status !== 'ok') return null;
      grossCentavos = Number(pg.value);
    }

    let expenseCentavos = defE;
    if (sp.has('e')) {
      const pe = parseStrictMoney(sp.get('e'));
      if (pe.status !== 'ok') return null;
      expenseCentavos = Number(pe.value);
    }

    let b2bSharePct = 0;
    if (sp.has('b')) {
      const pb = parseStrictPct(sp.get('b'));
      if (pb.status !== 'ok') return null;
      b2bSharePct = Number(pb.value);
    }

    return {
      year,
      period,
      grossCentavos,
      expenseCentavos,
      b2bSharePct,
      pfaeProfWithhold: sp.get('pw') === '1',
      tab: 'compare'
    };
  } catch {
    return null;
  }
}

function loadInitialState() {
  const fromHash = parseHashState();
  if (fromHash) return fromHash;
  try {
    const loaded = stateStore.load();
    if (loaded?.state && isValidV2State(loaded.state)) {
      return {
        year: loaded.state.year,
        period: loaded.state.period,
        grossCentavos: loaded.state.grossCentavos,
        expenseCentavos: loaded.state.expenseCentavos,
        b2bSharePct: loaded.state.b2bSharePct,
        pfaeProfWithhold: loaded.state.pfaeProfWithhold,
        tab: loaded.state.tab
      };
    }
  } catch {}
  return { ...DEFAULT_STATE };
}

let state = loadInitialState();

function minorToInputStr(centavos) {
  return CalculatorKit.formatMinorToDecimalString(BigInt(centavos), 2, '.').replace(/\.00$/, '');
}

let rawDrafts = {
  grossMxn: minorToInputStr(state.grossCentavos),
  expenseMxn: minorToInputStr(state.expenseCentavos),
  b2bSharePct: String(state.b2bSharePct)
};

let badInputFlags = {
  grossMxn: false,
  expenseMxn: false,
  b2bSharePct: false
};

function persistState() {
  try {
    stateStore.save(toV2State(state));
  } catch {}
}

function validateDrafts() {
  const grossRes = badInputFlags.grossMxn
    ? { status: 'invalid', value: null, reason: 'bad-input' }
    : parseStrictMoney(rawDrafts.grossMxn);
  const expenseRes = badInputFlags.expenseMxn
    ? { status: 'invalid', value: null, reason: 'bad-input' }
    : parseStrictMoney(rawDrafts.expenseMxn);
  const b2bRes = badInputFlags.b2bSharePct
    ? { status: 'invalid', value: null, reason: 'bad-input' }
    : parseStrictPct(rawDrafts.b2bSharePct);
  const valid = grossRes.status === 'ok' && expenseRes.status === 'ok' && b2bRes.status === 'ok';
  return { grossRes, expenseRes, b2bRes, valid };
}

function setFieldAlert(inputId, alertId, isInvalid, messageText) {
  const field = el(inputId);
  const alertEl = el(alertId);
  const box = field?.closest?.('.input-box');
  if (box) box.classList.toggle('is-invalid', isInvalid);
  if (field) {
    if (isInvalid) {
      field.setAttribute('aria-invalid', 'true');
      field.setAttribute('aria-errormessage', alertId);
    } else {
      field.removeAttribute('aria-invalid');
      field.removeAttribute('aria-errormessage');
    }
  }
  if (alertEl) {
    alertEl.hidden = !isInvalid;
    alertEl.textContent = isInvalid ? messageText : '';
  }
}

function setExportActionsEnabled(enabled) {
  for (const id of ['shareBtn', 'copySummaryBtn', 'printBtn']) {
    const btn = el(id);
    if (btn) btn.disabled = !enabled;
  }
}

function buildShareUrl() {
  if (!/^https?:$/.test(location.protocol)) return '';
  const base = location.origin + location.pathname;
  const params = new URLSearchParams({
    y: state.year,
    p: state.period,
    g: minorToInputStr(state.grossCentavos),
    e: minorToInputStr(state.expenseCentavos),
    b: String(state.b2bSharePct),
    pw: state.pfaeProfWithhold ? '1' : '0'
  });
  return `${base}#${params.toString()}`;
}

async function copyText(text) {
  if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {}
  }
  try {
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.append(area);
    area.select();
    const ok = document.execCommand('copy');
    area.remove();
    return Boolean(ok);
  } catch {
    return false;
  }
}

const PRESETS = {
  monthly: [
    { label: '$25k', centavos: 2_500_000 },
    { label: '$50k', centavos: 5_000_000 },
    { label: '$83k', centavos: 8_333_300 },
    { label: '$150k', centavos: 15_000_000 },
    { label: '$250k', centavos: 25_000_000 }
  ],
  annual: [
    { label: '$300k', centavos: 30_000_000 },
    { label: '$600k', centavos: 60_000_000 },
    { label: '$1M', centavos: 100_000_000 },
    { label: '$2M', centavos: 200_000_000 },
    { label: '$3.5M', centavos: 350_000_000 }
  ]
};

function renderPresetChips(validDrafts) {
  const host = el('grossPresets');
  if (!host) return;
  host.replaceChildren();
  const list = PRESETS[state.period] || PRESETS.monthly;
  for (const item of list) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'chip-btn';
    btn.textContent = item.label;
    btn.setAttribute('aria-pressed', String(validDrafts && state.grossCentavos === item.centavos));
    btn.addEventListener('click', () => {
      state.grossCentavos = item.centavos;
      rawDrafts.grossMxn = minorToInputStr(item.centavos);
      badInputFlags.grossMxn = false;
      el('grossInput').value = rawDrafts.grossMxn;
      persistState();
      render();
    });
    host.append(btn);
  }
}

function renderTables(result) {
  const t = currentStrings();
  const periodLabel = state.period === 'annual' ? t.periodAnnual : t.periodMonthly;

  el('resicoTableTitle').textContent = t.resicoTableTitle.replaceAll('{period}', periodLabel);
  el('pfaeTableTitle').textContent = t.pfaeTableTitle
    .replaceAll('{year}', state.year)
    .replaceAll('{period}', periodLabel);

  const resicoBody = el('resicoTableBody');
  resicoBody.replaceChildren();
  const resicoRows = state.period === 'annual' ? RESICO_ANNUAL_BRACKETS : RESICO_MONTHLY_BRACKETS;
  resicoRows.forEach((row, idx) => {
    const tr = document.createElement('tr');
    if (result && result.resico.eligible && result.resico.bracketIndex === idx) tr.className = 'is-active';
    const tdLimit = document.createElement('td');
    tdLimit.textContent = formatMxn(row.upTo);
    const tdRate = document.createElement('td');
    tdRate.className = 'r';
    tdRate.textContent = formatPct(row.rateBp / 100);
    tr.append(tdLimit, tdRate);
    resicoBody.append(tr);
  });

  const pfaeBody = el('pfaeTableBody');
  pfaeBody.replaceChildren();
  const pfaeRows = PFAE_TABLES[state.year][state.period];
  pfaeRows.forEach((row, idx) => {
    const tr = document.createElement('tr');
    if (result && result.pfae.taxableCentavos > 0 && result.pfae.bracketIndex === idx) tr.className = 'is-active';
    const tdRange = document.createElement('td');
    const supLabel = Number.isFinite(row.limSup) ? formatMxn(row.limSup) : t.andUp;
    tdRange.textContent = `${formatMxn(row.limInf)} – ${supLabel}`;
    const tdFixed = document.createElement('td');
    tdFixed.className = 'r';
    tdFixed.textContent = formatMxn(row.cuotaFija);
    const tdRate = document.createElement('td');
    tdRate.className = 'r';
    tdRate.textContent = formatPct(row.rateBp / 100);
    tr.append(tdRange, tdFixed, tdRate);
    pfaeBody.append(tr);
  });
}

function renderVisualBars(resicoIsr, pfaeIsr, eligible) {
  const maxTrack = 300;
  const maxIsr = Math.max(resicoIsr, pfaeIsr, 1);
  const resicoW = eligible && resicoIsr > 0 ? Math.max(6, Math.round((resicoIsr / maxIsr) * maxTrack)) : 0;
  const pfaeW = pfaeIsr > 0 ? Math.max(6, Math.round((pfaeIsr / maxIsr) * maxTrack)) : 0;
  const rBar = el('svgResicoBar');
  const pBar = el('svgPfaeBar');
  if (rBar) rBar.setAttribute('width', String(resicoW));
  if (pBar) pBar.setAttribute('width', String(pfaeW));
}

function buildVerdictText(result, t) {
  const unit = state.period === 'annual' ? t.unitYr : t.unitMo;
  if (result.winner === 'pfae_required') return t.verdictOverCap;
  if (result.winner === 'resico') {
    return t.verdictResico
      .replaceAll('{savings}', formatMxn(result.savingsCentavos))
      .replaceAll('{unit}', unit);
  }
  if (result.winner === 'pfae') {
    return t.verdictPfae
      .replaceAll('{savings}', formatMxn(result.savingsCentavos))
      .replaceAll('{unit}', unit);
  }
  return t.verdictTie
    .replaceAll('{isr}', formatMxn(result.resico.isrCentavos))
    .replaceAll('{unit}', unit);
}

function render() {
  const t = currentStrings();

  // Law reviewDue warning banner (R130 / R196)
  const reviewBanner = el('reviewBanner');
  if (reviewBanner) {
    const due = isLawReviewDue();
    reviewBanner.hidden = !due;
    if (due) {
      const currentYr = new Date().getUTCFullYear();
      el('reviewBannerText').textContent = t.reviewWarning.replaceAll('{year}', String(currentYr));
    }
  }

  // Tabs state
  const showBrackets = state.tab === 'brackets';
  el('tabCompare').setAttribute('aria-selected', String(!showBrackets));
  el('tabBrackets').setAttribute('aria-selected', String(showBrackets));
  el('compareWorkspace').hidden = showBrackets;
  el('panelBrackets').hidden = !showBrackets;

  // Toggle buttons pressed state
  for (const btn of document.querySelectorAll('[data-year]')) {
    btn.setAttribute('aria-pressed', String(btn.dataset.year === state.year));
  }
  for (const btn of document.querySelectorAll('[data-period]')) {
    btn.setAttribute('aria-pressed', String(btn.dataset.period === state.period));
  }

  const periodLabel = state.period === 'annual' ? t.periodAnnual : t.periodMonthly;
  el('periodYearTag').textContent = `${state.year} · ${periodLabel}`;

  // Validate drafts strictly via calculator-kit before committing or rendering outputs
  const drafts = validateDrafts();
  setFieldAlert('grossInput', 'grossAlert', drafts.grossRes.status !== 'ok', t.errGrossInvalid);
  setFieldAlert('expenseInput', 'expenseAlert', drafts.expenseRes.status !== 'ok', t.errExpenseInvalid);
  setFieldAlert('b2bInput', 'b2bAlert', drafts.b2bRes.status !== 'ok', t.errB2bInvalid);

  renderPresetChips(drafts.valid);

  if (!drafts.valid) {
    setExportActionsEnabled(false);
    el('verdictHeadline').textContent = t.invalidDraftVerdict;
    el('breakevenNote').textContent = t.invalidDraftNote;
    const badge = el('verdictBadge');
    badge.textContent = t.regionBadge;
    badge.classList.add('is-warn');
    el('cardResico').classList.remove('is-winner', 'is-ineligible');
    el('cardPfae').classList.remove('is-winner');
    el('expenseRatioNote').textContent = '—';
    for (const chip of document.querySelectorAll('[data-exp-pct]')) {
      chip.setAttribute('aria-pressed', 'false');
    }
    CalculatorKit.retractDerivedOutputs([
      'resicoIsrOut', 'resicoRateTag', 'resicoBaseOut', 'resicoEffOut',
      'resicoWithheldOut', 'resicoPayableOut', 'resicoNetOut',
      'pfaeIsrOut', 'pfaeRateTag', 'pfaeBaseOut', 'pfaeEffOut',
      'pfaeWithheldOut', 'pfaePayableOut', 'pfaeNetOut', 'pfaeBracketNote'
    ]);
    renderVisualBars(0, 0, false);
    renderTables(null);
    return;
  }

  // Strictly evaluate through calculator-kit engine
  const strictRes = evaluateStrict({
    period: state.period,
    grossMxn: rawDrafts.grossMxn.trim(),
    expenseMxn: rawDrafts.expenseMxn.trim(),
    b2bSharePct: rawDrafts.b2bSharePct.trim(),
    pfaeProfWithhold: Boolean(state.pfaeProfWithhold)
  }, state.year);

  if (!strictRes.actionsAllowed || !strictRes.snapshot) {
    setExportActionsEnabled(false);
    el('verdictHeadline').textContent = t.invalidDraftVerdict;
    el('breakevenNote').textContent = t.invalidDraftNote;
    CalculatorKit.retractDerivedOutputs([
      'resicoIsrOut', 'resicoRateTag', 'resicoBaseOut', 'resicoEffOut',
      'resicoWithheldOut', 'resicoPayableOut', 'resicoNetOut',
      'pfaeIsrOut', 'pfaeRateTag', 'pfaeBaseOut', 'pfaeEffOut',
      'pfaeWithheldOut', 'pfaePayableOut', 'pfaeNetOut', 'pfaeBracketNote'
    ]);
    renderVisualBars(0, 0, false);
    renderTables(null);
    return;
  }

  setExportActionsEnabled(true);
  const result = evaluateComparison(state);

  // Expense percentage note & active chip
  const expRatioPct = state.grossCentavos > 0 ? (state.expenseCentavos / state.grossCentavos) * 100 : 0;
  el('expenseRatioNote').textContent = t.expenseRatioNote
    .replaceAll('{pct}', expRatioPct.toFixed(1))
    .replaceAll('{profit}', formatMxn(result.pfae.taxableCentavos));

  for (const chip of document.querySelectorAll('[data-exp-pct]')) {
    const pctVal = Number(chip.dataset.expPct);
    const targetExp = Math.round((state.grossCentavos * pctVal) / 100);
    chip.setAttribute('aria-pressed', String(state.grossCentavos > 0 && Math.abs(state.expenseCentavos - targetExp) <= 100));
  }

  // Eligibility pill
  const badge = el('verdictBadge');
  badge.textContent = result.resico.eligible ? t.pillEligible : t.pillOverCap;
  badge.classList.toggle('is-warn', !result.resico.eligible);

  // Verdict headline & break-even note
  el('verdictHeadline').textContent = buildVerdictText(result, t);
  if (!result.resico.eligible) {
    el('breakevenNote').textContent = t.breakevenOverCap.replaceAll('{annual}', formatMxn(result.resico.annualizedCentavos));
  } else if (state.grossCentavos === 0) {
    el('breakevenNote').textContent = t.breakevenZero;
  } else {
    el('breakevenNote').textContent = t.breakevenOk
      .replaceAll('{pct}', result.breakEven.ratioPct.toFixed(1))
      .replaceAll('{amount}', formatMxn(result.breakEven.expenseCentavos));
  }

  // RESICO card
  const cardResico = el('cardResico');
  const cardPfae = el('cardPfae');
  cardResico.classList.toggle('is-winner', result.winner === 'resico');
  cardResico.classList.toggle('is-ineligible', !result.resico.eligible);
  cardPfae.classList.toggle('is-winner', result.winner === 'pfae' || result.winner === 'pfae_required');

  el('resicoIsrOut').textContent = result.resico.eligible ? formatMxn(result.resico.isrCentavos) : '—';
  el('resicoRateTag').textContent = result.resico.eligible
    ? t.rowRateResico.replaceAll('{pct}', result.resico.ratePct.toFixed(2))
    : t.resicoIneligibleTag;
  el('resicoBaseOut').textContent = formatMxn(result.resico.grossCentavos);
  el('resicoEffOut').textContent = result.resico.eligible ? formatPct(result.resico.effectiveRatePct) : '—';
  el('resicoNetOut').textContent = result.resico.eligible ? formatMxn(result.resico.netCashCentavos) : '—';
  el('resicoNoteOut').textContent = result.resico.eligible ? t.resicoDeductionNote : t.resicoIneligibleTag;

  const showResicoWithheld = result.resico.eligible && state.b2bSharePct > 0;
  el('resicoWithheldRow').hidden = !showResicoWithheld;
  el('resicoPayableRow').hidden = !showResicoWithheld;
  if (showResicoWithheld) {
    el('resicoWithheldOut').textContent = formatMxn(result.resico.withheldCentavos);
    const isCredit = result.resico.netPayableCentavos < 0;
    el('resicoPayableLabel').textContent = isCredit ? t.rowRefund : t.rowPayable;
    el('resicoPayableOut').textContent = formatMxn(Math.abs(result.resico.netPayableCentavos));
  }

  // PFAE card
  el('pfaeSubOut').textContent = t.pfaeSub.replaceAll('{year}', state.year);
  el('pfaeIsrOut').textContent = formatMxn(result.pfae.isrCentavos);
  el('pfaeRateTag').textContent = t.rowRatePfae.replaceAll('{pct}', result.pfae.marginalRatePct.toFixed(2));
  el('pfaeBaseOut').textContent = formatMxn(result.pfae.taxableCentavos);
  el('pfaeEffOut').textContent = formatPct(result.pfae.effectiveOnGrossPct);
  el('pfaeNetOut').textContent = formatMxn(result.pfae.netAfterExpenseAndTaxCentavos);
  el('pfaeBracketNote').textContent = result.pfae.taxableCentavos > 0
    ? `${t.colFixed}: ${formatMxn(result.pfae.cuotaFijaCentavos)} + ${formatPct(result.pfae.marginalRatePct)}`
    : `${t.rowBase}: $0.00`;

  const showPfaeWithheld = state.b2bSharePct > 0 && state.pfaeProfWithhold;
  el('pfaeWithheldRow').hidden = !showPfaeWithheld;
  el('pfaePayableRow').hidden = !showPfaeWithheld;
  if (showPfaeWithheld) {
    el('pfaeWithheldOut').textContent = formatMxn(result.pfae.withheldCentavos);
    const isCredit = result.pfae.netPayableCentavos < 0;
    el('pfaePayableLabel').textContent = isCredit ? t.rowRefund : t.rowPayable;
    el('pfaePayableOut').textContent = formatMxn(Math.abs(result.pfae.netPayableCentavos));
  }

  renderVisualBars(result.resico.isrCentavos, result.pfae.isrCentavos, result.resico.eligible);
  renderTables(result);
}

function syncInputsFromState() {
  rawDrafts.grossMxn = minorToInputStr(state.grossCentavos);
  rawDrafts.expenseMxn = minorToInputStr(state.expenseCentavos);
  rawDrafts.b2bSharePct = String(state.b2bSharePct);
  badInputFlags.grossMxn = false;
  badInputFlags.expenseMxn = false;
  badInputFlags.b2bSharePct = false;
  el('grossInput').value = rawDrafts.grossMxn;
  el('expenseInput').value = rawDrafts.expenseMxn;
  el('b2bInput').value = rawDrafts.b2bSharePct;
  el('pfaeProfCheck').checked = Boolean(state.pfaeProfWithhold);
}

function translate() {
  const code = currentLang();
  const t = messages[code];
  document.documentElement.lang = code;
  document.documentElement.dir = 'ltr';
  document.title = t.appTitle;
  language.options[0].textContent = t.auto;
  language.value = choice || 'auto';
  for (const id of ['language', 'help', 'close']) el(id).setAttribute('aria-label', t[id]);
  for (const node of document.querySelectorAll('[data-text]')) {
    const key = node.dataset.text;
    if (t[key] !== undefined) node.textContent = t[key];
  }
  const moreApps = el('moreApps');
  if (moreApps) moreApps.setAttribute('aria-label', t.moreAppsAria);
  const fb = el('feedback');
  if (fb) {
    const ver = typeof RELEASE === 'string' ? RELEASE : '';
    const params = new URLSearchParams({ app: 'mx-resico-tax', v: ver, lang: code });
    fb.setAttribute('href', 'https://peterkuo.github.io/webApps/feedback/?' + params.toString());
  }
  render();
}

language.onchange = () => {
  choice = matchLanguage(language.value);
  try {
    if (choice) localStorage.setItem(langStorageKey, choice);
    else localStorage.removeItem(langStorageKey);
  } catch {}
  if (location.protocol !== 'file:') {
    const url = new URL(location.href);
    url.searchParams.delete('lang');
    history.replaceState(null, '', url);
  }
  translate();
};

window.addEventListener('languagechange', () => {
  if (!choice) translate();
});

el('help').onclick = () => dialog.showModal();

// Tabs
el('tabCompare').onclick = () => {
  state.tab = 'compare';
  persistState();
  render();
};
el('tabBrackets').onclick = () => {
  state.tab = 'brackets';
  persistState();
  render();
};

// Year & period toggles
for (const btn of document.querySelectorAll('[data-year]')) {
  btn.onclick = () => {
    state.year = btn.dataset.year === '2025' ? '2025' : '2026';
    persistState();
    render();
  };
}

for (const btn of document.querySelectorAll('[data-period]')) {
  btn.onclick = () => {
    const nextPeriod = btn.dataset.period === 'annual' ? 'annual' : 'monthly';
    if (nextPeriod !== state.period) {
      const drafts = validateDrafts();
      state.period = nextPeriod;
      if (drafts.grossRes.status === 'ok') {
        state.grossCentavos = nextPeriod === 'annual'
          ? clampCentavos(state.grossCentavos * 12)
          : clampCentavos(Math.round(state.grossCentavos / 12));
        rawDrafts.grossMxn = minorToInputStr(state.grossCentavos);
        badInputFlags.grossMxn = false;
        el('grossInput').value = rawDrafts.grossMxn;
      }
      if (drafts.expenseRes.status === 'ok') {
        state.expenseCentavos = nextPeriod === 'annual'
          ? clampCentavos(state.expenseCentavos * 12)
          : clampCentavos(Math.round(state.expenseCentavos / 12));
        rawDrafts.expenseMxn = minorToInputStr(state.expenseCentavos);
        badInputFlags.expenseMxn = false;
        el('expenseInput').value = rawDrafts.expenseMxn;
      }
      persistState();
      render();
    }
  };
}

// Numeric inputs: preserve raw invalid drafts outside saved state and retract derived outputs.
el('grossInput').addEventListener('input', e => {
  rawDrafts.grossMxn = e.target.value;
  badInputFlags.grossMxn = Boolean(e.target.validity?.badInput);
  if (!badInputFlags.grossMxn) {
    const parsed = parseStrictMoney(rawDrafts.grossMxn);
    if (parsed.status === 'ok') {
      state.grossCentavos = Number(parsed.value);
      persistState();
    }
  }
  render();
});

el('expenseInput').addEventListener('input', e => {
  rawDrafts.expenseMxn = e.target.value;
  badInputFlags.expenseMxn = Boolean(e.target.validity?.badInput);
  if (!badInputFlags.expenseMxn) {
    const parsed = parseStrictMoney(rawDrafts.expenseMxn);
    if (parsed.status === 'ok') {
      state.expenseCentavos = Number(parsed.value);
      persistState();
    }
  }
  render();
});

for (const chip of document.querySelectorAll('[data-exp-pct]')) {
  chip.onclick = () => {
    const pct = Number(chip.dataset.expPct);
    const target = clampCentavos(Math.round((state.grossCentavos * pct) / 100));
    state.expenseCentavos = target;
    rawDrafts.expenseMxn = minorToInputStr(target);
    badInputFlags.expenseMxn = false;
    el('expenseInput').value = rawDrafts.expenseMxn;
    persistState();
    render();
  };
}

el('b2bInput').addEventListener('input', e => {
  rawDrafts.b2bSharePct = e.target.value;
  badInputFlags.b2bSharePct = Boolean(e.target.validity?.badInput);
  if (!badInputFlags.b2bSharePct) {
    const parsed = parseStrictPct(rawDrafts.b2bSharePct);
    if (parsed.status === 'ok') {
      state.b2bSharePct = Number(parsed.value);
      persistState();
    }
  }
  render();
});

el('pfaeProfCheck').addEventListener('change', e => {
  state.pfaeProfWithhold = Boolean(e.target.checked);
  persistState();
  render();
});

el('loadSampleBtn').onclick = () => {
  const prev = { ...state };
  state.period = 'monthly';
  state.grossCentavos = 6_000_000;
  state.expenseCentavos = 1_200_000;
  state.b2bSharePct = 0;
  state.pfaeProfWithhold = false;
  syncInputsFromState();
  persistState();
  render();
  showToast(currentStrings().sampleLoaded, {
    onUndo: () => {
      state = prev;
      syncInputsFromState();
      persistState();
      render();
    }
  });
};

el('resetBtn').onclick = () => {
  const prev = { ...state };
  state.grossCentavos = 0;
  state.expenseCentavos = 0;
  state.b2bSharePct = 0;
  state.pfaeProfWithhold = false;
  syncInputsFromState();
  persistState();
  render();
  showToast(currentStrings().resetDone, {
    onUndo: () => {
      state = prev;
      syncInputsFromState();
      persistState();
      render();
    }
  });
};

el('copySummaryBtn').onclick = async () => {
  if (!validateDrafts().valid) return;
  const t = currentStrings();
  const result = evaluateComparison(state);
  const periodLabel = state.period === 'annual' ? t.periodAnnual : t.periodMonthly;
  const verdict = buildVerdictText(result, t);
  const breakeven = result.resico.eligible
    ? `${result.breakEven.ratioPct.toFixed(1)}% (${formatMxn(result.breakEven.expenseCentavos)})`
    : t.pillOverCap;
  const report = t.reportTemplate
    .replaceAll('{year}', state.year)
    .replaceAll('{period}', periodLabel)
    .replaceAll('{gross}', formatMxn(state.grossCentavos))
    .replaceAll('{exp}', formatMxn(state.expenseCentavos))
    .replaceAll('{resicoRate}', result.resico.eligible ? result.resico.ratePct.toFixed(2) : 'N/A')
    .replaceAll('{resicoIsr}', result.resico.eligible ? formatMxn(result.resico.isrCentavos) : 'N/A')
    .replaceAll('{resicoNet}', result.resico.eligible ? formatMxn(result.resico.netCashCentavos) : 'N/A')
    .replaceAll('{pfaeMarginal}', result.pfae.marginalRatePct.toFixed(2))
    .replaceAll('{pfaeEff}', result.pfae.effectiveOnGrossPct.toFixed(2))
    .replaceAll('{pfaeIsr}', formatMxn(result.pfae.isrCentavos))
    .replaceAll('{pfaeNet}', formatMxn(result.pfae.netAfterExpenseAndTaxCentavos))
    .replaceAll('{verdict}', verdict)
    .replaceAll('{breakeven}', breakeven);
  const ok = await copyText(report);
  showToast(ok ? t.copied : t.copyFailed);
};

el('printBtn').onclick = () => {
  if (!validateDrafts().valid) return;
  if (typeof window.print === 'function') window.print();
};

el('shareBtn').onclick = async () => {
  if (!validateDrafts().valid) return;
  const t = currentStrings();
  const result = evaluateComparison(state);
  const periodLabel = state.period === 'annual' ? t.periodAnnual : t.periodMonthly;
  const verdict = buildVerdictText(result, t);
  const url = buildShareUrl();
  const line = t.shareSummaryLine
    .replaceAll('{year}', state.year)
    .replaceAll('{period}', periodLabel)
    .replaceAll('{gross}', formatMxn(state.grossCentavos))
    .replaceAll('{exp}', formatMxn(state.expenseCentavos))
    .replaceAll('{resicoIsr}', result.resico.eligible ? formatMxn(result.resico.isrCentavos) : 'N/A')
    .replaceAll('{resicoRate}', result.resico.eligible ? result.resico.ratePct.toFixed(2) : 'N/A')
    .replaceAll('{pfaeIsr}', formatMxn(result.pfae.isrCentavos))
    .replaceAll('{pfaeEff}', result.pfae.effectiveOnGrossPct.toFixed(2))
    .replaceAll('{verdict}', verdict);
  const payload = url ? `${line}\n${url}` : line;
  if (typeof navigator.share === 'function') {
    try {
      await navigator.share(url ? { title: t.appTitle, text: line, url } : { title: t.appTitle, text: line });
      return;
    } catch (err) {
      if (err && err.name === 'AbortError') return;
    }
  }
  const ok = await copyText(payload);
  showToast(ok ? t.shareCopied : t.shareFailed);
};

syncInputsFromState();
translate();

;(() => {
  const b = typeof document !== 'undefined' && document.getElementById('helpShareApp');
  if (!b || b.dataset.boundShareApp) return;
  b.dataset.boundShareApp = '1';
  b.addEventListener('click', async () => {
    const u = (location.protocol === 'http:' || location.protocol === 'https:') ? (location.origin + location.pathname) : location.href;
    const title = document.title || '';
    try {
      if (navigator.share) { await navigator.share({ title, url: u }); return; }
    } catch (e) { if (e && e.name === 'AbortError') return; }
    try { await navigator.clipboard.writeText(u); } catch { window.prompt('URL', u); }
  });
})();

/* taione-share-result-v1 */
;(function () {
  if (typeof document === 'undefined' || typeof window === 'undefined') return;
  function getFields() {
    var form = document.querySelector('main form') || document.querySelector('form') || document.querySelector('main') || document.body;
    if (!form) return [];
    var out = [];
    var nodes = form.querySelectorAll('input, select');
    for (var i = 0; i < nodes.length; i++) {
      var el = nodes[i];
      if (!el.id || el.id === 'langSelect' || el.id === 'manualCopyArea' || el.id === 'manualCopyInput') continue;
      if (el.type === 'hidden' || el.type === 'file' || el.type === 'button' || el.type === 'submit' || el.type === 'reset') continue;
      out.push(el);
    }
    return out;
  }
  function encodeState() {
    var fields = getFields();
    var obj = {};
    for (var i = 0; i < fields.length; i++) {
      var el = fields[i];
      if (el.type === 'checkbox') obj[el.id] = el.checked ? 1 : 0;
      else if (el.type === 'radio') { if (el.checked) obj[el.id] = 1; }
      else if (el.value !== '') obj[el.id] = el.value;
    }
    try { return encodeURIComponent(JSON.stringify(obj)); } catch (_) { return ''; }
  }
  function applyHashState() {
    var h = location.hash || '';
    if (h.indexOf('#s=') !== 0) return;
    var raw = h.slice(3);
    if (!raw || raw.length > 4096) return;
    var data;
    try { data = JSON.parse(decodeURIComponent(raw)); } catch (_) { return; }
    if (!data || typeof data !== 'object' || Array.isArray(data)) return;
    var fields = getFields();
    var changed = false;
    for (var i = 0; i < fields.length; i++) {
      var el = fields[i];
      if (!Object.prototype.hasOwnProperty.call(data, el.id)) continue;
      var val = data[el.id];
      if (el.type === 'checkbox') {
        el.checked = Boolean(val);
        el.dispatchEvent(new Event('change', { bubbles: true }));
        changed = true;
      } else if (el.type === 'radio') {
        if (val) { el.checked = true; el.dispatchEvent(new Event('change', { bubbles: true })); changed = true; }
      } else if (typeof val === 'string' || typeof val === 'number') {
        el.value = String(val);
        el.dispatchEvent(new Event(el.tagName === 'SELECT' ? 'change' : 'input', { bubbles: true }));
        changed = true;
      }
    }
    if (changed && typeof window.recalc === 'function') { try { window.recalc(); } catch (_) {} }
  }
  function buildSummary() {
    var lines = [document.title || 'TaiOne'];
    for (var i = 0; i < 4; i++) {
      var v = document.getElementById('kpi' + i + 'Val');
      if (!v) continue;
      var txt = (v.textContent || '').trim();
      if (!txt || txt === '—' || txt === '-') continue;
      var card = v.closest('.kpi, .kpi-card, .metric, div');
      var lblEl = card ? card.querySelector('.kpi-label, .label, dt, small, span') : null;
      var lbl = lblEl && lblEl !== v ? (lblEl.textContent || '').trim() : '';
      lines.push(lbl ? (lbl + ': ' + txt) : txt);
    }
    if (lines.length === 1) {
      var dts = document.querySelectorAll('main dt');
      for (var j = 0; j < Math.min(4, dts.length); j++) {
        var dd = dts[j].nextElementSibling;
        if (dd && dd.tagName === 'DD' && (dd.textContent || '').trim() && (dd.textContent || '').trim() !== '—') {
          lines.push((dts[j].textContent || '').trim() + ': ' + (dd.textContent || '').trim());
        }
      }
    }
    var isHttp = /^https?:$/.test(location.protocol);
    var url = '';
    if (isHttp) {
      var enc = encodeState();
      url = location.origin + location.pathname + (location.search || '') + (enc ? '#s=' + enc : '');
      lines.push(url);
    }
    return { title: document.title || 'TaiOne', text: lines.join('\n'), url: url };
  }
  function getMsg(key, fallback) {
    var lang = document.documentElement.lang || 'en';
    var M = (typeof messages === 'object' && messages) ? messages : (window.messages || null);
    if (M) {
      var d = M[lang] || M[lang.split('-')[0]] || M.en;
      if (d && d[key]) return d[key];
    }
    return fallback;
  }
  function initShareResult() {
    applyHashState();
    var btn = document.getElementById('shareResultBtn');
    if (!btn) return;
    var copyBtn = document.getElementById('copyBtn');
    if (copyBtn && typeof MutationObserver !== 'undefined') {
      btn.disabled = !!copyBtn.disabled;
      new MutationObserver(function () { btn.disabled = !!copyBtn.disabled; })
        .observe(copyBtn, { attributes: true, attributeFilter: ['disabled'] });
    }
    btn.addEventListener('click', function () {
      var payload = buildSummary();
      if (navigator.share) {
        var shareData = payload.url ? { title: payload.title, text: payload.text, url: payload.url } : { title: payload.title, text: payload.text };
        navigator.share(shareData).catch(function (err) {
          if (err && err.name === 'AbortError') return;
          fallbackCopy(payload.text, btn);
        });
        return;
      }
      fallbackCopy(payload.text, btn);
    });
  }
  function fallbackCopy(text, btn) {
    var orig = btn.textContent;
    var okMsg = getMsg('shareCopied', 'Copied');
    var showOk = function () {
      btn.textContent = okMsg;
      setTimeout(function () { btn.textContent = getMsg('shareResult', orig); }, 1800);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(showOk).catch(function () { showManual(text); });
    } else {
      showManual(text);
    }
  }
  function showManual(text) {
    var box = document.getElementById('manualCopyBox');
    var area = document.getElementById('manualCopyArea') || document.getElementById('manualCopyInput');
    if (box && area) {
      area.value = text;
      box.hidden = false;
      area.focus();
      area.select();
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(initShareResult, 0); });
  else setTimeout(initShareResult, 0);
})();
