# BillSense Backend Automated Test & Code Coverage Report

- **Student:** Muhammad Abdullah Ajaz (`70206685`)
- **Module:** LHPK 6017 Computing Project
- **Command Run:** `npm run test:coverage` (`node --test --experimental-test-coverage tests/forecastEngine.test.js tests/api.integration.test.js tests/features.test.js`)
- **Runtime:** Node.js `v26.13.1` | **Result:** **21 / 21 tests passed, 0 failed (`898 ms`)**

## Measured Coverage Summary (Current In-Memory Node.js Backend)

| File (`src/`) | Line Coverage | Branch Coverage | Function Coverage | Uncovered Lines |
| :--- | :---: | :---: | :---: | :--- |
| `src/config/tariffs.js` | **100.00%** | 100.00% | 100.00% | None |
| `src/forecastEngine.js` | **96.02%** | 67.39% | 100.00% | 19–20, 60–61, 71–72, 76–77, 210–211 |
| `src/services/intelligenceService.js` | **96.68%** | 50.00% | 100.00% | 121–127 |
| `src/services/authService.js` | **93.22%** | 75.00% | 100.00% | 43–44, 54–55 |
| `src/repositories/memoryStore.js` | **89.22%** | 58.70% | 88.89% | 23–24, 26–27, 48–53, 91–92, 131–134, 146–147 |
| `src/server.js` | **86.69%** | 79.41% | 88.89% | 69–71, 89–94, 105–106, 125–135, 151–153, 177–180, 249–250, 258–261 |
| **Overall (`src/` combined)** | **92.82%** | **66.82%** | **94.12%** | — |

## Scope & Honest Limitations of This Coverage Report
1. **What is covered:** All current backend calculation modules (`forecastEngine.js`, `intelligenceService.js`, `tariffs.js`), authentication (`authService.js`), in-memory storage (`memoryStore.js`), and HTTP REST routes (`server.js`). Line coverage (`92.82%`) and function coverage (`94.12%`) exceed the `>= 80%` backend target in `OBJ-1`, while branch coverage (`66.82%`) shows remaining error-handling branches to test in Sprint 3.
2. **What is NOT yet covered here:**
   - The single-file interactive HTML/JS UI prototype (`prototype/index.html`) — frontend component tests (Vitest) are planned once the UI is refactored into React/Vite components in Sprint 3.
   - MongoDB/Mongoose persistence (`mongoStore.js`) — planned for Sprint 3; current tests verify the in-memory `Map` repository.
   - Live Tesseract.js OCR digit extraction — planned for Sprint 6.
