# Automation Strategy & Architecture

## Document Control
- **Document ID:** DOC-15-AUTOMATION-STRATEGY
- **Version:** 1.0.0
- **Author:** Hariprasath Chinnadurai
- **Document Status:** Complete (Phase 3)

---

## 1. Overview
This document defines the test automation architecture, multi-layer testing approach, self-healing locator policy, and CI execution constraints for the SpreadJS QA Lab.

---

## 2. Testing Layers
1. **DOM-based UI Testing:** Uses Playwright Web-First locators (`getByTestId`) targeting application-owned shell elements (`status-indicator`, `load-sample-btn`, `reset-btn`, `spreadsheet-container`).
2. **Canvas-based Pointer & Keyboard Testing:** Interacts with virtualized canvas rendering where necessary via mouse coordinate simulation and keyboard events (`page.keyboard`).
3. **SpreadJS Component API Validation:** Directly accesses the instantiated `GC.Spread.Sheets.Workbook` and `Worksheet` instances (`sheet.getValue()`, `sheet.setValue()`, `sheet.getFormula()`) in test context for lightning-fast and deterministic spreadsheet validation.
4. **Visual Regression Testing:** Uses Playwright `expect(page).toHaveScreenshot()` for baseline comparison of UI states (initial, sample data loaded, reset).
5. **Accessibility Testing:** Integrates automated accessibility audits (e.g. axe-core) to verify WCAG compliance of application controls.
6. **Performance & Security Testing:** Measures page load timing, initialization benchmarks, input sanitization (XSS and formula injection prevention), and static dependency audits.

---

## 3. Controlled Self-Healing Locator Strategy
- **Scope:** Self-healing mechanisms are strictly restricted to application-owned DOM controls identified via `data-testid` attributes (e.g., `#load-sample-btn`, `#reset-btn`).
- **Forbidden Scope:** Canvas interior cells, virtualized grid coordinates, and third-party vendor internal elements must **never** be subject to automated locator healing.
- **Assertion Safety:** Locator healing is strictly separated from assertion logic. **Never** allow locator healing to suppress business assertion failures or calculation discrepancies.

---

## 4. CI/CD Execution & Optionality
- **Optional AI & MCP Components:** MCP servers and AI assistance tools are strictly optional and must never be required for automated CI execution.
- **Environment Agnostic:** Test suites run deterministically in GitHub Actions CI across Chromium, Firefox, and WebKit without relying on interactive local services.
