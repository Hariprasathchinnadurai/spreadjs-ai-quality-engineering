# Requirement Traceability Matrix (RTM)

## Document Control
- **Document ID:** DOC-14-REQUIREMENT-TRACEABILITY-MATRIX
- **Version:** 1.1.0
- **Author:** Hariprasath Chinnadurai
- **Document Status:** Complete (Phase 3); execution status updated for Phase 4A

---

## 1. Overview
This matrix maps requirements to associated risks, test case IDs, automation priority, planned testing layers, and execution status.

---

## 2. Traceability Matrix Table

| Req ID | Requirement Category & Description | Associated Risks | Test Case IDs | Automation Priority | Planned Testing Layer | Execution Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **REQ-WB-01** | Workbook Initialization on Launch | RSK-01 | TC-001 | High | Component API / DOM | NOT RUN |
| **REQ-WB-02** | Active Worksheet Title Verification | RSK-02 | TC-002, TC-005 | High | Component API | NOT RUN |
| **REQ-WB-03** | Column Header Styling and Labels | RSK-03 | TC-003 | Medium | DOM / Visual | NOT RUN |
| **REQ-WB-04** | Row Header Display | RSK-03 | TC-004 | Low | DOM | NOT RUN |
| **REQ-WB-05** | Single Sheet Count Restriction | RSK-02 | TC-005 | Low | Component API | NOT RUN |
| **REQ-CELL-01** | Set String Value in Cell | RSK-01 | TC-006, TC-015, TC-016 | High | Component API | NOT RUN |
| **REQ-CELL-02** | Set Numeric Quantity in Cell | RSK-01 | TC-007 | High | Component API | NOT RUN |
| **REQ-CELL-03** | Set Numeric Price in Cell | RSK-01 | TC-008, TC-012, TC-017, TC-018 | High | Component API | NOT RUN |
| **REQ-CELL-04** | Update Quantity & Check Row Total | RSK-04 | TC-009 | High | Component API | NOT RUN |
| **REQ-CELL-05** | Enter Zero Quantity | RSK-04 | TC-010 | High | Component API | NOT RUN |
| **REQ-CELL-06** | Enter Negative Quantity | RSK-04 | TC-011 | High | Component API | NOT RUN |
| **REQ-CELL-07** | Enter Decimal Quantity | RSK-04 | TC-012 | Medium | Component API | NOT RUN |
| **REQ-CELL-08** | Enter Non-Numeric Quantity | RSK-04 | TC-013 | High | Component API | NOT RUN |
| **REQ-CELL-09** | Clear Quantity Cell | RSK-04 | TC-014 | High | Component API | NOT RUN |
| **REQ-CELL-10** | Special Characters in Product Name | RSK-01 | TC-015 | Low | Component API | NOT RUN |
| **REQ-CELL-11** | Extremely Long Product Name | RSK-01 | TC-016 | Low | Component API | NOT RUN |
| **REQ-CELL-12** | Large Numeric Price | RSK-04 | TC-017 | Medium | Component API | NOT RUN |
| **REQ-CELL-13** | Scientific Notation Number | RSK-04 | TC-018 | Low | Component API | NOT RUN |
| **REQ-CELL-14** | Cell Formatting Check | RSK-01 | TC-019 | Low | Component API / DOM | NOT RUN |
| **REQ-CELL-15** | Cell Selection and Focus | RSK-01 | TC-020 | Low | Canvas / API | NOT RUN |
| **REQ-FORM-01** | Multiplication Formula (D2) | RSK-04 | TC-021 | High | Component API | NOT RUN |
| **REQ-FORM-02** | Multiplication Formula (D3) | RSK-04 | TC-022 | High | Component API | NOT RUN |
| **REQ-FORM-03** | Multiplication Formula (D4) | RSK-04 | TC-023 | High | Component API | NOT RUN |
| **REQ-FORM-04** | Grand Total SUM Formula (D5) | RSK-04 | TC-024 | High | Component API | NOT RUN |
| **REQ-FORM-05** | Automatic Recalculation | RSK-04 | TC-025 | High | Component API | NOT RUN |
| **REQ-FORM-06** | SUM Formula with Zero Values | RSK-04 | TC-026 | Medium | Component API | NOT RUN |
| **REQ-FORM-07** | SUM Formula with Negative Values | RSK-04 | TC-027 | Medium | Component API | NOT RUN |
| **REQ-FORM-08** | Division by Zero Error Handling | RSK-04 | TC-028 | Medium | Component API | NOT RUN |
| **REQ-FORM-09** | Circular Reference Detection | RSK-04 | TC-029 | Low | Component API | NOT RUN |
| **REQ-FORM-10** | Unknown Function Formula Error | RSK-04 | TC-030 | Low | Component API | NOT RUN |
| **REQ-DATA-01** | Load Sample Data Button | RSK-05 | TC-031, TC-033, TC-035 | High | DOM + API | PARTIAL (UI status text only, Phase 4A smoke; cell data not yet verified) |
| **REQ-DATA-02** | Reset Workbook Button | RSK-05 | TC-032, TC-034, TC-035 | High | DOM + API | PARTIAL (UI status text only, Phase 4A smoke; cell data not yet verified) |
| **REQ-DATA-03** | Repeated Load Sample Consistency | RSK-05 | TC-033 | Medium | DOM + API | NOT RUN |
| **REQ-DATA-04** | Repeated Reset Consistency | RSK-05 | TC-034 | Medium | DOM + API | NOT RUN |
| **REQ-DATA-05** | Load Sample After Reset | RSK-05 | TC-035 | High | DOM + API | NOT RUN |
| **REQ-DATA-06** | State Reset on Browser Refresh | RSK-05 | TC-036 | Medium | DOM | NOT RUN |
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
| **REQ-COMP-01** | Chromium Compatibility | RSK-07 | TC-051 | High | DOM / API | NOT RUN |
| **REQ-COMP-02** | Firefox Compatibility | RSK-07 | TC-052 | High | DOM / API | NOT RUN |
| **REQ-COMP-03** | WebKit Compatibility | RSK-07 | TC-053 | High | DOM / API | NOT RUN |
| **REQ-COMP-04** | Mobile Viewport Emulation | RSK-07 | TC-054 | Medium | DOM / Viewport | NOT RUN |
| **REQ-COMP-05** | Tablet Viewport Emulation | RSK-07 | TC-055 | Medium | DOM / Viewport | NOT RUN |
| **REQ-PERF-01** | Initial Page Load Performance | RSK-08 | TC-056 | Medium | DOM / Performance API | NOT RUN |
| **REQ-PERF-02** | SpreadJS Initialization Time | RSK-08 | TC-057 | Medium | Component API | NOT RUN |
| **REQ-PERF-03** | Bulk Cell Update Performance | RSK-08 | TC-058 | Low | Component API | NOT RUN |
| **REQ-PERF-04** | Large Dataset Rendering (1k rows) | RSK-08 | TC-059 | Low | Component API | PROPOSED |
| **REQ-PERF-05** | Rapid Click Stress Test | RSK-08 | TC-060 | Low | DOM Automation | NOT RUN |
| **REQ-SEC-01** | XSS Injection Prevention | RSK-09 | TC-061 | High | Component API | NOT RUN |
| **REQ-SEC-02** | Formula / DDE Injection Prevention | RSK-09 | TC-062 | High | Component API | NOT RUN |
| **REQ-SEC-03** | Content Security Policy Headers | RSK-09 | TC-063 | Medium | Network / API | NOT RUN |
| **REQ-SEC-04** | No Exposed Secrets in Bundle | RSK-09 | TC-064 | High | Static Analysis | NOT RUN |
| **REQ-SEC-05** | Safe Dependency Audit | RSK-09 | TC-065 | High | CLI / CI | NOT RUN |
| **REQ-ACC-01** | Automated Accessibility Scan | RSK-10 | TC-066 | Medium | DOM / axe | NOT RUN |
| **REQ-ACC-02** | ARIA Labels on Interactive Controls | RSK-10 | TC-067 | Medium | DOM | NOT RUN |
| **REQ-VIS-01** | Initial Visual Regression Baseline | RSK-11 | TC-068 | Medium | Playwright Snapshot | NOT RUN |
| **REQ-VIS-02** | Sample Loaded Visual Regression | RSK-11 | TC-069 | Medium | Playwright Snapshot | NOT RUN |
| **REQ-VIS-03** | Reset Workbook Visual Regression | RSK-11 | TC-070 | Medium | Playwright Snapshot | NOT RUN |

