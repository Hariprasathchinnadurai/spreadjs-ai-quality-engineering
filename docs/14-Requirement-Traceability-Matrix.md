# Requirement Traceability Matrix (RTM)

## Document Control
- **Document ID:** DOC-14-REQUIREMENT-TRACEABILITY-MATRIX
- **Version:** 1.8.0
- **Author:** Hariprasath Chinnadurai
- **Document Status:** Complete (Phase 3); execution status updated for Phase 4A

---

## 1. Overview
This matrix maps requirements to associated risks, test case IDs, automation priority, planned testing layers, and execution status.

---

## 2. Traceability Matrix Table

| Req ID | Requirement Category & Description | Associated Risks | Test Case IDs | Automation Priority | Planned Testing Layer | Execution Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **REQ-WB-01** | Workbook Initialization on Launch | RSK-01 | TC-001 | High | Component API / DOM | PASS (Phase 4B.1 state validation: 1 worksheet) |
| **REQ-WB-02** | Active Worksheet Title Verification | RSK-02 | TC-002, TC-005 | High | Component API | PASS (Phase 4B.1; TC-002 and TC-005 asserted) |
| **REQ-WB-03** | Column Header Styling and Labels | RSK-03 | TC-003 | Medium | DOM / Visual | PARTIAL (header labels A1:D1 only; styling not verified) |
| **REQ-WB-04** | Row Header Display | RSK-03 | TC-004 | Low | DOM | NOT RUN |
| **REQ-WB-05** | Single Sheet Count Restriction | RSK-02 | TC-005 | Low | Component API | PASS (Phase 4B.1) |
| **REQ-CELL-01** | Set String Value in Cell | RSK-01 | TC-006, TC-015, TC-016 | High | Component API | PARTIAL (TC-006 via keyboard on A2; TC-015, TC-016 not run) |
| **REQ-CELL-02** | Set Numeric Quantity in Cell | RSK-01 | TC-007 | High | Component API | PASS (Phase 4B.2, real keyboard input) |
| **REQ-CELL-03** | Set Numeric Price in Cell | RSK-01 | TC-008, TC-012, TC-017, TC-018 | High | Component API | PARTIAL (TC-008 only, C2 changed to 40000; others not run) |
| **REQ-CELL-04** | Update Quantity & Check Row Total | RSK-04 | TC-009 | High | Component API | PASS (Phase 4B.3: B2=3 gives D2=150000) |
| **REQ-CELL-05** | Enter Zero Quantity | RSK-04 | TC-010 | High | Component API | PASS (Phase 4B.3: B2=0 gives D2=0, D5=5500) |
| **REQ-CELL-06** | Enter Negative Quantity | RSK-04 | TC-011 | High | Component API | PASS (Phase 4C: DDF-011, -2 x 50000 gives D2=-100000) |
| **REQ-CELL-07** | Enter Decimal Quantity | RSK-04 | TC-012 | Medium | Component API | PASS (Phase 4C: DDF-005, 2.5 x 1000 gives D2=2500; DDF-007 variant) |
| **REQ-CELL-08** | Enter Non-Numeric Quantity | RSK-04 | TC-013 | High | Component API | NOT RUN |
| **REQ-CELL-09** | Clear Quantity Cell | RSK-04 | TC-014 | High | Component API | NOT RUN |
| **REQ-CELL-10** | Special Characters in Product Name | RSK-01 | TC-015 | Low | Component API | NOT RUN |
| **REQ-CELL-11** | Extremely Long Product Name | RSK-01 | TC-016 | Low | Component API | NOT RUN |
| **REQ-CELL-12** | Large Numeric Price | RSK-04 | TC-017 | Medium | Component API | PASS (Phase 4C: DDF-009, 2 x 999999999 gives D2=1999999998) |
| **REQ-CELL-13** | Scientific Notation Number | RSK-04 | TC-018 | Low | Component API | NOT RUN |
| **REQ-CELL-14** | Cell Formatting Check | RSK-01 | TC-019 | Low | Component API / DOM | NOT RUN |
| **REQ-CELL-15** | Cell Selection and Focus | RSK-01 | TC-020 | Low | Canvas / API | PASS (Phase 4B.2, real mouse click) |
| **REQ-FORM-01** | Multiplication Formula (D2) | RSK-04 | TC-021 | High | Component API | PASS (value and formula B2*C2) |
| **REQ-FORM-02** | Multiplication Formula (D3) | RSK-04 | TC-022 | High | Component API | PASS (value 2500 and formula B3*C3) |
| **REQ-FORM-03** | Multiplication Formula (D4) | RSK-04 | TC-023 | High | Component API | PASS (value 3000 and formula B4*C4) |
| **REQ-FORM-04** | Grand Total SUM Formula (D5) | RSK-04 | TC-024 | High | Component API | PASS (value 105500 and formula SUM(D2:D4)) |
| **REQ-FORM-05** | Automatic Recalculation | RSK-04 | TC-025 | High | Component API | PASS (Phase 4B.3: B2=3 gives D2=150000, D5=155500) |
| **REQ-FORM-06** | SUM Formula with Zero Values | RSK-04 | TC-026 | Medium | Component API | NOT RUN |
| **REQ-FORM-07** | SUM Formula with Negative Values | RSK-04 | TC-027 | Medium | Component API | PASS (Phase 4C: DDF-011, D5=-94500 with B2=-2) |
| **REQ-FORM-08** | Division by Zero Error Handling | RSK-04 | TC-028 | Medium | Component API | NOT RUN |
| **REQ-FORM-09** | Circular Reference Detection | RSK-04 | TC-029 | Low | Component API | NOT RUN |
| **REQ-FORM-10** | Unknown Function Formula Error | RSK-04 | TC-030 | Low | Component API | NOT RUN |
| **REQ-DATA-01** | Load Sample Data Button | RSK-05 | TC-031, TC-033, TC-035 | High | DOM + API | PASS (TC-031, TC-033, TC-035; TC-035 initially FAIL in 4B.4, fixed and retested in 4B.5, BUG-001) |
| **REQ-DATA-02** | Reset Workbook Button | RSK-05 | TC-032, TC-034, TC-035 | High | DOM + API | PASS (TC-032, TC-034, TC-035 in 4B.5; initially FAIL in 4B.4 due to BUG-004 and BUG-001, fixed and retested) |
| **REQ-DATA-03** | Repeated Load Sample Consistency | RSK-05 | TC-033 | Medium | DOM + API | PASS (3 consecutive loads; data and formulas consistent) |
| **REQ-DATA-04** | Repeated Reset Consistency | RSK-05 | TC-034 | Medium | DOM + API | PASS (3 consecutive resets; A2:D5 cleared, headers intact) |
| **REQ-DATA-05** | Load Sample After Reset | RSK-05 | TC-035 | High | DOM + API | PASS (4B.5; initially FAIL in 4B.4: A5 "Grand Total" label not restored, BUG-001 fixed and retested) |
| **REQ-DATA-06** | State Reset on Browser Refresh | RSK-05 | TC-036 | Medium | DOM | PASS (edit lost on refresh; initial state restored) |
| **REQ-DATA-07** | Concurrent API State Modification | RSK-05 | TC-037 | Low | Component API | NOT RUN |
| **REQ-DATA-08** | Undo/Redo Operation Support | RSK-05 | TC-038 | Low | Component API | PROPOSED |
| **REQ-DATA-09** | Data Export to JSON Format | RSK-05 | TC-039 | Low | Component API | PROPOSED |
| **REQ-DATA-10** | Data Import from JSON Format | RSK-05 | TC-040 | Low | Component API | PROPOSED |
| **REQ-UI-01** | Header Title & Subtitle Rendering | RSK-06 | TC-041 | High | DOM (`getByTestId`) | PASS (Phase 4A smoke) |
| **REQ-UI-02** | Status Indicator Initialization Text | RSK-06 | TC-042 | High | DOM (`getByTestId`) | PASS (Phase 4A smoke) |
| **REQ-UI-03** | Status Indicator CSS Ready Class | RSK-06 | TC-043 | High | DOM (`getByTestId`) | PASS (asserted in TC-042 smoke test; no standalone test) |
| **REQ-UI-04** | Load Sample Button Test ID | RSK-06 | TC-044 | High | DOM (`getByTestId`) | PASS (Phase 4A smoke) |
| **REQ-UI-05** | Reset Button Test ID | RSK-06 | TC-045 | High | DOM (`getByTestId`) | PASS (Phase 4A smoke) |
| **REQ-UI-06** | Spreadsheet Container Test ID | RSK-06 | TC-046 | High | DOM (`getByTestId`) | PASS (Phase 4A smoke) |
| **REQ-UI-07** | Row Count Info Display | RSK-06 | TC-047 | Medium | DOM (`getByTestId`) | NOT RUN |
| **REQ-UI-08** | Responsive Layout on Resize | RSK-06 | TC-048 | Medium | DOM / Viewport | NOT RUN |
| **REQ-UI-09** | Button Hover and Active States | RSK-06 | TC-049 | Low | DOM | NOT RUN |
| **REQ-UI-10** | Keyboard Navigation on Toolbar | RSK-06 | TC-050 | Low | DOM / Keyboard | NOT RUN |
| **REQ-COMP-01** | Chromium Compatibility | RSK-07 | TC-051 | High | DOM / API | PASS (Phase 4D: all 50 browser scenarios pass on Chromium) |
| **REQ-COMP-02** | Firefox Compatibility | RSK-07 | TC-052 | High | DOM / API | PASS (Phase 028A: independent Firefox project at one worker 50/50; combined 4-worker run had setup/teardown timeouts and remains a stability blocker) |
| **REQ-COMP-03** | WebKit Compatibility | RSK-07 | TC-053 | High | DOM / API | FAIL (historical Phase 4D: 23/50; 27 mouse-driven scenarios fail in Playwright WebKit on Windows; unresolved and outside revised supported-browser scope) |
| **REQ-COMP-04** | Mobile Viewport Emulation | RSK-07 | TC-054 | Medium | DOM / Viewport | NOT RUN |
| **REQ-COMP-05** | Tablet Viewport Emulation | RSK-07 | TC-055 | Medium | DOM / Viewport | NOT RUN |
| **REQ-PERF-01** | Initial Page Load Performance | RSK-08 | TC-056 | Medium | DOM / Performance API | OBSERVED (Chromium local measurements; no SLA) |
| **REQ-PERF-02** | SpreadJS Initialization Time | RSK-08 | TC-057 | Medium | Component API | OBSERVED (local Chromium initialization/readiness samples in report; no SLA) |
| **REQ-PERF-03** | Bulk Cell Update Performance | RSK-08 | TC-058 | Low | Component API | NOT RUN |
| **REQ-PERF-04** | Large Dataset Rendering (1k rows) | RSK-08 | TC-059 | Low | Component API | PROPOSED |
| **REQ-PERF-05** | Rapid Click Stress Test | RSK-08 | TC-060 | Low | DOM Automation | NOT RUN |
| **REQ-SEC-01** | XSS Injection Prevention | RSK-09 | TC-061 | High | Component API | PASS (harmless HTML/script-like cell inputs stayed literal; focused Chromium test) |
| **REQ-SEC-02** | Formula / DDE Injection Prevention | RSK-09 | TC-062 | High | Component API | PASS (malicious-looking input did not corrupt formulas in the focused test) |
| **REQ-SEC-03** | Content Security Policy Headers | RSK-09 | TC-063 | Medium | Network / API | NOT RUN |
| **REQ-SEC-04** | No Exposed Secrets in Bundle | RSK-09 | TC-064 | High | Static Analysis | PARTIAL (production preview confirmed window.GC absent; secret scan not performed) |
| **REQ-SEC-05** | Safe Dependency Audit | RSK-09 | TC-065 | High | CLI / CI | NOT RUN |
| **REQ-ACC-01** | Automated Accessibility Scan | RSK-10 | TC-066 | Medium | DOM / axe | NOT RUN |
| **REQ-ACC-02** | ARIA Labels on Interactive Controls | RSK-10 | TC-067 | Medium | DOM | NOT RUN |
| **REQ-VIS-01** | Initial Visual Regression Baseline | RSK-11 | TC-068 | Medium | Playwright Snapshot | BLOCKED (Chromium visual spec implemented; no baseline because localhost:5173 was unavailable) |
| **REQ-VIS-02** | Sample Loaded Visual Regression | RSK-11 | TC-069 | Medium | Playwright Snapshot | BLOCKED (Chromium visual spec implemented; no baseline because localhost:5173 was unavailable) |
| **REQ-VIS-03** | Reset Workbook Visual Regression | RSK-11 | TC-070 | Medium | Playwright Snapshot | BLOCKED (Chromium visual spec implemented; no baseline because localhost:5173 was unavailable) |

