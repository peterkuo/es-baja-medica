'use strict';

const el = id => document.getElementById(id);
const storageKey = 'es-baja-medica.language';
const stateKey = 'es-baja-medica.state.v1';
const language = el('language');
const dialog = document.querySelector('dialog');
const toast = el('toast');
const toastText = el('toastText');
const undoBtn = el('undoBtn');

const DEFAULT_STATE = Object.freeze({
  contingency: 'common',
  monthlyBase: 1800,
  monthDays: 30,
  leaveDays: 25,
  inspectDay: 25
});

let state = loadState();
let lastUndoSnapshot = null;
let toastTimer = 0;

function showToast(message, options = {}) {
  if (!toast || !toastText) return;
  const durationMs = options.durationMs ?? 1800;
  clearTimeout(toastTimer);
  toastText.textContent = String(message ?? '');
  if (options.canUndo && undoBtn) {
    undoBtn.hidden = false;
    toast.classList.add('has-action');
  } else if (undoBtn) {
    undoBtn.hidden = true;
    toast.classList.remove('has-action');
  }
  if (typeof toast.showPopover === 'function') {
    try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
    try { toast.showPopover(); } catch {}
  }
  toast.classList.add('show');
  toastTimer = setTimeout(() => {
    toast.classList.remove('show', 'has-action');
    if (undoBtn) undoBtn.hidden = true;
    if (typeof toast.hidePopover === 'function') {
      try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
    }
  }, durationMs);
}

function loadState() {
  try {
    const raw = localStorage.getItem(stateKey);
    if (!raw) return normalizeConfig(DEFAULT_STATE);
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return normalizeConfig(DEFAULT_STATE);
    return normalizeConfig(parsed);
  } catch {
    return normalizeConfig(DEFAULT_STATE);
  }
}

function saveState() {
  try {
    localStorage.setItem(stateKey, JSON.stringify({ ...state, schemaVersion: 1 }));
  } catch {
    // Ignore storage quota or private mode restrictions cleanly.
  }
}

let choice = matchLanguage(new URLSearchParams(location.search).get('lang'));
try { choice ||= matchLanguage(localStorage.getItem(storageKey)); } catch {}
el('version').textContent = RELEASE;
language.add(new Option('', 'auto'));
for (const [code, text] of Object.entries(messages)) language.add(new Option(text.name, code));

function currentLang() {
  return choice || detectLanguage(navigator.languages, navigator.language);
}

function formatEur(amount) {
  return '€' + Number(amount).toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });
}

function translate() {
  const code = currentLang();
  const t = messages[code];
  document.documentElement.lang = code;
  document.documentElement.dir = 'ltr';
  document.title = t.appTitle;
  el('appTitle').textContent = t.appTitle;
  language.options[0].textContent = t.auto;
  language.value = choice || 'auto';
  for (const id of ['language', 'help', 'close']) {
    const node = el(id);
    if (node) node.setAttribute('aria-label', t[id]);
  }
  for (const node of document.querySelectorAll('[data-text]')) {
    const key = node.dataset.text;
    if (Object.hasOwn(t, key)) node.textContent = t[key];
  }
  const moreApps = el('moreApps');
  if (moreApps) moreApps.setAttribute('aria-label', t.moreAppsAria);
  const fb = el('feedback');
  if (fb) {
    const ver = typeof RELEASE === 'string' ? RELEASE : '';
    const params = new URLSearchParams({ app: 'es-baja-medica', v: ver, lang: code });
    fb.setAttribute('href', 'https://peterkuo.github.io/webApps/feedback/?' + params.toString());
  }
  render();
}

language.onchange = () => {
  choice = matchLanguage(language.value);
  try {
    if (choice) localStorage.setItem(storageKey, choice);
    else localStorage.removeItem(storageKey);
  } catch {}
  if (location.protocol !== 'file:') {
    const url = new URL(location.href);
    url.searchParams.delete('lang');
    history.replaceState(null, '', url);
  }
  translate();
};

window.addEventListener('languagechange', () => { if (!choice) translate(); });
el('help').onclick = () => dialog.showModal();

function svgEl(tag, attrs = {}, text = '') {
  const node = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, String(v));
  if (text) node.textContent = text;
  return node;
}

