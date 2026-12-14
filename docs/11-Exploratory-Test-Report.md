# Exploratory Test Report: SpreadJS QA Lab

## Document Control
- **Document ID:** DOC-11-EXPLORATORY-TEST-REPORT
- **Version:** 2.0.0
- **Author:** Hariprasath Chinnadurai
- **Document Status:** Complete / Phase 3 Quality Gate Corrected

---

## 1. Executive Summary
This report documents exploratory testing executed on the **SpreadJS QA Lab** application prior to designing the test automation framework. Following Phase 3 quality governance, exploratory results distinguish component API verification from UI verification, reclassify undefined requirements (EXP-009 through EXP-011) as observations rather than unconditional passes, note that zero console errors do not guarantee zero product defects, and record pending Playwright regression test execution. Original evidence is preserved.

## 2. Test Execution Summary & Status Corrections
| Test ID | Scenario | Expected Result | Actual Result / Observation | Status | Evidence Type |
| :--- | :--- | :--- | :--- | :--- | :--- |
| EXP-001 | Application launch | Workbook renders successfully | Workbook canvas and headers rendered successfully | PASS | DOM Snapshot / Visual |
| EXP-002 | Default worksheet | Sales Data worksheet exists | Active sheet titled "Sales Data" verified | PASS | Component API check |
| EXP-003 | Sample dataset | All expected product values are present | Product, Quantity, Price values rendered correctly | PASS | Component API check |
| EXP-004 | Initial formulas | D2:D4 contain multiplication formulas | Formulas `=B2*C2` evaluated correctly | PASS | Component API check |
| EXP-005 | Grand total | D5 evaluates to 105500 | Grand total `=SUM(D2:D4)` evaluated to 105500 | PASS | Component API check |
| EXP-006 | Edit B2 from 2 to 3 | D2 becomes 150000, D5 becomes 155500 | Recalculated correctly upon API update | PASS | Component API check |
| EXP-007 | Edit C2 from 50000 to 40000 | D2 becomes 120000, D5 becomes 125500 | Recalculated correctly upon API update | PASS | Component API check |
| EXP-008 | Enter zero quantity | Row total becomes zero | Total evaluated to 0 | PASS | Component API check |
| EXP-009 | Enter negative quantity | Record actual behaviour | Negative total calculated; economic/business constraint undefined in requirements | **OBSERVATION** | Component API check |
| EXP-010 | Enter non-numeric quantity | Record formula behaviour | Formula evaluated to `#VALUE!` error | **OBSERVATION** | Component API check |
| EXP-011 | Clear a quantity cell | Record recalculation behaviour | Row total evaluated to 0 (treated as blank) | **OBSERVATION** | Component API check |
| EXP-012 | Load Sample Data | Original sample values restored | Reset and sample data loaded cleanly | PASS | DOM + API check |
| EXP-013 | Reset Workbook | Verify reset contract | Cells cleared successfully | PASS | DOM + API check |
| EXP-014 | Repeated Load Sample Data | No unintended duplication | State remains consistent | PASS | DOM + API check |
| EXP-015 | Browser refresh | State persistence design | State resets to initial on refresh (in-memory model) | PASS | Browser observation |
| EXP-016 | Browser console | Record errors and warnings | 0 runtime errors or warnings in console (*Note: zero console errors do not guarantee zero latent functional defects*) | **PASS** (Console Clean) | Console inspection |

## 3. Playwright Regression Status
- **Automated Regression Suite:** **NOT VERIFIED** (Scheduled for implementation in Phase 4).

## 4. Revision History
| Version | Date | Author | Description |
| :--- | :--- | :--- | :--- |
| 1.0.0 | 2026-12-13 | Hariprasath Chinnadurai | Initial draft for Phase 2B |
| 2.0.0 | 2026-12-14 | Hariprasath Chinnadurai | Phase 3 corrected report: distinguished API vs UI, reclassified EXP-009..011 as observations, noted zero console errors $\neq$ zero defects, recorded pending Playwright regression |
