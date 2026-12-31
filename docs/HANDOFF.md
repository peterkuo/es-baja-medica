# es-baja-medica 接手紀錄

## 專案定位與地區標記
- **產品名稱**：ES Baja Médica Pay Calc（中文：西班牙病假薪資折算）
- **Slug / Repo**：`es-baja-medica` / `peterkuo/es-baja-medica`（尚未建倉）
- **地區分類**：**(A) 類硬法規／硬格式地區限定 App**，ISO 3166-1 alpha-2 地區代碼：**`ES`**（Spain，公開清單 `webApps` 待標記 `data-region="ES"`）。
- **語系政策**：產品內文 UI 支援 `es` + `en`（其餘語系自動回退 `en`）；`tools/directory-names.json` 已填齊全 18 語系簡短名稱並標示西班牙（ES）。
- **目前版本**：`v001 · Beta`（`version.js` 為 `v001`，頁首低調顯示 `v001 · Beta by TaiOne`）。

## 預覽編號與離線單檔
- 執行 `node tools/icons.mjs` 產生圖示、`node tools/prepare-preview.mjs` 確認 `v001` 並建置 `offline.html`。
- `offline.html` 為單檔零 CDN 離線包，僅保留 `#moreApps`（`https://peterkuo.github.io/webApps/`）與 `#feedback`（`https://peterkuo.github.io/webApps/feedback/`）兩項精確外部白名單連結，含完整 MIT License。

## 本機預覽、測試與驗收指令
```sh
node tools/icons.mjs
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node tools/preview.mjs
```
共用庫品質閘門：
```sh
node C:\projects\webApp\webapp-kit\tools\stability-lint.mjs es-baja-medica --strict
node C:\projects\webApp\webapp-kit\tools\stability-smoke.mjs es-baja-medica
```

## GitHub 儲存庫、Pages 與公開目錄狀態
- **GitHub 建倉狀態**：**尚未建倉與推送**（依 GH 單線發布解耦規範，本機已完成乾淨 `main` 提交，**待 GH 發布員統一建倉、推送、啟用 Pages 與投遞 `directory-queue`**）。
- **預期公開網址**：`https://peterkuo.github.io/es-baja-medica/`（Pages `main` `/` 根目錄）。
- **公開清單投遞參數**：`data-region="ES"`、`Beta` 標籤、`v001`。
- **Local 測試清單**：已透過 `catalog.mjs --add es-baja-medica "ES Baja Médica Pay Calc"` 登記至 `webapp-kit/catalog.local`。

## 已測項目與結果
- `node tools/icons.mjs`：PASS（產出 `icons/app-180.png`、`192.png`、`512.png`）
- `node tools/prepare-preview.mjs`：PASS（`v001`，同步建置零 CDN 單檔 `offline.html`）
- `node --test tools/verify.mjs`：19/19 PASS（含 `calc.js` 1–3 / 4–15 / 16–20 / 21+ 階梯與工傷 75% 邊界計算、`(A)` 類 `es`+`en` 語系與回退規則、18 語 `directory-names.json`、雙導流白名單、SW 快取與孤兒控件檢查）
- `node C:\projects\webApp\webapp-kit\tools\stability-lint.mjs es-baja-medica --strict`：PASS（0 error, 0 warn）
- `node C:\projects\webApp\webapp-kit\tools\stability-smoke.mjs es-baja-medica`（concurrency-gate slot 保護）：PASS（5/5 gates）
- 無頭 Edge CDP 深度互動與 Hit-Test（`1280x800` 與 `390x844`、`en`/`es` 切換、工傷模式切換、Reset + Undo Toast、`?` 彈窗 `#share` / `#moreApps` / `÷31` 日薪分母切換、`file://offline.html` 實開）：ALL PASS（0 水平溢位、18 個控件全數 Hit-Test 通過、手機按鈕全數 ≥ 44×44px、`errors: []`）