---

## 3. Coverage Analysis & Gaps
- **Total Requirements:** 47 distinct requirements across 9 categories.
- **Test Coverage:** All 47 requirements are mapped to at least one test case.
- **Coverage Gaps:** Undo/Redo operations (`REQ-DATA-08`), JSON import/export (`REQ-DATA-09`, `REQ-DATA-10`), and large dataset rendering (`REQ-PERF-04`) are classified as *Proposed* features and marked as unverified / out-of-scope for the core QA Lab baseline.

## 14. Current Evidence Reconciliation

The counts below are calculated from the 70 matrix rows in the table above. This reconciliation is
the current source of truth. Historical counts in earlier phase sections are retained below for
audit trail only and must not be interpreted as current execution status.

| Status | Current count | Meaning |
| :--- | ---: | :--- |
| PASS | 32 | Evidence exists for the requirement and no current row status contradicts it |
| PARTIAL | 4 | Some, but not complete, evidence exists |
| NOT RUN | 24 | No execution evidence exists |
| PROPOSED | 4 | A proposed capability or test, not an executed requirement |
| OBSERVED | 2 | Observed behavior is recorded without an acceptance SLA or PASS claim |
| BLOCKED | 3 | Visual-baseline verification is blocked |
| FAIL | 1 | Historical WebKit compatibility failure remains unresolved |
| **Total** | **70** | |

