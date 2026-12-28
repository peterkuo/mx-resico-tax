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
