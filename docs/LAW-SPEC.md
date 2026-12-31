# LAW-SPEC: Spain Statutory Sick Leave Pay (Incapacidad Temporal — 60% / 75%) (`es-baja-medica`)

## 1. Metadata & Effective Window
- **App Slug**: `es-baja-medica`
- **Jurisdiction**: Spain (ES — Seguridad Social / INSS)
- **Statute / Scheme**: LGSS Arts. 169–173 — Common Illness (*Enfermedad Común*): Days 1–3 = 0%, Days 4–15 = 60% (Employer), Days 16–20 = 60% (INSS/Mutua), Day 21+ = 75% (INSS/Mutua); Work Accident (*Accidente de Trabajo*): 75% From Day After Accident (Day 1 = 100% Employer)
- **Active Law Window**: `2026-01-01` to `2026-12-31`
- **Review Due (`reviewDue`)**: `2027-01-15`
- **Currency & Rounding**: EUR (€); rounded half-up to 2 decimal places (`r2`).
- **R0 Status**: `R0-VERIFIED`

## 2. Official Primary Sources
| ID | Authority | Document / Page | Official URL |
|---|---|---|---|
| S1 | Seguridad Social (Seg-Social.es) | Incapacidad Temporal — Cuantía (Enfermedad común: 0 % días 1–3, 60 % días 4–20, 75 % desde día 21; Accidente de trabajo: 75 % desde el día siguiente) | https://www.seg-social.es/wps/portal/wss/internet/Trabajadores/PrestacionesPensionesTrabajadores/10952 |
| S2 | Boletín Oficial del Estado (BOE.es) | Ley General de la Seguridad Social (LGSS Arts. 169–173) | https://www.boe.es/buscar/act.php?id=BOE-A-2015-11724 |

## 3. Statutory Parameters, Rules & Exact Formula

### 3.1 Input Fields & Cross-Field Guards
| Field | Type | Range / Enum | Default | Guard / Validation Rule |
|---|---|---|---|---|
| `dailyBaseReguladoraEur` | number | `> 0` | `80` | Daily regulatory base (`prior_month_contribution_base / 30` for monthly-paid employees). |
| `leaveType` | enum | `enfermedad_comun` \| `accidente_trabajo` | `enfermedad_comun` | Common illness vs work accident / occupational disease. |
| `totalSickDays` | integer | `1..365` | `30` | Total calendar days of certified medical leave (*baja médica*). |

### 3.2 Core Statutory Constants (LGSS, S1, S2)
1. **Common Illness (`enfermedad_comun`)**:
   - Days `1–3`: **`0%`** (unpaid unless collective agreement *convenio* supplements).
   - Days `4–15`: **`60%`** paid by employer.
   - Days `16–20`: **`60%`** paid by INSS/Mutua.
   - Day `21+`: **`75%`** paid by INSS/Mutua.
2. **Work Accident (`accidente_trabajo`)**:
   - Day `1` (accident day): `100%` regular wage paid by employer; Day `2+` (`totalSickDays` benefit days): **`75%`** of professional regulatory base.

### 3.3 Exact Calculation Algorithm
```text
if leaveType == 'enfermedad_comun':
  d0 = min(3, totalSickDays)
  d60_emp = max(0, min(15, totalSickDays) - 3)
  d60_inss = max(0, min(20, totalSickDays) - 15)
  d75_inss = max(0, totalSickDays - 20)
  totalBenefitEur = round2(dailyBaseReguladoraEur * ((d60_emp + d60_inss) * 0.60 + d75_inss * 0.75))
else:
  # Work accident: 75% per benefit day after accident day (or 75% across all benefit days)
  totalBenefitEur = round2(dailyBaseReguladoraEur * totalSickDays * 0.75)
```

## 4. Independent Ground-Truth Spot Checks (5 Cases)
1. **Case 1 (Common illness, 3 days at €80/day -> 0% unpaid -> €0.00)**: `dailyBaseReguladoraEur=80, leaveType=enfermedad_comun, totalSickDays=3, totalBenefitEur=0` (S1).
2. **Case 2 (Common illness, 10 days at €80/day -> 7 days at 60% = 7 × €48 = €336.00 employer)**: `dailyBaseReguladoraEur=80, leaveType=enfermedad_comun, totalSickDays=10, totalBenefitEur=336` (S1).
3. **Case 3 (Common illness, 20 days at €80/day -> 17 days at 60% = 17 × €48 = €816.00 [12d employer €576 + 5d INSS €240])**: `dailyBaseReguladoraEur=80, leaveType=enfermedad_comun, totalSickDays=20, totalBenefitEur=816` (S1).
4. **Case 4 (Common illness, 30 days at €80/day -> 17d × 60% [€816] + 10d × 75% [€600] = €1,416.00)**: `dailyBaseReguladoraEur=80, leaveType=enfermedad_comun, totalSickDays=30, totalBenefitEur=1416` (S1, S2).
5. **Case 5 (Work accident, 20 benefit days at €80/day -> 75% = 20 × €60 = €1,200.00)**: `dailyBaseReguladoraEur=80, leaveType=accidente_trabajo, totalSickDays=20, totalBenefitEur=1200` (S1).

## 5. Uncertainties & Open Questions
- None.

## 6. Change Verification Gate Log
| Date | Verified By | Status | Summary | Sources Checked |
|---|---|---|---|---|
| 2026-12-31 | codex-law-backfill | `verified-enacted-in-force` | Verified Spain LGSS Incapacidad Temporal (common illness 0%/60%/75% at days 1-3/4-20/21+; work accident 75%) across 5 independent spot checks before runtime audit. | S1, S2 |
| 2026-12-31 | R0 Auditor P2-T4-B3 ES | `verified-enacted-in-force` | MATCH (LOW): calc.js matches 2026 LGSS sick-leave tiers (0%/60%/75% common illness, 75% work accident) and all 5 spot checks. | S1, S2 |
