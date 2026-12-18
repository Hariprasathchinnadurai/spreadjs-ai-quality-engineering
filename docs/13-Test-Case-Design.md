# Test Case Design: SpreadJS QA Lab

## Document Control
- **Document ID:** DOC-13-TEST-CASE-DESIGN
- **Version:** 1.1.0
- **Author:** Hariprasath Chinnadurai
- **Document Status:** Complete (Phase 3)

---

## 1. Overview
This document specifies the formal test cases (70 total scenarios) covering the SpreadJS QA Lab application across functional, formula, boundary, performance, accessibility, visual regression, security, and compatibility dimensions. An initial automation suite of 25 high-value tests is prioritized.

---

## 2. Test Case Inventory (TC-001 to TC-070)

### Workbook & Worksheet (REQ-WB-01 to REQ-WB-05)
| Test ID | Requirement ID | Risk ID | Title | Priority | Preconditions | Test Data | Execution Steps | Expected Result | Test Type | Automation Feasibility | Recommended Layer | Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| TC-001 | REQ-WB-01 | RSK-01 | Workbook Initialization on Launch | High | App loaded in browser | N/A | 1. Navigate to app URL<br>2. Wait for DOM load | SpreadJS workbook renders successfully with 1 worksheet | Functional | High | Component API / DOM | NOT RUN |
| TC-002 | REQ-WB-02 | RSK-02 | Active Worksheet Title Verification | High | Workbook initialized | Sheet name: "Sales Data" | Query active sheet name via API | Active sheet title equals "Sales Data" | Functional | Very High | Component API | NOT RUN |
| TC-003 | REQ-WB-03 | RSK-03 | Column Header Styling and Labels | Medium | Workbook initialized | Headers: Product, Quantity, Price, Total | Inspect sheet column headers and header styling | Headers display correct text and blue background style | UI / Visual | High | DOM / Visual | NOT RUN |
| TC-004 | REQ-WB-04 | RSK-03 | Row Header Display | Low | Workbook initialized | Row headers visible | Inspect grid area row headers | Row headers are displayed correctly | UI | High | DOM | NOT RUN |
| TC-005 | REQ-WB-05 | RSK-02 | Single Sheet Count Restriction | Low | Workbook initialized | sheetCount: 1 | Check workbook sheet count | Workbook contains exactly 1 sheet | Functional | Very High | Component API | NOT RUN |

