# BillSense — Household Utility Tracker, Bill Predictor & Carbon Savings Analyser

**Module:** LHPK 6017 Computing Project (40 Credits) — BSc (Hons) Computer Science  
**Student:** Muhammad Abdullah Ajaz (`70206685`) | `ajazabdullah15@gmail.com`  
**Supervisors:** Neha Ijaz (Primary Supervisor / Module Leader) | Muhammad Zafar Iqbal (Co-Supervisor)  
**Repository:** `https://github.com/ajazabdullah15-wq/muhammad-abdullah-ajaz-billsense`

---

## Current Implementation Status (Semester 1 Checkpoint — Honest Code Audit)

| Component | Current Status | What Exists in This Repository Today | Planned Next Step |
| :--- | :--- | :--- | :--- |
| **Core Backend Logic & REST API** | **Implemented (In-Memory)** | `src/server.js`, `src/forecastEngine.js`, `src/services/intelligenceService.js`, `src/services/authService.js`, `src/config/tariffs.js` (zero external dependencies) | Migrate HTTP layer to Express routers in Sprint 3 |
| **Database Persistence** | **In-Memory Prototype (`Map`)** | `src/repositories/memoryStore.js` stores Users, Readings, Tariffs & Budgets in memory; schema designed in `erd-updated.png` + `.env.example` | Implement MongoDB Atlas + Mongoose (`mongoStore.js`) in Sprint 3 |
| **Frontend User Interface** | **Prototype (HTML/JS)** | Single-file responsive 4-tab prototype (`prototype/index.html`) showing dashboard, CRUD, tariffs/budgets & printable monthly report | Refactor into modular React + Vite project in Sprint 3 |
| **Meter Photo OCR** | **Prototype (Canvas Only)** | Local HTML5 Canvas greyscale & threshold pre-processing with manual confirmation box in `prototype/index.html` | Integrate live Tesseract.js WASM recognition & test on real meter photos in Sprint 6 |
| **Automated Tests & Coverage** | **Implemented (Backend)** | **21 / 21 tests passing** via `npm test`; measured `src/` coverage via `npm run test:coverage`: **92.82% lines, 94.12% functions, 66.82% branches** | Raise branch coverage `>= 80%` & add Vitest React tests in Sprint 3 |
| **Forecasting Evaluation** | **Synthetic Benchmark Only** | 27 synthetic billing cycles across 6 scenarios (`scripts/evaluate_forecasting.js`): Linear `5.20%` MAPE vs. Weighted MA `3.37%` MAPE | Validate both models on real multi-month household bills in Sprint 7 |
| **Usability Evaluation (UAT/SUS)** | **Planned (Ethics Pending)** | Draft Information Sheet, Consent Form & SUS questionnaire in `docs/ethics/` | Conduct 5–10 user study in Sprint 8 **only after ethics approval** |

---

## Setup, Run & Test Commands

Requires **Node.js 20+** (tested on Node.js `v26.13.1`, no `npm install` needed for current backend & tests):

```bash
# 1. Run all 21 automated unit, API integration, and feature tests
npm test

# 2. Run all tests with Node's built-in code coverage report
npm run test:coverage

# 3. Run the synthetic 27-cycle / 6-scenario forecasting benchmark
npm run benchmark

# 4. Run the quick console demo
npm run demo

# 5. Start the local HTTP server & serve the interactive HTML/JS prototype (http://localhost:3000)
npm start
```

> Copy `.env.example` to `.env` when configuring MongoDB Atlas and cloud deployment in Sprint 3.

---

## Measured Backend Coverage (`npm run test:coverage`)
Full report: [`docs/evaluation/test_coverage_report.md`](docs/evaluation/test_coverage_report.md)

| Scope (`src/`) | Line % | Branch % | Function % |
| :--- | :---: | :---: | :---: |
| `src/config/tariffs.js` | 100.00% | 100.00% | 100.00% |
| `src/forecastEngine.js` | 96.02% | 67.39% | 100.00% |
| `src/services/intelligenceService.js` | 96.68% | 50.00% | 100.00% |
| `src/services/authService.js` | 93.22% | 75.00% | 100.00% |
| `src/repositories/memoryStore.js` | 89.22% | 58.70% | 88.89% |
| `src/server.js` | 86.69% | 79.41% | 88.89% |
| **All `src/` Files Combined** | **92.82%** | **66.82%** | **94.12%** |

---

## Key Project Documents & Artefacts
- **Project Initiation Document (30 Oct 2026):** `docs/LHPK6017_Project_Initiation_Muhammad_Abdullah_Ajaz.pdf` (`.docx`)
- **Supporting Design Review & Prototype Notes:** `docs/LHPK6017_StandUp_Design_Review_Muhammad_Abdullah_Ajaz.pdf` (`.docx`)
- **Evaluation Reports:** `docs/evaluation/test_coverage_report.md`, `docs/evaluation/forecast_accuracy_benchmark.md`
- **Diagrams (`docs/diagrams/`):** `architecture-diagram.png`, `erd-updated.png`, `uml-use-case.png`, `uml-class-diagram.png`, `uml-sequence.png`, `dfd-level1.png`, `deployment-diagram.png`, `forecasting-flowchart.png`, `forecast-benchmark-chart.png`, `gantt-chart.png`
- **Draft Showcase Poster & Thumbnail (`docs/showcase/`):** `70206685.jpg` (`1.48 MB < 2 MB`), `70206685_thumbnail.jpg` (`168.5 KB`), `DLE_Showcase_CopyPaste_Form.txt`
- **Draft Ethics & SUS Pack (`docs/ethics/`):** `LHPK6017_UAT_Consent_and_SUS_Pack_70206685.pdf`
- **Agile Tracking:** `project-management/sprint_diary_S0_to_S2.md`, `project-management/product_backlog.csv`
