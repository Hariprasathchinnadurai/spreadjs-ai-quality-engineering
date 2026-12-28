# MESCIUS Technical Interview Presentation

## Presentation metadata

- **Project:** SpreadJS AI-Assisted Quality Engineering Framework
- **Total planned time:** approximately 12–13 minutes
- **Audience:** QA Architect, QA Engineer or Security Engineer interview panel
- **Source of truth:** [Complete Project Handbook](./01-Complete-Project-Handbook.md)
- **Project status:** Evidence-based Conditional Pass
- **Repository:** `Hariprasathchinnadurai/spreadjs-ai-quality-engineering`

> This presentation distinguishes implemented features, separately verified evidence and known limitations. It does not claim MESCIUS affiliation or fully autonomous AI testing.

---

# Slide 1 – Title: SpreadJS AI Quality Engineering

## Presentation points
- Independent QA engineering portfolio for a MESCIUS SpreadJS spreadsheet application.
- Demonstrates TypeScript, Playwright, component/API testing, controlled healing, security, performance and CI/CD.
- Current release decision: **Conditional Pass** for the supported Chromium/Firefox scope.
- No claim of MESCIUS affiliation or official certification.

## Recommended visual
- Title slide containing a browser screenshot, `Sales Data` workbook and a small architecture ribbon:
  `Requirements → Playwright → SpreadJS API → Evidence → CI/CD`

## Supporting evidence
- [README.md](../../README.md)
- [Final Quality Gate Report](../21-Final-Quality-Gate-Report.md)
- [Project Status](../PROJECT-STATUS.md)

## Speaker notes
“This project is an independent quality engineering laboratory built around a real spreadsheet component. Its purpose is not to demonstrate only browser clicks. It demonstrates how I convert spreadsheet risk into an automated, auditable and maintainable quality system.”

## Duration
- **45 seconds**

## Potential interviewer follow-up
- “What makes this project different from a normal web automation framework?”
- “Are you claiming any relationship with MESCIUS?”

---

# Slide 2 – Professional Background and Project Objectives

## Presentation points
- Built a complete QA lifecycle from product exploration through published framework and CI configuration.
- Professional objective: test accurate calculations, data integrity, browser behavior and application-owned UI controls.
- Technical objective: separate real user actions from read-only component/API validation.
- Quality objective: preserve historical failures and avoid overstating coverage or pass status.

## Recommended visual
- A four-panel lifecycle diagram:
  `Analyze → Design → Automate → Gate`