### Cell Operations (REQ-CELL-01 to REQ-CELL-15)
| Test ID | Requirement ID | Risk ID | Title | Priority | Preconditions | Test Data | Execution Steps | Expected Result | Test Type | Automation Feasibility | Recommended Layer | Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| TC-006 | REQ-CELL-01 | RSK-01 | Set String Value in Cell | High | Workbook initialized | Cell A2 (Product), Value: "Laptop" | Set value via API and read back | Cell A2 returns "Laptop" | Functional | Very High | Component API | NOT RUN |
| TC-007 | REQ-CELL-02 | RSK-01 | Set Numeric Quantity in Cell | High | Workbook initialized | Cell B2, Value: 3 | Set numeric value and read back | Cell B2 returns numeric 3 | Functional | Very High | Component API | NOT RUN |
| TC-008 | REQ-CELL-03 | RSK-01 | Set Numeric Price in Cell | High | Workbook initialized | Cell C2, Value: 50000 | Set numeric price and read back | Cell C2 returns numeric 50000 | Functional | Very High | Component API | NOT RUN |
| TC-009 | REQ-CELL-04 | RSK-04 | Update Quantity and Check Row Total | High | Workbook initialized | B2: 3, C2: 50000 | Set B2=3, C2=50000, read D2 | D2 evaluates to 150000 | Functional | Very High | Component API | NOT RUN |
| TC-010 | REQ-CELL-05 | RSK-04 | Enter Zero Quantity | Medium | Workbook initialized | B2: 0, C2: 50000 | Set B2=0, read D2 | D2 evaluates to 0 | Boundary | Very High | Component API | NOT RUN |
| TC-011 | REQ-CELL-06 | RSK-04 | Enter Negative Quantity | Medium | Workbook initialized | B2: -2, C2: 50000 | Set B2=-2, read D2 | D2 evaluates to -100000 | Boundary | Very High | Component API | NOT RUN |
| TC-012 | REQ-CELL-07 | RSK-04 | Enter Decimal Quantity | Medium | Workbook initialized | B2: 2.5, C2: 1000 | Set B2=2.5, read D2 | D2 evaluates to 2500 | Boundary | Very High | Component API | NOT RUN |
| TC-013 | REQ-CELL-08 | RSK-04 | Enter Non-Numeric Quantity | Medium | Workbook initialized | B2: "abc", C2: 50000 | Set B2="abc", read D2 | D2 evaluates to `#VALUE!` error | Boundary | Very High | Component API | NOT RUN |
| TC-014 | REQ-CELL-09 | RSK-04 | Clear Quantity Cell | Medium | Workbook initialized | B2: null | Set B2=null, read D2 | D2 evaluates to 0 (treated as blank) | Boundary | Very High | Component API | NOT RUN |
| TC-015 | REQ-CELL-10 | RSK-01 | Set Product Name with Special Characters | Low | Workbook initialized | Cell A2, Value: "Laptop-Pro & Co." | Set value and read back | Cell returns exact string with special characters | Functional | Very High | Component API | NOT RUN |
| TC-016 | REQ-CELL-11 | RSK-01 | Set Extremely Long Product Name | Low | Workbook initialized | Cell A2, Value: [1000 chars] | Set long string and read back | Cell handles string without crashing UI | Boundary | High | Component API | NOT RUN |
| TC-017 | REQ-CELL-12 | RSK-04 | Set Large Numeric Price | Medium | Workbook initialized | C2: 999999999 | Set large price and read back | Cell stores and calculates correctly | Boundary | Very High | Component API | NOT RUN |
| TC-018 | REQ-CELL-13 | RSK-04 | Set Scientific Notation Number | Low | Workbook initialized | C2: 1e5 | Set scientific notation | Cell parses and stores numeric 100000 | Functional | Very High | Component API | NOT RUN |
| TC-019 | REQ-CELL-14 | RSK-01 | Cell Formatting Check | Low | Workbook initialized | Currency / Number format | Inspect cell style | Cells render standard text/number formats | UI | Medium | Component API / DOM | NOT RUN |
| TC-020 | REQ-CELL-15 | RSK-01 | Cell Selection and Focus | Low | Workbook initialized | Cell B2 | Click or set active cell B2 | Cell B2 becomes active cell | UI | Medium | Canvas / API | NOT RUN |

### Formula Calculations (REQ-FORM-01 to REQ-FORM-10)
| Test ID | Requirement ID | Risk ID | Title | Priority | Preconditions | Test Data | Execution Steps | Expected Result | Test Type | Automation Feasibility | Recommended Layer | Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| TC-021 | REQ-FORM-01 | RSK-04 | Multiplication Formula Evaluation (D2) | High | Workbook with sample data | `=B2*C2` | Read formula and evaluated value of D2 | Formula is `=B2*C2`, value is 100000 | Functional | Very High | Component API | NOT RUN |
| TC-022 | REQ-FORM-02 | RSK-04 | Multiplication Formula Evaluation (D3) | High | Workbook with sample data | `=B3*C3` | Read formula and evaluated value of D3 | Formula is `=B3*C3`, value is 2500 | Functional | Very High | Component API | NOT RUN |
| TC-023 | REQ-FORM-03 | RSK-04 | Multiplication Formula Evaluation (D4) | High | Workbook with sample data | `=B4*C4` | Read formula and evaluated value of D4 | Formula is `=B4*C4`, value is 3000 | Functional | Very High | Component API | NOT RUN |
| TC-024 | REQ-FORM-04 | RSK-04 | Grand Total SUM Formula Evaluation (D5) | High | Workbook with sample data | `=SUM(D2:D4)` | Read formula and evaluated value of D5 | Formula is `=SUM(D2:D4)`, value is 105500 | Functional | Very High | Component API | NOT RUN |
| TC-025 | REQ-FORM-05 | RSK-04 | Automatic Recalculation on Cell Update | High | Workbook initialized | Update B2 from 2 to 3 | Set B2=3, read D2 and D5 | D2 updates to 150000, D5 updates to 155500 | Functional | Very High | Component API | NOT RUN |
| TC-026 | REQ-FORM-06 | RSK-04 | SUM Formula with Zero Values | Medium | Workbook initialized | Set all quantities to 0 | Set quantities=0, read D5 | D5 grand total evaluates to 0 | Boundary | Very High | Component API | NOT RUN |
| TC-027 | REQ-FORM-07 | RSK-04 | SUM Formula with Negative Values | Medium | Workbook initialized | Set B2 quantity to -2 | Set B2=-2, read D5 | D5 grand total recalculates accurately including negatives | Boundary | Very High | Component API | NOT RUN |
| TC-028 | REQ-FORM-08 | RSK-04 | Division by Zero Error Handling | Medium | Workbook initialized | Formula `=B2/0` | Set formula `=B2/0`, read value | Cell evaluates to `#DIV/0!` error | Boundary | Very High | Component API | NOT RUN |
| TC-029 | REQ-FORM-09 | RSK-04 | Circular Reference Detection | Low | Workbook initialized | Formula `=D2` in D2 | Set circular formula, evaluate | SpreadJS detects or handles circular reference gracefully | Functional | High | Component API | NOT RUN |
| TC-030 | REQ-FORM-10 | RSK-04 | Unknown Function Formula Error | Low | Workbook initialized | Formula `=UNKNOWNFUNC(1)` | Set invalid formula, evaluate | Cell evaluates to `#NAME?` error | Functional | Very High | Component API | NOT RUN |

