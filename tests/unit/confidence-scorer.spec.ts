import { test, expect } from '@playwright/test';
import {
  DEFAULT_CONFIDENCE_SCORING_CONFIG,
  scoreHealingCandidate,
  validateConfidenceScoringConfig,
} from '../../framework/healing/ConfidenceScorer';
import type { ConfidenceScoringEvidence } from '../../framework/healing/ConfidenceScorer';

const fallback = { type: 'role', role: 'button', name: 'Load Sample Data' } as const;

function perfectEvidence(overrides: Partial<ConfidenceScoringEvidence> = {}): ConfidenceScoringEvidence {
  return {
    approvedFallback: true,
    fallback,
    matchCount: 1,
    visible: true,
    enabled: true,
    expectedIdentity: {
      tagName: 'BUTTON',
      role: 'button',
      accessibleName: 'Load Sample Data',
      testId: 'load-sample-btn',
    },
    observedIdentity: {
      tagName: 'BUTTON',
      role: 'button',
      accessibleName: 'Load Sample Data',
      testId: 'load-sample-btn',
      exactText: 'Load Sample Data',
    },
    interactive: true,
    ...overrides,
  };
}

test.describe('Deterministic confidence scorer', () => {
  test('perfect match produces 100', () => {
    const result = scoreHealingCandidate(perfectEvidence());
    expect(result.totalScore).toBe(100);
    expect(result.thresholdPassed).toBe(true);
    expect(result.accepted).toBe(true);
    expect(result.missingEvidence).toEqual([]);
  });

  test('score exactly at the configured threshold', () => {
    const evidence = perfectEvidence({
      visible: null,
      enabled: null,
      observedIdentity: {
        tagName: 'BUTTON',
        role: 'button',
        accessibleName: 'Load Sample Data',
        testId: null,
        exactText: 'Load Sample Data',
      },
      expectedIdentity: {
        tagName: 'BUTTON',
        role: 'button',
        accessibleName: 'Load Sample Data',
      },
    });
    const result = scoreHealingCandidate(evidence, {
      threshold: 90,
      weights: DEFAULT_CONFIDENCE_SCORING_CONFIG.weights,
    });
    expect(result.totalScore).toBe(90);
    expect(result.thresholdPassed).toBe(true);
  });

  test('score below the threshold', () => {
    const result = scoreHealingCandidate(perfectEvidence({
      observedIdentity: {
        tagName: 'BUTTON',
        role: 'button',
        accessibleName: 'Something Else',
        testId: 'load-sample-btn',
        exactText: 'Something Else',
      },
    }));
    expect(result.totalScore).toBeLessThan(90);
    expect(result.thresholdPassed).toBe(false);
    expect(result.accepted).toBe(false);
  });

  test('missing evidence does not receive points', () => {
    const result = scoreHealingCandidate(perfectEvidence({
      observedIdentity: null,
    }));
    expect(result.totalScore).toBeLessThan(100);
    expect(result.missingEvidence.length).toBeGreaterThan(0);
  });

  test('incorrect identity rejects recovery despite a high score', () => {
    const result = scoreHealingCandidate(perfectEvidence({
      observedIdentity: {
        tagName: 'DIV',
        role: 'button',
        accessibleName: 'Load Sample Data',
        testId: 'load-sample-btn',
        exactText: 'Load Sample Data',
      },
    }));
    expect(result.accepted).toBe(false);
    expect(result.mandatorySafetyPassed).toBe(false);
  });

  test('ambiguous element rejects recovery', () => {
    const result = scoreHealingCandidate(perfectEvidence({ matchCount: 2 }));
    expect(result.accepted).toBe(false);
    expect(result.mandatorySafetyPassed).toBe(false);
  });

  test('hidden element rejects recovery', () => {
    const result = scoreHealingCandidate(perfectEvidence({ visible: false }));
    expect(result.accepted).toBe(false);
    expect(result.mandatorySafetyPassed).toBe(false);
  });

  test('disabled control rejects recovery', () => {
    const result = scoreHealingCandidate(perfectEvidence({ enabled: false }));
    expect(result.accepted).toBe(false);
    expect(result.mandatorySafetyPassed).toBe(false);
  });

  test('unapproved fallback rejects recovery', () => {
    const result = scoreHealingCandidate(perfectEvidence({ approvedFallback: false }));
    expect(result.accepted).toBe(false);
    expect(result.mandatorySafetyPassed).toBe(false);
  });

  test('invalid scoring configuration is rejected', () => {
    expect(() =>
      validateConfidenceScoringConfig({
        threshold: 90,
        weights: {
          approvedFallback: 20,
          accessibleName: 25,
          role: 20,
          tag: 15,
          unique: 9,
          visibleEnabled: 10,
        },
      }),
    ).toThrow(/weights must total 100/);
  });

  test('invalid threshold is rejected', () => {
    expect(() =>
      validateConfidenceScoringConfig({
        threshold: 101,
        weights: DEFAULT_CONFIDENCE_SCORING_CONFIG.weights,
      }),
    ).toThrow(/Invalid threshold/);
  });

  test('repeated identical inputs produce identical results', () => {
    const evidence = perfectEvidence();
    const first = scoreHealingCandidate(evidence);
    const second = scoreHealingCandidate(evidence);
    expect(second).toEqual(first);
  });
});
