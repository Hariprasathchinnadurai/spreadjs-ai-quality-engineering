# Framework Implementation: Phase 4A

## Document Control
- **Document ID:** DOC-17-FRAMEWORK-IMPLEMENTATION
- **Version:** 1.6.0
- **Author:** Hariprasath Chinnadurai
- **Document Status:** Complete (Phase 4A)

---

## 1. Overview
This document records the architecture and implementation details for Phase 4A of the SpreadJS AI-Assisted Quality Engineering Framework.

## 2. Core Components Implemented
1. **JSON Locator Repository (`framework/locators/spreadjs.locators.json`):** Acts as the single source of truth for all application shell and control locators (`heading`, `statusIndicator`, `loadSampleBtn`, `resetBtn`, `rowCountInfo`, `spreadsheetContainer`).
2. **Locator Provider (`framework/locators/LocatorProvider.ts`):** Statically imports `spreadjs.locators.json` (JSON module import) and validates every definition once at module load (type, value/role/name/level) using type guards; invalid definitions throw. `LocatorKey` is derived from the JSON (`keyof typeof locatorConfig`), so only existing keys compile. It maps definitions to Playwright `getByTestId` / `getByRole`. (An earlier draft used `fs.readFileSync` + `JSON.parse`; this was replaced.)
3. **Page Object Model (`framework/pages/SpreadJSLabPage.ts`):** Encapsulates page actions and element retrievals using `LocatorProvider`, avoiding hardcoded locators and incorporating robust web-first readiness checks.
4. **Typed Playwright Fixtures (`framework/fixtures/test.fixture.ts`):** Automatically initializes `SpreadJSLabPage`, navigates to the app root, and waits for readiness before delivering the page instance to tests.
5. **Smoke Tests (`tests/smoke/workbook.spec.ts`):** 6 comprehensive smoke tests covering application heading, spreadsheet container, action buttons, initial ready status, and UI status indicator updates for load sample data and reset workbook.

## 3. Execution History & Quality Gates
- **Initial Configuration Iteration:** Addressed TypeScript configuration nuances (`erasableSyntaxOnly`, module resolution) and Node.js JSON module loading.
- **Successful Execution:** `npx tsc --noEmit`, `npm run build`, and `npx playwright test tests/smoke/workbook.spec.ts --project=chromium` executed cleanly with 100% passing tests.

### 3.1 Phase 4A Final Closure (2026-12-14)
- **Strict TypeScript:** `"strict": true` enabled in `tsconfig.json`; no new type errors, no `any`, no unsafe casts, no weakened compiler options. Locator validation uses type guards (`isRecord`, `isLocatorRole`, `isNonEmptyString`).
- **Single source of truth:** all framework locators resolve via `LocatorProvider` from `spreadjs.locators.json`; no `getByTestId`/`getByRole` calls exist in `framework/` or `tests/smoke/` outside `LocatorProvider`. The only other direct locator use is the unmodified Playwright scaffold `tests/example.spec.ts` (outside the framework).
- **Results:** `npx tsc --noEmit` exit 0; `npm run build` exit 0; Playwright smoke 6 passed (20.9s), exit 0.
- **Performance observation (not a confirmed defect):** the production build emits a ~6.04 MB JS chunk (~1.85 MB gzip) with a Vite >500 kB chunk warning, attributable to the bundled SpreadJS library. No functional impact observed; code splitting and load-time measurement (REQ-PERF-01/02) are deferred to the performance testing phase.