### Data Integrity & Operations (REQ-DATA-01 to REQ-DATA-10)
| Test ID | Requirement ID | Risk ID | Title | Priority | Preconditions | Test Data | Execution Steps | Expected Result | Test Type | Automation Feasibility | Recommended Layer | Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| TC-031 | REQ-DATA-01 | RSK-05 | Load Sample Data Button Functionality | High | App launched | Click "Load Sample Data" | Click load sample button | Sheet populated with sample data and status updates | Functional | High | DOM + API | NOT RUN |
| TC-032 | REQ-DATA-02 | RSK-05 | Reset Workbook Button Functionality | High | Sample data loaded | Click "Reset Workbook" | Click reset button | All data cells (rows 1-4) cleared and status updates | Functional | High | DOM + API | NOT RUN |
| TC-033 | REQ-DATA-03 | RSK-05 | Repeated Load Sample Data Consistency | Medium | Workbook reset | Click load sample twice | Click load sample twice sequentially | State remains consistent without duplicate rows | Functional | High | DOM + API | NOT RUN |
| TC-034 | REQ-DATA-04 | RSK-05 | Repeated Reset Workbook Consistency | Medium | Workbook loaded | Click reset twice | Click reset twice sequentially | Sheet remains cleanly cleared | Functional | High | DOM + API | NOT RUN |
| TC-035 | REQ-DATA-05 | RSK-05 | Load Sample After Reset Verification | High | Workbook reset | Click load sample after reset | Click reset, then click load sample | Sample data and formulas restore correctly | Functional | High | DOM + API | NOT RUN |
| TC-036 | REQ-DATA-06 | RSK-05 | State Reset on Browser Page Refresh | Medium | Sample data loaded | Browser refresh | Refresh page (F5) | Workbook resets to initial loaded state | Functional | Medium | DOM | NOT RUN |
| TC-037 | REQ-DATA-07 | RSK-05 | Concurrent API State Modification | Low | Workbook initialized | Programmatic batch updates | Apply batch setValue calls | All values update without race conditions | Functional | Very High | Component API | NOT RUN |
| TC-038 | REQ-DATA-08 | RSK-05 | Undo/Redo Operation Support | Low | Workbook initialized | Edit cell, trigger undo | Perform edit and undo action | Cell reverts to previous value (if supported) | Functional | Medium | Component API | PROPOSED |
| TC-039 | REQ-DATA-09 | RSK-05 | Data Export to JSON Format | Low | Workbook loaded | Export workbook JSON | Execute `spread.toJSON()` | Returns valid JSON representation of workbook | Functional | High | Component API | PROPOSED |
| TC-040 | REQ-DATA-10 | RSK-05 | Data Import from JSON Format | Low | Valid JSON object | Import workbook JSON | Execute `spread.fromJSON(json)` | Workbook restores exact state from JSON | Functional | High | Component API | PROPOSED |

