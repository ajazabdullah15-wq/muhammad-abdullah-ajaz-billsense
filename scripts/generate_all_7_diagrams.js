const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const ROOT = path.join(__dirname, '..');
const DIAG_DIR = path.join(ROOT, 'docs', 'diagrams');
const EDGE_PATH = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const USER_DATA_DIR = path.join(ROOT, 'scripts', '_edgeprof');

fs.mkdirSync(DIAG_DIR, { recursive: true });
fs.mkdirSync(USER_DATA_DIR, { recursive: true });

function renderPng(htmlStr, outFile, width = 1600, height = 960) {
  const tmpHtml = path.join(ROOT, 'scripts', `_tmp_${path.basename(outFile, '.png')}.html`);
  fs.writeFileSync(tmpHtml, htmlStr, 'utf8');
  const fileUrl = 'file:///' + tmpHtml.replace(/\\/g, '/');
  const outPath = path.join(DIAG_DIR, outFile);
  execFileSync(EDGE_PATH, [
    '--headless',
    '--disable-gpu',
    '--no-sandbox',
    `--user-data-dir=${USER_DATA_DIR}`,
    `--window-size=${width},${height}`,
    '--force-device-scale-factor=2',
    '--hide-scrollbars',
    `--screenshot=${outPath}`,
    fileUrl,
  ], { stdio: 'pipe', timeout: 60000 });
  fs.unlinkSync(tmpHtml);
  const kb = (fs.statSync(outPath).size / 1024).toFixed(1);
  console.log(`Rendered ${outFile} (${kb} KB)`);
}

function wrapPage(title, subtitle, bodyHtml, width = 1600, height = 960) {
  return `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body {
    width: ${width}px; height: ${height}px; overflow: hidden;
    font-family: 'Segoe UI', Calibri, Arial, sans-serif;
    background: #F1F5F9; padding: 18px; display: flex; flex-direction: column;
  }
  .frame {
    flex: 1; background: #FFFFFF; border-radius: 14px; border: 2px solid #1D4E89;
    box-shadow: 0 10px 26px rgba(15,44,89,0.12); display: flex; flex-direction: column; overflow: hidden;
  }
  .hdr {
    background: linear-gradient(90deg, #0F2C59 0%, #1D4E89 65%, #0F766E 100%);
    color: #FFFFFF; padding: 14px 26px; display: flex; justify-content: space-between; align-items: center;
    border-bottom: 4px solid #F59E0B;
  }
  .hdr h1 { font-size: 23px; font-weight: 800; letter-spacing: 0.2px; }
  .hdr .sub { font-size: 13px; color: #E2E8F0; font-weight: 600; }
  .canvas { flex: 1; position: relative; padding: 16px 22px; display: flex; flex-direction: column; justify-content: center; }
  .ftr {
    background: #F8FAFC; border-top: 1px solid #CBD5E1; padding: 8px 24px;
    display: flex; justify-content: space-between; font-size: 12px; color: #475569; font-weight: 600;
  }
</style></head><body>
  <div class="frame">
    <div class="hdr">
      <h1>${title}</h1>
      <div class="sub">${subtitle}</div>
    </div>
    <div class="canvas">${bodyHtml}</div>
    <div class="ftr">
      <span>BillSense — Intelligent Household Utility Tracker, Bill Predictor &amp; Carbon Savings Analyser</span>
      <span>LHPK 6017 Computing Project • Muhammad Abdullah Ajaz (70206685)</span>
    </div>
  </div>
</body></html>`;
}

// =========================================================================
// 1. USE CASE DIAGRAM (Updated: User + Admin + Local OCR + Peer Benchmarks)
// =========================================================================
const useCaseSvg = `
<svg viewBox="0 0 1520 800" width="1520" height="800" xmlns="http://www.w3.org/2000/svg" font-family="Segoe UI, Calibri, Arial, sans-serif">
  <defs>
    <marker id="arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="#0F766E"/>
    </marker>
    <marker id="arrowAmber" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="#B45309"/>
    </marker>
    <marker id="arrowRed" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="#B91C1C"/>
    </marker>
  </defs>

  <!-- System Boundary -->
  <rect x="260" y="18" width="980" height="764" rx="18" fill="#F8FAFC" stroke="#1D4E89" stroke-width="3"/>
  <rect x="260" y="18" width="980" height="44" rx="14" fill="#EFF6FF" stroke="#1D4E89" stroke-width="2"/>
  <text x="750" y="46" text-anchor="middle" font-size="17" font-weight="800" fill="#0F2C59">&laquo;System Boundary&raquo; BillSense Intelligent Utility Platform (SPA + REST API + MongoDB)</text>

  <!-- Left Actor 1: Household User -->
  <g transform="translate(115, 250)">
    <circle cx="0" cy="-65" r="24" fill="#EFF6FF" stroke="#1D4E89" stroke-width="3.2"/>
    <line x1="0" y1="-41" x2="0" y2="25" stroke="#1D4E89" stroke-width="3.2"/>
    <line x1="-34" y1="-15" x2="34" y2="-15" stroke="#1D4E89" stroke-width="3.2"/>
    <line x1="0" y1="25" x2="-26" y2="68" stroke="#1D4E89" stroke-width="3.2"/>
    <line x1="0" y1="25" x2="26" y2="68" stroke="#1D4E89" stroke-width="3.2"/>
    <text x="0" y="96" text-anchor="middle" font-size="16" font-weight="800" fill="#0F2C59">Household User</text>
    <text x="0" y="116" text-anchor="middle" font-size="12.5" fill="#475569">(Family / Student Flat)</text>
  </g>

  <!-- Left Actor 2: System Admin -->
  <g transform="translate(115, 620)">
    <circle cx="0" cy="-58" r="22" fill="#F5F3FF" stroke="#4C1D95" stroke-width="3.2"/>
    <line x1="0" y1="-36" x2="0" y2="22" stroke="#4C1D95" stroke-width="3.2"/>
    <line x1="-30" y1="-14" x2="30" y2="-14" stroke="#4C1D95" stroke-width="3.2"/>
    <line x1="0" y1="22" x2="-24" y2="60" stroke="#4C1D95" stroke-width="3.2"/>
    <line x1="0" y1="22" x2="24" y2="60" stroke="#4C1D95" stroke-width="3.2"/>
    <text x="0" y="86" text-anchor="middle" font-size="16" font-weight="800" fill="#4C1D95">System Admin</text>
    <text x="0" y="106" text-anchor="middle" font-size="12.5" fill="#475569">(Tariff &amp; Benchmark Mgr)</text>
  </g>

  <!-- Right External Actors -->
  <rect x="1285" y="160" width="215" height="92" rx="12" fill="#FFFBEB" stroke="#B45309" stroke-width="2.5"/>
  <text x="1392" y="192" text-anchor="middle" font-size="13.5" font-weight="800" fill="#B45309">&laquo;Secondary Actor&raquo;</text>
  <text x="1392" y="214" text-anchor="middle" font-size="15" font-weight="800" fill="#1E293B">Local Browser OCR</text>
  <text x="1392" y="235" text-anchor="middle" font-size="12" fill="#475569">(HTML5 Canvas + Tesseract.js)</text>

  <rect x="1285" y="455" width="215" height="92" rx="12" fill="#F5F3FF" stroke="#4C1D95" stroke-width="2.5"/>
  <text x="1392" y="487" text-anchor="middle" font-size="13.5" font-weight="800" fill="#4C1D95">&laquo;External Data&raquo;</text>
  <text x="1392" y="509" text-anchor="middle" font-size="15" font-weight="800" fill="#1E293B">Peer Benchmarks</text>
  <text x="1392" y="530" text-anchor="middle" font-size="12" fill="#475569">(Anonymised Tier Averages)</text>

  <rect x="1285" y="610" width="215" height="84" rx="12" fill="#F0FDFA" stroke="#0F766E" stroke-width="2.5"/>
  <text x="1392" y="640" text-anchor="middle" font-size="13.5" font-weight="800" fill="#0F766E">&laquo;Output Device&raquo;</text>
  <text x="1392" y="662" text-anchor="middle" font-size="15" font-weight="800" fill="#1E293B">Browser Print / PDF</text>
  <text x="1392" y="681" text-anchor="middle" font-size="12" fill="#475569">(Monthly Report Export)</text>

  <!-- Primary Use Cases (Left Column inside Boundary) -->
  <!-- UC-01 -->
  <ellipse cx="485" cy="115" rx="175" ry="34" fill="#EFF6FF" stroke="#1D4E89" stroke-width="2.4"/>
  <text x="485" y="111" text-anchor="middle" font-size="14.5" font-weight="800" fill="#0F2C59">UC-01: Register / Login (JWT)</text>
  <text x="485" y="130" text-anchor="middle" font-size="12" fill="#475569">Select Household Tier (Small / Med / Large)</text>

  <!-- UC-02 -->
  <ellipse cx="485" cy="212" rx="175" ry="35" fill="#F0FDFA" stroke="#0F766E" stroke-width="2.4"/>
  <text x="485" y="208" text-anchor="middle" font-size="14.5" font-weight="800" fill="#0F766E">UC-02: Manage Meter Readings</text>
  <text x="485" y="227" text-anchor="middle" font-size="12" fill="#475569">Add, Edit (PUT) &amp; Delete Electricity / Gas</text>

  <!-- UC-03 -->
  <ellipse cx="485" cy="316" rx="175" ry="35" fill="#F0FDFA" stroke="#0F766E" stroke-width="2.4"/>
  <text x="485" y="312" text-anchor="middle" font-size="14.5" font-weight="800" fill="#0F766E">UC-03: View 30-Day Bill Forecast</text>
  <text x="485" y="331" text-anchor="middle" font-size="12" fill="#475569">Linear vs. Weighted MA + Low/Exp/High</text>

  <!-- UC-04 -->
  <ellipse cx="485" cy="422" rx="175" ry="35" fill="#F5F3FF" stroke="#4C1D95" stroke-width="2.4"/>
  <text x="485" y="418" text-anchor="middle" font-size="14.5" font-weight="800" fill="#4C1D95">UC-04: Peer, CO&#x2082; &amp; Saving Tips</text>
  <text x="485" y="437" text-anchor="middle" font-size="12" fill="#475569">Cash Saved, kg CO&#x2082; &amp; Personalised Targets</text>

  <!-- UC-05 -->
  <ellipse cx="485" cy="524" rx="175" ry="35" fill="#EFF6FF" stroke="#1D4E89" stroke-width="2.4"/>
  <text x="485" y="520" text-anchor="middle" font-size="14.5" font-weight="800" fill="#0F2C59">UC-05: Budget &amp; Monthly PDF</text>
  <text x="485" y="539" text-anchor="middle" font-size="12" fill="#475569">75%/90%/100% Budget + Elec vs. Gas Report</text>

  <!-- UC-06 -->
  <ellipse cx="485" cy="624" rx="175" ry="34" fill="#FFFBEB" stroke="#B45309" stroke-width="2.4"/>
  <text x="485" y="620" text-anchor="middle" font-size="14.5" font-weight="800" fill="#B45309">UC-06: Configure Tariffs &amp; Tax</text>
  <text x="485" y="639" text-anchor="middle" font-size="12" fill="#475569">PKR/GBP Slabs, Standing &amp; Extra Charges</text>

  <!-- UC-07 -->
  <ellipse cx="485" cy="722" rx="175" ry="34" fill="#FEF2F2" stroke="#B91C1C" stroke-width="2.4"/>
  <text x="485" y="718" text-anchor="middle" font-size="14.5" font-weight="800" fill="#B91C1C">UC-07: Delete Account (GDPR)</text>
  <text x="485" y="737" text-anchor="middle" font-size="12" fill="#475569">Cascading Right to Erasure (DELETE /me)</text>

  <!-- Secondary Included/Extended Use Cases (Right Column inside Boundary) -->
  <!-- UC-08 -->
  <ellipse cx="1010" cy="115" rx="185" ry="32" fill="#F0FDFA" stroke="#0F766E" stroke-width="2"/>
  <text x="1010" y="111" text-anchor="middle" font-size="14" font-weight="800" fill="#0F766E">UC-08: Monotonic Validation</text>
  <text x="1010" y="129" text-anchor="middle" font-size="11.5" fill="#475569">Reject Decreasing Readings (HTTP 400)</text>

  <!-- UC-09 -->
  <ellipse cx="1010" cy="212" rx="185" ry="34" fill="#FFFBEB" stroke="#B45309" stroke-width="2"/>
  <text x="1010" y="208" text-anchor="middle" font-size="14" font-weight="800" fill="#B45309">UC-09: Local Photo OCR Capture</text>
  <text x="1010" y="226" text-anchor="middle" font-size="11.5" fill="#475569">Greyscale/Binarise + Mandatory Confirm</text>

  <!-- UC-10 -->
  <ellipse cx="1010" cy="316" rx="185" ry="34" fill="#FEF2F2" stroke="#B91C1C" stroke-width="2"/>
  <text x="1010" y="312" text-anchor="middle" font-size="14" font-weight="800" fill="#B91C1C">UC-10: Abnormal Spike &amp; Slab Alert</text>
  <text x="1010" y="330" text-anchor="middle" font-size="11.5" fill="#475569">&ge;35% Usage Spike + Slab Crossing Warning</text>

  <!-- UC-11 -->
  <ellipse cx="1010" cy="498" rx="185" ry="34" fill="#F5F3FF" stroke="#4C1D95" stroke-width="2"/>
  <text x="1010" y="494" text-anchor="middle" font-size="14" font-weight="800" fill="#4C1D95">UC-11: Compute CO&#x2082; &amp; Cash Diff</text>
  <text x="1010" y="512" text-anchor="middle" font-size="11.5" fill="#475569">0.42 kg/kWh &amp; 2.02 kg/m&sup3; vs. Peer Tier</text>

  <!-- UC-12 -->
  <ellipse cx="1010" cy="652" rx="185" ry="34" fill="#EFF6FF" stroke="#1D4E89" stroke-width="2"/>
  <text x="1010" y="648" text-anchor="middle" font-size="14" font-weight="800" fill="#0F2C59">UC-12: Seed Default Tariffs/Tiers</text>
  <text x="1010" y="666" text-anchor="middle" font-size="11.5" fill="#475569">Maintain PKR/GBP Slabs &amp; Peer Seeds</text>

  <!-- Actor Associations: Household User -->
  <line x1="150" y1="230" x2="310" y2="115" stroke="#334155" stroke-width="2"/>
  <line x1="150" y1="242" x2="310" y2="212" stroke="#334155" stroke-width="2"/>
  <line x1="150" y1="255" x2="310" y2="316" stroke="#334155" stroke-width="2"/>
  <line x1="150" y1="268" x2="310" y2="422" stroke="#334155" stroke-width="2"/>
  <line x1="150" y1="280" x2="310" y2="524" stroke="#334155" stroke-width="2"/>
  <line x1="150" y1="292" x2="310" y2="616" stroke="#334155" stroke-width="2"/>
  <line x1="150" y1="305" x2="310" y2="718" stroke="#334155" stroke-width="2"/>

  <!-- Actor Associations: Admin -->
  <line x1="150" y1="620" x2="310" y2="624" stroke="#4C1D95" stroke-width="2.2"/>
  <path d="M 150 645 L 220 770 L 825 770 L 890 682" fill="none" stroke="#4C1D95" stroke-width="2.2"/>

  <!-- Include / Extend Relationships -->
  <line x1="655" y1="202" x2="825" y2="122" stroke="#0F766E" stroke-width="2" stroke-dasharray="7,5" marker-end="url(#arrow)"/>
  <text x="740" y="148" text-anchor="middle" font-size="12" font-weight="700" fill="#0F766E">&laquo;include&raquo;</text>

  <line x1="825" y1="212" x2="660" y2="212" stroke="#B45309" stroke-width="2" stroke-dasharray="7,5" marker-end="url(#arrowAmber)"/>
  <text x="742" y="203" text-anchor="middle" font-size="12" font-weight="700" fill="#B45309">&laquo;extend&raquo;</text>

  <line x1="825" y1="316" x2="660" y2="316" stroke="#B91C1C" stroke-width="2" stroke-dasharray="7,5" marker-end="url(#arrowRed)"/>
  <text x="742" y="307" text-anchor="middle" font-size="12" font-weight="700" fill="#B91C1C">&laquo;extend&raquo;</text>

  <line x1="655" y1="432" x2="825" y2="492" stroke="#0F766E" stroke-width="2" stroke-dasharray="7,5" marker-end="url(#arrow)"/>
  <text x="748" y="454" text-anchor="middle" font-size="12" font-weight="700" fill="#0F766E">&laquo;include&raquo;</text>

  <!-- Secondary Actor Links -->
  <line x1="1195" y1="212" x2="1285" y2="206" stroke="#B45309" stroke-width="2.2"/>
  <line x1="1195" y1="498" x2="1285" y2="500" stroke="#4C1D95" stroke-width="2.2"/>
  <line x1="660" y1="534" x2="1285" y2="646" stroke="#0F766E" stroke-width="2"/>
</svg>`;

