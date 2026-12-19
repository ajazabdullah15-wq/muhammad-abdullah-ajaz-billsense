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
const EDGE_PATH = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const USER_DATA_DIR = path.join(ROOT, 'scripts', '_edgeprof_init');
fs.mkdirSync(USER_DATA_DIR, { recursive: true });

const C = {
  navy: '1D4E89', darkNavy: '0F2C59', teal: '0F766E',
  pale: 'F8FAFC', border: 'CBD5E1', slate: '1E293B', muted: '475569', white: 'FFFFFF',
};
const FONT = 'Calibri';

function p(text, opts = {}) {
  const runs = Array.isArray(text)
    ? text.map(t => typeof t === 'string'
      ? new TextRun({ text: t, font: FONT, size: opts.size || 21, color: opts.color || C.slate })
      : new TextRun({ font: FONT, size: opts.size || 21, color: C.slate, ...t }))
    : [new TextRun({ text, font: FONT, size: opts.size || 21, bold: !!opts.bold, italics: !!opts.italics, color: opts.color || C.slate })];
  return new Paragraph({
    children: runs,
    alignment: opts.align || AlignmentType.JUSTIFIED,
    spacing: { before: opts.before ?? 50, after: opts.after ?? 110, line: opts.line || 270 },
    keepNext: !!opts.keepNext,
  });
}

function bullet(lead, body) {
  return new Paragraph({
    bullet: { level: 0 },
    alignment: AlignmentType.JUSTIFIED,
    spacing: { before: 30, after: 70, line: 262 },
    children: [
      ...(lead ? [new TextRun({ text: lead + ' ', font: FONT, size: 21, bold: true, color: C.navy })] : []),
      new TextRun({ text: body, font: FONT, size: 21, color: C.slate }),
    ],
  });
}

function secBanner(num, title, subtitle) {
  return new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    rows: [new TableRow({
      cantSplit: true,
      children: [new TableCell({
        shading: { type: ShadingType.CLEAR, fill: C.navy },
        margins: { top: 135, bottom: 135, left: 185, right: 185 },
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
    spacing: { before: 185, after: 70 },
    border: { bottom: { style: BorderStyle.SINGLE, size: 8, color: C.teal } },
    children: [new TextRun({ text: title, font: FONT, size: 22.5, bold: true, color: C.navy })],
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
      margins: { top: 75, bottom: 75, left: 85, right: 85 },
      borders: bdr,
      children: [new Paragraph({ alignment: AlignmentType.LEFT, spacing: { before: 0, after: 0 }, children: [new TextRun({ text: h, font: FONT, size: 18, bold: true, color: C.white })] })],
    })),
  });
  const dRows = rows.map((r, rIdx) => new TableRow({
    cantSplit: true,
    children: r.map((v, cIdx) => new TableCell({
      width: widths ? { size: widths[cIdx], type: WidthType.PERCENTAGE } : undefined,
      shading: { type: ShadingType.CLEAR, fill: rIdx % 2 === 1 ? C.pale : C.white },
      verticalAlign: VerticalAlign.CENTER,
      margins: { top: 62, bottom: 62, left: 85, right: 85 },
      borders: bdr,
      children: [new Paragraph({
        alignment: AlignmentType.LEFT,
        spacing: { before: 0, after: 0, line: 234 },
        children: [new TextRun({ text: String(v), font: FONT, size: 17.5, bold: cIdx === 0, color: cIdx === 0 ? C.navy : C.slate })],
      })],
    })),
  }));
  return new Table({ width: { size: 100, type: WidthType.PERCENTAGE }, rows: [hRow, ...dRows] });
}

function figure(fullPath, w, h, caption) {
  const data = fs.readFileSync(fullPath);
  return [
    new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 105, after: 45 }, keepNext: true, children: [new ImageRun({ data, transformation: { width: w, height: h } })] }),
    new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 0, after: 120 }, children: [new TextRun({ text: caption, font: FONT, size: 18, italics: true, bold: true, color: C.teal })] }),
  ];
}

const sp = (pts = 80) => new Paragraph({ spacing: { before: 0, after: pts }, children: [] });
const pb = () => new Paragraph({ children: [new PageBreak()] });

