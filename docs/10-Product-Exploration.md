# Product Exploration: SpreadJS QA Lab

## Document Control
- **Document ID:** DOC-10-PRODUCT-EXPLORATION
- **Version:** 1.1.0
- **Author:** Hariprasath Chinnadurai
- **Document Status:** Draft / Phase 2B Complete

---

## 1. Objective
Explore the capabilities, UI rendering model, and automation challenges of MESCIUS SpreadJS within the test automation framework.

## 2. Spreadsheet Automation Challenges
- **Virtualization & Canvas Rendering:** SpreadJS renders spreadsheet cells and grids onto an HTML5 `<canvas>` element and virtualized DOM overlays rather than standard individual HTML input elements for every cell.
- **Interactions:** Direct cell editing typically requires double-clicking the cell or sending key events, or programmatically setting values via the SpreadJS API (`sheet.setValue()` / `sheet.setFormula()`).
- **Locators:** Standard element locators (e.g. `getByRole('textbox')`) cannot directly target individual interior grid cells without addressing canvas bounding boxes or API interactions. Consequently, hybrid approaches combining UI toolbar automation (`data-testid`) and SpreadJS API verification are necessary.

## 3. Revision History
| Version | Date | Author | Description |
| :--- | :--- | :--- | :--- |
| 1.0.0 | 2026-12-13 | Hariprasath Chinnadurai | Initial draft for Phase 2A |
| 1.1.0 | 2026-12-13 | Hariprasath Chinnadurai | Expanded with Phase 2B exploratory findings |