renderPng(
  wrapPage('BillSense — Formal UML 2.5 Use Case Diagram', 'Actors: Household User, System Admin, Local OCR, Peer Benchmarks & PDF Output', useCaseSvg, 1600, 920),
  'uml-use-case.png', 1600, 920
);

// =========================================================================
// 2. UML CLASS DIAGRAM (Domain Models + Layered Services + Repository)
// =========================================================================
const classSvg = `
<svg viewBox="0 0 1540 840" width="1540" height="840" xmlns="http://www.w3.org/2000/svg" font-family="Segoe UI, Calibri, Arial, sans-serif">
  <defs>
    <marker id="openArrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto">
      <path d="M 1 1 L 9 5 L 1 9" fill="none" stroke="#1D4E89" stroke-width="1.8"/>
    </marker>
    <marker id="solidArrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="#0F766E"/>
    </marker>
  </defs>

  <!-- Helper styling via direct SVG groups -->
  <!-- ROW 1: DOMAIN ENTITIES -->
  <!-- User -->
  <g transform="translate(20, 20)">
    <rect width="315" height="220" rx="8" fill="#FFFFFF" stroke="#1D4E89" stroke-width="2.2"/>
    <rect width="315" height="36" rx="6" fill="#1D4E89"/>
    <text x="157" y="24" text-anchor="middle" font-size="15" font-weight="800" fill="#FFFFFF">User (Entity)</text>
    <line x1="0" y1="142" x2="315" y2="142" stroke="#CBD5E1" stroke-width="1.5"/>
    <text x="12" y="58" font-size="12.5" fill="#1E293B">+ id: ObjectId / UUID</text>
    <text x="12" y="77" font-size="12.5" fill="#1E293B">+ name: String</text>
    <text x="12" y="96" font-size="12.5" fill="#1E293B">+ email: String (unique)</text>
    <text x="12" y="115" font-size="12.5" fill="#1E293B">- passwordHash: String (scrypt)</text>
    <text x="12" y="134" font-size="12.5" fill="#1E293B">+ householdSize: Enum(small|med|large)</text>
    <text x="12" y="164" font-size="12.5" font-weight="600" fill="#0F766E">+ validateCredentials(pw): Boolean</text>
    <text x="12" y="184" font-size="12.5" font-weight="600" fill="#0F766E">+ toSafeProfile(): PublicUserDTO</text>
    <text x="12" y="204" font-size="12.5" font-weight="600" fill="#B91C1C">+ cascadeEraseGDPR(): void</text>
  </g>

  <!-- MeterReading -->
  <g transform="translate(410, 20)">
    <rect width="335" height="220" rx="8" fill="#FFFFFF" stroke="#0F766E" stroke-width="2.2"/>
    <rect width="335" height="36" rx="6" fill="#0F766E"/>
    <text x="167" y="24" text-anchor="middle" font-size="15" font-weight="800" fill="#FFFFFF">MeterReading (Entity)</text>
    <line x1="0" y1="158" x2="335" y2="158" stroke="#CBD5E1" stroke-width="1.5"/>
    <text x="12" y="58" font-size="12.5" fill="#1E293B">+ id: ObjectId / UUID</text>
    <text x="12" y="77" font-size="12.5" fill="#1E293B">+ userId: ObjectId (FK &rarr; User)</text>
    <text x="12" y="96" font-size="12.5" fill="#1E293B">+ utilityType: Enum(electricity|gas)</text>
    <text x="12" y="115" font-size="12.5" fill="#1E293B">+ readingValue: Number (&ge; 0)</text>
    <text x="12" y="134" font-size="12.5" fill="#1E293B">+ readingDate: ISO8601 String</text>
    <text x="12" y="151" font-size="12.5" fill="#1E293B">+ entryMethod: Enum(manual|ocr)</text>
    <text x="12" y="179" font-size="12.5" font-weight="600" fill="#0F766E">+ isMonotonicAfter(prev): Boolean</text>
    <text x="12" y="199" font-size="12.5" font-weight="600" fill="#0F766E">+ computeDeltaUnits(prev): Number</text>
  </g>

  <!-- TariffConfig -->
  <g transform="translate(820, 20)">
    <rect width="335" height="220" rx="8" fill="#FFFFFF" stroke="#B45309" stroke-width="2.2"/>
    <rect width="335" height="36" rx="6" fill="#B45309"/>
    <text x="167" y="24" text-anchor="middle" font-size="15" font-weight="800" fill="#FFFFFF">TariffConfig (Entity)</text>
    <line x1="0" y1="158" x2="335" y2="158" stroke="#CBD5E1" stroke-width="1.5"/>
    <text x="12" y="58" font-size="12.5" fill="#1E293B">+ userId: ObjectId (FK &rarr; User)</text>
    <text x="12" y="77" font-size="12.5" fill="#1E293B">+ utilityType: Enum(electricity|gas)</text>
    <text x="12" y="96" font-size="12.5" fill="#1E293B">+ currency: Enum(PKR|GBP)</text>
    <text x="12" y="115" font-size="12.5" fill="#1E293B">+ slabs: SlabRule[{limit, rate}]</text>
    <text x="12" y="134" font-size="12.5" fill="#1E293B">+ standingCharge, extraCharges: Number</text>
    <text x="12" y="151" font-size="12.5" fill="#1E293B">+ taxPct, co2FactorPerUnit: Number</text>
    <text x="12" y="179" font-size="12.5" font-weight="600" fill="#B45309">+ getActiveSlab(units): SlabRule</text>
    <text x="12" y="199" font-size="12.5" font-weight="600" fill="#B45309">+ validateSlabOrder(): Boolean</text>
  </g>

  <!-- BudgetConfig -->
  <g transform="translate(1215, 20)">
    <rect width="305" height="220" rx="8" fill="#FFFFFF" stroke="#4C1D95" stroke-width="2.2"/>
    <rect width="305" height="36" rx="6" fill="#4C1D95"/>
    <text x="152" y="24" text-anchor="middle" font-size="15" font-weight="800" fill="#FFFFFF">BudgetConfig (Entity)</text>
    <line x1="0" y1="142" x2="305" y2="142" stroke="#CBD5E1" stroke-width="1.5"/>
    <text x="12" y="58" font-size="12.5" fill="#1E293B">+ userId: ObjectId (FK &rarr; User)</text>
    <text x="12" y="77" font-size="12.5" fill="#1E293B">+ electricityBudget: Number</text>
    <text x="12" y="96" font-size="12.5" fill="#1E293B">+ gasBudget: Number</text>
    <text x="12" y="115" font-size="12.5" fill="#1E293B">+ alertThresholds: [75, 90, 100]</text>
    <text x="12" y="134" font-size="12.5" fill="#1E293B">+ currency: Enum(PKR|GBP)</text>
    <text x="12" y="164" font-size="12.5" font-weight="600" fill="#4C1D95">+ getRatio(projectedCost): Number</text>
    <text x="12" y="184" font-size="12.5" font-weight="600" fill="#4C1D95">+ exceededThresholds(): Number[]</text>
    <text x="12" y="204" font-size="12.5" font-weight="600" fill="#4C1D95">+ updateTargets(e, g): BudgetConfig</text>
  </g>

  <!-- Entity Relationship Lines (1 to N / 1 to 1) -->
  <line x1="335" y1="120" x2="410" y2="120" stroke="#1D4E89" stroke-width="2.2"/>
  <text x="344" y="112" font-size="12" font-weight="800" fill="#0F2C59">1</text>
  <text x="386" y="112" font-size="12" font-weight="800" fill="#0F2C59">0..*</text>
  <text x="372" y="136" text-anchor="middle" font-size="11" fill="#475569">logs</text>

  <path d="M 177 240 L 177 268 L 987 268 L 987 240" fill="none" stroke="#1D4E89" stroke-width="2" stroke-dasharray="5,4"/>
  <text x="580" y="262" text-anchor="middle" font-size="11.5" font-weight="700" fill="#1D4E89">1 User configures 1..2 TariffConfig (Electricity &amp; Gas) and 1 BudgetConfig</text>
  <path d="M 987 268 L 1367 268 L 1367 240" fill="none" stroke="#1D4E89" stroke-width="2" stroke-dasharray="5,4"/>

  <!-- ROW 2: SERVICE LAYER -->
  <!-- AuthService -->
  <g transform="translate(20, 315)">
    <rect width="340" height="215" rx="8" fill="#EFF6FF" stroke="#1D4E89" stroke-width="2.2"/>
    <rect width="340" height="36" rx="6" fill="#0F2C59"/>
    <text x="170" y="24" text-anchor="middle" font-size="14.5" font-weight="800" fill="#FFFFFF">&laquo;Service&raquo; AuthService</text>
    <line x1="0" y1="90" x2="340" y2="90" stroke="#93C5FD" stroke-width="1.5"/>
    <text x="12" y="58" font-size="12.5" fill="#1E293B">- jwtSecret: String (env)</text>
    <text x="12" y="77" font-size="12.5" fill="#1E293B">- tokenTTLSec: Number (86400)</text>
    <text x="12" y="112" font-size="12.5" font-weight="600" fill="#0F2C59">+ hashPassword(plain): String</text>
    <text x="12" y="133" font-size="12.5" font-weight="600" fill="#0F2C59">+ verifyPassword(plain, hash): Boolean</text>
    <text x="12" y="154" font-size="12.5" font-weight="600" fill="#0F2C59">+ signToken(payload): JWT</text>
    <text x="12" y="175" font-size="12.5" font-weight="600" fill="#0F2C59">+ verifyToken(token): Claims | null</text>
    <text x="12" y="196" font-size="12" fill="#475569">Uses crypto.scryptSync + timingSafeEqual</text>
  </g>

  <!-- ForecastEngine -->
  <g transform="translate(405, 315)">
    <rect width="390" height="215" rx="8" fill="#F0FDFA" stroke="#0F766E" stroke-width="2.2"/>
    <rect width="390" height="36" rx="6" fill="#0F766E"/>
    <text x="195" y="24" text-anchor="middle" font-size="14.5" font-weight="800" fill="#FFFFFF">&laquo;Service&raquo; ForecastEngine</text>
    <line x1="0" y1="86" x2="390" y2="86" stroke="#99F6E4" stroke-width="1.5"/>
    <text x="12" y="58" font-size="12.5" fill="#1E293B">+ CO2_FACTORS: {elec: 0.42, gas: 2.02}</text>
    <text x="12" y="76" font-size="12.5" fill="#1E293B">+ DEFAULT_CYCLE_DAYS: Number (30)</text>
    <text x="12" y="108" font-size="12.5" font-weight="600" fill="#0F766E">+ calculateTieredUtilityCost(u, cfg): CostBreakdown</text>
    <text x="12" y="128" font-size="12.5" font-weight="600" fill="#0F766E">+ forecastMonthlyElectricity(readings, cfg): LinearDTO</text>
    <text x="12" y="148" font-size="12.5" font-weight="600" fill="#0F766E">+ forecastWeightedElectricity(readings, cfg): WeightedDTO</text>
    <text x="12" y="168" font-size="12.5" font-weight="600" fill="#0F766E">+ compareWithPeers(u, tier, cfg, util): PeerReport</text>
    <text x="12" y="188" font-size="12.5" font-weight="600" fill="#0F766E">+ calculateErrorMetrics(actual[], pred[]): {MAE,RMSE,MAPE}</text>
  </g>

  <!-- IntelligenceService -->
  <g transform="translate(840, 315)">
    <rect width="375" height="215" rx="8" fill="#FFFBEB" stroke="#B45309" stroke-width="2.2"/>
    <rect width="375" height="36" rx="6" fill="#B45309"/>
    <text x="187" y="24" text-anchor="middle" font-size="14.5" font-weight="800" fill="#FFFFFF">&laquo;Service&raquo; IntelligenceService</text>
    <line x1="0" y1="86" x2="375" y2="86" stroke="#FDE68A" stroke-width="1.5"/>
    <text x="12" y="58" font-size="12.5" fill="#1E293B">+ SPIKE_THRESHOLD_PCT: Number (35)</text>
    <text x="12" y="76" font-size="12.5" fill="#1E293B">+ BUDGET_LEVELS: Number[] ([75, 90, 100])</text>
    <text x="12" y="108" font-size="12.5" font-weight="600" fill="#B45309">+ detectAbnormalUsage(intervals, cfg): Anomaly[]</text>
    <text x="12" y="128" font-size="12.5" font-weight="600" fill="#B45309">+ generateSavingRecommendations(ctx): Tip[]</text>
    <text x="12" y="148" font-size="12.5" font-weight="600" fill="#B45309">+ evaluateBudgetAlerts(proj, budget): Alert[]</text>
    <text x="12" y="168" font-size="12.5" font-weight="600" fill="#B45309">+ buildMonthlyReport(eData, gData): ReportDTO</text>
    <text x="12" y="192" font-size="12" fill="#475569">Stateless pure functions — 100% unit-testable</text>
  </g>

  <!-- Repository -->
  <g transform="translate(1250, 315)">
    <rect width="270" height="215" rx="8" fill="#F8FAFC" stroke="#334155" stroke-width="2.2"/>
    <rect width="270" height="36" rx="6" fill="#334155"/>
    <text x="135" y="24" text-anchor="middle" font-size="14" font-weight="800" fill="#FFFFFF">&laquo;Repository&raquo; Store</text>
    <line x1="0" y1="82" x2="270" y2="82" stroke="#CBD5E1" stroke-width="1.5"/>
    <text x="10" y="58" font-size="12" fill="#1E293B">- adapter: Memory | MongoDB</text>
    <text x="10" y="74" font-size="12" fill="#1E293B">- collections: Map&lt;ID, Entity&gt;</text>
    <text x="10" y="104" font-size="12" font-weight="600" fill="#0F2C59">+ createUser / findUserByEmail</text>
    <text x="10" y="124" font-size="12" font-weight="600" fill="#0F2C59">+ addReading / updateReading</text>
    <text x="10" y="144" font-size="12" font-weight="600" fill="#0F2C59">+ deleteReading / listReadings</text>
    <text x="10" y="164" font-size="12" font-weight="600" fill="#0F2C59">+ getTariff / updateTariff</text>
    <text x="10" y="184" font-size="12" font-weight="600" fill="#0F2C59">+ getBudget / updateBudget</text>
    <text x="10" y="204" font-size="12" font-weight="600" fill="#B91C1C">+ deleteUserAndData(uid)</text>
  </g>

  <!-- ROW 3: CONTROLLER / API GATEWAY + CLIENT UI -->
  <g transform="translate(210, 595)">
    <rect width="540" height="205" rx="8" fill="#FFFFFF" stroke="#0F2C59" stroke-width="2.6"/>
    <rect width="540" height="38" rx="6" fill="#1D4E89"/>
    <text x="270" y="25" text-anchor="middle" font-size="15.5" font-weight="800" fill="#FFFFFF">&laquo;Controller&raquo; BillSenseRESTServer (Express / HTTP)</text>
    <line x1="0" y1="92" x2="540" y2="92" stroke="#CBD5E1" stroke-width="1.5"/>
    <text x="14" y="60" font-size="12.5" fill="#1E293B">- rateLimitBuckets: Map&lt;IP, Counter&gt; (HTTP 429 guard)</text>
    <text x="14" y="80" font-size="12.5" fill="#1E293B">- securityHeaders: X-Content-Type-Options, X-Frame-Options</text>
    <text x="14" y="114" font-size="12.5" font-weight="600" fill="#0F2C59">+ POST /api/auth/register &amp; /api/auth/login</text>
    <text x="14" y="134" font-size="12.5" font-weight="600" fill="#0F2C59">+ GET | POST | PUT/:id | DELETE/:id  /api/readings</text>
    <text x="14" y="154" font-size="12.5" font-weight="600" fill="#0F2C59">+ GET /api/forecast/current  &amp;  GET /api/reports/monthly</text>
    <text x="14" y="174" font-size="12.5" font-weight="600" fill="#0F2C59">+ GET | PUT /api/tariffs/config  &amp;  /api/budget</text>
    <text x="14" y="194" font-size="12.5" font-weight="600" fill="#B91C1C">+ DELETE /api/users/me  (UK GDPR Erasure)</text>
  </g>

  <g transform="translate(860, 595)">
    <rect width="520" height="205" rx="8" fill="#FFFFFF" stroke="#0F766E" stroke-width="2.6"/>
    <rect width="520" height="38" rx="6" fill="#0F766E"/>
    <text x="260" y="25" text-anchor="middle" font-size="15.5" font-weight="800" fill="#FFFFFF">&laquo;Boundary / Client&raquo; BillSenseWebUI &amp; LocalOCR</text>
    <line x1="0" y1="92" x2="520" y2="92" stroke="#CBD5E1" stroke-width="1.5"/>
    <text x="14" y="60" font-size="12.5" fill="#1E293B">- state: {utilityType, modelMode, readings[], tariff, budget}</text>
    <text x="14" y="80" font-size="12.5" fill="#1E293B">- ocrCanvas: HTMLCanvasElement (in-browser greyscale/binarise)</text>
    <text x="14" y="114" font-size="12.5" font-weight="600" fill="#0F766E">+ renderForecastDashboard() &amp; toggleModel(weighted|linear)</text>
    <text x="14" y="134" font-size="12.5" font-weight="600" fill="#0F766E">+ handleOCRImageUpload(file): PreprocessedDigits</text>
    <text x="14" y="154" font-size="12.5" font-weight="600" fill="#0F766E">+ submitCrudReading() / inlineEditReading(id)</text>
    <text x="14" y="174" font-size="12.5" font-weight="600" fill="#0F766E">+ renderMonthlyReport() &amp; exportDownloadablePDF()</text>
    <text x="14" y="194" font-size="12" fill="#475569">Zero raw meter photos leave client device (Privacy-by-Design)</text>
  </g>

  <!-- Dependency Arrows (Controller -> Services & Repository, UI -> Controller) -->
  <line x1="860" y1="695" x2="750" y2="695" stroke="#0F766E" stroke-width="2.6" marker-end="url(#solidArrow)"/>
  <text x="805" y="685" text-anchor="middle" font-size="12" font-weight="700" fill="#0F766E">JSON/JWT</text>

  <line x1="310" y1="595" x2="210" y2="530" stroke="#1D4E89" stroke-width="2" stroke-dasharray="6,4" marker-end="url(#openArrow)"/>
  <line x1="480" y1="595" x2="575" y2="530" stroke="#1D4E89" stroke-width="2" stroke-dasharray="6,4" marker-end="url(#openArrow)"/>
  <line x1="600" y1="595" x2="960" y2="530" stroke="#1D4E89" stroke-width="2" stroke-dasharray="6,4" marker-end="url(#openArrow)"/>
  <line x1="700" y1="595" x2="1320" y2="530" stroke="#1D4E89" stroke-width="2" stroke-dasharray="6,4" marker-end="url(#openArrow)"/>
  <text x="515" y="575" font-size="11.5" font-weight="700" fill="#1D4E89">&laquo;uses / SOLID DI&raquo;</text>
</svg>`;

