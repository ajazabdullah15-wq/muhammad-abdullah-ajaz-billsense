const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const ROOT = path.join(__dirname, '..');
const DIAG_DIR = path.join(ROOT, 'docs', 'diagrams');
const OUT_DIR = path.join(ROOT, 'docs', 'showcase', 'poster_cards');
const EDGE_PATH = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const USER_DATA_DIR = path.join(ROOT, 'scripts', '_edgeprof');

fs.mkdirSync(OUT_DIR, { recursive: true });
const dashImgB64 = 'data:image/png;base64,' + fs.readFileSync(path.join(DIAG_DIR, 'prototype-dashboard.png')).toString('base64');

const SHARED_CSS = `
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body {
    font-family: 'Segoe UI', 'Calibri', Arial, sans-serif;
    background: linear-gradient(135deg, #0B192C 0%, #102A43 100%);
    padding: 26px;
    color: #0F172A;
    -webkit-font-smoothing: antialiased;
  }
  .card {
    background: #FFFFFF;
    border-radius: 18px;
    border: 2px solid rgba(94,234,212,0.55);
    box-shadow: 0 18px 40px rgba(0, 0, 0, 0.35);
    overflow: hidden;
    display: flex; flex-direction: column;
    height: 100%;
  }
  .ch {
    padding: 15px 24px;
    display: flex; align-items: center; justify-content: space-between;
    font-size: 20px; font-weight: 900; letter-spacing: 0.4px; color: #fff;
    border-bottom: 4px solid #F59E0B;
  }
  .ch .left { display: flex; align-items: center; gap: 12px; }
  .ch .num {
    background: rgba(255,255,255,0.2); border: 1.5px solid rgba(255,255,255,0.45);
    padding: 2px 11px; border-radius: 8px; font-size: 18px; color: #FEF3C7;
  }
  .ch .brand { font-size: 13px; font-weight: 700; color: #DBEAFE; }
  .ch.navy { background: linear-gradient(90deg, #0F2C59, #1D4E89); }
  .ch.teal { background: linear-gradient(90deg, #0F766E, #14B8A6); }
  .ch.amb  { background: linear-gradient(90deg, #B45309, #D97706); }
  .ch.purp { background: linear-gradient(90deg, #4C1D95, #6D28D9); }
  .cb { padding: 24px 28px; font-size: 17px; line-height: 1.55; color: #334155; flex: 1; display: flex; flex-direction: column; justify-content: center; }
  .foot { background: #0A1E3F; color: #CBD5E1; padding: 9px 24px; font-size: 12px; display: flex; justify-content: space-between; font-weight: 700; }
  .foot b { color: #FEF3C7; }

  .prob-split { display: grid; grid-template-columns: 1fr 220px; gap: 24px; align-items: center; }
  .big-stat { background: linear-gradient(145deg, #FEF2F2, #FEE2E2); border: 2.5px solid #EF4444; border-radius: 16px; padding: 22px 16px; text-align: center; }
  .big-stat b { display: block; font-size: 42px; font-weight: 900; color: #B91C1C; line-height: 1.1; }
  .big-stat span { font-size: 14px; font-weight: 800; color: #7F1D1D; display: block; margin-top: 8px; line-height: 1.35; }

  .usp-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
  .usp { background: #F8FAFC; border: 1.5px solid #CBD5E1; border-left: 6px solid #0F766E; border-radius: 12px; padding: 16px 18px; }
  .usp.u2 { border-left-color: #DC2626; }
  .usp.u3 { border-left-color: #1D4E89; }
  .usp.u4 { border-left-color: #D97706; }
  .usp b { display: block; font-size: 18px; color: #0F172A; margin-bottom: 6px; }
  .usp p { font-size: 15px; color: #475569; line-height: 1.45; }

  .obj-item { display: flex; align-items: flex-start; gap: 14px; margin-bottom: 13px; font-size: 16.2px; line-height: 1.45; }
  .obj-item:last-child { margin-bottom: 0; }
  .obadge { background: #1D4E89; color: #fff; font-weight: 900; font-size: 13.5px; padding: 4px 11px; border-radius: 8px; flex-shrink: 0; margin-top: 2px; }

  .proto-frame { border: 2.5px solid #1D4E89; border-radius: 12px; overflow: hidden; box-shadow: 0 8px 22px rgba(15,44,89,0.16); background: #0F172A; }
  .proto-frame img { width: 100%; display: block; }
  .kpi-row { display: grid; grid-template-columns: repeat(4, 1fr); gap: 14px; margin-top: 16px; }
  .kpi { border-radius: 12px; padding: 13px 10px; text-align: center; background: linear-gradient(180deg, #FFFFFF, #F0FDFA); border: 2px solid #0F766E; }
  .kpi.k1 { background: linear-gradient(180deg, #FFFDFD, #FEF2F2); border-color: #DC2626; }
  .kpi.k2 { background: linear-gradient(180deg, #FFFFFF, #EFF6FF); border-color: #1D4E89; }
  .kpi.k4 { background: linear-gradient(180deg, #FFFFFF, #F5F3FF); border-color: #6D28D9; }
  .kpi .v { font-size: 26px; font-weight: 900; color: #0F766E; line-height: 1.15; }
  .kpi.k1 .v { color: #B91C1C; } .kpi.k2 .v { color: #1D4E89; } .kpi.k4 .v { color: #5B21B6; }
  .kpi .l { font-size: 12.5px; font-weight: 800; color: #475569; margin-top: 4px; }

  .arch-flow { display: grid; grid-template-columns: 1fr 44px 1fr 44px 1fr; align-items: stretch; gap: 6px; }
  .tier { border-radius: 14px; padding: 20px 16px; text-align: center; border: 2.5px solid #1D4E89; background: linear-gradient(180deg, #EFF6FF, #FFFFFF); }
  .tier.t2 { border-color: #0F766E; background: linear-gradient(180deg, #F0FDFA, #FFFFFF); }
  .tier.t3 { border-color: #6D28D9; background: linear-gradient(180deg, #F5F3FF, #FFFFFF); }
  .tier .ic { font-size: 36px; margin-bottom: 8px; }
  .tier b { display: block; font-size: 17px; color: #0F172A; margin-bottom: 8px; }
  .tier p { font-size: 14.5px; color: #475569; line-height: 1.45; }
  .arrow { display: flex; align-items: center; justify-content: center; font-size: 32px; font-weight: 900; color: #0F766E; }

  .step-row { display: flex; align-items: center; gap: 15px; margin-bottom: 13px; }
  .step-row:last-child { margin-bottom: 0; }
  .sdot { width: 92px; text-align: center; padding: 6px 0; border-radius: 9px; font-size: 14px; font-weight: 900; color: #fff; flex-shrink: 0; }
  .stxt { font-size: 15.8px; color: #334155; line-height: 1.42; }
  .stxt b { color: #0F172A; }

  .ethics-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
  .eth { background: #FFFBEB; border: 2px solid #F59E0B; border-radius: 12px; padding: 16px 18px; font-size: 15px; color: #78350F; line-height: 1.45; }
  .eth b { display: block; color: #92400E; font-size: 17px; margin-bottom: 5px; }
`;

