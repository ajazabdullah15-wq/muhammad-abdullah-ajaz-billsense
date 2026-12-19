const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const docxLib = require('C:/Users/IIS/.gemini/antigravity/scratch/Unit3_Professional_Practice_GreenTech/node_modules/docx');

const {
  Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell, ImageRun,
  Header, Footer, PageNumber, AlignmentType, WidthType, BorderStyle, ShadingType,
  HeadingLevel, VerticalAlign, PageBreak, convertInchesToTwip
} = docxLib;

const ROOT = path.join(__dirname, '..');
const DOCS_DIR = path.join(ROOT, 'docs');
const DIAG_DIR = path.join(DOCS_DIR, 'diagrams');
const SHOW_DIR = path.join(DOCS_DIR, 'showcase');

const C = {
  navy: '1D4E89', darkNavy: '0F2C59', teal: '0F766E', amber: 'B45309',
  lightBlue: 'EFF6FF', lightTeal: 'F0FDFA', lightAmber: 'FFFBEB',
  pale: 'F8FAFC', border: 'CBD5E1', slate: '1E293B', muted: '475569', white: 'FFFFFF',
};
const FONT = 'Calibri';

function p(text, opts = {}) {
  const runs = Array.isArray(text)
    ? text.map(t => typeof t === 'string'
      ? new TextRun({ text: t, font: FONT, size: opts.size || 20.5, color: opts.color || C.slate })
      : new TextRun({ font: FONT, size: opts.size || 20.5, color: C.slate, ...t }))
    : [new TextRun({ text, font: FONT, size: opts.size || 20.5, bold: !!opts.bold, italics: !!opts.italics, color: opts.color || C.slate })];
  return new Paragraph({
    children: runs,
    alignment: opts.align || AlignmentType.JUSTIFIED,
    spacing: { before: opts.before ?? 45, after: opts.after ?? 100, line: opts.line || 266 },
    keepNext: !!opts.keepNext,
  });
}

function codeBlock(title, jsonText) {
  return new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    rows: [new TableRow({
      cantSplit: true,
      children: [new TableCell({
        shading: { type: ShadingType.CLEAR, fill: 'F8FAFC' },
        margins: { top: 75, bottom: 75, left: 125, right: 115 },
        borders: {
          left: { style: BorderStyle.SINGLE, size: 20, color: C.navy },
          top: { style: BorderStyle.SINGLE, size: 4, color: C.border },
          right: { style: BorderStyle.SINGLE, size: 4, color: C.border },
          bottom: { style: BorderStyle.SINGLE, size: 4, color: C.border },
        },
        children: [
          new Paragraph({ spacing: { before: 0, after: 30 }, children: [new TextRun({ text: title, font: FONT, size: 18, bold: true, color: C.navy })] }),
          ...jsonText.split('\n').map(line => new Paragraph({
            spacing: { before: 0, after: 14, line: 218 },
            children: [new TextRun({ text: line, font: 'Consolas', size: 16.5, color: '0F172A' })],
          })),
        ],
      })],
    })],
  });
}

function secBanner(num, title, subtitle) {
  return new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    rows: [new TableRow({
      cantSplit: true,
      children: [new TableCell({
        shading: { type: ShadingType.CLEAR, fill: C.navy },
        margins: { top: 130, bottom: 130, left: 180, right: 180 },
        borders: {
          top: { style: BorderStyle.SINGLE, size: 10, color: C.teal },
          bottom: { style: BorderStyle.SINGLE, size: 16, color: 'F59E0B' },
          left: { style: BorderStyle.NONE }, right: { style: BorderStyle.NONE },
        },
        children: [
          new Paragraph({ spacing: { before: 0, after: 25 }, children: [new TextRun({ text: `SECTION ${num}  •  ${subtitle.toUpperCase()}`, font: FONT, size: 17.5, bold: true, color: 'FEF3C7' })] }),
          new Paragraph({ heading: HeadingLevel.HEADING_1, spacing: { before: 0, after: 0 }, children: [new TextRun({ text: title, font: FONT, size: 25, bold: true, color: C.white })] }),
        ],
      })],
    })],
  });
}

function h2(title) {
  return new Paragraph({
    heading: HeadingLevel.HEADING_2,
    keepNext: true,
    spacing: { before: 170, after: 68 },
    border: { bottom: { style: BorderStyle.SINGLE, size: 8, color: C.teal } },
    children: [new TextRun({ text: title, font: FONT, size: 22, bold: true, color: C.navy })],
  });
}

function callout(title, body, tone = 'teal') {
  const map = { teal: { border: C.teal, fill: C.lightTeal }, amber: { border: C.amber, fill: C.lightAmber }, navy: { border: C.navy, fill: C.lightBlue } }[tone];
  return new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    rows: [new TableRow({
      cantSplit: true,
      children: [new TableCell({
        shading: { type: ShadingType.CLEAR, fill: map.fill },
        margins: { top: 95, bottom: 95, left: 150, right: 140 },
        borders: {
          left: { style: BorderStyle.SINGLE, size: 24, color: map.border },
          top: { style: BorderStyle.SINGLE, size: 4, color: C.border },
          right: { style: BorderStyle.SINGLE, size: 4, color: C.border },
          bottom: { style: BorderStyle.SINGLE, size: 4, color: C.border },
        },
        children: [
          new Paragraph({ spacing: { before: 0, after: 35 }, children: [new TextRun({ text: title, font: FONT, size: 19.5, bold: true, color: map.border })] }),
          new Paragraph({ alignment: AlignmentType.JUSTIFIED, spacing: { before: 0, after: 0, line: 250 }, children: [new TextRun({ text: body, font: FONT, size: 19, color: C.slate })] }),
        ],
      })],
    })],
  });
}

function styledTable(headers, rows, widths = null) {
  const bdr = {
    top: { style: BorderStyle.SINGLE, size: 4, color: C.border },
    bottom: { style: BorderStyle.SINGLE, size: 4, color: C.border },
    left: { style: BorderStyle.SINGLE, size: 4, color: C.border },
    right: { style: BorderStyle.SINGLE, size: 4, color: C.border },
  };
  const hRow = new TableRow({
    tableHeader: true, cantSplit: true,
    children: headers.map((h, i) => new TableCell({
      width: widths ? { size: widths[i], type: WidthType.PERCENTAGE } : undefined,
      shading: { type: ShadingType.CLEAR, fill: C.navy },
      verticalAlign: VerticalAlign.CENTER,
      margins: { top: 72, bottom: 72, left: 82, right: 82 },
      borders: bdr,
      children: [new Paragraph({ alignment: AlignmentType.LEFT, spacing: { before: 0, after: 0 }, children: [new TextRun({ text: h, font: FONT, size: 17.5, bold: true, color: C.white })] })],
    })),
  });
  const dRows = rows.map((r, rIdx) => new TableRow({
    cantSplit: true,
    children: r.map((v, cIdx) => new TableCell({
      width: widths ? { size: widths[cIdx], type: WidthType.PERCENTAGE } : undefined,
      shading: { type: ShadingType.CLEAR, fill: rIdx % 2 === 1 ? C.pale : C.white },
      verticalAlign: VerticalAlign.CENTER,
      margins: { top: 58, bottom: 58, left: 82, right: 82 },
      borders: bdr,
      children: [new Paragraph({
        alignment: AlignmentType.LEFT,
        spacing: { before: 0, after: 0, line: 230 },
        children: [new TextRun({ text: String(v), font: FONT, size: 17, bold: cIdx === 0, color: cIdx === 0 ? C.navy : C.slate })],
      })],
    })),
  }));
  return new Table({ width: { size: 100, type: WidthType.PERCENTAGE }, rows: [hRow, ...dRows] });
}

