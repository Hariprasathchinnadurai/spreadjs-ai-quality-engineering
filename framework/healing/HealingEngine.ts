import type { Locator, Page } from '@playwright/test';
import type { HealingConfig } from './HealingConfig';
import type {
  ApprovedFallbackLocator,
  HealingCandidate,
  HealingDecision,
  HealingExecutionMode,
  HealingEvent,
  LocatorDefinition,
  LocatorResolutionFailure,
  LocatorResolutionResult,
  LocatorMetadata,
  ConfidenceScore,
  HealingIdentityEvidence,
  LocatorRole,
} from './HealingTypes';
import { scoreHealingCandidate } from './ConfidenceScorer';
import {
  DEFAULT_CONFIDENCE_SCORING_CONFIG,
  validateConfidenceScoringConfig,
} from './ConfidenceScorer';

interface IdentitySnapshot extends HealingIdentityEvidence {
  tagName: string;
}

export interface ResolvableLocatorMetadata extends LocatorMetadata {
  primary: LocatorDefinition;
}

export class HealingEngine {
  private readonly page: Page;
  private readonly config: HealingConfig;

  constructor(page: Page, config: HealingConfig) {
    validateConfidenceScoringConfig({
      threshold: config.acceptanceThreshold,
      weights: DEFAULT_CONFIDENCE_SCORING_CONFIG.weights,
    });
    this.page = page;
    this.config = config;
  }

  async resolve<TKey extends string>(
    locatorKey: TKey,
    metadata: ResolvableLocatorMetadata,
  ): Promise<LocatorResolutionResult<Locator, TKey>> {
    const primary = this.toLocator(metadata.primary);
    const primaryCount = await primary.count();

    if (primaryCount === 1) {
      const visible = await this.isVisible(primary);
      if (!visible) {
        const failure = this.failure(locatorKey, 'not-visible', 'The primary locator resolved to a hidden element');
          return this.rejectedResult(locatorKey, metadata, failure, this.config.mode);
      }

      const enabled = await this.isEnabled(primary);
      if (!enabled) {
        const failure = this.failure(locatorKey, 'disabled', 'The primary locator resolved to a disabled element');
        return this.rejectedResult(locatorKey, metadata, failure, this.config.mode);
      }

      return {
        status: 'resolved-primary',
        mode: this.config.mode,
        locator: primary,
        primaryLocator: metadata.primary,
        primaryFailure: null,
        candidates: [],
        decision: {
          outcome: 'keep-primary',
          rationale: 'Primary locator uniquely resolved to a visible, enabled element',
        },
        event: null,
      };
    }

    if (primaryCount > 1) {
      const failure = this.failure(
        locatorKey,
        'ambiguous',
        `Primary locator resolved to ${primaryCount} elements; fallback recovery is not allowed`,
      );
      return this.rejectedResult(locatorKey, metadata, failure, this.config.mode);
    }

    const failure = this.failure(locatorKey, 'not-found', 'The primary locator resolved to no element');
    if (this.config.mode === 'OFF') {
      return this.rejectedResult(locatorKey, metadata, failure, this.config.mode);
    }

    const candidates = await this.resolveCandidates(metadata.fallbacks ?? [], metadata.expectedIdentity);
    const safeCandidates = candidates.filter(
      (candidate) =>
        candidate.matchCount === 1 &&
        candidate.visible &&
        candidate.enabled &&
        candidate.identityMatches &&
        candidate.confidence.accepted,
    );
    const safeCandidate = safeCandidates.length === 1 ? safeCandidates[0] : undefined;

    const selectedDefinition = safeCandidate?.locator;
    const selectedLocator =
      this.config.mode === 'CONTROLLED' && selectedDefinition
        ? this.toLocator(selectedDefinition)
        : null;

    const decision: HealingDecision =
      this.config.mode === 'OBSERVE'
        ? {
            outcome: 'report-only',
            rationale: safeCandidates.length === 1
              ? 'OBSERVE mode found a valid approved fallback but will not recover'
              : safeCandidates.length > 1
                ? 'OBSERVE mode found multiple qualifying approved fallbacks and rejected them'
                : 'OBSERVE mode found no safe approved fallback',
            selectedCandidate: safeCandidate,
          }
        : safeCandidate
          ? {
              outcome: 'use-approved-fallback',
              rationale: 'Exactly one approved fallback passed uniqueness, identity, visibility, enabled-state and confidence threshold',
              selectedCandidate: safeCandidate,
            }
          : {
              outcome: 'reject-candidates',
                rationale: safeCandidates.length > 1
                  ? 'Multiple distinct approved fallbacks qualified; ambiguity rejects recovery'
                  : 'No fallback passed uniqueness, visibility, enabled-state, identity and confidence threshold checks',
            };

    const event: HealingEvent<TKey> = {
      eventId: `${Date.now()}-${locatorKey}`,
      occurredAt: new Date().toISOString(),
      mode: this.config.mode,
      locatorKey,
      failure,
      candidates,
      decision,
    };

    return {
      status:
        this.config.mode === 'CONTROLLED' && selectedLocator
          ? 'resolved-fallback'
          : 'not-recovered',
      mode: this.config.mode,
      locator: selectedLocator,
      primaryLocator: metadata.primary,
      primaryFailure: failure,
      candidates,
      decision,
      event,
    };
  }