renderPng(
  wrapPage('BillSense — UML 2.5 Class Diagram (Domain Entities, Services & SOLID Layers)', 'Single Responsibility & Dependency Inversion Across Auth, Forecasting, Intelligence & Storage', classSvg, 1600, 960),
  'uml-class-diagram.png', 1600, 960
);

// =========================================================================
// 3. LEVEL 1 DATA FLOW DIAGRAM (DFD)
// =========================================================================
const dfdSvg = `
<svg viewBox="0 0 1540 810" width="1540" height="810" xmlns="http://www.w3.org/2000/svg" font-family="Segoe UI, Calibri, Arial, sans-serif">
  <defs>
    <marker id="dfdArr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="#1D4E89"/>
    </marker>
    <marker id="dfdTeal" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="#0F766E"/>
    </marker>
    <marker id="dfdAmber" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="#B45309"/>
    </marker>
  </defs>

  <!-- Privacy Boundary Box for Local Browser OCR -->
  <rect x="275" y="260" width="355" height="175" rx="14" fill="#FFFBEB" stroke="#B45309" stroke-width="2.2" stroke-dasharray="8,5"/>
  <text x="452" y="282" text-anchor="middle" font-size="12.5" font-weight="800" fill="#B45309">LOCAL DEVICE PRIVACY BOUNDARY (ZERO IMAGE UPLOAD)</text>

  <!-- External Entity 1: Household User -->
  <rect x="20" y="185" width="185" height="110" rx="8" fill="#EFF6FF" stroke="#0F2C59" stroke-width="3"/>
  <text x="112" y="226" text-anchor="middle" font-size="16" font-weight="800" fill="#0F2C59">External Entity</text>
  <text x="112" y="250" text-anchor="middle" font-size="15" font-weight="700" fill="#1D4E89">Household User</text>
  <text x="112" y="272" text-anchor="middle" font-size="11.5" fill="#475569">(Web Browser / Mobile)</text>

  <!-- External Entity 2: System Admin -->
  <rect x="20" y="610" width="185" height="96" rx="8" fill="#F5F3FF" stroke="#4C1D95" stroke-width="3"/>
  <text x="112" y="646" text-anchor="middle" font-size="15.5" font-weight="800" fill="#4C1D95">External Entity</text>
  <text x="112" y="670" text-anchor="middle" font-size="14.5" font-weight="700" fill="#1E293B">System Admin</text>
  <text x="112" y="690" text-anchor="middle" font-size="11.5" fill="#475569">(Tariff &amp; Benchmark Seed)</text>

  <!-- PROCESS 1.0: Auth & Profile -->
  <g transform="translate(310, 42)">
    <rect width="285" height="106" rx="18" fill="#EFF6FF" stroke="#1D4E89" stroke-width="2.5"/>
    <line x1="0" y1="34" x2="285" y2="34" stroke="#1D4E89" stroke-width="1.8"/>
    <text x="142" y="23" text-anchor="middle" font-size="13.5" font-weight="800" fill="#1D4E89">Process 1.0</text>
    <text x="142" y="60" text-anchor="middle" font-size="15" font-weight="800" fill="#0F2C59">Authenticate &amp; Authorise</text>
    <text x="142" y="82" text-anchor="middle" font-size="12" fill="#475569">scrypt Hash, JWT Issue, Rate Limit, GDPR Erase</text>
  </g>

  <!-- PROCESS 2.0: Log / OCR & Validate Readings -->
  <g transform="translate(310, 300)">
    <rect width="285" height="114" rx="18" fill="#FFFFFF" stroke="#B45309" stroke-width="2.5"/>
    <line x1="0" y1="34" x2="285" y2="34" stroke="#B45309" stroke-width="1.8"/>
    <text x="142" y="23" text-anchor="middle" font-size="13.5" font-weight="800" fill="#B45309">Process 2.0</text>
    <text x="142" y="60" text-anchor="middle" font-size="15" font-weight="800" fill="#1E293B">OCR / Log &amp; Validate CRUD</text>
    <text x="142" y="82" text-anchor="middle" font-size="12" fill="#475569">Canvas Binarise &rarr; Confirm Digits</text>
    <text x="142" y="99" text-anchor="middle" font-size="12" fill="#475569">Monotonic Guard (New &ge; Previous)</text>
  </g>

  <!-- PROCESS 3.0: Forecasting & Tariff Engine -->
  <g transform="translate(755, 220)">
    <rect width="310" height="122" rx="18" fill="#F0FDFA" stroke="#0F766E" stroke-width="2.5"/>
    <line x1="0" y1="34" x2="310" y2="34" stroke="#0F766E" stroke-width="1.8"/>
    <text x="155" y="23" text-anchor="middle" font-size="13.5" font-weight="800" fill="#0F766E">Process 3.0</text>
    <text x="155" y="62" text-anchor="middle" font-size="15" font-weight="800" fill="#0F2C59">Forecasting &amp; Tariff Engine</text>
    <text x="155" y="84" text-anchor="middle" font-size="12" fill="#475569">Linear vs. Weighted MA + Low/Exp/High</text>
    <text x="155" y="104" text-anchor="middle" font-size="12" fill="#475569">Elec/Gas Slabs + Standing + Extra + Tax %</text>
  </g>

  <!-- PROCESS 4.0: Anomaly, Budget & Savings -->
  <g transform="translate(755, 430)">
    <rect width="310" height="122" rx="18" fill="#FFFBEB" stroke="#B45309" stroke-width="2.5"/>
    <line x1="0" y1="34" x2="310" y2="34" stroke="#B45309" stroke-width="1.8"/>
    <text x="155" y="23" text-anchor="middle" font-size="13.5" font-weight="800" fill="#B45309">Process 4.0</text>
    <text x="155" y="62" text-anchor="middle" font-size="15" font-weight="800" fill="#1E293B">Anomaly, Budget &amp; Savings</text>
    <text x="155" y="84" text-anchor="middle" font-size="12" fill="#475569">Spike Detection (&ge;35%) + Extra Cost</text>
    <text x="155" y="104" text-anchor="middle" font-size="12" fill="#475569">75%/90%/100% Budget &amp; CO&#x2082; Tips</text>
  </g>

  <!-- PROCESS 5.0: Monthly Report & Peer Comparison -->
  <g transform="translate(310, 600)">
    <rect width="305" height="118" rx="18" fill="#F5F3FF" stroke="#4C1D95" stroke-width="2.5"/>
    <line x1="0" y1="34" x2="305" y2="34" stroke="#4C1D95" stroke-width="1.8"/>
    <text x="152" y="23" text-anchor="middle" font-size="13.5" font-weight="800" fill="#4C1D95">Process 5.0</text>
    <text x="152" y="60" text-anchor="middle" font-size="15" font-weight="800" fill="#0F2C59">Peer Comparison &amp; PDF Report</text>
    <text x="152" y="82" text-anchor="middle" font-size="12" fill="#475569">Current vs. Previous Month + Elec/Gas Share</text>
    <text x="152" y="102" text-anchor="middle" font-size="12" fill="#475569">Peer Tier % Diff + Downloadable PDF View</text>
  </g>

  <!-- DATA STORES (Open-ended right border — Gane & Sarson / Yourdon notation) -->
  <!-- D1 Users -->
  <g transform="translate(1220, 50)">
    <path d="M 290 0 L 0 0 L 0 82 L 290 82" fill="#EFF6FF" stroke="#1D4E89" stroke-width="2.5"/>
    <line x1="54" y1="0" x2="54" y2="82" stroke="#1D4E89" stroke-width="2"/>
    <text x="27" y="47" text-anchor="middle" font-size="15" font-weight="800" fill="#1D4E89">D1</text>
    <text x="172" y="36" text-anchor="middle" font-size="15" font-weight="800" fill="#0F2C59">Users Collection</text>
    <text x="172" y="58" text-anchor="middle" font-size="12" fill="#475569">email, scrypt hash, householdSize</text>
  </g>

  <!-- D2 MeterReadings -->
  <g transform="translate(1220, 210)">
    <path d="M 290 0 L 0 0 L 0 86 L 290 86" fill="#F0FDFA" stroke="#0F766E" stroke-width="2.5"/>
    <line x1="54" y1="0" x2="54" y2="86" stroke="#0F766E" stroke-width="2"/>
    <text x="27" y="49" text-anchor="middle" font-size="15" font-weight="800" fill="#0F766E">D2</text>
    <text x="172" y="38" text-anchor="middle" font-size="15" font-weight="800" fill="#0F2C59">MeterReadings</text>
    <text x="172" y="60" text-anchor="middle" font-size="12" fill="#475569">utilityType, readingValue, date, method</text>
  </g>

  <!-- D3 Tariffs & Budgets -->
  <g transform="translate(1220, 395)">
    <path d="M 290 0 L 0 0 L 0 86 L 290 86" fill="#FFFBEB" stroke="#B45309" stroke-width="2.5"/>
    <line x1="54" y1="0" x2="54" y2="86" stroke="#B45309" stroke-width="2"/>
    <text x="27" y="49" text-anchor="middle" font-size="15" font-weight="800" fill="#B45309">D3</text>
    <text x="172" y="38" text-anchor="middle" font-size="15" font-weight="800" fill="#1E293B">Tariff &amp; Budget Configs</text>
    <text x="172" y="60" text-anchor="middle" font-size="12" fill="#475569">slabs, standing, tax%, budget limits</text>
  </g>

  <!-- D4 Anonymised Benchmarks -->
  <g transform="translate(1220, 610)">
    <path d="M 290 0 L 0 0 L 0 86 L 290 86" fill="#F5F3FF" stroke="#4C1D95" stroke-width="2.5"/>
    <line x1="54" y1="0" x2="54" y2="86" stroke="#4C1D95" stroke-width="2"/>
    <text x="27" y="49" text-anchor="middle" font-size="15" font-weight="800" fill="#4C1D95">D4</text>
    <text x="172" y="38" text-anchor="middle" font-size="15" font-weight="800" fill="#4C1D95">Peer Benchmarks</text>
    <text x="172" y="60" text-anchor="middle" font-size="12" fill="#475569">Tier averages (Elec kWh / Gas m&sup3;)</text>
  </g>

  <!-- DATA FLOWS -->
  <!-- User <-> P1 -->
  <path d="M 112 185 L 112 85 L 310 85" fill="none" stroke="#1D4E89" stroke-width="2.2" marker-end="url(#dfdArr)"/>
  <text x="205" y="75" text-anchor="middle" font-size="12" font-weight="700" fill="#1D4E89">Credentials / Register</text>
  <path d="M 310 118 L 155 118 L 155 185" fill="none" stroke="#0F766E" stroke-width="2" marker-end="url(#dfdTeal)"/>
  <text x="230" y="136" text-anchor="middle" font-size="11.5" font-weight="700" fill="#0F766E">Signed JWT</text>

  <!-- User -> P2 -->
  <path d="M 155 295 L 155 352 L 310 352" fill="none" stroke="#B45309" stroke-width="2.2" marker-end="url(#dfdAmber)"/>
  <text x="228" y="340" text-anchor="middle" font-size="11.5" font-weight="700" fill="#B45309">Photo / Numeric</text>
  <text x="228" y="368" text-anchor="middle" font-size="11.5" font-weight="700" fill="#B45309">Reading (CRUD)</text>

  <!-- P1 <-> D1 -->
  <line x1="595" y1="88" x2="1220" y2="88" stroke="#1D4E89" stroke-width="2.2" marker-end="url(#dfdArr)"/>
  <text x="910" y="78" text-anchor="middle" font-size="12" font-weight="700" fill="#1D4E89">Store / Verify User &amp; Cascade Erase</text>

  <!-- P2 -> D2 -->
  <path d="M 595 322 L 690 322 L 690 175 L 1360 175 L 1360 210" fill="none" stroke="#0F766E" stroke-width="2.2" marker-end="url(#dfdTeal)"/>
  <text x="985" y="166" text-anchor="middle" font-size="12" font-weight="700" fill="#0F766E">Validated Numeric Reading (No Raw Photo)</text>

  <!-- D2 -> P3 -->
  <line x1="1220" y1="255" x2="1065" y2="255" stroke="#0F766E" stroke-width="2.2" marker-end="url(#dfdTeal)"/>
  <text x="1142" y="246" text-anchor="middle" font-size="11.5" font-weight="700" fill="#0F766E">Sorted Readings</text>

  <!-- D3 -> P3 & P4 -->
  <path d="M 1220 415 L 1140 415 L 1140 302 L 1065 302" fill="none" stroke="#B45309" stroke-width="2" marker-end="url(#dfdAmber)"/>
  <text x="1142" y="395" text-anchor="middle" font-size="11.5" font-weight="700" fill="#B45309">Slabs &amp; Tax</text>
  <line x1="1220" y1="468" x2="1065" y2="468" stroke="#B45309" stroke-width="2" marker-end="url(#dfdAmber)"/>
  <text x="1142" y="459" text-anchor="middle" font-size="11.5" font-weight="700" fill="#B45309">Budget Limits</text>

  <!-- P3 -> P4 -->
  <line x1="910" y1="342" x2="910" y2="430" stroke="#0F766E" stroke-width="2.2" marker-end="url(#dfdTeal)"/>
  <text x="896" y="382" text-anchor="end" font-size="11.5" font-weight="700" fill="#0F766E">Projected Units, Cost</text>
  <text x="896" y="398" text-anchor="end" font-size="11.5" font-weight="700" fill="#0F766E">&amp; Daily Intervals</text>

  <!-- P4 -> P5 -->
  <path d="M 910 552 L 910 640 L 615 640" fill="none" stroke="#1D4E89" stroke-width="2.2" marker-end="url(#dfdArr)"/>
  <text x="770" y="630" text-anchor="middle" font-size="12" font-weight="700" fill="#1D4E89">Forecast + Anomalies + Alerts + Tips</text>

  <!-- D4 -> P5 -->
  <line x1="1220" y1="670" x2="615" y2="670" stroke="#4C1D95" stroke-width="2.2" marker-end="url(#dfdArr)"/>
  <text x="945" y="690" text-anchor="middle" font-size="12" font-weight="700" fill="#4C1D95">Anonymised Peer Tier Averages (Elec &amp; Gas)</text>

  <!-- P5 -> User (Dashboard & PDF) -->
  <path d="M 310 622 L 240 622 L 240 245 L 205 245" fill="none" stroke="#0F766E" stroke-width="2.4" marker-end="url(#dfdTeal)"/>
  <text x="165" y="478" text-anchor="middle" font-size="12" font-weight="800" fill="#0F766E">Live Dashboard,</text>
  <text x="165" y="496" text-anchor="middle" font-size="12" font-weight="800" fill="#0F766E">Alerts &amp; PDF Report</text>

  <!-- Admin -> D3 & D4 -->
  <path d="M 112 706 L 112 768 L 1365 768 L 1365 696" fill="none" stroke="#4C1D95" stroke-width="2" stroke-dasharray="6,4" marker-end="url(#dfdArr)"/>
  <text x="740" y="758" text-anchor="middle" font-size="12" font-weight="700" fill="#4C1D95">Admin Updates Global Default PKR/GBP Tariff Slabs (D3) &amp; Anonymised Peer Seeds (D4)</text>
</svg>`;

