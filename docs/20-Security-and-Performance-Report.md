# Security and Performance Report

## Document Control
- **Document ID:** DOC-20-SECURITY-PERFORMANCE
- **Version:** 1.0.0
- **Author:** Hariprasath Chinnadurai
- **Document Status:** Local Chromium focused checks complete

## 1. Scope
This report records lightweight, defensive testing of the local SpreadJS QA Lab. It is not comprehensive penetration testing or an OWASP compliance assessment.

The scope is limited to:
- harmless HTML/script-like spreadsheet inputs;
- unrelated formula and cell integrity after such input;
- unexpected external network requests;
- absence of the development-only `window.GC` bridge in Vite preview;
- observed page initialization and workbook interaction timing.

No application source was changed for this report.

## 2. Environment
- Operating system: Windows
- Browser: Chromium
- Application URL: `http://localhost:5173/`
- Preview URL: `http://127.0.0.1:4173/`
- Playwright: project Chromium
- Browser automation: no Copilot, MCP, external AI or API call
- Build: `npm run build` succeeded
- Type check: `npx tsc --noEmit` succeeded

## 3. Security Scenarios
| ID | Scenario | Actual Result |
|---|---|---|
| SEC-01 | HTML-like cell input remains literal data | PASS: `<img src=x onerror=window.__spreadjsSecurityExecuted=true>` is returned as text/value and no matching image element is created. |
| SEC-02 | Script-like cell input does not execute JavaScript | PASS: a `<script>` string is stored as cell data and no test execution flag is observed. |
| SEC-03 | Malicious-looking input does not corrupt formulas or unrelated values | PASS: entering `<b>literal</b>` and setting B2 to 3 leaves D2 = 150000, D5 = 155500, and D2/D5 formulas intact. |
| SEC-04 | Unexpected external network requests | PASS: controlled Load and Reset operations produced no external host requests. |
| SEC-05 | Development-only bridge absent in production preview | PASS: a separate Vite preview was started on port 4173 and `window.GC` returned `undefined`. |

## 4. Security Findings
- No destructive payload was used.
- No cross-site script execution or DOM image insertion was observed in the tested cell inputs.
- Workbook values and formulas remained consistent with the harmless payload test.
- The local application produced no unexpected external network requests during the controlled operations.
- The production preview did not expose `window.GC`.

These findings are limited to the tested Chromium build and local application behavior.

## 5. Performance Measurements
Performance measurements were captured on the local Windows environment. Values are observations, not SLAs or official acceptance thresholds.

### 5.1 Individual Samples
| Operation | Individual milliseconds |
|---|---:|
| Initialization and workbook readiness | 1555, 991, 884 |
| Numeric edit and formula recalculation | 443, 257, 255, 251, 290 |
| Sample data loading | 315, 311, 347 |
| Workbook reset | 132, 115, 126 |
| Repeated reset and reload cycle | 404, 384, 374, 353, 380 |

### 5.2 Summary Statistics
| Operation | Samples | Min ms | Median ms | Mean ms | Max ms |
|---|---:|---:|---:|---:|---:|
| Initialization and workbook readiness | 3 | 884 | 991 | 1143.33 | 1555 |
| Numeric edit and formula recalculation | 5 | 251 | 257 | 299.20 | 443 |
| Sample data loading | 3 | 311 | 315 | 324.33 | 347 |
| Workbook reset | 3 | 115 | 126 | 124.33 | 132 |
| Repeated reset/reload cycle | 5 | 353 | 380 | 379.00 | 404 |

The performance suite used one worker and serial test execution for the isolated operation measurements.

## 6. Proposed Future Thresholds
No official threshold is established. If product owners later define thresholds, they should be based on environment-normalized repeated runs. A possible reporting-only baseline is not a pass/fail requirement.

## 7. Evidence
- Security suite: 5 passed.
- Performance suite: 5 passed.
- Performance console output: `evidence/performance-run.log`.
- Build result: exit 0.
- Test evidence remains subject to normal Playwright trace/screenshot settings and is not a security penetration report.

## 8. Limitations
- Chromium and Windows only.
- No Firefox/WebKit scope for this phase.
- No external endpoints or destructive payloads.
- No CSP header audit or secrets scan beyond the bridge check.
- Timing measurements vary with host load and browser warmup.
- No official SLA or percentile baseline is claimed.
