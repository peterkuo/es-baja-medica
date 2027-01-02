'use strict';

// (A)-class Spain-specific app: UI supports native Spanish (es) + English (en).
// Unsupported primary browser languages fall back to English per webapp-kit/languages.md.
const messages = {
  "en": {
    "name": "English",
    "appTitle": "ES Baja Médica Pay Calc",
    "regionBadge": "Spain · ES",
    "language": "Language",
    "auto": "Automatic",
    "help": "Help & Rules",
    "close": "Close",
    "share": "Share",
    "shareCopied": "Link copied.",
    "shareFailed": "Unable to share or copy the link.",
    "heroLabel": "Estimated statutory sick pay",
    "statusZero": "0% waiting period (days 1–3)",
    "statusMixed": "{pct}% effective rate",
    "statusWork": "75% from day 1 (work)",
    "avgDailySub": "€{amt} / day avg ({days}d)",
    "payLossLabel": "Pay difference vs. 100% base",
    "dailyBrLabel": "Daily Base Reguladora",
    "dailyBrValue": "€{amt} / day (÷{div})",
    "contingencyLabel": "Leave contingency (Tipo de baja)",
    "contCommon": "Common illness / Non-work",
    "contCommonSub": "d1–3: 0% · d4–20: 60% · d21+: 75%",
    "contWork": "Work accident / Prof. disease",
    "contWorkSub": "75% from day 1 · Mutua / INSS",
    "baseLabel": "Monthly Base de Cotización (€)",
    "daysLabel": "Sick leave days",
    "quickDaysLabel": "Quick duration",
    "chartTitle": "Statutory Rate & Payer Timeline",
    "legUnpaid": "0% Unpaid",
    "legEmp": "60% Employer",
    "legSs60": "60% SS/Mutua",
    "legSs75": "75% SS/Mutua",
    "inspectLabel": "Inspect leave day",
    "inspectDayValue": "Day {d} · {pct}% (€{pay}/d)",
    "tier1Label": "Days 1–3 (0%)",
    "tier2Label": "Days 4–15 (60% Emp.)",
    "tier3Label": "Days 16–20 (60% SS)",
    "tier4Label": "Days 21+ (75% SS)",
    "tierWorkLabel": "Days 1+ (75% Mutua)",
    "daysCount": "{n} d",
    "employerTotalLabel": "Employer pays",
    "ssTotalLabel": "SS / Mutua pays",
    "copySummary": "Copy summary",
    "reset": "Reset",
    "copied": "Summary copied to clipboard.",
    "copyFallback": "Copy failed. Please select and copy from screen.",
    "resetDone": "Inputs reset.",
    "undo": "Undo",
    "disclaimerShort": "Local estimate only (Spain 2025–2026 statutory IT rates, gross before IRPF/SS). Not official legal, tax, or payroll advice.",
    "reviewDueBanner": "2026 statutory rates review window has passed (scheduled 2027-01-15). Estimates stay open using 2026 LGSS rules — verify current Seguridad Social rates.",
    "invalidBaseHint": "Enter €300.00 to €15,000.00 (up to 2 decimals).",
    "invalidDaysHint": "Enter a whole number from 1 to 365 days.",
    "divisorHeading": "Base Reguladora Divisor (Nómina)",
    "div30": "30 days — Monthly salary (Groups 1–7)",
    "div31": "31 days — Daily wage (31-day month)",
    "div28": "28 days — Daily wage (Feb)",
    "div29": "29 days — Daily wage (Leap Feb)",
    "divisorNote": "Check 'Base de cotización por contingencias comunes' on last month's nómina. Monthly-paid staff divide by 30; daily-paid staff divide by the actual days of the previous month.",
    "regionHeading": "Applicable Region & 2025–2026 Official Basis",
    "regionNotice": "Strictly for Spain (ES) statutory Incapacidad Temporal under LGSS (Real Decreto Legislativo 8/2015) and Seguridad Social 2025–2026 guidelines. Common illness pays 0% (days 1–3), 60% by employer (days 4–15), 60% by INSS/Mutua (days 16–20), and 75% from day 21. Work accidents pay 100% on the accident day and 75% from day 1 of medical leave. Collective agreements (convenio colectivo) may top up pay; standard IRPF & SS withholdings still apply.",
    "pastTitle": "Version history",
    "pastCurrent": "Current version",
    "pastHint": "Open a fixed version in a new tab with separate settings, or download its HTML file. Your current app stays unchanged.",
    "openPast": "Open",
    "savePast": "Download",
    "pastAll": "Show all versions",
    "pastLoading": "Loading…",
    "pastEmpty": "No earlier versions available.",
    "pastUnavailable": "Connect to the internet and reopen version history to retry.",
    "installApple": "In Safari, tap Share → Add to Home Screen → Add.",
    "installAndroid": "In Chrome, open the ⋮ menu and choose Install or Add to Home screen. Follow the prompts.",
    "download": "Download offline HTML",
    "browserUpdates": "Your browser checks for updates when you open this page.",
    "updates": "To update this installed app, select “Check for updates and install”. The new version takes effect next time you open it.",
    "downloadHelp": "Save the current version as an offline HTML file. This does not update the installed app. Download again for a newer version.",
    "fixedVersion": "The HTML file never updates itself, even online. Download it again for a newer version.",
    "author": "TaiOne sounds like Taiwan. If these little tools make your day a bit easier, I hope they’ll bring Taiwan a little closer to your heart.",
    "moreApps": "More apps by TaiOne ↗",
    "moreAppsAria": "More apps by TaiOne (opens in a new tab)",
    "feedback": "Report issue / suggestion / wish",
    "checkUpdate": "Check for updates and install",
    "checking": "Checking…",
    "latest": "Already up to date.",
    "updated": "Update saved. It will apply next time you open the app.",
    "updateFailed": "Update failed. Try again when online.",
    "summaryTemplate": "ES Baja Médica Pay Calc ({mode})\nBase: €{base}/mo (BR €{br}/day) · Leave: {days} days\nTotal statutory gross: €{total} ({pct}%)\nEmployer: €{emp} · SS/Mutua: €{ss} · Diff vs 100%: −€{loss}"
  },
  "es": {
    "name": "Español",
    "appTitle": "Calculadora Baja Médica ES",
    "regionBadge": "España · ES",
    "language": "Idioma",
    "auto": "Automático",
    "help": "Ayuda y Normativa",
    "close": "Cerrar",
    "share": "Compartir",
    "shareCopied": "Enlace copiado.",
    "shareFailed": "No se pudo compartir ni copiar el enlace.",
    "heroLabel": "Prestación legal estimada",
    "statusZero": "0% sin subsidio (días 1–3)",
    "statusMixed": "{pct}% efectivo sobre base",
    "statusWork": "75% desde día 1 (laboral)",
    "avgDailySub": "€{amt} / día media ({days}d)",
    "payLossLabel": "Diferencia frente al 100% de base",
    "dailyBrLabel": "Base Reguladora diaria",
    "dailyBrValue": "€{amt} / día (÷{div})",
    "contingencyLabel": "Tipo de contingencia",
    "contCommon": "Enfermedad común / Acc. no laboral",
    "contCommonSub": "d1–3: 0% · d4–20: 60% · d21+: 75%",
    "contWork": "Accidente laboral / Enf. profesional",
    "contWorkSub": "75% desde día 1 · Mutua / INSS",
    "baseLabel": "Base de cotización mensual (€)",
    "daysLabel": "Días de baja médica",
    "quickDaysLabel": "Duración rápida",
    "chartTitle": "Tramos y pagador según día de baja",
    "legUnpaid": "0% Sin pago",
    "legEmp": "60% Empresa",
    "legSs60": "60% SS/Mutua",
    "legSs75": "75% SS/Mutua",
    "inspectLabel": "Inspeccionar día",
    "inspectDayValue": "Día {d} · {pct}% (€{pay}/d)",
    "tier1Label": "Días 1–3 (0%)",
    "tier2Label": "Días 4–15 (60% Emp.)",
    "tier3Label": "Días 16–20 (60% SS)",
    "tier4Label": "Días 21+ (75% SS)",
    "tierWorkLabel": "Días 1+ (75% Mutua)",
    "daysCount": "{n} d",
    "employerTotalLabel": "Paga la empresa",
    "ssTotalLabel": "Paga SS / Mutua",
    "copySummary": "Copiar resumen",
    "reset": "Restablecer",
    "copied": "Resumen copiado al portapapeles.",
    "copyFallback": "No se pudo copiar. Selecciona y copia desde la pantalla.",
    "resetDone": "Valores restablecidos.",
    "undo": "Deshacer",
    "disclaimerShort": "Cálculo orientativo en local (tarifas legales España 2025–2026, bruto antes de IRPF/cotización). No es asesoramiento legal ni laboral.",
    "reviewDueBanner": "La fecha de revisión de las tarifas legales 2026 (2027-01-15) ya pasó. El cálculo sigue abierto con la LGSS 2026: confirma las tarifas vigentes en la Seguridad Social.",
    "invalidBaseHint": "Introduce entre €300.00 y €15,000.00 (máx. 2 decimales).",
    "invalidDaysHint": "Introduce un número entero entre 1 y 365 días.",
    "divisorHeading": "Divisor de Base Reguladora (Nómina)",
    "div30": "30 días — Retribución mensual (Grupos 1–7)",
    "div31": "31 días — Retribución diaria (mes 31d)",
    "div28": "28 días — Retribución diaria (feb)",
    "div29": "29 días — Retribución diaria (feb bisiesto)",
    "divisorNote": "Consulta la «Base de cotización por contingencias comunes» en la nómina del mes anterior. Grupos mensuales dividen entre 30; diarios entre los días del mes anterior.",
    "regionHeading": "Ámbito (España) y Base Normativa 2025–2026",
    "regionNotice": "Exclusivo para Incapacidad Temporal en España (ES) según LGSS (RDL 8/2015) y Seguridad Social 2025–2026. Contingencia común: días 1–3 (0%), días 4–15 (60% empresa), días 16–20 (60% INSS/Mutua) y día 21+ (75% INSS/Mutua). Accidente laboral: el día del accidente se cobra al 100% y la baja paga 75% desde el día 1 a cargo de Mutua/INSS. Tu convenio colectivo puede mejorar estos mínimos; se aplican retenciones de IRPF y cotización.",
    "pastTitle": "Historial de versiones",
    "pastCurrent": "Versión actual",
    "pastHint": "Abre una versión fija en otra pestaña con ajustes independientes o descarga el archivo HTML. La versión actual no cambia.",
    "openPast": "Abrir",
    "savePast": "Descargar",
    "pastAll": "Ver todas las versiones",
    "pastLoading": "Cargando…",
    "pastEmpty": "No hay versiones anteriores disponibles.",
    "pastUnavailable": "Comprueba la conexión y vuelve a abrir el historial.",
    "installApple": "En Safari, toca Compartir → Añadir a pantalla de inicio → Añadir.",
    "installAndroid": "En Chrome, abre el menú ⋮, elige Instalar o Añadir a la pantalla de inicio y sigue las instrucciones.",
    "download": "Descargar HTML sin conexión",
    "browserUpdates": "El navegador busca actualizaciones al abrir la página.",
    "updates": "Para actualizar la aplicación instalada, pulsa «Buscar e instalar actualizaciones». El cambio se aplicará al volver a abrirla.",
    "downloadHelp": "Guarda la versión actual como HTML sin conexión. La descarga no actualiza la aplicación instalada. Vuelve a descargar el archivo tras actualizar.",
    "fixedVersion": "El archivo HTML no se actualiza automáticamente, ni siquiera con conexión. Vuelve a descargarlo para obtener una versión nueva.",
    "author": "TaiOne suena a Taiwán. Si te gustan estas pequeñas herramientas, espero que también le tomes un poco más de cariño a Taiwán.",
    "moreApps": "Más apps de TaiOne ↗",
    "moreAppsAria": "Más apps de TaiOne (se abre en una nueva pestaña)",
    "feedback": "Reportar problema / sugerencia / idea",
    "checkUpdate": "Buscar e instalar actualizaciones",
    "checking": "Buscando…",
    "latest": "Ya tienes la última versión.",
    "updated": "La actualización se aplicará la próxima vez que abras la aplicación.",
    "updateFailed": "No se pudo actualizar. Comprueba la conexión y vuelve a intentarlo.",
    "summaryTemplate": "Calculadora Baja Médica ES ({mode})\nBase: €{base}/mes (BR €{br}/día) · Baja: {days} días\nTotal bruto legal: €{total} ({pct}%)\nEmpresa: €{emp} · SS/Mutua: €{ss} · Dif. vs 100%: −€{loss}"
  }
};