Current reconciliation:

- PASS and NOT RUN are mutually exclusive row statuses.
- OBSERVED, PARTIAL, and BLOCKED rows are not counted as PASS.
- PROPOSED rows are not counted as executed tests.
- REQ-COMP-03 remains FAIL historically and is outside the current supported Chromium/Firefox scope.
- The 70 RTM rows describe requirements; Playwright discovery entries are separate.
- Current `npm test -- --list` discovery inventory: **169 tests across 16 files**.
- Current unit discovery: **33 tests**.

## 4. Execution Status Update (Phase 4A)
Smoke run on 2026-12-14 (`npx playwright test tests/smoke/workbook.spec.ts --project=chromium`): 6 passed, 0 failed. Statuses PASS for REQ-UI-01, 02, 04, 05, 06 and REQ-UI-03 (class `ready` asserted within the TC-042 test; no standalone TC-043 test). REQ-DATA-01/02 are PARTIAL: only UI status text is verified; cell data verification remains for later phases. All other requirements remain NOT RUN.

## 5. Execution Status Update (Phase 4B)
Chromium run on 2026-12-14. Phase 4B.1 (`workbook-state.spec.ts`, 7 passed), Phase 4B.2 (`cell-operations.spec.ts`, 6 passed) and Phase 4B.3 (`formula.spec.ts`, 8 passed; `workbook-initialization.spec.ts`, 1 passed). Full Chromium suite: 30 passed (49.1s), including the scaffold example spec. Interaction tests use real mouse and keyboard input; assertions use the read-only component API adapter. Remaining REQ-CELL and REQ-FORM requirements (negative, decimal, non-numeric, errors, circular references) are NOT RUN.

