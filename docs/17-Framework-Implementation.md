# Framework Implementation

## Document Control
- **Document ID:** DOC-17-FRAMEWORK-IMPLEMENTATION
- **Version:** 2.1.0
- **Author:** Hariprasath Chinnadurai
- **Document Status:** Complete (Phase 5D; deterministic healing, audit reporting and page-object integration)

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

### 3.7 Phase 4C Data-Driven Automation (2026-12-14)
- **Test data:** `test-data/formula-scenarios.json` (11 scenarios, DDF-001 to DDF-011) with ID, description, requirement and test case mappings, quantity, price, optional preceding changes, expected row total and expected grand total. Expected values were calculated independently (hand calculation cross-checked with a separate script using exact integer arithmetic, not the application's formula engine).
- **Loader:** `framework/utils/TestDataLoader.ts` imports the JSON module (same mechanism as the locator repository) and validates it at runtime with type guards: required fields, types, finite numbers, non-empty descriptions and IDs, unique IDs, non-empty requirement list, well-formed preceding changes. Errors name the failing path, for example `scenarios[0] (T-001): "price" must be a finite number`. No `any`, unsafe casts or new dependencies.
- **Tests:** `tests/functional/data-driven-formula.spec.ts` generates one independent test per scenario (title `DDF-xxx [TC ids] description`, fresh workbook per test). Inputs are typed with `SpreadsheetComponent`; the adapter verifies B2, C2, D2, D5 (decimal values with `toBeCloseTo(expected, 6)`) and the unchanged formulas in D2:D5. `tests/unit/test-data-loader.spec.ts` (9 tests) covers valid data, the committed file, duplicate IDs, missing fields, wrong types, non-finite numbers, empty strings, malformed preceding changes and invalid roots.
- **Observation policy:** only inputs whose expected result is documented are scenarios (negative quantity is documented in TC-011/TC-027). Negative or non-numeric prices and other undefined inputs are not included and must first be recorded as observations.
- **How to add a scenario (no test logic change):** append an object to `scenarios` in `test-data/formula-scenarios.json` with a unique `id`, `description`, `requirements`, `testCases` (may be empty), `quantity`, `price`, `expectedRowTotal` and `expectedGrandTotal` (grand total = row total + 5500), optionally `precedingChanges` (edits applied first). Calculate the expected values independently, run `npx playwright test tests/unit/test-data-loader.spec.ts` to validate the file, then run `npx playwright test tests/functional/data-driven-formula.spec.ts --project=chromium`.
- **Results:** `npx tsc --noEmit` exit 0; `npm run build` exit 0; `data-driven-formula.spec.ts` 11 passed (28.0s); `test-data-loader.spec.ts` 9 passed (2.0s); full Chromium suite **61 passed, 0 failed, 0 skipped (1.5m)**, exit 0 (`--list`: 61 tests in 9 files).
- **New vs duplicated coverage:** new values and requirement rows (negative quantity, decimal quantity and price, large price, zero price, very large operands, sequential edits). Scenarios DDF-001, DDF-003 and DDF-008 overlap in intent with `formula.spec.ts` (TC-009, TC-010, TC-025) but use different inputs. No existing test or defect regression test was changed.
- **Limitations:** only row 2 is edited (rows 3 and 4 stay at their sample values); numeric inputs only; tolerance 1e-6 absolute for decimals; the data file is checked at test-collection time, so a malformed file fails the whole spec file; dev server and Chromium only as before.

### 3.8 Phase 4D Cross-Browser Regression and Stabilization (2026-12-14)
- **Configuration (`playwright.config.ts`):** projects `unit` (`testMatch: 'unit/**/*.spec.ts'`; pure TypeScript tests, so no page fixture, no browser launch and no dev server needed), `chromium`, `firefox` and `webkit` (each with `testIgnore: 'unit/**'`, so unit tests run once). Reporter changed from `html` to `list` plus `html` with `open: 'never'` so a failed run no longer blocks on a report server. Failure capture unchanged (`trace: 'retain-on-failure'`, `screenshot: 'only-on-failure'`); this was exercised for the first time by the WebKit failures (screenshots, traces and error contexts were produced).
- **Scaffold retirement:** `tests/example.spec.ts` was deleted (the deletion is unstaged; history stays in Git). Justification: both tests navigated to `https://playwright.dev/` (external network, not the SpreadJS application) and asserted nothing about this project, so they gave no project coverage and added a network dependency to every browser project.
- **Browser binaries:** `npx playwright install --dry-run chromium firefox webkit` reported the expected builds (chromium-1259 and headless shell, firefox-1586, webkit-2405) and all four are installed (`INSTALLATION_COMPLETE` present). No installation was needed. If missing: `npx playwright install chromium firefox webkit`.
- **Execution results (separate commands):**
| Project | Tests | Passed | Failed | Skipped | Flaky | Duration | Exit |
|---|---|---|---|---|---|---|---|
| unit | 9 | 9 | 0 | 0 | 0 | 2.0s | 0 |
| chromium | 50 | 50 | 0 | 0 | 0 | 1.6m | 0 |
| firefox (run 1) | 50 | 49 | 1 | 0 | 0 | 4.4m | 1 |
| firefox (run 2, re-run of the full project) | 50 | 50 | 0 | 0 | 0 | 4.2m | 0 |
| webkit | 50 | 23 | 27 | 0 | 0 | 4.1m | 1 |
| combined `npx playwright test` | 159 | 132 | 27 | 0 | 0 | 9.4m | 1 |
`tsc --noEmit` exit 0 and `npm run build` exit 0 were re-run after the configuration change. `npx playwright test --list`: 159 tests in 8 files (unit 9, chromium 50, firefox 50, webkit 50). Unique scenarios: 59 (9 unit + 50 browser scenarios); executions: 9 + 3 x 50 = 159. All 27 failures are WebKit; the combined run had no Firefox or Chromium failures.
- **Failure investigation:**
  1. **Firefox `formula.spec.ts` "Partial TC-025: changing B2 to 3 and C2 to 40000" (run 1): Flaky test / environment issue.** Only error: `Tearing down "context" exceeded the test timeout of 30000ms`; no assertion failed. It passed in a full re-run, in the combined run, and 24 of 24 times when `formula.spec.ts` was run in isolation with `--repeat-each=3 --workers=1` (about 6-7 s per test). Firefox with 4 workers takes about 4.3 minutes for 50 tests, which points to resource contention during context teardown (trace and screenshot capture). Not reproducible, so no change was made (no timeout increase, no retry added). The failure screenshot and trace of run 1 were overwritten by later runs; only the log survives. Recommendation: monitor; if it recurs, run Firefox with fewer workers.
  2. **WebKit, 27 failures: Browser compatibility issue.** All 27 fail at the same point with `Active cell should become (row N, column M)`: a real mouse click never changes SpreadJS's active cell. Failures are exactly the tests that use `SpreadsheetComponent` mouse/keyboard interaction (cell-operations 6, data-driven 11, formula 6, toolbar 4); all 23 tests without cell interaction pass (smoke 6, workbook-state 7, BUG-002 regression 1, formula 2, toolbar 7). Evidence: the click is delivered to the SpreadJS viewport canvas (`elementFromPoint` and a DOM listener show pointerdown, mousedown, mouseup and click with the same properties as in Chromium), but SpreadJS fires no `CellClick` or `SelectionChanged` event, takes no focus, and also ignores mouse-wheel scrolling anywhere in the grid (a scan of 54 clicks across the grid hit nothing). The same click works in Chromium (and in Firefox). A touch tap (`hasTouch` context, `touchscreen.tap`) does select the cell, so touch input is handled but mouse input is not. Device scale factor was ruled out (same result at 1 and 2). This is not a framework defect (the events arrive identically) and not an application defect (the application code does not process input). The environment is Playwright's WebKit build on Windows (user agent "Macintosh ... Version/27.2 Safari", `navigator.platform` Win32) with SpreadJS 19.2.6; the root cause inside SpreadJS/WebKit was not determined, and behaviour in real macOS Safari was not tested. No test was skipped, weakened or given a touch fallback to hide this. Evidence is stored locally in `evidence/phase-4d/` (git-ignored): run logs and, for WebKit run 1, all screenshots, traces and error contexts.
- **BUG-002 regression test:** reviewed and kept unchanged. No supported (documented) API exposes the number of workbook instances in a host (`findControl` returns one), so the SpreadJS-internal canvas selector and the 100 ms timer fence remain; the click-based interaction tests also detect the defect's effect. It passes in all three browsers.
- **Production `window.GC` bridge:** runtime verification has still NOT been executed. Only the static bundle inspection from Phase 4B.6 exists (no `window.GC` reference in the production bundle). Manual check: `npm run build`, `npx vite preview --port 4173`, then `typeof window.GC` in the browser console at `http://localhost:4173/` (expected `"undefined"`).
- **Browser compatibility matrix (tests passed / total):**
| Area | Chromium | Firefox | WebKit |
|---|---|---|---|
| Smoke (6) | 6/6 | 6/6 | 6/6 |
| Workbook state, component API reads (7) | 7/7 | 7/7 | 7/7 |
| BUG-002 regression (1) | 1/1 | 1/1 | 1/1 |
| Cell operations, mouse/keyboard (6) | 6/6 | 6/6 | 0/6 |
| Formulas (8) | 8/8 | 8/8 | 2/8 |
| Data-driven formulas (11) | 11/11 | 11/11 | 0/11 |
| Toolbar and data integrity (11) | 11/11 | 11/11 | 7/11 |
| Unit, browser-independent (9, run once) | 9/9 | n/a | n/a |
- **Phase 4D gate:** Chromium and Firefox pass; WebKit has a documented, evidenced compatibility failure for mouse-driven interaction. The core framework is stable on Chromium and Firefox; WebKit mouse-interaction coverage is **not** achieved.
- **Limitations:** WebKit result is specific to the Windows Playwright WebKit build; Firefox showed one non-reproducible teardown timeout; tests still need the dev server; the production bridge runtime check is pending.

### 3.9 Phase 5A/5B Controlled Fallback Locator Resolution (2026-12-14)
- **Metadata validation:** `LocatorProvider` now validates optional `fallbacks` arrays and `expectedIdentity` objects at module load. Unsupported locator types, malformed fallback definitions, empty identity objects, missing identity metadata for fallbacks and duplicate fallback definitions are rejected with locator-key/path-specific errors. Existing entries without healing metadata remain backward-compatible.
- **Healing engine:** `framework/healing/HealingEngine.ts` provides asynchronous resolution through `LocatorProvider.resolveAsync()`. It reads the primary uniquely, classifies missing/ambiguous/hidden/disabled primaries, evaluates only JSON-approved fallbacks, requires exactly one match and validates visible/enabled state plus expected tag, role, accessible name, test ID and exact text where configured.
- **Modes:** `OFF` performs no fallback evaluation; `OBSERVE` evaluates and reports candidates but never returns or uses a fallback; `CONTROLLED` returns exactly one validated fallback. The default and existing synchronous `get()` behaviour remain OFF/unchanged.
- **No confidence scoring:** Phase 5B candidate records include a neutral confidence value only. No confidence threshold is used for recovery. Confidence scoring is planned for Phase 5C.
- **Synthetic tests:** `tests/healing/locator-resolution.spec.ts` has 11 passing tests using `page.setContent()`: primary success, OFF missing, OBSERVE and CONTROLLED fallback success, ambiguity/missing/identity/visibility/enabled rejection, hidden primary and ambiguous primary no-healing.
- **Safety:** no action exceptions are classified as missing locator failures. Canvas interaction, assertions and business/formula state remain outside healing. The engine does not modify JSON, execute AI-generated locators or change application behavior.
- **Scope closure:** WebKit was removed from the default Playwright configuration. Historical WebKit evidence remains in `evidence/phase-4d/`; it is unresolved and outside supported scope.
- **Phase 5B verification:** `npx tsc --noEmit` exit 0; `npm run build` exit 0 (5.96s); healing suite 11 passed (9.0s), exit 0; Chromium smoke suite 6 passed (20.7s), exit 0. No complete regression suite was rerun.
- **Limitations:** healing metadata is validated but not exposed as a separate public repository API; OBSERVE has diagnostic result data but no external audit sink; action-level recovery is not integrated into `SpreadJSLabPage` in this phase; AI integration remains deferred.

### 3.10 Phase 5C Confidence Scoring Engine (2026-12-14)
- Added `framework/healing/ConfidenceScorer.ts` with deterministic 100-point scoring: approved fallback 20, accessible-name match 25, role match 20, HTML-tag match 15, unique match 10, visible and enabled 10. Default acceptance threshold: 90.
- The result includes total/max/threshold, matched/failed/missing criteria, individual contributions, mandatory-safety result, final acceptance and rejection reasons. Missing evidence receives no points.
- Added 12 browser-independent unit tests (`tests/unit/confidence-scorer.spec.ts`) covering perfect and threshold scores, missing evidence, identity/ambiguity/visibility/enabled failures, unapproved fallbacks and invalid configuration.
- Integrated the scorer into `HealingEngine`; `OBSERVE` reports the score without recovery, and `CONTROLLED` requires both the threshold and mandatory safety gates.
- The score is a deterministic heuristic, not a calibrated probability or AI prediction. AI and audit sink integration remain outside this phase.
- Verification: unit 12 passed (4.3s); healing integration 11 passed (9.3s); Chromium smoke 6 passed (20.0s); `npx tsc --noEmit` and `npm run build` passed.

### 3.11 Phase 5D Deterministic Healing Completion (2026-12-17)
- Added `framework/healing/HealingReporter.ts`, writing structured JSON audit files under `evidence/healing-audits/` with unique timestamp/test-name file names. The artifact records primary and fallback locators, primary failure, confidence breakdown, mandatory safety result, mode, decision, recovery outcome and action execution.
- Integrated `HEALING_MODE` parsing and healed Load/Reset button actions in `SpreadJSLabPage`. OFF uses primary execution; OBSERVE evaluates and reports no action; CONTROLLED requires a single safe scored fallback and executes it once.
- Added `tests/healing/healing-demo.spec.ts` for primary, OFF, OBSERVE, controlled, wrong identity, multiple candidates, audit evidence and actual SpreadJS state assertions. It passed in the 20-test healing directory run.
- Added npm scripts: `test:unit`, `test:healing`, `test:smoke`, `report`.
- Verification: `npx tsc --noEmit` exit 0; `npm run build` exit 0 (7.90s); unit 12 passed (2.9s); healing 20 passed (15.0s); smoke 6 passed (19.2s). `git diff --check` clean.
- Remaining limitations: no AI integration, no spreadsheet canvas healing, no audit sink outside local JSON artifacts, no automatic repository changes and no complete regression rerun.

### 3.12 Visual Regression (Phase Prompt 025)
- Added Chromium-only `tests/visual/spreadsheet-visual.spec.ts` with five scenarios: initial `.qa-app`, header/sample formatting, numeric-cell edit, reset and reload.
- Uses viewport 1280x720, device scale factor 1, light color scheme, reduced motion, disabled screenshot animations and document-font readiness. Screenshots target the app or spreadsheet region without masks or large tolerances.
- Added opt-in DOM difference probe (`VISUAL_DIFFERENCE_PROBE=1`) that changes the heading and compares against the initial baseline. It is skipped normally and never updates snapshots.
- Scripts: `npm run test:visual` for comparison; `npm run test:visual:update` for baseline creation.
- Actual result: `npx tsc --noEmit` passed. Baseline generation and comparison were blocked: 5 failed and 1 skipped because `http://localhost:5173/` returned `ERR_CONNECTION_REFUSED`; no baselines or genuine visual-difference evidence were generated. The Vite server was not restarted.
- Baselines will be Chromium OS/browser-specific under `tests/visual/spreadsheet-visual.spec.ts-snapshots/` when run in the matching environment.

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
| 1.7.0 | 2026-12-14 | Hariprasath Chinnadurai | Phase 4C: JSON-driven formula scenarios, typed validated data loader, loader validation tests |
| 1.8.0 | 2026-12-14 | Hariprasath Chinnadurai | Phase 4D: unit and per-browser Playwright projects, scaffold retired, cross-browser results, WebKit mouse-input compatibility finding |
| 1.9.0 | 2026-12-14 | Hariprasath Chinnadurai | Phase 5A/5B: controlled fallback resolution contracts, JSON metadata validation, synthetic healing tests |
| 2.0.0 | 2026-12-14 | Hariprasath Chinnadurai | Phase 5C: deterministic fallback confidence scoring and unit/browser integration tests |
| 2.1.0 | 2026-12-17 | Hariprasath Chinnadurai | Phase 5D: page-object healing integration, audit reporting and focused demos |
| 2.2.0 | 2026-12-17 | Hariprasath Chinnadurai | Phase Prompt 025: Chromium visual regression suite implemented; baseline generation blocked by unavailable dev server |
| 2.1.0 | 2026-12-17 | Hariprasath Chinnadurai | Phase 5D: audit reporting and Load/Reset page-object healing integration |
