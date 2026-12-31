# mx-resico-tax 專案知識庫

> 最後壓縮日期：2027-01-01
> 本檔為 `mx-resico-tax` 專案專屬知識（純標準 Markdown、隨專案 Git 保存）。完整規則見 `../webapp-kit/docs/KNOWLEDGE.md`。

## ⚠️ 待裁決衝突／待確認是否過時

（目前無）

## 🎯 第一層：願景、憲法與真人原話（神聖不可動區）

### 專案願景與「為什麼要做」
- 讓墨西哥自由職業者、顧問、專業人士與個體商戶在單一離線頁面上，即時對照 **RESICO Personas Físicas（1.00%–2.50% 毛收入稅，無費用抵扣）** 與 **PFAE（Actividad Empresarial y Profesional，Anexo 8 RMF 累進稅率 1.92%–35.00%，可扣費用）**，一眼看懂哪種稅制省更多以及「費用率超過幾 % 才該選 PFAE」。

### 🏛️ 不可動憲法原則
- **(A) 類硬法規地區限定（`MX`）**：僅適用墨西哥 SAT 聯邦所得稅（ISR），UI Beta 期採 `es` + `en`（其餘語系回退 `en`），`#language` 收於「？」頂端（R127），`tools/directory-names.json` 維持全 18 語系。
- **100% 本機零上傳與整數分精算**：所有金額一律轉為整數分（centavos，`1 MXN = 100`）計算以保零尾差守恆；設定僅留本機 `localStorage`，不寫入統計或外部伺服器。
- **法規常數與免責底線（R130）**：`calc.js` 導出 `LAW_META`，跨過 `reviewDue` 顯示低調黃條但保持開放試算；結果區旁與「？」明確標示「僅供試算參考／非正式法律或稅務意見／SAT 2025–2026 LISR Arts. 113-E, 113-F, 106, 152 & Anexo 8 RMF」。

### 🗣️ 真人關鍵原話摘錄
- `2026-12-28`：「Mexico SAT RESICO Personas Físicas (1.0%-2.5% flat on collected gross revenue up to MXN 3.5M/yr) vs Actividad Empresarial y Profesional progressive ISR」（國家特化 App 發想員第三期派工，`v001 · Beta` 全自動閉環建置）

## 💡 第二層：給人看的技術真相與決策依據

- **2026-12-28｜2026 Anexo 8 RMF 通膨調表差異**：因累計通膨跨過 LISR Art. 152 的 10% 門檻，2026 年 PFAE 月／年級距起徵與固定稅額較 2025 年上調（如月首階上限由 `$746.04` 調為 `$844.59`、年首階由 `$8,952.49` 調為 `$10,135.11`）；而 RESICO 2025–2026 仍維持 1.00%–2.50% 與年上限 `$3,500,000 MXN`。本工具內建 2026（預設）與 2025 雙年度精確表單供切換比對。
- **2026-12-28｜RESICO B2B 1.25% 扣繳「Saldo a favor」現象**：開給 Persona Moral 的發票會被代扣 `1.25%` ISR；當總收入落在最低 `1.00%` 級距（≤ `$25,000/月`）且全數開給企業時，代扣額大於應納額會產生 `0.25%` 留抵稅額（Saldo a favor），介面直接標示為 Credit／Saldo a favor 而非負數混淆。
- **2026-12-28｜R161 列印雙保護**：主 CSS 將 `[hidden]` 限縮於 `@media screen` 以讓 `@media print` 能一併印出雙分頁報表，但必須同時在 `@media print` 補上 `[hidden]:not(#compareWorkspace):not(#panelBrackets) { display: none !important; }`，才不會把隱藏中的 `#reviewBanner` 與 B2B `0` 扣繳列印出空白框。

## ⭐ 第三層：核心決策與踩坑解法

