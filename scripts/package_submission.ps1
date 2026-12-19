$ErrorActionPreference = 'Stop'
$root = 'C:\Users\IIS\.gemini\antigravity\scratch\muhammad-abdullah-ajaz-billsense'
$pkg  = Join-Path $root 'LHPK6017_Semester1_Showcase_DLE_Submission_70206685'
$zip  = Join-Path $root 'LHPK6017_Semester1_Showcase_DLE_Submission_70206685.zip'

# Clean up temporary Edge profile folder
$edgeProf = Join-Path $root 'scripts\_edgeprof'
if (Test-Path $edgeProf) { Remove-Item -Recurse -Force $edgeProf }

# Rebuild clean package directory
if (Test-Path $pkg) { Remove-Item -Recurse -Force $pkg }
if (Test-Path $zip) { Remove-Item -Force $zip }

$dirs = @(
  '01_Project_Initiation_30Oct2026',
  '02_Design_Review_and_Prototype',
  '03_Seven_Formal_Diagrams',
  '04_Showcase_Poster_and_Metadata',
  '05_Empirical_Benchmark_and_Ethics',
  '06_Agile_Project_Management',
  '07_Full_Stack_Source_and_Tests'
)
foreach ($d in $dirs) { New-Item -ItemType Directory -Force -Path (Join-Path $pkg $d) | Out-Null }

# 01 Initiation
Copy-Item "$root\docs\LHPK6017_Project_Initiation_Muhammad_Abdullah_Ajaz.pdf"  "$pkg\01_Project_Initiation_30Oct2026\"
Copy-Item "$root\docs\LHPK6017_Project_Initiation_Muhammad_Abdullah_Ajaz.docx" "$pkg\01_Project_Initiation_30Oct2026\"

# 02 Design Review & Prototype
Copy-Item "$root\docs\LHPK6017_StandUp_Design_Review_Muhammad_Abdullah_Ajaz.pdf"  "$pkg\02_Design_Review_and_Prototype\"
Copy-Item "$root\docs\LHPK6017_StandUp_Design_Review_Muhammad_Abdullah_Ajaz.docx" "$pkg\02_Design_Review_and_Prototype\"
Copy-Item "$root\prototype\index.html" "$pkg\02_Design_Review_and_Prototype\BillSense_Interactive_Prototype.html"

# 03 All 7 Formal Diagrams + Architecture, Benchmark, Gantt & UI Captures
$diagrams = @(
  'architecture-diagram.png',
  'uml-use-case.png',
  'uml-class-diagram.png',
  'uml-sequence.png',
  'dfd-level1.png',
  'erd-updated.png',
  'deployment-diagram.png',
  'forecasting-flowchart.png',
  'forecast-benchmark-chart.png',
  'gantt-chart.png',
  'prototype-dashboard.png',
  'prototype-logging-ocr.png'
)
foreach ($img in $diagrams) {
  Copy-Item "$root\docs\diagrams\$img" "$pkg\03_Seven_Formal_Diagrams\"
}

# 04 Showcase Poster & Metadata
Copy-Item "$root\docs\showcase\70206685.jpg" "$pkg\04_Showcase_Poster_and_Metadata\"
Copy-Item "$root\docs\showcase\70206685_thumbnail.jpg" "$pkg\04_Showcase_Poster_and_Metadata\"
Copy-Item "$root\docs\showcase\DLE_Showcase_CopyPaste_Form.txt" "$pkg\04_Showcase_Poster_and_Metadata\"

# 05 Evaluation, Coverage & Ethics Pack
Copy-Item "$root\docs\evaluation\forecast_accuracy_benchmark.md" "$pkg\05_Empirical_Benchmark_and_Ethics\"
Copy-Item "$root\docs\evaluation\test_coverage_report.md" "$pkg\05_Empirical_Benchmark_and_Ethics\"
Copy-Item "$root\docs\ethics\LHPK6017_UAT_Consent_and_SUS_Pack_70206685.pdf" "$pkg\05_Empirical_Benchmark_and_Ethics\"

# 06 Agile Project Management
Copy-Item "$root\project-management\sprint_diary_S0_to_S2.md" "$pkg\06_Agile_Project_Management\"
Copy-Item "$root\project-management\product_backlog.csv" "$pkg\06_Agile_Project_Management\"

# 07 Full-Stack Source, Tests, CI & Config
Copy-Item -Recurse "$root\src"   "$pkg\07_Full_Stack_Source_and_Tests\src"
Copy-Item -Recurse "$root\tests" "$pkg\07_Full_Stack_Source_and_Tests\tests"
New-Item -ItemType Directory -Force -Path "$pkg\07_Full_Stack_Source_and_Tests\scripts" | Out-Null
Copy-Item "$root\scripts\evaluate_forecasting.js" "$pkg\07_Full_Stack_Source_and_Tests\scripts\"
New-Item -ItemType Directory -Force -Path "$pkg\07_Full_Stack_Source_and_Tests\.github\workflows" | Out-Null
Copy-Item "$root\.github\workflows\ci.yml" "$pkg\07_Full_Stack_Source_and_Tests\.github\workflows\"
Copy-Item "$root\.env.example" "$pkg\07_Full_Stack_Source_and_Tests\"
Copy-Item "$root\package.json" "$pkg\07_Full_Stack_Source_and_Tests\"
Copy-Item "$root\README.md"    "$pkg\07_Full_Stack_Source_and_Tests\"

# Create ZIP using .NET directly (sandbox-safe, avoids Write-Progress 0x5)
Add-Type -AssemblyName System.IO.Compression.FileSystem
[System.IO.Compression.ZipFile]::CreateFromDirectory($pkg, $zip)

$zipKb = [Math]::Round((Get-Item $zip).Length / 1MB, 2)
$posterKb = [Math]::Round((Get-Item "$root\docs\showcase\70206685.jpg").Length / 1KB, 1)
Write-Output "PACKAGE_READY: $zip ($zipKb MB) | Poster 70206685.jpg = $posterKb KB (< 2048 KB)"
