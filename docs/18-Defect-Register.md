# Defect Register: SpreadJS QA Lab

## Document Control
- **Document ID:** DOC-18-DEFECT-REGISTER
- **Version:** 1.4.0
- **Author:** Hariprasath Chinnadurai
- **Document Status:** BUG-001, BUG-002 and BUG-004 fixed and retested; BUG-003 remains an observation; WEBKIT-001 unresolved and outside supported scope

---

## 1. Overview
This register records static and runtime findings, fixes and observations for the QA Lab. Historical findings and execution evidence are retained.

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

#### BUG-001 Runtime Verification (Phase 4B.4)
- **Status:** CONFIRMED (partially different from the static hypothesis); NOT FIXED (fix requires owner approval). The original static finding above is preserved.
- **Reproduction:** open the app; click Reset Workbook; click Load Sample Data. Test: `tests/functional/toolbar.spec.ts` > "TC-035 / BUG-001".
- **Initial state vs reset-and-reload state (A1:D5):** identical except **A5**. Initial A5 = "Grand Total"; after Reset then Load Sample A5 is empty (`null`).
- **Expected:** TC-035/REQ-DATA-05: sample data and formulas restore correctly, including the Grand Total label.
- **Actual:** only the A5 "Grand Total" label is lost. D5 keeps its `SUM(D2:D4)` formula and recalculates to 105500, but only because Reset does not remove the D-column formulas (see BUG-004). The static hypothesis that the D5 formula would be missing was therefore not reproduced; if BUG-004 is fixed without also restoring D5 in Load Sample, the D5 formula would be lost too, so fix both together.
- **Evidence:** failing soft assertion "A5 Grand Total label": Expected "Grand Total", Received null; "full dataset" diff shows only the A5 row. Playwright traces were captured with `--trace=on` under `test-results/functional-toolbar-SpreadJ-26767-e-complete-original-dataset-chromium/trace.zip` (local, not committed). No screenshots were captured.
- **Severity:** Medium (confirmed; user-visible loss of a label in the sample dataset after a normal Reset/Load sequence, no data corruption).

#### BUG-001 Fix and Retest (Phase 4B.5)
- **Initial failure (preserved above):** A5 empty after Reset then Load Sample (soft assertions "A5 Grand Total label" and "full dataset" failed; initial run 6 passed, 2 failed).
- **Fix (approved):** the sample dataset writes were extracted into one shared function `writeSampleData(sheet)` in `src/main.ts`, used by both workbook initialization and Load Sample Data. It writes rows 2-4 (values and `B*C` formulas), the A5 "Grand Total" label and the D5 `SUM(D2:D4)` formula. Initialization output is unchanged.
- **Retest:** `tests/functional/toolbar.spec.ts` "TC-035 / BUG-001" now passes with unchanged assertions (A5 label, D5 formula, D5 = 105500, full A1:D5 equal to the initial state, formulas equal), plus a new test running 3 Reset then Load cycles, each restoring the complete dataset. Toolbar suite: 10 passed (25.7s); full Chromium regression: 40 passed (1.0m).
- **Status:** FIXED AND RETESTED.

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

#### BUG-002 Runtime Verification and Resolution (Phase 4B.2 / 4B.3)
- **Status:** FIXED AND VERIFIED (original static finding above is preserved unchanged).
- **Runtime reproduction:** with the dev server running, `initializeSpreadJS()` executed twice (once from `DOMContentLoaded`, once from the 50 ms `setTimeout` fallback). Two SpreadJS workbooks were created in the same `#spreadsheet` host and rendered stacked (visible in a screenshot captured during diagnosis; that screenshot was a temporary file and was not retained, so no screenshot or trace artifact is attached to this register). The host contained 2 worksheet viewport canvases instead of 1.
- **Root cause:** no re-entrancy guard in `initializeSpreadJS()`; the `DOMContentLoaded` listener and the `readyState` fallback both call it. `GC.Spread.Sheets.findControl(host)` returned the lower workbook, while real mouse clicks at its reported cell coordinates hit the upper, orphan workbook.
- **Impact:** real user/automation clicks did not change the active cell (the visible UI showed two grids). Initial failing run: `tests/functional/cell-operations.spec.ts` 6 of 6 failed (active cell stayed at A1). Sample data was not corrupted.
- **Severity reassessment:** Low -> **Medium**. Rationale: a duplicated, partly non-interactive grid is user-visible and blocked all real-input interaction, but there is no data loss and the primary workbook still renders correctly.
- **Fix (approved by the project owner):** one-line guard `if (spread) return;` at the start of `initializeSpreadJS()` in `src/main.ts`.
- **Retest:** `cell-operations.spec.ts` 6 passed (17.3s); regression run of smoke plus workbook-state 13 passed (25.1s). A full Chromium run after Phase 4B.3 passed 30 of 30 (49.1s).
- **Dedicated regression test:** `tests/functional/workbook-initialization.spec.ts` asserts exactly one worksheet viewport canvas in the host (after a timer fence that runs after the 50 ms fallback) and `getSheetCount() === 1`. Verified to fail without the guard (Expected 1, Received 2) and to pass with it (5 of 5 repeats). **Limitation:** the canvas attribute `gcuielement="gcWorksheetCanvas"` is SpreadJS-internal DOM, not a documented API, so the check depends on the SpreadJS 19.x rendering structure.
- **Verification Status:** VERIFIED (fixed; regression test in place)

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