const META = [
  ['Project Title', 'BillSense: Household Utility Tracker, Bill Predictor, and Carbon Savings Analyser'],
  ['Student Name & ID', 'Muhammad Abdullah Ajaz (Student ID: 70206685)'],
  ['Email & Programme', 'ajazabdullah15@gmail.com | BSc (Hons) Computer Science'],
  ['Module & Deliverable', 'LHPK 6017 Computing Project (40 Credits) — 02 Project Initiation Document'],
  ['Submission Date', '30 October 2026 (aligned with LHPK 6017 DLE submission schedule)'],
  ['Primary Supervisor', 'Neha Ijaz (Module Leader & Allocated Supervisor)'],
  ['Co-Supervisor', 'Muhammad Zafar Iqbal'],
  ['GitHub Repository', 'https://github.com/ajazabdullah15-wq/muhammad-abdullah-ajaz-billsense'],
];

const COMP_HEADERS = ['Feature / Criterion', 'Utility Portals (LESCO/IESCO)', 'UK Supplier Apps (Octopus/BG)', 'Excel / Google Sheets', 'IoT Energy Monitors (Sense/Shelly)', 'BillSense (Proposed Project)'];
const COMP_ROWS = [
  ['Mid-Month Bill Estimate', 'No (monthly invoice after cycle ends)', 'Only if smart meter is fitted', 'Requires user to write formulas', 'Yes (hardware needed)', 'Yes — Linear & Weighted MA with Low/Expected/High range'],
  ['Electricity & Gas Slabs', 'Separate read-only portals', 'Fixed to one supplier', 'Manual setup required', 'Usually electricity only', 'Configurable slabs, standing charge & tax % for both'],
  ['Budget & Slab Alerts', 'Not available', 'Basic spend alerts only', 'No automated alerts', 'Basic threshold alerts', '75%/90%/100% budget alerts + top-slab crossing warning'],
  ['Unusual Usage Detection', 'Not available', 'Post-month summary', 'Not available', 'Device-level spikes', 'Flags daily usage >=35% above prior average + extra cost'],
  ['Hardware Cost', '£0', 'Smart meter installation', '£0', '£100–£250 + fitting', '£0 — works with standard existing home meters'],
  ['Browser Photo OCR', 'No', 'Cloud upload if offered', 'No', 'N/A', 'Planned client-side Canvas + Tesseract.js (no cloud upload)'],
  ['Peer & CO₂ Comparison', 'Units only', 'Basic account summary', 'No', 'Linked to account/address', 'Anonymised size-tier averages + estimated cash & kg CO₂'],
  ['Monthly Comparison PDF', 'Static supplier bill', 'In-app chart only', 'Manual export', 'Paid subscription', 'Current vs. previous month split + printable PDF report'],
];

const SMART_HEADERS = ['ID', 'SMART Objective', 'Target Success Measure', 'Planned Verification Evidence'];
const SMART_ROWS = [
  ['OBJ-1', 'Build a web application (planned React/Vite frontend, Node.js/Express REST API, MongoDB Atlas database) for electricity & gas reading CRUD, editable progressive tariffs, and monthly budgets.', 'Salted password hashing, JWT authentication, rate limiting, UK GDPR account deletion, and >=80% measured backend test coverage.', 'Verified via source repository (src/), npm test & npm run test:coverage reports, MongoDB integration tests in Sprint 3, and GitHub Actions CI logs.'],
  ['OBJ-2', 'Implement and compare two mid-month bill forecasting methods (Linear Daily Burn-Rate vs. Weighted Recent-Day Moving Average) with Low/Expected/High ranges and abnormal usage alerts.', 'Mean Absolute Percentage Error (MAPE) <= 10%, reported together with MAE and RMSE on multi-month electricity and gas data.', 'Verified via src/forecastEngine.js, initial synthetic test benchmark (scripts/evaluate_forecasting.js), and real household bill testing planned in Sprint 7.'],
  ['OBJ-3', 'Provide anonymised peer comparison by household size tier (Small 1–2, Medium 3–4, Large 5+) with actionable saving suggestions in money (PKR/GBP) and kg CO₂.', 'Zero street addresses or meter serial numbers stored; UI shows peer % difference, estimated cash/CO₂ savings, and printable monthly comparison.', 'Verified via database schema (erd-updated.png), unit tests for peer/recommendation logic, and interactive UI walkthroughs.'],
  ['OBJ-4', 'Add optional client-side browser meter photo OCR (HTML5 Canvas pre-processing + Tesseract.js) with mandatory user confirmation before saving.', '>=85% digit extraction accuracy on clear test meter photos in <=4 s, zero photo uploads over HTTP, and blocking of decreasing readings.', 'Verified via browser Network tab check (0 image uploads), Canvas pre-processing prototype, and real-photo Tesseract.js trials planned in Sprint 6.'],
  ['OBJ-5', 'Evaluate usability and clarity of forecasts with everyday household users after obtaining required ethics approval.', '5–10 adult volunteers completing core reading and forecast tasks in <2 minutes with a mean System Usability Scale (SUS) score >= 75.', 'Verified via ethics-approved Participant Information Sheet, signed Consent Forms, anonymised timing records (P1–P10), and SUS scores in Sprint 8.'],
];

