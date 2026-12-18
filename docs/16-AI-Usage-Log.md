# AI Usage Log

## Document Control
- **Document ID:** DOC-16-AI-USAGE-LOG
- **Version:** 2.1.0
- **Author:** Hariprasath Chinnadurai
- **Document Status:** Draft / Phase 5D Implementation Complete

---

## 1. Objective
Record AI assistance interactions, prompt engineering strategies, and model outputs used during framework development.

## 2. Log Entries
| Date | Task / Prompt Description | Model / Tool | Outcome / Result |
| :--- | :--- | :--- | :--- |
| 2026-12-13 | Phase 1 Foundation & Documentation setup | GitHub Copilot / Gemini SDK | Generated structured project documentation and verified test runner execution. |
| 2026-12-13 | Phase 1 Quality Gate Verification & Roadmap Update | GitHub Copilot / SDET QA Architect role | Performed 10-point quality gate audit, verified TypeScript compilation (`tsc --noEmit`), inspected CI/CD workflow, and updated roadmap. |
| 2026-12-13 | Phase 2A SpreadJS Installation & QA Lab App | GitHub Copilot / Senior TS Dev & SDET | Installed `@mescius/spread-sheets` (^19.2.6), created SpreadJS QA Lab application with sales data, formulas, and data-testid attributes, and verified via Playwright MCP. |
| 2026-12-14 | Phase 2 Final Quality Gate & Review | GitHub Copilot / SDET QA Architect | Reviewed exploratory test report (EXP-001 through EXP-016), automation feasibility, TypeScript build results, and Git status. Updated project status. |
| 2026-12-14 | Phase 3: Requirements, Risk Assessment & Test Design | GitHub Copilot / Senior QA Architect | Created formal requirements (REQ-WB to REQ-ACC), numerical risk register, 70 formal test scenarios (TC-001 to TC-070), 25 initial automated tests, RTM, automation strategy, corrected exploratory report, and created defect register (`docs/18-Defect-Register.md`) for static code review findings. |
| 2026-12-14 | Phase 4A: Core Framework & Smoke Tests | GitHub Copilot / Senior SDET | Implemented strongly typed JSON locators (`LocatorProvider.ts`), Page Object Model (`SpreadJSLabPage.ts`), custom Playwright fixtures (`test.fixture.ts`), and 5 smoke tests (`workbook.spec.ts`). Verified tsc, build, and Playwright execution. |
| 2026-12-14 | Phase 4A Quality Correction & Final Closure | GitHub Copilot / Senior SDET | Replaced fs-based locator loading with validated typed JSON import, enabled `"strict": true` (no type errors, no `any`/unsafe casts), confirmed JSON repository as single source of truth, updated docs. Results: tsc exit 0, build exit 0, Playwright 6 passed (20.9s). Bundle size (~6 MB) recorded as a performance observation, not a defect. Human review of AI output was required: the first correction pass left casts in the validator, which were removed. |
| 2026-12-14 | Phase 4B.5: Defect Resolution and Regression | GitHub Copilot / Senior SDET | Preserved pre-fix traces (re-captured because the originals were overwritten), fixed BUG-004 with the documented `Worksheet.clear(..., StorageType.data)` and BUG-001 via a shared `writeSampleData` function after explicit owner approval, added TC-034 and cycle tests. Results: tsc exit 0, build exit 0, toolbar 10 passed, full suite 40 passed (38 project + 2 scaffold). Human review points: the original BUG-001 hypothesis (missing D5 formula) was wrong and was corrected by runtime evidence; BUG-003 was kept as an observation. |
| 2026-12-14 | Phase 4B.6: Framework Quality Gate and Closure | GitHub Copilot / Senior SDET | Reviewed the framework against the quality checklist, added a representative formatting-preservation test, set failure-evidence capture in the Playwright config, statically inspected the production bundle for the dev-only `window.GC` bridge (runtime check left pending), reconciled RTM counts and ran the final regression: tsc exit 0, build exit 0, 41 passed (39 project + 2 scaffold). Human review points: the RTM statement of 47 requirements was found to be wrong (70 rows) and corrected by annotation; the BUG-002 timer and internal-DOM selector were recorded as accepted exceptions. |
| 2026-12-14 | Phase 4C: Data-Driven Automation | GitHub Copilot / Senior SDET | Created `test-data/formula-scenarios.json` (11 scenarios), a strictly typed runtime-validated loader (`TestDataLoader.ts`), 9 loader validation tests and a parameterized spec driven by real mouse/keyboard input. Expected values were calculated by hand and cross-checked with an independent integer-arithmetic script, not by the application. Results: tsc exit 0, build exit 0, 11 data-driven + 9 loader tests passed, full suite 61 passed (59 project + 2 scaffold). Human review points: undefined inputs (negative prices, non-numeric values) were excluded rather than invented as business rules; negative quantity was included only because TC-011/TC-027 document it. |
| 2026-12-14 | Phase 4D: Cross-Browser Regression and Stabilization | GitHub Copilot / Senior SDET | Split Playwright config into unit, chromium, firefox and webkit projects, retired the external-site scaffold tests, verified browser binaries, ran each project separately and combined (159 executions: 132 passed, 27 failed). Investigated both failures with logs, screenshots, DOM event logging and probe scripts: one non-reproducible Firefox teardown timeout (flaky/environment) and 27 WebKit failures caused by SpreadJS ignoring mouse input in Playwright WebKit on Windows (browser compatibility issue; touch tap works). No test was skipped or weakened. Human review points: the 27 WebKit failures were left failing rather than hidden; the production `window.GC` runtime check remains unexecuted; real macOS Safari behaviour is unknown. |
| 2026-12-14 | Phase 5A: Controlled Self-Healing Architecture | GitHub Copilot / Senior SDET | Excluded WebKit from default projects per owner decision while preserving its historical 23/50 pass, 27/50 fail result as unresolved/out of scope. Added default-OFF healing contracts and optional JSON metadata, documented candidate safety and failure boundaries; no engine or AI calls. Human review points: fallback metadata is design-only and not runtime validated; historical WebKit issue is not fixed or passed. |
| 2026-12-14 | Phase 5B: Controlled Fallback Locator Resolution | GitHub Copilot / Senior SDET | Implemented runtime metadata validation and the reusable `HealingEngine` behind explicit `LocatorProvider.resolveAsync()` support. Verified 11 synthetic healing tests and 6 Chromium smoke tests. No confidence scoring or AI integration was added. |
| 2026-12-14 | Phase 5C: Confidence Scoring Engine | GitHub Copilot / Senior SDET | Added deterministic 100-point fallback scoring and a 90 default threshold, integrated it into HealingEngine, and added 12 browser-independent unit tests plus browser integration assertions. Verified tsc, build, unit, healing and Chromium smoke suites. The score is explicitly not a calibrated probability. |
| 2026-12-17 | Phase 5D: Deterministic Healing Completion | GitHub Copilot / Senior SDET | Added isolated JSON audit reporting and integrated controlled fallback resolution into Load Sample and Reset page-object actions. Added OFF/OBSERVE/CONTROLLED environment mode parsing and focused healing demos. No AI or canvas integration was added. |