function renderChart(result) {
  const svg = el('bajaSvg');
  if (!svg) return;
  const W = 640;
  const H = 206;
  const pad = { top: 26, right: 18, bottom: 28, left: 46 };
  const plotW = W - pad.left - pad.right;
  const plotH = H - pad.top - pad.bottom;

  const chartMax = Math.max(30, state.leaveDays);
  const xOf = d => pad.left + ((d - 0.5) / chartMax) * plotW;
  const xEdge = d => pad.left + (d / chartMax) * plotW;
  const yOf = pct => pad.top + (1 - pct / 100) * plotH;

  const nodes = [];

  // Horizontal gridlines (0%, 25%, 50%, 60%, 75%, 100%)
  for (const pct of [0, 25, 50, 60, 75, 100]) {
    const y = yOf(pct);
    const isRef = pct === 100;
    nodes.push(svgEl('line', {
      x1: pad.left, y1: y, x2: W - pad.right, y2: y,
      stroke: isRef ? '#b7b4a6' : '#e2e0d5',
      'stroke-width': isRef ? 1.2 : 1,
      'stroke-dasharray': isRef ? '4 4' : 'none'
    }));
    if ([0, 60, 75, 100].includes(pct)) {
      nodes.push(svgEl('text', {
        x: pad.left - 7, y: y + 4,
        'text-anchor': 'end', fill: '#5b665e', 'font-size': 11
      }, pct + '%'));
    }
  }

  // Tier bars up to chartMax (highlight active leaveDays, dim future days beyond leaveDays)
  const colorOf = tier => {
    if (tier === 'unpaid') return '#a63429';
    if (tier === 'emp60') return '#9a5b13';
    if (tier === 'ss60') return '#517a67';
    return '#2f5746';
  };

  for (let d = 1; d <= chartMax; d++) {
    const info = dayRateInfo(d, state.contingency);
    const x1 = xEdge(d - 1);
    const x2 = xEdge(d);
    const barW = Math.max(1.5, x2 - x1 - (chartMax <= 45 ? 1.2 : 0.4));
    const isActive = d <= state.leaveDays;
    const h = info.pct === 0 ? 4 : (info.pct / 100) * plotH;
    const y = yOf(0) - h;
    nodes.push(svgEl('rect', {
      x: x1 + 0.5,
      y,
      width: barW,
      height: h,
      rx: chartMax <= 45 ? 2 : 0.5,
      fill: colorOf(info.tier),
      'fill-opacity': isActive ? (info.pct === 0 ? 0.55 : 0.88) : 0.16
    }));
  }

  // X-axis tick labels
  const ticks = chartMax <= 35
    ? [1, 3, 15, 20, 30]
    : [1, 15, 20, Math.round(chartMax / 2), chartMax];
  const seenTicks = new Set();
  for (const d of ticks) {
    if (d < 1 || d > chartMax || seenTicks.has(d)) continue;
    seenTicks.add(d);
    nodes.push(svgEl('text', {
      x: xOf(d), y: H - 8,
      'text-anchor': 'middle', fill: '#5b665e', 'font-size': 11
    }, 'd' + d));
  }

  // Active leave duration marker line
  const lx = xEdge(state.leaveDays);
  nodes.push(svgEl('line', {
    x1: lx, y1: pad.top - 4, x2: lx, y2: H - pad.bottom,
    stroke: '#252f28', 'stroke-width': 1.5, 'stroke-dasharray': '3 3'
  }));
  nodes.push(svgEl('text', {
    x: Math.min(W - pad.right - 2, Math.max(pad.left + 16, lx)),
    y: 15,
    'text-anchor': lx > W - 60 ? 'end' : 'middle',
    fill: '#252f28', 'font-size': 11, 'font-weight': 700
  }, state.leaveDays + 'd'));

  // Inspected day indicator
  const insp = inspectDayStatus(state.inspectDay, state);
  const ix = xOf(insp.day);
  const iy = yOf(insp.pct);
  nodes.push(svgEl('circle', {
    cx: ix, cy: iy, r: 5.5,
    fill: '#fffef9', stroke: '#252f28', 'stroke-width': 2.5
  }));

  svg.replaceChildren(...nodes);
}