### 關鍵決策
- `2026-12-28`｜以整數分二分搜尋實作 `findBreakEvenExpenses()`，精確計算 PFAE 稅負反超 RESICO 的臨界可抵扣費用金額與佔比（對典型 `$60,000/月` 情境精算為 `80.7%`）。
- `2026-12-28`｜手機 `390×844` 維持兩張比較卡左右並列，並將單卡指標列改為上下堆疊標籤＋數值，同時讓首屏同時涵蓋比較結果、Share/Copy/Print 與核心收入輸入框（`shRatio = 1.48`）。

### 踩坑與解法
- `2026-12-28`｜`preserveAspectRatio="none"` 的 SVG `<text>` 會在桌機寬度拉伸文字；改為 HTML 標籤搭配獨立寬度伸縮 `<svg>` 長條後文字銳利不變形。
- `2026-12-28`｜Windows 上無頭 Edge 啟動時會由子進程將埠號寫入 `DevToolsActivePort`；截圖腳本須搭配 `--disable-features=msEdgeStartupBoost` 與輪詢 `DevToolsActivePort`。
- `2027-01-01`｜**`lookup.range` 參數順序**：`calculator-kit` 的 `lookup.range` 為 `(table, key)` 而非 `(key, table)`；此外其回傳字串數值時，若後續不再經過算術節點，`integer` 型別輸出（如 `rateBp`、`bracketIndex`）須加 `math.add(x, $p.zero)` 轉為 `BigInt`，避免 R230 `sequence` 探針觸發 `'640' !== 640`。
- `2027-01-01`｜**SAT Anexo 8 RMF 負向縫隙**：官方公布之 2025/2026 PFAE 級距表經四捨五入後，部分列之 `maxAtSup` 比下一列 `cuotaFija` 高出 1–2 centavos（如 2025 年表 row 6/7 `11,084,275` vs `11,084,274`、row 8/9 `39,229,419` vs `39,229,417`；2026 年表 row 7/8 `30,791,082` vs `30,791,081`），使舊版二分搜尋高估損益兩平費用 3–6 分；改以 `pfaeByIsr` 閉區間封閉解反推可精確求得全域最小達標費用。
- `2027-01-01`｜**`RESICO` 月上限 `291,666.66` vs `291,666.67`**：`$3,500,000 / 12 = 291,666.666…`；沿用保守下界 `291,666.66`（×12 = `$3,499,999.92 ≤ $3.5M`），而 `291,666.67 × 12 = $3,500,000.04 > $3.5M`。與 `LAW-SPEC.md` 5 組抽驗（最高 `250,000`）完全一致。
- `2027-01-01`｜**R202 列印 `[hidden]` 保護**：`stability-lint --strict` 禁止僅在 `@media screen` 定義 `[hidden] { display: none !important; }`；須置於全域並在 `@media print` 保留 `[hidden]`，同時以 ID 選擇器（高權重）顯露 `#compareWorkspace, #panelBrackets`。
- `2027-01-01`｜**`createRevisionSafeStorage` 回退演練陷阱**：`projectV2ToV1` 寫回舊鍵時會附帶 `schemaVersion: 1`，故 `transformV1ToV2` 不可寫成 `{ schemaVersion: 2, ...v1 }`（否則 `...v1` 會蓋回 `1`），應明確挑選欄位或寫成 `{ ...v1, schemaVersion: 2 }`。
- `2027-01-01`｜**`reviewDue` 維持 `2027-01-01`**：換代不自動順延覆核日；因 `isLawReviewDue` 採 `Date.UTC()` 比對，UTC 跨過 `2027-01-01` 時自動顯示 `#reviewBanner`（且實測桌機 `shRatio` 仍為 `1.00`）。

### 🚫 故意不做／已否決方案
- `2026-12-28`｜暫不混算 IVA（16%/8%）與 IMSS／RESICO 個人年度特別扣除（RESICO 本身無費用扣除，且 IVA 屬代收代付消費稅），於免責與說明頁明確界定「僅比較聯邦 ISR」。

## 📥 第四層：近期討論收件區（待壓縮）

（目前無）
