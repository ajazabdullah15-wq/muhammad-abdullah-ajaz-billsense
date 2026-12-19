# LHPK 6017 Computing Project — Sprint Diary, Bugs Fixed & Next Sprint Plan (Sprints 0–2)

- **Student:** Muhammad Abdullah Ajaz (`70206685`)
- **Project:** BillSense — Household Utility Tracker, Bill Predictor, and Carbon Savings Analyser
- **Supervisors:** Neha Ijaz (Primary Supervisor / Module Leader), Muhammad Zafar Iqbal (Co-Supervisor)
- **GitHub Repository:** `https://github.com/ajazabdullah15-wq/muhammad-abdullah-ajaz-billsense`

---

## Sprint 0 (05 Oct – 30 Oct 2026): Problem Definition, Initiation Document & Initial Math Engine
**Goal (`PB-01`):** Finalise the project scope, review relevant literature, define SMART objectives and risks, set up GitHub version control, and test whether progressive tariff bill forecasting works in Node.js.

### Work Completed & Evidence
- **Project Initiation Document (Submitted 30 Oct 2026):** Defined the problem, reviewed residential energy feedback and forecasting literature, compared BillSense with existing utility portals/spreadsheets/IoT monitors, and documented SMART objectives and risks.
  - *Evidence:* [`docs/LHPK6017_Project_Initiation_Muhammad_Abdullah_Ajaz.pdf`](../docs/LHPK6017_Project_Initiation_Muhammad_Abdullah_Ajaz.pdf)
- **Repository & Baseline Engine:** Created the repository structure, `README.md`, `package.json`, and initial progressive slab calculator (`src/forecastEngine.js`) with 5 baseline unit tests.
  - *Evidence:* [`src/forecastEngine.js`](../src/forecastEngine.js), [`tests/forecastEngine.test.js`](../tests/forecastEngine.test.js)

### Sprint 0 Review & Retrospective
- **What worked:** Writing runnable tariff math early helped verify slab boundaries (0–100, 101–200, 201–300, 300+ kWh) before building any user interface.
- **What needed fixing:** Testing on only one clean sample (`3.39%` MAPE) was too small to show how the formula behaves when usage jumps suddenly mid-month (e.g., turning on an AC or gas heater).
- **Action for next sprint:** Add a second forecasting method (Weighted Recent-Day Moving Average) and test both models across multiple synthetic scenarios before collecting real household bills in Sprint 7.

---

## Sprint 1 (02 Nov – 20 Nov 2026): Authentication, In-Memory API Prototype & CI Setup
**Goal (`PB-02`):** Design the database schema with UK GDPR data minimisation, implement working authentication and REST endpoints on an in-memory repository, and configure automated CI tests.

### Work Completed & Evidence
- **Database Schema & In-Memory Store:** Designed 5 collections (`Users`, `MeterReadings`, `TariffConfigs`, `BudgetConfigs`, `AnonymisedBenchmarks`) excluding street addresses, national IDs, and meter serials. Built an in-memory `Map`-based repository (`src/repositories/memoryStore.js`) so API endpoints could be developed and tested cleanly before connecting MongoDB Atlas in Sprint 3.
  - *Evidence:* [`docs/diagrams/erd-updated.png`](../docs/diagrams/erd-updated.png), [`src/repositories/memoryStore.js`](../src/repositories/memoryStore.js)
- **Auth, Security & REST Endpoints:** Implemented salted `scrypt` password hashing, HMAC-SHA256 JWT tokens, per-IP HTTP 429 rate limiting, basic security headers, and cascading account deletion (`DELETE /api/users/me`).
  - *Evidence:* [`src/services/authService.js`](../src/services/authService.js), [`src/server.js`](../src/server.js), [`tests/api.integration.test.js`](../tests/api.integration.test.js)

### Real Bugs Encountered & How Tests Caught Them
1. **`Infinity` Slab Limit Lost During Cloning:** Cloning tariff objects with `JSON.parse(JSON.stringify(...))` silently converted the top slab's `limit: Infinity` into `null`, which produced negative bill amounts in unit tests. Fixed by switching to `structuredClone()` and adding an explicit `slab.limit == null ? Infinity : slab.limit` guard in `calculateTieredUtilityCost()`.
2. **JWT Tampering Crash:** Passing a shortened tampered JWT signature caused `crypto.timingSafeEqual` to throw a `RangeError` instead of cleanly returning `null` (HTTP 401). Caught by the tampered-token unit test and fixed by checking `sigBuf.length !== expBuf.length` first.

---

## Sprint 2 (23 Nov – 19 Dec 2026): Core Feature Logic, HTML/JS Prototype, Diagrams & Audit Fixes
**Goal (`PB-03`–`PB-09` Prototype & Semester 1 Review):** Build backend logic for electricity/gas tariffs, abnormal spike detection, budget alerts, saving tips, and monthly reports; create a clickable HTML/JS prototype; run a synthetic multi-scenario benchmark; measure actual code coverage; and align all documentation honestly with current code.