function matchLanguage(tag) {
  if (!tag) return;
  const [base] = String(tag).toLowerCase().replaceAll('_', '-').split('-');
  if (Object.hasOwn(messages, base)) return base;
}

function detectLanguage(preferences, language) {
  const primary = preferences?.[0] || language;
  return matchLanguage(primary) || 'en';
}


/* taione-share-result-i18n */
;(function(){
  var _sr = {"en":{"shareResult":"Share Result","shareCopied":"Result & link copied"},"zh-TW":{"shareResult":"分享結果","shareCopied":"已複製試算結果與連結"},"zh-HK":{"shareResult":"分享結果","shareCopied":"已複製試算結果與連結"},"zh-CN":{"shareResult":"分享结果","shareCopied":"已复制试算结果与链接"},"ja":{"shareResult":"結果を共有","shareCopied":"試算結果とリンクをコピーしました"},"ko":{"shareResult":"결과 공유","shareCopied":"계산 결과와 링크를 복사했습니다"},"de":{"shareResult":"Ergebnis teilen","shareCopied":"Ergebnis & Link kopiert"},"fr":{"shareResult":"Partager le résultat","shareCopied":"Résultat et lien copiés"},"es":{"shareResult":"Compartir resultado","shareCopied":"Resultado y enlace copiados"},"pt":{"shareResult":"Compartilhar resultado","shareCopied":"Resultado e link copiados"},"it":{"shareResult":"Condividi risultato","shareCopied":"Risultato e link copiati"},"nl":{"shareResult":"Resultaat delen","shareCopied":"Resultaat en link gekopieerd"},"sv":{"shareResult":"Dela resultat","shareCopied":"Resultat och länk kopierade"},"da":{"shareResult":"Del resultat","shareCopied":"Resultat og link kopieret"},"nb":{"shareResult":"Del resultat","shareCopied":"Resultat og lenke kopiert"},"no":{"shareResult":"Del resultat","shareCopied":"Resultat og lenke kopiert"},"pl":{"shareResult":"Udostępnij wynik","shareCopied":"Skopiowano wynik i link"},"ar":{"shareResult":"مشاركة النتيجة","shareCopied":"تم نسخ النتيجة والرابط"},"hi":{"shareResult":"परिणाम साझा करें","shareCopied":"परिणाम और लिंक कॉपी किए गए"},"id":{"shareResult":"Bagikan Hasil","shareCopied":"Hasil & tautan disalin"},"ms":{"shareResult":"Kongsi Hasil","shareCopied":"Hasil & pautan disalin"},"th":{"shareResult":"แชร์ผลลัพธ์","shareCopied":"คัดลอกผลลัพธ์และลิงก์แล้ว"},"vi":{"shareResult":"Chia sẻ kết quả","shareCopied":"Đã sao chép kết quả và liên kết"},"fil":{"shareResult":"Ibahagi ang Resulta","shareCopied":"Nakopya ang resulta at link"},"ru":{"shareResult":"Поделиться","shareCopied":"Результат и ссылка скопированы"},"tr":{"shareResult":"Sonucu Paylaş","shareCopied":"Sonuç ve bağlantı kopyalandı"},"bn":{"shareResult":"ফলাফল শেয়ার করুন","shareCopied":"ফলাফল ও লিঙ্ক কপি হয়েছে"}};
  if (typeof messages === 'object' && messages) {
    for (var _k in messages) {
      if (!Object.prototype.hasOwnProperty.call(messages, _k)) continue;
      var _t = _sr[_k] || _sr[_k.split('-')[0]] || _sr.en;
      var _o = messages[_k];
      if (!_o || typeof _o !== 'object') continue;
      var _add = {};
      if (!_o.shareResult) _add.shareResult = _t.shareResult;
      if (!_o.shareCopied) _add.shareCopied = _t.shareCopied;
      if (Object.keys(_add).length) {
        if (Object.isExtensible(_o)) Object.assign(_o, _add);
        else if (Object.isExtensible(messages)) messages[_k] = Object.freeze(Object.assign({}, _o, _add));
      }
    }
  }
})();
if (typeof module !== 'undefined') module.exports = { messages, matchLanguage, detectLanguage };