renderPng(
  wrapPage('BillSense — Level 1 Data Flow Diagram (DFD)', 'End-to-End Data Movement, Local Browser OCR Privacy Boundary & 4 Persistent Data Stores', dfdSvg, 1600, 930),
  'dfd-level1.png', 1600, 930
);

// =========================================================================
// 4. UPDATED ERD (Crow's Foot Cardinality + Exact Field Types + 5 Collections)
// =========================================================================
const erdSvg = `
<svg viewBox="0 0 1540 820" width="1540" height="820" xmlns="http://www.w3.org/2000/svg" font-family="Segoe UI, Calibri, Arial, sans-serif">
  <!-- Users Collection (Center-Left) -->
  <g transform="translate(40, 210)">
    <rect width="340" height="330" rx="10" fill="#FFFFFF" stroke="#1D4E89" stroke-width="2.6"/>
    <rect width="340" height="42" rx="8" fill="#1D4E89"/>
    <text x="170" y="27" text-anchor="middle" font-size="16" font-weight="800" fill="#FFFFFF">Users (Collection)</text>
    <rect x="0" y="42" width="340" height="28" fill="#EFF6FF"/>
    <text x="14" y="61" font-size="12" font-weight="800" fill="#0F2C59">KEY</text>
    <text x="64" y="61" font-size="12" font-weight="800" fill="#0F2C59">FIELD NAME</text>
    <text x="200" y="61" font-size="12" font-weight="800" fill="#0F2C59">TYPE / CONSTRAINT</text>

    <text x="14" y="92" font-size="12" font-weight="800" fill="#B45309">PK</text>
    <text x="64" y="92" font-size="12.5" font-weight="700" fill="#0F2C59">_id</text>
    <text x="200" y="92" font-size="12" fill="#475569">ObjectId (Unique)</text>

    <text x="64" y="120" font-size="12.5" fill="#1E293B">name</text>
    <text x="200" y="120" font-size="12" fill="#475569">String (Required)</text>

    <text x="14" y="148" font-size="11.5" font-weight="800" fill="#0F766E">UK</text>
    <text x="64" y="148" font-size="12.5" fill="#1E293B">email</text>
    <text x="200" y="148" font-size="12" fill="#475569">String (Unique Index)</text>

    <text x="64" y="176" font-size="12.5" fill="#1E293B">passwordHash</text>
    <text x="200" y="176" font-size="12" fill="#475569">String (scrypt/bcrypt)</text>

    <text x="14" y="204" font-size="11.5" font-weight="800" fill="#4C1D95">FK</text>
    <text x="64" y="204" font-size="12.5" fill="#1E293B">householdSize</text>
    <text x="200" y="204" font-size="12" fill="#475569">Enum(small|med|large)</text>

    <text x="64" y="232" font-size="12.5" fill="#1E293B">role</text>
    <text x="200" y="232" font-size="12" fill="#475569">Enum(user|admin)</text>

    <text x="64" y="260" font-size="12.5" fill="#1E293B">createdAt</text>
    <text x="200" y="260" font-size="12" fill="#475569">ISODate (Indexed)</text>

    <rect x="12" y="280" width="316" height="38" rx="6" fill="#F0FDFA" stroke="#0F766E" stroke-width="1.2"/>
    <text x="170" y="297" text-anchor="middle" font-size="11" font-weight="700" fill="#0F766E">UK GDPR Data Minimisation Applied:</text>
    <text x="170" y="311" text-anchor="middle" font-size="10.5" fill="#475569">No address, no national ID, no meter serial number</text>
  </g>

  <!-- MeterReadings Collection (Top Right) -->
  <g transform="translate(565, 25)">
    <rect width="380" height="295" rx="10" fill="#FFFFFF" stroke="#0F766E" stroke-width="2.6"/>
    <rect width="380" height="42" rx="8" fill="#0F766E"/>
    <text x="190" y="27" text-anchor="middle" font-size="16" font-weight="800" fill="#FFFFFF">MeterReadings (Collection)</text>
    <rect x="0" y="42" width="380" height="28" fill="#F0FDFA"/>
    <text x="14" y="61" font-size="12" font-weight="800" fill="#0F766E">KEY</text>
    <text x="64" y="61" font-size="12" font-weight="800" fill="#0F766E">FIELD NAME</text>
    <text x="210" y="61" font-size="12" font-weight="800" fill="#0F766E">TYPE / CONSTRAINT</text>

    <text x="14" y="92" font-size="12" font-weight="800" fill="#B45309">PK</text>
    <text x="64" y="92" font-size="12.5" font-weight="700" fill="#0F2C59">_id</text>
    <text x="210" y="92" font-size="12" fill="#475569">ObjectId</text>

    <text x="14" y="120" font-size="12" font-weight="800" fill="#1D4E89">FK</text>
    <text x="64" y="120" font-size="12.5" font-weight="700" fill="#1E293B">userId</text>
    <text x="210" y="120" font-size="12" fill="#475569">ObjectId &rarr; Users._id</text>

    <text x="64" y="148" font-size="12.5" fill="#1E293B">utilityType</text>
    <text x="210" y="148" font-size="12" fill="#475569">Enum(electricity|gas)</text>

    <text x="64" y="176" font-size="12.5" fill="#1E293B">readingValue</text>
    <text x="210" y="176" font-size="12" fill="#475569">Double (&ge; 0, Monotonic)</text>

    <text x="64" y="204" font-size="12.5" fill="#1E293B">readingDate</text>
    <text x="210" y="204" font-size="12" fill="#475569">ISODate (Compound Idx)</text>

    <text x="64" y="232" font-size="12.5" fill="#1E293B">entryMethod</text>
    <text x="210" y="232" font-size="12" fill="#475569">Enum(manual|ocr)</text>

    <text x="64" y="260" font-size="12.5" fill="#1E293B">updatedAt</text>
    <text x="210" y="260" font-size="12" fill="#475569">ISODate (PUT Edit Audit)</text>

    <text x="14" y="284" font-size="11" font-weight="700" fill="#0F766E">Index: { userId: 1, utilityType: 1, readingDate: 1 }</text>
  </g>

  <!-- TariffConfigs Collection (Middle Right) -->
  <g transform="translate(565, 360)">
    <rect width="380" height="270" rx="10" fill="#FFFFFF" stroke="#B45309" stroke-width="2.6"/>
    <rect width="380" height="42" rx="8" fill="#B45309"/>
    <text x="190" y="27" text-anchor="middle" font-size="16" font-weight="800" fill="#FFFFFF">TariffConfigs (Collection)</text>
    <rect x="0" y="42" width="380" height="28" fill="#FFFBEB"/>
    <text x="14" y="61" font-size="12" font-weight="800" fill="#B45309">KEY</text>
    <text x="64" y="61" font-size="12" font-weight="800" fill="#B45309">FIELD NAME</text>
    <text x="210" y="61" font-size="12" font-weight="800" fill="#B45309">TYPE / CONSTRAINT</text>

    <text x="14" y="92" font-size="12" font-weight="800" fill="#B45309">PK</text>
    <text x="64" y="92" font-size="12.5" font-weight="700" fill="#0F2C59">_id</text>
    <text x="210" y="92" font-size="12" fill="#475569">ObjectId</text>

    <text x="14" y="120" font-size="12" font-weight="800" fill="#1D4E89">FK</text>
    <text x="64" y="120" font-size="12.5" font-weight="700" fill="#1E293B">userId</text>
    <text x="210" y="120" font-size="12" fill="#475569">ObjectId &rarr; Users._id</text>

    <text x="64" y="148" font-size="12.5" fill="#1E293B">utilityType</text>
    <text x="210" y="148" font-size="12" fill="#475569">Enum(electricity|gas)</text>

    <text x="64" y="176" font-size="12.5" fill="#1E293B">currency</text>
    <text x="210" y="176" font-size="12" fill="#475569">Enum(PKR|GBP)</text>

    <text x="64" y="204" font-size="12.5" fill="#1E293B">slabs[]</text>
    <text x="210" y="204" font-size="12" fill="#475569">Array&lt;{limit, rate}&gt;</text>

    <text x="64" y="232" font-size="12.5" fill="#1E293B">standing / extra</text>
    <text x="210" y="232" font-size="12" fill="#475569">Double (&ge; 0)</text>

    <text x="64" y="256" font-size="12.5" fill="#1E293B">taxPct / co2Factor</text>
    <text x="210" y="256" font-size="12" fill="#475569">Double (0–100% / kg)</text>
  </g>

  <!-- BudgetConfigs Collection (Top Far-Right) -->
  <g transform="translate(1105, 65)">
    <rect width="390" height="245" rx="10" fill="#FFFFFF" stroke="#4C1D95" stroke-width="2.6"/>
    <rect width="390" height="42" rx="8" fill="#4C1D95"/>
    <text x="195" y="27" text-anchor="middle" font-size="16" font-weight="800" fill="#FFFFFF">BudgetConfigs (Collection)</text>
    <rect x="0" y="42" width="390" height="28" fill="#F5F3FF"/>
    <text x="14" y="61" font-size="12" font-weight="800" fill="#4C1D95">KEY</text>
    <text x="64" y="61" font-size="12" font-weight="800" fill="#4C1D95">FIELD NAME</text>
    <text x="218" y="61" font-size="12" font-weight="800" fill="#4C1D95">TYPE / CONSTRAINT</text>

    <text x="14" y="92" font-size="12" font-weight="800" fill="#B45309">PK</text>
    <text x="64" y="92" font-size="12.5" font-weight="700" fill="#0F2C59">_id</text>
    <text x="218" y="92" font-size="12" fill="#475569">ObjectId</text>

    <text x="14" y="120" font-size="12" font-weight="800" fill="#1D4E89">FK/UK</text>
    <text x="64" y="120" font-size="12.5" font-weight="700" fill="#1E293B">userId</text>
    <text x="218" y="120" font-size="12" fill="#475569">ObjectId (Unique 1:1)</text>

    <text x="64" y="148" font-size="12.5" fill="#1E293B">electricityBudget</text>
    <text x="218" y="148" font-size="12" fill="#475569">Double (&gt; 0)</text>

    <text x="64" y="176" font-size="12.5" fill="#1E293B">gasBudget</text>
    <text x="218" y="176" font-size="12" fill="#475569">Double (&gt; 0)</text>

    <text x="64" y="204" font-size="12.5" fill="#1E293B">alertThresholds</text>
    <text x="218" y="204" font-size="12" fill="#475569">Int[] ([75, 90, 100])</text>

    <text x="64" y="230" font-size="12.5" fill="#1E293B">updatedAt</text>
    <text x="218" y="230" font-size="12" fill="#475569">ISODate</text>
  </g>

  <!-- AnonymisedBenchmarks Collection (Bottom Far-Right) -->
  <g transform="translate(1105, 430)">
    <rect width="390" height="250" rx="10" fill="#FFFFFF" stroke="#0F2C59" stroke-width="2.6"/>
    <rect width="390" height="42" rx="8" fill="#0F2C59"/>
    <text x="195" y="27" text-anchor="middle" font-size="15.5" font-weight="800" fill="#FFFFFF">AnonymisedBenchmarks (Collection)</text>
    <rect x="0" y="42" width="390" height="28" fill="#EFF6FF"/>
    <text x="14" y="61" font-size="12" font-weight="800" fill="#0F2C59">KEY</text>
    <text x="64" y="61" font-size="12" font-weight="800" fill="#0F2C59">FIELD NAME</text>
    <text x="225" y="61" font-size="12" font-weight="800" fill="#0F2C59">TYPE / CONSTRAINT</text>

    <text x="14" y="92" font-size="12" font-weight="800" fill="#B45309">PK</text>
    <text x="64" y="92" font-size="12.5" font-weight="700" fill="#0F2C59">householdSize</text>
    <text x="225" y="92" font-size="12" fill="#475569">Enum(small|med|large)</text>

    <text x="64" y="120" font-size="12.5" fill="#1E293B">avgMonthlyKwh</text>
    <text x="225" y="120" font-size="12" fill="#475569">Double (Elec Peer Avg)</text>

    <text x="64" y="148" font-size="12.5" fill="#1E293B">avgMonthlyGasM3</text>
    <text x="225" y="148" font-size="12" fill="#475569">Double (Gas Peer Avg)</text>

    <text x="64" y="176" font-size="12.5" fill="#1E293B">sampleCount</text>
    <text x="225" y="176" font-size="12" fill="#475569">Integer (k-Anon &ge; 10)</text>

    <text x="64" y="204" font-size="12.5" fill="#1E293B">source</text>
    <text x="225" y="204" font-size="12" fill="#475569">Enum(seeded|live_agg)</text>

    <text x="14" y="234" font-size="11" font-weight="700" fill="#4C1D95">Zero PII stored — strictly aggregated by tier</text>
  </g>

  <!-- CROW'S FOOT RELATIONSHIP LINES -->
  <!-- Users (1) ---< (0..*) MeterReadings -->
  <path d="M 380 280 L 470 280 L 470 155 L 565 155" fill="none" stroke="#0F766E" stroke-width="2.5"/>
  <!-- 1 bar at Users -->
  <line x1="396" y1="268" x2="396" y2="292" stroke="#0F766E" stroke-width="2.5"/>
  <!-- Crow's foot at MeterReadings -->
  <line x1="565" y1="155" x2="544" y2="143" stroke="#0F766E" stroke-width="2.5"/>
  <line x1="565" y1="155" x2="544" y2="167" stroke="#0F766E" stroke-width="2.5"/>
  <circle cx="536" cy="155" r="5" fill="#FFFFFF" stroke="#0F766E" stroke-width="2.2"/>
  <text x="470" y="143" text-anchor="middle" font-size="12.5" font-weight="800" fill="#0F766E">1 : N (logs)</text>

  <!-- Users (1) ---< (1..2) TariffConfigs -->
  <path d="M 380 410 L 470 410 L 470 475 L 565 475" fill="none" stroke="#B45309" stroke-width="2.5"/>
  <line x1="396" y1="398" x2="396" y2="422" stroke="#B45309" stroke-width="2.5"/>
  <line x1="565" y1="475" x2="544" y2="463" stroke="#B45309" stroke-width="2.5"/>
  <line x1="565" y1="475" x2="544" y2="487" stroke="#B45309" stroke-width="2.5"/>
  <line x1="540" y1="464" x2="540" y2="486" stroke="#B45309" stroke-width="2.2"/>
  <text x="470" y="496" text-anchor="middle" font-size="12.5" font-weight="800" fill="#B45309">1 : 1..2 (Elec &amp; Gas)</text>

  <!-- Users (1) ---- (1) BudgetConfigs -->
  <path d="M 210 210 L 210 10 L 1030 10 L 1030 165 L 1105 165" fill="none" stroke="#4C1D95" stroke-width="2.4"/>
  <line x1="198" y1="194" x2="222" y2="194" stroke="#4C1D95" stroke-width="2.5"/>
  <line x1="1088" y1="153" x2="1088" y2="177" stroke="#4C1D95" stroke-width="2.5"/>
  <line x1="1096" y1="153" x2="1096" y2="177" stroke="#4C1D95" stroke-width="2.5"/>
  <text x="1125" y="34" text-anchor="middle" font-size="12.5" font-weight="800" fill="#4C1D95">1 : 1 (sets monthly budget)</text>

  <!-- Users (N) >--- (1) AnonymisedBenchmarks -->
  <path d="M 210 540 L 210 735 L 1300 735 L 1300 680" fill="none" stroke="#0F2C59" stroke-width="2.4" stroke-dasharray="7,4"/>
  <line x1="210" y1="540" x2="198" y2="560" stroke="#0F2C59" stroke-width="2.4"/>
  <line x1="210" y1="540" x2="222" y2="560" stroke="#0F2C59" stroke-width="2.4"/>
  <line x1="1288" y1="696" x2="1312" y2="696" stroke="#0F2C59" stroke-width="2.5"/>
  <text x="760" y="725" text-anchor="middle" font-size="12.5" font-weight="800" fill="#0F2C59">N : 1 — Users.householdSize joins AnonymisedBenchmarks.householdSize (Zero PII Exposure)</text>

  <!-- Legend -->
  <rect x="40" y="758" width="1455" height="44" rx="8" fill="#F8FAFC" stroke="#CBD5E1" stroke-width="1.5"/>
  <text x="64" y="785" font-size="12.5" font-weight="800" fill="#0F2C59">Legend (Crow's Foot ERD):</text>
  <text x="245" y="785" font-size="12" fill="#1E293B"><tspan font-weight="800" fill="#B45309">PK</tspan> = Primary Key   |   <tspan font-weight="800" fill="#1D4E89">FK</tspan> = Foreign Key   |   <tspan font-weight="800" fill="#0F766E">UK</tspan> = Unique Key   |   <tspan font-weight="800" fill="#0F766E">1:N</tspan> = One-to-Many (Cascading Delete on GDPR Erasure)   |   <tspan font-weight="800" fill="#4C1D95">1:1</tspan> = One-to-One</text>
</svg>`;

