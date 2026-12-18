# SpreadJS AI-Assisted Quality Engineering Framework

## Document Control
- **Document ID:** DOC-README
- **Version:** 1.4.0
- **Author:** Hariprasath Chinnadurai
- **Document Status:** Publication-ready draft; final quality gate is Conditional Pass; hosted CI run pending

---

## 1. Project Overview
The **SpreadJS AI-Assisted Quality Engineering Framework** is an independent, enterprise-grade test automation and quality engineering portfolio project. It demonstrates advanced test architecture, risk-based testing, component API testing, AI-assisted failure analysis, self-healing locator strategies, visual regression, security testing, and robust CI/CD integration for high-performance spreadsheet applications built on MESCIUS SpreadJS.

This repository is an independent QA engineering portfolio. It is not affiliated with, endorsed by, or owned by MESCIUS. MESCIUS and SpreadJS remain the property of MESCIUS; this project does not redistribute proprietary SpreadJS binaries or claim official certification.

## 1.1 Architecture
```mermaid
flowchart LR
  Tests[Playwright Tests] --> Fixtures[Typed Fixtures]
  Fixtures --> POM[SpreadJSLabPage]
  POM --> Locators[JSON Locator Repository]
  POM --> Healing[Controlled Healing Engine]
  POM --> Actions[Mouse and Keyboard Actions]
  Fixtures --> Adapter[Read-only SpreadJS Adapter]
  Adapter --> Workbook[SpreadJS Workbook State]
  Healing --> Audit[Local JSON Audit Evidence]
  AI[Optional Human-Submitted Prompt] -. no API required .-> Audit
```

## 2. Core Objectives
- Build an independent, production-grade test automation framework using Playwright and TypeScript.
- Implement robust patterns including Page Object Models, custom fixtures, data-driven tests, and controlled self-healing locators.
- Integrate Model Context Protocol (MCP) servers (Playwright & MESCIUS) for advanced browser automation and contextual intelligence.
- Incorporate AI-assisted quality workflows (failure analysis, test generation review, and traceability).
- Establish rigorous CI/CD quality gates using GitHub Actions.

## 3. Technology Stack
- **Test Automation:** Playwright with TypeScript (`^1.66.0`)
- **Bundler & Tooling:** Vite (`^8.4.0`)
- **Target Component Library:** MESCIUS SpreadJS (`@mescius/spread-sheets`, evaluation use)
- **AI Integration:** Gemini through GitHub Copilot / SDK
- **MCP Integration:** Playwright MCP & MESCIUS MCP (Planned)
- **CI/CD:** GitHub Actions workflow configured; hosted execution pending
- **Documentation:** Markdown & Mermaid

## 4. Repository Structure
```text
spreadjs-ai-quality-engineering/
├── .github/
│   └── copilot-instructions.md
├── .mcp.json
├── docs/
│   ├── 01-Project-Overview.md
│   ├── 02-Requirement-Analysis.md
│   ├── 03-Risk-Assessment.md
│   ├── 04-Test-Strategy.md
│   ├── 05-Test-Plan.md
│   ├── 06-Framework-Architecture.md
│   ├── 19-Self-Healing-Architecture.md
│   ├── 07-Environment-Setup.md
│   ├── 08-MCP-Integration.md
│   ├── 16-AI-Usage-Log.md
│   ├── PROJECT-STATUS.md
│   ├── architecture/
│   │   └── ADR-001-Technology-Stack.md
│   └── troubleshooting/
│       └── MCP-Integration-Issue.md
├── framework/
│   ├── adapters/        # read-only SpreadJS component API adapter
│   ├── components/      # mouse/keyboard spreadsheet interaction
│   ├── fixtures/        # typed Playwright fixtures
│   ├── healing/         # controlled healing contracts and default-off config (Phase 5A)
│   ├── locators/        # JSON locator repository + validated provider
│   ├── pages/           # page object
│   └── utils/           # typed, validated test data loader
├── src/                 # SpreadJS QA Lab application (test target)
├── test-data/           # JSON test data (formula-scenarios.json)
├── tests/
│   ├── smoke/           # application shell smoke tests
│   ├── functional/      # workbook state, cell, formula, toolbar, data-driven tests
│   └── unit/            # test data loader validation tests (browser-independent)
├── playwright.config.ts
├── tsconfig.json
├── vite.config.ts
└── README.md
```

## 5. Getting Started
```bash
# Install dependencies
npm install
```

Requires Node.js 22.12 or newer. For the exact lockfile install on a fresh clone:

```powershell
npm ci
npx playwright install chromium firefox
```

## Standalone execution
Playwright starts Vite automatically for browser projects and reuses an existing server at `http://localhost:5173/`. It stops servers that it owns. Browser-free unit tests set `PLAYWRIGHT_NO_SERVER=1` through the npm wrapper and do not start Vite.

```powershell
npm run typecheck
npm run build
npm run test:unit
npm run test:smoke
npm run test:chromium
npm run test:firefox
npm run test:regression
npm run test:healing
npm run test:visual
npm run test:security
npm run test:performance
npm run report
npm run ai:diagnose -- evidence/healing-audits/<audit-file>.json
```

`test:regression` is supported Chromium/Firefox functional execution only; it is not a complete visual/performance/full-suite command. `test:visual:update` is the explicit snapshot-update command.

```powershell
npm run test:visual:update
```

HEALING_MODE is optional and defaults to OFF:

```powershell
$env:HEALING_MODE='OFF'; npm run test:healing
$env:HEALING_MODE='OBSERVE'; npm run test:healing
$env:HEALING_MODE='CONTROLLED'; npm run test:healing
Remove-Item Env:HEALING_MODE
```

