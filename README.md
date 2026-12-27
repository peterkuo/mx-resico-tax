# MX RESICO 1–2.5% vs PFAE

**MX RESICO 1–2.5% vs PFAE** (`mx-resico-tax`) is a fast, 100% offline-capable Mexico federal ISR comparison calculator for individuals:

- **RESICO Personas Físicas** (LISR Arts. 113-E & 113-F): Applies the flat `1.00%–2.50%` ISR rate directly on effectively collected gross revenue (excluding IVA, zero deductions) up to MXN `$3,500,000/yr`, including optional `1.25%` Persona Moral (B2B) ISR withholding and automatic cap alerts.
- **PFAE — Actividad Empresarial y Profesional** (LISR Arts. 106 & 152, Anexo 8 RMF 2025 & 2026): Progressive `1.92%–35.00%` ISR on net taxable profit (`gross - deductible expenses`), with optional `10%` professional-services B2B withholding.
- **Break-even Expense Threshold & SAT Tables**: Instantly computes the exact deductible-expense percentage where PFAE beats RESICO, highlights the active brackets in the **SAT Tables** tab, and supports `#hash` result sharing and clean A4 print reports.

- **Live site (pending GH release)**: `https://peterkuo.github.io/mx-resico-tax/`
- **Public directory**: [TaiOne Web Apps](https://peterkuo.github.io/webApps/)

## Platforms & Offline Use

- Works in modern browsers on iPhone, iPad, Android, and desktop.
- Add to Home Screen via Safari (Share → Add to Home Screen) or Chrome (⋮ → Install / Add to Home screen).
- Download `offline.html` from the `?` Help dialog (or press `Ctrl+S` / `⌘S`) for a zero-dependency single-file copy that runs offline without CDN requests.

## Languages & Region

- **Applicable region**: Mexico (`MX`) only.
- **Beta UI languages**: Spanish (`es`) and English (`en`), with unsupported primary browser languages falling back to English.

## Privacy & Disclaimer

- All calculations run 100% locally in your browser using integer centavos (`1 MXN = 100 centavos`). Preferences are stored only in `localStorage`; nothing is uploaded.
- Online page views on the official GitHub Pages host are counted anonymously via GoatCounter without URL query parameters or user inputs.
- **Disclaimer**: Local estimate only based on SAT Mexico 2025–2026 LISR & Anexo 8 RMF rules (ISR only; excludes 16% IVA and IMSS). Not official tax, accounting, or legal advice.

## Development

```sh
node tools/icons.mjs
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node tools/preview.mjs
```
