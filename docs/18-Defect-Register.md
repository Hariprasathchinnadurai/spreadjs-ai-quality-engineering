# Defect Register: SpreadJS QA Lab

## Document Control
- **Document ID:** DOC-18-DEFECT-REGISTER
- **Version:** 1.0.0
- **Author:** Hariprasath Chinnadurai
- **Document Status:** Complete (Phase 3 Static Review Findings)

---

## 1. Overview
This register records unverified static code review findings identified by the QA Architect in [src/main.ts](/src/main.ts). These findings are classified as **unverified** and scheduled for runtime verification and test execution during Phase 4B. Application functionality remains unmodified.

---

## 2. Defect / Finding Log

### BUG-001: Load Sample Data does not explicitly restore Grand Total label and D5 formula after Reset
- **Source Code Reference:** [src/main.ts](/src/main.ts) (Event listener for `load-sample-btn` vs `initializeSpreadJS`)
- **Reproduction Steps:**
  1. Launch the SpreadJS QA Lab application.
  2. Click the "Reset Workbook" button (clears rows 1-4).
  3. Click the "Load Sample Data" button.
- **Expected Behaviour:** Load Sample Data should fully re-initialize all sample dataset rows (1-3) as well as the Grand Total label ("Grand Total" at A5) and the SUM formula (`=SUM(D2:D4)` at D5).
- **Suspected Actual Behaviour:** The current `load-sample-btn` event listener sets cells for rows 1, 2, and 3 (`sheet.setValue(1, 0, 'Laptop')` through `sheet.setValue(3, 2, 1000)`), but does not explicitly re-write the Grand Total label at A5 or the `=SUM(D2:D4)` formula at D5. If a prior Reset cleared row 5, the grand total row may remain blank or unpopulated.
- **Proposed Severity:** Medium
- **Verification Status:** UNVERIFIED (Scheduled for Phase 4B runtime verification)

---

### BUG-002: Double initialization via DOMContentLoaded and setTimeout fallback
- **Source Code Reference:** [src/main.ts](/src/main.ts) (`window.addEventListener('DOMContentLoaded', ...)` and `if (document.readyState === 'complete'...)`)
- **Reproduction Steps:**
  1. Load the application in a standard browser environment where `DOMContentLoaded` fires normally.
  2. Observe workbook initialization calls.
- **Expected Behaviour:** `initializeSpreadJS()` should execute exactly once per page lifecycle.
- **Suspected Actual Behaviour:** Because both `window.addEventListener('DOMContentLoaded', ...)` and an immediate fallback check (`if (document.readyState === 'complete' || document.readyState === 'interactive') setTimeout(initializeSpreadJS, 50)`) are registered, if the document state is already interactive or complete when the module evaluates, `initializeSpreadJS()` might execute twice or attempt to instantiate `new GC.Spread.Sheets.Workbook(container)` over an existing container element instance.
- **Proposed Severity:** Low
- **Verification Status:** UNVERIFIED (Scheduled for Phase 4B runtime verification)

---

### BUG-003: Reset Workbook only clears a hardcoded range (A2:D5), leaving potential data outside
- **Source Code Reference:** [src/main.ts](/src/main.ts) (Event listener for `reset-btn`: `for (let r = 1; r <= 4; r++)`)
- **Reproduction Steps:**
  1. Add data or formulas in rows 6 or beyond (or columns E+).
  2. Click the "Reset Workbook" button.
- **Expected Behaviour:** Reset Workbook should clear the entire active sheet or defined active data range.
- **Suspected Actual Behaviour:** The reset event listener iterates from row `r = 1` to `4` (cells `(1,0)` to `(4,3)`), leaving any user-entered data or formulas outside rows 1–4 (or columns D+) uncleared.
- **Proposed Severity:** Low
- **Verification Status:** UNVERIFIED (Scheduled for Phase 4B runtime verification)