### Work Completed & Evidence
- **Backend Feature Modules & Real Coverage Measurement:** Implemented separate Electricity & Gas tariff configs (`src/config/tariffs.js`) and rule-based intelligence (`src/services/intelligenceService.js`). Fixed `package.json` so `npm test` runs all 3 test files (**21 / 21 passing**) and added `npm run test:coverage`, measuring **92.82% line coverage, 94.12% function coverage, and 66.82% branch coverage** across `src/`.
  - *Evidence:* [`package.json`](../package.json), [`tests/features.test.js`](../tests/features.test.js), [`docs/evaluation/test_coverage_report.md`](../docs/evaluation/test_coverage_report.md)
- **Synthetic Multi-Scenario Benchmark (27 Cycles / 6 Scenarios):** Tested Linear vs. Weighted MA on synthetic steady and ramp datasets for Electricity and Gas separately. Weighted MA reduced synthetic MAPE from `5.20%` to `3.37%`, especially during simulated summer AC and winter gas-heater ramps. Clearly documented that real household bills are still required in Sprint 7.
  - *Evidence:* [`scripts/evaluate_forecasting.js`](../scripts/evaluate_forecasting.js), [`docs/evaluation/forecast_accuracy_benchmark.md`](../docs/evaluation/forecast_accuracy_benchmark.md)
- **Interactive Single-File HTML/JS Prototype & Canvas Pre-Processing:** Built a 4-tab browser prototype (`prototype/index.html`) showing forecasting, CRUD forms, editable tariffs/budgets, printable monthly report, and local HTML5 Canvas greyscale/threshold image pre-processing. Live Tesseract.js digit recognition and React/Vite migration remain planned for later sprints.
  - *Evidence:* [`prototype/index.html`](../prototype/index.html)
- **Diagrams, Draft Poster & Draft Ethics Pack:** Produced architecture, ERD, Use Case, Class, Sequence, Level-1 DFD, Deployment, and Flowchart diagrams, plus draft landscape poster (`70206685.jpg`, `1.48 MB < 2 MB`), thumbnail (`168.5 KB`), and draft UAT consent/SUS pack (UAT will only run after ethics approval).
  - *Evidence:* [`docs/diagrams/`](../docs/diagrams/), [`docs/showcase/70206685.jpg`](../docs/showcase/70206685.jpg), [`docs/ethics/LHPK6017_UAT_Consent_and_SUS_Pack_70206685.pdf`](../docs/ethics/LHPK6017_UAT_Consent_and_SUS_Pack_70206685.pdf)

### Sprint 2 Review & Retrospective
- **What went well:** Auditing the submission against the actual code caught an important bug in `package.json` (where `npm test` previously ran only 1 of 3 test files) and forced honest alignment between what is implemented in-memory vs. what is prototyped or planned.
- **Current honest gaps:** (1) Storage is still in-memory JavaScript `Map` rather than MongoDB Atlas; (2) Frontend is a single HTML/JS file rather than a React/Vite project; (3) OCR currently performs Canvas pre-processing without live Tesseract.js recognition; (4) Forecasting benchmark uses synthetic test data rather than real utility bills; (5) Branch coverage (`66.82%`) has untested error paths.

---

## Detailed Sprint 3 Implementation Plan (04 Jan – 22 Jan 2027)
**Sprint 3 Goal:** Close the main architectural gaps from Semester 1 by adding real MongoDB persistence, refactoring the HTML/JS prototype into React/Vite, expanding branch coverage, and deploying a live staging build.

| Task | Focus Area | Concrete Deliverable | Done Criteria | Target |
| :--- | :--- | :--- | :--- | :--- |
| **S3-01** | **MongoDB Atlas + Mongoose** | Build `src/repositories/mongoStore.js` implementing the exact interface of `memoryStore.js` for all 5 collections in `erd-updated.png`. | All 21 existing tests pass against MongoDB / `mongodb-memory-server` without modifying forecast or intelligence services. | Week 1 |
| **S3-02** | **Express Hardening & Branch Tests** | Move routes into Express routers with `helmet`, `cors`, payload validation, and additional tests for uncovered error branches. | Backend branch coverage rises from `66.82%` to `>= 80%`; invalid/NoSQL-injection payloads return HTTP 400. | Week 1 |
| **S3-03** | **React + Vite Refactor** | Convert `prototype/index.html` into modular React components wired directly to the JWT REST API, with initial Vitest component tests. | React app builds cleanly via `npm run build` and runs all CRUD, forecast, budget, and report flows against live API. | Week 2 |
| **S3-04** | **Staging Deployment** | Deploy React frontend to Vercel and Express API to Render using `.env` secrets (`MONGODB_URI`, `BILLSENSE_JWT_SECRET`). | Live HTTPS URLs verified end-to-end; latest GitHub Actions CI run recorded for supervisor review. | Week 2 |
