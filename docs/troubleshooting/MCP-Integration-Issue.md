# Troubleshooting: MCP Integration & Runtime Issues

## Document Control
- **Document ID:** DOC-TS-MCP-01
- **Version:** 1.0.0
- **Author:** Hariprasath Chinnadurai
- **Document Status:** Complete (Phase 1)

---

## 1. Observed Issues & Evidence
- **MCP Session Runtime Initialization Error:** Initial startup encountered schema and transport negotiation warnings.
- **Gemini API 429 Quota Error:** Rate-limiting observed during high-frequency AI generation requests.
- **MCP Server Tools Unavailable:** Tools initially appeared unlinked prior to proper routing discovery and server initialization.
- **Copilot Configuration Migration:** Migrated from deprecated `.vscode/mcp.json` to standardized root-level `.mcp.json`.
- **Successful Verification:** `playwright-browser_navigate` successfully navigated to `https://example.com` and reported page title `Example Domain`.

## 2. Resolution Steps
- Verified root-level `.mcp.json` syntax and stdio configuration.
- Validated tool discovery via tool search and dynamic routing.
- Confirmed fallback to native Playwright test runner when MCP services are offline.

## 3. Revision History
| Version | Date | Author | Description |
| :--- | :--- | :--- | :--- |
| 1.0.0 | 2026-12-13 | Hariprasath Chinnadurai | Initial draft for Phase 1 |
