# LAW-SPEC: Mexico SAT 2026 RESICO Personas Físicas (`mx-resico-tax`)

## 1. Metadata & Effective Window
- **App Slug**: `mx-resico-tax`
- **Jurisdiction**: Mexico (MX — Servicio de Administración Tributaria / SAT)
- **Statute / Scheme**: Ley del ISR Arts. 113-E & 113-J — RESICO Personas Físicas 2026 Direct Monthly Tax Rates (1.0%–2.5%), MXN 3,500,000 Annual Revenue Cap, & 1.25% Persona Moral Withholding
- **Active Law Window**: `2026-01-01` to `2026-12-31`
- **Review Due (`reviewDue`)**: `2027-01-15`
- **Currency & Rounding**: MXN ($); rounded half-up to 2 decimal places (`r2`).
- **R0 Status**: `R0-VERIFIED`

## 2. Official Primary Sources
| ID | Authority | Document / Page | Official URL |
|---|---|---|---|
| S1 | Servicio de Administración Tributaria (SAT) | Régimen Simplificado de Confianza (RESICO) Personas Físicas — Tasas 1.0% a 2.5% y Tope MXN 3.5 Millones (2026) | https://www.sat.gob.mx/ |
| S2 | Cámara de Diputados (Leyes Federales) | Ley del Impuesto sobre la Renta Arts. 113-E (Tabla Mensual) y 113-J (Retención 1.25% Personas Morales) | https://www.diputados.gob.mx/LeyesBiblio/index.htm |

## 3. Statutory Parameters, Rules & Exact Formula

### 3.1 Input Fields & Cross-Field Guards
| Field | Type | Range / Enum | Default | Guard / Validation Rule |
|---|---|---|---|---|
| `monthlyCollectedIncomeMxn` | number | `>= 0` | `40000` | Monthly effectively collected income (excluding IVA, no deductions) in MXN. |
| `pmBilledIncomeMxn` | number | `0..monthlyCollectedIncomeMxn` | `0` | Portion of monthly income billed to Personas Morales (subject to 1.25% creditable ISR retention). |

### 3.2 Core Statutory Constants (2026, S1, S2)
1. **Annual Eligibility Cap (2026)**: **`MXN 3,500,000`** (`MXN 291,666.67/month` proportional).
2. **Monthly Direct Rate Table (Art. 113-E, applied to total income — NOT marginal)**:
   - `<= $25,000.00`: **`1.00%`**
   - `$25,000.01 – $50,000.00`: **`1.10%`**
   - `$50,000.01 – $83,333.33`: **`1.50%`**
   - `$83,333.34 – $208,333.33`: **`2.00%`**
   - `$208,333.34 – $291,666.67`: **`2.50%`**
3. **PM Retention (Art. 113-J)**: **`1.25%`** of `pmBilledIncomeMxn`, credited against `grossIsr`.

### 3.3 Exact Calculation Algorithm
```text
rate = (inc <= 25000) ? 0.01 : (inc <= 50000) ? 0.011 : (inc <= 83333.33) ? 0.015 : (inc <= 208333.33) ? 0.02 : 0.025
grossIsrMxn = round2(monthlyCollectedIncomeMxn * rate)
pmRetentionMxn = round2(pmBilledIncomeMxn * 0.0125)
netPayableIsrMxn = round2(max(0, grossIsrMxn - pmRetentionMxn))
```

## 4. Independent Ground-Truth Spot Checks (5 Cases)
1. **Case 1 (Monthly MXN 20,000 B2C -> 1.00% = MXN 200.00)**: `monthlyCollectedIncomeMxn=20000, pmBilledIncomeMxn=0, grossIsrMxn=200, netPayableIsrMxn=200` (S1).
2. **Case 2 (Monthly MXN 40,000 B2C -> 1.10% = MXN 440.00)**: `monthlyCollectedIncomeMxn=40000, pmBilledIncomeMxn=0, grossIsrMxn=440, netPayableIsrMxn=440` (S1).
3. **Case 3 (Monthly MXN 80,000 B2C -> 1.50% = MXN 1,200.00)**: `monthlyCollectedIncomeMxn=80000, pmBilledIncomeMxn=0, grossIsrMxn=1200, netPayableIsrMxn=1200` (S1).
4. **Case 4 (Monthly MXN 100,000, 100% PM -> 2.00% = MXN 2,000 minus 1.25% ret MXN 1,250 -> Net MXN 750.00)**: `monthlyCollectedIncomeMxn=100000, pmBilledIncomeMxn=100000, grossIsrMxn=2000, pmRetentionMxn=1250, netPayableIsrMxn=750` (S2).
5. **Case 5 (Monthly MXN 250,000 B2C -> 2.50% = MXN 6,250.00)**: `monthlyCollectedIncomeMxn=250000, pmBilledIncomeMxn=0, grossIsrMxn=6250, netPayableIsrMxn=6250` (S1).

## 5. Uncertainties & Open Questions
- None.

## 6. Change Verification Gate Log
| Date | Verified By | Status | Summary | Sources Checked |
|---|---|---|---|---|
| 2026-12-31 | codex-law-backfill | `verified-enacted-in-force` | Verified Mexico SAT 2026 RESICO Personas Físicas direct rates (1.0%-2.5%), MXN 3.5M cap, and 1.25% PM retention across 5 independent spot checks before runtime audit. | S1, S2 |
| 2026-12-31 | codex-law-backfill | `verified-enacted-in-force` | R0 read-only runtime audit confirmed MATCH across all 5 spot checks (calc.js 3.5M cap, 1.00%-2.50% direct rates, 1.25% PM retention); upgraded to R0-VERIFIED. | S1, S2 |