function figure(fullPath, w, h, caption, explanation = null) {
  const data = fs.readFileSync(fullPath);
  const out = [
    new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 95, after: 40 }, keepNext: true, children: [new ImageRun({ data, transformation: { width: w, height: h } })] }),
    new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 0, after: explanation ? 40 : 115 }, keepNext: !!explanation, children: [new TextRun({ text: caption, font: FONT, size: 17.5, italics: true, bold: true, color: C.teal })] }),
  ];
  if (explanation) out.push(p(explanation, { before: 0, after: 115, size: 18.5 }));
  return out;
}

const sp = (pts = 75) => new Paragraph({ spacing: { before: 0, after: pts }, children: [] });
const pb = () => new Paragraph({ children: [new PageBreak()] });

// =========================================================================
// HONEST CODE-ALIGNED TABLES (100% Consistent with Actual Repository Code)
// =========================================================================
const STATUS_HEADERS = ['System Component', 'Current Status (Dec 2026)', 'Actual Evidence in Repository', 'Planned Next Work'];
const STATUS_ROWS = [
  ['Backend Logic & REST API', 'Implemented (In-Memory)', 'src/server.js, src/forecastEngine.js, src/services/intelligenceService.js, src/services/authService.js, src/config/tariffs.js', 'Move routes to Express routers + add validation middleware (Sprint 3)'],
  ['Database Storage', 'In-Memory Map Prototype', 'src/repositories/memoryStore.js (JavaScript Map); target MongoDB schema in erd-updated.png + .env.example', 'Implement MongoDB Atlas + Mongoose adapter mongoStore.js (Sprint 3)'],
  ['Frontend Interface', 'HTML/JS Prototype', 'Single-file 4-tab responsive browser prototype (prototype/index.html) served directly by src/server.js', 'Refactor into modular React + Vite components with Vitest tests (Sprint 3)'],
  ['Meter Photo OCR', 'Prototype (Canvas Only)', 'Local HTML5 Canvas greyscale/binarisation preview + editable confirmation box in prototype/index.html', 'Integrate live Tesseract.js WASM recognition on real meter photos (Sprint 6)'],
  ['Automated Backend Tests', 'Implemented (21/21 Pass)', 'npm test runs all 3 test files; npm run test:coverage measures 92.82% line, 94.12% function, 66.82% branch coverage on src/', 'Increase branch coverage >=80% and add MongoDB/UI tests (Sprint 3)'],
  ['Forecast Evaluation', 'Synthetic Benchmark Only', '27 synthetic test cycles across 6 scenarios (scripts/evaluate_forecasting.js): Linear 5.20% vs Weighted MA 3.37% MAPE', 'Collect and test against real multi-month household utility bills (Sprint 7)'],
  ['Usability Study (UAT)', 'Planned (Ethics Pending)', 'Draft Participant Information Sheet, Consent Form & SUS questionnaire (docs/ethics/)', 'Obtain supervisor/institutional ethics sign-off before testing 5–10 users (Sprint 8)'],
];

const FR_HEADERS = ['ID', 'Requirement & Priority', 'Acceptance Criteria', 'Honest Status'];
const FR_ROWS = [
  ['FR-01', 'Registration & JWT Login (Must — PB-02): Register/login with email, salted password & household size tier.', 'POST /api/auth/register returns HTTP 201 + JWT; duplicate email returns 409; invalid login returns 401; passwords hashed with salted scrypt.', 'Implemented (In-Memory)'],
  ['FR-02', 'Manual Elec & Gas Logging (Must — PB-03): Log electricity (kWh) and gas (m³) readings with date & monotonic guard.', 'POST /api/readings returns HTTP 201 when reading >= previous value; decreasing readings return HTTP 400 with clear error text.', 'Implemented (API) / Prototype (HTML/JS)'],
  ['FR-03', 'Reading CRUD & Inline Edit (Must — PB-04): View, edit (PUT), and delete readings with automatic recalculation.', 'PUT /api/readings/:id enforces neighbour monotonicity (HTTP 200); DELETE /api/readings/:id removes entry and updates projection.', 'Implemented (API) / Prototype (HTML/JS)'],
  ['FR-04', 'Separate Elec & Gas Tariffs (Must — PB-05): Configurable slabs, standing charge, extra charges & tax % (PKR/GBP).', 'Unit tests verify slab calculation + standingCharge + additionalCharges + taxPct separately for Electricity and Gas in PKR and GBP.', 'Implemented (Backend)'],
  ['FR-05', 'Dual Forecasting (Must — PB-05): Linear Burn-Rate vs. Weighted Moving Average + Low/Expected/High band.', 'GET /api/forecast/current returns linear, weighted, low/expected/high costs & units and daily intervals in <300 ms.', 'Implemented (Backend)'],
  ['FR-06', 'Abnormal Usage Detection (Must — PB-06): Warn when daily usage jumps >=35% above prior average.', 'detectAbnormalUsage() flags spike window with % rise, estimated additional cost, and appliance-check suggestions.', 'Implemented (Backend) / Prototype (UI)'],
  ['FR-07', 'Budget & Slab Alerts (Must — PB-06): Monthly budget limits firing 75%, 90%, 100% & top-slab alerts.', 'PUT /api/budget stores limits (in-memory); forecast route emits alerts at 75% (info), 90% (warning), 100% (critical) + slab crossing.', 'Implemented (Backend) / Prototype (UI)'],
  ['FR-08', 'Anonymised Peer Benchmarking (Must — PB-07): Compare projected usage against size-tier peer averages.', 'Outputs % variance and unit difference vs. seeded Small/Med/Large averages with zero street addresses stored.', 'Implemented (Seeded Data)'],
  ['FR-09', 'Saving & CO₂ Recommendations (Must — PB-08): Identify peak window, target reduction, cash & kg CO₂ saved.', 'generateSavingRecommendations() outputs ranked tips using 0.42 kg CO₂/kWh (electricity) and 2.02 kg CO₂/m³ (gas).', 'Implemented (Backend) / Prototype (UI)'],
  ['FR-10', 'Monthly Comparison Report (Should — PB-08): Current vs. previous month, Elec vs. Gas split & printable PDF.', 'GET /api/reports/monthly returns Elec/Gas share % and growth %; Tab 4 in prototype/index.html renders print-to-PDF view.', 'Implemented (API) / Prototype (Print UI)'],
  ['FR-11', 'Local Browser OCR Capture (Should — PB-09): Canvas pre-processing + Tesseract.js with mandatory manual edit.', 'Canvas greyscale/binarisation runs locally in browser RAM (0 image uploads); live Tesseract.js recognition planned Sprint 6.', 'Prototype (Canvas Only; OCR Planned S6)'],
  ['FR-12', 'UK GDPR Account Deletion (Must — PB-02): Permanently erase user profile, readings, tariffs & budgets.', 'DELETE /api/users/me returns HTTP 200 and cascades deletion; subsequent calls using old JWT return HTTP 401.', 'Implemented (In-Memory)'],
];

