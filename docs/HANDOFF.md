# mx-resico-tax 接手紀錄

## 專案定位與地區標記
- **產品名稱**：MX RESICO 1–2.5% vs PFAE（墨西哥 RESICO 1–2.5% 稅比較 / RESICO 1–2.5% vs PFAE (México)）
- **Slug / Repo**：`mx-resico-tax` / `peterkuo/mx-resico-tax`（**待 GH 發布員統一建倉、推送、啟用 Pages 與投遞 directory-queue**）
- **地區分類**：**(A) 類硬法規／硬格式地區限定 App**，ISO 3166-1 alpha-2 地區代碼：**`MX`**（公開清單 `webApps` 標記 `data-region="MX"`）。
- **語系政策**：Beta 期產品內文 UI 提供 `es` + `en`（其餘首選語系自動回退 `en`），`#language` 依 R127 收折進「？」彈窗頂端；`tools/directory-names.json` 已填齊全 18 語系簡短名稱並附墨西哥地區標示（轉正式版前依 `languages.md` 補齊 18 語系 UI）。
- **目前版本**：`v001 · Beta`（`version.js` 為 `v001`，頁首低調純文字顯示 `v001 · Beta by TaiOne`）。

## 核心功能與雙導流規範
- **RESICO vs PFAE 雙向即時精算（`calc.js`）**：
  - 全程以整數分（centavos，`1 MXN = 100 centavos`）運算確保零尾差守恆（`net + expenses + isr === gross`）。
  - 支援 **2026 / 2025 Anexo 8 RMF** 稅表與 **Monthly / Annual** 切換（切換自動 ×12 / ÷12 換算）。
  - **RESICO Personas Físicas**（LISR Arts. 113-E & 113-F）：`1.00%–2.50%` 毛收入（sin IVA）固定稅率、`$3,500,000 MXN/年`（月均 `$291,666.66`）資格硬上限檢查、可選 Persona Moral（B2B）`1.25%` ISR 扣繳抵減與「Saldo a favor」呈現。
  - **PFAE**（Actividad Empresarial y Profesional，LISR Arts. 106 & 152，Anexo 8 RMF 2025/2026）：11 階累進邊際稅率（`1.92%–35.00%`）計算可抵扣費用後之淨利稅負，含可選 `10%` 專業服務 B2B 扣繳。
  - **損益兩平反推（Break-even）**：以整數分二分搜尋算出 PFAE 稅負反超 RESICO 所需的精確可抵扣費用比率與金額。
  - **`LAW_META` 與跨年度黃條（R130）**：`calc.js` 導出 `LAW_META`（`reviewDue: '2027-01-01'`），以 `Date.UTC()` 比對系統日期，跨年後顯示低調黃色警示條 `#reviewBanner` 但保持開放試算。
- **雙導流按鈕**：
  - `#moreApps` 固定置於「？」彈窗底部（`#feedback` 旁），指向 `https://peterkuo.github.io/webApps/`，主頁無該連結（R110）。
  - `#shareBtn`（`data-role="share"`）置於主頁結果區高動機處，分享結論摘要與 `#hash` 情境參數連結（R053）。

## 硬防線驗收與獨立評審團 2.1 分數
- **評審團 2.1 最終分數**：**`93 / 100`**（第 2 輪覆驗放行；0 P0 / 0 P1 / 0 P2；R105 / R110 / R099 / R053 / R127 / R130 / R203 全 Pass）。
- `node tools/icons.mjs`：PASS（產出 180/192/512 PNG）
- `node tools/prepare-preview.mjs`：PASS（`v001`，建置 `offline.html`）
- `node --test tools/verify.mjs`：20/20 PASS（含 `LAW_META`、`isLawReviewDue` Date.UTC 檢查、RESICO 1–2.5% 月/年級距與 $3.5M 上限、PFAE 2025/2026 月/年級距、零尾差守恆、損益兩平二分搜尋、B2B 1.25%/10% 扣繳、`es`+`en` 回退、18 語 `directory-names.json`、雙導流白名單與 SW 一致性）
- `node C:\projects\webApp\webapp-kit\tools\stability-lint.mjs mx-resico-tax --strict`：PASS（0 error, 0 warn）
- `node C:\projects\webApp\webapp-kit\tools\stability-smoke.mjs mx-resico-tax`：PASS（8/8 gates）
- 無頭 Edge CDP 實機截圖與尺寸驗證：
  - 桌機 `1280×800`：`shRatio = 1.00`，`headerH = 46px`，`scrollW = 1280`，雙欄一屏無捲軸。
  - 手機 `390×844`：`shRatio = 1.48`，`headerH = 46px`，`minBtnSize = 44px`，`scrollW = 390`，無截字、無溢位。