## 免責與法規常數依據
- 主畫面結果區與「？」說明頁均明示「僅供本機試算參考（西班牙 2025–2026 法定費率，稅前／扣繳前毛額），非正式法律、稅務或薪資意見」。
- 模型依據：西班牙 *Real Decreto Legislativo 8/2015 (LGSS)* 與 Seguridad Social 2025–2026 Incapacidad Temporal 法定標準：
  - **Enfermedad común / Accidente no laboral**：Días 1–3 = 0%、Días 4–15 = 60%（Empresa 負擔）、Días 16–20 = 60%（INSS / Mutua 負擔）、Día 21+ = 75%（INSS / Mutua 負擔）。
  - **Accidente de trabajo / Enfermedad profesional**：事故當日 100% 由雇主給付，病假第 1 日起 = 75%（Mutua / INSS 負擔）。
  - **Base Reguladora**：月薪制（Grupos 1–7）除以 30 日；日薪制（Grupos 8–11）可於「？」調整為除以 31 / 28 / 29 日。

## 已知限制與下一步
- 西班牙各產業 *convenio colectivo* 可能優於法定最低折算（如補貼至 100%），且病假給付仍須依個人稅率扣除 IRPF 與個人社保分攤；本工具聚焦法定最低下限毛額試算。
- 下一步：由 GH 發布員統一建倉 `peterkuo/es-baja-medica`、推送 `main`、啟用 Pages 與投遞 `directory-queue`（標記 `data-region="ES"`、`Beta`）；日後轉正前補齊 18 語系或豁免確認與 5 角色黑盒假人驗貨（Persona QA）。

## GitHub 發布紀錄（GH 發布員）
- **發布時間**：2026-12-26T22:33:32.315Z
- **GitHub 儲存庫**：https://github.com/peterkuo/es-baja-medica（Public，分支 `main`）
- **Pages 來源**：`main` 根目錄（`/`）
- **正式網址**：https://peterkuo.github.io/es-baja-medica/
- **發布版號**：v001
- **公關佇列**：已透過 `publish-app.mjs es-baja-medica --sync --queue` 投遞至 `webApps` 待合批收錄。

- 2026-12-27 (v002): 依 R105/R154 補齊 `[hidden] { display: none !important; }` / `#toast:not(:popover-open):not(.show)` 防護，`stability-lint` 0 錯誤與 `stability-smoke` 8/8 通過。

## v003 本機候選

phase6 ES-BAJA-MEDICA-P1-001 leaveDays 與 daysRange 以合法欄位值對齊，維持原步距 1，原例 365 往左一步及反向、上下界與恢復。 未改公式。未提交、發布或獨立驗收。

## v003 — A 軌 `calculator-kit` 同位取代完成（2027-01-01）