  private async resolveCandidates(
    fallbacks: readonly ApprovedFallbackLocator[],
    expectedIdentity: ResolvableLocatorMetadata['expectedIdentity'],
  ): Promise<HealingCandidate[]> {
    const candidates: HealingCandidate[] = [];

    for (const fallback of fallbacks) {
      const locator = this.toLocator(fallback);
      const matchCount = await locator.count();

      if (matchCount !== 1) {
        const result = scoreHealingCandidate({
          approvedFallback: true,
          fallback,
          matchCount,
          visible: matchCount === 1 ? true : null,
          enabled: matchCount === 1 ? true : null,
          expectedIdentity: expectedIdentity ?? null,
          observedIdentity: null,
          interactive: fallback.type === 'role' && fallback.role === 'button',
        });
        candidates.push(this.candidate(fallback, matchCount, false, false, false, result));
        continue;
      }

      const visible = await this.isVisible(locator);
      const enabled = await this.isEnabled(locator);
      const identity = expectedIdentity
        ? await this.readIdentity(locator)
        : null;
      const identityMatches = expectedIdentity && identity
        ? this.identityGatePassed(identity, expectedIdentity)
        : false;
      const interactive =
        fallback.type === 'role'
          ? fallback.role === 'button'
          : identity?.tagName === 'BUTTON';

      const result = scoreHealingCandidate({
        approvedFallback: true,
        fallback,
        matchCount,
        visible,
        enabled,
        expectedIdentity: expectedIdentity ?? null,
        observedIdentity: identity,
        interactive,
      });
      candidates.push(
        this.candidate(fallback, matchCount, visible, enabled, identityMatches, result),
      );
    }

    return candidates;
  }

  private candidate(
    locator: LocatorDefinition,
    matchCount: number,
    visible: boolean,
    enabled: boolean,
    identityMatches: boolean,
    scoringResult: ReturnType<typeof scoreHealingCandidate>,
  ): HealingCandidate {
    const confidence: ConfidenceScore = {
      value: scoringResult.totalScore / scoringResult.maxScore,
      totalScore: scoringResult.totalScore,
      threshold: scoringResult.threshold,
      thresholdPassed: scoringResult.thresholdPassed,
      accepted: scoringResult.accepted,
      matchedCriteria: scoringResult.matchedCriteria,
      failedCriteria: scoringResult.failedCriteria,
      missingEvidence: scoringResult.missingEvidence,
      contributions: scoringResult.contributions,
      mandatorySafetyPassed: scoringResult.mandatorySafetyPassed,
      rejectionReasons: scoringResult.rejectionReasons,
    };
    return {
      locator,
      source: 'approved-fallback',
      matchCount,
      visible,
      enabled,
      identityMatches,
      confidence,
    };
  }

