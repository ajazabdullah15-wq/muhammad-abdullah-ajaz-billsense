const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const ROOT = path.join(__dirname, '..');
const DIAG_DIR = path.join(ROOT, 'docs', 'diagrams');
const SHOW_DIR = path.join(ROOT, 'docs', 'showcase');
const EDGE_PATH = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const USER_DATA_DIR = path.join(ROOT, 'scripts', '_edgeprof');

fs.mkdirSync(DIAG_DIR, { recursive: true });
fs.mkdirSync(SHOW_DIR, { recursive: true });

const BASE_CSS = `
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body { font-family: 'Segoe UI', 'Calibri', Arial, sans-serif; color: #1E293B; background: #fff; -webkit-font-smoothing: antialiased; }
`;

const visuals = [];

// ===========================================================================
// 1. SHOWCASE POSTER (LANDSCAPE 1920x1080 -> converted to 70206685.jpg <2MB)
// ===========================================================================
visuals.push({
  outPng: path.join(SHOW_DIR, '70206685_poster_raw.png'),
  width: 1600,
  height: 900,
  html: `<!DOCTYPE html><html><head><meta charset="utf-8"><style>${BASE_CSS}
    body { background: #F1F5F9; padding: 18px; width: 1600px; height: 900px; }
    .poster { background: #fff; border-radius: 14px; border: 3px solid #1D4E89; height: 100%; display: flex; flex-direction: column; overflow: hidden; box-shadow: 0 10px 28px rgba(0,0,0,0.12); }
    .banner { background: linear-gradient(115deg, #0F2C59 0%, #1D4E89 52%, #0F766E 100%); color: #fff; padding: 20px 30px 18px; display: flex; justify-content: space-between; align-items: center; border-bottom: 5px solid #F59E0B; }
    .b-left { max-width: 1120px; }
    .tag { display: inline-block; background: #F59E0B; color: #0F172A; font-size: 11.5px; font-weight: 800; padding: 3px 12px; border-radius: 20px; letter-spacing: 0.8px; margin-bottom: 6px; }
    .banner h1 { font-size: 31px; font-weight: 900; line-height: 1.15; }
    .banner .sub { font-size: 14.5px; color: #DBEAFE; margin-top: 4px; }
    .b-right { text-align: right; background: rgba(255,255,255,0.12); border: 1px solid rgba(255,255,255,0.28); border-radius: 10px; padding: 10px 16px; min-width: 340px; }
    .b-right .nm { font-size: 16px; font-weight: 800; color: #FEF3C7; }
    .b-right .meta { font-size: 12px; color: #E2E8F0; line-height: 1.48; margin-top: 3px; }
    .cols { display: grid; grid-template-columns: 1.02fr 1.15fr 1.02fr; gap: 16px; padding: 16px 22px 12px; flex: 1; }
    .col { display: flex; flex-direction: column; gap: 12px; }
    .box { background: #F8FAFC; border: 1.5px solid #CBD5E1; border-radius: 10px; overflow: hidden; }
    .bh { background: #1D4E89; color: #fff; font-size: 13.5px; font-weight: 800; padding: 7px 13px; letter-spacing: 0.3px; }
    .bh.teal { background: #0F766E; }
    .bh.purp { background: #4C1D95; }
    .bh.amb { background: #B45309; }
    .bb { padding: 10px 13px; font-size: 12.2px; line-height: 1.45; color: #334155; }
    .bb ul { margin-left: 16px; }
    .bb li { margin-bottom: 4px; }
    .kpis { display: grid; grid-template-columns: repeat(2, 1fr); gap: 8px; }
    .kpi { background: #fff; border: 1.5px solid #0F766E; border-radius: 8px; padding: 8px 10px; text-align: center; }
    .kpi .v { font-size: 21px; font-weight: 900; color: #0F766E; }
    .kpi .l { font-size: 10.5px; font-weight: 700; color: #475569; margin-top: 2px; }
    .arch-mini { display: grid; grid-template-columns: 1fr 22px 1fr 22px 1fr; align-items: center; gap: 4px; margin-top: 4px; }
    .tier { border-radius: 7px; padding: 8px 7px; font-size: 10.8px; text-align: center; border: 1.5px solid #1D4E89; background: #EFF6FF; }
    .tier.t2 { border-color: #0F766E; background: #F0FDFA; }
    .tier.t3 { border-color: #4C1D95; background: #F5F3FF; }
    .tier b { display: block; font-size: 11.2px; margin-bottom: 3px; color: #0F172A; }
    .arr { text-align: center; font-weight: 900; color: #64748B; font-size: 14px; }
    .mini-bar { margin-top: 6px; }
    .mb-row { margin-bottom: 6px; }
    .mb-top { display: flex; justify-content: space-between; font-size: 11px; font-weight: 700; margin-bottom: 2px; }
    .mb-trk { height: 14px; background: #E2E8F0; border-radius: 4px; overflow: hidden; }
    .mb-fl { height: 100%; border-radius: 4px; }
    .foot { background: #0F172A; color: #CBD5E1; padding: 8px 24px; font-size: 11.2px; display: flex; justify-content: space-between; align-items: center; }
    .foot b { color: #FEF3C7; }
  </style></head><body>
    <div class="poster">
      <div class="banner">
        <div class="b-left">
          <span class="tag">LHPK 6017 COMPUTING PROJECT • BSc (HONS) COMPUTER SCIENCE SHOWCASE</span>
          <h1>BillSense: Intelligent Household Utility Tracker, Bill Predictor &amp; Carbon Savings Analyser</h1>
          <div class="sub">Proactive Mid-Month Progressive Tariff Forecasting, Privacy-First On-Device Browser OCR, and Anonymised Peer Energy Benchmarking</div>
        </div>
        <div class="b-right">
          <div class="nm">Muhammad Abdullah Ajaz (ID: 70206685)</div>
          <div class="meta">Primary Supervisor: <b>Neha Ijaz</b> • Co-Supervisor: <b>M. Zafar Iqbal</b><br>University of Plymouth Partner Programme (LHPK 6017)<br>GitHub: github.com/ajazabdullah15-wq/muhammad-abdullah-ajaz-billsense</div>
        </div>
      </div>

      <div class="cols">
        <!-- COLUMN 1 -->
        <div class="col">
          <div class="box">
            <div class="bh">1. PROBLEM &amp; PROJECT RATIONALE</div>
            <div class="bb">
              Urban households repeatedly suffer unexpected utility bill shocks because electricity and gas usage is rarely checked mid-month and utility statements arrive only <b>after</b> consumption has crossed expensive progressive tariff slabs. Research proves timely consumption feedback cuts household energy usage by <b>5%–15%</b> (Darby, 2006) and anonymised peer norms amplify conservation (Allcott, 2011).
            </div>
          </div>
          <div class="box">
            <div class="bh teal">2. SMART AIMS &amp; MEASURABLE OBJECTIVES</div>
            <div class="bb">
              <ul>
                <li><b>OBJ-1 (Core Web App):</b> Multi-tier React/Node/MongoDB CRUD app with bcrypt/JWT security &amp; <b>≥80% test coverage</b>.</li>
                <li><b>OBJ-2 (Forecasting):</b> Daily burn-rate &amp; regression predictor with progressive tariff slabs achieving <b>MAPE ≤ 10%</b>.</li>
                <li><b>OBJ-3 (Peer &amp; CO₂):</b> Anonymised household size-tier benchmarking (1–2, 3–4, 5+) showing <b>PKR/GBP &amp; kg CO₂</b> savings.</li>
                <li><b>OBJ-4 (Privacy OCR):</b> Optional client-side <b>Tesseract.js</b> meter photo OCR (<b>≥85% accuracy</b>) with mandatory edit box.</li>
                <li><b>OBJ-5 (Usability):</b> 5–10 participant UAT completing tasks in <b>&lt;2 min</b> with mean <b>SUS ≥ 75</b>.</li>
              </ul>
            </div>
          </div>
          <div class="box" style="flex:1;">
            <div class="bh amb">3. WHAT MAKES BILLSENSE UNIQUE?</div>
            <div class="bb">
              <ul>
                <li><b>Zero Hardware Needed:</b> Works on any standard home meter (no costly IoT smart meter).</li>
                <li><b>Slab-Jump Early Warning:</b> Alerts households <i>before</i> crossing costly tariff tiers.</li>
                <li><b>Privacy by Design (UK GDPR):</b> Meter images stay inside the browser; zero street addresses or meter serial numbers stored.</li>
                <li><b>Dual Motivation:</b> Translates excess kWh into concrete monthly cash savings &amp; kg CO₂ reduction.</li>
              </ul>
            </div>
          </div>
        </div>

        <!-- COLUMN 2 -->
        <div class="col">
          <div class="box">
            <div class="bh">4. MULTI-TIER SYSTEM ARCHITECTURE &amp; PRIVACY BOUNDARY</div>
            <div class="bb">
              <div class="arch-mini">
                <div class="tier"><b>1. Client (React + Vite)</b>Meter CRUD, Chart.js burn-rate UI &amp; <b>Local Tesseract.js OCR</b> (images stay on device)</div>
                <div class="arr">⇄</div>
                <div class="tier t2"><b>2. API (Node + Express)</b>JWT/bcrypt Auth, MVC Controllers, Tariff/Forecast Engine &amp; Peer CO₂ Service</div>
                <div class="arr">⇄</div>
                <div class="tier t3"><b>3. Data (MongoDB)</b>Users, MeterReadings, TariffConfigs &amp; AnonymisedBenchmarks</div>
              </div>
              <div style="margin-top:8px;font-size:11.2px;background:#ECFDF5;border-left:4px solid #0F766E;padding:6px 9px;border-radius:4px;color:#065F46;">
                <b>Software Engineering Rigour:</b> Decoupled MVC services applying DRY, YAGNI &amp; SOLID principles, configurable tariff JSON (PKR/GBP), GitHub Actions CI &amp; automated testing.
              </div>
            </div>
          </div>

          <div class="box" style="flex:1;">
            <div class="bh teal">5. PROTOTYPE &amp; SPRINT ZERO PROOF-OF-CONCEPT RESULTS</div>
            <div class="bb">
              <div class="kpis">
                <div class="kpi"><div class="v">PKR 18,189</div><div class="l">Projected 30-Day Bill (467.1 kWh)</div></div>
                <div class="kpi"><div class="v">3.39% MAPE</div><div class="l">Validation Error (Target ≤ 10%)</div></div>
                <div class="kpi"><div class="v">36.58 kg CO₂</div><div class="l">Monthly Carbon Savings Potential</div></div>
                <div class="kpi"><div class="v">5 / 5 Tests</div><div class="l">Automated Unit Suite Passing</div></div>
              </div>
              <div class="mini-bar" style="margin-top:10px;background:#fff;border:1px solid #CBD5E1;border-radius:8px;padding:9px 11px;">
                <div style="font-size:11.5px;font-weight:800;color:#1D4E89;margin-bottom:6px;">LIVE PoC SNAPSHOT: MEDIUM HOUSEHOLD (3–4 OCCUPANTS, DAY 15 CHECK)</div>
                <div class="mb-row">
                  <div class="mb-top"><span>Your Projected 30-Day Usage (15.57 kWh/day) — Slab 4 Alert!</span><span style="color:#B91C1C;">467.1 kWh (+22.9%)</span></div>
                  <div class="mb-trk"><div class="mb-fl" style="width:92%;background:#DC2626;"></div></div>
                </div>
                <div class="mb-row" style="margin-bottom:2px;">
                  <div class="mb-top"><span>Anonymised Peer Household Average (3–4 Occupants)</span><span style="color:#0F766E;">380.0 kWh (Save PKR 4,529)</span></div>
                  <div class="mb-trk"><div class="mb-fl" style="width:74%;background:#0F766E;"></div></div>
                </div>
              </div>
              <div style="margin-top:8px;font-size:11.2px;color:#475569;">
                <b>Interactive UI Prototype Built:</b> Responsive dashboard, progressive tariff slab progress bar, manual CRUD table, and privacy-safe browser OCR confirmation workflow ready for Semester 1 Stand-Up demo.
              </div>
            </div>
          </div>
        </div>

        <!-- COLUMN 3 -->
        <div class="col">
          <div class="box">
            <div class="bh purp">6. AGILE SCRUM ROADMAP (OCT 2026 – MAY 2027)</div>
            <div class="bb">
              <ul>
                <li><b>S0 (Done):</b> Initiation PDF, GitHub repo, PoC Forecast/CO₂ engine &amp; 5 passing tests.</li>
                <li><b>S1–S2 (Current — Dec 2026):</b> JWT Auth, MongoDB schemas, Meter CRUD, Design Review &amp; UI Prototype.</li>
                <li><b>S3–S4 (Jan–Feb 2027):</b> Regression vs. weighted moving-average forecaster, burn-rate charts &amp; slab alerts.</li>
                <li><b>S5–S6 (Feb–Mar 2027):</b> Anonymised peer engine, CO₂ tips, Browser Tesseract.js OCR &amp; Final Poster (12 Mar).</li>
                <li><b>S7–S10 (Mar–May 2027):</b> ≥80% test suite, multi-month MAPE, 5–10 user SUS UAT, 10k-word report, Video &amp; Viva.</li>
              </ul>
            </div>
          </div>
          <div class="box">
            <div class="bh amb">7. KEY RISKS &amp; ETHICS (LSEP / BCS)</div>
            <div class="bb">
              <ul>
                <li><b>OCR Accuracy Risk:</b> Mitigated via Canvas greyscale/contrast filter + mandatory manual edit box.</li>
                <li><b>Seasonal Spikes:</b> Mitigated via weighted recent-day regression + Low/Expected/High confidence range.</li>
                <li><b>LSEP &amp; BCS Compliance:</b> UK GDPR data minimisation, informed consent UAT (P1–P10), and explicit "Estimate" billing disclaimer.</li>
              </ul>
            </div>
          </div>
          <div class="box" style="flex:1;">
            <div class="bh">8. CONCLUSIONS &amp; EXPECTED IMPACT</div>
            <div class="bb">
              BillSense proves how accessible full-stack engineering, predictive tariff modelling, and behavioural feedback can empower everyday families to prevent monthly bill shocks and lower household carbon footprints at <b>£0 deployment cost</b>.
              <div style="margin-top:7px;font-size:10.5px;color:#64748B;">
                <b>Key References:</b> Allcott (2011) <i>J. Public Econ.</i>; Brooke (1996) SUS; Darby (2006) Oxford ECI; Smith (2007) Tesseract OCR; BCS (2022) Code of Conduct.
              </div>
            </div>
          </div>
        </div>
      </div>

      <div class="foot">
        <span><b>Keywords:</b> Utility Forecasting • Tiered Tariff Modelling • Browser OCR (Tesseract.js) • Anonymised Peer Benchmarking • Carbon Footprint • Agile Scrum</span>
        <span><b>Student ID: 70206685</b> • LHPK 6017 Computing Project • Showcase Poster</span>
      </div>
    </div>
  </body></html>`
});