### 3.2 Phase 4B Component API Adapter and Cell Interaction (2026-12-14)
- **`SpreadJSAdapter` (`framework/adapters/`):** read-only access to workbook state through the documented `GC.Spread.Sheets.findControl(host)`. `window.GC` is exposed by a dev-only bridge in `src/main.ts` (`import.meta.env.DEV`). Zero-based indexing. `getCellGeometry()` returns `Worksheet.getCellRect` (host-relative) plus a visibility flag derived from `getViewportTopRow/BottomRow/LeftColumn/RightColumn`.
- **`SpreadsheetComponent` (`framework/components/`):** `selectCell`, `editCell`, `clearCell`, `pressKey` use real Playwright mouse/keyboard input. Cell centre = host `boundingBox()` + adapter cell rect, computed per call (no hardcoded coordinates). Selection is verified with `getActiveCell()` via `expect.poll`. Editing = click, type (starts in-cell edit), Enter; clearing = click, Delete. A cell outside the visible viewport fails with a clear error (no auto-scroll yet). No `setValue`/`setFormula`/`setActiveCell` is used for interaction.
- **Fixtures:** `spreadAdapter` and `spreadsheet` added to `test.fixture.ts`.
- **Tests:** `tests/functional/workbook-state.spec.ts` (7, component API state validation) and `tests/functional/cell-operations.spec.ts` (6, mouse/keyboard interaction; TC-020, TC-006, TC-007, TC-008, TC-010 mapped approximately, plus an unmapped clear-cell test).
- **Defect found and fixed with approval:** `initializeSpreadJS()` ran twice (`DOMContentLoaded` plus the 50 ms fallback), creating two stacked workbooks in `#spreadsheet`. Real clicks hit the orphan workbook while `findControl` returned the other, so all 6 interaction tests failed. A one-line `if (spread) return;` guard was added in `src/main.ts`. This defect is not yet in `docs/18-Defect-Register.md`.
- **Results:** `npx tsc --noEmit` exit 0; `npm run build` exit 0; `cell-operations.spec.ts` 6 passed (17.3s); regression run of smoke plus workbook-state 13 passed (25.1s).
- **Limitations:** dev-server only (bridge is dev-only); no auto-scroll; visibility check uses viewport row/column bounds and the cell centre within the host; Chromium only.

### 3.3 Phase 4B.3 Formula and Recalculation Automation (2026-12-14)
- **`tests/functional/formula.spec.ts` (8 tests):** inputs changed with `SpreadsheetComponent` (real mouse and keyboard), results read with `SpreadJSAdapter`, `expect.poll` for recalculated values, no fixed delays. Covers initial D2-D4 and D5, B2 and C2 edits, B2 = 0, combined edit, keyboard entry of `=B2*C2` into E2, and formula preservation. Expected values were calculated independently (for example 3 x 50000 = 150000; D5 = 150000 + 2500 + 3000 = 155500).
- **Mapping:** TC-021/022/023/024 (initial values and formulas), TC-025 and TC-009 (B2 = 3), TC-010 (B2 = 0). Partial: C2 edit, combined edit and TC-026 (only B2 set to zero). No dedicated test case exists for keyboard formula entry. The Product cell mapping in `docs/13-Test-Case-Design.md` (TC-006) was corrected from B2 to A2.
- **`tests/functional/workbook-initialization.spec.ts` (1 test):** BUG-002 regression, see `docs/18-Defect-Register.md`. It uses a SpreadJS-internal canvas attribute (limitation) and a timer fence that runs after the app's 50 ms fallback. Verified to fail without the guard and pass with it.
- **Results:** `npx tsc --noEmit` exit 0; `npm run build` exit 0; `formula.spec.ts` 8 passed (16.1s); `workbook-initialization.spec.ts` 1 passed (3.9s, and 5 of 5 on repeat); full Chromium suite 30 passed (49.1s). No failures.

### 3.4 Phase 4B.4 Toolbar and Data Integrity (2026-12-14)
- **`tests/functional/toolbar.spec.ts` (8 tests):** edits use `SpreadsheetComponent` (mouse/keyboard), toolbar actions use the page object (`clickLoadSample`, `clickReset`, `waitForStatus`), state is read through `SpreadJSAdapter`. Each test starts from a fresh page. No fixed delays, forced interactions or component API mutations.
- **Results:** `npx tsc --noEmit` exit 0; `npm run build` exit 0; `toolbar.spec.ts` **6 passed, 2 failed, 0 blocked (21.7s)**. The 2 failures are confirmed application defects and their assertions were not weakened.
  - TC-032 / BUG-004: Reset clears A2:C5 but leaves the D2:D5 formulas, which display 0.
  - TC-035 / BUG-001: after Reset then Load Sample, A5 "Grand Total" is empty (initial vs reloaded comparison differs only in A5; D5 survives only because of BUG-004).