const NFR_HEADERS = ['ID', 'Quality Area', 'Measurable Requirement', 'Current Verification & Remaining Work'];
const NFR_ROWS = [
  ['NFR-01', 'Forecast Accuracy', 'MAPE <= 10% reported alongside MAE and RMSE across electricity and gas.', 'Synthetic 27-cycle test passed (Weighted 3.37%, Linear 5.20% MAPE). Real-world household bills still needed in Sprint 7.'],
  ['NFR-02', 'Security & Rate Limit', 'Salted password hashing, JWT auth, security headers & HTTP 429 rate limiting.', 'Verified by tests/api.integration.test.js & tests/features.test.js (tampered JWT -> 401; burst requests -> 429).'],
  ['NFR-03', 'Privacy (UK GDPR)', 'Zero street addresses, national IDs, or meter serials; zero photo uploads.', 'Verified via schema design (erd-updated.png), DELETE /api/users/me test, and browser Network check during Canvas upload.'],
  ['NFR-04', 'Response Time', 'API responses < 300 ms; local OCR <= 4 seconds.', 'All 21 backend & HTTP integration tests finish in < 1 second total; Tesseract.js timing to be measured in Sprint 6.'],
  ['NFR-05', 'Usability (SUS)', 'Responsive UI; core task < 2 min; mean SUS >= 75 across 5–10 users.', 'Planned for Sprint 8 after supervisor/institutional ethics approval (draft pack ready in docs/ethics/).'],
  ['NFR-06', 'Input Validation', 'Block decreasing readings on POST & PUT; fallback to manual input.', 'Verified via HTTP 400 monotonic guard tests and null/Infinity slab boundary fixes.'],
  ['NFR-07', 'Test Coverage & CI', '>=80% backend test coverage run automatically via GitHub Actions.', 'Measured via npm run test:coverage: 92.82% line, 94.12% function, 66.82% branch coverage on src/ (21/21 passing).'],
  ['NFR-08', 'Estimate Transparency', 'Clearly label predicted bills as estimates excluding unconfigured surcharges.', 'BCS estimate disclaimer displayed on Dashboard Tab 1 and Monthly Report Tab 4 of prototype/index.html.'],
];

const COV_HEADERS = ['Backend Source File (src/)', 'Line %', 'Branch %', 'Function %', 'Uncovered Lines / Notes'];
const COV_ROWS = [
  ['src/config/tariffs.js', '100.00%', '100.00%', '100.00%', 'Fully covered'],
  ['src/forecastEngine.js', '96.02%', '67.39%', '100.00%', 'Lines 19-20, 60-61, 71-72, 76-77, 210-211 (edge error throws)'],
  ['src/services/intelligenceService.js', '96.68%', '50.00%', '100.00%', 'Lines 121-127 (empty-cycle fallback branch)'],
  ['src/services/authService.js', '93.22%', '75.00%', '100.00%', 'Lines 43-44, 54-55 (malformed JWT edge paths)'],
  ['src/repositories/memoryStore.js', '89.22%', '58.70%', '88.89%', 'In-memory Map store (MongoDB adapter planned Sprint 3)'],
  ['src/server.js', '86.69%', '79.41%', '88.89%', 'Static file / 404 / error-handler branches'],
  ['OVERALL (src/ combined)', '92.82%', '66.82%', '94.12%', '21 / 21 tests pass (898 ms). UI prototype & future MongoDB/OCR not yet covered.'],
];

const API_EXAMPLES = [
  {
    title: '1) POST /api/auth/register — Create Account & Receive Signed JWT',
    text: `REQUEST  POST /api/auth/register   Content-Type: application/json
{ "name": "Muhammad Abdullah Ajaz", "email": "user@billsense.test", "password": "StrongPassword123!", "householdSize": "medium" }

RESPONSE HTTP 201 Created
{ "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...", "user": { "id": "u_8f31a2", "email": "user@billsense.test", "householdSize": "medium" } }`
  },
  {
    title: '2) POST /api/readings & PUT /api/readings/:id — Monotonic Meter Reading CRUD',
    text: `REQUEST  POST /api/readings   Authorization: Bearer <JWT>
{ "utilityType": "electricity", "readingValue": 10396, "readingDate": "2026-12-16", "entryMethod": "manual" }

RESPONSE HTTP 201 Created
{ "reading": { "id": "r_91c4", "utilityType": "electricity", "readingValue": 10396, "readingDate": "2026-12-16", "entryMethod": "manual" } }
(Submitting a decreasing value such as 10200 returns HTTP 400: "Reading cannot be lower than previous...")`
  },
  {
    title: '3) GET /api/forecast/current?utilityType=electricity — Dual Forecast, Anomalies & Budget Alerts',
    text: `RESPONSE HTTP 200 OK
{
  "utilityType": "electricity",
  "forecast": { "projectedUnits": 460.0, "estimatedBill": 17820.0, "model": "linear_daily_burn_rate" },
  "weightedForecast": { "projectedUnits": 485.5, "estimatedBill": 19146.0, "confidenceBand": { "lowCost": 14601.2, "expectedCost": 19146.0, "highCost": 23690.8 } },
  "anomalies": [{ "severity": "critical", "pctIncrease": 77.0, "estimatedExtraCost": 2444.0 }],
  "budgetAlerts": { "budgetLimit": 16000, "utilisationPct": 119.7, "alerts": [{ "threshold": 100, "severity": "critical" }] },
  "peerComparison": { "variancePct": 27.8, "potentialSavingsCost": 5486.0, "potentialCo2SavedKg": 44.31 }
}`
  },
  {
    title: '4) GET /api/reports/monthly — Current vs. Previous Month & Electricity/Gas Split',
    text: `RESPONSE HTTP 200 OK
{
  "currency": "PKR", "currentMonth": { "electricityCost": 19146.0, "gasCost": 5840.0, "combinedCost": 24986.0 },
  "previousMonth": { "combinedCost": 22536.0 }, "growthPct": 10.9,
  "utilitySplit": { "electricitySharePct": 76.6, "gasSharePct": 23.4 }
}`
  }
];

const BENCH_HEADERS = ['Synthetic Test Scenario (Tier & Utility)', 'Linear MAE', 'Linear RMSE', 'Linear MAPE', 'Weighted MAE', 'Weighted RMSE', 'Weighted MAPE', 'Lower Error'];
const BENCH_ROWS = [
  ['Small — Electricity (Steady)', '4.80', '5.51', '2.14%', '3.90', '4.20', '1.75%', 'Weighted MA'],
  ['Medium — Electricity (Summer AC Ramp)', '31.20', '31.67', '6.71%', '19.50', '19.81', '4.20%', 'Weighted MA'],
  ['Large — Electricity (Peak Seasonal Spike)', '37.00', '37.77', '5.86%', '23.20', '23.59', '3.68%', 'Weighted MA'],
  ['Small — Gas (Steady Cooking)', '0.75', '0.87', '1.56%', '0.63', '0.83', '1.29%', 'Weighted MA'],
  ['Medium — Gas (Winter Heater Ramp)', '7.25', '7.50', '7.85%', '4.63', '4.80', '5.00%', 'Weighted MA'],
  ['Large — Gas (Peak Winter Heating)', '9.50', '9.85', '7.34%', '5.75', '6.05', '4.44%', 'Weighted MA'],
  ['Combined Synthetic Average (27 Cycles)', '16.11', '21.87', '5.20%', '10.26', '13.71', '3.37%', 'Weighted MA'],
];