### Application UI & Controls (REQ-UI-01 to REQ-UI-10)
| Test ID | Requirement ID | Risk ID | Title | Priority | Preconditions | Test Data | Execution Steps | Expected Result | Test Type | Automation Feasibility | Recommended Layer | Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| TC-041 | REQ-UI-01 | RSK-06 | Header Title and Subtitle Rendering | High | App launched | Header text | Inspect header DOM elements | Header displays "SpreadJS QA Lab" and subtitle | UI | High | DOM (`getByTestId`) | NOT RUN |
| TC-042 | REQ-UI-02 | RSK-06 | Status Indicator Initialization Text | High | App launched | Initial status text | Inspect `#status-indicator` text | Displays initialization/ready status | UI | High | DOM (`getByTestId`) | NOT RUN |
| TC-043 | REQ-UI-03 | RSK-06 | Status Indicator CSS Ready Class | High | App launched | `.ready` class | Check `#status-indicator` classes | `.ready` class is present when initialized | UI | High | DOM (`getByTestId`) | NOT RUN |
| TC-044 | REQ-UI-04 | RSK-06 | Load Sample Button `data-testid` | High | App launched | `data-testid="load-sample-btn"` | Query button by test ID | Button is found uniquely | UI | High | DOM (`getByTestId`) | NOT RUN |
| TC-045 | REQ-UI-05 | RSK-06 | Reset Button `data-testid` | High | App launched | `data-testid="reset-btn"` | Query button by test ID | Button is found uniquely | UI | High | DOM (`getByTestId`) | NOT RUN |
| TC-046 | REQ-UI-06 | RSK-06 | Spreadsheet Container `data-testid` | High | App launched | `data-testid="spreadsheet-container"` | Query container by test ID | Container is found uniquely | UI | High | DOM (`getByTestId`) | NOT RUN |
| TC-047 | REQ-UI-07 | RSK-06 | Row Count Info Display | Medium | App launched | Text: "Active Sheet: Sales Data" | Inspect `#row-count-info` text | Displays correct active sheet info | UI | High | DOM (`getByTestId`) | NOT RUN |
| TC-048 | REQ-UI-08 | RSK-06 | Responsive Layout on Window Resize | Medium | App launched | Resize viewport to 800x600 | Resize window and check container | Spreadsheet container adjusts without overflow | UI | Medium | DOM / Viewport | NOT RUN |
| TC-049 | REQ-UI-09 | RSK-06 | Button Hover and Active States | Low | App launched | Mouse hover | Hover over load sample button | Button styling updates on hover | UI | Medium | DOM | NOT RUN |
| TC-050 | REQ-UI-10 | RSK-06 | Keyboard Navigation on Toolbar Buttons | Low | App launched | Tab key navigation | Tab through toolbar buttons | Focus ring is visible on active button | Accessibility | High | DOM / Keyboard | NOT RUN |

### Browser Compatibility & Environment (REQ-COMP-01 to REQ-COMP-05)
| Test ID | Requirement ID | Risk ID | Title | Priority | Preconditions | Test Data | Execution Steps | Expected Result | Test Type | Automation Feasibility | Recommended Layer | Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| TC-051 | REQ-COMP-01 | RSK-07 | Chromium Execution Compatibility | High | Playwright configured | Chromium browser | Run tests in Chromium | App renders and executes successfully | Compatibility | High | DOM / API | NOT RUN |
| TC-052 | REQ-COMP-02 | RSK-07 | Firefox Execution Compatibility | High | Playwright configured | Firefox browser | Run tests in Firefox | App renders and executes successfully | Compatibility | High | DOM / API | NOT RUN |
| TC-053 | REQ-COMP-03 | RSK-07 | WebKit Execution Compatibility | High | Playwright configured | WebKit browser | Run tests in WebKit | App renders and executes successfully | Compatibility | High | DOM / API | NOT RUN |
| TC-054 | REQ-COMP-04 | RSK-07 | Mobile Viewport Emulation (Pixel 5) | Medium | Playwright configured | Mobile viewport | Emulate mobile device viewport | UI adapts and container remains visible | Compatibility | High | DOM / Viewport | NOT RUN |
| TC-055 | REQ-COMP-05 | RSK-07 | Tablet Viewport Emulation (iPad) | Medium | Playwright configured | Tablet viewport | Emulate tablet viewport | UI renders correctly | Compatibility | High | DOM / Viewport | NOT RUN |

