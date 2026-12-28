# QA Failure Analysis Agent

## Purpose

The QA Failure Analysis Agent is a read-only hybrid analysis layer for Playwright failures.

It deterministically analyzes available reports and artifacts, correlates failures to repository source, and produces a provider-neutral sanitized evidence package for optional human or future AI review.

It does not rerun tests, modify tests or application code, update snapshots, execute fixes, call external AI APIs, or change test pass/fail results.

## Existing integration points

- Playwright configuration: `playwright.config.ts`
- Existing healing audit contract: `framework/healing/HealingReporter.ts`
- Existing healing prompt sanitizer: `framework/ai/FailureAnalyzer.ts`
- Playwright output: `test-results/`, `playwright-report/`, `evidence/healing-audits/`
- CI: `.github/workflows/playwright-ci.yml`

The existing healing `FailureAnalyzer` remains unchanged. It continues to provide healing-audit sanitization and prompt generation. The new agent provides repository-wide failure collection and classification.

## Running the agent

```powershell
npm run analyze:failures
```

The command reads existing artifacts only. It does not execute Playwright tests.

## Outputs

- `evidence/failure-analysis/analysis.json`
- `evidence/failure-analysis/analysis.md`
- `evidence/failure-analysis/ai-evidence-package.json`

These outputs are separate from existing healing audit evidence under `evidence/healing-audits/`.

## Classifications

- `AUTOMATION_DEFECT`
- `PRODUCT_DEFECT`
- `ENVIRONMENT_ISSUE`
- `TEST_DATA_OR_SETUP`
- `INCONCLUSIVE`

Missing or insufficient evidence always produces `INCONCLUSIVE`.

## AI behavior

No AI provider is configured in the initial implementation. The JSON AI package contains only sanitized observed facts, hypotheses, evidence references and missing evidence. It cannot execute repository operations.