## Supporting evidence
- [Project Overview](../01-Project-Overview.md)
- [Requirement Analysis](../02-Requirement-Analysis.md)
- [Project Handbook – Lifecycle](./01-Complete-Project-Handbook.md#chapter-2--complete-project-lifecycle)

## Speaker notes
“I approached the project as a senior QA engineer would approach a real product. I analyzed the application, prioritized risk, designed requirements and test cases, implemented automation, fixed and retested confirmed defects, and established quality gates. The source documents and execution evidence are maintained together, so project claims remain traceable.”

## Duration
- **50 seconds**

## Potential interviewer follow-up
- “How did you decide what to automate first?”
- “What did you personally implement, and what was pre-existing?”

---

# Slide 3 – Why SpreadJS: Product-Specific Testing Challenges

## Presentation points
- SpreadJS renders a logical worksheet through a canvas, not a conventional HTML table.
- Ordinary DOM locators cannot reliably identify logical cells.
- Formulas and recalculation are part of component state.
- Business risk includes incorrect totals, stale reset/load state and browser-specific interaction failures.
- The solution uses stable shell locators, real mouse/keyboard interaction and read-only API state.

## Recommended visual
- Split diagram:
  - Left: canvas-rendered worksheet.
  - Right: zero-based B2 `(1,1)` and D5 `(4,3)` coordinate examples.

## Supporting evidence
- [SpreadJS Integration](../09-SpreadJS-Integration.md)
- [SpreadJSAdapter](../../framework/adapters/SpreadJSAdapter.ts)
- [SpreadsheetComponent](../../framework/components/SpreadsheetComponent.ts)
- [QA application](../../src/main.ts)

## Speaker notes
“A normal input field is represented by a stable HTML element. A SpreadJS cell is logically addressed by a row and column but visually rendered in the worksheet canvas. The framework therefore maps a logical cell to real geometry, performs mouse or keyboard input, and validates state through the documented SpreadJS API.”

## Duration
- **55 seconds**

## Potential interviewer follow-up
- “Could you use `fill()` for these cells?”
- “Why do you need API validation in addition to UI actions?”

---

# Slide 4 – End-to-End QA Engineering Lifecycle

## Presentation points
- Environment and application foundation.
- Product exploration and requirement/risk analysis.
- Formal test design and RTM traceability.
- Framework implementation and defect regression.
- Controlled healing, advanced testing and quality gates.
- GitHub publishing and configured CI/CD.

## Recommended visual
- Mermaid or horizontal timeline using the eight lifecycle phases from the handbook.
- Mark the final evidence state:
  **Complete / Verified / Pending Hosted CI**

## Supporting evidence
- [Project Status](../PROJECT-STATUS.md)
- [Test Plan](../05-Test-Plan.md)
- [Automation Strategy](../15-Automation-Strategy.md)
- [Git history](../../.git/): commits move from foundation to final quality publishing.

## Speaker notes
“The project is traceable from requirements to evidence. Browser-free units and smoke tests came before more complex interaction suites. Confirmed defects were fixed and retested. Advanced work was added only after the core framework was stable.”

## Duration
- **55 seconds**

## Potential interviewer follow-up
- “Where could a lifecycle stop if the product owner rejects a defect?”
- “How did you preserve historical failures?”

---

# Slide 5 – Requirement Analysis and Risk-Based Testing

## Presentation points
- The reconciled RTM contains **70 requirement rows**.
- The formal suite contains **70 TC cases**, TC-001 through TC-070.
- Risks RSK-01 through RSK-11 cover workbook, formula, data, UI, browser, performance, security, accessibility and visual areas.
- RSK-04 formula integrity is critical: impact 5 and likelihood 4.
- Security and formula risks receive high-priority automation.

## Recommended visual
- Risk matrix or priority bar chart:
  - RSK-04 = 20 critical
  - RSK-01/05 = 12 high
  - RSK-09 = 10 high

## Supporting evidence
- [Risk Assessment](../03-Risk-Assessment.md)
- [Test Case Design](../13-Test-Case-Design.md)
- [Requirement Traceability Matrix](../14-Requirement-Traceability-Matrix.md)
- [Handbook count reconciliation](./01-Complete-Project-Handbook.md#141-known-inconsistencies)

## Speaker notes
“I use a reconciled 70-row model; one older RTM section incorrectly stated 47 requirements, so I do not use that historical number. Formula recalculation was critical because incorrect totals directly affect business decisions.”

## Duration
- **50 seconds**

## Potential interviewer follow-up
- “What is the difference between a requirement row and a test case?”
- “How do you keep the RTM credible?”

---

# Slide 6 – Test Coverage and Test Design Techniques

## Presentation points
- Equivalence partitioning: positive, zero, negative and decimal quantity inputs.
- Boundary analysis: zero, negative, decimal and very large operands.
- State transition: initial → edit → reset → load → refresh.
- Regression: BUG-001, BUG-002 and BUG-004 retests.
- Data-driven testing: DDF-001 to DDF-011 generated from JSON.
- Decision-table testing was **not** implemented as a formal artifact.

## Recommended visual
- Data-driven scenario table or risk-to-technique map.
- Clearly show that `70` designed cases is not the same as `164` discovery entries.

## Supporting evidence
- [Data-driven specification](../../tests/functional/data-driven-formula.spec.ts)
- [Formula JSON](../../test-data/formula-scenarios.json)
- [Test Case Design](../13-Test-Case-Design.md)
- Discovery evidence: latest run found **164 tests in 15 files**.

## Speaker notes
“Coverage means a designed test, an executable scenario and an execution status. The project also separates browser-specific executions from unique scenarios. The latest discovery inventory contains 164 entries, but that is not 164 independently designed TC cases.”

## Duration
- **55 seconds**

## Potential interviewer follow-up
- “Can you identify an equivalence partition in this project?”
- “Why does data-driven automation not create new TC IDs?”

---

# Slide 7 – Playwright TypeScript Framework Architecture

## Presentation points
- `playwright.config.ts` controls browser projects and server lifecycle.
- Typed fixtures supply POM, adapter and interaction component.
- `SpreadJSLabPage` encapsulates application-owned DOM actions.
- `SpreadsheetComponent` performs real mouse/keyboard input.
- `SpreadJSAdapter` reads workbook state without mutating it.
- Strict TypeScript, JSON validation and a CLI wrapper improve safety and repeatability.

## Recommended visual
- Architecture diagram:
  `Tests → Fixtures → POM/Component/Adapter → Locator JSON + SpreadJS API`

## Supporting evidence
- [Playwright configuration](../../playwright.config.ts)
- [Fixtures](../../framework/fixtures/test.fixture.ts)
- [Page Object](../../framework/pages/SpreadJSLabPage.ts)
- [CLI wrapper](../../framework/cli/run-playwright.mjs)
- [Framework Implementation](../17-Framework-Implementation.md)

## Speaker notes
“This follows SOLID and DRY principles. Each layer has a single responsibility. Tests do not directly mutate spreadsheet state through the adapter, and locators are sourced from one validated JSON repository.”

## Duration
- **55 seconds**

## Potential interviewer follow-up
- “Why use both a Page Object and fixtures?”
- “What does strict TypeScript protect against?”

---

# Slide 8 – Hybrid Spreadsheet Automation Approach

## Presentation points
- UI interactions use Playwright mouse and keyboard.
- Logical cells are zero-based: B2 `(1,1)` and D5 `(4,3)`.
- Geometry is read through `Worksheet.getCellRect`.
- Host and viewport visibility are checked before interaction.
- Component API validates value, formula, text, formatting and active state.
- UI actions and business assertions remain separate.

## Recommended visual
- Trace diagram:
  `B2 specification → select/edit through component → SpreadJS recalculation → adapter read → assertion`

## Supporting evidence
- [SpreadsheetComponent](../../framework/components/SpreadsheetComponent.ts)
- [SpreadJSAdapter](../../framework/adapters/SpreadJSAdapter.ts)
- [Formula specification](../../tests/functional/formula.spec.ts)
- [QA app formula initialization](../../src/main.ts)

## Speaker notes
“The framework does not hardcode screen coordinates. It dynamically reads cell geometry and clicks the calculated centre. It then reads state through the API. This allows real UI interaction while avoiding canvas-dependent text or XPath assertions.”

## Duration
- **55 seconds**

## Potential interviewer follow-up
- “What are the limitations of `getCellRect`?”
- “How does auto-scroll work?”

---

# Slide 9 – Formula and Data Integrity Testing

## Presentation points
- Initial formulas verify D2, D3, D4 and D5.
- Recalculation is tested after quantity and price edits.
- Zero, negative, decimal and large values are covered.
- Eleven JSON scenarios independently calculate expected totals.
- Formula preservation is checked after input edits.
- Load/reset cycles verify complete sample restoration and repeated consistency.

## Recommended visual
- Formula flow:
  `B2 × C2 → D2`
  `D2 + D3 + D4 → D5`

## Supporting evidence
- [Formula tests](../../tests/functional/formula.spec.ts)
- [Data-driven formula tests](../../tests/functional/data-driven-formula.spec.ts)
- [Formula scenarios](../../test-data/formula-scenarios.json)
- [Toolbar/data integrity tests](../../tests/functional/toolbar.spec.ts)

## Speaker notes
“For example, changing B2 from 2 to 3 is expected to change D2 from 100000 to 150000 and D5 from 105500 to 155500. Those values are calculated independently in the test logic or JSON; the application formula engine is not used to generate expected results.”

## Duration
- **50 seconds**

## Potential interviewer follow-up
- “How did you calculate the grand total?”
- “How do you avoid testing the implementation with itself?”

---

# Slide 10 – Controlled Self-Healing and Safety Architecture

## Presentation points
- OFF is the default mode.
- OBSERVE evaluates approved fallbacks but never executes recovery.
- CONTROLLED executes one unique approved fallback only after safety gates pass.
- 100-point deterministic score with a 90 threshold.
- Mandatory uniqueness, identity, visibility and enabled-state rejection.
- Heal only Load/Reset DOM actions; never canvas, formulas or business assertions.

## Recommended visual
- Flowchart:
  `Primary fails → JSON allowlist → candidate validation → 90 score + safety gates → action or rejection`

## Supporting evidence
- [Locators JSON](../../framework/locators/spreadjs.locators.json)
- [Locator Provider](../../framework/locators/LocatorProvider.ts)
- [Healing Engine](../../framework/healing/HealingEngine.ts)
- [Confidence Scorer](../../framework/healing/ConfidenceScorer.ts)
- [Healing Reporter](../../framework/healing/HealingReporter.ts)
- [Self-Healing Architecture](../19-Self-Healing-Architecture.md)

## Speaker notes
“This is deterministic, reviewed fallback behavior, not unrestricted AI replacement. A changed primary locator can be recovered by an allow-listed role locator, but hidden, disabled, ambiguous or wrong-identity elements are rejected. The original failure and recovery remain in the audit.”

## Duration
- **55 seconds**

## Potential interviewer follow-up
- “What happens if the candidate reaches 100 but is a wrong element?”
- “How does this prevent a false pass?”

---

# Slide 11 – AI-Assisted Development and Failure Diagnostics

## Presentation points
- GitHub Copilot and Gemini assisted development and documentation.
- Playwright MCP supported product exploration and browser verification.
- `FailureAnalyzer` deterministically classifies locator, assertion, timeout or unknown issues.
- Sensitive values are redacted and prompts require human review.
- AI recommendations cannot execute locators or modify repository files.
- Implemented: prompt-only diagnostics. Not implemented: autonomous inference or autonomous remediation.

## Recommended visual
- Diagram:
  `Healing audit JSON → sanitizer/classifier → prompt → human review`

## Supporting evidence
- [FailureAnalyzer](../../framework/ai/FailureAnalyzer.ts)
- [Diagnostic CLI](../../framework/ai/analyze-failure.ts)
- [AI Usage Log](../16-AI-Usage-Log.md)
- [Healing audit evidence](../../evidence/healing-audits/)

## Speaker notes
“The project’s key AI distinction is that test execution is not AI-dependent. A local analyzer sanitizes audit evidence and proposes investigation prompts. A human decides the diagnosis and no AI response can change code or execute a locator.”

## Duration
- **50 seconds**

## Potential interviewer follow-up
- “What AI model is used in the test runner?”
- “How do you prevent sensitive data in prompts?”

---

# Slide 12 – Visual Regression Testing

## Presentation points
- Chromium-only visual project using fixed viewport and stable render settings.
- Five normal states are compared: initial, formatted, edited, reset and reload.
- Font readiness and reduced-motion configuration improve stability.
- Windows-specific PNG baselines are stored beside the visual test.
- The opt-in mismatch probe intentionally differs by 9354 pixels.
- Normal latest evidence: 5 pass and 1 probe skip.

## Recommended visual
- Four baseline thumbnails and one mismatch-highlight image or overlay.

## Supporting evidence
- [Visual specification](../../tests/visual/spreadsheet-visual.spec.ts)
- [Windows baseline snapshots](../../tests/visual/spreadsheet-visual.spec.ts-snapshots/)
- [Visual quality-gate log](../../evidence/quality-gate-visual.log)
- [Final quality gate](../21-Final-Quality-Gate-Report.md)

## Speaker notes
“The visual suite proves Playwright can detect intentional mismatch. It does not claim cross-platform visual parity. The baselines are Windows/Chromium-specific and CI does not update or compare visual snapshots.”

## Duration
- **50 seconds**

## Potential interviewer follow-up
- “How do you prevent screenshot flakiness?”
- “Why does the mismatch probe exit unsuccessfully?”

---

# Slide 13 – Security and Performance Testing

## Presentation points
- Security: harmless HTML/script-like input remained literal and did not execute.
- Formula integrity was preserved after malicious-looking input.
- Load/reset produced no unexpected external host requests.
- Vite preview returned `window.GC === undefined`.
- Performance suite ran five serial operations and passed.
- These are focused checks, not penetration testing or SLA certification.

## Recommended visual
- Two-column scorecard:
  - Security: 5/5 pass
  - Performance: 5/5 pass
  - Add: “Local Windows Chromium; observations only”

## Supporting evidence
- [Security specification](../../tests/security/spreadsheet-security.spec.ts)
- [Performance specification](../../tests/performance/spreadsheet-performance.spec.ts)
- [Security/Performance report](../20-Security-and-Performance-Report.md)
- [Security evidence](../../evidence/quality-gate-security-final.log)
- [Performance evidence](../../evidence/quality-gate-performance.log)

## Speaker notes
“Security testing is appropriately scoped: local input handling, network isolation and production bridge exposure. It does not claim OWASP compliance. Performance measurements are observations with mean and median values, not official acceptance thresholds.”

## Duration
- **55 seconds**

## Potential interviewer follow-up
- “What CSP or dependency checks are missing?”
- “Why is the performance suite serial?”

---

# Slide 14 – Defect Case Studies and Quality Assessment

## Presentation points
- BUG-001: reset/load lost the A5 Grand Total label; fixed by shared sample-data writing.
- BUG-002: duplicate workbook initialization; fixed by a re-entry guard.
- BUG-004: reset retained formulas; fixed by data-storage clearing.
- BUG-003: outside-range reset behavior remains an observation requiring product scope.
- Historical WebKit: 23/50 pass and 27 mouse/keyboard failures; out of current scope.
- Independent Firefox run: 50/50 with one worker.
- 4-worker Firefox encountered setup/teardown instability; no assertion-failure pattern proves a single root cause.
- Final gate: **Conditional Pass**.

## Recommended visual
- Defect evidence table and quality-gate scorecard:
  - Unit: 28/28
  - Healing: 20/20
  - Smoke: 6/6 historical
  - Firefox: 50/50 one worker
  - Visual: 5 pass, 1 skip
  - Security: 5/5
  - Performance: 5/5

## Supporting evidence
- [Defect Register](../18-Defect-Register.md)
- [Final Quality Gate](../21-Final-Quality-Gate-Report.md)
- [Firefox one-worker log](../../evidence/quality-gate-firefox-one-worker.log)
- [Regression/4-worker log](../../evidence/quality-gate-regression.log)

## Speaker notes
“This project treats defects by evidence level. BUG-001, 002 and 004 are fixed and retested. BUG-003 is an observation because no requirement defines the whole-sheet reset scope. WebKit and Firefox concurrency issues remain historical or open limitations rather than being hidden.”

## Duration
- **55 seconds**

## Potential interviewer follow-up
- “How did you classify severity?”
- “What would block release?”

---

# Slide 15 – Standalone Execution, CI/CD and Live Demonstration

## Presentation points
- Unit, smoke, Chromium, Firefox, healing, visual, security and performance scripts are separate.
- Playwright starts or reuses Vite for browser suites.
- Unit tests run without a server.
- GitHub Actions runs typecheck, build, unit, supported regression and security.
- Hosted GitHub Actions execution remains pending verification.
- Live demo should use a focused formula or healing suite, not the complete regression suite.

## Recommended visual
- CI pipeline diagram:
  `npm ci → browser install → typecheck → build → unit → Chromium/Firefox → security → upload reports`

## Supporting evidence
- [Playwright configuration](../../playwright.config.ts)
- [CLI wrapper](../../framework/cli/run-playwright.mjs)
- [GitHub workflow](../../.github/workflows/playwright-ci.yml)
- [Standalone execution notes](../PROJECT-STATUS.md)
- [Final quality gate](../21-Final-Quality-Gate-Report.md)

## Speaker notes
“The demo is intentionally small and deterministic. I will show discovery or a focused formula test, then explain the architecture and evidence. The repository is designed so AI and external services are optional.”

## Duration
- **55 seconds**

## Potential interviewer follow-up
- “Which command would you use for a fresh clone?”
- “How do you prevent unit tests from starting a server?”

---

# 60-Second Project Introduction

> “I built an independent QA engineering framework for a MESCIUS SpreadJS spreadsheet application. The project goes beyond testing buttons and text fields because spreadsheet cells are rendered in a canvas and values are recalculated through formulas. I implemented a Playwright and TypeScript framework with typed fixtures, a read-only SpreadJS adapter, real mouse and keyboard interaction, JSON-driven formula scenarios and a Requirement Traceability Matrix. I also implemented controlled self-healing with OFF, OBSERVE and CONTROLLED modes, plus deterministic audit diagnostics, visual checks, focused security tests and serial performance measurements. The project is evidence-based: Chromium and one-worker Firefox are verified, some security and performance suites pass locally, and hosted CI plus a few browser and coverage limitations remain explicitly open. The final assessment is Conditional Pass.”

---

# Five-Minute Live Demonstration Script

## Before the demonstration

Use one terminal and keep the browser visible. Close any unnecessary server processes and confirm the working directory:

```powershell
cd D:\Projects\spreadjs-ai-quality-engineering
npm run typecheck
npm test -- --list
```

`npm test -- --list` does not execute the full suite. It verifies that Playwright discovers the project inventory.

## 0:00–0:35 – Scope and evidence

Show [Handbook](./01-Complete-Project-Handbook.md) or README and state:

> “The latest discovery inventory is 164 entries across 15 files. This is discovery, not 164 tests that all passed.”

Open [Final Quality Gate Report](../21-Final-Quality-Gate-Report.md).

## 0:35–1:20 – Architecture

Open:

1. [test.fixture.ts](../../framework/fixtures/test.fixture.ts)
2. [SpreadJSLabPage.ts](../../framework/pages/SpreadJSLabPage.ts)
3. [SpreadJSAdapter.ts](../../framework/adapters/SpreadJSAdapter.ts)
4. [SpreadsheetComponent.ts](../../framework/components/SpreadsheetComponent.ts)

Explain the flow:

```text
Fixture → Page/Component/Adapter → JSON locators + SpreadJS API
```

## 1:20–3:10 – Focused formula demonstration

Run the single recalculation scenario:

```powershell
npx playwright test tests/functional/formula.spec.ts --project=chromium --grep "changing B2 from 2 to 3"
```

While running, explain:

- B2 is row 1, column 1.
- D2 is row 1, column 3.
- D5 is row 4, column 3.
- The test performs real keyboard input.
- The adapter reads the recalculated values.
- The expected values are calculated independently:
  - D2 = `3 × 50000 = 150000`
  - D5 = `150000 + 2500 + 3000 = 155500`

If the live server is unavailable, start it only if appropriate:

```powershell
npm run dev
```

## 3:10–4:10 – Healing and AI evidence

Show the healing unit suite or run a browser-free suite:

```powershell
npm run test:unit
```

Then explain:

- Unit tests are browser-free.
- Healing has 20 discovery entries.
- Default mode is OFF.
- OBSERVE reports only.
- CONTROLLED can use one approved fallback.
- `FailureAnalyzer` is prompt-only and no API key is required.

## 4:10–4:45 – Quality evidence

Show or mention:

- [Visual baseline folder](../../tests/visual/spreadsheet-visual.spec.ts-snapshots/)
- [Security evidence](../../evidence/quality-gate-security-final.log)
- [Performance evidence](../../evidence/quality-gate-performance.log)
- [Defect Register](../18-Defect-Register.md)

State:

- Security 5/5 pass.
- Performance 5/5 pass.
- Visual normal comparison 5 pass/1 probe skip.
- Firefox one-worker 50/50.
- Historical WebKit and 4-worker Firefox limitations remain open.
- Hosted CI is not claimed as executed.

## 4:45–5:00 – Closing

Return to [Final Quality Gate Report](../21-Final-Quality-Gate-Report.md) and summarize:

> “The implementation is strong for focused functional, browser and local quality checks. The release status is Conditional Pass because several enterprise-quality gaps remain intentionally visible.”

---

# Exact Terminal Commands

## Setup

```powershell
cd D:\Projects\spreadjs-ai-quality-engineering
npm ci
npx playwright install chromium firefox
npm run typecheck
npm run build
```

## Safe demonstration commands

```powershell
npm test -- --list
npm run test:unit
npm run test:smoke
npx playwright test tests/functional/formula.spec.ts --project=chromium --grep "changing B2 from 2 to 3"
npm run test:healing
npm run test:security
npm run test:visual
```

## Supporting suites

```powershell
npm run test:chromium
npm run test:firefox
npm run test:regression
npm run test:performance
npm run report
```

Do not run the complete `npm test` suite during a short live interview unless the interview specifically requires it and the environment is known to be stable.

## Healing modes

```powershell
$env:HEALING_MODE='OFF'; npm run test:healing
$env:HEALING_MODE='OBSERVE'; npm run test:healing
$env:HEALING_MODE='CONTROLLED'; npm run test:healing
Remove-Item Env:HEALING_MODE
```

## Optional prompt diagnosis

```powershell
npm run ai:diagnose -- evidence/healing-audits/<audit-file>.json
```

---

# Backup Demonstration Plan

If live browser execution fails:

1. **Do not hide or retry silently.**
2. State that live execution failed and classify it as environment evidence if the server or browser is unavailable.
3. Open [quality-gate-regression.log](../../evidence/quality-gate-regression.log).
4. Open [quality-gate-firefox-one-worker.log](../../evidence/quality-gate-firefox-one-worker.log).
5. Open [quality-gate-visual.log](../../evidence/quality-gate-visual.log).
6. Open [quality-gate-security-final.log](../../evidence/quality-gate-security-final.log).
7. Open [quality-gate-performance.log](../../evidence/quality-gate-performance.log).
8. Show source for a formula test and its independent expected values.
9. Show the read-only adapter and geometry component.
10. Show the five Windows Chromium baselines.
11. Explain that historical 4-worker and WebKit failures are preserved, not claimed as passes.

## Backup 60-second statement

> “The live browser is unavailable, so I am switching to preserved evidence. The project already separates browser runtime results from source and from unit verification. This is preferable to presenting an incomplete live run as a pass.”

---

# Professional Closing Statement

> “I designed this project to demonstrate that spreadsheet quality engineering requires more than a conventional selector strategy. The key engineering decisions are clear: real UI interaction for user behavior, read-only component API validation for state, independent expected-value calculation for formulas, bounded deterministic healing for locator risk, and explicit evidence for browser, security and performance limitations. The project is publication-ready and locally evidenced, while hosted CI and several remaining coverage areas are still pending. That approach gives stakeholders accurate quality information rather than a misleading green dashboard.”