### Performance & Load (REQ-PERF-01 to REQ-PERF-05)
| Test ID | Requirement ID | Risk ID | Title | Priority | Preconditions | Test Data | Execution Steps | Expected Result | Test Type | Automation Feasibility | Recommended Layer | Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| TC-056 | REQ-PERF-01 | RSK-08 | Initial Page Load Performance | Medium | Server running | Network timing | Measure DOMContentLoaded time | Page loads under 2 seconds | Performance | High | DOM / Performance API | NOT RUN |
| TC-057 | REQ-PERF-02 | RSK-08 | SpreadJS Initialization Time | Medium | App launched | Initialization timestamp | Measure time from load to ready status | SpreadJS initializes under 1 second | Performance | High | Component API | NOT RUN |
| TC-058 | REQ-PERF-03 | RSK-08 | Bulk Cell Update Performance (100 cells) | Low | Workbook initialized | 100 cell updates | Set values for 100 cells in loop, measure time | Completes under 500ms | Performance | High | Component API | NOT RUN |
| TC-059 | REQ-PERF-04 | RSK-08 | Large Dataset Rendering (1,000 rows) | Low | Workbook initialized | 1,000 rows x 5 cols | Populate 1,000 rows, measure render time | Canvas virtualizes and renders smoothly | Performance | Medium | Component API | PROPOSED |
| TC-060 | REQ-PERF-05 | RSK-08 | Rapid Click Stress Test (Load/Reset 50x) | Low | App launched | 50 click iterations | Rapidly click load sample and reset 50 times | App does not crash or leak memory | Performance | High | DOM Automation | NOT RUN |

### Application Security (REQ-SEC-01 to REQ-SEC-05)
| Test ID | Requirement ID | Risk ID | Title | Priority | Preconditions | Test Data | Execution Steps | Expected Result | Test Type | Automation Feasibility | Recommended Layer | Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| TC-061 | REQ-SEC-01 | RSK-09 | XSS Injection in Product Name Cell | High | Workbook initialized | Payload: `<script>alert(1)</script>` | Set cell A2 to XSS payload, read back | Payload is treated as literal text, not executed | Security | High | Component API | NOT RUN |
| TC-062 | REQ-SEC-02 | RSK-09 | Formula Injection (CSV/DDE Injection) | High | Workbook initialized | Payload: `=HYPERLINK("http://malicious.com","Click")` | Set cell formula to malicious payload | Evaluated securely without remote execution | Security | High | Component API | NOT RUN |
| TC-063 | REQ-SEC-03 | RSK-09 | Content Security Policy (CSP) Header Check | Medium | App launched | CSP headers | Inspect response headers for CSP | Appropriate CSP headers present | Security | High | Network / API | NOT RUN |
| TC-064 | REQ-SEC-04 | RSK-09 | No Exposed Secrets in Client Bundle | High | Build output | Build assets (`dist/`) | Scan build bundle for keys or credentials | 0 sensitive keys or credentials found | Security | High | Static Analysis | NOT RUN |
| TC-065 | REQ-SEC-05 | RSK-09 | Safe Dependency Vulnerability Audit | High | `package.json` | `npm audit` | Run npm audit on dependencies | 0 critical vulnerabilities | Security | High | CLI / CI | NOT RUN |

### Accessibility & Visual Regression (REQ-ACC-01 to REQ-ACC-05, REQ-VIS-01 to REQ-VIS-05)
| Test ID | Requirement ID | Risk ID | Title | Priority | Preconditions | Test Data | Execution Steps | Expected Result | Test Type | Automation Feasibility | Recommended Layer | Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| TC-066 | REQ-ACC-01 | RSK-10 | Automated Accessibility Scan (axe-core) | Medium | App launched | axe ruleset | Run axe-core accessibility audit on page | Zero critical accessibility violations on shell controls | Accessibility | High | DOM / axe | NOT RUN |
| TC-067 | REQ-ACC-02 | RSK-10 | ARIA Labels on Interactive Buttons | Medium | App launched | Button ARIA attributes | Inspect button accessibility attributes | Buttons have discernible text and roles | Accessibility | High | DOM | NOT RUN |
| TC-068 | REQ-VIS-01 | RSK-11 | Initial Page Visual Regression Baseline | Medium | App launched | Baseline snapshot | Take screenshot of initialized app and compare | Matches visual baseline | Visual | High | Playwright Snapshot | BLOCKED (baseline generation requires existing Vite server) |
| TC-069 | REQ-VIS-02 | RSK-11 | Sample Data Loaded Visual Regression | Medium | Sample loaded | Sample snapshot | Take screenshot after loading sample data | Matches sample visual baseline | Visual | High | Playwright Snapshot | BLOCKED (baseline generation requires existing Vite server) |
| TC-070 | REQ-VIS-03 | RSK-11 | Reset Workbook Visual Regression | Medium | Workbook reset | Reset snapshot | Take screenshot after resetting workbook | Matches reset visual baseline | Visual | High | Playwright Snapshot | BLOCKED (baseline generation requires existing Vite server) |

