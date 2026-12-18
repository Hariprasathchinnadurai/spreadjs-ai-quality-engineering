# Controlled Self-Healing Architecture

## Document Control
- **Document ID:** DOC-19-SELF-HEALING-ARCHITECTURE
- **Version:** 1.3.0
- **Document Status:** Phase 5D; deterministic healing, audit reporting and page-object integration

## 1. Problem Statement
Stable semantic locators and test IDs can become stale as the application evolves. A fallback can help diagnose or recover a locator mismatch, but an automatic recovery can also conceal a real regression. This architecture therefore makes ordinary Playwright behaviour the default and limits any future recovery to pre-approved, uniquely matching locators whose identity is verified.

Phase 5A adds typed contracts, a default-off configuration, and optional metadata in the existing JSON locator repository. It does not add locator resolution logic, runtime candidate discovery, reporting hooks, or AI calls.

## 2. Scope and Invariants
- `framework/locators/spreadjs.locators.json` remains the single source of truth for primary locator values, approved fallback definitions, and expected identity.
- Existing entries without healing metadata remain valid and behave exactly as before.
- Only application-owned DOM controls may use this policy. Spreadsheet canvas interaction is excluded.
- AI or MCP assistance is optional and is never required to run tests.

## 3. Architecture

```mermaid
flowchart LR
  T[Test or Page Object] --> LP[LocatorProvider]
  LP -->|primary succeeds| P[Return primary Locator]
  LP -->|primary resolution fails| F[Classify failure]
  F --> M{Mode}
  M -->|OFF| E[Preserve standard failure]
  M -->|OBSERVE| C[Inspect approved candidates]
  M -->|CONTROLLED| C
  C --> V[Validate uniqueness, visibility, enabled state, identity]
  V --> S{Candidate safe?}
  S -->|No| R[Reject; preserve failure]
  S -->|Yes, OBSERVE| O[Audit report only]
  S -->|Yes, CONTROLLED| H[Use approved fallback for this run]
  O -. optional offline analysis .-> AI[Optional AI analysis]
  AI -. reviewed proposal only .-> J[Human-reviewed JSON change]
```

In the Phase 5A/5B implementation, `DEFAULT_HEALING_CONFIG.mode` is `OFF`. `LocatorProvider.resolveAsync()` explicitly opts into OBSERVE or CONTROLLED resolution; synchronous `get()` remains unchanged and never heals.

## 4. Locator Metadata
An existing locator JSON entry remains the primary definition. Optional fields may be added:

```json
{
  "type": "testid",
  "value": "load-sample-btn",
  "fallbacks": [
    { "type": "role", "role": "button", "name": "Load Sample Data" }
  ],
  "expectedIdentity": {
    "tagName": "BUTTON",
    "role": "button",
    "accessibleName": "Load Sample Data",
    "testId": "load-sample-btn"
  }
}
```

The actual metadata examples are on the existing Load Sample and Reset buttons. Fallbacks are review-approved data, not generated at runtime. Existing entries that contain only `type` and `value` (or `role`, `name`, and `level`) remain backward-compatible. TypeScript contracts describe the shape; locator values are not copied into TypeScript.

## 5. Locator Resolution Lifecycle
1. Read the primary locator from the existing repository and use the standard Playwright locator.
2. If the primary resolves uniquely and satisfies the normal caller's requirements, return it without healing.
3. If primary resolution fails, classify only locator-resolution failures (`not-found`, `ambiguous`, `not-visible`, `disabled`, `identity-mismatch`, `unsupported-locator`). Preserve the original failure and test context.
4. In `OFF`, rethrow/preserve the original standard failure; do not inspect or run fallback locators.
5. In `OBSERVE`, evaluate only configured approved fallbacks, validate them, record a decision, and still fail with the original error.
6. In `CONTROLLED`, a future engine may use exactly one validated, sufficiently confident approved fallback for that test action. It must not alter later assertions or test expectations.
7. Record the event, including the original failure and the chosen/rejected candidate. Never edit the repository automatically.