CI/CD uses `.github/workflows/playwright-ci.yml`. It runs unit tests, supported Chromium/Firefox regression, build/typecheck and security tests on Ubuntu; visual snapshots remain Windows/local-only and are not compared or updated in CI. Performance tests are isolated and not included in parallel CI regression.
# Start the application (tests expect http://localhost:5173/ and the dev-only window.GC bridge)
npm run dev

# Type check and production build
npx tsc --noEmit
npm run build

# Run Playwright tests (Chromium)
npx playwright test --project=chromium

# Browser-independent unit tests (run once, no browser or dev server)
npx playwright test --project=unit

# Supported browser tests (dev server must be running)
npx playwright test --project=chromium
npx playwright test --project=firefox

# All supported projects (unit + two browsers)
npx playwright test

# Open Playwright UI mode
npx playwright test --ui

# Phase 5 deterministic healing and reporting scripts
npm run test:unit
npm run test:healing
npm run test:smoke
npm run report
npm run test:visual
npm run test:visual:update
npm run test:security
npm run test:performance

# PowerShell healing mode examples
$env:HEALING_MODE='OFF'; npm run test:healing
$env:HEALING_MODE='OBSERVE'; npm run test:healing
$env:HEALING_MODE='CONTROLLED'; npm run test:healing
Remove-Item Env:HEALING_MODE
```

## Optional Failure Analysis Prompt Generation
Healing audit JSON can be converted into a sanitized prompt for manual submission to ChatGPT, Copilot or another AI assistant. This workflow makes no external AI call and does not execute recommendations.

```powershell
npm run ai:diagnose -- evidence/healing-audits/<audit-file>.json
```

The command prints a prompt to the terminal. Review the diagnostic manually, then paste it into the assistant of your choice. No API key is required. AI recommendations require human approval; the analyzer never changes locators or application files.

## 5.1 Current Status
- Phase 4D history: 159 executions = 9 unit + 50 scenarios x 3 browsers; 132 passed, 27 failed, 0 skipped. WebKit had 23/50 pass and 27 mouse-interaction failures. In Phase 5A the owner excluded WebKit from the supported/default scope. This issue remains unresolved and is not marked fixed or passed (`docs/18-Defect-Register.md`).
- Current default projects: browser-independent unit, Chromium and Firefox. The historical Phase 4D Chromium/Firefox results are 50/50 each (Firefox first had one non-reproducible teardown timeout).
- Final Firefox verification: the independent Firefox project passed 50/50 with one worker (6.3m); this repository enforces one-worker Firefox in `test:firefox` and `test:regression`.
- Visual verification: normal Chromium visual comparison passes 5 scenarios and skips the probe; the opt-in probe produced 9354 differing pixels as intentional mismatch evidence.
- Designed test suite is **not** fully automated: 30 of 70 requirement rows have PASS evidence (Chromium basis), 1 historical FAIL (WebKit compatibility, outside current scope) and 3 are partial (see `docs/14-Requirement-Traceability-Matrix.md`).
- Defects BUG-001, BUG-002 and BUG-004 are fixed and retested; BUG-003 is an observation (`docs/18-Defect-Register.md`).
- Production bridge check: security tests start a Vite preview and verify `window.GC === undefined`; no external AI or API key is required.
- Healing is implemented for Load and Reset actions in OFF, OBSERVE and CONTROLLED modes. OFF is default. JSON audit artifacts are written under `evidence/healing-audits/`; no spreadsheet canvas healing is applied.
- Visual regression: five Chromium-only baselines are stored in `tests/visual/spreadsheet-visual.spec.ts-snapshots/`. Normal comparison passes 5 scenarios and skips the mismatch probe. Snapshots are browser/OS-specific.
- Security/performance: `npm run test:security` and `npm run test:performance` run focused Chromium checks. These are limited local checks, not penetration testing or SLA validation.
- Healing default mode is OFF. Canvas interactions, AI services, audit credentials and application data mutations are not part of healing.
- Defect lifecycle examples: BUG-001 and BUG-004 are fixed and retested; BUG-003 is an observation; historical WEBKIT-001 remains unresolved and outside the supported browser scope.

## 5.3 Documentation Index
- [Final quality gate](docs/21-Final-Quality-Gate-Report.md)
- [Framework implementation](docs/17-Framework-Implementation.md)
- [Controlled healing architecture](docs/19-Self-Healing-Architecture.md)
- [Security and performance report](docs/20-Security-and-Performance-Report.md)
- [Requirement traceability matrix](docs/14-Requirement-Traceability-Matrix.md)
- [Defect register](docs/18-Defect-Register.md)
- [Project status](docs/PROJECT-STATUS.md)

## 5.2 Adding a Data-Driven Formula Scenario
Formula scenarios live in `test-data/formula-scenarios.json` and each one becomes an independent Playwright test; no test code changes are needed.
1. Append an object to `scenarios` with a unique `id` (for example `DDF-012`), `description`, `requirements`, `testCases` (may be `[]`), `quantity`, `price`, `expectedRowTotal` and `expectedGrandTotal`. Optionally add `precedingChanges` (`[{ "quantity": 5, "price": 100 }]`) for edits applied first.
2. Calculate the expected values independently, not with the application. The grand total is the row total plus 5500 (rows 3 and 4 keep their sample values).
3. Only add inputs whose expected behaviour is documented; record undefined inputs (for example negative prices) as observations first.
4. Validate the file with `npx playwright test --project=unit`, then run `npx playwright test tests/functional/data-driven-formula.spec.ts --project=chromium`.

## 6. License
MIT License - Educational and Portfolio Use.