  private async readIdentity(locator: Locator): Promise<HealingIdentityEvidence> {
    return locator.evaluate((element: Element): IdentitySnapshot => {
      const testId = element.getAttribute('data-testid');
      const exactText = element.textContent?.trim() ?? '';
      let accessibleName = element.getAttribute('aria-label')?.trim() ?? '';

      const labelledBy = element.getAttribute('aria-labelledby');
      if (!accessibleName && labelledBy) {
        accessibleName = labelledBy
          .split(/\s+/)
          .map((id) => document.getElementById(id)?.textContent?.trim() ?? '')
          .filter((text) => text.length > 0)
          .join(' ');
      }

      if (!accessibleName) {
        accessibleName = exactText;
      }

      const explicitRole = element.getAttribute('role');
      let role: LocatorRole | null = null;
      if (explicitRole === 'heading') role = 'heading';
      if (explicitRole === 'button') role = 'button';
      if (explicitRole === 'link') role = 'link';
      if (explicitRole === 'textbox') role = 'textbox';
      if (explicitRole === 'checkbox') role = 'checkbox';
      if (!role) {
        const tagName = element.tagName.toUpperCase();
        if (tagName === 'BUTTON') role = 'button';
        if (tagName === 'A') role = 'link';
        if (tagName === 'H1' || tagName === 'H2' || tagName === 'H3' || tagName === 'H4') role = 'heading';
        if (tagName === 'INPUT') role = 'textbox';
        if (tagName === 'TEXTAREA') role = 'textbox';
      }

      return {
        tagName: element.tagName.toUpperCase(),
        role,
        accessibleName,
        testId,
        exactText,
      };
    });
  }

  private identityGatePassed(
    observed: HealingIdentityEvidence,
    expected: NonNullable<ResolvableLocatorMetadata['expectedIdentity']>,
  ): boolean {
    if (expected.tagName !== undefined &&
      (observed.tagName === null ||
        observed.tagName.toUpperCase() !== expected.tagName.toUpperCase())) return false;
    if (expected.role !== undefined &&
      (observed.role === null || observed.role !== expected.role)) return false;
    if (expected.accessibleName !== undefined &&
      (observed.accessibleName === null ||
        observed.accessibleName.trim() !== expected.accessibleName.trim())) return false;
    if (expected.testId !== undefined &&
      (observed.testId === null || observed.testId !== expected.testId)) return false;
    if (expected.exactText !== undefined &&
      (observed.exactText === null ||
        observed.exactText.trim() !== expected.exactText.trim())) return false;
    return true;
  }

  private async isVisible(locator: Locator): Promise<boolean> {
    return locator.isVisible({ timeout: this.config.locatorTimeoutMs });
  }

  private async isEnabled(locator: Locator): Promise<boolean> {
    return locator.isEnabled({ timeout: this.config.locatorTimeoutMs });
  }

  private toLocator(definition: LocatorDefinition): Locator {
    if (definition.type === 'testid') {
      return this.page.getByTestId(definition.value);
    }
    return this.page.getByRole(definition.role, {
      name: definition.name,
      level: definition.level,
    });
  }

  private failure<TKey extends string>(
    locatorKey: TKey,
    reason: LocatorResolutionFailure<TKey>['reason'],
    message: string,
  ): LocatorResolutionFailure<TKey> {
    return {
      locatorKey,
      reason,
      message,
      occurredAt: new Date().toISOString(),
    };
  }

  private rejectedResult<TKey extends string>(
    locatorKey: TKey,
    metadata: ResolvableLocatorMetadata,
    failure: LocatorResolutionFailure<TKey>,
    mode: HealingExecutionMode,
  ): LocatorResolutionResult<Locator, TKey> {
    const decision: HealingDecision =
      mode === 'OFF'
        ? {
            outcome: 'keep-primary',
            rationale: 'Healing mode is OFF; preserve standard primary locator behaviour',
          }
        : {
            outcome: 'reject-candidates',
            rationale: 'Primary recovery is unsafe or primary ambiguity/visibility must block fallback evaluation',
          };

    const event: HealingEvent<TKey> = {
      eventId: `${Date.now()}-${locatorKey}`,
      occurredAt: new Date().toISOString(),
      mode,
      locatorKey,
      failure,
      candidates: [],
      decision,
    };

    return {
      status: 'not-recovered',
      mode,
      locator: null,
      primaryLocator: metadata.primary,
      primaryFailure: failure,
      candidates: [],
      decision,
      event,
    };
  }
}