function render() {
  const code = currentLang();
  const t = messages[code];
  const result = calculateBaja(state);
  state = result.config;
  const chartMax = Math.max(30, state.leaveDays);

  // Hero card
  const pill = el('statusPill');
  if (state.contingency === 'work') {
    pill.dataset.status = 'ss';
    pill.textContent = t.statusWork;
  } else if (state.leaveDays <= 3) {
    pill.dataset.status = 'zero';
    pill.textContent = t.statusZero;
  } else {
    pill.dataset.status = state.leaveDays <= 15 ? 'emp' : 'ss';
    pill.textContent = t.statusMixed.replace('{pct}', result.effectivePct.toFixed(1));
  }

  el('totalPayValue').textContent = formatEur(result.totalPay);
  el('avgDailySub').textContent = t.avgDailySub
    .replace('{amt}', result.avgDailyPay.toFixed(2))
    .replace('{days}', String(state.leaveDays));
  el('payLossValue').textContent = '−' + formatEur(result.payLoss);
  el('dailyBrValue').textContent = t.dailyBrValue
    .replace('{amt}', result.dailyBase.toFixed(2))
    .replace('{div}', String(state.monthDays));

  // Active pressed states
  for (const btn of document.querySelectorAll('[data-contingency]')) {
    btn.setAttribute('aria-pressed', String(btn.dataset.contingency === state.contingency));
  }
  for (const btn of document.querySelectorAll('[data-days]')) {
    btn.setAttribute('aria-pressed', String(Number(btn.dataset.days) === state.leaveDays));
  }
  for (const btn of document.querySelectorAll('[data-divisor]')) {
    btn.setAttribute('aria-pressed', String(Number(btn.dataset.divisor) === state.monthDays));
  }

  // Inputs sync
  const baseInput = el('monthlyBase');
  if (document.activeElement !== baseInput) baseInput.value = String(state.monthlyBase);
  const daysInput = el('leaveDays');
  if (document.activeElement !== daysInput) daysInput.value = String(state.leaveDays);
  el('daysRange').value = String(Math.min(90, state.leaveDays));

  // Inspector
  const inspSlider = el('inspectDay');
  inspSlider.max = String(chartMax);
  inspSlider.value = String(state.inspectDay);
  const insp = inspectDayStatus(state.inspectDay, state);
  el('inspectVal').textContent = t.inspectDayValue
    .replace('{d}', String(insp.day))
    .replace('{pct}', String(insp.pct))
    .replace('{pay}', insp.dayPay.toFixed(2));

  // Breakdown cells
  el('tier1Val').textContent = formatEur(result.tiers.unpaid.pay);
  el('tier1Days').textContent = t.daysCount.replace('{n}', String(result.tiers.unpaid.days));
  el('tier2Val').textContent = formatEur(result.tiers.employer60.pay);
  el('tier2Days').textContent = t.daysCount.replace('{n}', String(result.tiers.employer60.days));
  el('tier3Val').textContent = formatEur(result.tiers.ss60.pay);
  el('tier3Days').textContent = t.daysCount.replace('{n}', String(result.tiers.ss60.days));
  el('tier4Title').textContent = state.contingency === 'work' ? t.tierWorkLabel : t.tier4Label;
  el('tier4Val').textContent = formatEur(result.tiers.ss75.pay);
  el('tier4Days').textContent = t.daysCount.replace('{n}', String(result.tiers.ss75.days));

  el('employerTotal').textContent = formatEur(result.employerPay);
  el('ssTotal').textContent = formatEur(result.ssPay);

  renderChart(result);
}

// Event wiring
for (const btn of document.querySelectorAll('[data-contingency]')) {
  btn.onclick = () => {
    state = normalizeConfig({ ...state, contingency: btn.dataset.contingency });
    saveState();
    render();
  };
}

for (const btn of document.querySelectorAll('[data-days]')) {
  btn.onclick = () => {
    const d = Number(btn.dataset.days);
    state = normalizeConfig({ ...state, leaveDays: d, inspectDay: d });
    saveState();
    render();
  };
}

for (const btn of document.querySelectorAll('[data-divisor]')) {
  btn.onclick = () => {
    state = normalizeConfig({ ...state, monthDays: Number(btn.dataset.divisor) });
    saveState();
    render();
  };
}

function updateBase(next) {
  state = normalizeConfig({ ...state, monthlyBase: next });
  saveState();
  render();
}

el('baseDown').onclick = () => updateBase(state.monthlyBase - 50);
el('baseUp').onclick = () => updateBase(state.monthlyBase + 50);
el('monthlyBase').oninput = () => {
  const v = Number(el('monthlyBase').value);
  if (Number.isFinite(v) && v >= MIN_BASE) updateBase(v);
};
el('monthlyBase').onblur = () => { el('monthlyBase').value = String(state.monthlyBase); };