const REFS = [
  'Allcott, H. (2011) \'Social norms and energy conservation\', Journal of Public Economics, 95(9–10), pp. 1082–1095.',
  'BCS, The Chartered Institute for IT (2022) Code of Conduct for BCS Members. Available at: https://www.bcs.org/membership-and-registrations/become-a-member/bcs-code-of-conduct/',
  'Brooke, J. (1996) \'SUS: A quick and dirty usability scale\', in Jordan, P.W. et al. (eds.) Usability Evaluation in Industry. London: Taylor & Francis, pp. 189–194.',
  'Darby, S. (2006) The Effectiveness of Feedback on Energy Consumption. Oxford: Environmental Change Institute, University of Oxford.',
  'Ehrhardt-Martinez, K., Donnelly, K.A. and Laitner, J.A. (2010) Advanced Metering Initiatives and Residential Feedback Programs: A Meta-Review. ACEEE Report E105.',
  'Faruqui, A., Sergici, S. and Sharif, A. (2010) \'The impact of informational feedback on energy consumption\', Energy, 35(4), pp. 1598–1608.',
  'Fischer, C. (2008) \'Feedback on household electricity consumption: a tool for saving energy?\', Energy Efficiency, 1(1), pp. 79–104.',
  'Hyndman, R.J. and Athanasopoulos, G. (2021) Forecasting: Principles and Practice. 3rd edn. Melbourne: OTexts.',
  'Information Commissioner’s Office (ICO) (2024) Guide to the UK General Data Protection Regulation (UK GDPR).',
  'Martin, R. C. (2017) Clean Architecture: A Craftsman’s Guide to Software Structure and Design. Boston: Prentice Hall.',
  'Schwaber, K. and Sutherland, J. (2020) The Scrum Guide. Available at: https://scrumguides.org/',
  'Smith, R. (2007) \'An overview of the Tesseract OCR engine\', Ninth International Conference on Document Analysis and Recognition (ICDAR 2007), 2, pp. 629–633.',
];

