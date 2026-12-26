# ES Baja Médica Pay Calc (`es-baja-medica`)

**Public Directory**: https://peterkuo.github.io/webApps/ *(pending GitHub repo creation & Pages publish)*

A 100% client-side, offline-capable calculator for statutory sick leave pay (*Incapacidad Temporal — IT*) in Spain (`ES` region only). Compares **common illness / non-work accident** tiered benefits (days 1–3: 0%, days 4–15: 60% employer, days 16–20: 60% Seguridad Social, day 21+: 75% Seguridad Social) against **work accident / occupational disease** (75% from day 1 paid by Mutua / INSS).

> **Disclaimer**: For local estimation reference only (Spain 2025–2026 statutory IT rates, gross before IRPF and employee Social Security withholdings). Not official legal, tax, or payroll advice. Collective agreements (*convenios colectivos*) may improve statutory minimums.

## Features

- **Tiered Statutory Breakdown**: Enter your monthly *Base de Cotización* (€) from your *nómina* and sick leave duration (1–365 days) to see total gross statutory pay, average daily pay, pay difference vs. 100% base, and exact **Employer vs. Seguridad Social / Mutua** split.
- **Interactive Rate & Payer Timeline**: Pure SVG step timeline visualizing 0%, 60% employer, 60% SS/Mutua, and 75% SS/Mutua brackets with day-by-day scrubbing.
- **Base Reguladora Divisor Setting (`?`)**: Switch between `30 days` (monthly salaried groups 1–7) and `31 / 28 / 29 days` (daily-wage groups 8–11).
- **100% Local & Offline**: Preferences and inputs remain in browser `localStorage` on your device. Zero tracking of user inputs, zero runtime CDN dependencies.
- **Languages**: Supports Spanish (`es`) and English (`en`) UI (`Beta` stage, `(A)`-class `ES` region).

## Page views

On the official site, [GoatCounter](https://www.goatcounter.com/help/privacy) counts online page visits under the fixed path `/es-baja-medica/`. The request uses a fixed title and a random cache buster. It excludes URL parameters, fragments, user input, and actions. Local previews, offline launches, and downloaded files skip counting.

## Updates and offline use

Browser tabs check for a new release each time you open or reload the page. An installed app keeps a separate copy. Use **? → Check for updates and install** in the installed app to upgrade it.

With the page focused, use `Ctrl+S`, `⌘S`, or **? → Download offline HTML** to save a standalone single-file copy (`offline.html`) that works offline without a server.

For iPhone and iPad, use Safari's Share menu and **Add to Home Screen**. For Android phones and tablets, open Chrome's menu and choose **Install** or **Add to Home screen**.

## Development

Use Node.js 22.15+ or 24+ and Git. Run from the project root:

```sh
node tools/icons.mjs
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node tools/preview.mjs
```

## Author and license

I write under the pen name TaiOne, which sounds like Taiwan. If these little tools make your day a bit easier, I hope they'll bring Taiwan a little closer to your heart.

[MIT License](LICENSE) · [Handoff](docs/HANDOFF.md)