function updateDays(next) {
  const d = Math.round(next);
  state = normalizeConfig({ ...state, leaveDays: d, inspectDay: d });
  saveState();
  render();
}

el('daysDown').onclick = () => updateDays(state.leaveDays - 1);
el('daysUp').onclick = () => updateDays(state.leaveDays + 1);
el('leaveDays').oninput = () => {
  const v = Number(el('leaveDays').value);
  if (Number.isFinite(v) && v >= MIN_DAYS) updateDays(v);
};
el('leaveDays').onblur = () => { el('leaveDays').value = String(state.leaveDays); };
el('daysRange').oninput = () => updateDays(Number(el('daysRange').value));

el('inspectDay').oninput = () => {
  state = normalizeConfig({ ...state, inspectDay: Number(el('inspectDay').value) });
  saveState();
  render();
};

function scrubSvg(clientX) {
  const svg = el('bajaSvg');
  if (!svg) return;
  const rect = svg.getBoundingClientRect();
  if (!rect.width) return;
  const svgX = ((clientX - rect.left) / rect.width) * 640;
  const chartMax = Math.max(30, state.leaveDays);
  const t = Math.max(0, Math.min(1, (svgX - 46) / (640 - 46 - 18)));
  const day = Math.max(1, Math.min(chartMax, Math.ceil(t * chartMax) || 1));
  state = normalizeConfig({ ...state, inspectDay: day });
  saveState();
  render();
}

el('bajaSvg').addEventListener('pointerdown', e => {
  scrubSvg(e.clientX);
});

async function copyTextWithFallback(text, okMsg, failMsg) {
  if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
    try {
      await navigator.clipboard.writeText(text);
      showToast(okMsg);
      return;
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
    showToast(ok ? okMsg : failMsg);
  } catch {
    showToast(failMsg);
  }
}

el('copySummary').onclick = async () => {
  const code = currentLang();
  const t = messages[code];
  const res = calculateBaja(state);
  const text = t.summaryTemplate
    .replace('{mode}', state.contingency === 'work' ? t.contWork : t.contCommon)
    .replace('{base}', res.config.monthlyBase.toFixed(0))
    .replace('{br}', res.dailyBase.toFixed(2))
    .replace('{days}', String(res.config.leaveDays))
    .replace('{total}', res.totalPay.toFixed(2))
    .replace('{pct}', res.effectivePct.toFixed(1))
    .replace('{emp}', res.employerPay.toFixed(2))
    .replace('{ss}', res.ssPay.toFixed(2))
    .replace('{loss}', res.payLoss.toFixed(2));
  await copyTextWithFallback(text, t.copied, t.copyFallback);
};

const shareBtn = el('share');
if (shareBtn) {
  shareBtn.onclick = async () => {
    const code = currentLang();
    const t = messages[code];
    const url = /^https?:$/.test(location.protocol) ? location.origin + location.pathname : '';
    const title = document.title;
    const summary = url ? `${title} — ${url}` : title;
    if (typeof navigator.share === 'function') {
      try {
        await navigator.share(url ? { title, text: title, url } : { title, text: title });
        return;
      } catch (err) {
        if (err && err.name === 'AbortError') return;
      }
    }
    await copyTextWithFallback(summary, t.shareCopied, t.shareFailed);
  };
}

el('resetBtn').onclick = () => {
  lastUndoSnapshot = { ...state };
  state = normalizeConfig(DEFAULT_STATE);
  saveState();
  render();
  showToast(messages[currentLang()].resetDone, { durationMs: 4200, canUndo: true });
};

undoBtn.onclick = () => {
  if (!lastUndoSnapshot) return;
  state = normalizeConfig(lastUndoSnapshot);
  lastUndoSnapshot = null;
  saveState();
  render();
  clearTimeout(toastTimer);
  toast.classList.remove('show', 'has-action');
  undoBtn.hidden = true;
  if (typeof toast.hidePopover === 'function') {
    try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
  }
};

document.addEventListener('keydown', event => {
  if (event.key === '?' && !event.ctrlKey && !event.metaKey && !event.altKey) {
    const tag = document.activeElement?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    if (!dialog.open) {
      event.preventDefault();
      dialog.showModal();
    }
  }
});

window.addEventListener('error', () => {
  showToast('Unexpected error. Use Reset if display looks wrong.', { durationMs: 3000 });
});
window.addEventListener('unhandledrejection', () => {
  showToast('Unexpected error. Use Reset if display looks wrong.', { durationMs: 3000 });
});

translate();