const RISK_HEADERS = ['ID', 'Risk Description', 'Prob (1–5)', 'Imp (1–5)', 'Score', 'Mitigation Plan', 'Mitigation Owner'];
const RISK_ROWS = [
  ['R1', 'Browser OCR misreads blurry, tilted, or reflective meter photos.', '4', '4', '16 (High)', 'Keep manual numeric entry as the primary workflow; apply HTML5 Canvas greyscale/threshold pre-processing; require user confirmation before saving.', 'Muhammad Abdullah Ajaz (Student)'],
  ['R2', 'Linear daily average drifts above 10% MAPE during summer AC or winter gas heating ramps.', '4', '4', '16 (High)', 'Compare Weighted Moving Average against Linear Burn-Rate, show Low/Expected/High ranges, and validate on real household bills in Sprint 7.', 'Muhammad Abdullah Ajaz (Student)'],
  ['R3', 'Scope creep delays core full-stack delivery before April 2027.', '3', '4', '12 (High)', 'Apply MoSCoW prioritisation and 2-week sprints; keep IoT hardware, portal scraping, and payments out of scope; review progress regularly.', 'Muhammad Abdullah Ajaz & Neha Ijaz (Review)'],
  ['R4', 'Electricity or gas tariff slabs, standing charges, or taxes change.', '4', '3', '12 (High)', 'Store tariff slabs, standing charges, additional charges, and tax % in editable configuration documents rather than hard-coding rates.', 'Muhammad Abdullah Ajaz (Student)'],
  ['R5', 'Cold-start problem: too few live users per household tier for reliable peer averages.', '4', '3', '12 (High)', 'Start with documented seeded averages per household tier; switch to live anonymised database aggregation only once >=30 users exist per tier.', 'Muhammad Abdullah Ajaz (Student)'],
  ['R6', 'Delays in ethics approval or recruiting 5–10 UAT participants in Sprint 8.', '2', '4', '8 (Med)', 'Draft Information Sheet, Consent Form, and SUS sheet early for supervisor review; do not collect user data until ethics approval is confirmed.', 'Muhammad Abdullah Ajaz & Neha Ijaz (Ethics)'],
  ['R7', 'Accidental collection or exposure of sensitive household personal data.', '2', '4', '8 (Med)', 'Follow UK GDPR data minimisation (no addresses, national IDs, or meter serials), keep OCR images in local browser RAM, and support account deletion.', 'Muhammad Abdullah Ajaz (Student)'],
  ['R8', 'Local laptop failure, lost commits, or broken merges.', '2', '4', '8 (Med)', 'Push work regularly to GitHub, isolate secrets in .env (template in .env.example), and run automated tests via GitHub Actions.', 'Muhammad Abdullah Ajaz (Student)'],
];

const REFS = [
  'Allcott, H. (2011) \'Social norms and energy conservation\', Journal of Public Economics, 95(9–10), pp. 1082–1095.',
  'BCS, The Chartered Institute for IT (2022) Code of Conduct for BCS Members. Available at: https://www.bcs.org/membership-and-registrations/become-a-member/bcs-code-of-conduct/ (Accessed: 28 October 2026).',
  'Brooke, J. (1996) \'SUS: A quick and dirty usability scale\', in Jordan, P.W. et al. (eds.) Usability Evaluation in Industry. London: Taylor & Francis, pp. 189–194.',
  'Darby, S. (2006) The Effectiveness of Feedback on Energy Consumption: A Review for DEFRA of the Literature on Metering, Billing and Direct Displays. Oxford: Environmental Change Institute, University of Oxford.',
  'Ehrhardt-Martinez, K., Donnelly, K.A. and Laitner, J.A. (2010) Advanced Metering Initiatives and Residential Feedback Programs: A Meta-Review for Household Electricity-Saving Opportunities. Report E105. Washington, DC: ACEEE.',
  'Faruqui, A., Sergici, S. and Sharif, A. (2010) \'The impact of informational feedback on energy consumption—A survey of the experimental evidence\', Energy, 35(4), pp. 1598–1608.',
  'Fischer, C. (2008) \'Feedback on household electricity consumption: a tool for saving energy?\', Energy Efficiency, 1(1), pp. 79–104.',
  'Hyndman, R.J. and Athanasopoulos, G. (2021) Forecasting: Principles and Practice. 3rd edn. Melbourne: OTexts. Available at: https://otexts.com/fpp3/ (Accessed: 28 October 2026).',
  'Information Commissioner’s Office (ICO) (2024) Guide to the UK General Data Protection Regulation (UK GDPR). Available at: https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/ (Accessed: 28 October 2026).',
  'Schwaber, K. and Sutherland, J. (2020) The Scrum Guide: The Definitive Guide to Scrum. Available at: https://scrumguides.org/ (Accessed: 28 October 2026).',
  'Smith, R. (2007) \'An overview of the Tesseract OCR engine\', Ninth International Conference on Document Analysis and Recognition (ICDAR 2007), 2, pp. 629–633.',
];