renderPng(
  wrapPage('BillSense — Updated Database Entity-Relationship Diagram (ERD)', 'MongoDB / Mongoose Schema with Explicit Crow\'s-Foot Cardinality, Field Types & UK GDPR Cascade', erdSvg, 1600, 940),
  'erd-updated.png', 1600, 940
);

// =========================================================================
// 5. UML DEPLOYMENT DIAGRAM (Client -> Vercel -> Render -> MongoDB Atlas + CI)
// =========================================================================
const deploySvg = `
<svg viewBox="0 0 1540 800" width="1540" height="800" xmlns="http://www.w3.org/2000/svg" font-family="Segoe UI, Calibri, Arial, sans-serif">
  <defs>
    <marker id="depArr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="#1D4E89"/>
    </marker>
    <marker id="depTeal" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="#0F766E"/>
    </marker>
  </defs>

  <!-- Node 1: Client Device (3D UML Deployment Node Box) -->
  <g transform="translate(25, 65)">
    <polygon points="0,16 18,0 350,0 332,16" fill="#DBEAFE" stroke="#1D4E89" stroke-width="2"/>
    <polygon points="332,16 350,0 350,455 332,471" fill="#BFDBFE" stroke="#1D4E89" stroke-width="2"/>
    <rect x="0" y="16" width="332" height="455" fill="#EFF6FF" stroke="#1D4E89" stroke-width="2.4"/>
    <text x="166" y="46" text-anchor="middle" font-size="13" font-weight="800" fill="#1D4E89">&laquo;device&raquo;</text>
    <text x="166" y="68" text-anchor="middle" font-size="16" font-weight="800" fill="#0F2C59">User Browser (Desktop / Mobile)</text>
    <line x1="16" y1="82" x2="316" y2="82" stroke="#93C5FD" stroke-width="1.5"/>

    <rect x="20" y="100" width="292" height="108" rx="8" fill="#FFFFFF" stroke="#1D4E89" stroke-width="1.8"/>
    <text x="166" y="124" text-anchor="middle" font-size="13.5" font-weight="800" fill="#0F2C59">&laquo;artifact&raquo; React / SPA UI</text>
    <text x="166" y="146" text-anchor="middle" font-size="12" fill="#475569">4-Tab Responsive Dashboard</text>
    <text x="166" y="166" text-anchor="middle" font-size="12" fill="#475569">JWT Bearer Auth + CRUD Forms</text>
    <text x="166" y="186" text-anchor="middle" font-size="12" fill="#475569">Monthly Report + Print-to-PDF</text>

    <rect x="20" y="230" width="292" height="114" rx="8" fill="#FFFBEB" stroke="#B45309" stroke-width="2"/>
    <text x="166" y="255" text-anchor="middle" font-size="13.5" font-weight="800" fill="#B45309">&laquo;component&raquo; Local OCR Engine</text>
    <text x="166" y="277" text-anchor="middle" font-size="12" fill="#1E293B">HTML5 Canvas Greyscale &amp; Binarise</text>
    <text x="166" y="297" text-anchor="middle" font-size="12" fill="#1E293B">Tesseract.js WASM Worker</text>
    <text x="166" y="319" text-anchor="middle" font-size="11.5" font-weight="700" fill="#B45309">Photos Never Leave Device</text>

    <rect x="20" y="366" width="292" height="82" rx="8" fill="#F0FDFA" stroke="#0F766E" stroke-width="1.8"/>
    <text x="166" y="392" text-anchor="middle" font-size="13" font-weight="800" fill="#0F766E">&laquo;storage&raquo; Browser Session</text>
    <text x="166" y="414" text-anchor="middle" font-size="12" fill="#475569">In-Memory Auth Token + UI State</text>
    <text x="166" y="434" text-anchor="middle" font-size="12" fill="#475569">HTTPS TLS 1.3 Only</text>
  </g>

  <!-- Node 2: Vercel Edge CDN -->
  <g transform="translate(425, 65)">
    <polygon points="0,16 18,0 285,0 267,16" fill="#CCFBF1" stroke="#0F766E" stroke-width="2"/>
    <polygon points="267,16 285,0 285,180 267,196" fill="#99F6E4" stroke="#0F766E" stroke-width="2"/>
    <rect x="0" y="16" width="267" height="180" fill="#F0FDFA" stroke="#0F766E" stroke-width="2.4"/>
    <text x="133" y="45" text-anchor="middle" font-size="13" font-weight="800" fill="#0F766E">&laquo;cloud hosting&raquo;</text>
    <text x="133" y="67" text-anchor="middle" font-size="16" font-weight="800" fill="#0F2C59">Vercel Edge CDN</text>
    <line x1="16" y1="80" x2="251" y2="80" stroke="#5EEAD4" stroke-width="1.5"/>
    <rect x="18" y="96" width="231" height="82" rx="8" fill="#FFFFFF" stroke="#0F766E" stroke-width="1.8"/>
    <text x="133" y="120" text-anchor="middle" font-size="13" font-weight="800" fill="#0F766E">&laquo;artifact&raquo; Static Bundle</text>
    <text x="133" y="142" text-anchor="middle" font-size="12" fill="#475569">Vite Minified HTML/CSS/JS</text>
    <text x="133" y="162" text-anchor="middle" font-size="12" fill="#475569">Auto SSL + Global Edge Cache</text>
  </g>

  <!-- Node 3: Render Cloud API Server -->
  <g transform="translate(425, 295)">
    <polygon points="0,16 18,0 645,0 627,16" fill="#DBEAFE" stroke="#0F2C59" stroke-width="2"/>
    <polygon points="627,16 645,0 645,235 627,251" fill="#BFDBFE" stroke="#0F2C59" stroke-width="2"/>
    <rect x="0" y="16" width="627" height="235" fill="#FFFFFF" stroke="#0F2C59" stroke-width="2.6"/>
    <text x="313" y="44" text-anchor="middle" font-size="13" font-weight="800" fill="#1D4E89">&laquo;execution environment&raquo;</text>
    <text x="313" y="66" text-anchor="middle" font-size="16.5" font-weight="800" fill="#0F2C59">Render Cloud — Node.js 20+ / Express REST API</text>
    <line x1="18" y1="80" x2="609" y2="80" stroke="#CBD5E1" stroke-width="1.5"/>

    <rect x="18" y="96" width="184" height="134" rx="8" fill="#EFF6FF" stroke="#1D4E89" stroke-width="1.8"/>
    <text x="110" y="120" text-anchor="middle" font-size="13" font-weight="800" fill="#0F2C59">Security &amp; Auth</text>
    <text x="110" y="142" text-anchor="middle" font-size="11.5" fill="#475569">Rate Limiter (429)</text>
    <text x="110" y="162" text-anchor="middle" font-size="11.5" fill="#475569">scrypt + JWT Verify</text>
    <text x="110" y="182" text-anchor="middle" font-size="11.5" fill="#475569">Security Headers</text>
    <text x="110" y="202" text-anchor="middle" font-size="11.5" fill="#475569">GDPR Cascade Route</text>

    <rect x="220" y="96" width="186" height="134" rx="8" fill="#F0FDFA" stroke="#0F766E" stroke-width="1.8"/>
    <text x="313" y="120" text-anchor="middle" font-size="13" font-weight="800" fill="#0F766E">Forecasting Core</text>
    <text x="313" y="142" text-anchor="middle" font-size="11.5" fill="#475569">Linear &amp; Weighted MA</text>
    <text x="313" y="162" text-anchor="middle" font-size="11.5" fill="#475569">Low / Exp / High Band</text>
    <text x="313" y="182" text-anchor="middle" font-size="11.5" fill="#475569">Elec &amp; Gas Tariff Slabs</text>
    <text x="313" y="202" text-anchor="middle" font-size="11.5" fill="#475569">Standing + Extra + Tax</text>

    <rect x="424" y="96" width="184" height="134" rx="8" fill="#FFFBEB" stroke="#B45309" stroke-width="1.8"/>
    <text x="516" y="120" text-anchor="middle" font-size="13" font-weight="800" fill="#B45309">Intelligence Engine</text>
    <text x="516" y="142" text-anchor="middle" font-size="11.5" fill="#475569">Spike Detection (&ge;35%)</text>
    <text x="516" y="162" text-anchor="middle" font-size="11.5" fill="#475569">Budget 75/90/100%</text>
    <text x="516" y="182" text-anchor="middle" font-size="11.5" fill="#475569">Peer CO&#x2082; &amp; Cash Tips</text>
    <text x="516" y="202" text-anchor="middle" font-size="11.5" fill="#475569">Monthly JSON Report</text>
  </g>

  <!-- Node 4: MongoDB Atlas Cloud -->
  <g transform="translate(1150, 295)">
    <polygon points="0,16 18,0 365,0 347,16" fill="#EDE9FE" stroke="#4C1D95" stroke-width="2"/>
    <polygon points="347,16 365,0 365,235 347,251" fill="#DDD6FE" stroke="#4C1D95" stroke-width="2"/>
    <rect x="0" y="16" width="347" height="235" fill="#F5F3FF" stroke="#4C1D95" stroke-width="2.6"/>
    <text x="173" y="44" text-anchor="middle" font-size="13" font-weight="800" fill="#4C1D95">&laquo;managed database&raquo;</text>
    <text x="173" y="66" text-anchor="middle" font-size="16" font-weight="800" fill="#0F2C59">MongoDB Atlas (M0 Cloud)</text>
    <line x1="16" y1="80" x2="331" y2="80" stroke="#C4B5FD" stroke-width="1.5"/>

    <rect x="20" y="96" width="307" height="134" rx="8" fill="#FFFFFF" stroke="#4C1D95" stroke-width="1.8"/>
    <text x="173" y="120" text-anchor="middle" font-size="13" font-weight="800" fill="#4C1D95">&laquo;database&raquo; billsense_prod</text>
    <text x="173" y="144" text-anchor="middle" font-size="12" fill="#1E293B">Users • MeterReadings</text>
    <text x="173" y="164" text-anchor="middle" font-size="12" fill="#1E293B">TariffConfigs • BudgetConfigs</text>
    <text x="173" y="184" text-anchor="middle" font-size="12" fill="#1E293B">AnonymisedBenchmarks</text>
    <text x="173" y="210" text-anchor="middle" font-size="11.5" font-weight="700" fill="#0F766E">TLS 1.3 + AES-256 At Rest</text>
  </g>

  <!-- Node 5: GitHub + GitHub Actions CI/CD (Bottom Full Strip) -->
  <g transform="translate(25, 600)">
    <polygon points="0,14 16,0 1488,0 1472,14" fill="#E2E8F0" stroke="#334155" stroke-width="2"/>
    <rect x="0" y="14" width="1472" height="145" fill="#F8FAFC" stroke="#334155" stroke-width="2.4"/>
    <text x="24" y="44" font-size="14" font-weight="800" fill="#334155">&laquo;CI/CD &amp; Source Control&raquo;  GitHub Repository (ajazabdullah15-wq/muhammad-abdullah-ajaz-billsense) + GitHub Actions</text>

    <rect x="24" y="62" width="310" height="76" rx="8" fill="#FFFFFF" stroke="#1D4E89" stroke-width="1.8"/>
    <text x="179" y="88" text-anchor="middle" font-size="13.5" font-weight="800" fill="#0F2C59">1. Git Push / PR Trigger</text>
    <text x="179" y="110" text-anchor="middle" font-size="12" fill="#475569">Sprint Branches &amp; Tagged Releases</text>
    <text x="179" y="128" text-anchor="middle" font-size="11.5" fill="#475569">(v0.0-init &rarr; v0.2-crud-proto &rarr; v1.0)</text>

    <rect x="385" y="62" width="335" height="76" rx="8" fill="#F0FDFA" stroke="#0F766E" stroke-width="1.8"/>
    <text x="552" y="88" text-anchor="middle" font-size="13.5" font-weight="800" fill="#0F766E">2. Automated Test Gate (.yml)</text>
    <text x="552" y="110" text-anchor="middle" font-size="12" fill="#475569">node --test (21 Unit, API &amp; Feature Tests)</text>
    <text x="552" y="128" text-anchor="middle" font-size="11.5" fill="#0F766E">Blocks Merge on Any Failing Assertion</text>

    <rect x="770" y="62" width="320" height="76" rx="8" fill="#EFF6FF" stroke="#1D4E89" stroke-width="1.8"/>
    <text x="930" y="88" text-anchor="middle" font-size="13.5" font-weight="800" fill="#1D4E89">3. Accuracy Regression Check</text>
    <text x="930" y="110" text-anchor="middle" font-size="12" fill="#475569">node scripts/evaluate_forecasting.js</text>
    <text x="930" y="128" text-anchor="middle" font-size="11.5" fill="#475569">Verifies MAPE &le; 10% Across 6 Datasets</text>

    <rect x="1140" y="62" width="308" height="76" rx="8" fill="#FFFBEB" stroke="#B45309" stroke-width="1.8"/>
    <text x="1294" y="88" text-anchor="middle" font-size="13.5" font-weight="800" fill="#B45309">4. Continuous Deployment</text>
    <text x="1294" y="110" text-anchor="middle" font-size="12" fill="#475569">Auto-Deploy SPA &rarr; Vercel Edge</text>
    <text x="1294" y="128" text-anchor="middle" font-size="11.5" fill="#475569">Auto-Deploy API &rarr; Render (.env secrets)</text>

    <line x1="334" y1="100" x2="385" y2="100" stroke="#0F766E" stroke-width="2.2" marker-end="url(#depTeal)"/>
    <line x1="720" y1="100" x2="770" y2="100" stroke="#1D4E89" stroke-width="2.2" marker-end="url(#depArr)"/>
    <line x1="1090" y1="100" x2="1140" y2="100" stroke="#1D4E89" stroke-width="2.2" marker-end="url(#depArr)"/>
  </g>

  <!-- Communication Links -->
  <!-- Client <-> Vercel -->
  <line x1="375" y1="165" x2="425" y2="165" stroke="#0F766E" stroke-width="2.5" marker-end="url(#depTeal)"/>
  <text x="400" y="142" text-anchor="middle" font-size="11" font-weight="800" fill="#0F766E">HTTPS</text>
  <text x="400" y="156" text-anchor="middle" font-size="10.5" fill="#475569">GET SPA</text>

  <!-- Client <-> Render -->
  <line x1="375" y1="415" x2="425" y2="415" stroke="#1D4E89" stroke-width="2.8" marker-end="url(#depArr)"/>
  <text x="400" y="392" text-anchor="middle" font-size="11" font-weight="800" fill="#1D4E89">REST</text>
  <text x="400" y="406" text-anchor="middle" font-size="10.5" fill="#475569">JWT/JSON</text>

  <!-- Render <-> MongoDB Atlas -->
  <line x1="1070" y1="415" x2="1150" y2="415" stroke="#4C1D95" stroke-width="2.8" marker-end="url(#depArr)"/>
  <text x="1110" y="390" text-anchor="middle" font-size="11" font-weight="800" fill="#4C1D95">MongoDB</text>
  <text x="1110" y="405" text-anchor="middle" font-size="10.5" fill="#475569">SRV + TLS</text>

  <!-- CI/CD Deploy Arrows Up (Routed cleanly around nodes without crossing) -->
  <path d="M 1294 600 L 1294 574 L 740 574 L 740 546" fill="none" stroke="#B45309" stroke-width="2.2" stroke-dasharray="6,4" marker-end="url(#depArr)"/>
  <path d="M 1294 574 L 1106 574 L 1106 165 L 712 165" fill="none" stroke="#B45309" stroke-width="2.2" stroke-dasharray="6,4" marker-end="url(#depTeal)"/>
  <text x="915" y="155" text-anchor="middle" font-size="11.5" font-weight="700" fill="#B45309">Auto-Deploy Static Bundle (Vercel)</text>
  <text x="955" y="566" text-anchor="middle" font-size="11.5" font-weight="700" fill="#B45309">Auto-Deploy API (Render)</text>
</svg>`;