#### BUG-003 Runtime Verification (Phase 4B.4)
- **Status:** REPRODUCED AS BEHAVIOUR; RECLASSIFIED as an **observation (undefined reset scope)**, not a confirmed requirement violation. The original static finding above is preserved.
- **Reasoning:** TC-032 documents the reset scope as "All data cells (rows 1-4)", i.e. zero-based rows 1-4 = A2:D5, which is exactly what the code targets. No requirement defines behaviour for cells outside that range.
- **Reproduction:** type text into E2 and A7 with the keyboard; click Reset Workbook. Test: `tests/functional/toolbar.spec.ts` > "Observation BUG-003" (passes, characterizes actual behaviour).
- **Actual:** E2 ("Outside") and A7 ("Below") are not cleared by Reset Workbook; the A2:D5 range itself is handled (see BUG-004 for its formulas).
- **Severity / action:** Low, pending a product decision on whether "Reset Workbook" means the sample range or the whole sheet. If the whole sheet is intended, a requirement and a test case must be added first.

---

### BUG-004: Reset Workbook leaves the D2:D5 formulas in place, so the Total cells show 0 instead of being cleared
- **Source Code Reference:** [src/main.ts](/src/main.ts) (Event listener for `reset-btn` calls `sheet.setValue(r, 3, null)` on formula cells)
- **Reproduction Steps:**
  1. Launch the application (sample data and formulas present).
  2. Click "Reset Workbook".
  3. Read D2:D5 (value, formula, text) through the component API or inspect the grid.
- **Expected Behaviour:** TC-032 / REQ-DATA-02: all data cells in rows 1-4 (A2:D5) are cleared, so D2:D5 are empty.
- **Actual Behaviour:** A2:C5 are empty, but D2:D5 keep their formulas (`B2*C2`, `B3*C3`, `B4*C4`, `SUM(D2:D4)`), evaluate to 0 and display "0".
- **Evidence:** test `tests/functional/toolbar.spec.ts` > "TC-032 / BUG-004" fails on the "D2:D5 values" soft assertion (expected four `null` rows, received `0`) and the "D2:D5 formulas" soft assertion (expected `null`, received the four formulas); the "input cells A2:C5" assertion passes. Trace: `test-results/functional-toolbar-SpreadJ-ec381-documented-data-range-A2-D5-chromium/trace.zip` (local, not committed). No screenshots were captured.
- **Severity:** Low (cosmetic/state inconsistency against a documented expectation; no data loss). Confirmed requirement deviation.
- **Verification Status:** CONFIRMED, NOT FIXED (fix requires owner approval). Interacts with BUG-001: see its note.

#### BUG-004 Fix and Retest (Phase 4B.5)
- **Initial failure (preserved above):** D2:D5 values `0` instead of empty and formulas still present (soft assertions "D2:D5 values" and "D2:D5 formulas" failed).
- **Root cause:** the Reset handler called `setValue(row, 3, null)`, which empties the value but does not remove the formula, so the formulas kept evaluating to 0.
- **Fix (approved):** Reset now calls the documented `Worksheet.clear(1, 0, 4, 4, SheetArea.viewport, StorageType.data)`, clearing values and formulas in A2:D5. Data-only clearing keeps cell styles, headers A1:D1 and cells outside A2:D5 (BUG-003 behaviour deliberately unchanged).
- **Retest:** "TC-032 / BUG-004" passes with unchanged assertions; the header test and the BUG-003 observation test still pass; new TC-034 test (3 consecutive resets) passes. A one-off script check (not a committed test) confirmed that the font and colours of A1, D1, A5, D5 are identical before and after Reset. Toolbar suite 10 passed; full Chromium regression 40 passed.
- **Status:** FIXED AND RETESTED. Formatting preservation is verified by the one-off check only; there is no committed formatting test.

---

### Pre-fix evidence (Phase 4B.5)
The traces from the original Phase 4B.4 failures were overwritten by a later plain test run (only `error-context.md` files survived). They were NOT recoverable. Before any code change the two failing tests were re-run unmodified with `--trace=on`, and stored outside `test-results/` in `evidence/phase-4b5/pre-fix/` (git-ignored, local only):
- `toolbar-pre-fix-run.log` (run summary: 6 passed, 2 failed, 29.4s) and one `trace.zip` per toolbar test under `test-results/`, including the failing BUG-001 and BUG-004 tests.
- `prior-run-BUG-001-error-context.md` and `prior-run-BUG-004-error-context.md` (the surviving error contexts from the earlier run).
The re-captured traces are labelled as such and are not the original 4B.4 traces. No screenshots exist.

---

## 3. Browser Compatibility Finding

### WEBKIT-001: SpreadJS mouse interaction is not functional in the Playwright WebKit build on Windows
- **Status:** UNRESOLVED; outside the revised supported-browser scope as of Phase 5A. Not fixed and not marked passed.
- **Historical evidence:** Phase 4D WebKit run: 23/50 passed, 27/50 failed, 0 skipped. The 27 failures were all mouse/keyboard-driven cell interactions; clicks reached the worksheet canvas but SpreadJS did not respond. Touch input selected cells. Chromium passed 50/50 and Firefox ultimately passed 50/50 after one non-reproducible context teardown timeout.
- **Classification:** Browser compatibility issue involving SpreadJS 19.2.6 and Playwright's Windows WebKit build. Real macOS Safari behaviour was not tested; root cause remains undetermined.
- **Evidence location:** historical logs, screenshots and traces are preserved locally under `evidence/phase-4d/` and are git-ignored. These are historical results; the project does not claim WebKit support or a fix.
- **Scope decision:** the project owner excluded WebKit from supported/default browser testing. The Playwright default projects now include `unit`, `chromium`, and `firefox` only. WebKit may be re-evaluated if the supported-browser scope changes.
- **Verification status:** unresolved / out of scope (historical failure retained).
