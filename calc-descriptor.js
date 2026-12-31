'use strict';
// Auto-generated calculator-kit descriptor payload for classic script & CommonJS adapters.
(function (root) {
  const descriptor = Object.freeze({
  "schemaVersion": "1.0.0",
  "id": "es-baja-medica",
  "revision": "1.0.0",
  "mode": "production",
  "templates": [
    "A",
    "D"
  ],
  "LAW_META": {
    "region": "ES",
    "jurisdiction": "ES",
    "taxYear": 2026,
    "effectiveFrom": "2026-01-01",
    "effectiveTo": "2026-12-31",
    "reviewDue": "2027-01-15",
    "authority": "Seguridad Social (INSS) / BOE (LGSS)",
    "officialUrl": "https://www.seg-social.es/wps/portal/wss/internet/Trabajadores/PrestacionesPensionesTrabajadores/10952",
    "checkedAt": "2026-12-31",
    "timeZone": "Europe/Madrid",
    "sources": [
      "Seguridad Social (Seg-Social.es) — Incapacidad Temporal: Cuantía (Enfermedad común: 0% días 1–3, 60% días 4–20, 75% desde día 21; Accidente de trabajo: 75% desde el día siguiente)",
      "BOE — Real Decreto Legislativo 8/2015, Ley General de la Seguridad Social (LGSS Arts. 169–173)"
    ],
    "exclusions": [
      "Gross statutory floor before IRPF income tax and employee Social Security withholdings",
      "Collective agreement (convenio colectivo) top-ups above statutory LGSS minimums are not modeled",
      "For work accidents, accident day 100% regular wage paid by employer is separate from benefit days"
    ],
    "assumptions": [
      "Monthly-paid employees (Grupos 1–7) use Base Reguladora divisor 30; daily-paid employees (Grupos 8–11) select prior month days (28, 29, 30, or 31)",
      "Payer-level totals round each payer tier half-up to EUR cents so employerPay + ssPay === totalPay; totalBenefitCents also exposes the unsplit LAW-SPEC §3.3 single-round total"
    ]
  },
  "ruleSets": [
    {
      "id": "es-lgss-it-2026",
      "from": "2026-01-01",
      "toExclusive": "2027-01-01",
      "paramsRef": "es2026"
    }
  ],
  "format": {
    "currency": "EUR",
    "moneyDigits": 2,
    "decimal": ".",
    "group": ",",
    "date": "YYYY-MM-DD",
    "rounding": "HALF_UP"
  },
  "inputs": [
    {
      "id": "contingency",
      "type": "enum",
      "options": [
        "common",
        "work"
      ],
      "default": "common",
      "privacy": "public",
      "required": true
    },
    {
      "id": "monthlyBase",
      "type": "money",
      "min": "30000",
      "max": "1500000",
      "default": "1800",
      "allowGrouping": true,
      "privacy": "private",
      "required": true
    },
    {
      "id": "monthDays",
      "type": "enum",
      "options": [
        "28",
        "29",
        "30",
        "31"
      ],
      "default": "30",
      "privacy": "public",
      "required": true
    },
    {
      "id": "leaveDays",
      "type": "integer",
      "min": "1",
      "max": "365",
      "default": "25",
      "allowGrouping": false,
      "slider": true,
      "privacy": "private",
      "required": true
    },
    {
      "id": "inspectDay",
      "type": "integer",
      "min": "1",
      "max": "365",
      "default": "25",
      "emptyValue": "1",
      "allowGrouping": false,
      "privacy": "private",
      "required": false
    }
  ],
  "params": {
    "es2026": {
      "unpaidCapDays": "3",
      "emp60CapDays": "15",
      "ss60CapDays": "20",
      "minChartDays": "30",
      "rateUnpaidPct": "0",
      "rate60Pct": "60",
      "rate75Pct": "75",
      "rateDen": "100",
      "monthDivMap": {
        "28": {
          "days": "28"
        },
        "29": {
          "days": "29"
        },
        "30": {
          "days": "30"
        },
        "31": {
          "days": "31"
        }
      }
    }
  },
  "nodes": [
    {
      "id": "isWork",
      "op": "logic.eq",
      "args": [
        "$in.contingency",
        {
          "literal": "work"
        }
      ]
    },
    {
      "id": "monthDaysNum",
      "op": "lookup.exact",
      "args": [
        "$p.monthDivMap",
        "$in.monthDays"
      ],
      "field": "days",
      "errorField": "monthDays"
    },
    {
      "id": "checkedBaseCents",
      "op": "round.clamp",
      "args": [
        "$in.monthlyBase"
      ],
      "hardMin": {
        "int": "30000"
      },
      "hardMax": {
        "int": "1500000"
      },
      "errorField": "monthlyBase"
    },
    {
      "id": "checkedLeaveDays",
      "op": "round.clamp",
      "args": [
        "$in.leaveDays"
      ],
      "hardMin": {
        "int": "1"
      },
      "hardMax": {
        "int": "365"
      },
      "errorField": "leaveDays"
    },
    {
      "id": "cTier1Days",
      "op": "math.min",
      "args": [
        "$n.checkedLeaveDays",
        "$p.unpaidCapDays"
      ]
    },
    {
      "id": "cCap15",
      "op": "math.min",
      "args": [
        "$n.checkedLeaveDays",
        "$p.emp60CapDays"
      ]
    },
    {
      "id": "cRaw2",
      "op": "math.sub",
      "args": [
        "$n.cCap15",
        "$p.unpaidCapDays"
      ]
    },
    {
      "id": "cTier2Days",
      "op": "math.max",
      "args": [
        {
          "int": "0"
        },
        "$n.cRaw2"
      ]
    },
    {
      "id": "cCap20",
      "op": "math.min",
      "args": [
        "$n.checkedLeaveDays",
        "$p.ss60CapDays"
      ]
    },
    {
      "id": "cRaw3",
      "op": "math.sub",
      "args": [
        "$n.cCap20",
        "$p.emp60CapDays"
      ]
    },
    {
      "id": "cTier3Days",
      "op": "math.max",
      "args": [
        {
          "int": "0"
        },
        "$n.cRaw3"
      ]
    },
    {
      "id": "cRaw4",
      "op": "math.sub",
      "args": [
        "$n.checkedLeaveDays",
        "$p.ss60CapDays"
      ]
    },
    {
      "id": "cTier4Days",
      "op": "math.max",
      "args": [
        {
          "int": "0"
        },
        "$n.cRaw4"
      ]
    },
    {
      "id": "tier1Days",
      "op": "logic.if",
      "args": [
        "$n.isWork",
        {
          "int": "0"
        },
        "$n.cTier1Days"
      ]
    },
    {
      "id": "tier2Days",
      "op": "logic.if",
      "args": [
        "$n.isWork",
        {
          "int": "0"
        },
        "$n.cTier2Days"
      ]
    },
    {
      "id": "tier3Days",
      "op": "logic.if",
      "args": [
        "$n.isWork",
        {
          "int": "0"
        },
        "$n.cTier3Days"
      ]
    },
    {
      "id": "tier4Days",
      "op": "logic.if",
      "args": [
        "$n.isWork",
        "$n.checkedLeaveDays",
        "$n.cTier4Days"
      ]
    },
    {
      "id": "dailyRateDen",
      "op": "math.mul",
      "args": [
        "$n.monthDaysNum",
        "$p.rateDen"
      ]
    },
    {
      "id": "tier1PayCents",
      "op": "const",
      "value": {
        "int": "0"
      }
    },
    {
      "id": "tier2Factor",
      "op": "math.mul",
      "args": [
        "$n.tier2Days",
        "$p.rate60Pct"
      ]
    },
    {
      "id": "tier2PayCents",
      "op": "math.mulDivRound",
      "args": [
        "$n.checkedBaseCents",
        "$n.tier2Factor",
        "$n.dailyRateDen"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "tier3Factor",
      "op": "math.mul",
      "args": [
        "$n.tier3Days",
        "$p.rate60Pct"
      ]
    },
    {
      "id": "tier3PayCents",
      "op": "math.mulDivRound",
      "args": [
        "$n.checkedBaseCents",
        "$n.tier3Factor",
        "$n.dailyRateDen"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "tier4Factor",
      "op": "math.mul",
      "args": [
        "$n.tier4Days",
        "$p.rate75Pct"
      ]
    },
    {
      "id": "tier4PayCents",
      "op": "math.mulDivRound",
      "args": [
        "$n.checkedBaseCents",
        "$n.tier4Factor",
        "$n.dailyRateDen"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "employerPayCents",
      "op": "math.add",
      "args": [
        "$n.tier2PayCents",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "ssPayCents",
      "op": "math.add",
      "args": [
        "$n.tier3PayCents",
        "$n.tier4PayCents"
      ]
    },
    {
      "id": "totalPayCents",
      "op": "math.add",
      "args": [
        "$n.employerPayCents",
        "$n.ssPayCents"
      ]
    },
    {
      "id": "days60Total",
      "op": "math.add",
      "args": [
        "$n.tier2Days",
        "$n.tier3Days"
      ]
    },
    {
      "id": "weighted60Factor",
      "op": "math.mul",
      "args": [
        "$n.days60Total",
        "$p.rate60Pct"
      ]
    },
    {
      "id": "weightedTotalFactor",
      "op": "math.add",
      "args": [
        "$n.weighted60Factor",
        "$n.tier4Factor"
      ]
    },
    {
      "id": "totalBenefitCents",
      "op": "math.mulDivRound",
      "args": [
        "$n.checkedBaseCents",
        "$n.weightedTotalFactor",
        "$n.dailyRateDen"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "dailyBaseCents",
      "op": "math.divRound",
      "args": [
        "$n.checkedBaseCents",
        "$n.monthDaysNum"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "fullBasePayCents",
      "op": "math.mulDivRound",
      "args": [
        "$n.checkedBaseCents",
        "$n.checkedLeaveDays",
        "$n.monthDaysNum"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "rawPayLossCents",
      "op": "math.sub",
      "args": [
        "$n.fullBasePayCents",
        "$n.totalPayCents"
      ]
    },
    {
      "id": "payLossCents",
      "op": "math.max",
      "args": [
        {
          "int": "0"
        },
        "$n.rawPayLossCents"
      ]
    },
    {
      "id": "hasFullBase",
      "op": "logic.gt",
      "args": [
        "$n.fullBasePayCents",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "safeFullBase",
      "op": "logic.if",
      "args": [
        "$n.hasFullBase",
        "$n.fullBasePayCents",
        {
          "int": "1"
        }
      ]
    },
    {
      "id": "effectiveBpsRaw",
      "op": "math.mulDivRound",
      "args": [
        "$n.totalPayCents",
        {
          "int": "10000"
        },
        "$n.safeFullBase"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "effectiveBps",
      "op": "logic.if",
      "args": [
        "$n.hasFullBase",
        "$n.effectiveBpsRaw",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "avgDailyPayCents",
      "op": "math.divRound",
      "args": [
        "$n.totalPayCents",
        "$n.checkedLeaveDays"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "chartMaxDays",
      "op": "math.max",
      "args": [
        "$p.minChartDays",
        "$n.checkedLeaveDays"
      ]
    },
    {
      "id": "inspDayClamped",
      "op": "math.min",
      "args": [
        "$in.inspectDay",
        "$n.chartMaxDays"
      ]
    },
    {
      "id": "inspIsLe3",
      "op": "logic.lte",
      "args": [
        "$n.inspDayClamped",
        "$p.unpaidCapDays"
      ]
    },
    {
      "id": "inspIsLe15",
      "op": "logic.lte",
      "args": [
        "$n.inspDayClamped",
        "$p.emp60CapDays"
      ]
    },
    {
      "id": "inspIsLe20",
      "op": "logic.lte",
      "args": [
        "$n.inspDayClamped",
        "$p.ss60CapDays"
      ]
    },
    {
      "id": "cInspPctMid",
      "op": "logic.if",
      "args": [
        "$n.inspIsLe20",
        "$p.rate60Pct",
        "$p.rate75Pct"
      ]
    },
    {
      "id": "cInspPct",
      "op": "logic.if",
      "args": [
        "$n.inspIsLe3",
        "$p.rateUnpaidPct",
        "$n.cInspPctMid"
      ]
    },
    {
      "id": "inspPct",
      "op": "logic.if",
      "args": [
        "$n.isWork",
        "$p.rate75Pct",
        "$n.cInspPct"
      ]
    },
    {
      "id": "cInspPayerMid",
      "op": "logic.if",
      "args": [
        "$n.inspIsLe15",
        {
          "literal": "employer"
        },
        {
          "literal": "ss"
        }
      ]
    },
    {
      "id": "cInspPayer",
      "op": "logic.if",
      "args": [
        "$n.inspIsLe3",
        {
          "literal": "unpaid"
        },
        "$n.cInspPayerMid"
      ]
    },
    {
      "id": "inspPayer",
      "op": "logic.if",
      "args": [
        "$n.isWork",
        {
          "literal": "ss"
        },
        "$n.cInspPayer"
      ]
    },
    {
      "id": "cInspTierUpper",
      "op": "logic.if",
      "args": [
        "$n.inspIsLe20",
        {
          "literal": "ss60"
        },
        {
          "literal": "ss75"
        }
      ]
    },
    {
      "id": "cInspTierMid",
      "op": "logic.if",
      "args": [
        "$n.inspIsLe15",
        {
          "literal": "emp60"
        },
        "$n.cInspTierUpper"
      ]
    },
    {
      "id": "cInspTier",
      "op": "logic.if",
      "args": [
        "$n.inspIsLe3",
        {
          "literal": "unpaid"
        },
        "$n.cInspTierMid"
      ]
    },
    {
      "id": "inspTier",
      "op": "logic.if",
      "args": [
        "$n.isWork",
        {
          "literal": "work75"
        },
        "$n.cInspTier"
      ]
    },
    {
      "id": "inspDayPayCents",
      "op": "math.mulDivRound",
      "args": [
        "$n.checkedBaseCents",
        "$n.inspPct",
        "$n.dailyRateDen"
      ],
      "rounding": "HALF_UP"
    }
  ],
  "outputs": [
    {
      "id": "dailyBaseCents",
      "ref": "$n.dailyBaseCents",
      "type": "money"
    },
    {
      "id": "fullBasePayCents",
      "ref": "$n.fullBasePayCents",
      "type": "money"
    },
    {
      "id": "tier1Days",
      "ref": "$n.tier1Days",
      "type": "integer",
      "unit": "days"
    },
    {
      "id": "tier2Days",
      "ref": "$n.tier2Days",
      "type": "integer",
      "unit": "days"
    },
    {
      "id": "tier3Days",
      "ref": "$n.tier3Days",
      "type": "integer",
      "unit": "days"
    },
    {
      "id": "tier4Days",
      "ref": "$n.tier4Days",
      "type": "integer",
      "unit": "days"
    },
    {
      "id": "tier1PayCents",
      "ref": "$n.tier1PayCents",
      "type": "money"
    },
    {
      "id": "tier2PayCents",
      "ref": "$n.tier2PayCents",
      "type": "money"
    },
    {
      "id": "tier3PayCents",
      "ref": "$n.tier3PayCents",
      "type": "money"
    },
    {
      "id": "tier4PayCents",
      "ref": "$n.tier4PayCents",
      "type": "money"
    },
    {
      "id": "employerPayCents",
      "ref": "$n.employerPayCents",
      "type": "money"
    },
    {
      "id": "ssPayCents",
      "ref": "$n.ssPayCents",
      "type": "money"
    },
    {
      "id": "totalPayCents",
      "ref": "$n.totalPayCents",
      "type": "money"
    },
    {
      "id": "totalBenefitCents",
      "ref": "$n.totalBenefitCents",
      "type": "money"
    },
    {
      "id": "payLossCents",
      "ref": "$n.payLossCents",
      "type": "money"
    },
    {
      "id": "effectiveBps",
      "ref": "$n.effectiveBps",
      "type": "integer",
      "unit": "bps"
    },
    {
      "id": "avgDailyPayCents",
      "ref": "$n.avgDailyPayCents",
      "type": "money"
    },
    {
      "id": "inspDayClamped",
      "ref": "$n.inspDayClamped",
      "type": "integer",
      "unit": "day"
    },
    {
      "id": "inspPct",
      "ref": "$n.inspPct",
      "type": "integer",
      "unit": "pct"
    },
    {
      "id": "inspPayer",
      "ref": "$n.inspPayer",
      "type": "text"
    },
    {
      "id": "inspTier",
      "ref": "$n.inspTier",
      "type": "text"
    },
    {
      "id": "inspDayPayCents",
      "ref": "$n.inspDayPayCents",
      "type": "money"
    }
  ],
  "layout": {
    "blocks": [
      {
        "type": "header"
      },
      {
        "type": "kpi",
        "refs": [
          "totalPayCents",
          "payLossCents",
          "dailyBaseCents"
        ]
      },
      {
        "type": "quickInputs"
      },
      {
        "type": "chart"
      },
      {
        "type": "breakdown"
      },
      {
        "type": "actions"
      },
      {
        "type": "sources"
      }
    ],
    "mobileTabs": [
      "result",
      "input",
      "detail"
    ]
  },
  "privacy": {
    "storage": "local",
    "share": "none",
    "shareFields": [],
    "allowSensitiveShare": false
  },
  "oracles": {
    "manifest": "tools/oracles/index.json",
    "required": [
      "LAW-SPEC-CASE-1-COMMON-3D",
      "LAW-SPEC-CASE-2-COMMON-10D",
      "LAW-SPEC-CASE-3-COMMON-20D",
      "LAW-SPEC-CASE-4-COMMON-30D",
      "LAW-SPEC-CASE-5-WORK-20D",
      "ES-HIST-DEFAULT-1800-25D",
      "ES-BOUNDARY-DAY4-COMMON",
      "ES-BOUNDARY-DAY15-COMMON",
      "ES-BOUNDARY-DAY16-COMMON",
      "ES-BOUNDARY-DAY21-COMMON",
      "ES-DIV31-WORK-1860-10D",
      "ES-ROUNDING-REPEATING-1500-28D-20D",
      "ES-LEAP-DIV29-WORK-MAX-365D"
    ]
  },
  "acceptance": {
    "capabilities": [
      "amount",
      "boundary",
      "field",
      "slider"
    ],
    "deferredUiCapabilities": {
      "slider": "Validated interactively in headless Chromium smoke & ES-BAJA-MEDICA-P1-001 step-anchor alignment test (syncAmountRange at leaveDays=365)"
    },
    "print": false,
    "offline": true
  }
});
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = descriptor;
  } else {
    root.CalculatorDescriptor = descriptor;
  }
})(typeof globalThis !== 'undefined' ? globalThis : (typeof self !== 'undefined' ? self : this));