- **Passing:** Load Sample restores edited values (TC-031/TC-035 partial), D2:D4 formulas and values (TC-031), header row unchanged after reset, repeated loads consistent (TC-033), refresh restores the initial in-memory state (TC-036), and the BUG-003 observation (data outside A2:D5 is not cleared; reset scope undefined, so recorded as an observation).
- **Evidence:** traces captured with `--trace=on` into `test-results/` (local only); failure details are summarised in `docs/18-Defect-Register.md`. The existing config only traces on first retry and takes no screenshots, so none were produced and the config was not changed.
- **Not covered:** TC-034 (repeated reset).

### 3.5 Phase 4B.5 Defect Resolution and Regression (2026-12-14)
- **Pre-fix evidence:** original 4B.4 traces had been overwritten; the unmodified failing tests were re-run with `--trace=on` into `evidence/phase-4b5/pre-fix/` (git-ignored) before any change.
- **Application fixes (approved):** `src/main.ts` now has a shared `writeSampleData(sheet)` used by initialization and Load Sample Data (BUG-001: restores the A5 label and D5 SUM formula), and Reset uses the documented `Worksheet.clear(1, 0, 4, 4, SheetArea.viewport, StorageType.data)` (BUG-004: removes values and formulas in A2:D5, keeps styles and data outside the range, so BUG-003 behaviour is unchanged).
- **Tests added:** TC-034 repeated reset (3 resets) and a 3x Reset/Load cycle test in `toolbar.spec.ts`; no existing assertion was changed or skipped.
- **Results:** `npx tsc --noEmit` exit 0; `npm run build` exit 0; `toolbar.spec.ts` 10 passed (25.7s); full Chromium suite **40 passed, 0 failed (1.0m)**: 38 project tests (smoke 6, workbook-state 7, cell-operations 6, formula 8, workbook-initialization 1, toolbar 10) plus 2 Playwright scaffold tests (`tests/example.spec.ts`).
- **Limitations:** formatting preservation was checked once by a script, not by a committed test; dev-server only; Chromium only.

### 3.6 Phase 4B.6 Framework Quality Gate and Closure (2026-12-14)
**Review of framework and project tests (source inspection and pattern search):**
| Check | Finding |
|---|---|
| Strict TypeScript | `"strict": true`; `npx tsc --noEmit` exit 0. No `any`, `@ts-*` or non-null assertions in `framework/` or project tests; the only `as` uses are `as const`. |
| Locator single source of truth | All application-owned DOM locators resolve through `LocatorProvider` and `spreadjs.locators.json`. **Exceptions:** (1) `tests/functional/workbook-initialization.spec.ts` uses `locator('canvas[gcuielement="gcWorksheetCanvas"]')`, a SpreadJS-internal element (not application-owned, not a documented API); (2) the Playwright scaffold `tests/example.spec.ts` (outside the framework). |
| UI vs component API separation | UI actions live in `SpreadsheetComponent` and the page object; state validation is in the read-only `SpreadJSAdapter` (reads only: `getValue`, `getFormula`, `getText`, `getStyle`, `getCellRect`, viewport and active-cell getters). |
| Independent test state | Every test gets a fresh page and workbook from the fixture; no serial suites or shared state. |
| Component API mutations in tests | None (`setValue`, `setFormula`, `setActiveCell` do not appear in `framework/` or project tests). They exist only in application code (`src/main.ts`). |
| Hardcoded waits | **One exception:** `workbook-initialization.spec.ts` queues a 100 ms in-page timer so it runs after the application's 50 ms fallback initialization (a timer-ordering fence, not a polling sleep). Everything else uses web-first assertions, `expect.poll` or status waits. |
| Hardcoded coordinates | None; screen coordinates are computed from `getCellRect` and the host bounding box. Row/column indices are logical cell addresses. |
| Forced interactions | None in committed tests (diagnostic probes used during investigation were temporary scripts and were deleted). |
| Skipped tests / weakened assertions | 0 skipped (`.skip`, `.fixme`, `test.fail` not used). No assertion was relaxed after a failure; BUG-001/BUG-004 tests passed only after the application fixes. |
| Other limitations | Tests need the dev server (dev-only `window.GC` bridge). After toolbar clicks some tests read state immediately because the handlers are synchronous; the status text is awaited first. |