renderPng(
  wrapPage('BillSense — UML Deployment & CI/CD Infrastructure Diagram', 'Browser Local OCR • Vercel Edge CDN • Render Express REST API • MongoDB Atlas • GitHub Actions', deploySvg, 1600, 920),
  'deployment-diagram.png', 1600, 920
);

// =========================================================================
// 6. FORECASTING, ANOMALY & BUDGET FLOWCHART
// =========================================================================
const flowSvg = `
<svg viewBox="0 0 1540 810" width="1540" height="810" xmlns="http://www.w3.org/2000/svg" font-family="Segoe UI, Calibri, Arial, sans-serif">
  <defs>
    <marker id="flArr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="#1D4E89"/>
    </marker>
    <marker id="flGreen" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="#0F766E"/>
    </marker>
    <marker id="flRed" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="#B91C1C"/>
    </marker>
  </defs>

  <!-- Step 1: START -->
  <rect x="40" y="55" width="230" height="72" rx="36" fill="#0F2C59" stroke="#0F2C59" stroke-width="2"/>
  <text x="155" y="87" text-anchor="middle" font-size="14.5" font-weight="800" fill="#FFFFFF">START: Meter Reading</text>
  <text x="155" y="107" text-anchor="middle" font-size="12" fill="#BFDBFE">Manual Input or Local OCR</text>

  <!-- Step 2: Decision — Monotonic Validation -->
  <polygon points="445,25 570,91 445,157 320,91" fill="#FFFBEB" stroke="#B45309" stroke-width="2.5"/>
  <text x="445" y="85" text-anchor="middle" font-size="13.5" font-weight="800" fill="#B45309">Reading &ge; Prev</text>
  <text x="445" y="104" text-anchor="middle" font-size="12" fill="#475569">&amp; Valid Date?</text>

  <!-- Reject Box -->
  <rect x="335" y="210" width="220" height="64" rx="10" fill="#FEF2F2" stroke="#B91C1C" stroke-width="2.2"/>
  <text x="445" y="238" text-anchor="middle" font-size="13.5" font-weight="800" fill="#B91C1C">REJECT (HTTP 400)</text>
  <text x="445" y="257" text-anchor="middle" font-size="11.5" fill="#475569">Prompt User to Re-Verify Digits</text>

  <!-- Step 3: Interval Burn-Rate Extraction -->
  <rect x="645" y="45" width="290" height="92" rx="10" fill="#EFF6FF" stroke="#1D4E89" stroke-width="2.4"/>
  <text x="790" y="74" text-anchor="middle" font-size="14" font-weight="800" fill="#0F2C59">1. Compute Daily Intervals</text>
  <text x="790" y="96" text-anchor="middle" font-size="12" fill="#1E293B">Sort by readingDate (Elec / Gas)</text>
  <text x="790" y="116" text-anchor="middle" font-size="12" fill="#475569">&Delta;units / &Delta;days for each logged span</text>

  <!-- Step 4: Dual Forecasting Models -->
  <rect x="1020" y="32" width="480" height="118" rx="12" fill="#F0FDFA" stroke="#0F766E" stroke-width="2.6"/>
  <text x="1260" y="58" text-anchor="middle" font-size="14.5" font-weight="800" fill="#0F766E">2. Dual 30-Day Projection Models</text>
  <text x="1260" y="82" text-anchor="middle" font-size="12.5" fill="#1E293B"><tspan font-weight="800">Linear:</tspan> TotalUnits / ElapsedDays &times; 30 (Baseline)</text>
  <text x="1260" y="103" text-anchor="middle" font-size="12.5" fill="#1E293B"><tspan font-weight="800">Weighted MA:</tspan> Exp-Weighted Recent Daily Rate (3.37% MAPE)</text>
  <text x="1260" y="125" text-anchor="middle" font-size="12" font-weight="700" fill="#0F766E">Output: Low (&minus;1&sigma;), Expected, High (+1&sigma;) Units</text>

  <!-- Step 5: Tiered Tariff + Tax Engine -->
  <rect x="1020" y="218" width="480" height="112" rx="12" fill="#EFF6FF" stroke="#1D4E89" stroke-width="2.6"/>
  <text x="1260" y="246" text-anchor="middle" font-size="14.5" font-weight="800" fill="#0F2C59">3. Progressive Tariff &amp; Tax Calculator</text>
  <text x="1260" y="270" text-anchor="middle" font-size="12.5" fill="#1E293B">Walk Elec (kWh) or Gas (m&sup3;) Slabs (PKR / GBP)</text>
  <text x="1260" y="291" text-anchor="middle" font-size="12.5" fill="#1E293B">Add Standing Charge + Additional Charges + Tax %</text>
  <text x="1260" y="312" text-anchor="middle" font-size="12" font-weight="700" fill="#1D4E89">Output: Low / Expected / High Bill + Slab Breakdown</text>

  <!-- Step 6: Parallel Decision Checks -->
  <!-- Decision A: Abnormal Usage -->
  <polygon points="815,380 960,446 815,512 670,446" fill="#FEF2F2" stroke="#B91C1C" stroke-width="2.5"/>
  <text x="815" y="438" text-anchor="middle" font-size="13.5" font-weight="800" fill="#B91C1C">Daily Rate &ge; 1.35&times;</text>
  <text x="815" y="458" text-anchor="middle" font-size="12" fill="#475569">Prior Average?</text>

  <!-- Anomaly Box -->
  <rect x="1030" y="395" width="470" height="102" rx="10" fill="#FEF2F2" stroke="#B91C1C" stroke-width="2.2"/>
  <text x="1265" y="422" text-anchor="middle" font-size="14" font-weight="800" fill="#B91C1C">Trigger Abnormal Usage Warning</text>
  <text x="1265" y="445" text-anchor="middle" font-size="12" fill="#1E293B">Flag % Spike vs. Prior Avg + Estimate Extra Cost</text>
  <text x="1265" y="466" text-anchor="middle" font-size="12" fill="#475569">Attach Targeted Appliance Saving Suggestions</text>
  <text x="1265" y="485" text-anchor="middle" font-size="11.5" font-weight="700" fill="#B91C1C">Severity: Warning (&ge;35%) | Critical (&ge;60%)</text>

  <!-- Decision B: Budget & Slab Crossing -->
  <polygon points="445,380 595,446 445,512 295,446" fill="#FFFBEB" stroke="#B45309" stroke-width="2.5"/>
  <text x="445" y="438" text-anchor="middle" font-size="13.5" font-weight="800" fill="#B45309">Budget &ge; 75/90/100%</text>
  <text x="445" y="458" text-anchor="middle" font-size="12" fill="#475569">or Top Slab?</text>

  <!-- Budget Alert Box -->
  <rect x="35" y="398" width="215" height="96" rx="10" fill="#FFFBEB" stroke="#B45309" stroke-width="2.2"/>
  <text x="142" y="426" text-anchor="middle" font-size="13.5" font-weight="800" fill="#B45309">Emit Budget &amp;</text>
  <text x="142" y="446" text-anchor="middle" font-size="13.5" font-weight="800" fill="#B45309">Slab Alerts</text>
  <text x="142" y="468" text-anchor="middle" font-size="11.5" fill="#475569">75% Info • 90% Warn</text>
  <text x="142" y="484" text-anchor="middle" font-size="11.5" fill="#B91C1C">100%+ Exceeded</text>

  <!-- Step 7: Peer Comparison + Carbon & Personalised Recommendations -->
  <rect x="295" y="592" width="520" height="106" rx="12" fill="#F5F3FF" stroke="#4C1D95" stroke-width="2.5"/>
  <text x="555" y="620" text-anchor="middle" font-size="14.5" font-weight="800" fill="#4C1D95">4. Peer Tier Benchmarking &amp; Saving Engine</text>
  <text x="555" y="644" text-anchor="middle" font-size="12.5" fill="#1E293B">Compare Projected Units vs. Household Size Peer Avg</text>
  <text x="555" y="665" text-anchor="middle" font-size="12.5" fill="#1E293B">Compute Cash Saved + kg CO&#x2082; Cut (0.42 kg/kWh | 2.02 kg/m&sup3;)</text>
  <text x="555" y="685" text-anchor="middle" font-size="12" font-weight="700" fill="#4C1D95">Rank Personalised Monthly Saving Targets</text>

  <!-- Step 8: END / Render Dashboard & PDF -->
  <rect x="960" y="598" width="540" height="94" rx="47" fill="#0F766E" stroke="#0F766E" stroke-width="2"/>
  <text x="1230" y="636" text-anchor="middle" font-size="15.5" font-weight="800" fill="#FFFFFF">END: Render Dashboard &amp; Monthly PDF Report</text>
  <text x="1230" y="662" text-anchor="middle" font-size="12.5" fill="#CCFBF1">Confidence Range • Daily Bars • Active Alerts • Elec vs. Gas Report</text>

  <!-- CONNECTING ARROWS -->
  <line x1="270" y1="91" x2="320" y2="91" stroke="#1D4E89" stroke-width="2.4" marker-end="url(#flArr)"/>
  <line x1="445" y1="157" x2="445" y2="210" stroke="#B91C1C" stroke-width="2.4" marker-end="url(#flRed)"/>
  <text x="466" y="188" font-size="12" font-weight="800" fill="#B91C1C">NO</text>

  <line x1="570" y1="91" x2="645" y2="91" stroke="#0F766E" stroke-width="2.4" marker-end="url(#flGreen)"/>
  <text x="604" y="82" text-anchor="middle" font-size="12" font-weight="800" fill="#0F766E">YES</text>

  <line x1="935" y1="91" x2="1020" y2="91" stroke="#1D4E89" stroke-width="2.4" marker-end="url(#flArr)"/>
  <line x1="1260" y1="150" x2="1260" y2="218" stroke="#1D4E89" stroke-width="2.4" marker-end="url(#flArr)"/>

  <!-- From Tariff Engine -> Anomaly Decision -->
  <path d="M 1020 274 L 815 274 L 815 380" fill="none" stroke="#1D4E89" stroke-width="2.4" marker-end="url(#flArr)"/>

  <!-- Anomaly YES -> Anomaly Box -->
  <line x1="960" y1="446" x2="1030" y2="446" stroke="#B91C1C" stroke-width="2.4" marker-end="url(#flRed)"/>
  <text x="992" y="436" text-anchor="middle" font-size="12" font-weight="800" fill="#B91C1C">YES</text>

  <!-- Anomaly -> Budget Decision -->
  <line x1="670" y1="446" x2="595" y2="446" stroke="#0F766E" stroke-width="2.4" marker-end="url(#flGreen)"/>
  <text x="632" y="436" text-anchor="middle" font-size="12" font-weight="800" fill="#0F766E">NEXT</text>

  <!-- Budget YES -> Alert Box -->
  <line x1="295" y1="446" x2="250" y2="446" stroke="#B45309" stroke-width="2.4" marker-end="url(#flRed)"/>
  <text x="274" y="436" text-anchor="middle" font-size="12" font-weight="800" fill="#B45309">YES</text>

  <!-- Budget & Anomaly -> Peer Engine -->
  <line x1="445" y1="512" x2="445" y2="592" stroke="#1D4E89" stroke-width="2.4" marker-end="url(#flArr)"/>
  <path d="M 1265 497 L 1265 552 L 680 552 L 680 592" fill="none" stroke="#B91C1C" stroke-width="2" stroke-dasharray="6,4" marker-end="url(#flArr)"/>
  <path d="M 142 494 L 142 645 L 295 645" fill="none" stroke="#B45309" stroke-width="2" stroke-dasharray="6,4" marker-end="url(#flArr)"/>

  <!-- Peer Engine -> END -->
  <line x1="815" y1="645" x2="960" y2="645" stroke="#0F766E" stroke-width="2.8" marker-end="url(#flGreen)"/>
</svg>`;

