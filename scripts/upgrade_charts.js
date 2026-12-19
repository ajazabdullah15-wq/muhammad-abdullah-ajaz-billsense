const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const ROOT = path.join(__dirname, '..');
const DIAG_DIR = path.join(ROOT, 'docs', 'diagrams');
const EDGE_PATH = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const USER_DATA_DIR = path.join(ROOT, 'scripts', '_edgeprof');

const BASE_CSS = `
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body { font-family: 'Segoe UI', 'Calibri', Arial, sans-serif; color: #1E293B; -webkit-font-smoothing: antialiased; }
`;

// ===========================================================================
// 1. UPGRADED EXECUTIVE AGILE GANTT CHART (docs/diagrams/gantt-chart.png)
// ===========================================================================
const ganttHtml = `<!DOCTYPE html><html><head><meta charset="utf-8"><style>${BASE_CSS}
  body { background: #EEF2F6; padding: 20px; width: 1420px; height: 740px; }
  .card { background: #fff; border-radius: 16px; border: 2px solid #1D4E89; overflow: hidden; box-shadow: 0 12px 30px rgba(15,44,89,0.12); height: 100%; display: flex; flex-direction: column; }
  .hdr { background: linear-gradient(120deg, #0F2C59 0%, #1D4E89 58%, #0F766E 100%); color: #fff; padding: 18px 26px; display: flex; justify-content: space-between; align-items: center; border-bottom: 4px solid #F59E0B; }
  .hdr h1 { font-size: 22px; font-weight: 900; letter-spacing: 0.2px; }
  .hdr p { font-size: 12.5px; color: #DBEAFE; margin-top: 3px; }
  .pills { display: flex; gap: 10px; }
  .pill { background: rgba(255,255,255,0.14); border: 1px solid rgba(255,255,255,0.28); border-radius: 10px; padding: 7px 13px; text-align: center; }
  .pill b { display: block; font-size: 14px; color: #FEF3C7; }
  .pill span { font-size: 10px; color: #E2E8F0; text-transform: uppercase; letter-spacing: 0.5px; }
  .body { padding: 12px 22px 12px; flex: 1; display: flex; flex-direction: column; }
  .chart-wrap { position: relative; flex: 1; padding-top: 22px; }
  table { width: 100%; border-collapse: collapse; font-size: 11.5px; table-layout: fixed; }
  th { background: #F1F5F9; color: #0F2C59; font-weight: 800; padding: 8px 4px; border: 1px solid #CBD5E1; text-align: center; font-size: 11.5px; }
  td { border: 1px solid #E2E8F0; padding: 0; height: 42px; vertical-align: middle; }
  .tcol { padding: 0 10px; background: #FAFCFF; }
  .tname { font-weight: 800; color: #0F172A; font-size: 12px; }
  .tsub { font-size: 10.2px; color: #64748B; }
  .st-col { text-align: center; background: #FAFCFF; }
  .st { display: inline-block; padding: 2px 8px; border-radius: 12px; font-size: 10px; font-weight: 800; }
  .st-done { background: #DCFCE7; color: #166534; }
  .st-act { background: #FEF3C7; color: #92400E; border: 1px solid #F59E0B; }
  .st-plan { background: #F1F5F9; color: #475569; }
  .timeline-cell { position: relative; padding: 0; background: repeating-linear-gradient(90deg, transparent, transparent calc(12.5% - 1px), #E2E8F0 calc(12.5% - 1px), #E2E8F0 12.5%); }
  .bar { position: absolute; top: 8px; height: 26px; border-radius: 7px; color: #fff; font-size: 10.5px; font-weight: 800; display: flex; align-items: center; padding: 0 9px; box-shadow: 0 3px 8px rgba(15,23,42,0.16); white-space: nowrap; }
  .b-blue { background: linear-gradient(90deg, #1D4E89, #2563EB); }
  .b-teal { background: linear-gradient(90deg, #0F766E, #14B8A6); }
  .b-amb  { background: linear-gradient(90deg, #B45309, #F59E0B); }
  .b-purp { background: linear-gradient(90deg, #4C1D95, #7C3AED); }
  .b-red  { background: linear-gradient(90deg, #991B1B, #DC2626); }
  .ms { position: absolute; top: 13px; width: 15px; height: 15px; background: #F59E0B; border: 2px solid #0F172A; transform: rotate(45deg); z-index: 4; }
  .ms-lbl { position: absolute; top: 11px; background: #0F172A; color: #FEF3C7; font-size: 10px; font-weight: 800; padding: 2px 7px; border-radius: 5px; z-index: 5; white-space: nowrap; }
  .today-line { position: absolute; top: 20px; bottom: 0; left: 49.4%; width: 2.5px; background: #F59E0B; z-index: 6; box-shadow: 0 0 8px rgba(245,158,11,0.55); }
  .today-tag { position: absolute; top: 0; left: 49.4%; transform: translateX(-50%); background: #F59E0B; color: #0F172A; font-size: 10px; font-weight: 900; padding: 2px 10px; border-radius: 10px; z-index: 7; white-space: nowrap; }
  .legend { display: flex; justify-content: space-between; align-items: center; margin-top: 10px; padding-top: 8px; border-top: 1.5px solid #E2E8F0; font-size: 11px; font-weight: 700; color: #334155; }
  .lg-group { display: flex; gap: 16px; align-items: center; }
  .sw { display: inline-block; width: 14px; height: 10px; border-radius: 3px; margin-right: 5px; vertical-align: middle; }
</style></head><body>
  <div class="card">
    <div class="hdr">
      <div>
        <h1>BillSense (LHPK 6017) — Interactive Agile Scrum Roadmap &amp; Milestone Gantt Chart</h1>
        <p>Two-Week Release Sprints (Oct 2026 – May 2027) • Student: Muhammad Abdullah Ajaz (70206685) • Supervisors: Neha Ijaz &amp; M. Zafar Iqbal</p>
      </div>
      <div class="pills">
        <div class="pill"><b>11 Sprints</b><span>2-Week Cycles</span></div>
        <div class="pill"><b>64 Pts</b><span>12 Backlog Items</span></div>
        <div class="pill"><b>Sprint 2</b><span>Current Stand-Up</span></div>
        <div class="pill"><b>5 / 5 ✓</b><span>PoC Tests Passing</span></div>
      </div>
    </div>

    <div class="body">
      <div class="chart-wrap">
        <div class="today-tag">▼ TODAY: DEC 2026 STAND-UP</div>
        <div class="today-line"></div>
        <table>
          <colgroup>
            <col style="width:270px;"><col style="width:82px;">
            <col><col><col><col><col><col><col><col>
          </colgroup>
          <thead>
            <tr>
              <th style="text-align:left;padding-left:10px;">Agile Sprint &amp; Deliverable Focus</th>
              <th>Status</th>
              <th>Oct 26</th><th>Nov 26</th><th>Dec 26</th><th>Jan 27</th><th>Feb 27</th><th>Mar 27</th><th>Apr 27</th><th>May 27</th>
            </tr>
          </thead>
          <tbody>
            ${[
              { n:'S0: Initiation, Repo & Forecast PoC', s:'PB-01 • 2 pts • v0.0-init', st:'st-done', stTxt:'✓ Done', left:0.5, w:12, cls:'b-blue', txt:'PoC + 5/5 Tests', ms:12.5, msTxt:'30 Oct Initiation', msLeft:15.2 },
              { n:'S1: JWT Auth, Tiers & MongoDB', s:'PB-02 • 5 pts • v0.1-auth', st:'st-done', stTxt:'✓ Done', left:12.5, w:9.5, cls:'b-blue', txt:'Auth & Schema' },
              { n:'S2: Meter CRUD, Design & Prototype', s:'PB-03/04 • 8 pts • v0.2-crud', st:'st-act', stTxt:'● Active', left:22, w:11.5, cls:'b-blue', txt:'UI Prototype', ms:33.5, msTxt:'Dec Design Review & Stand-Up', msLeft:36.2 },
              { n:'S3: Progressive Slabs & Regression', s:'PB-05 • 8 pts • v0.3-forecast', st:'st-plan', stTxt:'Planned', left:36, w:11.5, cls:'b-teal', txt:'Weighted Forecast' },
              { n:'S4: Burn-Rate Charts & Slab Alerts', s:'PB-06 • 5 pts • v0.4-charts', st:'st-plan', stTxt:'Planned', left:47.5, w:10, cls:'b-teal', txt:'Chart.js UI' },
              { n:'S5: Anonymised Peer & CO₂ Engine', s:'PB-07/08 • 10 pts • v0.5-peer', st:'st-plan', stTxt:'Planned', left:57.5, w:10.5, cls:'b-teal', txt:'Peer + kg CO₂' },
              { n:'S6: Client-Side OCR (Tesseract.js)', s:'PB-09 • 8 pts • v0.6-ocr', st:'st-plan', stTxt:'Planned', left:65, w:10, cls:'b-amb', txt:'Local OCR', ms:74.5, msTxt:'12 Mar Final Poster', msLeft:77.2 },
              { n:'S7: ≥80% Test Suite & MAPE Eval', s:'PB-10 • 5 pts • v0.7-qa', st:'st-plan', stTxt:'Planned', left:75, w:8, cls:'b-purp', txt:'MAPE ≤ 10%' },
              { n:'S8: 5–10 User SUS Usability Study', s:'PB-11 • 5 pts • v0.8-uat', st:'st-plan', stTxt:'Planned', left:82.5, w:7.5, cls:'b-purp', txt:'SUS ≥ 75' },
              { n:'S9–10: 10k Report, 5m Video & Viva', s:'PB-12 • 8 pts • v1.0-final', st:'st-plan', stTxt:'Planned', left:85.5, w:12.5, cls:'b-red', txt:'Portfolio + Viva', ms:98.2, msTxt:'28 Apr Submit / May Viva', msLeft:66.5 },
            ].map(r => `
              <tr>
                <td class="tcol"><div class="tname">${r.n}</div><div class="tsub">${r.s}</div></td>
                <td class="st-col"><span class="st ${r.st}">${r.stTxt}</span></td>
                <td colspan="8" class="timeline-cell">
                  <div class="bar ${r.cls}" style="left:${r.left}%;width:${r.w}%;">${r.txt}</div>
                  ${r.ms !== undefined ? `<div class="ms" style="left:calc(${r.ms}% - 7px);"></div><div class="ms-lbl" style="left:${r.msLeft}%;">${r.msTxt}</div>` : ''}
                </td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>

      <div class="legend">
        <div class="lg-group">
          <span><span class="sw" style="background:#1D4E89;"></span>Foundation, Auth &amp; CRUD</span>
          <span><span class="sw" style="background:#0F766E;"></span>Forecasting, Charts &amp; CO₂</span>
          <span><span class="sw" style="background:#D97706;"></span>Optional Client-Side OCR</span>
          <span><span class="sw" style="background:#6D28D9;"></span>Testing, MAPE &amp; SUS UAT</span>
          <span><span class="sw" style="background:#DC2626;"></span>Final Report, Video &amp; Viva</span>
        </div>
        <div><span style="display:inline-block;width:10px;height:10px;background:#F59E0B;border:1.5px solid #0F172A;transform:rotate(45deg);margin-right:6px;"></span>LHPK 6017 Assessed Milestone</div>
      </div>
    </div>
  </div>