## 6. Execution Modes
| Mode | Behaviour | Default |
|---|---|---|
| `OFF` | Standard locator resolution only; no fallback evaluation | Yes |
| `OBSERVE` | Evaluate approved fallback candidates and audit the result, but never perform recovery | No |
| `CONTROLLED` | Permit a unique, identity-validated, approved fallback for the current action | No |

`HealingConfig` provides `mode`, a bounded `locatorTimeoutMs`, and `acceptanceThreshold` (default `90`, 0-100). Phase 5C adds deterministic scoring; scoring never replaces the mandatory uniqueness, visibility, enabled-state and identity gates.

## 7. Candidate Validation and Confidence
A candidate must:
- Be present in JSON as an approved fallback (no runtime AI-generated locator execution).
- Match exactly one element.
- Be visible, enabled, and interactable under normal Playwright checks.
- Match the configured expected identity (tag, role, accessible name, test ID, or exact text when specified).
- Have a finite confidence score in `[0, 1]` at or above the configured threshold.

Ambiguous, disabled, invisible, stale, or identity-mismatched candidates are rejected. There is no "pick the first" policy.

## 7A. Phase 5C Deterministic Confidence Scoring
`ConfidenceScorer.ts` calculates the following heuristic:

| Criterion | Points |
|---|---:|
| Candidate is an approved fallback | 20 |
| Observed accessible name matches expected | 25 |
| Observed role matches expected | 20 |
| Observed HTML tag matches expected | 15 |
| Exactly one element matches | 10 |
| Element is visible and enabled | 10 |
| Maximum | 100 |

The configured acceptance threshold is 90 by default. The score is deterministic: identical evidence and configuration always produce identical totals and criteria. It is a heuristic for prioritization/reporting, not a calibrated probability or AI prediction.

The result reports the total and maximum, threshold result, per-criterion contributions, matched/failed/missing criteria, mandatory-safety result, final acceptance and rejection reasons. Missing evidence receives no points. A score of 90 or above is accepted only if every mandatory gate passes.

Mandatory gates, in addition to the threshold:
- fallback must be explicitly approved by the JSON repository;
- exactly one fallback element must match;
- identity evidence must exist and match configured expected tag, role, accessible name, test ID and exact text where configured;
- accessible-name, test-ID or exact-text evidence must establish mandatory identity;
- the element must be visible;
- disabled controls and hidden elements are rejected.

The scorer does not convert assertion failures, business-data failures, formula results or canvas interaction failures into locator candidates. It does not auto-edit JSON or execute AI-generated locators.

## 8. Failure Classification and Safety Policies
Potentially recoverable: a primary DOM locator no longer matches but one approved fallback uniquely identifies the same expected application control.

Never recover:
- Assertion failures, incorrect business data, formula calculation errors, API state mismatches, or test expectation failures.
- Spreadsheet canvas or cell interaction failures.
- Missing, ambiguous, disabled, hidden, or identity-mismatched candidates.
- A disabled control by switching to another locator.
- Any locator not reviewed and stored in the repository.

The original error remains visible in test output and audit records. No fallback can suppress an assertion or make a broken test pass by changing its expected result.

## 9. Audit Logging
A future `HealingEvent` records event ID/time, mode, locator key, original resolution failure, candidate source and match count, identity and visibility checks, confidence, decision, and rationale. Events should be structured and attached to the Playwright test result or a local report. Log no cell contents, credentials, or unrelated page data. In `OBSERVE`, reporting must not change test outcome. In `CONTROLLED`, the test report must identify the fallback used.

## 10. False-Positive Prevention
- Default mode is `OFF`.
- Fallbacks are allow-listed per locator and reviewed by a maintainer.
- Expected identity is checked independently of the fallback query.
- Exactly one visible and enabled match is required.
- Assertions and component API validations are outside locator healing.
- No fallback is inferred from a failed assertion or business state.
- Recovery is limited to one action; it does not rewrite tests or future repository state.
- The original locator failure and fallback outcome remain auditable.

