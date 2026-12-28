import { test, expect } from '@playwright/test';
import { applyDeterministicRules } from '../../framework/analysis/rules/DeterministicRules';
import { buildSanitizedAiEvidencePackage } from '../../framework/analysis/ai/AiEvidencePackage';
import { collectFailureArtifacts } from '../../framework/analysis/collectors/ArtifactCollector';
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type { FailureRecord } from '../../framework/analysis/types/AnalysisTypes';

function failure(overrides: Partial<FailureRecord>): FailureRecord {
  return {
    testId: 'test-id',
    testTitle: 'Unknown test',
    project: 'chromium',
    browser: 'chromium',
    executionStatus: 'failed',
    error: null,
    stackTrace: null,
    sourceLocation: null,
    evidence: [],
    rawText: '',
    healingEvidence: [],
    matchedRules: [],
    missingEvidence: [],
    ...overrides,
  };
}

test.describe('QA Failure Analysis deterministic rules', () => {
  test('collects all failed results from the Playwright JSON report', async () => {
    const root = await mkdtemp(join(tmpdir(), 'qa-failure-analysis-'));
    try {
      await mkdir(join(root, 'playwright-report'), { recursive: true });
      const specs = Array.from({ length: 54 }, (_, index) => ({
        id: `spec-${index}`,
        title: `Synthetic failed test ${index + 1}`,
        file: 'functional/synthetic.spec.ts',
        line: index + 1,
        tests: [{
          projectName: index < 48 ? 'firefox' : index < 53 ? 'visual' : 'security',
          results: [{
            status: index < 44 ? 'timedOut' : 'failed',
            errors: [{ message: `Synthetic failure ${index + 1}`, stack: 'synthetic.spec.ts:1' }],
            attachments: [],
          }],
        }],
      }));
      await writeFile(
        join(root, 'playwright-report', 'test-results.json'),
        JSON.stringify({
          config: { projects: [] },
          stats: { unexpected: 54 },
          suites: [{ title: 'Synthetic suite', specs }],
        }),
        'utf8',
      );

      const collected = await collectFailureArtifacts(root);

      expect(collected.reportStatus).toBe('present');
      expect(collected.failures.length).toBe(54);
      expect(collected.reportFailedTests).toBe(54);

      const projects = new Set(collected.failures.map((failure) => failure.project));
      expect(projects.has('firefox')).toBe(true);
      expect(projects.has('visual')).toBe(true);
      expect(projects.has('security')).toBe(true);
    } finally {
      await rm(root, { recursive: true });
    }
  });
  test('missing evidence resolves to inconclusive', async () => {
    const classification = await applyDeterministicRules(failure({
      missingEvidence: ['Playwright trace'],
    }));

    expect(classification.primaryClassification).toBe('INCONCLUSIVE');
    expect(classification.humanReviewStatus).toBe('PENDING_HUMAN_REVIEW');
  });

  test('healing action rejection is automation defect evidence', async () => {
    const classification = await applyDeterministicRules(failure({
      healingEvidence: [{
        healingMode: 'CONTROLLED',
        recoveryOutcome: 'healing-rejected',
        actionError: null,
      }],
      rawText: 'Locator resolution failed',
    }));

    expect(classification.primaryClassification).toBe('AUTOMATION_DEFECT');
  });

  test('navigation network error is environment issue', async () => {
    const classification = await applyDeterministicRules(failure({
      error: 'net::ERR_CONNECTION_REFUSED',
      rawText: 'page.goto failed',
    }));

    expect(classification.primaryClassification).toBe('ENVIRONMENT_ISSUE');
  });

  test('sanitized AI package never claims provider usage', () => {
    const packageValue = buildSanitizedAiEvidencePackage({
      testId: 'test-id',
      testTitle: 'TC-001 with Authorization: Bearer abc123',
      project: 'chromium',
      browser: 'chromium',
      executionStatus: 'failed',
      error: 'Assertion failed',
      stackTrace: null,
      sourceLocation: null,
      classification: {
        primaryClassification: 'INCONCLUSIVE',
        explanation: 'Insufficient evidence',
        supportingEvidence: [],
        evidenceReferences: [],
        confidence: { level: 'LOW', rationale: 'Missing evidence' },
        alternativePossibleCauses: ['AUTOMATION_DEFECT', 'ENVIRONMENT_ISSUE'],
        recommendedNextInvestigationStep: 'Review evidence',
        humanReviewStatus: 'PENDING_HUMAN_REVIEW',
        matchedRules: [],
        missingEvidence: ['Playwright trace'],
      },
    });

    expect(packageValue.providerStatus).toBe('NOT_CONFIGURED');
    expect(packageValue.constraints.join(' ')).toContain('Do not execute fixes');
  });
});
