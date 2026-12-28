# Complete Project Knowledge Extraction and Interview Handbook

**Project:** SpreadJS AI-Assisted Quality Engineering Framework  
**Repository:** Hariprasathchinnadurai/spreadjs-ai-quality-engineering  
**Document status:** Evidence-based source-of-truth handbook  
**Scope:** Source code, specifications, documentation, Git history and preserved execution evidence  

## Table of Contents

1. [Project overview](#chapter-1--project-overview)  
2. [Complete project lifecycle](#chapter-2--complete-project-lifecycle)  
3. [Framework architecture](#chapter-3--framework-architecture)  
4. [Complete test case catalogue](#chapter-4--complete-test-case-catalogue)  
5. [Testing techniques](#chapter-5--testing-techniques)  
6. [Hybrid spreadsheet automation](#chapter-6--hybrid-spreadsheet-automation)  
7. [Controlled self-healing](#chapter-7--controlled-self-healing)  
8. [AI-assisted quality engineering](#chapter-8--ai-assisted-quality-engineering)  
9. [Defect case studies](#chapter-9--defect-case-studies)  
10. [Visual regression testing](#chapter-10--visual-regression-testing)  
11. [Security testing](#chapter-11--security-testing)  
12. [Performance testing](#chapter-12--performance-testing)  
13. [Standalone execution and CI/CD](#chapter-13--standalone-execution-and-cicd)  
14. [Final quality assessment](#chapter-14--final-quality-assessment)  
15. [Interview questions and answers](#chapter-15--interview-questions-and-answers)  

---

# Chapter 1 – Project overview

## 1.1 Purpose
The project is an independent QA engineering portfolio for enterprise spreadsheet applications. It demonstrates requirements analysis, risk assessment, Playwright automation, TypeScript framework design, component/API validation, controlled locator healing, AI-assisted diagnostics, visual and security checks, performance observations and CI/CD quality gates.

It was created to test more than ordinary HTML controls. Spreadsheet data lives in a virtualized canvas, formulas recalculate internally, and the visible grid is not fully represented by stable DOM elements. The work therefore proves both browser interaction and direct application-state validation.

The repository is not affiliated with MESCIUS and is based on an evaluation/development package. It does not claim MESCIUS certification.

## 1.2 Why SpreadJS
MESCIUS SpreadJS was selected because it is a real commercial spreadsheet component that provides:

- Canvas-rendered workbook cells.
- Worksheet, formula and active-cell APIs.
- A DOM host element that can be located stably.
- Excel-like formulas and recalculation.
- Commercial spreadsheet complexity without building a synthetic editor.

The application target is [src/main.ts](../../src/main.ts). It creates one `Sales Data` worksheet, sample data, multiplication formulas and a SUM formula.

## 1.3 Business use cases
Spreadsheet applications commonly support financial planning, inventory management, budget models, operational reporting, pricing calculators, engineering estimations and data review. Failures can produce incorrect totals, incorrect decisions, lost edits or misleading exports. The project uses a sales inventory scenario, where quantity and price feed a row total and a grand total.

## 1.4 Conventional web versus spreadsheet testing

| Conventional web application | Spreadsheet application |
|---|---|
| Stable DOM button/input/text nodes | Canvas may hide logical cells in pixels |
| DOM text is often the state source | Component API is the authoritative state source |
| Click/fill locators are usually sufficient | Mouse coordinate selection plus API validation are needed |
| CSS and text assertions cover UI | Formula integrity and recalculation must be independently calculated |
| Ordinary state is usually row/database based | In-memory workbook state, formulas and formatting coexist |
| Locator DOM changes are often visible | Internal SpreadJS canvas structure is implementation-dependent |

## 1.5 Objectives and scope

**Implemented:** smoke, workbook state, mouse/keyboard cell operations, formula/recalculation, toolbar/data integrity, reset/reload, JSON data-driven tests, Chromium/Firefox regression, self-healing demos, unit tests, visual regression, focused security checks and serial performance observations.

**Limitations:** no complete test of undo/redo, JSON import/export or 1000-row datasets; no mobile/tablet execution; no accessibility scan; no CSP audit or dependency-vulnerability gate; no penetration test or OWASP certification; no complete visual baseline on every operating system; no WebKit supported scope.

## 1.6 Technology stack

| Technology | Use | Reason |
|---|---|---|
| TypeScript 7 / strict mode | Framework and application type safety | Strong contracts and compile-time validation |
| Playwright | Browser automation and reporting | Cross-browser execution, fixtures, web-first assertions, traces |
| SpreadJS 19.2.6 | Spreadsheet test target | Real formula/grid behavior |
| Vite 8 | Dev server, build and preview | Fast local execution and production preview isolation |
| Node.js 22.12+ | Runner and tooling | Current Playwright/TypeScript/Vite compatibility |
| JSON | Locators and formula scenarios | Versioned, data-driven, runtime validated inputs |
| GitHub Actions | CI/CD | Unit and supported regression, build/typecheck and security gates |
| GitHub Copilot/Gemini/MCP | Development assistance | Optional human-guided analysis and browser/product exploration |

Vite preview is only used for the production bridge-security check. AI/MCP services are not required at runtime.

---

# Chapter 2 – Complete project lifecycle

```mermaid
flowchart LR
  P0[Environment & MCP] --> P1[Foundation]
  P1 --> P2[SpreadJS application & exploration]
  P2 --> P3[Requirements, risks & test design]
  P3 --> P4[Automation & defect regression]
  P4 --> P5[Controlled healing]
  P5 --> P6[Advanced visual/security/performance]
  P6 --> P7[CI/CD & quality gate]
  P7 --> P8[GitHub publish & handbook]
```

1. **Foundation:** repository, TypeScript, Vite and Playwright setup. Needed for repeatability. Deliverables: package/configuration and CI skeleton.
2. **Product exploration:** SpreadJS features and application behavior were examined. Deliverables: product/exploration documents and stable test IDs.
3. **Requirement analysis:** 70 requirement rows were categorized by workbook, cell, formula, data, UI, compatibility, performance, security, accessibility and visual risk.
4. **Risk assessment:** 11 risks RSK-01 to RSK-11 were scored. Formula and security risks received the highest business impact; formula risk RSK-04 was critical.
5. **Test planning/design:** 70 formal TC-001 to TC-070 scenarios were designed. The initial automation priority was 25 high-value cases.
6. **Traceability:** REQ, TC, risk and execution status were mapped in [docs/14-Requirement-Traceability-Matrix.md](./14-Requirement-Traceability-Matrix.md).
7. **Framework design:** POM, fixture, adapter/component, JSON locator and data-loader layers were selected.
8. **Automation implementation:** tests were built for smoke and browser-free units first, followed by component/API validation and UI interaction.
9. **Defect resolution:** confirmed defects were recorded, fixed only with approval, and covered by unchanged or new regression assertions.
10. **Advanced testing:** data-driven formulas, healing, visual, security and performance work were added.
11. **Quality gate:** strict typecheck/build, unit, smoke, supported browser, security and visual evidence were reconciled.
12. **Publishing:** Git history was published to GitHub; hosted CI remains pending verification.

---

# Chapter 3 – Framework architecture

## 3.1 Architecture diagram

```mermaid
flowchart TD
  CLI[npm scripts / CLI wrapper] --> PW[Playwright Test]
  PW --> Fixture[Typed Test Fixture]
  Fixture --> Page[SpreadJSLabPage]
  Fixture --> Adapter[SpreadJSAdapter]
  Fixture --> Component[SpreadsheetComponent]
  Page --> Locator[LocatorProvider]
  Locator --> JSON[spreadjs.locators.json]
  Locator --> Engine[HealingEngine]
  Engine --> Scorer[ConfidenceScorer]
  Engine --> Reporter[HealingReporter]
  Reporter --> Audit[evidence/healing-audits/*.json]
  Audit --> Analyzer[FailureAnalyzer]
  Analyzer --> Prompt[Sanitized prompt]
  Component --> Mouse[Mouse/Keyboard]
  Adapter --> GC[Documented SpreadJS API]
  GC --> Workbook[SpreadJS Workbook]
```

## 3.2 Execution flow

```mermaid
sequenceDiagram
  participant Test
  participant Fixture
  participant Page
  participant Browser
  participant Adapter
  Test->>Fixture: request spreadLabPage/spreadsheet/spreadAdapter
  Fixture->>Browser: navigate to /
  Fixture->>Page: wait for Ready
  Test->>Page: click Load/Reset
  Page->>Browser: resolve/click semantic locator
  Test->>Adapter: read value/formula/text/format
  Adapter->>Browser: findControl(host) and read SpreadJS state
```

## 3.3 Important files

| File | Purpose and responsibilities | Dependencies / decisions |
|---|---|---|
| [src/main.ts](../../src/main.ts) | Initializes one workbook, writes sample data, formulas and reset/load handlers; exposes dev-only `window.GC`. | `spread` guard prevents duplicate initialization. Reset uses `Sheet.clear` with data storage. |
| [playwright.config.ts](../../playwright.config.ts) | Test directory, projects, server lifecycle, retries/workers/reporters/failure evidence. | Unit isolated; Chromium/Firefox; visual/security/healing/performance projects. |
| [framework/fixtures/test.fixture.ts](../../framework/fixtures/test.fixture.ts) | Creates page object, adapter and spreadsheet component for each test. | Typed fixtures remove repeated setup. |
| [framework/pages/SpreadJSLabPage.ts](../../framework/pages/SpreadJSLabPage.ts) | Application shell POM, navigation, readiness, toolbar actions and healing integration. | Healing applies only to Load/Reset, not cells/canvas. |
| [framework/locators/LocatorProvider.ts](../../framework/locators/LocatorProvider.ts) | Runtime validates JSON and creates test-ID or role locators; async healing resolution. | JSON is the source of truth. |
| [framework/locators/spreadjs.locators.json](../../framework/locators/spreadjs.locators.json) | Primary locators and approved fallbacks/identity. | Maintainers review fallback changes. |
| [framework/adapters/SpreadJSAdapter.ts](../../framework/adapters/SpreadJSAdapter.ts) | Read-only state, formula, text, formatting and geometry API. | No test mutates workbook through this adapter. |
| [framework/components/SpreadsheetComponent.ts](../../framework/components/SpreadsheetComponent.ts) | Real mouse/keyboard cell interactions and geometry mapping. | UI actions are separated from API assertions. |
| [framework/utils/TestDataLoader.ts](../../framework/utils/TestDataLoader.ts) | Loads and validates formula JSON. | Independent expected values, finite numbers and unique IDs. |
| [framework/healing/HealingEngine.ts](../../framework/healing/HealingEngine.ts) | Resolves primary/fallback locators and applies mandatory gates. | No assertion healing. |
| [framework/healing/HealingConfig.ts](../../framework/healing/HealingConfig.ts) | OFF/OBSERVE/CONTROLLED parsing and thresholds. | Invalid mode throws. |
| [framework/healing/ConfidenceScorer.ts](../../framework/healing/ConfidenceScorer.ts) | Deterministic 100-point fallback score. | Heuristic, not calibrated probability. |
| [framework/healing/HealingReporter.ts](../../framework/healing/HealingReporter.ts) | Writes local audit JSON and distinguishes recovery/action success. | No external sink. |
| [framework/healing/HealingTypes.ts](../../framework/healing/HealingTypes.ts) | Strong contracts for locators, evidence and resolution results. | Compile-time type safety. |
| [framework/ai/FailureAnalyzer.ts](../../framework/ai/FailureAnalyzer.ts) | Sanitizes audits, classifies failures and creates prompts. | No external model call or inferred root cause. |
| [framework/ai/analyze-failure.ts](../../framework/ai/analyze-failure.ts) | CLI entry for prompt generation. | Human-pasted optional AI workflow. |
| [framework/cli/run-playwright.mjs](../../framework/cli/run-playwright.mjs) | Scope-specific Playwright orchestration. | Handles unit isolation, preview and workers. |

## 3.4 TypeScript concepts
- **Strict mode:** rejects implicit `any` and unsafe assumptions.
- **Interfaces:** define runtime-independent contracts such as `CellSnapshot`, `CellGeometry` and `CellFormat`.
- **Type aliases/unions:** model locator definitions and healing modes.
- **Type guards:** validate JSON before using it.
- **Generics:** `LocatorResolutionResult<TLocator,TKey>` reuses contracts.
- **Readonly:** immutable configuration and evidence values.
- **Async/await:** browser and workbook reads are asynchronous.
- **`as const`:** preserves literal coordinates and avoids widening.
- **Optional chaining:** handles missing DOM identities safely.
- **Index signatures/`keyof`:** derives typed locator keys from JSON.

Alternative approaches were direct locators in tests, API-only mutations or a generic reflection framework. Direct locators duplicate selectors and hide ownership. API-only mutations would avoid the real canvas problem but would not validate UI interactions. The selected hybrid approach retains independent UI actions and state validation.

---

# Chapter 4 – Complete test case catalogue

## 4.1 Count reconciliation
- **Designed manual/formal test cases:** 70 (TC-001 through TC-070).
- **Automated browser scenarios:** 50 unique scenarios in the Chromium/Firefox project set.
- **Browser discovery entries:** 100 (50 Chromium + 50 Firefox).
- **Unit discovery entries:** 28.
- **Healing discovery entries:** 20.
- **Visual discovery entries:** 6.
- **Security discovery entries:** 5.
- **Performance discovery entries:** 5.
- **Latest `npm test -- --list`:** 164 entries across 15 files.
- **Unique implementation tests:** 114; browser 50 are reused across two browser projects, creating 100 browser discovery entries.

No complete regression suite was executed for this handbook. Discovery was executed only.

## 4.2 Formal test catalogued status

| Category | IDs | Automated evidence / status |
|---|---|---|
| Workbook/worksheet | TC-001–005 | TC-001,002,005 pass; TC-003 label pass/style partial; TC-004 not run |
| Cell operations | TC-006–020 | TC-007,009,010,011,012,017,020 pass; TC-006 partial; TC-008/013–016/018/019 not run |
| Formulas | TC-021–030 | TC-021–025,027 pass or partial; TC-026–030 mostly not run; TC-028–030 no implementation |
| Data integrity | TC-031–040 | TC-031–036 pass; TC-037 not run; TC-038–040 proposed |
| UI | TC-041–050 | TC-041–046 pass; TC-043 is assertion within TC-042; TC-047–050 not run |
| Compatibility | TC-051–055 | Chromium/Firefox pass; WebKit historical fail; mobile/tablet not run |
| Performance | TC-056–060 | TC-056/057 observed; bulk/large/rapid scenarios not run or proposed |
| Security | TC-061–065 | TC-061/062 pass; TC-064 partial bridge check; TC-063/065 not run |
| Accessibility | TC-066–067 | Not run |
| Visual | TC-068–070 | Normal implementation verified 5 pass/1 skip in latest evidence; baseline provenance is mixed and noted below |

## 4.3 Actual automated browser specifications

| Spec | Actual test names / coverage | Requirement and status |
|---|---|---|
| [tests/smoke/workbook.spec.ts](../../tests/smoke/workbook.spec.ts) | TC-041 heading; TC-046 container; TC-044 Load test ID; TC-045 Reset test ID; TC-042 ready/status class; REQ-DATA UI status | 6 pass Chromium |
| [tests/functional/workbook-state.spec.ts](../../tests/functional/workbook-state.spec.ts) | TC-001/005 one sheet; TC-002 Sales Data; TC-003 header labels; TC-007 initial quantity; TC-008 initial price; TC-021 D2; TC-024 D5 | 7 pass Chromium in historical evidence |
| [tests/functional/workbook-initialization.spec.ts](../../tests/functional/workbook-initialization.spec.ts) | BUG-002 exactly one workbook canvas plus sheet count 1 | 1 pass; internal SpreadJS canvas limitation |
| [tests/functional/cell-operations.spec.ts](../../tests/functional/cell-operations.spec.ts) | TC-020 active B2; TC-006 A2 text; TC-007 B2=3; TC-008 C2=40000; TC-010 B2=0; clear A2 to null | 6 pass Chromium/Firefox, mouse keyboard; WebKit historical fail |
| [tests/functional/formula.spec.ts](../../tests/functional/formula.spec.ts) | Initial D2/D3/D4; TC-024 D5; B2 edit; C2 edit; zero; combined edit; enter formula in E2; formula-preservation | 8 pass current Chromium; 8 pass Firefox one worker |
| [tests/functional/toolbar.spec.ts](../../tests/functional/toolbar.spec.ts) | Load restore; formulas; reset BUG-004; headers; formatting; BUG-001 reset/load; repeated load/reset/cycle; BUG-003 observation; refresh | 11 pass Chromium |
| [tests/functional/data-driven-formula.spec.ts](../../tests/functional/data-driven-formula.spec.ts) | DDF-001–DDF-011 generated from JSON | 11 pass Chromium historical |

## 4.4 Parameterized scenarios

| Scenario | Inputs | Row/grand result | Mapped TC |
|---|---:|---:|---|
| DDF-001 | 4 x 25000 | 100000 / 105500 | TC-009/21/24/25 |
| DDF-002 | 7 x 1200 | 8400 / 13900 | TC-009/25 |
| DDF-003 | 0 x 12345 | 0 / 5500 | TC-010 |
| DDF-004 | 2 x 0 | 0 / 5500 | none |
| DDF-005 | 2.5 x 1000 | 2500 / 8000 | TC-012 |
| DDF-006 | 3 x 19.99 | 59.97 / 5559.97 | none |
| DDF-007 | 1.5 x 2.5 | 3.75 / 5503.75 | TC-012 |
| DDF-008 | 5x100, then 3x200 | 600 / 6100 | TC-025 |
| DDF-009 | 2 x 999999999 | 1999999998 / 2000005498 | TC-017 |
| DDF-010 | 123456 x 654321 | 80779853376 / 80779858876 | none |
| DDF-011 | -2 x 50000 | -100000 / -94500 | TC-011/027 |

## 4.5 Unit, healing, visual, security and performance tests

- **Unit – data loader (9):** valid scenario/defaults, committed file/unique IDs, duplicate IDs, missing field, wrong types, non-finite numbers, empty ID/description, malformed preceding changes, invalid root/empty list.
- **Unit – confidence scorer (12):** perfect 100; threshold; below threshold; missing evidence; wrong identity; ambiguity; hidden; disabled; unapproved; invalid configuration; invalid threshold; deterministic repetition.
- **Unit – failure analyzer (7):** locator/assertion/timeout/unknown classification, redaction, sanitized prompt, malformed audit.
- **Healing – locator resolution (11):** primary exists; OFF preserve failure; OBSERVE no recovery; CONTROLLED fallback; multiple/no fallback; wrong identity; hidden; disabled; hidden primary; ambiguous primary.
- **Healing demos (9):** primary executes; OFF; OBSERVE; CONTROLLED; wrong identity; multiple candidates; audit evidence; business assertion remains; invalid mode.
- **Visual (6):** initial workbook; header/sample formatting; numeric edit; reset; reload; opt-in DOM mismatch probe.
- **Security (5):** HTML literal; script literal/no execution; formulas unaffected; no external request; `window.GC` absent in preview.
- **Performance (5):** initialization/readiness; edit/recalculation; load; reset; repeated reset/reload.

Latest verified suite statuses are in Chapter 14. Browser-specific and historical statuses must not be combined.

---

# Chapter 5 – Testing techniques

| Technique | Actual example | Selection reason | Defects detected |
|---|---|---|---|
| Equivalence partitioning | Positive, zero, negative and decimal quantity in DDF scenarios and TC-010/011/012 | Quantity behavior differs around zero and sign | Wrong signs, zero handling, decimal precision |
| Boundary value analysis | 0 quantity, -2 quantity, 2.5 decimal, 999999999 price | Test boundary and extreme arithmetic behavior | Overflow/rounding/blank semantics |
| State transition | initial → edit → load → reset → reload/refresh | Toolbar operations change persistent in-memory state | BUG-001, BUG-004, stale state |
| Decision table | Not implemented as a formal table artifact | — | Do not claim it |
| Positive/negative | Normal formulas plus script/HTML payloads and negative quantities | Validate intended and defensive behavior | Formula/data corruption or script-like text execution |
| Exploratory | Product exploration and WebKit interaction probes | Find behavior not covered by formal cases | Duplicate workbook, WebKit mouse incompatibility |
| Risk-based | RSK-04 formula and RSK-09 security priority | Protect high business impact | Wrong totals/XSS/formula issues |
| Regression | BUG-001/002/004 and healing assertions | Re-test fixed defects and preserve behavior | Regression of reset/load/init |
| Data-driven | DDF-001–011 in formula JSON | Many inputs can share one implementation | Recalculation, precision and formula integrity |

---

# Chapter 6 – Hybrid spreadsheet automation

Canvas rendering means a worksheet is not a normal grid of HTML table cells. Canvas pixels represent many logical cells and ordinary DOM queries cannot reliably identify a cell by row/column. The framework resolves geometry and uses mouse/keyboard input.

**SpreadsheetComponent:** [framework/components/SpreadsheetComponent.ts](../../framework/components/SpreadsheetComponent.ts)  
- `selectCell(row,column)` obtains `getCellGeometry`, verifies visibility, computes host-relative centre plus host bounding box and clicks it.
- `editCell` selects, types, and presses Enter.
- `clearCell` selects and presses Delete.

**SpreadJSAdapter:** [framework/adapters/SpreadJSAdapter.ts](../../framework/adapters/SpreadJSAdapter.ts)  
- Uses `GC.Spread.Sheets.findControl(host)`.
- `getValue`, `getFormula`, `getText`, `getStyle`, `getCellRect`, active sheet/cell and viewport information are read only.
- Rows and columns are zero-based: B2 = `(1,1)`, D5 = `(4,3)`.
- SpreadJS formulas are exposed without `=`; `B2*C2` is returned, not `=B2*C2`.

Example formula trace:

```text
formula.spec.ts
  -> SpreadsheetComponent.editCell(1,1,"3")
  -> click centre of B2; keyboard type 3; press Enter
  -> SpreadJS recalculates D2 and D5
  -> SpreadJSAdapter.getCellValue(1,3) / getCellValue(4,3)
  -> expect.poll -> 150000 / 155500
```

The test independently calculates `3 × 50000 = 150000` and `150000 + 2500 + 3000 = 155500`; it does not obtain expected values from the application formula engine. UI actions and API assertions remain separate.

---

# Chapter 7 – Controlled self-healing

## 7.1 Implementation

| Component | Responsibility |
|---|---|
| [spreadjs.locators.json](../../framework/locators/spreadjs.locators.json) | Primary locators, approved fallbacks and expected identity |
| [LocatorProvider.ts](../../framework/locators/LocatorProvider.ts) | Validate JSON and async resolve |
| [HealingEngine.ts](../../framework/healing/HealingEngine.ts) | Evaluate candidates and mandatory gates |
| [HealingTypes.ts](../../framework/healing/HealingTypes.ts) | Type contracts |
| [ConfidenceScorer.ts](../../framework/healing/ConfidenceScorer.ts) | Deterministic score |
| [HealingReporter.ts](../../framework/healing/HealingReporter.ts) | Local audit JSON |

## 7.2 Flowchart

```mermaid
flowchart TD
  A[Resolve primary] --> B{Unique/visible/enabled?}
  B -->|Yes| P[Return primary]
  B -->|No| C{Healing mode?}
  C -->|OFF| F[Preserve failure]
  C -->|OBSERVE| O[Evaluate approved candidates/report/no click]
  C -->|CONTROLLED| G[Evaluate approved candidates]
  G --> H{Unique identity visible enabled score>=90?}
  H -->|Yes| I[Click exactly one fallback]
  H -->|No| F
```

The weights are: approved fallback 20, accessible name 25, role 20, tag 15, uniqueness 10, visible/enabled 10. Default threshold is 90. Mandatory gates include approved JSON entry, exactly one match, identity evidence, visibility and enabled state.

Ambiguous, hidden, disabled, wrong-tag/role/name/test-ID and unapproved candidates are rejected. The original locator failure remains visible. Assertion failures and formula/data mismatches are never converted into recovery candidates.

Healing is default OFF and currently integrated only for Load/Reset POM actions. [SpreadJSLabPage.ts](../../framework/pages/SpreadJSLabPage.ts) writes audit evidence through `HealingReporter`.

```json
{
  "type": "role",
  "role": "button",
  "name": "Load Sample Data"
}
```

Deterministic self-healing was selected because the fallback set is reviewable and bounded. It does not permit unrestricted AI selector generation or runtime repository modification.

## 7.3 Complete scenario
In `CONTROLLED`, remove the primary `data-testid`. The JSON role fallback identifies the unique Load button. Identity reads `<BUTTON>`, role `button`, accessible name `Load Sample Data`. It scores 100, passes safety and executes one click. The status assertion still requires `Sample Data Loaded`; a location-only success cannot conceal a business failure.

---

# Chapter 8 – AI-assisted quality engineering

**Implemented:**
- GitHub Copilot used for code/documentation generation and review.
- Gemini via GitHub Copilot/SDK recorded in project documentation.
- Playwright MCP used for product and browser verification.
- `FailureAnalyzer` creates deterministic diagnostic categories and sanitized prompts.
- Human review of all AI output.
- Audit redaction for bearer/JWT, API keys, tokens, passwords and secrets.
- Optional local `npm run ai:diagnose -- <audit.json>` prompt workflow.

**Not implemented:**
- Autonomous AI inference of defects.
- External model calls during test execution.
- AI-generated locators that execute directly.
- AI code/repository changes.
- AI-calibrated confidence.

The project distinguishes AI-assisted development from AI-dependent execution: AI can assist people during development, but test execution works offline and requires no API key.

---

# Chapter 9 – Defect case studies

## BUG-001 – Grand Total label lost after reset/load
- **Reproduction:** reset, then load sample.
- **Expected:** complete sample including A5 `Grand Total` and D5 SUM formula.
- **Actual:** A5 was null; D5 formula could survive due to BUG-004.
- **Severity:** Medium.
- **Root cause:** load listener did not explicitly write A5/D5.
- **Fix:** shared `writeSampleData` used at initialization and load.
- **Regression:** TC-035/reset-load and repeated cycles.
- **Status:** fixed and retested.

## BUG-002 – Duplicate workbook initialization
- **Reproduction:** normal page load.
- **Expected:** exactly one workbook/canvas.
- **Actual:** two stacked workbooks could be created by DOMContentLoaded and 50 ms fallback.
- **Severity:** Medium reassessed.
- **Root cause:** no re-entrancy guard.
- **Fix:** `if (spread) return`.
- **Regression:** one worksheet viewport canvas plus adapter sheet count.
- **Status:** fixed and retested 5/5 repeat and full historical runs.

## BUG-003 – Reset outside range
- **Reproduction:** enter E2/A7 and reset.
- **Expected:** product decision required.
- **Actual:** data outside A2:D5 remained.
- **Severity:** Low; observation.
- **Root cause:** reset is deliberately hardcoded to documented A2:D5 range.
- **Status:** not a confirmed requirement violation; behavior test retained.

## BUG-004 – Reset leaves formulas
- **Reproduction:** reset after sample data.
- **Expected:** D2:D5 values/formulas clear.
- **Actual:** formulas remain and calculate to 0.
- **Severity:** Low, confirmed deviation.
- **Root cause:** `setValue(...,null)` did not remove formula storage.
- **Fix:** `Worksheet.clear(..., SheetArea.viewport, StorageType.data)`.
- **Regression:** TC-032; unchanged assertions pass.
- **Status:** fixed and retested.

## WEBKIT-001 – Mouse interaction incompatibility
- **Evidence:** 23/50 passed, 27/50 failed on Windows Playwright WebKit. Failures were mouse/keyboard-driven; touch input could select cells.
- **Classification:** historical unresolved browser compatibility finding for SpreadJS 19.2.6/Windows WebKit.
- **Root cause:** unconfirmed; real Safari/macOS behavior was not tested.
- **Status:** out of current scope, preserved in RTM and defect register.

## Firefox parallel instability
- **Evidence:** first 4-worker combined run produced setup/teardown failures, but one-worker Firefox passed 50/50 and a formula spec passed 8/8.
- **Classification:** suspected resource/browser-lifecycle instability, not a confirmed sole root cause.
- **Status:** preserved as a quality-gate blocker; wrapper enforces one worker.

---

# Chapter 10 – Visual regression testing

The visual project uses Chromium, `1280 × 720`, scale factor 1, light color scheme and reduced motion. It waits for `document.fonts.ready` and disables animations. Normal cases cover initial, sample formatting, numeric edit, reset and reload.

Baselines live as Playwright snapshot PNG files beside [tests/visual/spreadsheet-visual.spec.ts](../../tests/visual/spreadsheet-visual.spec.ts). Snapshot updates require `npm run test:visual:update`; normal execution compares only.

The opt-in probe changes the H1 text to `VISUAL DIFFERENCE PROBE`, compares against the initial baseline and intentionally differs by 9354 pixels (0.03 ratio). It exits as a probe failure and is skipped by default.

**Evidence inconsistency:** older project status says baselines were unavailable and visual comparison blocked; later quality-gate evidence says five Windows Chromium baselines existed and normal comparison passed 5/1 skipped. The later evidence is used for latest status, while the older blocked statement is retained as historical verification gap.

Linux/GitHub-hosted baselines are not claimed to match Windows; CI does not update or compare visual baselines.

---

# Chapter 11 – Security testing

| Test | Risk | Input | Assertion | Impact |
|---|---|---|---|---|
| HTML literal | XSS-like rendering | `<img src=x onerror=...>` | Stored text; no matching image | Prevent script-like text becoming markup |
| Script literal | Script execution | `<script>...` | Stored text; no execution flag | Prevent embedded script execution |
| Formula integrity | Data corruption | `<b>literal</b>` and B2=3 | D2/D5 values and formulas intact | Protect totals from payload interference |
| Network isolation | Unexpected exfiltration | Load/reset operations | no external host requests | Detect uncontrolled network behavior |
| Production bridge | Dev API exposure | Vite preview 4173; `typeof window.GC` | `"undefined"` | Prevent dev-only bridge in preview |

Production bridge isolation uses `if (import.meta.env.DEV) window.GC = GC`, then preview verification. The security suite is not penetration testing, does not prove OWASP compliance, lacks CSP/dependency audits and is Chromium/local-only.

---

# Chapter 12 – Performance testing

Performance tests run serially in the `performance` Playwright project. Each test records wall-clock samples and calculates min, median, mean and max.

| Operation | Latest samples from isolated evidence | Mean/median |
|---|---:|---:|
| Initialization/readiness | 1213, 795, 1320 ms | 1109.33 / 1213 ms |
| Numeric edit/recalculation | 619, 263, 275, 299, 359 ms | 363 / 299 ms |
| Load sample | 441, 375, 283 ms | 366.33 / 375 ms |
| Reset | 110, 122, 116 ms | 116 / 116 ms |
| Reset/reload | 413, 413, 371, 365, 393 ms | 391 / 393 ms |

One earlier report recorded different initialization/readiness 1555/991/884 and edit 443/257/255/251/290. It is historical evidence, not a newer result. The handbook therefore uses the final gate’s “latest isolated” numbers.

No official SLA was asserted. Results depend on Windows host load, browser startup/warm-up, dev server, tracing and serial timing. A future SLA should use a repeated, environment-normalized benchmark.

---

# Chapter 13 – Standalone execution and CI/CD

## 13.1 Exact Windows commands

```powershell
npm ci
npm run typecheck
npm run build
npm run test:unit
npm run test:smoke
npm run test:chromium
npm run test:firefox
npm run test:regression
npm run test:healing
npm run test:visual
npm run test:visual:update
npm run test:security
npm run test:performance
npm run report
npm test -- --list
npm run ai:diagnose -- evidence/healing-audits/<audit-file>.json
```

Browser projects use Vite at `http://localhost:5173/`; unit tests disable server startup. Security sets preview mode and uses `127.0.0.1:4173`. CI is [`.github/workflows/playwright-ci.yml`](../../.github/workflows/playwright-ci.yml): Ubuntu, Node 22, Chromium/Firefox install, typecheck, build, unit, one-worker Chromium/Firefox regression and security.

Healing commands:

```powershell
$env:HEALING_MODE='OFF'; npm run test:healing
$env:HEALING_MODE='OBSERVE'; npm run test:healing
$env:HEALING_MODE='CONTROLLED'; npm run test:healing
Remove-Item Env:HEALING_MODE
```

AI, MCP and API keys are not required. Hosted GitHub Actions execution remains pending.

---

# Chapter 14 – Final quality assessment

| Metric | Accurate result |
|---|---|
| Requirements/RTM rows | 70 |
| Formal designed test cases | 70 |
| Unique implementation tests | 114 |
| Latest discovery entries | 164 in 15 files |
| Unit discovery | 28 pass latest |
| Browser unique scenarios | 50; 100 Chromium/Firefox discovery entries |
| Healing | 20 pass |
| Visual | 5 pass, 1 opt-in probe skipped in normal run |
| Security | 5 pass |
| Performance | 5 pass |
| Defects | 3 fixed/retested + 1 observation + 1 unresolved browser finding |

The final quality gate is **Conditional Pass**: strict typecheck/build pass, unit/healing/smoke/security/performance pass, Chromium passes, independent Firefox passes 50/50 one worker, visual normal pass and hosted CI pending. The 4-worker Firefox run was not fully green because of setup/teardown instability. No direct assertion-failure evidence came from that run.

Requirement status after historical reconciliation: 30 PASS, 1 FAIL (historical WebKit), 3 PARTIAL, 32 NOT RUN, 4 PROPOSED. Because statuses include historical browser scope and not every requirement has a dedicated passed test, requirement coverage must not be described as 30/70 fully automated product coverage. The browser-independent unit suite does not affect RTM requirement coverage directly.

## 14.1 Known inconsistencies

1. `RTM section 3` says 47 requirements across 9 categories, but the reconciled matrix contains 70 rows across 10 categories.
2. [PROJECT-STATUS.md](./PROJECT-STATUS.md) records discovery at 144 in 13 files at one phase, while the latest run recorded 164 in 15 files.
3. Historical status said visual baselines were blocked; later final evidence says 5 Chromium baselines passed normal comparison. Preserve both as different evidence phases.
4. Chromium totals changed as tests/scaffolds were added or retired. Never combine 41/61 historical runs with the latest 164 inventory.
5. The final quality gate says 28 unit tests; historical unit discovery at 9 before advanced unit suites is a partial phase result.
6. `PERF-OBS-01` uses bundle size and load observations, not an asserted SLA.
7. Production/runtime bridge verification was originally pending and is now PASS in the security preview suite.

---

# Chapter 15 – Interview questions and answers

## Project and QA strategy

**1. Why was this project created?** To demonstrate enterprise-quality automation for a complex canvas-based spreadsheet and to show requirements, risks, automation, security, performance and CI/CD decisions in one portfolio.

**2. Why SpreadJS?** It provides real worksheets, formulas and component APIs, exposing realistic rendering and recalculation risk rather than a synthetic web grid.

**3. What business risks did you assess?** Wrong formulas/totals, data-loss/reset behavior, duplicate initialization, browser incompatibility and unsafe input handling.

**4. What was RSK-04?** Formula calculation/recalculation risk, rated critical with impact 5 and likelihood 4.

**5. How was risk converted into testing?** High-value formula and data-integrity tests used component API assertions and independent expected-value calculations.

**6. How many requirements were designed?** 70 RTM rows.

**7. How many formal test cases?** 70 TC cases; 25 were initially prioritized for automation.

**8. What is in scope?** Functional grid behavior, formulas, toolbar state, healing, advanced/local checks and supported browser execution.

**9. What is out of scope?** Penetration testing, full accessibility, comprehensive CSP/dependency audit and mobile/tablet support.

**10. How did you prioritize tests?** By business impact, formula/data integrity, browser compatibility and defect regression; smoke/UI came before high-volume advanced suites.

**11. What is the test pyramid in this project?** Browser-independent units, component/API tests and browser E2E tests rather than only end-to-end clicks.

**12. What is unique about spreadsheet testing?** Logical state and formulas are not fully visible in DOM/canvas, so API state and real interactions must be separated.

**13. What was the RTM reconciliation issue?** One document incorrectly reported 47 requirements; the reconciled matrix contains 70 rows.

**14. How do you report partial coverage?** Status is PARTIAL or NOT RUN rather than promoted to PASS.

**15. What release decision was made?** Conditional pass for supported Chromium/Firefox with known Firefox high-concurrency, WebKit and hosted-CI caveats.

## TypeScript and architecture

**16. What TypeScript mode is used?** Strict mode in `tsconfig.json`.

**17. Why are interfaces used?** They define state such as cell values, geometry and formatted properties.

**18. What is a type guard?** A runtime validation function that proves an unknown value matches a specific shape before use.

**19. How does LocatorProvider validate JSON?** It imports JSON, checks roles/types/non-empty values and throws clear errors for invalid entries.

**20. Why is `keyof typeof locatorConfig` useful?** It creates a compile-time union of valid locator keys.

**21. What is `as const` used for?** It preserves literals and readonly coordinate objects.

**22. Why did you use Playwright fixtures?** They centralize navigation, readiness and typed component setup.

**23. What is dependency injection in this framework?** Fixture constructors supply POM, adapter and component objects to tests.

**24. How does POM improve maintenance?** UI actions and locators are centralized instead of repeated in tests.

**25. Why is an adapter read-only?** Assertions should observe state, while test interactions should occur through real UI actions.

**26. What SOLID principle is demonstrated?** Single responsibility: POM acts, component interacts, adapter reads and healing resolves locators.

**27. What DRY mechanism exists?** Shared fixtures, locators, sample-write function and JSON scenario generation.

**28. Why do no test locators duplicate in framework TypeScript?** The JSON repository is the single source of truth.

**29. What alternatives were rejected?** Direct locators in every test and unrestricted reflection/AI replacement.

**30. What is `TestDataLoader` responsibility?** Runtime validation and typed loading of independent formula expectations.

## Playwright and spreadsheet automation

**31. How do you locate spreadsheet cells?** Logical row/column plus `getCellRect`, not XPath or a visible-text DOM selector.

**32. Why are canvas coordinates needed?** SpreadJS renders cells in canvas viewport pixels.

**33. What indexing convention is used?** Zero-based: A1 `(0,0)`, D5 `(4,3)`.

**34. How are mouse positions calculated?** Host bounding box plus cell rectangle centre.

**35. How are values entered?** Real mouse selection, keyboard type and Enter.

**36. How are cells cleared?** Real selection and Delete key.

**37. What is independent expected-value calculation?** Test code calculates values such as 3×50000 itself, rather than reading an application formula result.

**38. Why use `expect.poll`?** It waits for asynchronous recalculation without arbitrary sleeps.

**39. How are formulas read?** `SpreadJSAdapter.getCellFormula` calls `Worksheet.getFormula`.

**40. How are formulas reported?** Without leading `=`: `B2*C2` and `SUM(D2:D4)`.

**41. Why is UI separated from API validation?** UI edits prove interaction; API reads prove state without mutating it through the test.

**42. What is the BUG-002 limitation?** The duplicate workbook check uses a SpreadJS-internal canvas element.

**43. Why not hardcode screen coordinates?** Layout/scoping changes and scrolling invalidate fixed coordinates.

**44. What happens outside the viewport?** The component throws a clear error; automatic scroll is not implemented.

**45. Did WebKit pass?** Historically 23/50 passed; 27 mouse/keyboard scenarios failed and WebKit is out of scope.

## Testing techniques

**46. How is equivalence partitioning used?** Quantity inputs cover positive, zero, negative and decimal values.

**47. How is boundary analysis used?** Zero, negative, decimal and very large prices are data scenarios.

**48. Is state-transition testing implemented?** Yes through initial→edit→reset→load→refresh sequences.

**49. Is decision-table testing implemented?** No; do not claim it.

**50. What is positive/negative testing?** Normal valid formula edits and defensive script-like payload or negative quantity cases.

**51. How was exploratory testing used?** Product exploration exposed the duplicate initialization and WebKit behavior.

**52. What is regression testing in this project?** Fixed BUG-001/002/004 scenarios are rerun with stable assertions.

**53. How is data-driven testing implemented?** JSON scenarios generate independent Playwright tests.

**54. Why can a scenario be parameterized but not require a new TC?** It can exercise additional boundaries of an existing requirement.

**55. What business impact did formula failures have?** Incorrect inventory value and grand totals could cause wrong reporting or decisions.

## Self-healing

**56. What are the three modes?** OFF, OBSERVE and CONTROLLED.

**57. What is OFF behavior?** Standard primary locator behavior only.

**58. What does OBSERVE do?** Evaluates approved fallbacks and audits but never clicks.

**59. What does CONTROLLED do?** Clicks exactly one approved fallback only after all gates pass.

**60. What are the confidence weights?** 20 approved, 25 name, 20 role, 15 tag, 10 unique and 10 visible/enabled.

**61. What is the threshold?** 90 by default.

**62. Can a 100-point wrong element pass?** No, identity and safety gates reject it independently.

**63. How are ambiguous candidates handled?** Rejected.

**64. How are hidden/disabled controls handled?** Rejected.

**65. Why is self-healing deterministic?** JSON allowlist and same evidence/configuration always produce the same result.

**66. Can healing change assertions?** No.

**67. Where are healing actions integrated?** Load and Reset POM methods only.

**68. What audit evidence is recorded?** Mode, failure, fallback, confidence, safety, decision and action outcome.

**69. What is an artifact limitation?** Audit evidence is local JSON, not a centralized sink.

**70. Why not unrestricted AI locator healing?** It could conceal regressions or execute unreviewed selectors.

**71. What is the AI diagnostic category logic?** It uses locator reason and sanitized error text to classify locator/assertion/timeout/unknown.

**72. Does the analyzer establish root cause?** No; it returns hypotheses and human-review steps.

**73. How are secrets handled?** Common credential/token patterns are redacted before prompt creation.

**74. What is AI-dependent execution?** A test suite that cannot execute without a model/API.

**75. What is AI-assisted execution in this project?** Optional offline prompt generation; tests do not require AI.

## Visual, security and performance

**76. How are visual baselines created?** `npm run test:visual:update` with matching Chromium/Windows conditions.

**77. What stability settings are used?** Fixed viewport, light scheme, reduced motion, disabled animations and font readiness.

**78. How is mismatch evidence demonstrated?** Opt-in heading text probe against initial baseline.

**79. What does the security suite prove?** Only limited local Chromium defensive behavior.

**80. Is it penetration testing?** No.

**81. How is `window.GC` isolated?** It is assigned only in Vite development mode and preview verifies it is undefined.

**82. How are performance values measured?** Wall-clock `Date.now()` around serial operations and summary statistics.

**83. Why are there no official SLAs?** The repository has no product-approved thresholds.

**84. What is the performance methodology limitation?** Local Windows/browser load, warm-up and host activity affect timing.

## CI/CD and defects

**85. What does the CI workflow include?** Node 22, npm ci, Playwright browsers, typecheck, build, units, regression and security.

**86. Does CI run visual/performance?** No; visual is Windows-specific and performance is local/serial.

**87. What is hosted-CI status?** Workflow configured, execution pending.

**88. How are unit tests isolated?** `unit` project, no browser fixture/server and `PLAYWRIGHT_NO_SERVER=1`.

**89. How are Firefox workers controlled?** `test:firefox` and `test:regression` use one worker.

**90. Why can 4-worker Firefox fail?** Evidence shows setup/teardown instability but not a confirmed sole root cause.

**91. What is the defect status of BUG-001?** Fixed and retested.

**92. What is BUG-002?** Duplicate workbook initialization caused by two initialization paths.

**93. What is BUG-003?** Undefined reset scope outside A2:D5; recorded as observation.

**94. What is BUG-004?** Reset did not remove formulas and left D2:D5 formulas/evaluations inconsistent.

**95. What is the final gate decision?** Conditional Pass.

**96. How do you avoid misleading counts?** Separate historical runs, browser executions, parameterized scenarios and unit/advanced suites.

**97. How do you handle defects with unconfirmed root causes?** Classify them as observations or suspected issues and preserve uncertainty.

**98. What would you improve first?** Resolve/understand Firefox 4-worker lifecycle instability and complete hosted CI, accessibility and CSP/dependency checks.

**99. What would you tell a technical director about trade-offs?** The framework favors stable state validation and bounded healing over broad AI recovery, accepting some implementation-specific canvas and OS/browser limitations.

**100. What is the strongest claim you can make?** That the project has evidence-based conditional quality for the specified Chromium/Firefox scope, but not a complete universal, penetration or OWASP-certified guarantee.

---

## Source of truth summary

Primary sources:
- Application: [src/main.ts](../../src/main.ts)
- Test specifications: [tests/](../../tests/)
- Framework: [framework/](../../framework/)
- Requirements/RTM: [docs/14-Requirement-Traceability-Matrix.md](./14-Requirement-Traceability-Matrix.md)
- Defects: [docs/18-Defect-Register.md](./18-Defect-Register.md)
- Quality gate: [docs/21-Final-Quality-Gate-Report.md](./21-Final-Quality-Gate-Report.md)
- Execution evidence: [evidence/](../../evidence/)
- CI: [.github/workflows/playwright-ci.yml](../../.github/workflows/playwright-ci.yml)
