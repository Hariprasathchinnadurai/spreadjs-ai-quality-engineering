# Automation Feasibility Matrix

## Document Control
- **Document ID:** DOC-12-AUTOMATION-FEASIBILITY
- **Version:** 1.0.0
- **Author:** Hariprasath Chinnadurai
- **Document Status:** Draft / Phase 2B Complete

---

## 1. Overview
This document evaluates automation feasibility across different interaction models for the SpreadJS spreadsheet component and application shell.

## 2. Feasibility Matrix
| Interaction Category | Recommended Approach | Reliability | Limitations | Locator Strategy | Flakiness Risk | Self-Healing Suitable? |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **DOM-based Controls** | Playwright Web-First Locators (`getByTestId`) | High | Limited to application shell buttons and status indicators | `data-testid="..."` | Low | No (Stable IDs) |
| **Canvas Pointer Interactions** | Playwright mouse clicks on canvas coordinates | Medium | Pixel-coordinate sensitive to viewport size | Canvas bounding box + offsets | Medium | No |
| **Keyboard Interactions** | Playwright `page.keyboard` events after cell focus | Medium | Requires precise cell focus first | Focus via API or double-click | Medium | No |
| **Component API Validation** | Direct execution of SpreadJS instance methods (`sheet.getValue()`, `sheet.getFormula()`) | Very High | Requires access to global or scoped workbook instance in test context | JS evaluation / wrapper helper | Low | No |
| **Visual Regression** | Playwright `expect(page).toHaveScreenshot()` | Medium | Sensitive to OS font rendering and sub-pixel antialiasing | Full container screenshot | Medium | No |

## 3. Revision History
| Version | Date | Author | Description |
| :--- | :--- | :--- | :--- |
| 1.0.0 | 2026-12-13 | Hariprasath Chinnadurai | Initial draft for Phase 2B |