// ===========================================================================
// 2. UI PROTOTYPE SCREEN 1: MAIN FORECASTING & CARBON DASHBOARD
// ===========================================================================
visuals.push({
  outPng: path.join(DIAG_DIR, 'prototype-dashboard.png'),
  width: 1280,
  height: 760,
  html: `<!DOCTYPE html><html><head><meta charset="utf-8"><style>${BASE_CSS}
    body { background: #E2E8F0; padding: 18px; }
    .app { background: #F8FAFC; border-radius: 14px; border: 2px solid #94A3B8; overflow: hidden; box-shadow: 0 12px 30px rgba(15,23,42,0.14); }
    .browser { background: #1E293B; color: #CBD5E1; padding: 8px 16px; display: flex; align-items: center; gap: 12px; font-size: 12px; }
    .dots { display: flex; gap: 6px; }
    .dot { width: 11px; height: 11px; border-radius: 50%; }
    .url { background: #334155; padding: 3px 14px; border-radius: 12px; flex: 1; max-width: 480px; color: #F1F5F9; font-family: Consolas, monospace; font-size: 11.5px; }
    .nav { background: #1D4E89; color: #fff; padding: 12px 24px; display: flex; justify-content: space-between; align-items: center; }
    .logo { font-size: 19px; font-weight: 900; letter-spacing: 0.4px; }
    .logo span { color: #5EEAD4; }
    .nav-links { display: flex; gap: 18px; font-size: 13px; font-weight: 600; }
    .nav-links .act { color: #FEF3C7; border-bottom: 2px solid #F59E0B; padding-bottom: 3px; }
    .alert { background: #FEF2F2; border-bottom: 2px solid #DC2626; padding: 10px 24px; display: flex; justify-content: space-between; align-items: center; color: #991B1B; font-size: 13px; font-weight: 700; }
    .main { padding: 18px 24px 20px; }
    .kpis { display: grid; grid-template-columns: repeat(4, 1fr); gap: 14px; margin-bottom: 18px; }
    .kcard { background: #fff; border: 1.5px solid #CBD5E1; border-top: 4px solid #1D4E89; border-radius: 10px; padding: 13px 15px; }
    .kcard.warn { border-top-color: #DC2626; }
    .kcard.teal { border-top-color: #0F766E; }
    .kcard.purp { border-top-color: #4C1D95; }
    .klbl { font-size: 11px; font-weight: 700; color: #64748B; text-transform: uppercase; }
    .kval { font-size: 24px; font-weight: 900; color: #0F172A; margin: 4px 0 2px; }
    .ksub { font-size: 11.5px; color: #475569; }
    .grid { display: grid; grid-template-columns: 1.35fr 1fr; gap: 16px; }
    .panel { background: #fff; border: 1.5px solid #CBD5E1; border-radius: 10px; padding: 15px 18px; }
    .panel h3 { font-size: 14px; font-weight: 800; color: #1D4E89; margin-bottom: 10px; display: flex; justify-content: space-between; }
    .tip { background: #F0FDFA; border-left: 4px solid #0F766E; border-radius: 6px; padding: 9px 12px; margin-top: 10px; font-size: 12px; color: #134E4A; line-height: 1.48; }
    .slab-bar { display: grid; grid-template-columns: repeat(4, 1fr); gap: 6px; margin-top: 10px; }
    .sb { border-radius: 6px; padding: 7px 6px; text-align: center; font-size: 10.5px; font-weight: 700; }
  </style></head><body>
    <div class="app">
      <div class="browser">
        <div class="dots"><span class="dot" style="background:#EF4444;"></span><span class="dot" style="background:#F59E0B;"></span><span class="dot" style="background:#22C55E;"></span></div>
        <div class="url">https://billsense.app/dashboard  •  Interactive Prototype (Sprint 2)</div>
        <span>Logged in: Abdullah Ajaz (Tier: Medium • 3–4 Occupants)</span>
      </div>
      <div class="nav">
        <div class="logo">Bill<span>Sense</span> <span style="font-size:11.5px;font-weight:500;color:#DBEAFE;margin-left:8px;">Utility Forecast &amp; Carbon Analyser</span></div>
        <div class="nav-links"><span class="act">Dashboard</span><span>Log Reading (+ OCR)</span><span>Tariff Slabs</span><span>Peer &amp; CO₂</span><span>Privacy</span></div>
      </div>
      <div class="alert">
        <span>⚠ SLAB-CROSSING ALERT: At 15.57 kWh/day (Day 15 of 30), your household is projected to hit 467.1 kWh — crossing into Slab 4 (PKR 52/kWh)!</span>
        <span style="background:#DC2626;color:#fff;padding:3px 10px;border-radius:12px;font-size:11.5px;">Cut 2.9 kWh/day to save PKR 4,529</span>
      </div>
      <div class="main">
        <div class="kpis">
          <div class="kcard warn"><div class="klbl">Projected 30-Day Bill (Est.)</div><div class="kval" style="color:#B91C1C;">PKR 18,189</div><div class="ksub">467.1 kWh projected • Confidence: ±3.4%</div></div>
          <div class="kcard"><div class="klbl">Used So Far (Day 1 → 15)</div><div class="kval">218.0 kWh</div><div class="ksub">Daily Burn-Rate: <b>15.57 kWh/day</b></div></div>
          <div class="kcard purp"><div class="klbl">Vs. Anonymised Peer Avg</div><div class="kval" style="color:#4C1D95;">+22.9%</div><div class="ksub">+87.1 kWh above Medium Peer (380 kWh)</div></div>
          <div class="kcard teal"><div class="klbl">Potential Monthly Savings</div><div class="kval" style="color:#0F766E;">36.58 kg CO₂</div><div class="ksub">&amp; <b>PKR 4,529.20</b> if aligned to peer avg</div></div>
        </div>

        <div class="grid">
          <div class="panel">
            <h3><span>Cumulative Usage Trajectory &amp; Tariff Slab Thresholds</span><span style="font-size:11px;color:#64748B;">Billing Cycle: Dec 2026</span></h3>
            <svg viewBox="0 0 640 250" width="100%">
              <rect x="45" y="15" width="575" height="195" fill="#FAFCFF" stroke="#E2E8F0"/>
              <!-- Slab 300 threshold line -->
              <line x1="45" y1="88" x2="620" y2="88" stroke="#DC2626" stroke-width="1.5" stroke-dasharray="6 4"/>
              <text x="54" y="82" text-anchor="start" fill="#DC2626" font-size="10.5" font-weight="700">Slab 4 Threshold (300 kWh → PKR 52/unit)</text>
              <!-- Peer avg line -->
              <line x1="45" y1="58" x2="620" y2="58" stroke="#0F766E" stroke-width="1.5" stroke-dasharray="4 4"/>
              <text x="54" y="52" text-anchor="start" fill="#0F766E" font-size="10.5" font-weight="700">Anonymised Peer Avg (380 kWh)</text>
              <!-- Gridlines -->
              <line x1="45" y1="150" x2="620" y2="150" stroke="#E2E8F0"/>
              <text x="38" y="210" text-anchor="end" fill="#64748B" font-size="10">0</text>
              <text x="38" y="154" text-anchor="end" fill="#64748B" font-size="10">150</text>
              <text x="38" y="92" text-anchor="end" fill="#64748B" font-size="10">300</text>
              <text x="38" y="34" text-anchor="end" fill="#64748B" font-size="10">467</text>
              <!-- Actual logged curve (Day 1 to Day 15) -->
              <polyline points="45,210 135,188 225,162 325,122" fill="none" stroke="#1D4E89" stroke-width="3.5"/>
              <circle cx="45" cy="210" r="4.5" fill="#1D4E89"/><circle cx="135" cy="188" r="4.5" fill="#1D4E89"/><circle cx="225" cy="162" r="4.5" fill="#1D4E89"/><circle cx="325" cy="122" r="5.5" fill="#F59E0B" stroke="#1D4E89" stroke-width="2"/>
              <text x="325" y="112" text-anchor="middle" fill="#1D4E89" font-size="10.5" font-weight="800">Today: Day 15 (218 kWh)</text>
              <!-- Forecast projection (Day 15 to Day 30) -->
              <line x1="325" y1="122" x2="610" y2="28" stroke="#DC2626" stroke-width="3" stroke-dasharray="7 4"/>
              <circle cx="610" cy="28" r="5.5" fill="#DC2626"/>
              <text x="545" y="25" text-anchor="end" fill="#B91C1C" font-size="11" font-weight="800">Projected Day 30: 467.1 kWh</text>
              <!-- X Axis Labels -->
              <text x="45" y="228" fill="#64748B" font-size="10.5">Day 1</text>
              <text x="185" y="228" fill="#64748B" font-size="10.5">Day 8</text>
              <text x="325" y="228" fill="#1D4E89" font-size="10.5" font-weight="700">Day 15 (Now)</text>
              <text x="468" y="228" fill="#64748B" font-size="10.5">Day 22</text>
              <text x="588" y="228" fill="#B91C1C" font-size="10.5" font-weight="700">Day 30</text>
            </svg>
            <div class="slab-bar">
              <div class="sb" style="background:#DCFCE7;color:#166534;">Slab 1: 0–100<br>PKR 22/kWh ✓</div>
              <div class="sb" style="background:#FEF3C7;color:#92400E;">Slab 2: 101–200<br>PKR 32/kWh ✓</div>
              <div class="sb" style="background:#FFEDD5;color:#9A3412;">Slab 3: 201–300<br>PKR 41/kWh (Active)</div>
              <div class="sb" style="background:#FEE2E2;color:#991B1B;border:1.5px solid #DC2626;">Slab 4: 300+<br>PKR 52/kWh (Alert!)</div>
            </div>
          </div>

          <div class="panel">
            <h3><span>Anonymised Peer Benchmark &amp; Carbon Actions</span><span style="font-size:11px;color:#0F766E;">Privacy-Safe Tier</span></h3>
            <div style="font-size:12px;color:#475569;margin-bottom:10px;">Compared against <b>Medium Households (3–4 Occupants)</b>. Zero addresses or meter serial numbers stored.</div>
            <div style="margin-bottom:10px;">
              <div style="display:flex;justify-content:space-between;font-size:12px;font-weight:700;margin-bottom:3px;"><span>Your Projected Usage</span><span style="color:#B91C1C;">467.1 kWh</span></div>
              <div style="height:20px;background:#E2E8F0;border-radius:6px;overflow:hidden;"><div style="width:93%;height:100%;background:#DC2626;"></div></div>
            </div>
            <div style="margin-bottom:12px;">
              <div style="display:flex;justify-content:space-between;font-size:12px;font-weight:700;margin-bottom:3px;"><span>Peer Group Average (3–4 Occupants)</span><span style="color:#0F766E;">380.0 kWh</span></div>
              <div style="height:20px;background:#E2E8F0;border-radius:6px;overflow:hidden;"><div style="width:76%;height:100%;background:#0F766E;"></div></div>
            </div>
            <div class="tip">
              <b>Actionable Carbon &amp; Bill Tips (Target: -87.1 kWh):</b><br>
              1. Shift heavy laundry/ironing off peak hours → <b>Save ~PKR 1,850 &amp; 15 kg CO₂</b>.<br>
              2. Raise AC/heater thermostat by 1–2°C → <b>Save ~PKR 2,100 &amp; 17 kg CO₂</b>.<br>
              3. Eliminate standby vampire loads overnight → <b>Save ~PKR 580 &amp; 4.6 kg CO₂</b>.
            </div>
            <div style="margin-top:12px;font-size:10.5px;color:#64748B;background:#F1F5F9;padding:7px 10px;border-radius:6px;">
              <b>BCS Transparency Disclaimer:</b> Figures are mid-month estimates excluding variable government taxes and fuel price adjustments (FPA).
            </div>
          </div>
        </div>
      </div>
    </div>
  </body></html>`
});