## 6. Execution Status Update (Phase 4B.4)
`tests/functional/toolbar.spec.ts` (Chromium): 6 passed, 2 failed, 0 blocked (21.7s). Failures are confirmed application defects, with assertions unchanged: BUG-004 (Reset leaves D2:D5 formulas showing 0; TC-032) and BUG-001 (A5 "Grand Total" label not restored after Reset then Load; TC-035). BUG-003 (outside-range reset scope) is recorded as an observation. TC-034 (repeated reset) is NOT RUN.

## 7. Execution Status Update (Phase 4B.5)
Defect resolution and regression (Chromium). Toolbar suite after fixing BUG-001 and BUG-004: 10 passed, 0 failed (25.7s); the two tests that failed in Phase 4B.4 (TC-032, TC-035) now pass with unchanged assertions. New: TC-034 (repeated reset) and a repeated Reset/Load cycle test. Full suite: 40 passed, 0 failed (1.0m): 38 project tests plus 2 Playwright scaffold tests (`tests/example.spec.ts`). BUG-003 remains an observation. Initial failures are preserved in section 6 and in `docs/18-Defect-Register.md`.

## 8. Execution Status Update and Reconciliation (Phase 4B.6)
Final Chromium regression: 41 tests passed, 0 failed, 0 skipped (1.4m): 39 project tests plus 2 Playwright scaffold tests. Added one test: Reset Workbook preserves formatting of representative cells (A1, D1, A2, C3, A5, D5; font, foreColor and backColor only; not complete formatting coverage; no designed test case maps to it).

