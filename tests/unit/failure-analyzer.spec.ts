import { test, expect } from '@playwright/test';
import {
  buildFailureDiagnosticContext,
  classifyFailure,
  generateAnalysisPrompt,
  redactSensitiveData,
} from '../../framework/ai/FailureAnalyzer';

test.describe('FailureAnalyzer deterministic diagnostics', () => {
  test('classifies locator failures from the primary failure reason', () => {
    expect(classifyFailure({
      primaryFailureReason: 'not-found',
      actionError: null,
      finalDecision: 'No fallback passed safety',
    })).toBe('locator');
  });

  test('classifies assertion failures', () => {
    expect(classifyFailure({
      actionError: 'Error: expect(received).toBe(expected); Expected 2, Received 3',
      primaryFailureReason: null,
    })).toBe('assertion');
  });

  test('classifies timeout failures', () => {
    expect(classifyFailure({
      actionError: 'Timeout 30000ms exceeded while waiting for context teardown',
      primaryFailureReason: null,
    })).toBe('timeout');
  });

  test('classifies unknown failures without inventing a root cause', () => {
    expect(classifyFailure({
      actionError: 'Unexpected diagnostic shape',
      primaryFailureReason: null,
    })).toBe('unknown');
  });

  test('redacts common sensitive values', () => {
    const sanitized = redactSensitiveData(
      'Authorization: Bearer abc123 token=xyz secret: hidden api_key=keyvalue eyJabc.def.ghi',
    );
    expect(sanitized).not.toContain('abc123');
    expect(sanitized).not.toContain('xyz');
    expect(sanitized).not.toContain('hidden');
    expect(sanitized).not.toContain('keyvalue');
    expect(sanitized).not.toContain('eyJabc');
  });

  test('prompt contains sanitized evidence and human-review requirements', () => {
    const context = buildFailureDiagnosticContext({
      testIdentifier: 'TC-TEST',
      primaryFailureReason: 'not-found',
      actionError: 'No fallback action was executed',
      confidence: {
        totalScore: 70,
        rejectionReasons: ['Identity evidence differs'],
      },
    });
    const prompt = generateAnalysisPrompt(context);

    expect(prompt).toContain('Test identifier: TC-TEST');
    expect(prompt).toContain('Failure category: locator');
    expect(prompt).toContain('Confidence score: 70');
    expect(prompt).toContain('Identity evidence differs');
    expect(prompt).toContain('human review');
    expect(prompt).toContain('Do not assume a root cause');
  });

  test('malformed audit input is reported as unknown', () => {
    const context = buildFailureDiagnosticContext('not-a-json-object');
    expect(context.failureCategory).toBe('unknown');
    expect(context.testIdentifier).toBe('unknown');
  });
});