---

## 3. Coverage Analysis & Gaps
- **Total Requirements:** 47 distinct requirements across 9 categories.
- **Test Coverage:** All 47 requirements are mapped to at least one test case.
- **Coverage Gaps:** Undo/Redo operations (`REQ-DATA-08`), JSON import/export (`REQ-DATA-09`, `REQ-DATA-10`), and large dataset rendering (`REQ-PERF-04`) are classified as *Proposed* features and marked as unverified / out-of-scope for the core QA Lab baseline.

## 4. Execution Status Update (Phase 4A)
Smoke run on 2026-12-14 (`npx playwright test tests/smoke/workbook.spec.ts --project=chromium`): 6 passed, 0 failed. Statuses PASS for REQ-UI-01, 02, 04, 05, 06 and REQ-UI-03 (class `ready` asserted within the TC-042 test; no standalone TC-043 test). REQ-DATA-01/02 are PARTIAL: only UI status text is verified; cell data verification remains for later phases. All other requirements remain NOT RUN.

## 5. Revision History
| Version | Date | Author | Description |
| :--- | :--- | :--- | :--- |
| 1.0.0 | 2026-12-14 | Hariprasath Chinnadurai | Initial RTM (Phase 3) |
| 1.1.0 | 2026-12-14 | Hariprasath Chinnadurai | Updated execution status from Phase 4A smoke results |
