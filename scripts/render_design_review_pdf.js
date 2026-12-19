const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const ROOT = path.join(__dirname, '..');
const DOCS_DIR = path.join(ROOT, 'docs');
const DIAG_DIR = path.join(DOCS_DIR, 'diagrams');
const SHOW_DIR = path.join(DOCS_DIR, 'showcase');
const TMP_IMG_DIR = path.join(ROOT, 'scripts', '_pdf_imgs');
const EDGE_PATH = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const USER_DATA_DIR = path.join(ROOT, 'scripts', '_edgeprof_pdf');

fs.mkdirSync(TMP_IMG_DIR, { recursive: true });
fs.mkdirSync(USER_DATA_DIR, { recursive: true });

// Downscale print-only copies to 1280px wide JPEG (quality 92 -> 180+ DPI on A4, ultra-fast Skia PDF print)
const psScript = `
Add-Type -AssemblyName System.Drawing
$files = @(
  '${path.join(DIAG_DIR, 'gantt-chart.png')}',
  '${path.join(DIAG_DIR, 'architecture-diagram.png')}',
  '${path.join(DIAG_DIR, 'erd-updated.png')}',
  '${path.join(DIAG_DIR, 'uml-use-case.png')}',
  '${path.join(DIAG_DIR, 'uml-class-diagram.png')}',
  '${path.join(DIAG_DIR, 'uml-sequence.png')}',
  '${path.join(DIAG_DIR, 'dfd-level1.png')}',
  '${path.join(DIAG_DIR, 'deployment-diagram.png')}',
  '${path.join(DIAG_DIR, 'forecasting-flowchart.png')}',
  '${path.join(DIAG_DIR, 'prototype-dashboard.png')}',
  '${path.join(DIAG_DIR, 'prototype-logging-ocr.png')}',
  '${path.join(DIAG_DIR, 'forecast-benchmark-chart.png')}',
  '${path.join(SHOW_DIR, '70206685.jpg')}'
)
$codec = [System.Drawing.Imaging.ImageCodecInfo]::GetImageEncoders() | Where-Object { $_.MimeType -eq 'image/jpeg' }
$ep = New-Object System.Drawing.Imaging.EncoderParameters(1)
$ep.Param[0] = New-Object System.Drawing.Imaging.EncoderParameter([System.Drawing.Imaging.Encoder]::Quality, 92L)

foreach ($f in $files) {
  $img = [System.Drawing.Image]::FromFile($f)
  $maxW = 1280
  $w = [Math]::Min($img.Width, $maxW)
  $h = [int][Math]::Round($img.Height * ($w / $img.Width))
  $bmp = New-Object System.Drawing.Bitmap($w, $h)
  $g = [System.Drawing.Graphics]::FromImage($bmp)
  $g.Clear([System.Drawing.Color]::White)
  $g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
  $g.DrawImage($img, 0, 0, $w, $h)
  $outName = [System.IO.Path]::GetFileNameWithoutExtension($f) + '.jpg'
  $bmp.Save((Join-Path '${TMP_IMG_DIR}' $outName), $codec, $ep)
  $g.Dispose(); $bmp.Dispose(); $img.Dispose()
}
Write-Output 'RESIZED_OK'
`;
execFileSync('powershell', ['-NoProfile', '-Command', psScript], { stdio: 'inherit' });

// Rewrite image URLs in _standup_pdf.html to point at print-optimised 1280px JPEGs
const tmpHtml = path.join(ROOT, 'scripts', '_standup_pdf.html');
let html = fs.readFileSync(tmpHtml, 'utf8');
const baseUrl = 'file:///' + TMP_IMG_DIR.replace(/\\/g, '/') + '/';
html = html.replace(/file:\/\/\/[^"]+\/([^/"]+)\.(png|jpg)/gi, (_, name) => `${baseUrl}${name}.jpg`);
fs.writeFileSync(tmpHtml, html, 'utf8');

const outPdf = path.join(DOCS_DIR, 'LHPK6017_StandUp_Design_Review_Muhammad_Abdullah_Ajaz.pdf');
execFileSync(EDGE_PATH, [
  '--headless', '--disable-gpu', '--no-sandbox',
  `--user-data-dir=${USER_DATA_DIR}`,
  `--print-to-pdf=${outPdf}`,
  '--no-pdf-header-footer',
  'file:///' + tmpHtml.replace(/\\/g, '/'),
], { stdio: 'pipe', timeout: 60000 });

// Clean up temp files
fs.unlinkSync(tmpHtml);
fs.rmSync(TMP_IMG_DIR, { recursive: true, force: true });
fs.rmSync(USER_DATA_DIR, { recursive: true, force: true });
const ep2 = path.join(ROOT, 'scripts', '_edgeprof2');
if (fs.existsSync(ep2)) fs.rmSync(ep2, { recursive: true, force: true });

const stat = fs.statSync(outPdf);
console.log('DESIGN_REVIEW_PDF_FRESH:', outPdf, `(${(stat.size / 1024).toFixed(1)} KB, ${stat.mtime.toISOString()})`);