## GitHub 儲存庫、Pages 與公開目錄狀態
- **本機 Git**：已初始化 `main` 分支並完成乾淨本機提交（`v001 · Beta`）。
- **待辦（GH 單線解耦）**：**待 GH 發布員統一建倉（`peterkuo/mx-resico-tax`，Public）、推送 `main`、啟用 GitHub Pages（`main` `/` 根目錄）與投遞 `directory-queue`（標註 `data-region="MX"`、`Beta` 標籤）**。
- **預計 Pages 正式網址**：`https://peterkuo.github.io/mx-resico-tax/`
- **Local 測試清單**：已透過 `catalog.mjs --add mx-resico-tax "MX RESICO 1-2.5% vs PFAE"` 登記。

## 公開清單 18 語系一句話自然簡介草稿（R040，供 directory-queue／webApps 收錄）
- `en`: Compare Mexico SAT RESICO 1%–2.5% flat gross ISR vs PFAE progressive brackets with break-even expense analysis (Mexico only).
- `zh-TW`: 比較墨西哥 SAT RESICO 1%–2.5% 毛收入稅與 PFAE 累進所得稅，即時算出損益兩平費用比（僅適用墨西哥）。
- `zh-CN`: 比较墨西哥 SAT RESICO 1%–2.5% 毛收入税与 PFAE 累进所得税，实时计算盈亏平衡费用比（仅适用墨西哥）。
- `ja`: メキシコ SAT の RESICO（売上 1〜2.5%）と PFAE 累進所得税を比較し、損益分岐経費率を算出（メキシコ限定）。
- `ko`: 멕시코 SAT RESICO 1~2.5% 매출세와 PFAE 누진 소득세를 비교하고 손익분기 경비율을 계산합니다(멕시코 전용).
- `es`: Compara ISR RESICO (1%–2.5% sobre ingresos) vs PFAE (Anexo 8 SAT) con punto de equilibrio en gastos deducibles (solo México).
- `pt`: Compare o ISR fixo RESICO (1%–2,5%) com o regime progressivo PFAE do SAT e veja o ponto de equilíbrio de despesas (México).
- `fr`: Comparez l'impôt RESICO (1–2,5 % brut) et le barème progressif PFAE du SAT avec seuil de rentabilité des frais (Mexique).
- `de`: Vergleicht Mexikos RESICO-Steuer (1–2,5 % brutto) mit der progressiven PFAE-Tarifstaffel samt Kostenschwelle (nur Mexiko).
- `it`: Confronta l'ISR fisso RESICO (1%–2,5%) e il regime progressivo PFAE del SAT con soglia di convenienza spese (solo Messico).
- `ru`: Сравнение налога RESICO (1–2,5% с выручки) и прогрессивной шкалы PFAE в Мексике с расчётом порога расходов.
- `tr`: Meksika SAT RESICO (%1–2,5) sabit vergisi ile PFAE artan oranlı gelir vergisini gider eşiğiyle karşılaştırır (Meksika).
- `ar`: مقارنة ضريبة RESICO المكسيكية (1%–2.5%) مع نظام PFAE التصاعدي ونقطة تعادل المصروفات (المكسيك فقط).
- `hi`: मेक्सिको SAT RESICO 1%–2.5% और PFAE प्रगतिशील आयकर की तुलना तथा व्यय ब्रेक-ईवन गणना (केवल मेक्सिको)।
- `bn`: মেক্সিকো SAT RESICO ১%–২.৫% ও PFAE প্রগতিশীল আয়কর এবং ব্যয়ের ব্রেক-ইভেন তুলনা (শুধু মেক্সিকো)।
- `id`: Bandingkan pajak RESICO 1%–2,5% dan tarif progresif PFAE SAT Meksiko beserta titik impas biaya (khusus Meksiko).
- `vi`: So sánh thuế RESICO 1%–2.5% doanh thu và thuế lũy tiến PFAE của SAT Mexico kèm ngưỡng chi phí hòa vốn (Mexico).
- `th`: เทียบภาษี RESICO 1%–2.5% กับภาษีขั้นบันได PFAE ของ SAT เม็กซิโก พร้อมจุดคุ้มทุนค่าใช้จ่าย (เฉพาะเม็กซิโก)

