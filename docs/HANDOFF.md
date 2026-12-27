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