function wrap(num, title, cls, innerHtml) {
  return `<!DOCTYPE html><html><head><meta charset="utf-8"><style>${SHARED_CSS}</style></head><body>
    <div class="card">
      <div class="ch ${cls}">
        <div class="left"><span class="num">${num}</span><span>${title}</span></div>
        <span class="brand">BillSense • LHPK 6017</span>
      </div>
      <div class="cb">${innerHtml}</div>
      <div class="foot">
        <span><b>BillSense:</b> Intelligent Household Utility Tracker, Bill Predictor &amp; Carbon Analyser</span>
        <span>Muhammad Abdullah Ajaz (ID: 70206685)</span>
      </div>
    </div>
  </body></html>`;
}

const cards = [
  {
    file: '01_Problem_and_Rationale.png', w: 1120, h: 430,
    html: wrap('01', 'PROBLEM & RESEARCH RATIONALE', 'navy', `
      <div class="prob-split">
        <div style="font-size:18px;line-height:1.6;">
          Urban households face sudden monthly utility bill shocks because meters are rarely checked mid-cycle and utility statements arrive only <b>after</b> crossing costly tariff slabs. Providing timely, intelligible feedback paired with social norms cuts household energy use measurably (Darby, 2006; Allcott, 2011).
        </div>
        <div class="big-stat">
          <b>5%–15%</b>
          <span>Proven Energy Cut via Timely Feedback (Darby, 2006)</span>
        </div>
      </div>
    `)
  },
  {
    file: '02_What_Makes_BillSense_Unique.png', w: 1120, h: 520,
    html: wrap('02', 'WHAT MAKES BILLSENSE UNIQUE?', 'amb', `
      <div class="usp-grid">
        <div class="usp u2"><b>⚡ Slab-Cliff Alerts</b><p>Warns households mid-month <i>before</i> crossing expensive PKR 52/unit Slab 4.</p></div>
        <div class="usp"><b>💷 £0 Zero Hardware</b><p>Works on any standard home meter — no £150+ IoT smart meter needed.</p></div>
        <div class="usp u3"><b>🔒 Local Browser OCR</b><p>Tesseract.js runs on-device; meter photos never touch cloud servers.</p></div>
        <div class="usp u4"><b>🌱 Cash + CO₂ Norms</b><p>Benchmarks against anonymised peers showing PKR &amp; kg CO₂ saved.</p></div>
      </div>
    `)
  },
  {
    file: '03_SMART_Measurable_Objectives.png', w: 1120, h: 540,
    html: wrap('03', 'SMART MEASURABLE OBJECTIVES', 'teal', `
      <div class="obj-item"><span class="obadge">OBJ-1</span><div><b>Multi-Tier Web App:</b> Secure React/Node/MongoDB CRUD + progressive tariffs (<b>≥80% test coverage</b>).</div></div>
      <div class="obj-item"><span class="obadge">OBJ-2</span><div><b>Forecasting Engine:</b> Linear &amp; weighted recent-day regression achieving <b>MAPE ≤ 10%</b>.</div></div>
      <div class="obj-item"><span class="obadge">OBJ-3</span><div><b>Peer &amp; CO₂ Analytics:</b> Anonymised size tiers (1–2, 3–4, 5+) quantifying <b>cash &amp; kg CO₂ savings</b>.</div></div>
      <div class="obj-item"><span class="obadge">OBJ-4</span><div><b>Optional Privacy OCR:</b> Client-side Tesseract.js (<b>≥85% accuracy</b>) + mandatory manual edit box.</div></div>
      <div class="obj-item"><span class="obadge">OBJ-5</span><div><b>Empirical UAT:</b> 5–10 household testers completing tasks in <b>&lt;2 min</b> with mean <b>SUS ≥ 75</b>.</div></div>
    `)
  },
  {
    file: '04_Interactive_Prototype_and_PoC_Results.png', w: 1240, h: 990,
    html: wrap('04', 'INTERACTIVE PROTOTYPE & VERIFIED SPRINT ZERO PoC RESULTS', 'teal', `
      <div class="proto-frame"><img src="${dashImgB64}" alt="BillSense Prototype Dashboard" /></div>
      <div class="kpi-row">
        <div class="kpi k1"><div class="v">PKR 18,189</div><div class="l">Projected 30-Day Bill (467.1 kWh)</div></div>
        <div class="kpi k2"><div class="v">3.39% MAPE</div><div class="l">PoC Error (Target ≤ 10%)</div></div>
        <div class="kpi"><div class="v">36.58 kg CO₂</div><div class="l">Monthly Carbon Savings</div></div>
        <div class="kpi k4"><div class="v">5 / 5 Passed</div><div class="l">Automated Unit Test Suite</div></div>
      </div>
    `)
  },
  {
    file: '05_Multi_Tier_Architecture_and_Privacy.png', w: 1180, h: 490,
    html: wrap('05', 'MULTI-TIER ARCHITECTURE & PRIVACY BOUNDARY (DRY • YAGNI • SOLID)', 'navy', `
      <div class="arch-flow">
        <div class="tier">
          <div class="ic">💻</div>
          <b>1. Client (React + Vite)</b>
          <p>Responsive UI, Chart.js slab trajectories &amp; <b>Local Tesseract.js OCR</b> (images discarded in RAM).</p>
        </div>
        <div class="arrow">⇄</div>
        <div class="tier t2">
          <div class="ic">⚙️</div>
          <b>2. API (Node + Express)</b>
          <p>JWT/bcrypt Auth, Layered MVC, Regression Forecaster, Tariff Slabs &amp; Peer CO₂ Service.</p>
        </div>
        <div class="arrow">⇄</div>
        <div class="tier t3">
          <div class="ic">🗄️</div>
          <b>3. Data (MongoDB)</b>
          <p>Users, MeterReadings, Editable TariffConfigs &amp; <b>AnonymisedBenchmarks</b> (no addresses).</p>
        </div>
      </div>
    `)
  },
  {
    file: '06_Agile_Scrum_Roadmap.png', w: 1120, h: 520,
    html: wrap('06', 'AGILE SCRUM ROADMAP (OCT 2026 – MAY 2027)', 'purp', `
      <div class="step-row"><span class="sdot" style="background:#16A34A;">S0–S1 ✓</span><div class="stxt"><b>Done:</b> Initiation PDF, GitHub repo, PoC engine (5/5 tests), JWT Auth &amp; MongoDB schema.</div></div>
      <div class="step-row"><span class="sdot" style="background:#D97706;">S2 ● NOW</span><div class="stxt"><b>Stand-Up:</b> Meter CRUD, interactive browser prototype, architecture review &amp; poster draft.</div></div>
      <div class="step-row"><span class="sdot" style="background:#0F766E;">S3–S4</span><div class="stxt"><b>Jan–Feb:</b> Weighted vs. linear regression, confidence bands, Chart.js alerts &amp; tariff UI.</div></div>
      <div class="step-row"><span class="sdot" style="background:#1D4E89;">S5–S6</span><div class="stxt"><b>Feb–Mar:</b> Anonymised peer engine, CO₂ tips, local Tesseract.js OCR &amp; Final Poster (12 Mar).</div></div>
      <div class="step-row"><span class="sdot" style="background:#991B1B;">S7–S10</span><div class="stxt"><b>Mar–May:</b> ≥80% CI tests, multi-month MAPE, 5–10 user SUS study, 10k report, Video &amp; Viva.</div></div>
    `)
  },
  {
    file: '07_Risk_Mitigation_and_LSEP_Ethics.png', w: 1120, h: 520,
    html: wrap('07', 'RISK MITIGATION & LSEP / BCS ETHICS', 'amb', `
      <div class="ethics-grid">
        <div class="eth"><b>📷 OCR Glare Guard</b>Canvas greyscale/contrast filter + mandatory editable box + manual primary input.</div>
        <div class="eth"><b>📈 Seasonal Spikes</b>Weighted recent-day regression + Low / Expected / High confidence band.</div>
        <div class="eth"><b>🛡️ UK GDPR Minimisation</b>Zero home addresses, national IDs, or meter serials; self-service account erasure.</div>
        <div class="eth"><b>⚖️ BCS Transparency</b>Informed consent UAT (P1–P10) &amp; explicit "Base Estimate" billing disclaimer.</div>
      </div>
    `)
  },
  {
    file: '08_Conclusions_and_References.png', w: 1120, h: 430,
    html: wrap('08', 'CONCLUSIONS & KEY REFERENCES', 'navy', `
      <p style="font-size:18px;line-height:1.6;">
        <b>BillSense</b> demonstrates how disciplined full-stack software engineering, explainable tariff forecasting, and privacy-first browser OCR can empower ordinary households to prevent monthly bill shocks and reduce carbon footprints at <b>£0 deployment cost</b>.
      </p>
      <div style="background:#F1F5F9;border-radius:10px;padding:13px 16px;font-size:14px;color:#475569;line-height:1.5;border-left:5px solid #1D4E89;margin-top:16px;">
        <b>Key Literature:</b> Allcott, H. (2011) <i>J. Public Econ.</i>, 95(9–10); BCS (2022) <i>Code of Conduct</i>; Brooke, J. (1996) <i>SUS</i>; Darby, S. (2006) <i>Oxford ECI</i>; ICO (2024) <i>UK GDPR</i>; Smith, R. (2007) <i>Tesseract OCR</i>.
      </div>
    `)
  }
];

for (const c of cards) {
  const out = path.join(OUT_DIR, c.file);
  const tmp = out.replace(/\.png$/, '.html');
  fs.writeFileSync(tmp, c.html, 'utf8');
  execFileSync(EDGE_PATH, [
    '--headless', '--disable-gpu', '--no-sandbox',
    '--force-device-scale-factor=2',
    `--user-data-dir=${USER_DATA_DIR}`,
    `--screenshot=${out}`,
    `--window-size=${c.w},${c.h}`,
    '--hide-scrollbars',
    'file:///' + tmp.replace(/\\/g, '/')
  ], { stdio: 'pipe' });
  fs.unlinkSync(tmp);
  console.log('CARD_CREATED:', c.file, `(${(fs.statSync(out).size / 1024).toFixed(1)} KB)`);
}
console.log('ALL_8_CARDS_DONE');