// ===========================================================================
// 3. UI PROTOTYPE SCREEN 2: METER LOGGING CRUD & PRIVACY-FIRST OCR MODAL
// ===========================================================================
visuals.push({
  outPng: path.join(DIAG_DIR, 'prototype-logging-ocr.png'),
  width: 1280,
  height: 670,
  html: `<!DOCTYPE html><html><head><meta charset="utf-8"><style>${BASE_CSS}
    body { background: #E2E8F0; padding: 18px; }
    .app { background: #F8FAFC; border-radius: 14px; border: 2px solid #94A3B8; overflow: hidden; box-shadow: 0 12px 30px rgba(15,23,42,0.14); }
    .nav { background: #1D4E89; color: #fff; padding: 11px 24px; display: flex; justify-content: space-between; align-items: center; }
    .grid { display: grid; grid-template-columns: 1.05fr 1.15fr; gap: 18px; padding: 18px 22px; }
    .card { background: #fff; border: 1.5px solid #CBD5E1; border-radius: 10px; padding: 16px 18px; }
    .card h2 { font-size: 15px; font-weight: 800; color: #1D4E89; border-bottom: 2px solid #DBEAFE; padding-bottom: 6px; margin-bottom: 12px; }
    .field { margin-bottom: 11px; }
    .field label { display: block; font-size: 11.5px; font-weight: 700; color: #334155; margin-bottom: 4px; }
    .inp { width: 100%; padding: 8px 10px; border: 1.5px solid #CBD5E1; border-radius: 6px; font-size: 13px; background: #FAFCFF; font-weight: 600; color: #0F172A; }
    .btn { display: inline-block; background: #0F766E; color: #fff; padding: 9px 18px; border-radius: 7px; font-size: 12.5px; font-weight: 800; }
    .ocr-box { border: 2px dashed #B45309; background: #FFFBEB; border-radius: 10px; padding: 13px 15px; margin-top: 12px; }
    .meter-mock { background: #0F172A; color: #4ADE80; font-family: Consolas, monospace; font-size: 28px; font-weight: 900; letter-spacing: 6px; text-align: center; padding: 12px; border-radius: 8px; border: 3px solid #64748B; margin: 8px 0; }
    table { width: 100%; border-collapse: collapse; font-size: 12px; margin-top: 6px; }
    th { background: #1D4E89; color: #fff; padding: 8px 8px; text-align: left; }
    td { border-bottom: 1px solid #E2E8F0; padding: 8px 8px; }
    .pill { display: inline-block; padding: 2px 8px; border-radius: 10px; font-size: 10.5px; font-weight: 700; }
  </style></head><body>
    <div class="app">
      <div class="nav">
        <div style="font-size:18px;font-weight:900;">Bill<span style="color:#5EEAD4;">Sense</span> — Meter Reading Logger &amp; Client-Side OCR Prototype</div>
        <div style="font-size:12px;background:#0F766E;padding:4px 12px;border-radius:14px;font-weight:700;">🔒 Privacy Mode: OCR Runs 100% Locally in Browser</div>
      </div>
      <div class="grid">
        <div class="card">
          <h2>1. Log New Meter Reading (Manual Primary + Optional OCR)</h2>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
            <div class="field"><label>Utility Type</label><div class="inp">Electricity (kWh) ▾</div></div>
            <div class="field"><label>Reading Date</label><div class="inp">2026-12-15 (Day 15)</div></div>
          </div>
          <div class="field"><label>Current Meter Reading (kWh) — Validation: Must be ≥ Previous (10,218)</label><div class="inp" style="border-color:#0F766E;background:#F0FDFA;">10,436.0</div></div>

          <div class="ocr-box">
            <div style="display:flex;justify-content:space-between;align-items:center;">
              <b style="color:#92400E;font-size:12.5px;">📷 OPTIONAL BROWSER OCR (TESSERACT.JS — CLIENT-SIDE)</b>
              <span class="pill" style="background:#DCFCE7;color:#166534;">Confidence: 94.2%</span>
            </div>
            <div class="meter-mock">0 1 0 4 3 6</div>
            <div style="font-size:11.3px;color:#78350F;line-height:1.45;">
              <b>Canvas Pre-Processing:</b> Greyscale + High-Contrast Binarisation applied locally.<br>
              <b>Mandatory Manual Confirmation:</b> Verify or edit extracted value <b>10436</b> before saving. <i>Meter photo is discarded in browser RAM and NEVER uploaded to server.</i>
            </div>
          </div>
          <div style="margin-top:14px;display:flex;gap:10px;align-items:center;">
            <span class="btn">✓ Confirm &amp; Save Reading</span>
            <span style="font-size:11.5px;color:#0F766E;font-weight:700;">Recalculates 30-day bill &amp; CO₂ instantly</span>
          </div>
        </div>

        <div class="card">
          <h2>2. Reading History &amp; Validation Log (PB-03 &amp; PB-04 CRUD)</h2>
          <div style="font-size:12px;color:#475569;margin-bottom:8px;">Filter: <b>All Utilities</b> • Cycle: <b>December 2026</b> • Guardrails prevent negative or decreasing readings.</div>
          <table>
            <thead><tr><th>Date</th><th>Utility</th><th>Reading</th><th>Delta</th><th>Source</th><th>Action</th></tr></thead>
            <tbody>
              <tr><td>01 Dec 2026</td><td>Electricity</td><td><b>10,218 kWh</b></td><td>Start</td><td><span class="pill" style="background:#DBEAFE;color:#1E40AF;">Manual</span></td><td style="color:#1D4E89;font-weight:700;">Edit | Del</td></tr>
              <tr><td>05 Dec 2026</td><td>Electricity</td><td><b>10,280 kWh</b></td><td>+62 kWh</td><td><span class="pill" style="background:#DBEAFE;color:#1E40AF;">Manual</span></td><td style="color:#1D4E89;font-weight:700;">Edit | Del</td></tr>
              <tr><td>10 Dec 2026</td><td>Electricity</td><td><b>10,356 kWh</b></td><td>+76 kWh</td><td><span class="pill" style="background:#FEF3C7;color:#92400E;">OCR + Edit</span></td><td style="color:#1D4E89;font-weight:700;">Edit | Del</td></tr>
              <tr style="background:#F0FDFA;"><td><b>15 Dec 2026</b></td><td><b>Electricity</b></td><td><b>10,436 kWh</b></td><td><b>+80 kWh</b></td><td><span class="pill" style="background:#DCFCE7;color:#166534;">OCR Verified</span></td><td style="color:#1D4E89;font-weight:700;">Edit | Del</td></tr>
              <tr><td>01 Dec 2026</td><td>Gas (m³)</td><td><b>4,110 m³</b></td><td>Start</td><td><span class="pill" style="background:#DBEAFE;color:#1E40AF;">Manual</span></td><td style="color:#1D4E89;font-weight:700;">Edit | Del</td></tr>
              <tr><td>15 Dec 2026</td><td>Gas (m³)</td><td><b>4,148 m³</b></td><td>+38 m³</td><td><span class="pill" style="background:#DBEAFE;color:#1E40AF;">Manual</span></td><td style="color:#1D4E89;font-weight:700;">Edit | Del</td></tr>
            </tbody>
          </table>
          <div style="margin-top:14px;background:#EFF6FF;border-left:4px solid #1D4E89;padding:10px 12px;border-radius:6px;font-size:11.8px;color:#1E3A8A;line-height:1.48;">
            <b>Automated Validation Rules Verified (forecastEngine.test.js):</b><br>
            • Rejects reading lower than previous chronological entry (prevents corrupt negative burn-rates).<br>
            • Requires ≥2 readings spanning ≥1 day before triggering 30-day projection.
          </div>
        </div>
      </div>
    </div>
  </body></html>`
});