renderPng(
  wrapPage('BillSense — Forecasting, Anomaly Detection & Budget Alert Flowchart', 'Algorithmic Pipeline from Meter Reading Input to Confidence-Banded Bill & Carbon Report', flowSvg, 1600, 920),
  'forecasting-flowchart.png', 1600, 920
);

// =========================================================================
// 7. REFRESH BENCHMARK CHART (Fix tiny text wrapping on short green bars)
// =========================================================================
const benchRows = [
  { name: 'Small Household — Electricity (Steady)', lMae: 4.8, lMape: 2.14, wMae: 3.9, wMape: 1.75 },
  { name: 'Medium Household — Electricity (Summer AC Ramp)', lMae: 31.2, lMape: 6.71, wMae: 19.5, wMape: 4.20 },
  { name: 'Large Household — Electricity (Peak Seasonal Spike)', lMae: 37.0, lMape: 5.86, wMae: 23.2, wMape: 3.68 },
  { name: 'Small Household — Gas (Steady Cooking)', lMae: 0.75, lMape: 1.56, wMae: 0.63, wMape: 1.29 },
  { name: 'Medium Household — Gas (Winter Heater Ramp)', lMae: 7.25, lMape: 7.85, wMae: 4.63, wMape: 5.00 },
  { name: 'Large Household — Gas (Peak Winter Heating)', lMae: 9.5, lMape: 7.34, wMae: 5.75, wMape: 4.44 },
];
const benchHtml = `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><style>
  * { box-sizing:border-box; margin:0; padding:0; }
  body { width:1600px; height:840px; overflow:hidden; font-family:'Segoe UI',Calibri,Arial,sans-serif; background:#F1F5F9; padding:18px; display:flex; }
  .frame { flex:1; background:#FFF; border-radius:14px; border:2px solid #1D4E89; display:flex; flex-direction:column; overflow:hidden; }
  .hdr { background:linear-gradient(90deg,#0F2C59,#1D4E89 65%,#0F766E); color:#FFF; padding:16px 26px; display:flex; justify-content:space-between; align-items:center; border-bottom:4px solid #F59E0B; }
  .hdr h1 { font-size:22px; font-weight:800; }
  .hdr .sub { font-size:13px; color:#E2E8F0; font-weight:600; }
  .kpis { display:grid; grid-template-columns:repeat(4,1fr); gap:14px; padding:16px 26px 8px; }
  .kpi { border:1.5px solid #CBD5E1; border-top:4px solid #1D4E89; border-radius:10px; padding:12px 14px; text-align:center; background:#F8FAFC; }
  .kpi.teal { border-top-color:#0F766E; background:#F0FDFA; }
  .kpi .v { font-size:26px; font-weight:900; color:#0F2C59; }
  .kpi.teal .v { color:#0F766E; }
  .kpi .l { font-size:12px; color:#475569; margin-top:4px; font-weight:600; }
  .rows { flex:1; padding:10px 26px; display:flex; flex-direction:column; justify-content:space-evenly; }
  .row-hdr { display:flex; justify-content:space-between; font-size:13.5px; font-weight:800; color:#0F2C59; margin-bottom:6px; }
  .bars { display:grid; grid-template-columns:1fr 1fr; gap:18px; }
  .track { background:#E2E8F0; border-radius:8px; height:28px; position:relative; display:flex; align-items:center; }
  .fill { height:100%; border-radius:8px; }
  .fill.lin { background:#1D4E89; }
  .fill.wgt { background:#0F766E; }
  .lbl-in { position:absolute; left:10px; font-size:12px; font-weight:800; color:#FFF; white-space:nowrap; }
  .lbl-out { margin-left:10px; font-size:12px; font-weight:800; color:#0F2C59; white-space:nowrap; }
  .ftr { background:#F8FAFC; border-top:1px solid #CBD5E1; padding:10px 26px; display:flex; justify-content:space-between; font-size:12.5px; font-weight:700; color:#334155; }
  .dot { display:inline-block; width:12px; height:12px; border-radius:3px; margin-right:6px; vertical-align:middle; }
</style></head><body><div class="frame">
  <div class="hdr">
    <h1>Synthetic Test Dataset Benchmark: Linear Burn-Rate vs. Weighted Moving Average</h1>
    <div class="sub">27 Synthetic Billing Cycles • 6 Test Scenarios • MAE / RMSE / MAPE (Real-Bill Validation Planned S7)</div>
  </div>
  <div class="kpis">
    <div class="kpi"><div class="v">5.20% MAPE</div><div class="l">Linear on Synthetic Data (MAE: 16.11 | RMSE: 21.87)</div></div>
    <div class="kpi teal"><div class="v">3.37% MAPE</div><div class="l">Weighted MA on Synthetic Data (MAE: 10.26 | RMSE: 13.71)</div></div>
    <div class="kpi teal"><div class="v">35% Lower Error</div><div class="l">Weighted MA vs. Linear on Mid-Cycle Ramps</div></div>
    <div class="kpi"><div class="v">6 / 6 Scenarios</div><div class="l">All Synthetic Elec &amp; Gas Tests &le; 10% Target</div></div>
  </div>
  <div class="rows">
    ${benchRows.map(r => {
      const lw = Math.max(12, Math.round((r.lMape / 10) * 100));
      const ww = Math.max(12, Math.round((r.wMape / 10) * 100));
      const linLbl = lw >= 24 ? `<span class="lbl-in">Linear: ${r.lMape.toFixed(2)}%</span>` : `<span class="lbl-out">Linear: ${r.lMape.toFixed(2)}%</span>`;
      const wgtLbl = ww >= 26 ? `<span class="lbl-in">Weighted MA: ${r.wMape.toFixed(2)}%</span>` : `<span class="lbl-out">Weighted MA: ${r.wMape.toFixed(2)}%</span>`;
      return `<div>
        <div class="row-hdr"><span>${r.name}</span><span>Linear MAPE: ${r.lMape.toFixed(2)}% (MAE ${r.lMae}) &nbsp;|&nbsp; <span style="color:#0F766E">Weighted MAPE: ${r.wMape.toFixed(2)}% (MAE ${r.wMae})</span></span></div>
        <div class="bars">
          <div class="track"><div class="fill lin" style="width:${lw}%"></div>${linLbl}</div>
          <div class="track"><div class="fill wgt" style="width:${ww}%"></div>${wgtLbl}</div>
        </div>
      </div>`;
    }).join('')}
  </div>
  <div class="ftr">
    <div><span class="dot" style="background:#1D4E89"></span>Linear Daily Burn-Rate (Sprint 0 Baseline) &nbsp;&nbsp;&nbsp; <span class="dot" style="background:#0F766E"></span>Weighted Recent-Day Moving Average (Captures Summer AC &amp; Winter Heater Surges)</div>
    <div>OBJ-2 Target: MAPE &le; 10.0% (Exceeded Across All 6 Datasets)</div>
  </div>
</div></body></html>`;

renderPng(benchHtml, 'forecast-benchmark-chart.png', 1600, 840);

// =========================================================================
// 8. LIVE PROTOTYPE SCREENSHOTS (Upgraded 4-Tab Web App)
// =========================================================================
const protoPath = path.join(ROOT, 'prototype', 'index.html');
const protoUrl = 'file:///' + protoPath.replace(/\\/g, '/');
execFileSync(EDGE_PATH, [
  '--headless', '--disable-gpu', '--no-sandbox',
  `--user-data-dir=${USER_DATA_DIR}`,
  '--window-size=1440,1040',
  '--force-device-scale-factor=2',
  '--hide-scrollbars',
  `--screenshot=${path.join(DIAG_DIR, 'prototype-dashboard.png')}`,
  protoUrl,
], { stdio: 'pipe', timeout: 60000 });
console.log('Captured live prototype-dashboard.png');

console.log('ALL DIAGRAMS GENERATED SUCCESSFULLY.');
