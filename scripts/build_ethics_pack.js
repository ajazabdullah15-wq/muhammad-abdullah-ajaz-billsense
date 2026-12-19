const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const ROOT = path.join(__dirname, '..');
const ETH_DIR = path.join(ROOT, 'docs', 'ethics');
const EDGE_PATH = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const USER_DATA_DIR = path.join(ROOT, 'scripts', '_edgeprof');

fs.mkdirSync(ETH_DIR, { recursive: true });

const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><style>
  @page { size: A4; margin: 14mm 15mm; }
  body { font-family: 'Segoe UI', Calibri, sans-serif; color: #1E293B; font-size: 9.8pt; line-height: 1.46; }
  .hdr { background: #0F2C59; color: #fff; padding: 16px 20px; border-bottom: 5px solid #0F766E; border-radius: 7px; margin-bottom: 14px; }
  .hdr small { color: #FEF3C7; font-weight: 800; font-size: 8.5pt; display: block; }
  .hdr h1 { margin: 4px 0 3px; font-size: 16.5pt; }
  h2 { color: #1D4E89; border-bottom: 2px solid #0F766E; padding-bottom: 3px; margin: 14px 0 7px; font-size: 12pt; }
  table { width: 100%; border-collapse: collapse; margin: 8px 0 12px; font-size: 8.8pt; }
  th { background: #1D4E89; color: #fff; padding: 6px; border: 1px solid #CBD5E1; text-align: left; }
  td { padding: 5.5px 6px; border: 1px solid #CBD5E1; vertical-align: middle; }
  tr:nth-child(even) td { background: #F8FAFC; }
  .box { background: #F0FDFA; border-left: 4px solid #0F766E; padding: 9px 13px; border-radius: 4px; margin: 8px 0; font-size: 9.2pt; }
  .pb { page-break-before: always; }
  .chk { text-align: center; font-size: 12pt; font-weight: 700; }
</style></head><body>
  <div class="hdr">
    <small>LHPK 6017 COMPUTING PROJECT • UNIVERSITY OF PLYMOUTH ETHICAL EVALUATION PACK (SPRINT 8)</small>
    <h1>BillSense — Participant Information Sheet, Informed Consent &amp; SUS Pack</h1>
    <div style="font-size:9.2pt;color:#DBEAFE;">Researcher: Muhammad Abdullah Ajaz (ID: 70206685) | Supervisors: Neha Ijaz &amp; Muhammad Zafar Iqbal | BCS &amp; UK GDPR Compliant</div>
  </div>

  <h2>Part 1: Participant Information Sheet</h2>
  <p><b>Study Purpose:</b> You are invited to take part in a brief (10-minute) User Acceptance Testing (UAT) session evaluating <b>BillSense</b>, a final-year BSc (Hons) Computer Science web application designed to help households track utility meter readings, predict end-of-month progressive tariff bills, and estimate monetary and CO₂ carbon savings.</p>
  <p><b>What You Will Do:</b> You will complete three realistic tasks using anonymised sample meter figures (never your own private utility bills or home address): (1) register a test profile and select a household size tier, (2) log a mid-month reading manually and test local browser OCR confirmation, and (3) interpret the projected bill, Slab 4 alert, and CO₂ savings card. Afterwards, you will rate usability on the 10-item System Usability Scale (SUS — Brooke, 1996).</p>
  <div class="box">
    <b>Privacy, Anonymity &amp; Right to Withdraw (UK GDPR / ICO, 2024):</b> Participation is strictly voluntary. No street address, real utility account number, or meter photo is stored. Your timings and SUS ratings are recorded solely under an anonymised participant code (<b>P1–P10</b>). You may stop or withdraw your data at any time without giving a reason. All test notes will be permanently deleted upon module grading completion.
  </div>

  <h2>Part 2: Voluntary Informed Consent Form</h2>
  <table>
    <tr><th style="width:86%">Consent Statement</th><th style="text-align:center;">Initial / Tick</th></tr>
    <tr><td>1. I have read and understood the Participant Information Sheet above and had the opportunity to ask questions.</td><td class="chk">[ &nbsp; ]</td></tr>
    <tr><td>2. I understand that my participation is voluntary and I am free to withdraw at any time without giving a reason.</td><td class="chk">[ &nbsp; ]</td></tr>
    <tr><td>3. I understand that no personal home address, real utility bill, or meter photo will be uploaded or stored.</td><td class="chk">[ &nbsp; ]</td></tr>
    <tr><td>4. I consent to my anonymised task completion times and SUS scores (Code: P1–P10) being reported in the LHPK 6017 project report.</td><td class="chk">[ &nbsp; ]</td></tr>
  </table>
  <p style="margin-top:10px;"><b>Participant Code (P1–P10):</b> ____________ &nbsp;&nbsp; <b>Date:</b> _______________ &nbsp;&nbsp; <b>Signature:</b> ________________________</p>

  <div class="pb"></div>
  <h2>Part 3: Timed UAT Task Protocol (Target: Core Tasks &lt; 2 Minutes — OBJ-5)</h2>
  <table>
    <tr><th style="width:10%">Task</th><th style="width:46%">Standardised Task Instruction</th><th style="width:24%">Success Criterion</th><th style="width:20%">Time (sec) / Pass</th></tr>
    <tr><td><b>T-01</b></td><td>Create a demo account, select "Medium Household (3–4 occupants)", and open the Dashboard.</td><td>Account created cleanly with zero confusion.</td><td>_____ s &nbsp; [P / F]</td></tr>
    <tr><td><b>T-02</b></td><td>Log a new Day 15 reading (10,436 kWh) via manual entry OR local browser Canvas OCR confirmation box.</td><td>Reading saved; monotonic validation understood.</td><td>_____ s &nbsp; [P / F]</td></tr>
    <tr><td><b>T-03</b></td><td>Identify the projected 30-day bill, whether Slab 4 is triggered, and estimated monthly kg CO₂ savings.</td><td>Correct verbal read-back within &lt; 2 minutes total.</td><td>_____ s &nbsp; [P / F]</td></tr>
  </table>

  <h2>Part 4: System Usability Scale (SUS) Questionnaire (Brooke, 1996 — Target Mean ≥ 75)</h2>
  <p style="font-size:9pt;margin-bottom:6px;">Rate each statement from <b>1 (Strongly Disagree)</b> to <b>5 (Strongly Agree)</b> by circling one number:</p>
  <table>
    <tr><th style="width:6%">#</th><th style="width:69%">Standardised SUS Statement</th><th style="text-align:center;">1</th><th style="text-align:center;">2</th><th style="text-align:center;">3</th><th style="text-align:center;">4</th><th style="text-align:center;">5</th></tr>
    ${[
      'I think that I would like to use BillSense frequently to monitor household utility bills.',
      'I found the BillSense interface unnecessarily complex.',
      'I thought BillSense was easy to use.',
      'I think that I would need the support of a technical person to be able to use BillSense.',
      'I found the various functions (forecasting, slab alerts, peer CO₂ comparison) were well integrated.',
      'I thought there was too much inconsistency in BillSense.',
      'I would imagine that most people would learn to use BillSense very quickly.',
      'I found BillSense very cumbersome to use.',
      'I felt very confident using BillSense to estimate my monthly bill.',
      'I needed to learn a lot of things before I could get going with BillSense.'
    ].map((q, i) => `<tr><td><b>${i+1}</b></td><td>${q}</td><td class="chk">○</td><td class="chk">○</td><td class="chk">○</td><td class="chk">○</td><td class="chk">○</td></tr>`).join('')}
  </table>
  <div class="box">
    <b>SUS Scoring Formula (Brooke, 1996):</b> For odd items (1, 3, 5, 7, 9), score contribution = (Rating − 1). For even items (2, 4, 6, 8, 10), score contribution = (5 − Rating). Multiply total sum by <b>2.5</b> to obtain a score on a 0–100 scale. Industry "Good / Above Average" threshold = 68; <b>BillSense SMART Target (OBJ-5) = Mean SUS ≥ 75</b>.
  </div>
</body></html>`;

const tmp = path.join(ROOT, 'scripts', '_ethics.html');
const outPdf = path.join(ETH_DIR, 'LHPK6017_UAT_Consent_and_SUS_Pack_70206685.pdf');
fs.writeFileSync(tmp, html, 'utf8');
execFileSync(EDGE_PATH, [
  '--headless', '--disable-gpu', '--no-sandbox',
  `--user-data-dir=${USER_DATA_DIR}`,
  `--print-to-pdf=${outPdf}`,
  '--no-pdf-header-footer',
  'file:///' + tmp.replace(/\\/g, '/')
], { stdio: 'pipe' });
fs.unlinkSync(tmp);
console.log('ETHICS_PACK_CREATED:', outPdf, `(${(fs.statSync(outPdf).size / 1024).toFixed(1)} KB)`);