## 11. Optional AI Integration (Future)
AI may analyse sanitized failure metadata and propose candidate locator definitions for human review. It must not be required for test execution, make external API calls by default, execute generated selectors, access secrets, or write JSON. A maintainer can validate and manually add a proposal to the JSON repository. The test runner operates entirely offline from AI services.

## 12. Limitations and Security
- The healing engine and deterministic score calculation are implemented for explicit async resolution. Audit-sink integration and page-object action integration remain pending.
- Locator metadata is runtime-validated by `LocatorProvider`; existing primary locator validation and synchronous `get()` behaviour remain unchanged.
- Role/name and test-ID identity metadata cannot prove business correctness; it only identifies a UI control.
- DOM changes can invalidate expected identity and should fail visibly rather than be bypassed.
- The existing BUG-002 regression still has a documented internal SpreadJS canvas selector and timer fence; it is not eligible for healing.
- Healing must not handle spreadsheet canvas, data, formula, or application logic failures.
- AI-assisted candidate generation, audit sink integration and automatic repository updates are not implemented.
- Confidence scoring is deterministic and threshold-based, not an AI probability or learned model.
- Primary locator resolution is bounded through match-count and state checks; fallback state checks use the configured timeout. Failures inside Playwright action methods are not converted into missing-locator failures.
 - Phase 5D integrates healing only into the Load Sample and Reset page-object actions. The canvas and page component API remain outside healing.
 - HEALING_MODE values are parsed strictly; invalid values throw before locator resolution or action execution.

## 14. Audit and Page-Object Integration (Phase 5D)
`HealingReporter` writes one JSON audit file per action under `evidence/healing-audits/`. Parallel tests use distinct timestamp/test-name file names. The artifact includes timestamp, test identifier, locator key, primary and fallback definitions, primary failure reason, confidence and breakdown, safety result, mode, final decision, recovery outcome and action-execution outcome.

The report deliberately distinguishes:
- `primary-resolved` / `fallback-resolved` from `actionExecution: succeeded`;
- `observe-only` and `healing-off` from an actual successful action;
- locator recovery success from business or formula assertion success.

The Load Sample and Reset page-object actions resolve their locator first. OFF uses standard primary execution. OBSERVE evaluates fallbacks and never executes the action. CONTROLLED executes only one validated fallback, and only after the mandatory gates and threshold pass. An action failure is reported separately and is never retried by healing.

PowerShell examples:
```powershell
$env:HEALING_MODE='OFF'; npm run test:smoke
$env:HEALING_MODE='OBSERVE'; npm run test:healing
$env:HEALING_MODE='CONTROLLED'; npm run test:healing
Remove-Item Env:HEALING_MODE
```

## 15. Optional AI-Assisted Failure Analysis
`framework/ai/FailureAnalyzer.ts` converts a local healing audit JSON record into sanitized deterministic diagnostic context and an AI-ready prompt. It does not call an external model.

Supported deterministic categories:
- locator
- assertion
- timeout
- unknown

The prompt includes test identifier, sanitized error text, locator failure reason, confidence score, rejection reasons and suggested investigation steps. Sensitive values such as bearer/JWT-style credentials, API key, token, password and secret values are redacted.

Generate manually:
```powershell
npm run ai:diagnose -- evidence/healing-audits/<audit-file>.json
```

The output is a prompt only. Paste it into ChatGPT, Copilot or another assistant manually. AI recommendations require human review and cannot execute locators or modify the repository. The analyzer does not claim a confirmed root cause.

Use `npm run test:unit`, `npm run test:healing`, `npm run test:smoke`, and `npm run report` for deterministic local execution.

## 13. Revision History
| Version | Date | Description |
|---|---|---|
| 1.0.0 | 2026-12-14 | Phase 5A controlled healing contracts, metadata, and safety design |
| 1.1.0 | 2026-12-14 | Phase 5B controlled fallback engine, metadata validation and synthetic browser tests |
| 1.2.0 | 2026-12-14 | Phase 5C deterministic confidence scoring and mandatory safety gates |
| 1.3.0 | 2026-12-17 | Phase 5D audit reporting and page-object healing integration |