## 已知限制與下一步
- 轉正式版（移除 `Beta`）前需補齊全 18 語系 UI（`locales.js`）與 5 角色黑盒假人驗貨（`PERSONA-QA.md`）。
- 待 GH 發布員排隊建倉、推送、啟用 Pages 並投遞 `directory-queue`。

## GitHub 發布紀錄（GH 發布員）
- **發布時間**：2026-12-28T01:13:10.702Z
- **GitHub 儲存庫**：https://github.com/peterkuo/mx-resico-tax（Public，分支 `main`）
- **Pages 來源**：`main` 根目錄（`/`）
- **正式網址**：https://peterkuo.github.io/mx-resico-tax/
- **發布版號**：v001
- **公關佇列**：已透過 `publish-app.mjs mx-resico-tax --sync --queue` 投遞至 `webApps` 待合批收錄。

## v002 `calculator-kit` A 軌同位取代與無損遷移（2027-01-01）

- **版本**：`v002 · Beta`（自 `origin/main` 的 `v001` 依 `prepare-preview.mjs` 進版；本機 `60e3d19` `LAW-SPEC.md` R0 雙核一併帶上）。
- **核心換代**：
  - 由 `tools/calculator-kit/descriptor.json`（含 `mx-resico-2025`／`mx-resico-2026` 雙 `ruleSets`、`tier.whole`、`lookup.range`、`compare.cost` 與精確封閉解損益兩平反推）與獨立 `tools/oracles/index.json`（15 組）編譯產出 16 份自足單倉產物（`calc-kit.js`、`calc-descriptor.js`、`tools/calculator-kit/*`、`tools/oracles/index.json`、`tools/batch-profile.json`、`tools/batch-probes.mjs`）。
  - `calc.js` 改為零公式重複之相容轉接層，保留完整匯出介面（`LAW_META`、`PFAE_TABLES`、`RESICO_*`、`calculateResico`、`calculatePfae`、`findBreakEvenExpenses`、`evaluateComparison`）並新增 `evaluateStrict`。
  - `reviewDue` 維持 `2027-01-01`（不因換代自動順延；`Date.UTC` 跨入 2027-01-01 UTC 後自動顯示 `#reviewBanner` 黃條並維持開放試算）。
  - `sw.js` 補收 `./calc-kit.js` 與 `./calc-descriptor.js`；`offline.html` 已重建一致並通過 `fixedHTML()` 隔離檢查。
