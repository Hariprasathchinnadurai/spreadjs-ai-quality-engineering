# SpreadJS AI-Assisted Quality Engineering Framework

## Document Control
- **Document ID:** DOC-README
- **Version:** 1.1.0
- **Author:** Hariprasath Chinnadurai
- **Document Status:** Draft / Phase 4B Complete (see `docs/PROJECT-STATUS.md`)

---

## 1. Project Overview
The **SpreadJS AI-Assisted Quality Engineering Framework** is an independent, enterprise-grade test automation and quality engineering portfolio project. It demonstrates advanced test architecture, risk-based testing, component API testing, AI-assisted failure analysis, self-healing locator strategies, visual regression, security testing, and robust CI/CD integration for high-performance spreadsheet applications built on MESCIUS SpreadJS.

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
- **CI/CD:** GitHub Actions (Planned)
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
│   ├── locators/        # JSON locator repository + validated provider
│   └── pages/           # page object
├── src/                 # SpreadJS QA Lab application (test target)
├── tests/
│   ├── smoke/           # application shell smoke tests
│   ├── functional/      # workbook state, cell, formula, toolbar tests
│   └── example.spec.ts  # Playwright scaffold example (not project-specific)
├── playwright.config.ts
├── tsconfig.json
├── vite.config.ts
└── README.md
```

## 5. Getting Started
```bash
# Install dependencies
npm install

# Start the application (tests expect http://localhost:5173/ and the dev-only window.GC bridge)
npm run dev

# Type check and production build
npx tsc --noEmit
npm run build

# Run Playwright tests (Chromium)
npx playwright test --project=chromium

# Open Playwright UI mode
npx playwright test --ui
```

## 5.1 Current Status
- Phase 4B complete: 41 Chromium tests passed (39 project-specific + 2 Playwright scaffold), 0 failed, 0 skipped.
- Designed test suite is **not** fully automated: 24 of 70 requirement rows have PASS evidence, 3 are partial (see `docs/14-Requirement-Traceability-Matrix.md`).
- Defects BUG-001, BUG-002 and BUG-004 are fixed and retested; BUG-003 is an observation (`docs/18-Defect-Register.md`).
- Pending: runtime check that `window.GC` is absent in the production build (`npm run build`, `npx vite preview --port 4173`, then `typeof window.GC` in the console).
- Self-healing locators, visual, accessibility, performance, security and CI/CD work are not started.

## 6. License
MIT License - Educational and Portfolio Use.
