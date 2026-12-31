'use strict';
// Auto-generated calculator-kit descriptor payload for classic script & CommonJS adapters.
(function (root) {
  const descriptor = Object.freeze({
  "schemaVersion": "1.0.0",
  "id": "mx-resico-tax",
  "revision": "2.0.0",
  "mode": "production",
  "templates": [
    "A",
    "C",
    "E"
  ],
  "crossPeriodPolicy": "eventDate",
  "LAW_META": {
    "region": "MX",
    "jurisdiction": "MX-Federal",
    "taxYear": "2025-2026",
    "effectiveFrom": "2026-01-01",
    "effectiveTo": "2026-12-31",
    "reviewDue": "2027-01-01",
    "authority": "SAT México · LISR Arts. 113-E, 113-F, 106, 152 y Anexo 8 RMF 2025/2026",
    "officialUrl": "https://www.sat.gob.mx/",
    "checkedAt": "2027-01-01",
    "timeZone": "America/Mexico_City",
    "sources": [
      "Ley del Impuesto sobre la Renta (LISR) Arts. 113-E, 113-F y 113-J — RESICO Personas Físicas (1.00%–2.50%, tope MXN $3,500,000/año, retención PM 1.25%)",
      "Anexo 8 de la Resolución Miscelánea Fiscal (RMF) 2025 y 2026 — Tarifas mensuales y anuales ISR personas físicas (LISR Arts. 96, 106 y 152)"
    ],
    "exclusions": [
      "Federal ISR comparison only; excludes 16%/8% IVA, IMSS social security, and local taxes."
    ],
    "assumptions": [
      "Effectively collected revenue excluding IVA in integer centavos (HALF_UP rounding).",
      "Monthly proportional RESICO cap uses floor(3,500,000 / 12) = MXN 291,666.66 so annualized revenue remains <= MXN 3,500,000."
    ]
  },
  "ruleSets": [
    {
      "id": "mx-resico-2025",
      "from": "2025-01-01",
      "toExclusive": "2026-01-01",
      "paramsRef": "mx2025"
    },
    {
      "id": "mx-resico-2026",
      "from": "2026-01-01",
      "toExclusive": "2027-01-01",
      "paramsRef": "mx2026"
    }
  ],
  "format": {
    "currency": "MXN",
    "moneyDigits": 2,
    "decimal": ".",
    "group": ",",
    "date": "YYYY-MM-DD",
    "rounding": "HALF_UP"
  },
  "inputs": [
    {
      "id": "period",
      "type": "enum",
      "options": [
        "monthly",
        "annual"
      ],
      "default": "monthly",
      "privacy": "public",
      "required": true
    },
    {
      "id": "grossMxn",
      "type": "money",
      "min": "0",
      "max": "10000000000",
      "default": "60000",
      "allowGrouping": true,
      "privacy": "private",
      "required": true
    },
    {
      "id": "expenseMxn",
      "type": "money",
      "min": "0",
      "max": "10000000000",
      "default": "12000",
      "allowGrouping": true,
      "privacy": "private",
      "required": true
    },
    {
      "id": "b2bSharePct",
      "type": "integer",
      "min": "0",
      "max": "100",
      "default": "0",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "pfaeProfWithhold",
      "type": "boolean",
      "default": false,
      "privacy": "private",
      "required": true
    }
  ],
  "presets": [
    {
      "id": "freelance-60k-monthly",
      "kind": "synthetic",
      "values": {
        "period": "monthly",
        "grossMxn": "60000",
        "expenseMxn": "12000",
        "b2bSharePct": "0",
        "pfaeProfWithhold": false
      }
    },
    {
      "id": "b2b-100k-pm-monthly",
      "kind": "synthetic",
      "values": {
        "period": "monthly",
        "grossMxn": "100000",
        "expenseMxn": "0",
        "b2bSharePct": "100",
        "pfaeProfWithhold": false
      }
    },
    {
      "id": "resico-cap-3-5m-annual",
      "kind": "synthetic",
      "values": {
        "period": "annual",
        "grossMxn": "3500000",
        "expenseMxn": "700000",
        "b2bSharePct": "0",
        "pfaeProfWithhold": false
      }
    }
  ],
  "params": {
    "mx2025": {
      "maxAmountMinor": "10000000000",
      "zero": "0",
      "one": "1",
      "twelve": "12",
      "hundred": "100",
      "bpsDen": "10000",
      "halfUpFloorOffset": "4999",
      "resicoMonthlyCap": "29166666",
      "resicoAnnualCap": "350000000",
      "resicoB2bWithholdBp": "125",
      "pfaeProfWithholdBp": "1000",
      "resicoMonthlyTiers": [
        {
          "upTo": "2500000",
          "rateNum": "100"
        },
        {
          "upTo": "5000000",
          "rateNum": "110"
        },
        {
          "upTo": "8333333",
          "rateNum": "150"
        },
        {
          "upTo": "20833333",
          "rateNum": "200"
        },
        {
          "upTo": "29166666",
          "rateNum": "250"
        },
        {
          "upTo": null,
          "rateNum": "250"
        }
      ],
      "resicoAnnualTiers": [
        {
          "upTo": "30000000",
          "rateNum": "100"
        },
        {
          "upTo": "60000000",
          "rateNum": "110"
        },
        {
          "upTo": "100000000",
          "rateNum": "150"
        },
        {
          "upTo": "250000000",
          "rateNum": "200"
        },
        {
          "upTo": "350000000",
          "rateNum": "250"
        },
        {
          "upTo": null,
          "rateNum": "250"
        }
      ],
      "resicoMonthlyIndexRanges": [
        {
          "min": "0",
          "max": "2500000",
          "minInclusive": true,
          "maxInclusive": true,
          "bracketIndex": "0"
        },
        {
          "min": "2500001",
          "max": "5000000",
          "minInclusive": true,
          "maxInclusive": true,
          "bracketIndex": "1"
        },
        {
          "min": "5000001",
          "max": "8333333",
          "minInclusive": true,
          "maxInclusive": true,
          "bracketIndex": "2"
        },
        {
          "min": "8333334",
          "max": "20833333",
          "minInclusive": true,
          "maxInclusive": true,
          "bracketIndex": "3"
        },
        {
          "min": "20833334",
          "max": null,
          "minInclusive": true,
          "maxInclusive": true,
          "bracketIndex": "4"
        }
      ],
      "resicoAnnualIndexRanges": [
        {
          "min": "0",
          "max": "30000000",
          "minInclusive": true,
          "maxInclusive": true,
          "bracketIndex": "0"
        },
        {
          "min": "30000001",
          "max": "60000000",
          "minInclusive": true,
          "maxInclusive": true,
          "bracketIndex": "1"
        },
        {
          "min": "60000001",
          "max": "100000000",
          "minInclusive": true,
          "maxInclusive": true,
          "bracketIndex": "2"
        },
        {
          "min": "100000001",
          "max": "250000000",
          "minInclusive": true,
          "maxInclusive": true,
          "bracketIndex": "3"
        },
        {
          "min": "250000001",
          "max": null,
          "minInclusive": true,
          "maxInclusive": true,
          "bracketIndex": "4"
        }
      ],
      "pfaeMonthlyRanges": [
        {
          "min": "1",
          "max": "74604",
          "minInclusive": true,
          "maxInclusive": true,
          "limInf": "1",
          "fixedMinor": "0",
          "rateBp": "192",
          "bracketIndex": "0"
        },
        {
          "min": "74605",
          "max": "633205",
          "minInclusive": true,
          "maxInclusive": true,
          "limInf": "74605",
          "fixedMinor": "1432",
          "rateBp": "640",
          "bracketIndex": "1"
        },
        {
          "min": "633206",
          "max": "1112801",
          "minInclusive": true,
          "maxInclusive": true,
          "limInf": "633206",
          "fixedMinor": "37183",
          "rateBp": "1088",
          "bracketIndex": "2"
        },
        {
          "min": "1112802",
          "max": "1293582",
          "minInclusive": true,
          "maxInclusive": true,
          "limInf": "1112802",
          "fixedMinor": "89363",
          "rateBp": "1600",
          "bracketIndex": "3"
        },
        {
          "min": "1293583",
          "max": "1548771",
          "minInclusive": true,
          "maxInclusive": true,
          "limInf": "1293583",
          "fixedMinor": "118288",
          "rateBp": "1792",
          "bracketIndex": "4"
        },
        {
          "min": "1548772",
          "max": "3123649",
          "minInclusive": true,
          "maxInclusive": true,
          "limInf": "1548772",
          "fixedMinor": "164018",
          "rateBp": "2136",
          "bracketIndex": "5"
        },
        {
          "min": "3123650",
          "max": "4923300",
          "minInclusive": true,
          "maxInclusive": true,
          "limInf": "3123650",
          "fixedMinor": "500412",
          "rateBp": "2352",
          "bracketIndex": "6"
        },
        {
          "min": "4923301",
          "max": "9399390",
          "minInclusive": true,
          "maxInclusive": true,
          "limInf": "4923301",
          "fixedMinor": "923689",
          "rateBp": "3000",
          "bracketIndex": "7"
        },
        {
          "min": "9399391",
          "max": "12532520",
          "minInclusive": true,
          "maxInclusive": true,
          "limInf": "9399391",
          "fixedMinor": "2266517",
          "rateBp": "3200",
          "bracketIndex": "8"
        },
        {
          "min": "12532521",
          "max": "37597561",
          "minInclusive": true,
          "maxInclusive": true,
          "limInf": "12532521",
          "fixedMinor": "3269118",
          "rateBp": "3400",
          "bracketIndex": "9"
        },
        {
          "min": "37597562",
          "max": null,
          "minInclusive": true,
          "maxInclusive": true,
          "limInf": "37597562",
          "fixedMinor": "11791232",
          "rateBp": "3500",
          "bracketIndex": "10"
        }
      ],
      "pfaeAnnualRanges": [
        {
          "min": "1",
          "max": "895249",
          "minInclusive": true,
          "maxInclusive": true,
          "limInf": "1",
          "fixedMinor": "0",
          "rateBp": "192",
          "bracketIndex": "0"
        },
        {
          "min": "895250",
          "max": "7598455",
          "minInclusive": true,
          "maxInclusive": true,
          "limInf": "895250",
          "fixedMinor": "17188",
          "rateBp": "640",
          "bracketIndex": "1"
        },
        {
          "min": "7598456",
          "max": "13353607",
          "minInclusive": true,
          "maxInclusive": true,
          "limInf": "7598456",
          "fixedMinor": "446194",
          "rateBp": "1088",
          "bracketIndex": "2"
        },
        {
          "min": "13353608",
          "max": "15522980",
          "minInclusive": true,
          "maxInclusive": true,
          "limInf": "13353608",
          "fixedMinor": "1072355",
          "rateBp": "1600",
          "bracketIndex": "3"
        },
        {
          "min": "15522981",
          "max": "18585257",
          "minInclusive": true,
          "maxInclusive": true,
          "limInf": "15522981",
          "fixedMinor": "1419454",
          "rateBp": "1792",
          "bracketIndex": "4"
        },
        {
          "min": "18585258",
          "max": "37483788",
          "minInclusive": true,
          "maxInclusive": true,
          "limInf": "18585258",
          "fixedMinor": "1968213",
          "rateBp": "2136",
          "bracketIndex": "5"
        },
        {
          "min": "37483789",
          "max": "59079599",
          "minInclusive": true,
          "maxInclusive": true,
          "limInf": "37483789",
          "fixedMinor": "6004940",
          "rateBp": "2352",
          "bracketIndex": "6"
        },
        {
          "min": "59079600",
          "max": "112792684",
          "minInclusive": true,
          "maxInclusive": true,
          "limInf": "59079600",
          "fixedMinor": "11084274",
          "rateBp": "3000",
          "bracketIndex": "7"
        },
        {
          "min": "112792685",
          "max": "150390246",
          "minInclusive": true,
          "maxInclusive": true,
          "limInf": "112792685",
          "fixedMinor": "27198199",
          "rateBp": "3200",
          "bracketIndex": "8"
        },
        {
          "min": "150390247",
          "max": "451170737",
          "minInclusive": true,
          "maxInclusive": true,
          "limInf": "150390247",
          "fixedMinor": "39229417",
          "rateBp": "3400",
          "bracketIndex": "9"
        },
        {
          "min": "451170738",
          "max": null,
          "minInclusive": true,
          "maxInclusive": true,
          "limInf": "451170738",
          "fixedMinor": "141494785",
          "rateBp": "3500",
          "bracketIndex": "10"
        }
      ],
      "pfaeMonthlyByIsr": [
        {
          "min": "0",
          "max": "1431",
          "minInclusive": true,
          "maxInclusive": true,
          "limInf": "1",
          "limSup": "74604",
          "fixedMinor": "0",
          "rateBp": "192"
        },
        {
          "min": "1432",
          "max": "37182",
          "minInclusive": true,
          "maxInclusive": true,
          "limInf": "74605",
          "limSup": "633205",
          "fixedMinor": "1432",
          "rateBp": "640"
        },
        {
          "min": "37183",
          "max": "89362",
          "minInclusive": true,
          "maxInclusive": true,
          "limInf": "633206",
          "limSup": "1112801",
          "fixedMinor": "37183",
          "rateBp": "1088"
        },
        {
          "min": "89363",
          "max": "118287",
          "minInclusive": true,
          "maxInclusive": true,
          "limInf": "1112802",
          "limSup": "1293582",
          "fixedMinor": "89363",
          "rateBp": "1600"
        },
        {
          "min": "118288",
          "max": "164017",
          "minInclusive": true,
          "maxInclusive": true,
          "limInf": "1293583",
          "limSup": "1548771",
          "fixedMinor": "118288",
          "rateBp": "1792"
        },
        {
          "min": "164018",
          "max": "500411",
          "minInclusive": true,
          "maxInclusive": true,
          "limInf": "1548772",
          "limSup": "3123649",
          "fixedMinor": "164018",
          "rateBp": "2136"
        },
        {
          "min": "500412",
          "max": "923688",
          "minInclusive": true,
          "maxInclusive": true,
          "limInf": "3123650",
          "limSup": "4923300",
          "fixedMinor": "500412",
          "rateBp": "2352"
        },
        {
          "min": "923689",
          "max": "2266516",
          "minInclusive": true,
          "maxInclusive": true,
          "limInf": "4923301",
          "limSup": "9399390",
          "fixedMinor": "923689",
          "rateBp": "3000"
        },
        {
          "min": "2266517",
          "max": "3269117",
          "minInclusive": true,
          "maxInclusive": true,
          "limInf": "9399391",
          "limSup": "12532520",
          "fixedMinor": "2266517",
          "rateBp": "3200"
        },
        {
          "min": "3269118",
          "max": "11791231",
          "minInclusive": true,
          "maxInclusive": true,
          "limInf": "12532521",
          "limSup": "37597561",
          "fixedMinor": "3269118",
          "rateBp": "3400"
        },
        {
          "min": "11791232",
          "max": null,
          "minInclusive": true,
          "maxInclusive": true,
          "limInf": "37597562",
          "limSup": "10000000000",
          "fixedMinor": "11791232",
          "rateBp": "3500"
        }
      ],
      "pfaeAnnualByIsr": [
        {
          "min": "0",
          "max": "17187",
          "minInclusive": true,
          "maxInclusive": true,
          "limInf": "1",
          "limSup": "895249",
          "fixedMinor": "0",
          "rateBp": "192"
        },
        {
          "min": "17188",
          "max": "446193",
          "minInclusive": true,
          "maxInclusive": true,
          "limInf": "895250",
          "limSup": "7598455",
          "fixedMinor": "17188",
          "rateBp": "640"
        },
        {
          "min": "446194",
          "max": "1072354",
          "minInclusive": true,
          "maxInclusive": true,
          "limInf": "7598456",
          "limSup": "13353607",
          "fixedMinor": "446194",
          "rateBp": "1088"
        },
        {
          "min": "1072355",
          "max": "1419453",
          "minInclusive": true,
          "maxInclusive": true,
          "limInf": "13353608",
          "limSup": "15522980",
          "fixedMinor": "1072355",
          "rateBp": "1600"
        },
        {
          "min": "1419454",
          "max": "1968212",
          "minInclusive": true,
          "maxInclusive": true,
          "limInf": "15522981",
          "limSup": "18585257",
          "fixedMinor": "1419454",
          "rateBp": "1792"
        },
        {
          "min": "1968213",
          "max": "6004939",
          "minInclusive": true,
          "maxInclusive": true,
          "limInf": "18585258",
          "limSup": "37483788",
          "fixedMinor": "1968213",
          "rateBp": "2136"
        },
        {
          "min": "6004940",
          "max": "11084273",
          "minInclusive": true,
          "maxInclusive": true,
          "limInf": "37483789",
          "limSup": "59079599",
          "fixedMinor": "6004940",
          "rateBp": "2352"
        },
        {
          "min": "11084274",
          "max": "27198198",
          "minInclusive": true,
          "maxInclusive": true,
          "limInf": "59079600",
          "limSup": "112792684",
          "fixedMinor": "11084274",
          "rateBp": "3000"
        },
        {
          "min": "27198199",
          "max": "39229416",
          "minInclusive": true,
          "maxInclusive": true,
          "limInf": "112792685",
          "limSup": "150390246",
          "fixedMinor": "27198199",
          "rateBp": "3200"
        },
        {
          "min": "39229417",
          "max": "141494784",
          "minInclusive": true,
          "maxInclusive": true,
          "limInf": "150390247",
          "limSup": "451170737",
          "fixedMinor": "39229417",
          "rateBp": "3400"
        },
        {
          "min": "141494785",
          "max": null,
          "minInclusive": true,
          "maxInclusive": true,
          "limInf": "451170738",
          "limSup": "10000000000",
          "fixedMinor": "141494785",
          "rateBp": "3500"
        }
      ]
    },
    "mx2026": {
      "maxAmountMinor": "10000000000",
      "zero": "0",
      "one": "1",
      "twelve": "12",
      "hundred": "100",
      "bpsDen": "10000",
      "halfUpFloorOffset": "4999",
      "resicoMonthlyCap": "29166666",
      "resicoAnnualCap": "350000000",
      "resicoB2bWithholdBp": "125",
      "pfaeProfWithholdBp": "1000",
      "resicoMonthlyTiers": [
        {
          "upTo": "2500000",
          "rateNum": "100"
        },
        {
          "upTo": "5000000",
          "rateNum": "110"
        },
        {
          "upTo": "8333333",
          "rateNum": "150"
        },
        {
          "upTo": "20833333",
          "rateNum": "200"
        },
        {
          "upTo": "29166666",
          "rateNum": "250"
        },
        {
          "upTo": null,
          "rateNum": "250"
        }
      ],
      "resicoAnnualTiers": [
        {
          "upTo": "30000000",
          "rateNum": "100"
        },
        {
          "upTo": "60000000",
          "rateNum": "110"
        },
        {
          "upTo": "100000000",
          "rateNum": "150"
        },
        {
          "upTo": "250000000",
          "rateNum": "200"
        },
        {
          "upTo": "350000000",
          "rateNum": "250"
        },
        {
          "upTo": null,
          "rateNum": "250"
        }
      ],
      "resicoMonthlyIndexRanges": [
        {
          "min": "0",
          "max": "2500000",
          "minInclusive": true,
          "maxInclusive": true,
          "bracketIndex": "0"
        },
        {
          "min": "2500001",
          "max": "5000000",
          "minInclusive": true,
          "maxInclusive": true,
          "bracketIndex": "1"
        },
        {
          "min": "5000001",
          "max": "8333333",
          "minInclusive": true,
          "maxInclusive": true,
          "bracketIndex": "2"
        },
        {
          "min": "8333334",
          "max": "20833333",
          "minInclusive": true,
          "maxInclusive": true,
          "bracketIndex": "3"
        },
        {
          "min": "20833334",
          "max": null,
          "minInclusive": true,
          "maxInclusive": true,
          "bracketIndex": "4"
        }
      ],
      "resicoAnnualIndexRanges": [
        {
          "min": "0",
          "max": "30000000",
          "minInclusive": true,
          "maxInclusive": true,
          "bracketIndex": "0"
        },
        {
          "min": "30000001",
          "max": "60000000",
          "minInclusive": true,
          "maxInclusive": true,
          "bracketIndex": "1"
        },
        {
          "min": "60000001",
          "max": "100000000",
          "minInclusive": true,
          "maxInclusive": true,
          "bracketIndex": "2"
        },
        {
          "min": "100000001",
          "max": "250000000",
          "minInclusive": true,
          "maxInclusive": true,
          "bracketIndex": "3"
        },
        {
          "min": "250000001",
          "max": null,
          "minInclusive": true,
          "maxInclusive": true,
          "bracketIndex": "4"
        }
      ],
      "pfaeMonthlyRanges": [
        {
          "min": "1",
          "max": "84459",
          "minInclusive": true,
          "maxInclusive": true,
          "limInf": "1",
          "fixedMinor": "0",
          "rateBp": "192",
          "bracketIndex": "0"
        },
        {
          "min": "84460",
          "max": "716851",
          "minInclusive": true,
          "maxInclusive": true,
          "limInf": "84460",
          "fixedMinor": "1622",
          "rateBp": "640",
          "bracketIndex": "1"
        },
        {
          "min": "716852",
          "max": "1259802",
          "minInclusive": true,
          "maxInclusive": true,
          "limInf": "716852",
          "fixedMinor": "42095",
          "rateBp": "1088",
          "bracketIndex": "2"
        },
        {
          "min": "1259803",
          "max": "1464464",
          "minInclusive": true,
          "maxInclusive": true,
          "limInf": "1259803",
          "fixedMinor": "101168",
          "rateBp": "1600",
          "bracketIndex": "3"
        },
        {
          "min": "1464465",
          "max": "1753364",
          "minInclusive": true,
          "maxInclusive": true,
          "limInf": "1464465",
          "fixedMinor": "133914",
          "rateBp": "1792",
          "bracketIndex": "4"
        },
        {
          "min": "1753365",
          "max": "3536283",
          "minInclusive": true,
          "maxInclusive": true,
          "limInf": "1753365",
          "fixedMinor": "185684",
          "rateBp": "2136",
          "bracketIndex": "5"
        },
        {
          "min": "3536284",
          "max": "5573668",
          "minInclusive": true,
          "maxInclusive": true,
          "limInf": "3536284",
          "fixedMinor": "566516",
          "rateBp": "2352",
          "bracketIndex": "6"
        },
        {
          "min": "5573669",
          "max": "10641050",
          "minInclusive": true,
          "maxInclusive": true,
          "limInf": "5573669",
          "fixedMinor": "1045709",
          "rateBp": "3000",
          "bracketIndex": "7"
        },
        {
          "min": "10641051",
          "max": "14188066",
          "minInclusive": true,
          "maxInclusive": true,
          "limInf": "10641051",
          "fixedMinor": "2565923",
          "rateBp": "3200",
          "bracketIndex": "8"
        },
        {
          "min": "14188067",
          "max": "42564199",
          "minInclusive": true,
          "maxInclusive": true,
          "limInf": "14188067",
          "fixedMinor": "3700969",
          "rateBp": "3400",
          "bracketIndex": "9"
        },
        {
          "min": "42564200",
          "max": null,
          "minInclusive": true,
          "maxInclusive": true,
          "limInf": "42564200",
          "fixedMinor": "13348854",
          "rateBp": "3500",
          "bracketIndex": "10"
        }
      ],
      "pfaeAnnualRanges": [
        {
          "min": "1",
          "max": "1013511",
          "minInclusive": true,
          "maxInclusive": true,
          "limInf": "1",
          "fixedMinor": "0",
          "rateBp": "192",
          "bracketIndex": "0"
        },
        {
          "min": "1013512",
          "max": "8602211",
          "minInclusive": true,
          "maxInclusive": true,
          "limInf": "1013512",
          "fixedMinor": "19459",
          "rateBp": "640",
          "bracketIndex": "1"
        },
        {
          "min": "8602212",
          "max": "15117619",
          "minInclusive": true,
          "maxInclusive": true,
          "limInf": "8602212",
          "fixedMinor": "505137",
          "rateBp": "1088",
          "bracketIndex": "2"
        },
        {
          "min": "15117620",
          "max": "17573566",
          "minInclusive": true,
          "maxInclusive": true,
          "limInf": "15117620",
          "fixedMinor": "1214013",
          "rateBp": "1600",
          "bracketIndex": "3"
        },
        {
          "min": "17573567",
          "max": "21040369",
          "minInclusive": true,
          "maxInclusive": true,
          "limInf": "17573567",
          "fixedMinor": "1606964",
          "rateBp": "1792",
          "bracketIndex": "4"
        },
        {
          "min": "21040370",
          "max": "42435397",
          "minInclusive": true,
          "maxInclusive": true,
          "limInf": "21040370",
          "fixedMinor": "2228214",
          "rateBp": "2136",
          "bracketIndex": "5"
        },
        {
          "min": "42435398",
          "max": "66884014",
          "minInclusive": true,
          "maxInclusive": true,
          "limInf": "42435398",
          "fixedMinor": "6798192",
          "rateBp": "2352",
          "bracketIndex": "6"
        },
        {
          "min": "66884015",
          "max": "127692598",
          "minInclusive": true,
          "maxInclusive": true,
          "limInf": "66884015",
          "fixedMinor": "12548507",
          "rateBp": "3000",
          "bracketIndex": "7"
        },
        {
          "min": "127692599",
          "max": "170256797",
          "minInclusive": true,
          "maxInclusive": true,
          "limInf": "127692599",
          "fixedMinor": "30791081",
          "rateBp": "3200",
          "bracketIndex": "8"
        },
        {
          "min": "170256798",
          "max": "510770392",
          "minInclusive": true,
          "maxInclusive": true,
          "limInf": "170256798",
          "fixedMinor": "44411623",
          "rateBp": "3400",
          "bracketIndex": "9"
        },
        {
          "min": "510770393",
          "max": null,
          "minInclusive": true,
          "maxInclusive": true,
          "limInf": "510770393",
          "fixedMinor": "160186246",
          "rateBp": "3500",
          "bracketIndex": "10"
        }
      ],
      "pfaeMonthlyByIsr": [
        {
          "min": "0",
          "max": "1621",
          "minInclusive": true,
          "maxInclusive": true,
          "limInf": "1",
          "limSup": "84459",
          "fixedMinor": "0",
          "rateBp": "192"
        },
        {
          "min": "1622",
          "max": "42094",
          "minInclusive": true,
          "maxInclusive": true,
          "limInf": "84460",
          "limSup": "716851",
          "fixedMinor": "1622",
          "rateBp": "640"
        },
        {
          "min": "42095",
          "max": "101167",
          "minInclusive": true,
          "maxInclusive": true,
          "limInf": "716852",
          "limSup": "1259802",
          "fixedMinor": "42095",
          "rateBp": "1088"
        },
        {
          "min": "101168",
          "max": "133913",
          "minInclusive": true,
          "maxInclusive": true,
          "limInf": "1259803",
          "limSup": "1464464",
          "fixedMinor": "101168",
          "rateBp": "1600"
        },
        {
          "min": "133914",
          "max": "185683",
          "minInclusive": true,
          "maxInclusive": true,
          "limInf": "1464465",
          "limSup": "1753364",
          "fixedMinor": "133914",
          "rateBp": "1792"
        },
        {
          "min": "185684",
          "max": "566515",
          "minInclusive": true,
          "maxInclusive": true,
          "limInf": "1753365",
          "limSup": "3536283",
          "fixedMinor": "185684",
          "rateBp": "2136"
        },
        {
          "min": "566516",
          "max": "1045708",
          "minInclusive": true,
          "maxInclusive": true,
          "limInf": "3536284",
          "limSup": "5573668",
          "fixedMinor": "566516",
          "rateBp": "2352"
        },
        {
          "min": "1045709",
          "max": "2565922",
          "minInclusive": true,
          "maxInclusive": true,
          "limInf": "5573669",
          "limSup": "10641050",
          "fixedMinor": "1045709",
          "rateBp": "3000"
        },
        {
          "min": "2565923",
          "max": "3700968",
          "minInclusive": true,
          "maxInclusive": true,
          "limInf": "10641051",
          "limSup": "14188066",
          "fixedMinor": "2565923",
          "rateBp": "3200"
        },
        {
          "min": "3700969",
          "max": "13348853",
          "minInclusive": true,
          "maxInclusive": true,
          "limInf": "14188067",
          "limSup": "42564199",
          "fixedMinor": "3700969",
          "rateBp": "3400"
        },
        {
          "min": "13348854",
          "max": null,
          "minInclusive": true,
          "maxInclusive": true,
          "limInf": "42564200",
          "limSup": "10000000000",
          "fixedMinor": "13348854",
          "rateBp": "3500"
        }
      ],
      "pfaeAnnualByIsr": [
        {
          "min": "0",
          "max": "19458",
          "minInclusive": true,
          "maxInclusive": true,
          "limInf": "1",
          "limSup": "1013511",
          "fixedMinor": "0",
          "rateBp": "192"
        },
        {
          "min": "19459",
          "max": "505136",
          "minInclusive": true,
          "maxInclusive": true,
          "limInf": "1013512",
          "limSup": "8602211",
          "fixedMinor": "19459",
          "rateBp": "640"
        },
        {
          "min": "505137",
          "max": "1214012",
          "minInclusive": true,
          "maxInclusive": true,
          "limInf": "8602212",
          "limSup": "15117619",
          "fixedMinor": "505137",
          "rateBp": "1088"
        },
        {
          "min": "1214013",
          "max": "1606963",
          "minInclusive": true,
          "maxInclusive": true,
          "limInf": "15117620",
          "limSup": "17573566",
          "fixedMinor": "1214013",
          "rateBp": "1600"
        },
        {
          "min": "1606964",
          "max": "2228213",
          "minInclusive": true,
          "maxInclusive": true,
          "limInf": "17573567",
          "limSup": "21040369",
          "fixedMinor": "1606964",
          "rateBp": "1792"
        },
        {
          "min": "2228214",
          "max": "6798191",
          "minInclusive": true,
          "maxInclusive": true,
          "limInf": "21040370",
          "limSup": "42435397",
          "fixedMinor": "2228214",
          "rateBp": "2136"
        },
        {
          "min": "6798192",
          "max": "12548506",
          "minInclusive": true,
          "maxInclusive": true,
          "limInf": "42435398",
          "limSup": "66884014",
          "fixedMinor": "6798192",
          "rateBp": "2352"
        },
        {
          "min": "12548507",
          "max": "30791080",
          "minInclusive": true,
          "maxInclusive": true,
          "limInf": "66884015",
          "limSup": "127692598",
          "fixedMinor": "12548507",
          "rateBp": "3000"
        },
        {
          "min": "30791081",
          "max": "44411622",
          "minInclusive": true,
          "maxInclusive": true,
          "limInf": "127692599",
          "limSup": "170256797",
          "fixedMinor": "30791081",
          "rateBp": "3200"
        },
        {
          "min": "44411623",
          "max": "160186245",
          "minInclusive": true,
          "maxInclusive": true,
          "limInf": "170256798",
          "limSup": "510770392",
          "fixedMinor": "44411623",
          "rateBp": "3400"
        },
        {
          "min": "160186246",
          "max": null,
          "minInclusive": true,
          "maxInclusive": true,
          "limInf": "510770393",
          "limSup": "10000000000",
          "fixedMinor": "160186246",
          "rateBp": "3500"
        }
      ]
    }
  },
  "nodes": [
    {
      "id": "gross",
      "op": "round.clamp",
      "args": [
        "$in.grossMxn"
      ],
      "hardMin": {
        "minor": "0"
      },
      "hardMax": "$p.maxAmountMinor",
      "errorField": "grossMxn"
    },
    {
      "id": "expense",
      "op": "round.clamp",
      "args": [
        "$in.expenseMxn"
      ],
      "hardMin": {
        "minor": "0"
      },
      "hardMax": "$p.maxAmountMinor",
      "errorField": "expenseMxn"
    },
    {
      "id": "b2bShare",
      "op": "round.clamp",
      "args": [
        "$in.b2bSharePct"
      ],
      "hardMin": {
        "int": "0"
      },
      "hardMax": {
        "int": "100"
      },
      "errorField": "b2bSharePct"
    },
    {
      "id": "isAnnual",
      "op": "logic.eq",
      "args": [
        "$in.period",
        {
          "literal": "annual"
        }
      ]
    },
    {
      "id": "grossTimes12",
      "op": "math.mul",
      "args": [
        "$n.gross",
        "$p.twelve"
      ]
    },
    {
      "id": "resicoAnnualized",
      "op": "logic.if",
      "args": [
        "$n.isAnnual",
        "$n.gross",
        "$n.grossTimes12"
      ]
    },
    {
      "id": "resicoCap",
      "op": "logic.if",
      "args": [
        "$n.isAnnual",
        "$p.resicoAnnualCap",
        "$p.resicoMonthlyCap"
      ]
    },
    {
      "id": "resicoEligible",
      "op": "logic.lte",
      "args": [
        "$n.gross",
        "$n.resicoCap"
      ]
    },
    {
      "id": "resicoMonthlyCalc",
      "op": "tier.whole",
      "args": [
        "$n.gross",
        "$p.resicoMonthlyTiers"
      ],
      "rateDenominator": 10000,
      "rounding": "HALF_UP"
    },
    {
      "id": "resicoAnnualCalc",
      "op": "tier.whole",
      "args": [
        "$n.gross",
        "$p.resicoAnnualTiers"
      ],
      "rateDenominator": 10000,
      "rounding": "HALF_UP"
    },
    {
      "id": "resicoIsrRaw",
      "op": "logic.if",
      "args": [
        "$n.isAnnual",
        "$n.resicoAnnualCalc",
        "$n.resicoMonthlyCalc"
      ]
    },
    {
      "id": "resicoRateBp",
      "op": "logic.if",
      "args": [
        "$n.isAnnual",
        "$n.resicoAnnualCalc.marginalRateNum",
        "$n.resicoMonthlyCalc.marginalRateNum"
      ]
    },
    {
      "id": "resicoIdxMonthly",
      "op": "lookup.range",
      "args": [
        "$p.resicoMonthlyIndexRanges",
        "$n.gross"
      ],
      "field": "bracketIndex"
    },
    {
      "id": "resicoIdxAnnual",
      "op": "lookup.range",
      "args": [
        "$p.resicoAnnualIndexRanges",
        "$n.gross"
      ],
      "field": "bracketIndex"
    },
    {
      "id": "resicoBracketIndexRaw",
      "op": "logic.if",
      "args": [
        "$n.isAnnual",
        "$n.resicoIdxAnnual",
        "$n.resicoIdxMonthly"
      ]
    },
    {
      "id": "resicoBracketIndex",
      "op": "math.add",
      "args": [
        "$n.resicoBracketIndexRaw",
        "$p.zero"
      ]
    },
    {
      "id": "b2bGross",
      "op": "math.mulDivRound",
      "args": [
        "$n.gross",
        "$n.b2bShare",
        "$p.hundred"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "resicoWithheld",
      "op": "math.mulDivRound",
      "args": [
        "$n.b2bGross",
        "$p.resicoB2bWithholdBp",
        "$p.bpsDen"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "resicoNetPayable",
      "op": "math.sub",
      "args": [
        "$n.resicoIsrRaw",
        "$n.resicoWithheld"
      ]
    },
    {
      "id": "resicoNetPayableFloor",
      "op": "math.max",
      "args": [
        "$p.zero",
        "$n.resicoNetPayable"
      ]
    },
    {
      "id": "grossMinusExpense",
      "op": "math.sub",
      "args": [
        "$n.gross",
        "$n.expense"
      ]
    },
    {
      "id": "resicoNetCash",
      "op": "math.sub",
      "args": [
        "$n.grossMinusExpense",
        "$n.resicoIsrRaw"
      ]
    },
    {
      "id": "pfaeTaxable",
      "op": "math.max",
      "args": [
        "$p.zero",
        "$n.grossMinusExpense"
      ]
    },
    {
      "id": "pfaeTaxablePos",
      "op": "logic.gt",
      "args": [
        "$n.pfaeTaxable",
        "$p.zero"
      ]
    },
    {
      "id": "pfaeLookupKey",
      "op": "math.max",
      "args": [
        "$p.one",
        "$n.pfaeTaxable"
      ]
    },
    {
      "id": "pfaeLimInfM",
      "op": "lookup.range",
      "args": [
        "$p.pfaeMonthlyRanges",
        "$n.pfaeLookupKey"
      ],
      "field": "limInf"
    },
    {
      "id": "pfaeLimInfA",
      "op": "lookup.range",
      "args": [
        "$p.pfaeAnnualRanges",
        "$n.pfaeLookupKey"
      ],
      "field": "limInf"
    },
    {
      "id": "pfaeLimInf",
      "op": "logic.if",
      "args": [
        "$n.isAnnual",
        "$n.pfaeLimInfA",
        "$n.pfaeLimInfM"
      ]
    },
    {
      "id": "pfaeFixedM",
      "op": "lookup.range",
      "args": [
        "$p.pfaeMonthlyRanges",
        "$n.pfaeLookupKey"
      ],
      "field": "fixedMinor"
    },
    {
      "id": "pfaeFixedA",
      "op": "lookup.range",
      "args": [
        "$p.pfaeAnnualRanges",
        "$n.pfaeLookupKey"
      ],
      "field": "fixedMinor"
    },
    {
      "id": "pfaeFixedRaw",
      "op": "logic.if",
      "args": [
        "$n.isAnnual",
        "$n.pfaeFixedA",
        "$n.pfaeFixedM"
      ]
    },
    {
      "id": "pfaeCuotaFija",
      "op": "logic.if",
      "args": [
        "$n.pfaeTaxablePos",
        "$n.pfaeFixedRaw",
        "$p.zero"
      ]
    },
    {
      "id": "pfaeRateM",
      "op": "lookup.range",
      "args": [
        "$p.pfaeMonthlyRanges",
        "$n.pfaeLookupKey"
      ],
      "field": "rateBp"
    },
    {
      "id": "pfaeRateA",
      "op": "lookup.range",
      "args": [
        "$p.pfaeAnnualRanges",
        "$n.pfaeLookupKey"
      ],
      "field": "rateBp"
    },
    {
      "id": "pfaeRateRaw",
      "op": "logic.if",
      "args": [
        "$n.isAnnual",
        "$n.pfaeRateA",
        "$n.pfaeRateM"
      ]
    },
    {
      "id": "pfaeFirstRate",
      "op": "lookup.range",
      "args": [
        "$p.pfaeMonthlyRanges",
        "$p.one"
      ],
      "field": "rateBp"
    },
    {
      "id": "pfaeMarginalRateBpRaw",
      "op": "logic.if",
      "args": [
        "$n.pfaeTaxablePos",
        "$n.pfaeRateRaw",
        "$n.pfaeFirstRate"
      ]
    },
    {
      "id": "pfaeMarginalRateBp",
      "op": "math.add",
      "args": [
        "$n.pfaeMarginalRateBpRaw",
        "$p.zero"
      ]
    },
    {
      "id": "pfaeIdxM",
      "op": "lookup.range",
      "args": [
        "$p.pfaeMonthlyRanges",
        "$n.pfaeLookupKey"
      ],
      "field": "bracketIndex"
    },
    {
      "id": "pfaeIdxA",
      "op": "lookup.range",
      "args": [
        "$p.pfaeAnnualRanges",
        "$n.pfaeLookupKey"
      ],
      "field": "bracketIndex"
    },
    {
      "id": "pfaeIdxRaw",
      "op": "logic.if",
      "args": [
        "$n.isAnnual",
        "$n.pfaeIdxA",
        "$n.pfaeIdxM"
      ]
    },
    {
      "id": "pfaeBracketIndexRaw",
      "op": "logic.if",
      "args": [
        "$n.pfaeTaxablePos",
        "$n.pfaeIdxRaw",
        "$p.zero"
      ]
    },
    {
      "id": "pfaeBracketIndex",
      "op": "math.add",
      "args": [
        "$n.pfaeBracketIndexRaw",
        "$p.zero"
      ]
    },
    {
      "id": "pfaeExcessDiff",
      "op": "math.sub",
      "args": [
        "$n.pfaeTaxable",
        "$n.pfaeLimInf"
      ]
    },
    {
      "id": "pfaeExcessRaw",
      "op": "math.max",
      "args": [
        "$p.zero",
        "$n.pfaeExcessDiff"
      ]
    },
    {
      "id": "pfaeExcess",
      "op": "logic.if",
      "args": [
        "$n.pfaeTaxablePos",
        "$n.pfaeExcessRaw",
        "$p.zero"
      ]
    },
    {
      "id": "pfaeMarginalTaxRaw",
      "op": "math.mulDivRound",
      "args": [
        "$n.pfaeExcess",
        "$n.pfaeMarginalRateBp",
        "$p.bpsDen"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "pfaeMarginalTax",
      "op": "logic.if",
      "args": [
        "$n.pfaeTaxablePos",
        "$n.pfaeMarginalTaxRaw",
        "$p.zero"
      ]
    },
    {
      "id": "pfaeIsr",
      "op": "math.add",
      "args": [
        "$n.pfaeCuotaFija",
        "$n.pfaeMarginalTax"
      ]
    },
    {
      "id": "pfaeWithheldRaw",
      "op": "math.mulDivRound",
      "args": [
        "$n.b2bGross",
        "$p.pfaeProfWithholdBp",
        "$p.bpsDen"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "pfaeWithheld",
      "op": "logic.if",
      "args": [
        "$in.pfaeProfWithhold",
        "$n.pfaeWithheldRaw",
        "$p.zero"
      ]
    },
    {
      "id": "pfaeNetPayable",
      "op": "math.sub",
      "args": [
        "$n.pfaeIsr",
        "$n.pfaeWithheld"
      ]
    },
    {
      "id": "pfaeNetCash",
      "op": "math.sub",
      "args": [
        "$n.grossMinusExpense",
        "$n.pfaeIsr"
      ]
    },
    {
      "id": "isrCompare",
      "op": "compare.cost",
      "args": [
        "$n.resicoIsrRaw",
        "$n.pfaeIsr"
      ],
      "planIds": [
        "resico",
        "pfae"
      ]
    },
    {
      "id": "isrDiff",
      "op": "math.sub",
      "args": [
        "$n.pfaeIsr",
        "$n.resicoIsrRaw"
      ]
    },
    {
      "id": "diffPositive",
      "op": "logic.gt",
      "args": [
        "$n.isrDiff",
        "$p.zero"
      ]
    },
    {
      "id": "diffNegative",
      "op": "logic.lt",
      "args": [
        "$n.isrDiff",
        "$p.zero"
      ]
    },
    {
      "id": "negDiff",
      "op": "math.sub",
      "args": [
        "$p.zero",
        "$n.isrDiff"
      ]
    },
    {
      "id": "savingsMinor",
      "op": "math.max",
      "args": [
        "$n.isrDiff",
        "$n.negDiff"
      ]
    },
    {
      "id": "tieOrPfae",
      "op": "logic.if",
      "args": [
        "$n.diffNegative",
        {
          "literal": "pfae"
        },
        {
          "literal": "tie"
        }
      ]
    },
    {
      "id": "eligibleWinner",
      "op": "logic.if",
      "args": [
        "$n.diffPositive",
        {
          "literal": "resico"
        },
        "$n.tieOrPfae"
      ]
    },
    {
      "id": "winnerCode",
      "op": "logic.if",
      "args": [
        "$n.resicoEligible",
        "$n.eligibleWinner",
        {
          "literal": "pfae_required"
        }
      ]
    },
    {
      "id": "beLimInfM",
      "op": "lookup.range",
      "args": [
        "$p.pfaeMonthlyByIsr",
        "$n.resicoIsrRaw"
      ],
      "field": "limInf"
    },
    {
      "id": "beLimInfA",
      "op": "lookup.range",
      "args": [
        "$p.pfaeAnnualByIsr",
        "$n.resicoIsrRaw"
      ],
      "field": "limInf"
    },
    {
      "id": "beLimInf",
      "op": "logic.if",
      "args": [
        "$n.isAnnual",
        "$n.beLimInfA",
        "$n.beLimInfM"
      ]
    },
    {
      "id": "beLimSupM",
      "op": "lookup.range",
      "args": [
        "$p.pfaeMonthlyByIsr",
        "$n.resicoIsrRaw"
      ],
      "field": "limSup"
    },
    {
      "id": "beLimSupA",
      "op": "lookup.range",
      "args": [
        "$p.pfaeAnnualByIsr",
        "$n.resicoIsrRaw"
      ],
      "field": "limSup"
    },
    {
      "id": "beLimSup",
      "op": "logic.if",
      "args": [
        "$n.isAnnual",
        "$n.beLimSupA",
        "$n.beLimSupM"
      ]
    },
    {
      "id": "beFixedM",
      "op": "lookup.range",
      "args": [
        "$p.pfaeMonthlyByIsr",
        "$n.resicoIsrRaw"
      ],
      "field": "fixedMinor"
    },
    {
      "id": "beFixedA",
      "op": "lookup.range",
      "args": [
        "$p.pfaeAnnualByIsr",
        "$n.resicoIsrRaw"
      ],
      "field": "fixedMinor"
    },
    {
      "id": "beFixed",
      "op": "logic.if",
      "args": [
        "$n.isAnnual",
        "$n.beFixedA",
        "$n.beFixedM"
      ]
    },
    {
      "id": "beRateM",
      "op": "lookup.range",
      "args": [
        "$p.pfaeMonthlyByIsr",
        "$n.resicoIsrRaw"
      ],
      "field": "rateBp"
    },
    {
      "id": "beRateA",
      "op": "lookup.range",
      "args": [
        "$p.pfaeAnnualByIsr",
        "$n.resicoIsrRaw"
      ],
      "field": "rateBp"
    },
    {
      "id": "beRate",
      "op": "logic.if",
      "args": [
        "$n.isAnnual",
        "$n.beRateA",
        "$n.beRateM"
      ]
    },
    {
      "id": "beRemTax",
      "op": "math.sub",
      "args": [
        "$n.resicoIsrRaw",
        "$n.beFixed"
      ]
    },
    {
      "id": "beNumBase",
      "op": "math.mul",
      "args": [
        "$n.beRemTax",
        "$p.bpsDen"
      ]
    },
    {
      "id": "beNum",
      "op": "math.add",
      "args": [
        "$n.beNumBase",
        "$p.halfUpFloorOffset"
      ]
    },
    {
      "id": "beMaxExcess",
      "op": "math.divRound",
      "args": [
        "$n.beNum",
        "$n.beRate"
      ],
      "rounding": "FLOOR"
    },
    {
      "id": "beTaxableUnclamped",
      "op": "math.add",
      "args": [
        "$n.beLimInf",
        "$n.beMaxExcess"
      ]
    },
    {
      "id": "beMaxTaxable",
      "op": "math.min",
      "args": [
        "$n.beLimSup",
        "$n.beTaxableUnclamped"
      ]
    },
    {
      "id": "beExpenseRaw",
      "op": "math.sub",
      "args": [
        "$n.gross",
        "$n.beMaxTaxable"
      ]
    },
    {
      "id": "beExpenseClamped",
      "op": "math.max",
      "args": [
        "$p.zero",
        "$n.beExpenseRaw"
      ]
    },
    {
      "id": "grossPositive",
      "op": "logic.gt",
      "args": [
        "$n.gross",
        "$p.zero"
      ]
    },
    {
      "id": "breakEvenExpenseMinor",
      "op": "logic.if",
      "args": [
        "$n.grossPositive",
        "$n.beExpenseClamped",
        "$p.zero"
      ]
    }
  ],
  "outputs": [
    {
      "id": "resicoEligible",
      "ref": "$n.resicoEligible",
      "type": "boolean"
    },
    {
      "id": "resicoBracketIndex",
      "ref": "$n.resicoBracketIndex",
      "type": "integer"
    },
    {
      "id": "resicoRateBp",
      "ref": "$n.resicoRateBp",
      "type": "integer",
      "unit": "bp"
    },
    {
      "id": "resicoAnnualizedMinor",
      "ref": "$n.resicoAnnualized",
      "type": "money"
    },
    {
      "id": "resicoIsrMinor",
      "ref": "$n.resicoIsrRaw",
      "type": "money"
    },
    {
      "id": "resicoWithheldMinor",
      "ref": "$n.resicoWithheld",
      "type": "money"
    },
    {
      "id": "resicoNetPayableMinor",
      "ref": "$n.resicoNetPayable",
      "type": "money"
    },
    {
      "id": "resicoNetPayableFloorMinor",
      "ref": "$n.resicoNetPayableFloor",
      "type": "money"
    },
    {
      "id": "resicoNetCashMinor",
      "ref": "$n.resicoNetCash",
      "type": "money"
    },
    {
      "id": "pfaeBracketIndex",
      "ref": "$n.pfaeBracketIndex",
      "type": "integer"
    },
    {
      "id": "pfaeTaxableMinor",
      "ref": "$n.pfaeTaxable",
      "type": "money"
    },
    {
      "id": "pfaeCuotaFijaMinor",
      "ref": "$n.pfaeCuotaFija",
      "type": "money"
    },
    {
      "id": "pfaeExcessMinor",
      "ref": "$n.pfaeExcess",
      "type": "money"
    },
    {
      "id": "pfaeMarginalRateBp",
      "ref": "$n.pfaeMarginalRateBp",
      "type": "integer",
      "unit": "bp"
    },
    {
      "id": "pfaeMarginalTaxMinor",
      "ref": "$n.pfaeMarginalTax",
      "type": "money"
    },
    {
      "id": "pfaeIsrMinor",
      "ref": "$n.pfaeIsr",
      "type": "money"
    },
    {
      "id": "pfaeWithheldMinor",
      "ref": "$n.pfaeWithheld",
      "type": "money"
    },
    {
      "id": "pfaeNetPayableMinor",
      "ref": "$n.pfaeNetPayable",
      "type": "money"
    },
    {
      "id": "pfaeNetCashMinor",
      "ref": "$n.pfaeNetCash",
      "type": "money"
    },
    {
      "id": "isrCompare",
      "ref": "$n.isrCompare",
      "type": "comparison"
    },
    {
      "id": "isrDiffMinor",
      "ref": "$n.isrDiff",
      "type": "money"
    },
    {
      "id": "savingsMinor",
      "ref": "$n.savingsMinor",
      "type": "money"
    },
    {
      "id": "winnerCode",
      "ref": "$n.winnerCode",
      "type": "text"
    },
    {
      "id": "breakEvenExpenseMinor",
      "ref": "$n.breakEvenExpenseMinor",
      "type": "money"
    }
  ],
  "layout": {
    "blocks": [
      {
        "type": "header"
      },
      {
        "type": "quickInputs"
      },
      {
        "type": "kpi",
        "refs": [
          "resicoIsrMinor",
          "pfaeIsrMinor",
          "savingsMinor",
          "breakEvenExpenseMinor"
        ]
      },
      {
        "type": "compare"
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
    "storage": "optIn",
    "share": "none",
    "shareFields": [],
    "allowSensitiveShare": false
  },
  "oracles": {
    "manifest": "tools/oracles/index.json",
    "required": [
      "MX-LAW-SPEC-20K-B2C",
      "MX-LAW-SPEC-40K-B2C",
      "MX-LAW-SPEC-80K-B2C",
      "MX-LAW-SPEC-100K-PM",
      "MX-LAW-SPEC-250K-B2C",
      "MX-RESICO-20K-B2B-CREDIT",
      "MX-RESICO-ANNUAL-CAP-ELIGIBLE",
      "MX-RESICO-ANNUAL-CAP-EXCEEDED",
      "MX-COMPARE-RESICO-60K-2026",
      "MX-COMPARE-PFAE-BEATS-RESICO-60K-90PCT",
      "MX-PFAE-2025-ANNUAL-PROFWITHHOLD",
      "MX-ZERO-GROSS"
    ]
  },
  "acceptance": {
    "capabilities": [
      "amount",
      "boundary",
      "comparison",
      "field"
    ],
    "print": true,
    "offline": true
  }
});
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = descriptor;
  } else {
    root.CalculatorDescriptor = descriptor;
  }
})(typeof globalThis !== 'undefined' ? globalThis : (typeof self !== 'undefined' ? self : this));