async function build() {
  const els = [];

  els.push(new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    rows: [new TableRow({
      children: [new TableCell({
        shading: { type: ShadingType.CLEAR, fill: C.darkNavy },
        margins: { top: 280, bottom: 280, left: 240, right: 240 },
        borders: {
          top: { style: BorderStyle.SINGLE, size: 16, color: C.teal },
          bottom: { style: BorderStyle.SINGLE, size: 22, color: 'F59E0B' },
          left: { style: BorderStyle.NONE }, right: { style: BorderStyle.NONE },
        },
        children: [
          new Paragraph({ spacing: { before: 0, after: 60 }, children: [new TextRun({ text: 'LHPK 6017 COMPUTING PROJECT (40 CREDITS)  •  02 PROJECT INITIATION DOCUMENT', font: FONT, size: 18.5, bold: true, color: 'FEF3C7' })] }),
          new Paragraph({ spacing: { before: 15, after: 85 }, children: [new TextRun({ text: 'BillSense: Household Utility Tracker, Bill Predictor, and Carbon Savings Analyser', font: FONT, size: 36, bold: true, color: C.white })] }),
          new Paragraph({ spacing: { before: 8, after: 0 }, children: [new TextRun({ text: 'Project Vision, Background Literature, Comparison with Existing Tools, SMART Objectives, Controlled Scope, Risk Assessment & Initial Delivery Plan', font: FONT, size: 20, color: 'DBEAFE' })] }),
        ],
      })],
    })],
  }));

  els.push(sp(140));
  els.push(styledTable(['Project Field', 'LHPK 6017 Initiation Details'], META, [30, 70]));
  els.push(pb());

  els.push(secBanner(1, 'Problem Statement, Project Vision & Literature Review', 'Background Context, Relevant Research & Comparison with Existing Tools'));
  els.push(sp(70));

  els.push(h2('1.1 Problem Statement and Vision'));
  els.push(p('Many households experience unexpected monthly electricity and gas bills because meter usage is rarely checked mid-month and supplier statements arrive only after the billing cycle ends. In progressive tariff systems, crossing a usage threshold (such as moving above 300 kWh) raises the per-unit price sharply, yet families usually discover this only when the final bill arrives.'));
  els.push(p('BillSense is a proposed web application designed to help households and students in shared flats track electricity (kWh) and gas (m³) readings during the month without buying smart-meter hardware. Users can enter readings manually or, in a later sprint, test optional local browser photo OCR. Using editable progressive tariff slabs (including standing charges, additional charges, and tax %), BillSense estimates the upcoming 30-day bill, warns when daily usage spikes unusually or approaches budget/slab limits, compares usage against anonymised averages for similar household sizes (1–2, 3–4, or 5+ occupants), and estimates practical monthly cash and kg CO₂ savings.'));

  els.push(h2('1.2 Background Literature Review'));
  els.push(p('The design of BillSense draws on previous work in residential energy feedback, social norms, time-series forecasting, and privacy-aware software design:'));
  els.push(bullet('Direct Energy Feedback (Darby, 2006; Fischer, 2008):', 'Darby’s (2006) review for DEFRA found that timely residential energy feedback typically lowers household electricity use by 5–15% compared with delayed monthly billing. Fischer (2008) examined 26 feedback projects and noted that feedback works best when it is frequent, interactive, and shows clear historical comparisons rather than isolated totals.'));
  els.push(bullet('Experimental Evidence on Feedback Programmes (Ehrhardt-Martinez et al., 2010; Faruqui et al., 2010):', 'A meta-review of 57 feedback programmes by Ehrhardt-Martinez, Donnelly and Laitner (2010) reported average electricity savings of 4–12%, showing that presenting costs alongside consumption is easier for householders to act on than kWh alone. Faruqui, Sergici and Sharif (2010) reviewed 12 pilot studies and similarly observed an average reduction of around 7% from informational feedback without automated load-control devices.'));
  els.push(bullet('Peer Comparison & Social Norms (Allcott, 2011):', 'Allcott’s (2011) field study of 600,000 households showed that comparing a home’s usage with comparable peer homes led to a sustained ~2% energy reduction. To achieve a similar benefit without exposing personal locations, BillSense groups users only by broad household size tier (1–2, 3–4, 5+).'));
  els.push(bullet('Forecast Evaluation Practice (Hyndman & Athanasopoulos, 2021):', 'Standard forecasting guidance recommends comparing simple baseline models against adaptive alternatives and reporting scale-dependent and percentage errors (MAE, RMSE, and MAPE) across multiple series rather than relying on a single sample. This motivates comparing Linear Burn-Rate against Weighted Moving Average across electricity and gas datasets.'));
  els.push(bullet('Local OCR, Usability & Data Protection (Smith, 2007; Brooke, 1996; ICO, 2024; BCS, 2022):', 'Tesseract (Smith, 2007) can run locally in the browser via WebAssembly so meter photos do not need to be uploaded to a cloud server, supporting UK GDPR data minimisation (ICO, 2024). Clear disclaimers that predicted bills are estimates align with the BCS Code of Conduct (BCS, 2022), and final usability will be measured with Brooke’s (1996) System Usability Scale (SUS).'));

  els.push(h2('1.3 Comparison with Existing Utility Tracking Options'));
  els.push(p('Table 1.1 compares BillSense against common alternatives currently available to everyday households:'));
  els.push(styledTable(COMP_HEADERS, COMP_ROWS, [16, 16, 16, 14, 16, 22]));
  els.push(pb());

  els.push(secBanner(2, 'SMART Objectives, Verification Plan & Controlled Scope', 'Measurable Targets, Planned Technology Stack & Scope Boundaries'));
  els.push(sp(70));

  els.push(h2('2.1 SMART Objectives and Verification Evidence'));
  els.push(styledTable(SMART_HEADERS, SMART_ROWS, [9, 32, 26, 33]));

  els.push(h2('2.2 Planned Technology Stack & Controlled Scope'));
  els.push(bullet('Target Technology Stack:', 'React + Vite frontend, Node.js + Express REST API, MongoDB Atlas + Mongoose persistence, HTML5 Canvas + Tesseract.js for optional browser OCR, Node native test runner / Vitest, and GitHub Actions CI. During Semester 1, core backend logic and an in-memory API/HTML prototype are built first to validate the math and API design before migrating to MongoDB and React in Sprint 3.'));
  els.push(bullet('In-Scope:', 'User registration/login with household size tier; electricity & gas reading CRUD with monotonic checks; editable tariff slabs, standing charges & taxes; Linear vs. Weighted MA forecasting + confidence range; abnormal usage spike alerts (>=35%); 75%/90%/100% budget alerts; anonymised peer & CO₂ savings tips; printable monthly comparison report; optional local browser OCR; automated tests & ethics-approved UAT.'));
  els.push(bullet('Out-of-Scope (Preventing Scope Creep):', 'IoT smart-meter hardware clamps, scraping utility websites, native iOS/Android binaries, payment processing, and storing home street addresses, national IDs, or physical meter serial numbers.'));
  els.push(bullet('Direct Financial Cost (£0):', 'All tools and free student hosting tiers (GitHub, MongoDB Atlas M0, Vercel/Render) are free to use.'));
  els.push(pb());

  els.push(secBanner(3, 'Risk Assessment, Ethics & High-Level Delivery Plan', 'Quantified Risks with Owners, LSEPI Considerations & Agile Roadmap'));
  els.push(sp(70));

  els.push(h2('3.1 Risk Register (Probability, Impact, Score & Mitigation Owner)'));
  els.push(styledTable(RISK_HEADERS, RISK_ROWS, [6, 23, 7, 7, 9, 33, 15]));

  els.push(h2('3.2 Legal, Social, Ethical & Professional Issues (LSEPI)'));
  els.push(bullet('UK GDPR Data Minimisation (ICO, 2024):', 'BillSense collects only minimal operational data (name, email, salted password hash, household size tier, and numeric readings). No home address, postcode, or meter serial number is requested. Meter photos are intended to stay in local browser memory only, and users can delete their own account and readings.'));
  els.push(bullet('Honest Forecast Disclaimers (BCS, 2022):', 'All projected bills are clearly labelled as estimates because actual invoices can include unconfigured fuel adjustments or government surcharges.'));
  els.push(bullet('Ethics Approval Prior to UAT:', 'No human participant usability testing will take place until supervisor/institutional ethics approval is obtained. Draft Participant Information Sheet, Consent Form, and SUS sheets will be reviewed first, and all participant data will be anonymised as P1–P10 with full right to withdraw.'));

  els.push(h2('3.3 High-Level Agile Delivery Plan (Sprints 0–10)'));
  els.push(p('Development follows two-week Scrum sprints (Schwaber & Sutherland, 2020) from October 2026 to May 2027, tracked via GitHub, a living product backlog, and sprint diary entries:'));
  els.push(...figure(path.join(DIAG_DIR, 'gantt-chart.png'), 590, 307, 'Figure 1: BillSense High-Level Agile Delivery Plan and LHPK 6017 Milestones (Oct 2026 – May 2027).'));

  els.push(h2('3.4 References (Harvard Style)'));
  REFS.forEach(r => els.push(new Paragraph({
    indent: { left: 420, hanging: 420 },
    spacing: { before: 28, after: 58, line: 250 },
    children: [new TextRun({ text: r, font: FONT, size: 18.5, color: C.slate })],
  })));

  const doc = new Document({
    creator: 'Muhammad Abdullah Ajaz (70206685)',
    title: 'LHPK 6017 Project Initiation Document — BillSense',
    styles: { default: { document: { run: { font: FONT, size: 21, color: C.slate } } } },
    sections: [{
      properties: {
        titlePage: true,
        page: {
          size: { width: convertInchesToTwip(8.27), height: convertInchesToTwip(11.69) },
          margin: { top: convertInchesToTwip(0.7), bottom: convertInchesToTwip(0.7), left: convertInchesToTwip(0.7), right: convertInchesToTwip(0.7) },
        },
      },
      headers: {
        default: new Header({
          children: [new Paragraph({
            alignment: AlignmentType.RIGHT,
            border: { bottom: { style: BorderStyle.SINGLE, size: 6, color: C.teal } },
            spacing: { after: 55 },
            children: [new TextRun({ text: 'LHPK 6017 Computing Project  |  02 Project Initiation Document  |  Muhammad Abdullah Ajaz (70206685)', font: FONT, size: 17, italics: true, color: C.muted })],
          })],
        }),
        first: new Header({ children: [] }),
      },
      footers: {
        default: new Footer({
          children: [new Paragraph({
            alignment: AlignmentType.CENTER,
            border: { top: { style: BorderStyle.SINGLE, size: 6, color: C.border } },
            spacing: { before: 55 },
            children: [
              new TextRun({ text: 'BillSense Project Initiation (30 October 2026)  •  Muhammad Abdullah Ajaz (70206685)  •  Page ', font: FONT, size: 17, color: C.muted }),
              new TextRun({ children: [PageNumber.CURRENT], font: FONT, size: 17, bold: true, color: C.navy }),
              new TextRun({ text: ' of ', font: FONT, size: 17, color: C.muted }),
              new TextRun({ children: [PageNumber.TOTAL_PAGES], font: FONT, size: 17, bold: true, color: C.navy }),
            ],
          })],
        }),
        first: new Footer({ children: [] }),
      },
      children: els,
    }],
  });

  const outDocx = path.join(DOCS_DIR, 'LHPK6017_Project_Initiation_Muhammad_Abdullah_Ajaz.docx');
  const buf = await Packer.toBuffer(doc);
  fs.writeFileSync(outDocx, buf);
  console.log('INITIATION_DOCX_CREATED:', outDocx, `(${(buf.length / 1024).toFixed(1)} KB)`);

  const imgUrl = (fp) => 'file:///' + fp.replace(/\\/g, '/');
  const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const tblHtml = (hdrs, rows) => `<table><tr>${hdrs.map(h => `<th>${esc(h)}</th>`).join('')}</tr>${rows.map(r => `<tr>${r.map((c, i) => `<td>${i === 0 ? `<b>${esc(c)}</b>` : esc(c)}</td>`).join('')}</tr>`).join('')}</table>`;

  const html = `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><style>
    @page { size: A4; margin: 13mm 14mm; }
    body { font-family: 'Segoe UI', Calibri, Arial, sans-serif; color: #1E293B; font-size: 9.5pt; line-height: 1.44; }
    .cover { background: #0F2C59; color: #fff; padding: 20px 22px; border-top: 6px solid #0F766E; border-bottom: 8px solid #F59E0B; border-radius: 8px; margin-bottom: 14px; }
    .cover h1 { font-size: 19pt; margin: 6px 0 8px; }
    .sec { background: #1D4E89; color: #fff; padding: 8px 14px; border-bottom: 4px solid #F59E0B; border-radius: 6px; margin: 14px 0 9px; page-break-after: avoid; }
    .sec small { color: #FEF3C7; font-weight: 700; display: block; font-size: 8.2pt; }
    .sec h2 { margin: 2px 0 0; font-size: 12.6pt; }
    h3 { color: #1D4E89; border-bottom: 1.5px solid #0F766E; padding-bottom: 3px; margin: 11px 0 6px; font-size: 10.4pt; page-break-after: avoid; }
    table { width: 100%; border-collapse: collapse; margin: 6px 0 10px; font-size: 8.2pt; }
    th { background: #1D4E89; color: #fff; padding: 5px 6px; text-align: left; border: 1px solid #CBD5E1; }
    td { padding: 4.5px 6px; border: 1px solid #CBD5E1; vertical-align: top; }
    tr:nth-child(even) td { background: #F8FAFC; }
    .fig { text-align: center; margin: 8px 0 11px; page-break-inside: avoid; }
    .fig img { max-width: 100%; border: 1px solid #CBD5E1; border-radius: 6px; }
    .cap { font-size: 8.3pt; color: #0F766E; font-style: italic; font-weight: 700; margin-top: 4px; }
    .pb { page-break-before: always; }
    ul { margin: 5px 0 8px 18px; } li { margin-bottom: 4px; text-align: justify; }
    p { text-align: justify; margin: 4px 0 8px; }
    .refs li { list-style: none; text-indent: -18px; margin-left: 18px; font-size: 8.2pt; }
  </style></head><body>
    <div class="cover">
      <div style="color:#FEF3C7;font-weight:800;font-size:9pt;">LHPK 6017 COMPUTING PROJECT (40 CREDITS) • 02 PROJECT INITIATION DOCUMENT</div>
      <h1>BillSense: Household Utility Tracker, Bill Predictor, and Carbon Savings Analyser</h1>
      <div style="color:#DBEAFE;font-size:9.5pt;">Project Vision • Background Literature • Existing Tools Comparison • SMART Objectives &amp; Verification Plan • Risk Register &amp; Agile Delivery Plan</div>
    </div>
    ${tblHtml(['Project Field', 'LHPK 6017 Initiation Details'], META)}

    <div class="pb"></div>
    <div class="sec"><small>SECTION 1 • BACKGROUND CONTEXT, LITERATURE REVIEW &amp; EXISTING TOOLS</small><h2>Problem Statement, Project Vision &amp; Literature Review</h2></div>
    <h3>1.1 Problem Statement and Vision</h3>
    <p>Many households experience unexpected monthly electricity and gas bills because meter usage is rarely checked mid-month and supplier statements arrive only after the billing cycle ends. BillSense is a proposed web application allowing households and students in shared flats to log electricity (kWh) and gas (m&sup3;) readings manually (or later via optional local browser OCR), estimate upcoming 30-day bills under editable progressive tariff slabs, spot unusual usage spikes or budget/slab crossings early, compare consumption against anonymised household-size tiers (1–2, 3–4, 5+), and review estimated cash and kg CO<sub>2</sub> savings.</p>
    <h3>1.2 Background Literature Review</h3>
    <ul>
      <li><b>Direct Energy Feedback (Darby, 2006; Fischer, 2008):</b> Darby (2006) reported 5–15% electricity reductions from timely household feedback; Fischer (2008) reviewed 26 projects and highlighted frequent, interactive comparisons as the most effective design.</li>
      <li><b>Feedback Meta-Reviews (Ehrhardt-Martinez et al., 2010; Faruqui et al., 2010):</b> Across 57 programmes, Ehrhardt-Martinez et al. (2010) observed 4–12% savings with cost-based feedback; Faruqui et al. (2010) found ~7% average conservation across 12 utility pilots.</li>
      <li><b>Peer Norms (Allcott, 2011):</b> Across 600,000 homes, peer comparisons achieved ~2% sustained reductions, motivating BillSense’s address-free household-size tier averages.</li>
      <li><b>Forecast Evaluation (Hyndman &amp; Athanasopoulos, 2021):</b> Supports benchmarking baseline linear forecasts against adaptive weighted averages using MAE, RMSE, and MAPE across multiple series.</li>
      <li><b>Local OCR, Usability &amp; Ethics (Smith, 2007; Brooke, 1996; ICO, 2024; BCS, 2022):</b> Local WebAssembly Tesseract avoids uploading meter photos (ICO, 2024), clear estimate disclaimers follow BCS (2022), and final usability uses Brooke’s (1996) SUS &ge; 75 benchmark.</li>
    </ul>
    <h3>1.3 Comparison with Existing Utility Tracking Options</h3>
    ${tblHtml(COMP_HEADERS, COMP_ROWS)}

    <div class="pb"></div>
    <div class="sec"><small>SECTION 2 • MEASURABLE TARGETS, TECHNOLOGY STACK &amp; SCOPE BOUNDARIES</small><h2>SMART Objectives, Verification Plan &amp; Controlled Scope</h2></div>
    <h3>2.1 SMART Objectives and Verification Evidence</h3>
    ${tblHtml(SMART_HEADERS, SMART_ROWS)}
    <h3>2.2 Target Stack &amp; Controlled Scope</h3>
    <ul>
      <li><b>Target Stack:</b> React + Vite frontend, Node.js + Express REST API, MongoDB Atlas + Mongoose persistence, local Canvas + Tesseract.js OCR, Node test runner / Vitest, and GitHub Actions CI. Semester 1 builds core backend logic and an in-memory API/HTML prototype first before MongoDB/React migration in Sprint 3.</li>
      <li><b>Out-of-Scope (Preventing Scope Creep):</b> IoT hardware clamps, scraping utility portals, native mobile binaries, payment processing, and collecting home street addresses, national IDs, or physical meter serial numbers.</li>
    </ul>

    <div class="pb"></div>
    <div class="sec"><small>SECTION 3 • QUANTIFIED RISKS, ETHICS &amp; HIGH-LEVEL DELIVERY PLAN</small><h2>Risk Register, LSEPI &amp; Agile Delivery Plan</h2></div>
    <h3>3.1 Risk Register (Probability, Impact, Score &amp; Mitigation Owner)</h3>
    ${tblHtml(RISK_HEADERS, RISK_ROWS)}
    <h3>3.2 Legal, Social, Ethical &amp; Professional Issues (LSEPI)</h3>
    <p>BillSense follows UK GDPR data minimisation (ICO, 2024) by avoiding addresses, national IDs, and meter serials, keeping OCR images in local browser memory, and supporting account deletion. Forecast outputs include a clear estimate disclaimer (BCS, 2022). Sprint 8 UAT (5–10 volunteers) will only start after supervisor/institutional ethics approval is granted.</p>
    <h3>3.3 High-Level Agile Delivery Plan</h3>
    <div class="fig"><img src="${imgUrl(path.join(DIAG_DIR, 'gantt-chart.png'))}"/><div class="cap">Figure 1: BillSense High-Level Agile Delivery Plan and LHPK 6017 Milestones (Oct 2026 – May 2027).</div></div>
    <h3>3.4 References (Harvard Style)</h3>
    <ul class="refs">${REFS.map(r => `<li>${esc(r)}</li>`).join('')}</ul>
  </body></html>`;

  const tmpHtml = path.join(ROOT, 'scripts', '_init_pdf.html');
  fs.writeFileSync(tmpHtml, html, 'utf8');
  const outPdf = path.join(DOCS_DIR, 'LHPK6017_Project_Initiation_Muhammad_Abdullah_Ajaz.pdf');
  execFileSync(EDGE_PATH, [
    '--headless', '--disable-gpu', '--no-sandbox',
    `--user-data-dir=${USER_DATA_DIR}`,
    `--print-to-pdf=${outPdf}`,
    '--no-pdf-header-footer',
    'file:///' + tmpHtml.replace(/\\/g, '/'),
  ], { stdio: 'pipe', timeout: 60000 });
  fs.unlinkSync(tmpHtml);
  fs.rmSync(USER_DATA_DIR, { recursive: true, force: true });
  console.log('INITIATION_PDF_CREATED:', outPdf, `(${(fs.statSync(outPdf).size / 1024).toFixed(1)} KB)`);
}

build().catch(e => { console.error(e); process.exit(1); });
