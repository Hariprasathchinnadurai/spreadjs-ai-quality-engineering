# SpreadJS AI-Assisted Quality Engineering Framework

## Document Control
- **Document ID:** DOC-README
- **Version:** 1.0.0
- **Author:** Hariprasath Chinnadurai
- **Document Status:** Draft / Phase 1 Complete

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
- **Target Component Library:** MESCIUS SpreadJS (Planned)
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
├── src/
├── tests/
├── playwright.config.ts
├── tsconfig.json
├── vite.config.ts
└── README.md
```

## 5. Getting Started
```bash
# Install dependencies
npm install

# Run Playwright tests
npx playwright test

# Open Playwright UI mode
npx playwright test --ui
```

## 6. License
MIT License - Educational and Portfolio Use.