</body></html>`;

// ===========================================================================
// 2. UPGRADED RICH ANALYTICS DASHBOARD PROTOTYPE (prototype-dashboard.png)
// ===========================================================================
const dashHtml = `<!DOCTYPE html><html><head><meta charset="utf-8"><style>${BASE_CSS}
  body { background: #DDE5EE; padding: 18px; width: 1320px; height: 790px; }
  .app { background: #F8FAFC; border-radius: 16px; border: 2px solid #94A3B8; overflow: hidden; box-shadow: 0 14px 36px rgba(15,23,42,0.16); height: 100%; display: flex; flex-direction: column; }
  .browser { background: #0F172A; color: #CBD5E1; padding: 8px 16px; display: flex; align-items: center; gap: 12px; font-size: 12px; }
  .dots { display: flex; gap: 6px; }
  .dot { width: 11px; height: 11px; border-radius: 50%; }
  .url { background: #1E293B; padding: 3px 14px; border-radius: 12px; flex: 1; max-width: 480px; color: #F1F5F9; font-family: Consolas, monospace; font-size: 11.5px; }
  .nav { background: linear-gradient(95deg, #0F2C59 0%, #1D4E89 65%, #0F766E 100%); color: #fff; padding: 12px 24px; display: flex; justify-content: space-between; align-items: center; }
  .logo { font-size: 20px; font-weight: 900; }
  .logo span { color: #5EEAD4; }
  .nav-links { display: flex; gap: 18px; font-size: 13px; font-weight: 600; }
  .nav-links .act { color: #FEF3C7; border-bottom: 2.5px solid #F59E0B; padding-bottom: 3px; }
  .alert { background: linear-gradient(90deg, #FEF2F2, #FFF1F2); border-bottom: 2px solid #DC2626; padding: 10px 24px; display: flex; justify-content: space-between; align-items: center; color: #991B1B; font-size: 13px; font-weight: 800; }
  .main { padding: 16px 24px 18px; flex: 1; display: flex; flex-direction: column; }
  .kpis { display: grid; grid-template-columns: repeat(4, 1fr); gap: 14px; margin-bottom: 16px; }
  .kcard { background: #fff; border: 1.5px solid #CBD5E1; border-top: 4px solid #1D4E89; border-radius: 12px; padding: 12px 15px; box-shadow: 0 4px 12px rgba(15,23,42,0.04); }
  .kcard.warn { border-top-color: #DC2626; background: linear-gradient(180deg, #FFFDFD, #FEF2F2); }
  .kcard.teal { border-top-color: #0F766E; background: linear-gradient(180deg, #FFFFFF, #F0FDFA); }
  .kcard.purp { border-top-color: #4C1D95; background: linear-gradient(180deg, #FFFFFF, #F5F3FF); }
  .klbl { font-size: 10.5px; font-weight: 800; color: #64748B; text-transform: uppercase; letter-spacing: 0.5px; }
  .kval { font-size: 25px; font-weight: 900; color: #0F172A; margin: 3px 0; }
  .ksub { font-size: 11.5px; color: #475569; }
  .grid { display: grid; grid-template-columns: 1.42fr 1fr; gap: 16px; flex: 1; }
  .panel { background: #fff; border: 1.5px solid #CBD5E1; border-radius: 12px; padding: 14px 18px; box-shadow: 0 4px 14px rgba(15,23,42,0.04); display: flex; flex-direction: column; }
  .panel h3 { font-size: 14.5px; font-weight: 800; color: #0F2C59; margin-bottom: 8px; display: flex; justify-content: space-between; align-items: center; }
  .slab-bar { display: grid; grid-template-columns: repeat(4, 1fr); gap: 7px; margin-top: auto; }
  .sb { border-radius: 7px; padding: 7px 6px; text-align: center; font-size: 10.5px; font-weight: 800; }
  .tip { background: linear-gradient(135deg, #F0FDFA, #ECFDF5); border-left: 4px solid #0F766E; border-radius: 8px; padding: 10px 13px; margin-top: 10px; font-size: 12px; color: #134E4A; line-height: 1.52; }
</style></head><body>
  <div class="app">
    <div class="browser">
      <div class="dots"><span class="dot" style="background:#EF4444;"></span><span class="dot" style="background:#F59E0B;"></span><span class="dot" style="background:#22C55E;"></span></div>
      <div class="url">https://billsense.app/dashboard  •  Interactive Prototype (Sprint 2)</div>
      <span>Muhammad Abdullah Ajaz (Medium Tier: 3–4 Occupants)</span>
    </div>
    <div class="nav">
      <div class="logo">Bill<span>Sense</span> <span style="font-size:11.5px;font-weight:500;color:#DBEAFE;margin-left:8px;">Smart Utility Predictor &amp; Carbon Analyser</span></div>
      <div class="nav-links"><span class="act">Dashboard</span><span>Log Reading (+ OCR)</span><span>Tariff Slabs</span><span>Peer &amp; CO₂</span><span>Privacy</span></div>
    </div>
    <div class="alert">
      <span>⚠ PROACTIVE SLAB-CLIFF WARNING: At 15.57 kWh/day (Day 15), you will cross Slab 4 (300+ kWh @ PKR 52/unit) on Day 20!</span>
      <span style="background:#DC2626;color:#fff;padding:4px 12px;border-radius:14px;font-size:11.5px;">Cut 2.9 kWh/day → Save PKR 4,529</span>
    </div>
    <div class="main">
      <div class="kpis">
        <div class="kcard warn"><div class="klbl">Projected 30-Day Bill (Est.)</div><div class="kval" style="color:#B91C1C;">PKR 18,189</div><div class="ksub">467.1 kWh • Confidence Band: ±3.4%</div></div>
        <div class="kcard"><div class="klbl">Mid-Month Usage (Day 1→15)</div><div class="kval" style="color:#1D4E89;">218.0 kWh</div><div class="ksub">Daily Burn-Rate: <b>15.57 kWh/day</b></div></div>
        <div class="kcard purp"><div class="klbl">Vs. Anonymised Peer Avg</div><div class="kval" style="color:#4C1D95;">+22.9%</div><div class="ksub">+87.1 kWh above Medium Peer (380 kWh)</div></div>
        <div class="kcard teal"><div class="klbl">Potential Monthly Savings</div><div class="kval" style="color:#0F766E;">36.58 kg CO₂</div><div class="ksub">&amp; <b>PKR 4,529.20</b> if aligned to peer avg</div></div>
      </div>

      <div class="grid">
        <div class="panel">
          <h3><span>Cumulative Usage Forecast, Confidence Cone &amp; Tariff Slab Zones</span><span style="font-size:11px;background:#EFF6FF;color:#1D4E89;padding:3px 9px;border-radius:10px;">MAPE: 3.39% (Target ≤10%)</span></h3>
          <svg viewBox="0 0 680 285" width="100%">
            <defs>
              <linearGradient id="actualFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stop-color="#2563EB" stop-opacity="0.32"/>
                <stop offset="100%" stop-color="#2563EB" stop-opacity="0.03"/>
              </linearGradient>
              <linearGradient id="dangerZone" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stop-color="#FEE2E2" stop-opacity="0.65"/>
                <stop offset="100%" stop-color="#FEE2E2" stop-opacity="0.18"/>
              </linearGradient>
            </defs>
            <!-- Colored Tariff Zones -->
            <rect x="52" y="18" width="608" height="92" fill="url(#dangerZone)"/>
            <rect x="52" y="110" width="608" height="46" fill="#FFFBEB" opacity="0.7"/>
            <rect x="52" y="156" width="608" height="86" fill="#F0FDF4" opacity="0.65"/>
            <rect x="52" y="18" width="608" height="224" fill="none" stroke="#CBD5E1" stroke-width="1.2"/>

            <!-- Horizontal Thresholds -->
            <line x1="52" y1="110" x2="660" y2="110" stroke="#DC2626" stroke-width="1.8" stroke-dasharray="6 4"/>
            <rect x="60" y="90" width="215" height="18" rx="4" fill="#FEE2E2"/>
            <text x="68" y="102" fill="#991B1B" font-size="10.2" font-weight="800">SLAB 4 CLIFF: 300 kWh (PKR 52/unit)</text>

            <line x1="52" y1="74" x2="660" y2="74" stroke="#0F766E" stroke-width="1.6" stroke-dasharray="4 4"/>
            <rect x="60" y="53" width="200" height="18" rx="4" fill="#CCFBF1"/>
            <text x="68" y="65" fill="#115E59" font-size="10.2" font-weight="800">PEER TARGET AVG: 380 kWh</text>

            <!-- Y Axis -->
            <text x="44" y="245" text-anchor="end" fill="#64748B" font-size="10.5" font-weight="700">0</text>
            <text x="44" y="160" text-anchor="end" fill="#64748B" font-size="10.5" font-weight="700">180</text>
            <text x="44" y="114" text-anchor="end" fill="#B91C1C" font-size="10.5" font-weight="800">300</text>
            <text x="44" y="78" text-anchor="end" fill="#0F766E" font-size="10.5" font-weight="800">380</text>
            <text x="44" y="34" text-anchor="end" fill="#0F172A" font-size="10.5" font-weight="800">480</text>

            <!-- Confidence Cone (Day 15 to Day 30) -->
            <polygon points="350,143 645,20 645,56" fill="#EF4444" opacity="0.16"/>

            <!-- Actual Logged Area + Curve (Day 1 to Day 15) -->
            <polygon points="52,242 150,214 250,182 350,143 350,242" fill="url(#actualFill)"/>
            <polyline points="52,242 150,214 250,182 350,143" fill="none" stroke="#1D4E89" stroke-width="3.8" stroke-linecap="round"/>

            <!-- Projected Line (Day 15 to Day 30) -->
            <line x1="350" y1="143" x2="645" y2="38" stroke="#DC2626" stroke-width="3.2" stroke-dasharray="8 5"/>

            <!-- Data Points -->
            <circle cx="52" cy="242" r="4.5" fill="#1D4E89"/>
            <circle cx="150" cy="214" r="4.5" fill="#1D4E89"/>
            <circle cx="250" cy="182" r="4.5" fill="#1D4E89"/>
            <circle cx="350" cy="143" r="6.5" fill="#F59E0B" stroke="#0F2C59" stroke-width="2.5"/>
            <!-- Slab 4 crossing highlight at Day 20 (~x=443, y=110) -->
            <circle cx="443" cy="110" r="6" fill="#fff" stroke="#DC2626" stroke-width="2.5"/>
            <circle cx="645" cy="38" r="6.5" fill="#DC2626" stroke="#fff" stroke-width="2"/>

            <!-- Clean Non-Overlapping Callout Badges -->
            <rect x="205" y="128" width="136" height="22" rx="5" fill="#0F2C59"/>
            <text x="273" y="143" text-anchor="middle" fill="#FEF3C7" font-size="10.2" font-weight="800">Today: Day 15 (218 kWh)</text>

            <rect x="454" y="116" width="142" height="22" rx="5" fill="#B91C1C"/>
            <text x="525" y="131" text-anchor="middle" fill="#fff" font-size="10" font-weight="800">Slab 4 Hit @ Day 20!</text>

            <rect x="448" y="22" width="184" height="24" rx="5" fill="#7F1D1D"/>
            <text x="540" y="38" text-anchor="middle" fill="#FEF3C7" font-size="10.5" font-weight="800">Day 30 Forecast: 467.1 kWh</text>

            <!-- X Axis -->
            <text x="52" y="264" fill="#475569" font-size="10.8" font-weight="700">Day 1</text>
            <text x="150" y="264" text-anchor="middle" fill="#475569" font-size="10.8">Day 5</text>
            <text x="250" y="264" text-anchor="middle" fill="#475569" font-size="10.8">Day 10</text>
            <text x="350" y="264" text-anchor="middle" fill="#0F2C59" font-size="11" font-weight="800">Day 15 (Now)</text>
            <text x="443" y="264" text-anchor="middle" fill="#B91C1C" font-size="10.8" font-weight="800">Day 20 ⚠</text>
            <text x="645" y="264" text-anchor="end" fill="#B91C1C" font-size="11" font-weight="800">Day 30</text>
          </svg>
          <div class="slab-bar">
            <div class="sb" style="background:#DCFCE7;color:#166534;">Slab 1: 0–100<br>PKR 22/kWh ✓</div>
            <div class="sb" style="background:#FEF3C7;color:#92400E;">Slab 2: 101–200<br>PKR 32/kWh ✓</div>
            <div class="sb" style="background:#FFEDD5;color:#9A3412;">Slab 3: 201–300<br>PKR 41/kWh (Now)</div>
            <div class="sb" style="background:#FEE2E2;color:#991B1B;border:2px solid #DC2626;">Slab 4: 300+<br>PKR 52/kWh (Alert!)</div>
          </div>
        </div>

        <div class="panel">
          <h3><span>Anonymised Peer Benchmark &amp; Carbon Impact</span><span style="font-size:10.5px;background:#CCFBF1;color:#115E59;padding:3px 9px;border-radius:10px;">UK GDPR Safe</span></h3>
          <div style="font-size:12px;color:#475569;margin-bottom:12px;">Benchmarked against <b>Medium Households (3–4 Occupants)</b>. Zero street addresses or meter serial numbers stored.</div>

          <div style="margin-bottom:12px;">
            <div style="display:flex;justify-content:space-between;font-size:12px;font-weight:800;margin-bottom:4px;"><span>Your Projected 30-Day Usage</span><span style="color:#B91C1C;">467.1 kWh (+22.9%)</span></div>
            <div style="height:24px;background:#E2E8F0;border-radius:7px;overflow:hidden;"><div style="width:93%;height:100%;background:linear-gradient(90deg,#EF4444,#B91C1C);color:#fff;font-size:11px;font-weight:800;display:flex;align-items:center;padding-left:10px;">PKR 18,189 Projected</div></div>
          </div>
          <div style="margin-bottom:14px;">
            <div style="display:flex;justify-content:space-between;font-size:12px;font-weight:800;margin-bottom:4px;"><span>Anonymised Peer Group Average</span><span style="color:#0F766E;">380.0 kWh (Target)</span></div>
            <div style="height:24px;background:#E2E8F0;border-radius:7px;overflow:hidden;"><div style="width:76%;height:100%;background:linear-gradient(90deg,#14B8A6,#0F766E);color:#fff;font-size:11px;font-weight:800;display:flex;align-items:center;padding-left:10px;">PKR 13,660 Baseline</div></div>
          </div>

          <div class="tip">
            <b>Personalised Savings Roadmap (Target: -87.1 kWh/mo):</b><br>
            1. Raise AC / heater thermostat by 1–2°C → <b>Save ~PKR 2,100 &amp; 17.0 kg CO₂</b><br>
            2. Shift laundry &amp; ironing off peak hours → <b>Save ~PKR 1,850 &amp; 15.0 kg CO₂</b><br>
            3. Cut overnight standby vampire loads → <b>Save ~PKR 580 &amp; 4.6 kg CO₂</b>
          </div>

          <div style="margin-top:auto;font-size:10.8px;color:#475569;background:#F1F5F9;padding:8px 11px;border-radius:7px;border:1px solid #CBD5E1;">
            <b>BCS Transparency Disclaimer:</b> Base slab projection excluding variable government taxes &amp; Fuel Price Adjustments (FPA). Shaded red cone shows ±3.4% forecast confidence range.
          </div>
        </div>
      </div>
    </div>
  </div>
</body></html>`;

const jobs = [
  { name: 'gantt-chart.png', w: 1420, h: 740, html: ganttHtml },
  { name: 'prototype-dashboard.png', w: 1320, h: 790, html: dashHtml },
];

for (const j of jobs) {
  const out = path.join(DIAG_DIR, j.name);
  const tmp = out.replace(/\.png$/, '.html');
  fs.writeFileSync(tmp, j.html, 'utf8');
  execFileSync(EDGE_PATH, [
    '--headless', '--disable-gpu', '--no-sandbox',
    '--force-device-scale-factor=2',
    `--user-data-dir=${USER_DATA_DIR}`,
    `--screenshot=${out}`,
    `--window-size=${j.w},${j.h}`,
    '--hide-scrollbars',
    'file:///' + tmp.replace(/\\/g, '/')
  ], { stdio: 'pipe' });
  fs.unlinkSync(tmp);
  console.log('UPGRADED:', j.name, `(${(fs.statSync(out).size / 1024).toFixed(1)} KB)`);
}
