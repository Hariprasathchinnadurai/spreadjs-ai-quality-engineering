import { mkdir, writeFile } from 'node:fs/promises';
import type { LocatorResolutionResult } from './HealingTypes';
import type { Locator } from '@playwright/test';

export type HealingActionOutcome = 'not-attempted' | 'succeeded' | 'failed';

export interface HealingAuditEvidence {
  timestamp: string;
  testIdentifier: string;
  locatorKey: string;
  primaryLocator: unknown;
  primaryFailureReason: string | null;
  fallbackLocator: unknown | null;
  confidence: unknown;
  safetyValidationResult: 'passed' | 'rejected' | 'not-evaluated';
  healingMode: 'OFF' | 'OBSERVE' | 'CONTROLLED';
  finalDecision: string;
  recoveryOutcome:
    | 'primary-resolved'
    | 'fallback-resolved'
    | 'healing-rejected'
    | 'healing-off'
    | 'observe-only';
  actionExecution: HealingActionOutcome;
  actionSucceeded: boolean;
  actionError: string | null;
}

export class HealingReporter {
  static async write(
    testIdentifier: string,
    result: LocatorResolutionResult<Locator, string>,
    actionOutcome: HealingActionOutcome = 'not-attempted',
    actionError: string | null = null,
    locatorKey: string = 'unknown',
  ): Promise<string> {
    const fallback = result.decision.selectedCandidate?.locator ?? null;
    const confidence = result.decision.selectedCandidate?.confidence ?? null;
    const safetyValidationResult =
      result.status === 'resolved-primary'
        ? 'passed'
        : result.status === 'resolved-fallback'
          ? 'passed'
          : result.candidates.length > 0
            ? 'rejected'
            : result.primaryFailure?.reason === 'not-found'
              ? 'not-evaluated'
              : 'rejected';

    let recoveryOutcome: HealingAuditEvidence['recoveryOutcome'];
    if (result.status === 'resolved-primary') recoveryOutcome = 'primary-resolved';
    else if (result.status === 'resolved-fallback') recoveryOutcome = 'fallback-resolved';
    else if (result.mode === 'OFF') recoveryOutcome = 'healing-off';
    else if (result.mode === 'OBSERVE') recoveryOutcome = 'observe-only';
    else recoveryOutcome = 'healing-rejected';

    const audit: HealingAuditEvidence = {
      timestamp: new Date().toISOString(),
      testIdentifier,
      locatorKey: locatorKey,
      primaryLocator: result.primaryLocator,
      primaryFailureReason: result.primaryFailure?.reason ?? null,
      fallbackLocator: fallback,
      confidence,
      safetyValidationResult,
      healingMode: result.mode,
      finalDecision: result.decision.rationale,
      recoveryOutcome,
      actionExecution: actionOutcome,
      actionSucceeded: actionOutcome === 'succeeded',
      actionError,
    };

    const directory = 'evidence/healing-audits';
    await mkdir(directory, { recursive: true });
    const safeTestName = testIdentifier.replace(/[^a-z0-9_-]+/gi, '-').replace(/^-+|-+$/g, '').slice(0, 80) || 'healing';
    const fileName = `${Date.now()}-${safeTestName}.json`;
    const path = `${directory}/${fileName}`;
    await writeFile(path, `${JSON.stringify(audit, null, 2)}\n`, 'utf8');
    return path;
  }
}