## 3. Revision History
| Version | Date | Author | Description |
| :--- | :--- | :--- | :--- |
| 1.0.0 | 2026-12-13 | Hariprasath Chinnadurai | Initial draft for Phase 1 |
| 1.1.0 | 2026-12-13 | Hariprasath Chinnadurai | Added Phase 1 Quality Gate log entry |
| 1.2.0 | 2026-12-13 | Hariprasath Chinnadurai | Added Phase 2A SpreadJS integration log entry |
| 1.3.0 | 2026-12-14 | Hariprasath Chinnadurai | Added Phase 4A quality correction and closure log entry |
| 1.4.0 | 2026-12-14 | Hariprasath Chinnadurai | Added Phase 4B.5 defect resolution log entry |
| 1.5.0 | 2026-12-14 | Hariprasath Chinnadurai | Added Phase 4B.6 quality gate log entry |
| 1.6.0 | 2026-12-14 | Hariprasath Chinnadurai | Added Phase 4C data-driven automation log entry |
| 1.7.0 | 2026-12-14 | Hariprasath Chinnadurai | Added Phase 4D cross-browser regression log entry |
| 1.8.0 | 2026-12-14 | Hariprasath Chinnadurai | Added Phase 5A controlled healing architecture log entry |
| 1.9.0 | 2026-12-14 | Hariprasath Chinnadurai | Added Phase 5B controlled fallback resolution log entry |
| 2.0.0 | 2026-12-14 | Hariprasath Chinnadurai | Added Phase 5C deterministic confidence scoring log entry |
| 2.1.0 | 2026-12-17 | Hariprasath Chinnadurai | Added Phase 5D audit and page-object integration log entry |