- **換代基準**：`v002`（`origin/main`）→ **`v003`**（沿用既有 repo、Pages 網址、`scope: "./"`、`start_url: "./"`、`es-baja-medica.state.v1` 與 `es-baja-medica.language` 儲存鍵；完整承接先前本機未提交之 `syncAmountRange`、`data-region="ES"`、`#language` 收進 `?`、`minmax(0, 1fr)` 與 `--top-gap: 12px` 改進）。
- **R0 雙核確認**：`node tools/check-law-spec.mjs es-baja-medica --require-r0-verified` → PASS（`R0-VERIFIED`，2 份官方來源 S1/S2、5 筆獨立手算、2 筆日誌；`effectiveFrom: 2026-01-01`、`effectiveTo: 2026-12-31`、`reviewDue: 2027-01-15`）。
- **Parity Matrix（零閹割）**：
  - `ES-01` 一般病假 0%/60%(雇主)/60%(SS)/75%(SS) 階梯 → `preserved`（BigInt 精確 `calculator-kit` DAG）
  - `ES-02` 工傷事故隔日起 75%（Mutua/INSS，雇主 0）→ `preserved`
  - `ES-03` Base Reguladora 分母 `÷30`（預設）與 `?` 內 `÷31/÷28/÷29` → `preserved`
  - `ES-04` 月繳費基數 `300..15000` ±50 步進 + 無效草稿撤回提示（`—` 與淡化圖表、停用複製）→ `improved`
  - `ES-05` 請假天數 `1..365`、6 顆快捷鍵與 `syncAmountRange`（`365` 步距 1 對齊）→ `preserved`
  - `ES-06` 互動 SVG 時間軸、`pointerdown` 點選與 `#inspectDay` → `preserved`
  - `ES-07` Hero KPI、4 區段明細、雇主／SS 加總守恆 → `preserved`
  - `ES-08` 複製摘要、重設 + Undo Toast（`popover="manual"`）→ `preserved`
  - `ES-09` `?` 彈窗內 `#language`（`es`+`en`）、`#share`（R053）、`#moreApps`（R110）、`#feedback`、`#versions`、`#offline`、`#update`、`LICENSE` → `preserved`
  - `ES-10` 標準 `LAW_META` 與 `checkReviewDue` 低調黃條警示（R130/R196，消除原 2 項 `stability-lint` 警告）→ `improved`
  - `ES-11` `es-baja-medica.state.v1` 無損相容＋`v1 ↔ v2` 雙向遷移回退演練 → `preserved`
  - `ES-12` 修正原 `style.css` 手機 `<header>` 折行（`97px` → **`44px`**）與桌機雙欄步進器垂直齊平（`align-items: start`）→ `improved`
  - `ES-13` 修正舊版 IEEE-754 `*.xx5` 捨入誤差（10,000 組三方對拍抓出並修正 **174 筆**）；`totalBenefitCents` 同步保留 `LAW-SPEC.md` §3.3 單次捨入值（循環小數與分付方捨入差 ≤ €0.01，已記錄於 `ES-ROUNDING-REPEATING-1500-28D-20D` Oracle）→ `improved`
- **新增／更新產物**：`calc-kit.js`、`calc-descriptor.js`、`tools/calculator-kit/descriptor.json`、`tools/calculator-kit/calculator-kit.lock.json`、`tools/calculator-kit/calc-kit.css`、`tools/calculator-kit/runtime/*.mjs`、`tools/oracles/index.json`（13 筆 Oracle）、`tools/batch-profile.json`、`tools/batch-probes.mjs`；`calc.js` 改為薄型 UMD 單引擎轉接層；`sw.js` 納管 `./calc-kit.js` 與 `./calc-descriptor.js`；重建 `offline.html`。
- **驗收證據（全綠）**：
  - 三方對拍（舊引擎 × `calculator-kit` × 獨立 BigInt Oracle）：**10,000 / 10,000** 通過（`matched: 9,826`、`legacyBugsFixed: 174`、`regressions: 0`、`bothWrong: 0`、`unresolved: 0`、`invariantFailures: 0`）
  - 雙向遷移與回退演練（`migration-test.mjs`）：PASS（`rollbackDrill: "ok"`）
  - 故意破壞突變測試（10 類：d3/d15/60%/75%/逗號/跨年/CSV 注入/缺 Oracle/DAG 循環/缺 boundary 探針）：**10 / 10 攔截**
  - `node --test tools/verify.mjs`：**22 / 22 PASS**
  - `node tools/verify-calc-app.mjs es-baja-medica --require-law-spec --smoke`：PASS（`oracleCount: 13`、`r230Checks: 7`、`stability-lint --strict`: **0 error, 0 warn, 1 info**、`stability-smoke`: **8/8 gates**）
  - Chrome CDP 截圖實測（`1280×800` 桌機、`390×844` 手機 `es`、`file://offline.html`、`desktop-invalid-retracted`、`desktop-help-es`）：0 console/page error、0 水平溢位、手機 `<header>` `44px`、手機 0 過小按鈕、`syncAmountRange` `365 → 364 → 365` PASS、無效草稿 `200` 保留顯示並撤回結果為 `—`＋停用複製鈕＋圖表淡化、Reset + Undo Toast PASS。
- **評審團 2.1 自評**：**94 / 100**（0 P0 / 0 P1；含 R203 最短路徑）。
- **發布狀態**：已完成乾淨 `git commit`、`git push origin main` 與 `publish-app.mjs es-baja-medica --sync --queue` 投遞 `directory-queue`（待公關合批更新 `webApps`）。
