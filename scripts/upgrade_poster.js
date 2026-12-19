const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const ROOT = path.join(__dirname, '..');
const DIAG_DIR = path.join(ROOT, 'docs', 'diagrams');
const SHOW_DIR = path.join(ROOT, 'docs', 'showcase');
const EDGE_PATH = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const USER_DATA_DIR = path.join(ROOT, 'scripts', '_edgeprof');

const dashImgB64 = 'data:image/png;base64,' + fs.readFileSync(path.join(DIAG_DIR, 'prototype-dashboard.png')).toString('base64');

const posterHtml = `<!DOCTYPE html><html><head><meta charset="utf-8"><style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body {
    width: 1920px; height: 1080px;
    font-family: 'Segoe UI', 'Calibri', Arial, sans-serif;
    background: linear-gradient(135deg, #0B192C 0%, #102A43 100%);
    padding: 20px;
    color: #0F172A;
    -webkit-font-smoothing: antialiased;
  }
  .canvas {
    width: 100%; height: 100%;
    background: #F4F7FB;
    border-radius: 20px;
    overflow: hidden;
    display: flex; flex-direction: column;
    box-shadow: 0 20px 50px rgba(0,0,0,0.45);
    border: 2px solid rgba(94,234,212,0.45);
  }

  /* HERO BANNER */
  .hero {
    background: linear-gradient(115deg, #0A1E3F 0%, #16407A 50%, #0D6E6E 100%);
    color: #fff;
    padding: 22px 34px 20px;
    display: flex; justify-content: space-between; align-items: center;
    position: relative; overflow: hidden;
    border-bottom: 5px solid #F59E0B;
  }
  .hero-bg-svg { position: absolute; right: 260px; top: -20px; opacity: 0.11; pointer-events: none; }
  .brand-row { display: flex; align-items: center; gap: 18px; position: relative; z-index: 2; }
  .logo-badge {
    width: 72px; height: 72px; border-radius: 18px;
    background: linear-gradient(145deg, #14B8A6, #0F766E);
    border: 2.5px solid #FEF3C7;
    display: flex; align-items: center; justify-content: center;
    box-shadow: 0 8px 20px rgba(0,0,0,0.28);
    flex-shrink: 0;
  }
  .pill-top {
    display: inline-block; background: linear-gradient(90deg, #F59E0B, #FBBF24);
    color: #0F172A; font-size: 12px; font-weight: 900; letter-spacing: 1px;
    padding: 3px 14px; border-radius: 20px; margin-bottom: 6px;
  }
  .hero h1 { font-size: 36px; font-weight: 900; line-height: 1.12; letter-spacing: -0.3px; }
  .hero h1 span { color: #5EEAD4; }
  .hero-sub { font-size: 16px; color: #DBEAFE; margin-top: 5px; font-weight: 500; }

  .author-card {
    background: rgba(10, 25, 47, 0.58);
    backdrop-filter: blur(6px);
    border: 1.5px solid rgba(254, 243, 199, 0.35);
    border-radius: 14px; padding: 13px 20px;
    text-align: right; min-width: 410px; position: relative; z-index: 2;
  }
  .author-card .name { font-size: 19px; font-weight: 900; color: #FEF3C7; }
  .author-card .id { font-size: 13.5px; font-weight: 800; color: #5EEAD4; margin-top: 2px; }
  .author-card .sup { font-size: 12.5px; color: #E2E8F0; margin-top: 5px; line-height: 1.45; }

  /* MAIN 3-COLUMN LAYOUT */
  .grid {
    display: grid;
    grid-template-columns: 0.92fr 1.28fr 0.92fr;
    gap: 18px;
    padding: 18px 24px 14px;
    flex: 1;
  }
  .col { display: flex; flex-direction: column; gap: 14px; }

  .card {
    background: #FFFFFF;
    border-radius: 14px;
    border: 1.5px solid #D5E0EC;
    box-shadow: 0 6px 18px rgba(15, 44, 89, 0.06);
    overflow: hidden;
    display: flex; flex-direction: column;
  }
  .ch {
    padding: 9px 16px;
    display: flex; align-items: center; gap: 9px;
    font-size: 14.5px; font-weight: 900; letter-spacing: 0.4px; color: #fff;
  }
  .ch.navy { background: linear-gradient(90deg, #0F2C59, #1D4E89); }
  .ch.teal { background: linear-gradient(90deg, #0F766E, #14B8A6); }
  .ch.amb  { background: linear-gradient(90deg, #B45309, #D97706); }
  .ch.purp { background: linear-gradient(90deg, #4C1D95, #6D28D9); }
  .cb { padding: 13px 16px; font-size: 13.2px; line-height: 1.48; color: #334155; flex: 1; }

  /* STAT CALLOUT STRIP */
  .prob-split { display: grid; grid-template-columns: 1fr 122px; gap: 12px; align-items: center; }
  .big-stat {
    background: linear-gradient(145deg, #FEF2F2, #FEE2E2);
    border: 2px solid #EF4444; border-radius: 12px;
    padding: 10px 8px; text-align: center;
  }
  .big-stat b { display: block; font-size: 24px; font-weight: 900; color: #B91C1C; line-height: 1.1; }
  .big-stat span { font-size: 10.5px; font-weight: 800; color: #7F1D1D; display: block; margin-top: 3px; }

  /* USP ICON TILES */
  .usp-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
  .usp {
    background: #F8FAFC; border: 1.5px solid #E2E8F0; border-left: 4px solid #0F766E;
    border-radius: 10px; padding: 9px 11px;
  }
  .usp.u2 { border-left-color: #DC2626; }
  .usp.u3 { border-left-color: #1D4E89; }
  .usp.u4 { border-left-color: #D97706; }
  .usp b { display: block; font-size: 12.8px; color: #0F172A; margin-bottom: 3px; }
  .usp p { font-size: 11.6px; color: #475569; line-height: 1.38; }

  /* SMART OBJ LIST */
  .obj-item {
    display: flex; align-items: flex-start; gap: 9px; margin-bottom: 7px; font-size: 12.2px; line-height: 1.38;
  }
  .obj-item:last-child { margin-bottom: 0; }
  .obadge {
    background: #1D4E89; color: #fff; font-weight: 900; font-size: 10.5px;
    padding: 2px 7px; border-radius: 6px; flex-shrink: 0; margin-top: 1px;
  }

  /* CENTERPIECE PROTOTYPE FRAME */
  .proto-frame {
    border: 2px solid #1D4E89; border-radius: 11px; overflow: hidden;
    box-shadow: 0 8px 22px rgba(15,44,89,0.14);
    background: #0F172A;
  }
  .proto-frame img { width: 100%; display: block; }

  /* KPI RIBBON */
  .kpi-row { display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; margin-top: 12px; }
  .kpi {
    border-radius: 11px; padding: 10px 8px; text-align: center;
    background: linear-gradient(180deg, #FFFFFF, #F0FDFA);
    border: 1.5px solid #0F766E;
    box-shadow: 0 4px 10px rgba(15,118,110,0.08);
  }
  .kpi.k1 { background: linear-gradient(180deg, #FFFDFD, #FEF2F2); border-color: #DC2626; }
  .kpi.k2 { background: linear-gradient(180deg, #FFFFFF, #EFF6FF); border-color: #1D4E89; }
  .kpi.k4 { background: linear-gradient(180deg, #FFFFFF, #F5F3FF); border-color: #6D28D9; }
  .kpi .v { font-size: 21px; font-weight: 900; color: #0F766E; line-height: 1.15; }
  .kpi.k1 .v { color: #B91C1C; }
  .kpi.k2 .v { color: #1D4E89; }
  .kpi.k4 .v { color: #5B21B6; }
  .kpi .l { font-size: 10.5px; font-weight: 800; color: #475569; margin-top: 3px; }

  /* 3-TIER ARCHITECTURE FLOW */
  .arch-flow { display: grid; grid-template-columns: 1fr 28px 1fr 28px 1fr; align-items: stretch; gap: 4px; }
  .tier {
    border-radius: 10px; padding: 10px 10px; text-align: center;
    border: 2px solid #1D4E89; background: linear-gradient(180deg, #EFF6FF, #FFFFFF);
  }
  .tier.t2 { border-color: #0F766E; background: linear-gradient(180deg, #F0FDFA, #FFFFFF); }
  .tier.t3 { border-color: #6D28D9; background: linear-gradient(180deg, #F5F3FF, #FFFFFF); }
  .tier .ic { font-size: 20px; margin-bottom: 3px; }
  .tier b { display: block; font-size: 12.2px; color: #0F172A; margin-bottom: 3px; }
  .tier p { font-size: 11px; color: #475569; line-height: 1.35; }
  .arrow { display: flex; align-items: center; justify-content: center; font-size: 20px; font-weight: 900; color: #0F766E; }

  /* ROADMAP TIMELINE */
  .step-row { display: flex; align-items: center; gap: 10px; margin-bottom: 8px; }
  .step-row:last-child { margin-bottom: 0; }
  .sdot {
    width: 64px; text-align: center; padding: 4px 0; border-radius: 7px;
    font-size: 11px; font-weight: 900; color: #fff; flex-shrink: 0;
  }
  .stxt { font-size: 12px; color: #334155; line-height: 1.35; }
  .stxt b { color: #0F172A; }

  /* ETHICS SHIELD */
  .ethics-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 9px; }
  .eth { background: #FFFBEB; border: 1.5px solid #F59E0B; border-radius: 9px; padding: 8px 10px; font-size: 11.6px; color: #78350F; line-height: 1.38; }
  .eth b { display: block; color: #92400E; font-size: 12px; margin-bottom: 2px; }

  /* FOOTER */
  .footer {
    background: #0A1E3F; color: #CBD5E1;
    padding: 10px 30px;
    display: flex; justify-content: space-between; align-items: center;
    font-size: 12.5px;
    border-top: 3px solid #14B8A6;
  }
  .footer b { color: #FEF3C7; }
  .footer .kw { color: #5EEAD4; font-weight: 700; }
</style></head><body>
  <div class="canvas">
    <!-- HERO -->
    <div class="hero">
      <svg class="hero-bg-svg" width="520" height="190" viewBox="0 0 520 190">
        <path d="M0,140 Q90,20 190,100 T380,60 T520,120" fill="none" stroke="#5EEAD4" stroke-width="6"/>
        <path d="M0,170 Q110,60 220,130 T420,90 T520,150" fill="none" stroke="#F59E0B" stroke-width="4" stroke-dasharray="10 8"/>
        <circle cx="190" cy="100" r="10" fill="#5EEAD4"/><circle cx="380" cy="60" r="10" fill="#F59E0B"/>
      </svg>
      <div class="brand-row">
        <div class="logo-badge">
          <svg width="44" height="44" viewBox="0 0 44 44" fill="none">
            <path d="M24 4L9 24H21L18 40L35 19H23L24 4Z" fill="#FEF3C7" stroke="#0F2C59" stroke-width="2" stroke-linejoin="round"/>
          </svg>
        </div>
        <div>
          <span class="pill-top">LHPK 6017 COMPUTING PROJECT • BSc (HONS) COMPUTER SCIENCE SHOWCASE</span>
          <h1>Bill<span>Sense</span>: Household Utility Tracker, Bill Predictor &amp; Carbon Analyser</h1>
          <div class="hero-sub">Proactive Mid-Month Progressive Tariff Forecasting • Privacy-First On-Device Browser OCR • Anonymised Peer Energy Benchmarking</div>
        </div>
      </div>
      <div class="author-card">
        <div class="name">Muhammad Abdullah Ajaz</div>
        <div class="id">Student ID: 70206685  •  University of Plymouth Partner</div>
        <div class="sup">Supervisors: <b>Neha Ijaz</b> (Primary) &amp; <b>Muhammad Zafar Iqbal</b><br>GitHub: github.com/ajazabdullah15-wq/muhammad-abdullah-ajaz-billsense</div>
      </div>
    </div>

    <!-- 3-COLUMN BODY -->
    <div class="grid">
      <!-- LEFT COLUMN -->
      <div class="col">
        <div class="card">
          <div class="ch navy"><span>01</span> PROBLEM &amp; RESEARCH RATIONALE</div>
          <div class="cb">
            <div class="prob-split">
              <div>
                Urban households face sudden monthly utility bill shocks because meters are rarely checked mid-cycle and utility statements arrive only <b>after</b> crossing costly tariff slabs. Providing timely, intelligible feedback paired with social norms cuts household energy use measurably (Darby, 2006; Allcott, 2011).
              </div>
              <div class="big-stat">
                <b>5%–15%</b>
                <span>Proven Energy Cut via Timely Feedback (Darby, 2006)</span>
              </div>
            </div>
          </div>
        </div>

        <div class="card">
          <div class="ch amb"><span>02</span> WHAT MAKES BILLSENSE UNIQUE?</div>
          <div class="cb">
            <div class="usp-grid">
              <div class="usp u2"><b>⚡ Slab-Cliff Alerts</b><p>Warns households mid-month <i>before</i> crossing expensive PKR 52/unit Slab 4.</p></div>
              <div class="usp"><b>💷 £0 Zero Hardware</b><p>Works on any standard home meter — no £150+ IoT smart meter needed.</p></div>
              <div class="usp u3"><b>🔒 Local Browser OCR</b><p>Tesseract.js runs on-device; meter photos never touch cloud servers.</p></div>
              <div class="usp u4"><b>🌱 Cash + CO₂ Norms</b><p>Benchmarks against anonymised peers showing PKR &amp; kg CO₂ saved.</p></div>
            </div>
          </div>
        </div>

        <div class="card" style="flex:1;">
          <div class="ch teal"><span>03</span> SMART MEASURABLE OBJECTIVES</div>
          <div class="cb">
            <div class="obj-item"><span class="obadge">OBJ-1</span><div><b>Multi-Tier Web App:</b> Secure React/Node/MongoDB CRUD + progressive tariffs (<b>≥80% test coverage</b>).</div></div>
            <div class="obj-item"><span class="obadge">OBJ-2</span><div><b>Forecasting Engine:</b> Linear &amp; weighted recent-day regression achieving <b>MAPE ≤ 10%</b>.</div></div>
            <div class="obj-item"><span class="obadge">OBJ-3</span><div><b>Peer &amp; CO₂ Analytics:</b> Anonymised size tiers (1–2, 3–4, 5+) quantifying <b>cash &amp; kg CO₂ savings</b>.</div></div>
            <div class="obj-item"><span class="obadge">OBJ-4</span><div><b>Optional Privacy OCR:</b> Client-side Tesseract.js (<b>≥85% accuracy</b>) + mandatory manual edit box.</div></div>
            <div class="obj-item"><span class="obadge">OBJ-5</span><div><b>Empirical UAT:</b> 5–10 household testers completing tasks in <b>&lt;2 min</b> with mean <b>SUS ≥ 75</b>.</div></div>
          </div>
        </div>
      </div>

      <!-- CENTER COLUMN (VISUAL CENTERPIECE) -->
      <div class="col">
        <div class="card" style="flex:1;">
          <div class="ch teal"><span>04</span> INTERACTIVE PROTOTYPE &amp; VERIFIED SPRINT ZERO PoC RESULTS</div>
          <div class="cb" style="display:flex;flex-direction:column;justify-content:space-between;">
            <div class="proto-frame">
              <img src="${dashImgB64}" alt="BillSense Prototype Dashboard" />
            </div>
            <div class="kpi-row">
              <div class="kpi k1"><div class="v">PKR 18,189</div><div class="l">Projected 30-Day Bill (467.1 kWh)</div></div>
              <div class="kpi k2"><div class="v">3.39% MAPE</div><div class="l">PoC Error (Target ≤ 10%)</div></div>
              <div class="kpi"><div class="v">36.58 kg CO₂</div><div class="l">Monthly Carbon Savings</div></div>
              <div class="kpi k4"><div class="v">5 / 5 Passed</div><div class="l">Automated Unit Test Suite</div></div>
            </div>
          </div>
        </div>

        <div class="card">
          <div class="ch navy"><span>05</span> MULTI-TIER ARCHITECTURE &amp; PRIVACY BOUNDARY (DRY • YAGNI • SOLID)</div>
          <div class="cb">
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
          </div>
        </div>
      </div>

      <!-- RIGHT COLUMN -->
      <div class="col">
        <div class="card">
          <div class="ch purp"><span>06</span> AGILE SCRUM ROADMAP (OCT 2026 – MAY 2027)</div>
          <div class="cb">
            <div class="step-row"><span class="sdot" style="background:#16A34A;">S0–S1 ✓</span><div class="stxt"><b>Done:</b> Initiation PDF, GitHub repo, PoC engine (5/5 tests), JWT Auth &amp; MongoDB schema.</div></div>
            <div class="step-row"><span class="sdot" style="background:#D97706;">S2 ● NOW</span><div class="stxt"><b>Stand-Up:</b> Meter CRUD, interactive browser prototype, architecture review &amp; poster draft.</div></div>
            <div class="step-row"><span class="sdot" style="background:#0F766E;">S3–S4</span><div class="stxt"><b>Jan–Feb:</b> Weighted vs. linear regression, confidence bands, Chart.js alerts &amp; tariff UI.</div></div>
            <div class="step-row"><span class="sdot" style="background:#1D4E89;">S5–S6</span><div class="stxt"><b>Feb–Mar:</b> Anonymised peer engine, CO₂ tips, local Tesseract.js OCR &amp; Final Poster (12 Mar).</div></div>
            <div class="step-row"><span class="sdot" style="background:#991B1B;">S7–S10</span><div class="stxt"><b>Mar–May:</b> ≥80% CI tests, multi-month MAPE, 5–10 user SUS study, 10k report, Video &amp; Viva.</div></div>
          </div>
        </div>

        <div class="card">
          <div class="ch amb"><span>07</span> RISK MITIGATION &amp; LSEP / BCS ETHICS</div>
          <div class="cb">
            <div class="ethics-grid">
              <div class="eth"><b>📷 OCR Glare Guard</b>Canvas greyscale/contrast filter + mandatory editable box + manual primary input.</div>
              <div class="eth"><b>📈 Seasonal Spikes</b>Weighted recent-day regression + Low / Expected / High confidence band.</div>
              <div class="eth"><b>🛡️ UK GDPR Minimisation</b>Zero home addresses, national IDs, or meter serials; self-service account erasure.</div>
              <div class="eth"><b>⚖️ BCS Transparency</b>Informed consent UAT (P1–P10) &amp; explicit "Base Estimate" billing disclaimer.</div>
            </div>
          </div>
        </div>

        <div class="card" style="flex:1;">
          <div class="ch navy"><span>08</span> CONCLUSIONS &amp; KEY REFERENCES</div>
          <div class="cb" style="display:flex;flex-direction:column;justify-content:space-between;">
            <p>
              <b>BillSense</b> demonstrates how disciplined full-stack software engineering, explainable tariff forecasting, and privacy-first browser OCR can empower ordinary households to prevent monthly bill shocks and reduce carbon footprints at <b>£0 deployment cost</b>.
            </p>
            <div style="background:#F1F5F9;border-radius:8px;padding:8px 10px;font-size:10.8px;color:#475569;line-height:1.42;border-left:3px solid #1D4E89;margin-top:8px;">
              <b>Key Literature:</b> Allcott, H. (2011) <i>J. Public Econ.</i>, 95(9–10); BCS (2022) <i>Code of Conduct</i>; Brooke, J. (1996) <i>SUS</i>; Darby, S. (2006) <i>Oxford ECI</i>; ICO (2024) <i>UK GDPR</i>; Smith, R. (2007) <i>Tesseract OCR</i>.
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- FOOTER -->
    <div class="footer">
      <div><b>Keywords:</b> <span class="kw">Utility Forecasting • Progressive Tariff Slabs • Browser OCR (Tesseract.js) • Anonymised Peer Benchmarking • Carbon Savings • Agile Scrum</span></div>
      <div><b>Student ID: 70206685</b>  |  LHPK 6017 Computing Project  |  BSc (Hons) Computer Science Showcase</div>
    </div>
  </div>
</body></html>`;

const rawPng = path.join(SHOW_DIR, '70206685_poster_v2_raw.png');
const tmpHtml = path.join(ROOT, 'scripts', '_poster_v2.html');
fs.writeFileSync(tmpHtml, posterHtml, 'utf8');

execFileSync(EDGE_PATH, [
  '--headless', '--disable-gpu', '--no-sandbox',
  '--force-device-scale-factor=2',
  `--user-data-dir=${USER_DATA_DIR}`,
  `--screenshot=${rawPng}`,
  '--window-size=1920,1080',
  '--hide-scrollbars',
  'file:///' + tmpHtml.replace(/\\/g, '/')
], { stdio: 'pipe' });

fs.unlinkSync(tmpHtml);
console.log('POSTER_V2_PNG_RENDERED:', (fs.statSync(rawPng).size / 1024).toFixed(1), 'KB');