- **Parity Matrix（零功能閹割）**：
  - `preserved`：Repo/Pages/PWA manifest（保留 `scope: "./"`、`start_url: "./"`、未改 `id`）、`MX Only`／`es`+`en`（R127 `#language` 置「？」彈窗）、18 語 `directory-names.json`、雙導流（`#moreApps` 在「？」底部、`#shareBtn` 在主頁）、RESICO 1–2.5% 月／年與 `$3.5M/yr`（月均 floor `$291,666.66`）上限、PFAE 2025/2026 Anexo 8 11 階表、B2B 1.25%/10% 扣繳與 Saldo a favor、年／月切換、預設籌碼、Sample/Reset Toast Undo、SAT Tables 頁籤與 A4 列印。
  - `improved`：
    - 完整吸收既有未提交 `v002` 候選增量 **`MX-RESICO-TAX-P2-001`**（移除舊補丁之雙重跳脫正則與 `display:none` 崩塌）：`app.js` 改以 `CalculatorKit.parseStrictInputNumber` 與 `validity.badInput` 嚴格攔截 `#grossInput`、`#expenseInput`、`#b2bInput` 負值／空值／錯小數／超界草稿，原地保留輸入、顯示雙語 `role="alert"`、將衍生輸出撤回為 `—` 並停用 `#shareBtn`/`#copySummaryBtn`/`#printBtn`，修正或點預設籌碼立即恢復。
    - `app.js` 改用 `CalculatorKit.createRevisionSafeStorage`（`mx-resico-tax.state` → `mx-resico-tax.state.v2`，含無損 `projectV2ToV1` 鏡像回寫）與嚴格 `#hash` 驗證；完成「舊版存檔 → 升級 v2 → 修改 → 回退修改 v1 → 再升級 v2」雙向演練與損壞 `v2` 保留測試。
    - `style.css` 修正 R202 列印 `[hidden]` 保護（移除 `@media screen` 限縮，改於 `@media print` 保留 `[hidden] { display:none !important; }` 並顯露 `#compareWorkspace`／`#panelBrackets`）。
  - `corrected`：舊版 `findBreakEvenExpenses()` 二分搜尋在 SAT Anexo 8 RMF 2025/2026 三處負向縫隙（`cuotaFija` 較前階 `maxAtSup` 低 1–2 分）會高估 3–6 分；新 DAG 封閉解求得真正最小達標費用，3 處代表點已入帳 `tools/oracles/index.json`。
- **驗收結果（全綠）**：
  - `check-law-spec.mjs mx-resico-tax --require-r0-verified`：`ok: true`（`R0-VERIFIED`，2 官網來源、5 抽驗、2 稽核紀錄）
  - 三方對拍（舊 `calc.js` 快照 × 新 `CalculatorKit` × 獨立 15 組 Oracle）：`2,395` 組（`2,383` 雙引擎完全一致、`15/15` Oracle 驗證、`9` 組舊版縫隙修正（含 3 代表 Oracle 與 ±1 分鄰點）、`0` 退步、`0` 雙錯、`7,185/7,185` 不變量全過）
  - `node --test tools/verify.mjs`：`21/21 PASS`
  - `node tools/verify-calc-app.mjs mx-resico-tax --require-law-spec --smoke`：`ok: true`（16/16 產物位元組一致、15 Oracles、8 R230 探針、`stability-lint --strict` 0 error / 0 warn、`stability-smoke` 8/8 gates）
  - CDP 5 張截圖（桌機 `1280×800` `shRatio=1.00` `headerH=46px`、手機 `390×844` `shRatio=1.61` `minBtnSize=44px`、橫屏、離線 `file://`、A4 列印）與負收入 `-500` 撤回實測：`overflow=false`、獨立自評 **`95 / 100`**（0 P0 / 0 P1）。
- **共通規範觀察（因本案尚未 `audit.mjs enroll`，改於回覆與此交接檔記錄供總控轉呈）**：建議 `tools/calculator-kit/testing/mutation-test.mjs` 的 `M14-missing-r230-capability-probe` 改依 app 實際 `capabilities` 動態挑選可移除探針（未用 `solve.monotoneLinear` 的 App 不會有 `r230Probes.inverses`）。
- **待發布 / 後續**：已完成 `v002` 提交、`tools/publish.mjs` 封存 `v001` 並推送 `origin/main`（見 Git 紀錄）與 `publish-app.mjs mx-resico-tax --sync --queue` 投遞 `directory-queue`。轉正式版前仍須補齊 18 語系 UI 與 5 角色黑盒假人驗貨。