// ===========================================================================
// 4. DATABASE SCHEMA (MONGODB COLLECTIONS ERD) & REST API ARCHITECTURE
// ===========================================================================
visuals.push({
  outPng: path.join(DIAG_DIR, 'prototype-database-erd.png'),
  width: 1240,
  height: 600,
  html: `<!DOCTYPE html><html><head><meta charset="utf-8"><style>${BASE_CSS}
    body { background: #F8FAFC; padding: 18px; }
    .wrap { background: #fff; border: 1.5px solid #CBD5E1; border-radius: 12px; padding: 18px 22px; }
    h1 { font-size: 19px; color: #1D4E89; font-weight: 800; }
    .sub { font-size: 12.5px; color: #475569; margin: 2px 0 14px; }
    .erd { display: grid; grid-template-columns: repeat(4, 1fr); gap: 14px; margin-bottom: 16px; }
    .col { border: 2px solid #1D4E89; border-radius: 9px; overflow: hidden; background: #FAFCFF; }
    .col.c2 { border-color: #0F766E; }
    .col.c3 { border-color: #B45309; }
    .col.c4 { border-color: #4C1D95; }
    .ch { background: #1D4E89; color: #fff; padding: 8px 11px; font-size: 13px; font-weight: 800; }
    .c2 .ch { background: #0F766E; }
    .c3 .ch { background: #B45309; }
    .c4 .ch { background: #4C1D95; }
    .cf { padding: 9px 11px; font-family: Consolas, monospace; font-size: 11px; line-height: 1.65; color: #1E293B; }
    .pk { color: #B45309; font-weight: 800; }
    .fk { color: #0F766E; font-weight: 800; }
    .api { background: #F1F5F9; border: 1.5px solid #CBD5E1; border-radius: 9px; padding: 12px 16px; }
    .api h3 { font-size: 13.5px; color: #1D4E89; font-weight: 800; margin-bottom: 8px; }
    .api-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; font-size: 11.5px; }
    .ep { background: #fff; border: 1px solid #CBD5E1; border-radius: 6px; padding: 7px 10px; line-height: 1.45; }
    .m { display: inline-block; padding: 1px 6px; border-radius: 4px; font-family: Consolas, monospace; font-size: 10px; font-weight: 800; color: #fff; margin-right: 4px; }
    .post { background: #0F766E; } .get { background: #1D4E89; } .put { background: #B45309; }
  </style></head><body>
    <div class="wrap">
      <h1>BILLSENSE DATABASE SCHEMA (MONGODB / MONGOOSE) &amp; REST API BLUEPRINT</h1>
      <div class="sub">Privacy-minimised document design — zero street addresses, zero meter serial numbers, and decoupled tariff configuration</div>
      <div class="erd">
        <div class="col">
          <div class="ch">Users Collection</div>
          <div class="cf">
            <span class="pk">PK</span> _id: ObjectId<br>
            name: String (req)<br>
            email: String (unique)<br>
            passwordHash: String (bcrypt)<br>
            householdTier: Enum<br>
            &nbsp;&nbsp;('small'|'medium'|'large')<br>
            currency: 'PKR' | 'GBP'<br>
            createdAt: Date
          </div>
        </div>
        <div class="col c2">
          <div class="ch">MeterReadings Collection</div>
          <div class="cf">
            <span class="pk">PK</span> _id: ObjectId<br>
            <span class="fk">FK</span> userId: ObjectId → Users<br>
            utilityType: 'elec' | 'gas'<br>
            readingDate: Date (indexed)<br>
            readingValue: Number (≥0)<br>
            inputSource: 'manual'|'ocr'<br>
            billingCycle: 'YYYY-MM'<br>
            note: String (optional)
          </div>
        </div>
        <div class="col c3">
          <div class="ch">TariffConfigs Collection</div>
          <div class="cf">
            <span class="pk">PK</span> _id: ObjectId<br>
            <span class="fk">FK</span> userId: ObjectId (opt)<br>
            regionName: String<br>
            utilityType: 'elec' | 'gas'<br>
            slabs: [{ limit, rate }]<br>
            standingCharge: Number<br>
            taxPct: Number (optional)<br>
            co2FactorPerUnit: Number
          </div>
        </div>
        <div class="col c4">
          <div class="ch">AnonymisedBenchmarks</div>
          <div class="cf">
            <span class="pk">PK</span> _id: ObjectId<br>
            householdTier: Enum<br>
            &nbsp;&nbsp;('small'|'medium'|'large')<br>
            avgMonthlyKwh: Number<br>
            avgMonthlyGasM3: Number<br>
            sampleSizeN: Number<br>
            source: 'seeded'|'live'<br>
            updatedAt: Date
          </div>
        </div>
      </div>

      <div class="api">
        <h3>CORE RESTFUL API ENDPOINTS (NODE.JS + EXPRESS LAYERED MVC — JWT PROTECTED)</h3>
        <div class="api-grid">
          <div class="ep"><span class="m post">POST</span> <b>/api/auth/register &amp; /login</b><br>bcrypt hash (12 rounds), JWT token, household size tier setup.</div>
          <div class="ep"><span class="m post">CRUD</span> <b>/api/readings (GET/POST/PUT/DEL)</b><br>Validated chronological meter logs; rejects decreasing values.</div>
          <div class="ep"><span class="m get">GET</span> <b>/api/forecast/current</b><br>Runs daily burn-rate + weighted regression &amp; slab-crossing alerts.</div>
          <div class="ep"><span class="m get">GET</span> <b>/api/benchmarks/compare</b><br>Computes % variance vs. peer tier + PKR/GBP &amp; kg CO₂ tips.</div>
          <div class="ep"><span class="m put">PUT</span> <b>/api/tariffs/config</b><br>Editable tiered slab caps &amp; rates (prevents hard-coded tariff lock).</div>
          <div class="ep"><span class="m post">DEL</span> <b>/api/users/me (GDPR Erasure)</b><br>Deletes user profile &amp; cascading meter logs immediately on request.</div>
        </div>
      </div>
    </div>
  </body></html>`
});

for (const v of visuals) {
  const htmlPath = v.outPng.replace(/\.png$/, '.html');
  fs.writeFileSync(htmlPath, v.html, 'utf8');
  const url = 'file:///' + htmlPath.replace(/\\/g, '/');
  execFileSync(EDGE_PATH, [
    '--headless',
    '--disable-gpu',
    '--no-sandbox',
    '--force-device-scale-factor=2',
    `--user-data-dir=${USER_DATA_DIR}`,
    `--screenshot=${v.outPng}`,
    `--window-size=${v.width},${v.height}`,
    '--hide-scrollbars',
    url
  ], { stdio: 'pipe' });
  fs.unlinkSync(htmlPath);
  console.log('RENDERED:', path.basename(v.outPng), `(${(fs.statSync(v.outPng).size / 1024).toFixed(1)} KB)`);
}
console.log('ALL_BILLSENSE_VISUALS_DONE');