async function buildAll() {
  const els = [];

  // COVER PAGE
  els.push(new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    rows: [new TableRow({
      children: [new TableCell({
        shading: { type: ShadingType.CLEAR, fill: C.darkNavy },
        margins: { top: 270, bottom: 270, left: 230, right: 230 },
        borders: {
          top: { style: BorderStyle.SINGLE, size: 16, color: C.teal },
          bottom: { style: BorderStyle.SINGLE, size: 22, color: 'F59E0B' },
          left: { style: BorderStyle.NONE }, right: { style: BorderStyle.NONE },
        },
        children: [
          new Paragraph({ spacing: { before: 0, after: 55 }, children: [new TextRun({ text: 'LHPK 6017 COMPUTING PROJECT (40 CREDITS)  •  SEMESTER 1 SUPPORTING DESIGN REVIEW & PROTOTYPE REPORT', font: FONT, size: 18, bold: true, color: 'FEF3C7' })] }),
          new Paragraph({ spacing: { before: 15, after: 80 }, children: [new TextRun({ text: 'BillSense: Household Utility Tracker, Bill Predictor, and Carbon Savings Analyser', font: FONT, size: 35, bold: true, color: C.white })] }),
          new Paragraph({ spacing: { before: 8, after: 0 }, children: [new TextRun({ text: 'Requirements, System Design Diagrams, REST API Contract, Measured Backend Test Coverage, Synthetic Forecasting Benchmark, HTML/JS Prototype Notes & Sprint 3 Plan', font: FONT, size: 19.5, color: 'DBEAFE' })] }),
        ],
      })],
    })],
  }));

  els.push(sp(130));
  els.push(styledTable(
    ['Project Detail', 'Current Semester 1 Record'],
    [
      ['Student Name & ID', 'Muhammad Abdullah Ajaz (70206685) | ajazabdullah15@gmail.com'],
      ['Module & Supervisors', 'LHPK 6017 Computing Project | Neha Ijaz (Primary Supervisor) & Muhammad Zafar Iqbal'],
      ['Document Role', 'Supporting Semester 1 Design Review & Stand-Up pack complementing the Project Initiation PDF (30 Oct 2026) and draft Showcase Poster (70206685.jpg)'],
      ['GitHub Repository', 'https://github.com/ajazabdullah15-wq/muhammad-abdullah-ajaz-billsense'],
      ['Measured Backend QA', 'npm test: 21/21 tests passing | npm run test:coverage: 92.82% line, 94.12% function, 66.82% branch coverage across src/ (in-memory backend)'],
    ],
    [28, 72]
  ));
  els.push(sp(100));
  els.push(callout(
    'Scope Transparency Note (What Is Built vs. What Is Planned)',
    'To keep this document strictly accurate against the codebase, every component is labelled by its actual current state: core calculation logic, authentication, rate limiting, and REST routes are implemented in Node.js using an in-memory JavaScript Map repository (memoryStore.js); the frontend is currently a single-file HTML/JS prototype (prototype/index.html) with local HTML5 Canvas image pre-processing only. MongoDB Atlas persistence, React/Vite refactoring, live Tesseract.js digit recognition, real household bill validation, and ethics-approved user testing remain planned for Sprints 3–8.',
    'amber'
  ));

  els.push(pb());

  // SECTION 1: CURRENT STATUS & DESIGN RATIONALE
  els.push(secBanner(1, 'Current Implementation Status & Key Engineering Decisions', 'Honest Code-to-Document Alignment & Design Choices Made in Sprints 0–2'));
  els.push(sp(65));
  els.push(h2('1.1 Component-by-Component Status (Code Audit)'));
  els.push(styledTable(STATUS_HEADERS, STATUS_ROWS, [19, 20, 35, 26]));

  els.push(h2('1.2 Why Key Technical Decisions Were Made'));
  els.push(p([
    { text: '1. Why Weighted Moving Average was added alongside Linear Burn-Rate: ', bold: true, color: C.navy },
    { text: 'In Sprint 0, BillSense only divided total units by elapsed days. When I tested mid-month load increases (such as turning on an AC in week 2 or a gas heater in winter), the flat linear average reacted too slowly. Adding an exponentially weighted recent-day moving average reduced error on synthetic ramp scenarios (for example, Medium Electricity dropped from 6.71% to 4.20% MAPE and Medium Gas from 7.85% to 5.00% MAPE), while keeping both models visible so users can inspect the difference.' }
  ]));
  els.push(p([
    { text: '2. Why an in-memory repository (memoryStore.js) was built before MongoDB Atlas: ', bold: true, color: C.navy },
    { text: 'Isolating storage behind a small repository module let me test authentication, monotonic reading checks, inline edits (PUT), and UK GDPR deletion via fast automated HTTP tests (<1 second) without external database downtime. In Sprint 3, implementing mongoStore.js with the exact same method signatures will add real MongoDB Atlas persistence without rewriting forecasting or alert logic.' }
  ]));
  els.push(p([
    { text: '3. Why local browser Canvas pre-processing was chosen over cloud OCR APIs: ', bold: true, color: C.navy },
    { text: 'Cloud vision APIs require billing keys and upload household meter photos off the device. Pre-processing photos locally with HTML5 Canvas keeps raw images in browser memory and prepares greyscale/high-contrast input for live Tesseract.js testing in Sprint 6, while manual numeric entry stays the reliable primary workflow.' }
  ]));

  els.push(...figure(path.join(DIAG_DIR, 'gantt-chart.png'), 585, 304, 'Figure 1: Agile Scrum Delivery Plan (Sprints 0–10, Oct 2026 – May 2027), showing Sprint 3 MongoDB/React migration next.'));
  els.push(pb());

  // SECTION 2: REQUIREMENTS WITH ACCEPTANCE CRITERIA & VERIFICATION METHODS
  els.push(secBanner(2, 'Functional & Non-Functional Requirements Specification', 'Traceable Acceptance Criteria, Verification Methods & Honest Statuses'));
  els.push(sp(65));
  els.push(h2('2.1 Functional Requirements (FR-01 to FR-12)'));
  els.push(styledTable(FR_HEADERS, FR_ROWS, [8, 34, 41, 17]));
  els.push(h2('2.2 Non-Functional Requirements (NFR-01 to NFR-08)'));
  els.push(styledTable(NFR_HEADERS, NFR_ROWS, [9, 16, 33, 42]));
  els.push(pb());

  // SECTION 3: SYSTEM ARCHITECTURE, DESIGN DIAGRAMS & REST API EXAMPLES
  els.push(secBanner(3, 'System Design, Architecture Diagrams & REST API Examples', 'Target Three-Tier Architecture, Planned MongoDB ERD, UML Diagrams, DFD, Deployment & Flowchart'));
  els.push(sp(65));
  els.push(p('The diagrams below document the target full-stack architecture (React/Vite client, Node.js/Express API, MongoDB Atlas) alongside the logic already running in src/. Separate high-resolution PNG files are stored in docs/diagrams/ for clear inspection.'));
  els.push(...figure(path.join(DIAG_DIR, 'architecture-diagram.png'), 585, 246, 'Figure 2: Target Three-Tier System Architecture and Local Browser OCR Privacy Boundary (docs/diagrams/architecture-diagram.png).'));
  els.push(...figure(path.join(DIAG_DIR, 'erd-updated.png'), 585, 344, 'Figure 3: Planned MongoDB / Mongoose ERD showing 5 Collections, Key Constraints, Field Types & Cardinality (currently prototyped via memoryStore.js; MongoDB migration in Sprint 3).'));
  els.push(pb());

  els.push(...figure(path.join(DIAG_DIR, 'uml-use-case.png'), 585, 336, 'Figure 4: Use Case Diagram showing Household User, System Admin, Local Browser OCR, Peer Benchmarks & Browser Print/PDF interactions.'));
  els.push(...figure(path.join(DIAG_DIR, 'uml-class-diagram.png'), 585, 351, 'Figure 5: Class Diagram mapping domain entities, service modules (authService, forecastEngine, intelligenceService), repository adapter, HTTP controller & browser client.'));
  els.push(pb());

  els.push(...figure(path.join(DIAG_DIR, 'uml-sequence.png'), 585, 312, 'Figure 6: Sequence Diagram tracing local photo pre-processing, JWT-authenticated POST /api/readings, monotonic check, forecast calculation & slab-crossing alert.'));
  els.push(...figure(path.join(DIAG_DIR, 'dfd-level1.png'), 585, 340, 'Figure 7: Level 1 Data Flow Diagram illustrating processes 1.0–5.0, data stores D1–D4, and the local browser OCR boundary.'));
  els.push(pb());

  els.push(...figure(path.join(DIAG_DIR, 'deployment-diagram.png'), 585, 336, 'Figure 8: Target Deployment & CI Diagram (Planned Sprint 3 hosting on Vercel + Render + MongoDB Atlas; GitHub Actions CI already configured).'));
  els.push(...figure(path.join(DIAG_DIR, 'forecasting-flowchart.png'), 585, 336, 'Figure 9: Forecasting, Abnormal Usage Detection & Budget Alert Flowchart implemented in forecastEngine.js and intelligenceService.js.'));
  els.push(pb());

  els.push(h2('3.5 REST API Request & Response Examples (Verified Against src/server.js)'));
  els.push(p('Protected routes require an Authorization: Bearer <JWT> header, enforce per-IP rate limiting (HTTP 429 on bursts), and return JSON responses verified by tests/api.integration.test.js and tests/features.test.js:'));
  API_EXAMPLES.forEach(ex => { els.push(codeBlock(ex.title, ex.text)); els.push(sp(50)); });
  els.push(pb());

  // SECTION 4: DRAFT SHOWCASE POSTER & HTML/JS PROTOTYPE SCREENSHOTS
  els.push(secBanner(4, 'Draft Showcase Poster & Interactive HTML/JS Prototype', 'Landscape Poster Draft (70206685.jpg) & Annotated Screenshots of prototype/index.html'));
  els.push(sp(65));
  els.push(...figure(path.join(SHOW_DIR, '70206685.jpg'), 585, 329, 'Figure 10: Draft Landscape Showcase Poster (docs/showcase/70206685.jpg — 1.48 MB < 2 MB; Thumbnail = 168.5 KB), prepared for supervisor feedback before 12 March 2027.'));
  els.push(...figure(path.join(DIAG_DIR, 'prototype-dashboard.png'), 575, 415, 'Figure 11: Interactive HTML/JS Prototype (prototype/index.html) — Tab 1 Forecasting, Budget & Abnormal Usage Alerts View.', 'Explanation: Shows the current single-file HTML/JS prototype displaying budget exceeded, slab-crossing, and +77% daily spike warnings, Linear vs. Weighted MA selector with Low/Expected/High range, daily interval bars, peer comparison, and the BCS estimate disclaimer. This UI will be split into React/Vite components in Sprint 3.'));
  els.push(pb());
  els.push(...figure(path.join(DIAG_DIR, 'prototype-logging-ocr.png'), 585, 306, 'Figure 12: Meter Reading CRUD Logger & Local HTML5 Canvas Pre-Processing Workflow (OCR Prototype).', 'Explanation: Shows manual Electricity/Gas reading entry, monotonic validation blocking decreasing values, and local HTML5 Canvas greyscale/threshold pre-processing with an editable confirmation field. Live Tesseract.js digit extraction on real meter photographs is scheduled for Sprint 6.'));

  // SECTION 5: MEASURED BACKEND CODE COVERAGE & SYNTHETIC FORECASTING BENCHMARK
  els.push(secBanner(5, 'Measured Backend Test Coverage & Synthetic Forecasting Benchmark', 'Exact npm run test:coverage Results (21/21 Tests) & Synthetic 27-Cycle Comparison'));
  els.push(sp(65));

  els.push(h2('5.1 Measured Backend Code Coverage (npm run test:coverage)'));
  els.push(p('Updating package.json so npm test executes all three test suites confirms 21 / 21 passing tests in under 1 second. Running Node’s built-in coverage reporter (npm run test:coverage) produced the exact measured figures below across src/ (full log in docs/evaluation/test_coverage_report.md):'));
  els.push(styledTable(COV_HEADERS, COV_ROWS, [25, 10, 11, 11, 43]));

  els.push(h2('5.2 Synthetic Multi-Scenario Forecasting Benchmark (Not Real Household Bills)'));
  els.push(p('To stress-test the forecasting logic beyond a single sample, scripts/evaluate_forecasting.js tests Linear Daily Burn-Rate against Weighted Moving Average across 27 synthetic billing cycles covering 6 scenarios (Small, Medium, and Large tiers for Electricity and Gas, including summer AC and winter gas-heater ramps). Because these are synthetic test datasets rather than real utility invoices, the results below verify algorithmic behaviour only; real household bill validation is planned for Sprint 7:'));
  els.push(styledTable(BENCH_HEADERS, BENCH_ROWS, [29, 9, 10, 10, 10, 10, 11, 11]));
  els.push(...figure(path.join(DIAG_DIR, 'forecast-benchmark-chart.png'), 585, 307, 'Figure 13: Synthetic Benchmark Comparison — Linear Burn-Rate (5.20% MAPE) vs. Weighted Moving Average (3.37% MAPE) across 6 synthetic Electricity & Gas test scenarios.'));
  els.push(pb());

  // SECTION 6: REAL BUGS FIXED, HONEST LIMITATIONS & REFERENCES
  els.push(secBanner(6, 'Development Reflections, Honest Limitations & References', 'Bugs Caught by Unit Tests, Remaining Sprint 3–8 Gaps & Verified Bibliography'));
  els.push(sp(65));

  els.push(h2('6.1 Real Bugs Encountered & Resolved During Development'));
  els.push(p([
    { text: '1. Tariff Infinity Limit Serialisation Bug: ', bold: true, color: C.navy },
    { text: 'Cloning tariff configs with JSON.parse(JSON.stringify()) turned the top slab limit (Infinity) into null, causing negative bill totals during testing. Switching to structuredClone() and adding an explicit null/undefined -> Infinity fallback fixed the bug and is now guarded by unit tests.' }
  ]));
  els.push(p([
    { text: '2. JWT Signature Length Exception: ', bold: true, color: C.navy },
    { text: 'A tampered JWT test with a shortened signature caused crypto.timingSafeEqual to throw a RangeError instead of returning null (HTTP 401). Adding a byte-length check before timingSafeEqual resolved this cleanly.' }
  ]));
  els.push(p([
    { text: '3. package.json Test Script Mismatch: ', bold: true, color: C.navy },
    { text: 'During final self-audit, npm test was found to execute only tests/forecastEngine.test.js instead of all three suites. package.json and .github/workflows/ci.yml were updated so npm test runs all 21 tests and npm run test:coverage reports measured coverage.' }
  ]));

  els.push(h2('6.2 Honest Remaining Limitations (Sprint 3–8 Priorities)'));
  els.push(styledTable(
    ['Limitation', 'Why It Matters', 'Planned Action'],
    [
      ['In-Memory Storage Only', 'Data resets when the Node process restarts; not production persistence.', 'Sprint 3: Implement Mongoose/MongoDB Atlas adapter (mongoStore.js) matching erd-updated.png.'],
      ['Single-File HTML/JS UI', 'prototype/index.html is a prototype, not a modular React/Vite app yet.', 'Sprint 3: Refactor into React/Vite components with Vitest UI tests.'],
      ['OCR Not Yet Live', 'Only HTML5 Canvas pre-processing works today; no real-photo Tesseract accuracy yet.', 'Sprint 6: Bind Tesseract.js WASM worker and benchmark on 20 real meter photos.'],
      ['Synthetic Benchmark Data', 'Clean synthetic cycles cannot prove real-world forecast accuracy.', 'Sprint 7: Evaluate Linear vs. Weighted MA on real multi-month household electricity/gas bills.'],
      ['Branch Coverage (66.82%)', 'Line coverage is 92.82%, but several error branches remain untested.', 'Sprint 3: Add negative/edge-case tests to bring branch coverage >=80%.'],
      ['UAT Pending Ethics Sign-Off', '5–10 user testing cannot start without institutional/supervisor approval.', 'Sprint 8: Submit draft docs/ethics/ pack for approval before recruiting participants.'],
    ],
    [22, 34, 44]
  ));

  els.push(h2('6.3 References (Harvard Style)'));
  REFS.forEach(r => els.push(new Paragraph({
    indent: { left: 420, hanging: 420 },
    spacing: { before: 24, after: 52, line: 246 },
    children: [new TextRun({ text: r, font: FONT, size: 18, color: C.slate })],
  })));

  // SAVE DOCX
  const doc = new Document({
    creator: 'Muhammad Abdullah Ajaz (70206685)',
    title: 'LHPK 6017 Supporting Design Review & Prototype Report — BillSense',
    styles: { default: { document: { run: { font: FONT, size: 20.5, color: C.slate } } } },
    sections: [{
      properties: {
        titlePage: true,
        page: {
          size: { width: convertInchesToTwip(8.27), height: convertInchesToTwip(11.69) },
          margin: { top: convertInchesToTwip(0.68), bottom: convertInchesToTwip(0.68), left: convertInchesToTwip(0.68), right: convertInchesToTwip(0.68) },
        },
      },
      headers: {
        default: new Header({
          children: [new Paragraph({
            alignment: AlignmentType.RIGHT,
            border: { bottom: { style: BorderStyle.SINGLE, size: 6, color: C.teal } },
            spacing: { after: 50 },
            children: [new TextRun({ text: 'LHPK 6017 Computing Project  |  BillSense Supporting Design Review  |  Muhammad Abdullah Ajaz (70206685)', font: FONT, size: 16.5, italics: true, color: C.muted })],
          })],
        }),
        first: new Header({ children: [] }),
      },
      footers: {
        default: new Footer({
          children: [new Paragraph({
            alignment: AlignmentType.CENTER,
            border: { top: { style: BorderStyle.SINGLE, size: 6, color: C.border } },
            spacing: { before: 50 },
            children: [
              new TextRun({ text: 'Muhammad Abdullah Ajaz (70206685)  •  BillSense (LHPK 6017)  •  Page ', font: FONT, size: 16.5, color: C.muted }),
              new TextRun({ children: [PageNumber.CURRENT], font: FONT, size: 16.5, bold: true, color: C.navy }),
              new TextRun({ text: ' of ', font: FONT, size: 16.5, color: C.muted }),
              new TextRun({ children: [PageNumber.TOTAL_PAGES], font: FONT, size: 16.5, bold: true, color: C.navy }),
            ],
          })],
        }),
        first: new Footer({ children: [] }),
      },
      children: els,
    }],
  });

  const outDocx = path.join(DOCS_DIR, 'LHPK6017_StandUp_Design_Review_Muhammad_Abdullah_Ajaz.docx');
  const buf = await Packer.toBuffer(doc);
  fs.writeFileSync(outDocx, buf);
  console.log('DESIGN_REVIEW_DOCX_CREATED:', outDocx, `(${(buf.length / 1024).toFixed(1)} KB)`);

  // Write clean matching HTML for print-optimised PDF renderer (render_design_review_pdf.js)
  const imgUrl = (fp) => 'file:///' + fp.replace(/\\/g, '/');
  const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const tblHtml = (hdrs, rows) => `<table><tr>${hdrs.map(h => `<th>${esc(h)}</th>`).join('')}</tr>${rows.map(r => `<tr>${r.map((c, i) => `<td>${i === 0 ? `<b>${esc(c)}</b>` : esc(c)}</td>`).join('')}</tr>`).join('')}</table>`;

  const html = `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><style>
    @page { size: A4; margin: 12mm 13mm; }
    body { font-family: 'Segoe UI', Calibri, Arial, sans-serif; color: #1E293B; font-size: 9.1pt; line-height: 1.42; }
    .cover { background: #0F2C59; color: #fff; padding: 19px 22px; border-top: 6px solid #0F766E; border-bottom: 8px solid #F59E0B; border-radius: 8px; margin-bottom: 13px; }
    .cover h1 { font-size: 18.5pt; margin: 5px 0 7px; }
    .sec { background: #1D4E89; color: #fff; padding: 7.5px 13px; border-bottom: 4px solid #F59E0B; border-radius: 6px; margin: 13px 0 8px; page-break-after: avoid; }
    .sec small { color: #FEF3C7; font-weight: 700; display: block; font-size: 7.9pt; }
    .sec h2 { margin: 2px 0 0; font-size: 12.2pt; }
    h3 { color: #1D4E89; border-bottom: 1.5px solid #0F766E; padding-bottom: 2px; margin: 10px 0 6px; font-size: 10.1pt; page-break-after: avoid; }
    table { width: 100%; border-collapse: collapse; margin: 5px 0 9px; font-size: 7.9pt; }
    th { background: #1D4E89; color: #fff; padding: 4.5px 5.5px; text-align: left; border: 1px solid #CBD5E1; }
    td { padding: 4px 5.5px; border: 1px solid #CBD5E1; vertical-align: top; }
    tr:nth-child(even) td { background: #F8FAFC; }
    .fig { text-align: center; margin: 7px 0 10px; page-break-inside: avoid; }
    .fig img { max-width: 100%; max-height: 104mm; object-fit: contain; border: 1px solid #CBD5E1; border-radius: 5px; }
    .cap { font-size: 8.1pt; color: #0F766E; font-style: italic; font-weight: 700; margin-top: 3px; }
    .exp { font-size: 8.2pt; color: #334155; text-align: justify; margin: 3px 0 8px; }
    .pb { page-break-before: always; }
    .code { background: #F8FAFC; border: 1px solid #CBD5E1; border-left: 4px solid #1D4E89; padding: 6px 9px; border-radius: 4px; margin: 6px 0; page-break-inside: avoid; }
    .code .ct { font-weight: 800; color: #1D4E89; font-size: 8.2pt; margin-bottom: 3px; }
    .code pre { font-family: Consolas, monospace; font-size: 7.3pt; margin: 0; white-space: pre-wrap; color: #0F172A; }
    .box { background: #FFFBEB; border-left: 5px solid #B45309; padding: 8px 11px; border-radius: 4px; margin: 8px 0; font-size: 8.4pt; }
    .refs li { list-style: none; text-indent: -18px; margin-left: 18px; font-size: 7.9pt; margin-bottom: 3px; }
    p { text-align: justify; margin: 4px 0 7px; }
  </style></head><body>
    <div class="cover">
      <div style="color:#FEF3C7;font-weight:800;font-size:8.6pt;">LHPK 6017 COMPUTING PROJECT (40 CREDITS) • SEMESTER 1 SUPPORTING DESIGN REVIEW &amp; PROTOTYPE REPORT</div>
      <h1>BillSense: Household Utility Tracker, Bill Predictor, and Carbon Savings Analyser</h1>
      <div style="color:#DBEAFE;font-size:9.1pt;">Honest Implementation Status • Requirements &amp; Acceptance Criteria • System Design Diagrams • REST API Examples • Measured Backend Coverage • Synthetic Benchmark • HTML/JS Prototype Notes</div>
    </div>
    ${tblHtml(['Project Detail', 'Current Semester 1 Record'], [
      ['Student Name & ID', 'Muhammad Abdullah Ajaz (70206685) | ajazabdullah15@gmail.com'],
      ['Module & Supervisors', 'LHPK 6017 Computing Project | Neha Ijaz (Primary Supervisor) & Muhammad Zafar Iqbal'],
      ['Document Role', 'Supporting Semester 1 Design Review complementing Project Initiation PDF (30 Oct 2026) and draft Poster (70206685.jpg)'],
      ['GitHub Repository', 'https://github.com/ajazabdullah15-wq/muhammad-abdullah-ajaz-billsense'],
      ['Measured Backend QA', 'npm test: 21/21 passing | npm run test:coverage: 92.82% line, 94.12% function, 66.82% branch coverage on src/'],
    ])}
    <div class="box"><b>Scope Transparency Note:</b> Core calculation logic, auth, rate limiting, and REST routes are implemented in Node.js using an in-memory Map repository (<code>memoryStore.js</code>). The UI is currently a single-file HTML/JS prototype (<code>prototype/index.html</code>) with local Canvas pre-processing only. MongoDB Atlas, React/Vite refactoring, live Tesseract.js recognition, real household bill validation, and ethics-approved UAT are planned for Sprints 3–8.</div>

    <div class="pb"></div>
    <div class="sec"><small>SECTION 1 • HONEST CODE-TO-DOCUMENT STATUS &amp; DESIGN DECISIONS</small><h2>Current Implementation Status &amp; Engineering Decisions</h2></div>
    <h3>1.1 Component Status Audit</h3>
    ${tblHtml(STATUS_HEADERS, STATUS_ROWS)}
    <h3>1.2 Rationale for Key Engineering Decisions</h3>
    <p><b>1. Weighted Moving Average alongside Linear Burn-Rate:</b> Testing mid-month consumption jumps (such as summer AC or winter gas heaters) showed flat linear averages lag behind sudden changes. Adding Weighted MA lowered error on synthetic ramp tests (Medium Electricity: 6.71% &rarr; 4.20% MAPE; Medium Gas: 7.85% &rarr; 5.00% MAPE) while keeping both options visible.</p>
    <p><b>2. In-Memory Map Store First:</b> Isolating storage in <code>memoryStore.js</code> allowed fast automated testing of auth, monotonic checks, PUT edits, and GDPR deletion (&lt;1 s) before swapping in Mongoose/MongoDB Atlas (<code>mongoStore.js</code>) in Sprint 3.</p>
    <p><b>3. Local Canvas Pre-Processing Over Cloud OCR:</b> Keeps household meter images in local browser memory with zero API cost while preparing greyscale/binarised frames for Sprint 6 Tesseract.js trials.</p>
    <div class="fig"><img src="${imgUrl(path.join(DIAG_DIR, 'gantt-chart.png'))}"/><div class="cap">Figure 1: Agile Delivery Plan (Sprints 0–10, Oct 2026 – May 2027), showing Sprint 3 MongoDB &amp; React/Vite migration next.</div></div>

    <div class="pb"></div>
    <div class="sec"><small>SECTION 2 • REQUIREMENTS SPECIFICATION (ACCEPTANCE CRITERIA &amp; VERIFICATION)</small><h2>Functional (FR-01–FR-12) &amp; Non-Functional Requirements (NFR-01–NFR-08)</h2></div>
    <h3>2.1 Functional Requirements</h3>
    ${tblHtml(FR_HEADERS, FR_ROWS)}
    <h3>2.2 Non-Functional Requirements</h3>
    ${tblHtml(NFR_HEADERS, NFR_ROWS)}

    <div class="pb"></div>
    <div class="sec"><small>SECTION 3 • TARGET ARCHITECTURE &amp; DESIGN DIAGRAMS</small><h2>Architecture, Planned MongoDB ERD, UML Diagrams, DFD, Deployment &amp; Flowchart</h2></div>
    <div class="fig"><img src="${imgUrl(path.join(DIAG_DIR, 'architecture-diagram.png'))}"/><div class="cap">Figure 2: Target Three-Tier System Architecture &amp; Local Browser OCR Boundary (docs/diagrams/architecture-diagram.png).</div></div>
    <div class="fig"><img src="${imgUrl(path.join(DIAG_DIR, 'erd-updated.png'))}"/><div class="cap">Figure 3: Planned MongoDB / Mongoose ERD (5 Collections, Field Types &amp; Cardinality — currently prototyped via memoryStore.js; MongoDB planned Sprint 3).</div></div>

    <div class="pb"></div>
    <div class="fig"><img src="${imgUrl(path.join(DIAG_DIR, 'uml-use-case.png'))}"/><div class="cap">Figure 4: Use Case Diagram (Household User, System Admin, Local Browser OCR, Peer Benchmarks &amp; Print/PDF).</div></div>
    <div class="fig"><img src="${imgUrl(path.join(DIAG_DIR, 'uml-class-diagram.png'))}"/><div class="cap">Figure 5: Class Diagram mapping entities, service modules, repository adapter, HTTP controller &amp; browser client.</div></div>

    <div class="pb"></div>
    <div class="fig"><img src="${imgUrl(path.join(DIAG_DIR, 'uml-sequence.png'))}"/><div class="cap">Figure 6: Sequence Diagram tracing local Canvas pre-processing, JWT POST /api/readings, monotonic guard &amp; slab alert.</div></div>
    <div class="fig"><img src="${imgUrl(path.join(DIAG_DIR, 'dfd-level1.png'))}"/><div class="cap">Figure 7: Level 1 Data Flow Diagram showing processes 1.0–5.0, data stores D1–D4 &amp; local OCR privacy boundary.</div></div>

    <div class="pb"></div>
    <div class="fig"><img src="${imgUrl(path.join(DIAG_DIR, 'deployment-diagram.png'))}"/><div class="cap">Figure 8: Target Deployment &amp; CI Diagram (Vercel/Render/MongoDB Atlas planned Sprint 3; GitHub Actions CI configured).</div></div>
    <div class="fig"><img src="${imgUrl(path.join(DIAG_DIR, 'forecasting-flowchart.png'))}"/><div class="cap">Figure 9: Forecasting, Abnormal Usage Detection &amp; Budget Alert Flowchart implemented in src/.</div></div>

    <div class="pb"></div>
    <h3>3.5 REST API Request &amp; Response Examples (Verified Against src/server.js)</h3>
    ${API_EXAMPLES.map(ex => `<div class="code"><div class="ct">${esc(ex.title)}</div><pre>${esc(ex.text)}</pre></div>`).join('')}

    <div class="pb"></div>
    <div class="sec"><small>SECTION 4 • DRAFT SHOWCASE POSTER &amp; HTML/JS PROTOTYPE SCREENSHOTS</small><h2>Draft Poster (70206685.jpg) &amp; Annotated Prototype Views</h2></div>
    <div class="fig"><img src="${imgUrl(path.join(SHOW_DIR, '70206685.jpg'))}"/><div class="cap">Figure 10: Draft Landscape Showcase Poster (70206685.jpg — 1.48 MB &lt; 2 MB; Thumbnail = 168.5 KB) for supervisor review prior to 12 March 2027.</div></div>
    <div class="fig"><img src="${imgUrl(path.join(DIAG_DIR, 'prototype-dashboard.png'))}"/><div class="cap">Figure 11: Single-File HTML/JS Prototype (prototype/index.html) — Tab 1 Forecasting, Budget &amp; Anomaly Dashboard.</div></div>
    <div class="exp"><b>Explanation (Figure 11):</b> Displays budget exceeded, slab-crossing, and +77% abnormal usage alerts, Linear vs. Weighted MA selector with Low/Expected/High range, daily interval bars, peer savings, and BCS estimate disclaimer. Refactoring into React/Vite components is planned for Sprint 3.</div>

    <div class="pb"></div>
    <div class="fig"><img src="${imgUrl(path.join(DIAG_DIR, 'prototype-logging-ocr.png'))}"/><div class="cap">Figure 12: Meter Reading CRUD Logger &amp; Local HTML5 Canvas Pre-Processing (OCR Prototype).</div></div>
    <div class="exp"><b>Explanation (Figure 12):</b> Shows manual Electricity/Gas CRUD, monotonic validation blocking decreasing values, and HTML5 Canvas greyscale/threshold pre-processing with manual confirmation. Live Tesseract.js digit extraction is planned for Sprint 6.</div>

    <div class="sec"><small>SECTION 5 • MEASURED BACKEND CODE COVERAGE &amp; SYNTHETIC BENCHMARK</small><h2>Real Coverage Report (npm run test:coverage) &amp; Synthetic 27-Cycle Tests</h2></div>
    <h3>5.1 Measured Backend Coverage (src/ Only)</h3>
    ${tblHtml(COV_HEADERS, COV_ROWS)}
    <h3>5.2 Synthetic Multi-Scenario Benchmark (Not Real Household Bills)</h3>
    ${tblHtml(BENCH_HEADERS, BENCH_ROWS)}
    <div class="fig"><img src="${imgUrl(path.join(DIAG_DIR, 'forecast-benchmark-chart.png'))}"/><div class="cap">Figure 13: Synthetic Benchmark Comparison — Linear (5.20% MAPE) vs. Weighted MA (3.37% MAPE) on 27 synthetic cycles (real household bill validation planned Sprint 7).</div></div>

    <div class="pb"></div>
    <div class="sec"><small>SECTION 6 • REAL BUGS FIXED, HONEST LIMITATIONS &amp; REFERENCES</small><h2>Development Reflections, Remaining Gaps &amp; Bibliography</h2></div>
    <p><b>Real Bugs Caught by Testing:</b> (1) <code>JSON.parse(JSON.stringify())</code> converted <code>limit: Infinity</code> to <code>null</code> causing negative bills — fixed with <code>structuredClone()</code> and explicit fallback guard; (2) Short tampered JWT signatures threw a <code>RangeError</code> inside <code>timingSafeEqual</code> — fixed via byte-length check; (3) <code>package.json</code> initially ran only 1 of 3 test files — fixed so <code>npm test</code> runs all 21 tests and <code>npm run test:coverage</code> measures coverage.</p>
    <h3>6.2 Honest Remaining Limitations (Sprint 3–8 Plan)</h3>
    ${tblHtml(['Limitation', 'Why It Matters', 'Planned Action'], [
      ['In-Memory Storage Only', 'Data resets on restart; not yet MongoDB persistence.', 'Sprint 3: Implement Mongoose/MongoDB Atlas mongoStore.js matching erd-updated.png.'],
      ['Single-File HTML/JS UI', 'prototype/index.html is not yet a React/Vite app.', 'Sprint 3: Split into modular React/Vite components with Vitest tests.'],
      ['OCR Not Yet Live', 'Canvas pre-processing only; live Tesseract.js not yet tested on real meters.', 'Sprint 6: Integrate Tesseract.js WASM and test on 20 real meter photos.'],
      ['Synthetic Benchmark Data', 'Synthetic cycles do not prove real-world household accuracy.', 'Sprint 7: Test Linear vs. Weighted MA on real multi-month household bills.'],
      ['Branch Coverage (66.82%)', 'Line coverage is 92.82%, but some error branches remain untested.', 'Sprint 3: Add negative/edge tests to lift branch coverage >=80%.'],
      ['UAT Pending Ethics', '5–10 user testing requires formal ethics approval first.', 'Sprint 8: Submit draft docs/ethics/ pack for approval before recruitment.'],
    ])}
    <h3>6.3 References (Harvard Style)</h3>
    <ul class="refs">${REFS.map(r => `<li>${esc(r)}</li>`).join('')}</ul>
  </body></html>`;

  const tmpHtml = path.join(ROOT, 'scripts', '_standup_pdf.html');
  fs.writeFileSync(tmpHtml, html, 'utf8');
  console.log('DESIGN_REVIEW_HTML_STAGED:', tmpHtml);
}

buildAll().catch(err => { console.error(err); process.exit(1); });