---

## 3. Initial Automation Suite (25 High-Value Tests)
The following 25 test cases are prioritized for initial implementation in Phase 4:
1. **TC-001**: Workbook Initialization on Launch
2. **TC-002**: Active Worksheet Title Verification
3. **TC-006**: Set String Value in Cell
4. **TC-007**: Set Numeric Quantity in Cell
5. **TC-008**: Set Numeric Price in Cell
6. **TC-009**: Update Quantity and Check Row Total
7. **TC-010**: Enter Zero Quantity
8. **TC-011**: Enter Negative Quantity
9. **TC-013**: Enter Non-Numeric Quantity
10. **TC-014**: Clear Quantity Cell
11. **TC-021**: Multiplication Formula Evaluation (D2)
12. **TC-024**: Grand Total SUM Formula Evaluation (D5)
13. **TC-025**: Automatic Recalculation on Cell Update
14. **TC-031**: Load Sample Data Button Functionality
15. **TC-032**: Reset Workbook Button Functionality
16. **TC-035**: Load Sample After Reset Verification
17. **TC-041**: Header Title and Subtitle Rendering
18. **TC-042**: Status Indicator Initialization Text
19. **TC-044**: Load Sample Button `data-testid`
20. **TC-045**: Reset Button `data-testid`
21. **TC-051**: Chromium Execution Compatibility
22. **TC-061**: XSS Injection in Product Name Cell
23. **TC-062**: Formula Injection (CSV/DDE Injection)
24. **TC-068**: Initial Page Visual Regression Baseline
25. **TC-069**: Sample Data Loaded Visual Regression

---

## 4. Data-Driven Scenario Mapping (Phase 4C)
Scenarios live in `test-data/formula-scenarios.json` and are executed by `tests/functional/data-driven-formula.spec.ts` (inputs typed into B2 and C2 with real mouse and keyboard actions; state read through the read-only adapter). They parameterize existing test cases; they do not add new TC IDs. Expected totals are calculated independently of the application. The unmodified sample rows 3 and 4 contribute 2500 + 3000 = 5500 to every grand total.

| Scenario | Inputs (B2 x C2) | Row total D2 | Grand total D5 | Mapped test cases |
| :--- | :--- | :--- | :--- | :--- |
| DDF-001 | 4 x 25000 | 100000 | 105500 | TC-009, TC-021, TC-024, TC-025 |
| DDF-002 | 7 x 1200 | 8400 | 13900 | TC-009, TC-025 |
| DDF-003 | 0 x 12345 | 0 | 5500 | TC-010 (different price from the TC data) |
| DDF-004 | 2 x 0 | 0 | 5500 | none (zero price is not a designed case) |
| DDF-005 | 2.5 x 1000 | 2500 | 8000 | TC-012 |
| DDF-006 | 3 x 19.99 | 59.97 | 5559.97 | none (decimal price) |
| DDF-007 | 1.5 x 2.5 | 3.75 | 5503.75 | TC-012 (variant) |
| DDF-008 | 5 x 100, then 3 x 200 | 600 | 6100 | TC-025 (variant, sequential edits) |
| DDF-009 | 2 x 999999999 | 1999999998 | 2000005498 | TC-017 |
| DDF-010 | 123456 x 654321 | 80779853376 | 80779858876 | none (large values below 2^53) |
| DDF-011 | -2 x 50000 | -100000 | -94500 | TC-011, TC-027 (negative quantity is documented in those cases) |

Not included: negative or non-numeric prices and any other input whose expected behaviour is not defined by a documented requirement; these must be recorded as observations first. Non-numeric quantity (TC-013) and scientific notation (TC-018) are not covered by this data set.
