# Framework Architecture

## Document Control
- **Document ID:** DOC-06-FRAMEWORK-ARCHITECTURE
- **Version:** 1.1.0
- **Author:** Hariprasath Chinnadurai
- **Document Status:** Complete (Phase 3)

---

## 1. Objective
Describe the architectural design of the SpreadJS AI-Assisted Quality Engineering Framework, including multi-layer testing, SpreadJS component API bindings, and controlled self-healing.

## 2. Architecture Components
- **Core Automation Engine:** Playwright test runner with custom fixtures.
- **SpreadJS Component API Helper:** Direct access to `GC.Spread.Sheets.Workbook` for high-performance spreadsheet validation.
- **Locator Layer:** Stable `data-testid` locators with controlled self-healing restricted to application-owned DOM elements.
- **AI Integration Layer:** Optional LLM-assisted failure analysis (Gemini SDK / MCP tools).
- **Reporting Engine:** Structured test reports mapped to the Phase 3 Requirements Traceability Matrix (RTM).

## 3. Revision History
| Version | Date | Author | Description |
| :--- | :--- | :--- | :--- |
| 1.0.0 | 2026-12-13 | Hariprasath Chinnadurai | Initial draft for Phase 1 |
| 1.1.0 | 2026-12-14 | Hariprasath Chinnadurai | Updated with Phase 3 multi-layer architecture and component API bindings |
| 1.2.0 | 2026-12-14 | Hariprasath Chinnadurai | Added reference to the Phase 5A controlled self-healing design (`docs/19-Self-Healing-Architecture.md`) |

Controlled self-healing contracts and safety boundaries are documented in [docs/19-Self-Healing-Architecture.md](./19-Self-Healing-Architecture.md). The engine is not implemented; default mode is OFF.
