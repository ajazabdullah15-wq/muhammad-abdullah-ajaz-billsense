const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const ROOT = path.join(__dirname, '..');
const DIAG_DIR = path.join(ROOT, 'docs', 'diagrams');
const EDGE_PATH = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const USER_DATA_DIR = path.join(ROOT, 'scripts', '_edgeprof');

const BASE_CSS = `* { box-sizing: border-box; margin: 0; padding: 0; } body { font-family: 'Segoe UI', Calibri, sans-serif; background: #F1F5F9; padding: 18px; color: #0F172A; }`;

// 1. UML USE CASE DIAGRAM
const useCaseHtml = `<!DOCTYPE html><html><head><meta charset="utf-8"><style>${BASE_CSS}
  .card { background: #fff; border: 2px solid #1D4E89; border-radius: 14px; overflow: hidden; box-shadow: 0 10px 26px rgba(15,44,89,0.12); }
  .hdr { background: linear-gradient(115deg, #0F2C59, #1D4E89, #0F766E); color: #fff; padding: 14px 24px; border-bottom: 4px solid #F59E0B; display: flex; justify-content: space-between; align-items: center; }
  .hdr h1 { font-size: 19px; font-weight: 900; }
  .hdr span { font-size: 11.5px; color: #FEF3C7; font-weight: 700; }
</style></head><body>
  <div class="card">
    <div class="hdr">
      <h1>BillSense — Formal UML 2.5 Use Case Diagram (System Scope &amp; Actors)</h1>
      <span>LHPK 6017 • Muhammad Abdullah Ajaz (70206685)</span>
    </div>
    <svg viewBox="0 0 1240 585" width="100%" style="background:#FAFCFF;display:block;">
      <defs>
        <marker id="arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path d="M 0 1 L 10 5 L 0 9 z" fill="#475569"/>
        </marker>
      </defs>

      <!-- System Boundary -->
      <rect x="230" y="24" width="760" height="538" rx="14" fill="#FFFFFF" stroke="#1D4E89" stroke-width="2.5"/>
      <rect x="230" y="24" width="760" height="34" rx="12" fill="#EFF6FF" stroke="#1D4E89" stroke-width="2"/>
      <text x="610" y="46" text-anchor="middle" fill="#0F2C59" font-size="14" font-weight="900">«System Boundary» BillSense Web Application (React + Node.js/Express + MongoDB)</text>

      <!-- LEFT ACTOR: Household User -->
      <g transform="translate(88, 225)">
        <circle cx="0" cy="-35" r="18" fill="#EFF6FF" stroke="#1D4E89" stroke-width="3"/>
        <line x1="0" y1="-17" x2="0" y2="34" stroke="#1D4E89" stroke-width="3"/>
        <line x1="-26" y1="2" x2="26" y2="2" stroke="#1D4E89" stroke-width="3"/>
        <line x1="0" y1="34" x2="-22" y2="72" stroke="#1D4E89" stroke-width="3"/>
        <line x1="0" y1="34" x2="22" y2="72" stroke="#1D4E89" stroke-width="3"/>
        <text x="0" y="96" text-anchor="middle" fill="#0F2C59" font-size="13.5" font-weight="900">Household User</text>
        <text x="0" y="113" text-anchor="middle" fill="#64748B" font-size="10.5">(Family / Student Flat)</text>
      </g>

      <!-- RIGHT ACTOR 1: Local Browser OCR (Tesseract.js) -->
      <g transform="translate(1115, 195)">
        <rect x="-86" y="-34" width="172" height="68" rx="10" fill="#FFFBEB" stroke="#B45309" stroke-width="2.5"/>
        <text x="0" y="-10" text-anchor="middle" fill="#92400E" font-size="10.5" font-weight="800">«Secondary Actor»</text>
        <text x="0" y="8" text-anchor="middle" fill="#0F172A" font-size="12.5" font-weight="900">Local Browser OCR</text>
        <text x="0" y="24" text-anchor="middle" fill="#B45309" font-size="10.5" font-weight="700">(Tesseract.js + Canvas)</text>
      </g>

      <!-- RIGHT ACTOR 2: Benchmark Seed / National Data -->
      <g transform="translate(1115, 410)">
        <rect x="-86" y="-34" width="172" height="68" rx="10" fill="#F5F3FF" stroke="#4C1D95" stroke-width="2.5"/>
        <text x="0" y="-10" text-anchor="middle" fill="#5B21B6" font-size="10.5" font-weight="800">«External Data»</text>
        <text x="0" y="8" text-anchor="middle" fill="#0F172A" font-size="12.5" font-weight="900">Peer Tier Benchmarks</text>
        <text x="0" y="24" text-anchor="middle" fill="#4C1D95" font-size="10.5" font-weight="700">(Anonymised Seed / Agg.)</text>
      </g>

      <!-- USE CASE OVALS (Left Column inside system) -->
      ${[
        { cx: 430, cy: 105, rx: 145, ry: 28, t: 'UC-01: Register / Login (JWT)', s: 'Select Household Size Tier', fill: '#EFF6FF', st: '#1D4E89' },
        { cx: 430, cy: 190, rx: 145, ry: 28, t: 'UC-02: Log Meter Reading', s: 'Manual Electricity / Gas CRUD', fill: '#F0FDFA', st: '#0F766E' },
        { cx: 430, cy: 278, rx: 145, ry: 28, t: 'UC-03: View 30-Day Forecast', s: 'Linear + Weighted & Slab Alerts', fill: '#F0FDFA', st: '#0F766E' },
        { cx: 430, cy: 368, rx: 145, ry: 28, t: 'UC-04: Peer & CO₂ Savings', s: '% Variance + Cash & kg CO₂', fill: '#F5F3FF', st: '#4C1D95' },
        { cx: 430, cy: 452, rx: 145, ry: 26, t: 'UC-05: Configure Tariff Slabs', s: 'Edit PKR/GBP Rates & Tax %', fill: '#EFF6FF', st: '#1D4E89' },
        { cx: 430, cy: 522, rx: 145, ry: 24, t: 'UC-06: Delete Account (GDPR)', s: 'Cascading Right to Erasure', fill: '#FEF2F2', st: '#B91C1C' },
      ].map(u => `
        <line x1="122" y1="242" x2="${u.cx - u.rx}" y2="${u.cy}" stroke="#334155" stroke-width="1.8"/>
        <ellipse cx="${u.cx}" cy="${u.cy}" rx="${u.rx}" ry="${u.ry}" fill="${u.fill}" stroke="${u.st}" stroke-width="2.2"/>
        <text x="${u.cx}" y="${u.cy - 2}" text-anchor="middle" fill="#0F172A" font-size="12" font-weight="800">${u.t}</text>
        <text x="${u.cx}" y="${u.cy + 13}" text-anchor="middle" fill="#475569" font-size="10">${u.s}</text>
      `).join('')}

      <!-- INCLUDED / EXTENDED USE CASES (Right Column inside system) -->
      <ellipse cx="810" cy="112" rx="145" ry="26" fill="#F8FAFC" stroke="#0F766E" stroke-width="2"/>
      <text x="810" y="109" text-anchor="middle" fill="#0F172A" font-size="11.8" font-weight="800">UC-07: Monotonic Validation</text>
      <text x="810" y="123" text-anchor="middle" fill="#475569" font-size="9.8">Reject Decreasing Readings</text>

      <ellipse cx="810" cy="195" rx="145" ry="28" fill="#FFFBEB" stroke="#B45309" stroke-width="2.2"/>
      <text x="810" y="192" text-anchor="middle" fill="#92400E" font-size="11.8" font-weight="800">UC-08: Capture Photo via OCR</text>
      <text x="810" y="207" text-anchor="middle" fill="#78350F" font-size="9.8">Local Canvas + Mandatory Edit</text>

      <ellipse cx="810" cy="285" rx="145" ry="28" fill="#FEF2F2" stroke="#DC2626" stroke-width="2"/>
      <text x="810" y="282" text-anchor="middle" fill="#991B1B" font-size="11.8" font-weight="800">UC-09: Trigger Slab-4 Alert</text>
      <text x="810" y="297" text-anchor="middle" fill="#7F1D1D" font-size="9.8">When Projected kWh &gt; 300</text>

      <ellipse cx="810" cy="395" rx="145" ry="28" fill="#F5F3FF" stroke="#4C1D95" stroke-width="2"/>
      <text x="810" y="392" text-anchor="middle" fill="#4C1D95" font-size="11.8" font-weight="800">UC-10: Compute CO₂ &amp; Cash</text>
      <text x="810" y="407" text-anchor="middle" fill="#475569" font-size="9.8">0.42 kg/kWh + Tier Diff</text>

      <!-- <<include>> & <<extend>> dashed arrows -->
      <line x1="575" y1="180" x2="665" y2="122" stroke="#0F766E" stroke-width="1.6" stroke-dasharray="6 4" marker-end="url(#arr)"/>
      <text x="615" y="138" text-anchor="middle" fill="#0F766E" font-size="10.2" font-weight="800">«include»</text>

      <line x1="665" y1="195" x2="578" y2="192" stroke="#B45309" stroke-width="1.6" stroke-dasharray="6 4" marker-end="url(#arr)"/>
      <text x="622" y="186" text-anchor="middle" fill="#B45309" font-size="10.2" font-weight="800">«extend»</text>

      <line x1="665" y1="284" x2="578" y2="280" stroke="#DC2626" stroke-width="1.6" stroke-dasharray="6 4" marker-end="url(#arr)"/>
      <text x="622" y="274" text-anchor="middle" fill="#DC2626" font-size="10.2" font-weight="800">«extend»</text>

      <line x1="575" y1="372" x2="665" y2="390" stroke="#4C1D95" stroke-width="1.6" stroke-dasharray="6 4" marker-end="url(#arr)"/>
      <text x="622" y="368" text-anchor="middle" fill="#4C1D95" font-size="10.2" font-weight="800">«include»</text>

      <!-- Secondary Actor links -->
      <line x1="955" y1="195" x2="1029" y2="195" stroke="#B45309" stroke-width="2"/>
      <line x1="955" y1="402" x2="1029" y2="410" stroke="#4C1D95" stroke-width="2"/>
    </svg>
  </div>
</body></html>`;