**Historical reconciliation (Phase 4B.6; not current):** 70 requirement rows across 10 categories. Status at that phase: 24 PASS, 3 PARTIAL (REQ-WB-03, REQ-CELL-01, REQ-CELL-03), 39 NOT RUN, 4 PROPOSED. This section is retained as historical evidence; use Section 14 for current counts.

## 9. Execution Status Update (Phase 4C: Data-Driven Automation)
Added 11 JSON-driven scenarios (`tests/functional/data-driven-formula.spec.ts`, 11 passed) and 9 data-loader validation tests (`tests/unit/test-data-loader.spec.ts`, 9 passed). Full Chromium suite: 61 passed, 0 failed, 0 skipped (1.5m) = 59 project tests + 2 scaffold tests. Newly PASS: REQ-CELL-06 (TC-011), REQ-CELL-07 (TC-012), REQ-CELL-12 (TC-017), REQ-FORM-07 (TC-027). Scenarios for TC-009, TC-010, TC-021, TC-024 and TC-025 use different values and are additional evidence for requirements already PASS. **Historical Phase 4C counts:** 28 PASS, 3 PARTIAL (REQ-WB-03, REQ-CELL-01, REQ-CELL-03), 35 NOT RUN, 4 PROPOSED. Use Section 14 for the reconciled current counts.

## 11. Cross-Browser Execution Status (Phase 4D)
Test counts: 59 unique scenarios (9 unit + 50 browser). Browser executions: 150 (50 each in Chromium, Firefox and WebKit) plus 9 unit executions = 159. The two Playwright scaffold tests (`tests/example.spec.ts`) were retired (external site, no project coverage), so earlier totals of 61 (59 project + 2 scaffold) become 59 project tests.

All PASS statuses above were established on Chromium. Independent Firefox runs passed 50/50 one worker; later 4-worker combined evidence showed setup/teardown instability and remains a historical failure investigation, not a successful parallel Firefox gate. **Historical WebKit evidence:** 23/50 passed and 27/50 mouse/keyboard scenarios failed in the Playwright WebKit build on Windows (see `docs/17-Framework-Implementation.md` section 3.8). The exact root cause was not established. REQ-COMP-03 remains historical FAIL and outside the revised supported Chromium/Firefox scope. Use Section 14 for the reconciled current matrix counts.

## 12. Phase 5A Scope Note
The project owner has removed WebKit from the default supported browser scope. The historical REQ-COMP-03 failure remains recorded as FAIL; it is not considered fixed or passed. Default browser regression remains Chromium and Firefox, with browser-independent unit tests run once.

## 13. Revision History


| Version | Date | Author | Description |
| :--- | :--- | :--- | :--- |
| 1.0.0 | 2026-12-14 | Hariprasath Chinnadurai | Initial RTM (Phase 3) |
| 1.1.0 | 2026-12-14 | Hariprasath Chinnadurai | Updated execution status from Phase 4A smoke results |
| 1.2.0 | 2026-12-14 | Hariprasath Chinnadurai | Updated workbook, cell and formula status from Phase 4B results |
| 1.3.0 | 2026-12-14 | Hariprasath Chinnadurai | Updated REQ-DATA status from Phase 4B.4 toolbar tests (2 confirmed failures) |
| 1.4.0 | 2026-12-14 | Hariprasath Chinnadurai | Updated REQ-DATA status after BUG-001/BUG-004 fixes and retest (Phase 4B.5) |
| 1.5.0 | 2026-12-14 | Hariprasath Chinnadurai | Phase 4B.6: reconciled counts (70 requirement rows) and final regression results |
| 1.6.0 | 2026-12-14 | Hariprasath Chinnadurai | Phase 4C: data-driven scenarios; REQ-CELL-06, REQ-CELL-07, REQ-CELL-12, REQ-FORM-07 now PASS |
| 1.7.0 | 2026-12-14 | Hariprasath Chinnadurai | Phase 4D: cross-browser results; REQ-COMP-01 and REQ-COMP-02 PASS, REQ-COMP-03 FAIL; scaffold tests retired |
| 1.8.0 | 2026-12-14 | Hariprasath Chinnadurai | Phase 5A: WebKit compatibility failure retained as unresolved and outside revised supported-browser scope |
