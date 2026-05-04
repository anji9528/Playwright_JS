# 🧪 SauceDemo — Playwright JS Automation Framework

Production-grade test automation framework for [SauceDemo](https://www.saucedemo.com) built with **Playwright + JavaScript**, featuring Page Object Model, parallel execution, cross-browser support, data-driven testing, and Allure reporting.

---

## 📋 Table of Contents

- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Setup & Installation](#setup--installation)
- [Running Tests](#running-tests)
- [Parallel Execution](#parallel-execution)
- [Test Modules & Coverage](#test-modules--coverage)
- [Configuration](#configuration)
- [Reporting](#reporting)
- [Framework Architecture](#framework-architecture)

---

## 🛠 Tech Stack

| Component | Technology |
|---|---|
| Language | JavaScript (Node.js) |
| Test Framework | [Playwright Test](https://playwright.dev/) |
| Design Pattern | Page Object Model (POM) |
| Reporting | Allure + Playwright HTML Report |
| Data-Driven | JSON-based external test data |
| Parallel Engine | Playwright workers (configurable) |
| CI-Ready | Single CLI command execution |

---

## 📁 Project Structure

```
SauceDemo/
├── playwright.config.js          # Central config — workers, browsers, reporters
├── package.json                  # Dependencies & npm scripts
├── .env                          # Environment variables
│
├── src/
│   ├── pages/                    # Page Object Model classes
│   │   ├── LoginPage.js          #   Login form interactions
│   │   ├── InventoryPage.js      #   Product listing, sorting, images
│   │   ├── ProductDetailPage.js  #   Product detail extraction
│   │   └── CartPage.js           #   Cart actions, badge, logout
│   │
│   ├── tests/                    # Test specifications
│   │   ├── loginTest.spec.js     #   Authentication module (10 scenarios)
│   │   ├── inventory.spec.js     #   Product & inventory module (4 scenarios)
│   │   └── cart.spec.js          #   Cart module (4 scenarios)
│   │
│   ├── hooks/                    # Centralized setup & teardown
│   │   ├── baseHooks.js          #   Auto-screenshot, console capture, timing
│   │   └── baseFixtures.js       #   Pre-instantiated page object fixtures
│   │
│   ├── fixtures/                 # Legacy fixtures
│   │   └── loginFixture.js       #   Login fixture (extends baseHooks)
│   │
│   ├── test-data/                # External test data
│   │   └── loginData.json        #   Valid, invalid, locked, blank credentials
│   │
│   └── utils/                    # Shared utilities
│       └── constants.js          #   URLs, selectors, timeouts
│
├── reports/                      # Generated reports
│   ├── html-report/              #   Playwright HTML report
│   └── allure-results/           #   Allure raw results
│
└── test-results/                 # Screenshots, videos, traces on failure
```

---

## ⚙️ Setup & Installation

### Prerequisites
- **Node.js** v18 or higher
- **npm** v9 or higher

### Install

```bash
# 1. Clone repository
git clone <repo-url>
cd SauceDemo

# 2. Install dependencies
npm install

# 3. Install Playwright browsers
npx playwright install
```

---

## ▶️ Running Tests

### Quick Start

```bash
# Run ALL tests on all configured browsers
npm test

# Run with Playwright UI mode (interactive debugging)
npx playwright test --ui
```

### Run by Module / Tag

```bash
# Authentication suite only
npm run test:auth

# Inventory & product suite only
npm run test:inventory

# Cart suite only
npm run test:cart
```

### Run by Browser

```bash
# Chromium only
npm run test:chromium

# Firefox only
npm run test:firefox

# Cross-browser (Chrome + Firefox simultaneously)
npm run test:cross-browser
```

### Run Specific Test File

```bash
npx playwright test src/tests/loginTest.spec.js --project=chromium
```

---

## 🔀 Parallel Execution

Playwright runs tests in **fully parallel mode** by default — each test gets its own isolated `BrowserContext` (no shared state).

### Configure Worker Count

```bash
# Via environment variable
WORKERS=4 npx playwright test               # Linux/Mac
$env:WORKERS="4"; npx playwright test        # PowerShell

# Via CLI flag (overrides env)
npx playwright test --workers=4

# Via npm script (4 workers preset)
npm run test:parallel
```

### Configure Browsers

```bash
# Run only on specific browsers via env
BROWSERS=chromium npx playwright test             # Linux/Mac
$env:BROWSERS="chromium,firefox"; npx playwright test   # PowerShell

# Via CLI project flags
npx playwright test --project=chromium --project=firefox
```

### Cross-Browser Parallel

```bash
# Same tests on Chrome + Firefox simultaneously
npm run test:cross-browser
```

### Headless Mode (CI)

```bash
# Run headless for CI pipelines
HEADLESS=true npx playwright test            # Linux/Mac
$env:HEADLESS="true"; npx playwright test    # PowerShell

# Or use the CI npm script
npm run test:ci
```

### Thread Safety
- Each parallel worker spins up its own **isolated browser session**
- No shared `page` or `context` objects — Playwright enforces this architecturally
- Report listeners handle concurrent writes via Playwright's built-in aggregation
- `baseFixtures.js` includes session cleanup (clear cookies/localStorage) in teardown

---

## 🧪 Test Modules & Coverage

### Authentication Module — `loginTest.spec.js`
| # | Scenario | Data-Driven |
|---|---|---|
| 1-5 | Valid login for 5 user types (standard, problem, performance_glitch, error, visual) | ✅ `loginData.json` |
| 6 | Locked-out user — error message validation + dismissible | ✅ |
| 7-8 | Invalid credentials — wrong user, wrong password | ✅ |
| 9-10 | Blank field combinations — empty username, empty password | ✅ |

### Product & Inventory Module — `inventory.spec.js`
| # | Scenario |
|---|---|
| 1 | Validate product count > 0 on inventory page |
| 2 | Sort by all 4 options (A–Z, Z–A, Price Low→High, Price High→Low) with programmatic assertions |
| 3 | Product name/price/description consistency between listing and detail page |
| 4 | `problem_user` broken images — image src differs from `standard_user` |

### Cart Module — `cart.spec.js`
| # | Scenario |
|---|---|
| 1 | Add multiple products → badge count updates correctly after each addition |
| 2 | Remove product mid-session → remaining items preserved |
| 3 | Cart state persists across page navigation (add → navigate away → return) |
| 4 | Session isolation — cart cleared after logout + re-login (fresh session) |

**Total: 18 automated scenarios**

---

## 🔧 Configuration

All parallel and browser config is in `playwright.config.js`:

| Environment Variable | Purpose | Default |
|---|---|---|
| `WORKERS` | Number of parallel workers | Auto (50% CPU cores) |
| `BROWSERS` | Comma-separated browser list (`chromium`, `firefox`) | All browsers |
| `HEADLESS` | Run headless (`true`/`false`) | `false` locally, `true` on CI |
| `CI` | CI mode — headless, 2 retries, `forbidOnly` | Not set |

### Available npm Scripts

| Script | Description |
|---|---|
| `npm test` | Run all tests on all browsers |
| `npm run test:chromium` | Chromium only |
| `npm run test:firefox` | Firefox only |
| `npm run test:cross-browser` | Chrome + Firefox simultaneously |
| `npm run test:parallel` | All tests with 4 workers |
| `npm run test:auth` | Auth suite only |
| `npm run test:cart` | Cart suite only |
| `npm run test:inventory` | Inventory suite only |
| `npm run test:ci` | CI mode (headless, all browsers) |
| `npm run report` | Open HTML report in browser |

---

## 📊 Reporting

### Playwright HTML Report

```bash
# Open the HTML report after a test run
npm run report
```

Reports are generated at `reports/html-report/` with embedded screenshots, videos, and traces.

### Allure Report

```bash
# Generate and open Allure report
npx allure serve reports/allure-results
```

### On Failure — Automatic Attachments
- **Screenshot** — full-page, named `{testName}_{browser}_{timestamp}.png`
- **Video** — full test recording (always on)
- **Trace** — Playwright trace file for time-travel debugging
- **Console errors** — browser console errors attached as text

---

## 🏗 Framework Architecture

```
┌─────────────────────────────────────────────────┐
│                 playwright.config.js             │
│   (workers, browsers, reporters, base URL)       │
└──────────────────────┬──────────────────────────┘
                       │
          ┌────────────▼────────────┐
          │     hooks/baseHooks.js  │
          │  (screenshot on fail,   │
          │   console capture,      │
          │   test timing)          │
          └────────────┬────────────┘
                       │
          ┌────────────▼────────────┐
          │  hooks/baseFixtures.js  │
          │  (loginPage, cartPage,  │
          │   loggedInPage fixtures) │
          └────────────┬────────────┘
                       │
     ┌─────────────────┼─────────────────┐
     │                 │                 │
┌────▼─────┐    ┌──────▼──────┐   ┌──────▼─────┐
│  tests/  │    │   pages/    │   │ test-data/ │
│ *.spec.js│───▶│ *Page.js    │   │ *.json     │
│          │    │ (POM layer) │   │            │
└──────────┘    └─────────────┘   └────────────┘
```

### Design Principles
- **Page Object Model** — locators and page actions fully separated from test logic
- **Thread-safe** — Playwright isolates each worker with its own browser context
- **Zero hardcoded sleeps** — all waits use `waitFor()`, `waitForURL()`, or auto-waiting locators
- **Data-driven** — login tests driven from `loginData.json`; each data row runs as an independent test
- **Retry logic** — 1 retry locally, 2 on CI for flaky step resilience
- **Centralized hooks** — screenshot, console capture, and timing without touching test code

---

## 📝 License

ISC
