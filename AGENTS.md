# mx-resico-tax 專案規則

此為獨立的 GitHub Pages Web App。先讀全域指示指定的共用庫，或相鄰的 ../webapp-kit/AGENTS.md 及其共用章節。無法存取時，讀 [完整規則快照](docs/WEBAPP-RULES.md)。本專案的具體例外優先。用繁體中文溝通。

- 每次施工先依共用開工流程檢查規範更新。已登記時從共用庫執行 `node tools/audit.mjs changes mx-resico-tax`，核對收件匣和適用範圍。無可靠基準時重讀完整原文。再按固定順序查本專案的 `README.md`、`docs/HANDOFF.md`、`docs/KNOWLEDGE.md`（**必先完整讀完第一層「願景／憲法／真人原話」與第二層「給人看的技術真相」，絕不擅改真人原話與憲法**）、`docs/RIGHTS.md` 和 Git 工作區；預設嚴格隔離不讀其他專案。保留既有修改。討論定案、出現隱性技術取捨、解坑或換題時依共用庫 `docs/KNOWLEDGE.md` 自動記錄重點並定期壓縮；使用者說「`收尾`」時依共用庫標準收尾 SOP 一次完成交接、知識更新、未提交盤點、釋鎖與共通規範建議。新偏好依共用流程維護，不在多個專案重複改寫。
- 只有本產品負責窗口可依授權改本產品。直接討論、指定文件化、疑慮、取捨與回顧依共用庫的私人工作紀錄規範辦理。先累積的事項待確認後才施工。跨案問題回報，不代改其他 App。
- 每次交付內容修改後先核對 `origin/main`，第一次預覽前執行 `node tools/prepare-preview.mjs` 編下一版並建置單檔，再跑 `node --test tools/verify.mjs`，確認離線檔與來源同步。用 `node tools/preview.mjs` 預覽。

## 本專案特有規範與地區標記（MX / (A) 類硬法規地區限定）

- **地區分類**：本專案屬於 `webapp-kit/languages.md` 定義之 **(A) 類硬法規／硬格式地區限定 App**，地區代碼（ISO 3166-1 alpha-2）為 **`MX`**，公開清單 `webApps` 投遞標記為 `data-region="MX"`。
- **語系政策（Beta 期）**：開發與 Beta 期依 `languages.md` 暫提供目標國母語（`es`）與英文（`en`），其餘首選語系自動回退至 `en`；依 **R127** 將 `#language` 收折於「？」彈窗頂端，不置於 `<header>`。`tools/directory-names.json` 已填齊全部 18 語系簡短名稱並註明適用墨西哥（MX）。轉正式版（移除 `Beta`）前依 `languages.md` 補齊全 18 語系 UI。
- **法規常數與跨年度黃條（R130）**：`calc.js` 導出標準機器可讀 `LAW_META`（`region: 'MX'`、`taxYear: '2025-2026'`、`reviewDue: '2027-01-01'`）；系統日期跨過 `reviewDue` 時自動顯示低調黃色警示條 `#reviewBanner`，同時保持開放試算。
- **目前版號狀態**：首版標記為 `v001 · Beta`（`version.js` 為 `v001`，頁首低調顯示 `v001 · Beta by TaiOne`）。
- **免責底線**：結果區旁與「？」說明頁均明示「僅供本機試算參考，非正式稅務／會計／法律意見」及 SAT 2025–2026 LISR Arts. 113-E / 113-F / 106 / 152 與 Anexo 8 RMF 法規依據（僅計 ISR，不含 16% IVA 與 IMSS）。
- **雙導流按鈕**：`#moreApps` 固定放「？」彈窗底部（`#feedback` 旁），不放主頁；`#shareBtn` 依 R053 置於主頁結果區高動機處。