// 2. UML SEQUENCE DIAGRAM (PRIVACY-FIRST OCR + FORECAST + SLAB-4 ALERT)
const sequenceHtml = `<!DOCTYPE html><html><head><meta charset="utf-8"><style>${BASE_CSS}
  .card { background: #fff; border: 2px solid #0F766E; border-radius: 14px; overflow: hidden; box-shadow: 0 10px 26px rgba(15,44,89,0.12); }
  .hdr { background: linear-gradient(115deg, #0F2C59, #1D4E89, #0F766E); color: #fff; padding: 14px 24px; border-bottom: 4px solid #F59E0B; display: flex; justify-content: space-between; align-items: center; }
  .hdr h1 { font-size: 19px; font-weight: 900; }
  .hdr span { font-size: 11.5px; color: #FEF3C7; font-weight: 700; }
</style></head><body>
  <div class="card">
    <div class="hdr">
      <h1>BillSense — UML Sequence Diagram: Local OCR Meter Logging, Forecasting &amp; Slab-4 Alert</h1>
      <span>Privacy Boundary Enforced: Photos Never Cross HTTPS</span>
    </div>
    <svg viewBox="0 0 1240 605" width="100%" style="background:#FAFCFF;display:block;">
      <defs>
        <marker id="sa" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
          <path d="M 0 1 L 10 5 L 0 9 z" fill="#0F2C59"/>
        </marker>
        <marker id="sr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
          <path d="M 0 1 L 10 5 L 0 9 z" fill="#0F766E"/>
        </marker>
      </defs>

      <!-- Privacy Zone Shading (Client Device) -->
      <rect x="28" y="14" width="445" height="572" rx="10" fill="#FFFBEB" stroke="#D97706" stroke-width="2" stroke-dasharray="7 5"/>
      <text x="250" y="34" text-anchor="middle" fill="#92400E" font-size="11.5" font-weight="900">🔒 USER DEVICE BOUNDARY (METER PHOTO STAYS IN BROWSER RAM)</text>

      <!-- Lifelines -->
      ${[
        { x: 110, w: 130, t: 'Household User', sub: '(Browser)', bg: '#1D4E89' },
        { x: 350, w: 180, t: 'React UI + Local OCR', sub: '(Canvas + Tesseract.js)', bg: '#B45309' },
        { x: 615, w: 175, t: 'Express API Controller', sub: '(JWT Auth + Validator)', bg: '#0F766E' },
        { x: 875, w: 180, t: 'Forecast & CO₂ Service', sub: '(forecastEngine.js)', bg: '#1D4E89' },
        { x: 1120, w: 165, t: 'MongoDB / Repo', sub: '(4 Collections)', bg: '#4C1D95' },
      ].map(l => `
        <rect x="${l.x - l.w/2}" y="46" width="${l.w}" height="46" rx="8" fill="${l.bg}"/>
        <text x="${l.x}" y="66" text-anchor="middle" fill="#fff" font-size="12" font-weight="800">${l.t}</text>
        <text x="${l.x}" y="82" text-anchor="middle" fill="#DBEAFE" font-size="10">${l.sub}</text>
        <line x1="${l.x}" y1="92" x2="${l.x}" y2="575" stroke="#94A3B8" stroke-width="2" stroke-dasharray="6 4"/>
      `).join('')}

      <!-- Activation Bars -->
      <rect x="343" y="122" width="14" height="125" fill="#FEF3C7" stroke="#B45309" stroke-width="1.5"/>
      <rect x="608" y="255" width="14" height="275" fill="#CCFBF1" stroke="#0F766E" stroke-width="1.5"/>
      <rect x="868" y="352" width="14" height="125" fill="#DBEAFE" stroke="#1D4E89" stroke-width="1.5"/>
      <rect x="1113" y="292" width="14" height="52" fill="#EDE9FE" stroke="#4C1D95" stroke-width="1.5"/>

      <!-- Step 1 -->
      <line x1="110" y1="132" x2="342" y2="132" stroke="#0F2C59" stroke-width="2" marker-end="url(#sa)"/>
      <text x="226" y="124" text-anchor="middle" fill="#0F2C59" font-size="11.2" font-weight="800">1. Upload meter photo (optional)</text>

      <!-- Step 2 Self call -->
      <path d="M 357 152 L 420 152 L 420 184 L 357 184" fill="none" stroke="#B45309" stroke-width="2" marker-end="url(#sa)"/>
      <text x="428" y="165" fill="#92400E" font-size="10.8" font-weight="800">2. Canvas Greyscale/Contrast</text>
      <text x="428" y="180" fill="#92400E" font-size="10.2">+ Local Tesseract.js Extract ("10436")</text>

      <!-- Step 3 Return to user -->
      <line x1="342" y1="210" x2="112" y2="210" stroke="#0F766E" stroke-width="2" stroke-dasharray="5 3" marker-end="url(#sr)"/>
      <text x="226" y="202" text-anchor="middle" fill="#0F766E" font-size="11" font-weight="800">3. Show Editable Confirm Box (Discard Photo)</text>

      <!-- Step 4 User confirms -->
      <line x1="110" y1="242" x2="342" y2="242" stroke="#0F2C59" stroke-width="2" marker-end="url(#sa)"/>
      <text x="226" y="234" text-anchor="middle" fill="#0F2C59" font-size="11.2" font-weight="800">4. Confirm &amp; Click Save (10436 kWh)</text>

      <!-- Step 5 HTTPS POST (Numeric only!) -->
      <line x1="357" y1="268" x2="607" y2="268" stroke="#0F2C59" stroke-width="2.2" marker-end="url(#sa)"/>
      <text x="482" y="259" text-anchor="middle" fill="#0F2C59" font-size="11.2" font-weight="800">5. HTTPS POST /api/readings (JWT + Number Only)</text>

      <!-- Step 6 Monotonic check & save -->
      <line x1="622" y1="305" x2="1112" y2="305" stroke="#0F2C59" stroke-width="2" marker-end="url(#sa)"/>
      <text x="867" y="296" text-anchor="middle" fill="#0F2C59" font-size="11" font-weight="800">6. Verify Monotonic Guard (≥ Prev) &amp; Insert MeterReading</text>

      <!-- Step 7 Return readings & tariff -->
      <line x1="1112" y1="336" x2="623" y2="336" stroke="#0F766E" stroke-width="2" stroke-dasharray="5 3" marker-end="url(#sr)"/>
      <text x="867" y="328" text-anchor="middle" fill="#0F766E" font-size="10.8" font-weight="700">7. Return Cycle Readings + TariffConfigs + Peer Tier Avg</text>

      <!-- Step 8 Invoke Forecast Engine -->
      <line x1="622" y1="370" x2="867" y2="370" stroke="#0F2C59" stroke-width="2" marker-end="url(#sa)"/>
      <text x="744" y="362" text-anchor="middle" fill="#0F2C59" font-size="11" font-weight="800">8. Run Linear + Weighted Forecast</text>

      <!-- Step 9 Self calc -->
      <path d="M 882 392 L 945 392 L 945 432 L 882 432" fill="none" stroke="#1D4E89" stroke-width="2" marker-end="url(#sa)"/>
      <text x="952" y="406" fill="#1D4E89" font-size="10.6" font-weight="800">9. Compute 4 Slabs, Confidence Band,</text>
      <text x="952" y="421" fill="#1D4E89" font-size="10.2">Peer Variance &amp; 36.58 kg CO₂ Savings</text>

      <!-- Step 10 Return Analytics -->
      <line x1="867" y1="466" x2="623" y2="466" stroke="#0F766E" stroke-width="2" stroke-dasharray="5 3" marker-end="url(#sr)"/>
      <text x="744" y="458" text-anchor="middle" fill="#0F766E" font-size="10.8" font-weight="800">10. JSON Forecast + Slab-4 Alert Flag</text>

      <!-- Step 11 HTTPS 200 JSON -->
      <line x1="607" y1="510" x2="357" y2="510" stroke="#0F766E" stroke-width="2.2" stroke-dasharray="5 3" marker-end="url(#sr)"/>
      <text x="482" y="502" text-anchor="middle" fill="#0F766E" font-size="11.2" font-weight="800">11. 200 OK JSON (PKR 18,189 • +22.9% • Disclaimer)</text>

      <!-- Step 12 Render Alert -->
      <line x1="342" y1="548" x2="112" y2="548" stroke="#DC2626" stroke-width="2.2" stroke-dasharray="5 3" marker-end="url(#sr)"/>
      <text x="226" y="540" text-anchor="middle" fill="#B91C1C" font-size="11.2" font-weight="900">12. Render Slab-4 Alert, Chart &amp; CO₂ Tips</text>
    </svg>
  </div>
</body></html>`;

for (const [name, w, h, html] of [
  ['uml-use-case.png', 1280, 665, useCaseHtml],
  ['uml-sequence.png', 1280, 685, sequenceHtml],
]) {
  const out = path.join(DIAG_DIR, name);
  const tmp = out.replace(/\.png$/, '.html');
  fs.writeFileSync(tmp, html, 'utf8');
  execFileSync(EDGE_PATH, [
    '--headless', '--disable-gpu', '--no-sandbox',
    '--force-device-scale-factor=2',
    `--user-data-dir=${USER_DATA_DIR}`,
    `--screenshot=${out}`,
    `--window-size=${w},${h}`,
    '--hide-scrollbars',
    'file:///' + tmp.replace(/\\/g, '/')
  ], { stdio: 'pipe' });
  fs.unlinkSync(tmp);
  console.log('UML_CREATED:', name, `(${(fs.statSync(out).size / 1024).toFixed(1)} KB)`);
}
