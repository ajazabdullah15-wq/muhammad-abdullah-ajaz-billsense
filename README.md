# BillSense: Intelligent Household Utility Tracker, Bill Predictor, and Carbon Savings Analyser

- **Student Name:** Muhammad Abdullah Ajaz
- **Student ID:** 70206685
- **Email:** ajazabdullah15@gmail.com
- **Module:** LHPK6017 Computing Project (40 Credits — BSc (Hons) Computer Science)
- **Allocated Supervisor:** Neha Ijaz (Module Leader & Primary Supervisor)
- **Assisting / Co-Supervisor:** Muhammad Zafar Iqbal

## Project Vision
Households struggle with unexpected electricity and gas bills because meter readings are rarely tracked mid-month and standard utility statements do not explain usage drivers or predict end-of-month costs. **BillSense** is a web-based utility tracking and forecasting system that lets users log meter readings (manually or via optional photo OCR), predicts the upcoming monthly bill before the billing cycle closes, compares consumption against anonymised peer households of similar size, and estimates actionable monetary and CO₂ savings.

## Keywords
Utility Forecasting, Smart Metering, Web Application, Regression Modelling, OCR, Anonymised Benchmarking, Carbon Footprint, Agile Software Engineering

## Sprint Zero Deliverables Included
- `docs/LHPK6017_Project_Initiation_Muhammad_Abdullah_Ajaz.pdf` — Project Initiation Document (Vision, Scope, SMART Objectives, Tech Stack, Architecture, Resources & Cost Plan, Backlog, Two-Week Release Map, Gantt Chart, Risk Register, LSEP/BCS Ethics)
- `docs/LHPK6017_Project_Initiation_Muhammad_Abdullah_Ajaz.docx` — Editable Word version
- `docs/diagrams/architecture-diagram.png` & `docs/diagrams/gantt-chart.png` — System Architecture and High-Level Agile Gantt Chart
- `project-management/product_backlog.csv` — Initial Agile Product Backlog (importable to GitHub Projects / Jira)
- `project-management/sprint0_diary.md` — Project Management Diary (Sprint 0 log)
- `src/forecastEngine.js` & `src/demo.js` — Sprint 0 proof-of-concept forecasting, tariff slab, peer benchmark, and CO₂ savings engine
- `tests/forecastEngine.test.js` — Automated test environment verification (Node.js native test runner)

## Running the Sprint Zero Proof-of-Concept & Tests
```bash
node src/demo.js
node --test tests/forecastEngine.test.js
```