- **Formatting test:** one new toolbar test compares font, foreColor and backColor (documented `Worksheet.getStyle`, via new read-only `SpreadJSAdapter.getCellFormat`) of A1, D1, A2, C3, A5 and D5 before and after Reset. It guards against a vacuous comparison (header and Grand Total fonts must be set). Representative cells and three properties only; this is not complete formatting coverage.
- **Failure evidence config:** `playwright.config.ts` now sets `trace: 'retain-on-failure'` and `screenshot: 'only-on-failure'`. `test-results/`, `playwright-report/`, `blob-report/`, `dist` and `/evidence/` are git-ignored (verified with `git check-ignore`). No failure was generated to test the config; the setting is unexercised.
- **Production bridge:** `window.GC` is assigned only inside `if (import.meta.env.DEV)`. Static evidence: the production bundle `dist/assets/index-BXT09r5x.js` contains no `window.GC` reference or `window.GC=` assignment. **Runtime verification is PENDING** (not performed). Manual check: `npm run build`, then `npx vite preview --port 4173`, open `http://localhost:4173/` and evaluate `typeof window.GC` in the browser console; expected result `"undefined"`.
- **Results:** `npx tsc --noEmit` exit 0; `npm run build` exit 0 (5.02s); `npx playwright test --project=chromium` **41 passed, 0 failed, 0 skipped (1.4m)**, exit 0; `--list`: 41 tests in 7 files, exit 0. Breakdown: project tests 39 (smoke 6, workbook-state 7, cell-operations 6, formula 8, workbook-initialization 1, toolbar 11) and scaffold tests 2 (`tests/example.spec.ts`).
- **Coverage statement:** 24 of 70 designed requirement rows have PASS evidence, 3 are partial and 43 are not run or proposed (see RTM). The designed suite is not fully automated.
- **Phase 4B gate:** applicable gates passed (type check, build, regression, review with documented exceptions). Production runtime verification of the bridge is pending and is the only open item.

## 4. Revision History
| Version | Date | Author | Description |
| :--- | :--- | :--- | :--- |
| 1.0.0 | 2026-12-14 | Hariprasath Chinnadurai | Initial documentation for Phase 4A core framework and smoke tests |
| 1.1.0 | 2026-12-14 | Hariprasath Chinnadurai | Phase 4A closure: strict TypeScript, locator validation, JSON import correction, bundle-size observation |
| 1.2.0 | 2026-12-14 | Hariprasath Chinnadurai | Phase 4B: component API adapter, mouse/keyboard cell interaction, double-initialization defect fix |
| 1.3.0 | 2026-12-14 | Hariprasath Chinnadurai | Phase 4B.3: formula and recalculation tests, BUG-002 regression test |
| 1.4.0 | 2026-12-14 | Hariprasath Chinnadurai | Phase 4B.4: toolbar and data integrity tests; BUG-001 and BUG-004 confirmed, BUG-003 observation |
| 1.5.0 | 2026-12-14 | Hariprasath Chinnadurai | Phase 4B.5: BUG-001 and BUG-004 fixed and retested, TC-034 added, full regression |
| 1.6.0 | 2026-12-14 | Hariprasath Chinnadurai | Phase 4B.6: framework quality review, formatting test, failure-evidence config, production bridge static check |
