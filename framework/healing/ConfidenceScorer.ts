import type {
  HealingIdentityEvidence,
  HealingScoringContribution,
  HealingScoringCriterion,
  LocatorDefinition,
  ExpectedElementIdentity,
} from './HealingTypes';

export interface ConfidenceScoringWeights {
  approvedFallback: number;
  accessibleName: number;
  role: number;
  tag: number;
  unique: number;
  visibleEnabled: number;
}

export interface ConfidenceScoringConfig {
  threshold: number;
  weights: ConfidenceScoringWeights;
}

export interface ConfidenceScoringEvidence {
  approvedFallback: boolean;
  fallback: LocatorDefinition;
  matchCount: number | null;
  visible: boolean | null;
  enabled: boolean | null;
  expectedIdentity: ExpectedElementIdentity | null;
  observedIdentity: HealingIdentityEvidence | null;
  interactive: boolean;
}

export interface ConfidenceScoringResult {
  totalScore: number;
  maxScore: number;
  threshold: number;
  thresholdPassed: boolean;
  matchedCriteria: readonly HealingScoringCriterion[];
  failedCriteria: readonly HealingScoringCriterion[];
  missingEvidence: readonly HealingScoringCriterion[];
  contributions: readonly HealingScoringContribution[];
  mandatorySafetyPassed: boolean;
  accepted: boolean;
  rejectionReasons: readonly string[];
}

export const DEFAULT_CONFIDENCE_SCORING_CONFIG: Readonly<ConfidenceScoringConfig> =
  Object.freeze({
    threshold: 90,
    weights: Object.freeze({
      approvedFallback: 20,
      accessibleName: 25,
      role: 20,
      tag: 15,
      unique: 10,
      visibleEnabled: 10,
    }),
  });

export class ConfidenceScoringConfigurationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ConfidenceScoringConfigurationError';
  }
}

export function validateConfidenceScoringConfig(config: ConfidenceScoringConfig): void {
  if (!Number.isFinite(config.threshold) || config.threshold < 0 || config.threshold > 100) {
    throw new ConfidenceScoringConfigurationError(
      `Invalid threshold: expected a finite number from 0 through 100, received ${String(config.threshold)}`,
    );
  }

  const weights = config.weights;
  if (
    !Number.isFinite(weights.approvedFallback) ||
    !Number.isFinite(weights.accessibleName) ||
    !Number.isFinite(weights.role) ||
    !Number.isFinite(weights.tag) ||
    !Number.isFinite(weights.unique) ||
    !Number.isFinite(weights.visibleEnabled)
  ) {
    throw new ConfidenceScoringConfigurationError('Invalid scoring configuration: all weights must be finite numbers');
  }

  const values = Object.values(weights);
  if (values.some((value) => value < 0)) {
    throw new ConfidenceScoringConfigurationError('Invalid scoring configuration: weights must not be negative');
  }

  const sum = values.reduce((total, value) => total + value, 0);
  if (sum !== 100) {
    throw new ConfidenceScoringConfigurationError(
      `Invalid scoring configuration: weights must total 100, received ${sum}`,
    );
  }
}

function normalizeText(value: string | null): string | null {
  if (value === null) return null;
  const normalized = value.trim();
  return normalized.length > 0 ? normalized : null;
}

export function scoreHealingCandidate(
  evidence: ConfidenceScoringEvidence,
  config: ConfidenceScoringConfig = DEFAULT_CONFIDENCE_SCORING_CONFIG,
): ConfidenceScoringResult {
  validateConfidenceScoringConfig(config);

  const matchedCriteria: HealingScoringCriterion[] = [];
  const failedCriteria: HealingScoringCriterion[] = [];
  const missingEvidence: HealingScoringCriterion[] = [];
  const contributions: HealingScoringContribution[] = [];
  const rejectionReasons: string[] = [];

  const addContribution = (
    criterion: HealingScoringCriterion,
    points: number,
    state: 'matched' | 'failed' | 'missing',
    detail: string,
  ): void => {
    if (state === 'matched') matchedCriteria.push(criterion);
    if (state === 'failed') failedCriteria.push(criterion);
    if (state === 'missing') missingEvidence.push(criterion);
    contributions.push({
      criterion,
      points: state === 'matched' ? points : 0,
      awarded: state === 'matched',
      evidence: state,
      detail,
    });
  };

  if (evidence.approvedFallback) {
    addContribution(
      'approved-fallback',
      config.weights.approvedFallback,
      'matched',
      'Fallback is present in the approved JSON allowlist',
    );
  } else {
    addContribution(
      'approved-fallback',
      config.weights.approvedFallback,
      'failed',
      'Fallback is not present in the approved JSON allowlist',
    );
  }

  const expected = evidence.expectedIdentity;
  const observed = evidence.observedIdentity;

  if (!expected) {
    addContribution(
      'accessible-name',
      config.weights.accessibleName,
      'missing',
      'No expected identity evidence was supplied',
    );
    addContribution('role', config.weights.role, 'missing', 'No expected role evidence was supplied');
    addContribution('tag', config.weights.tag, 'missing', 'No expected tag evidence was supplied');
  } else {
    if (expected.accessibleName === undefined) {
      addContribution(
        'accessible-name',
        config.weights.accessibleName,
        'missing',
        'Expected accessible name was not configured',
      );
    } else if (!observed) {
      addContribution(
        'accessible-name',
        config.weights.accessibleName,
        'missing',
        'Observed accessible name is unavailable',
      );
    } else {
      const expectedName = normalizeText(expected.accessibleName);
      const observedName = normalizeText(observed.accessibleName);
      if (expectedName === null) {
        addContribution(
          'accessible-name',
          config.weights.accessibleName,
          'missing',
          'Expected accessible name is empty',
        );
      } else if (observedName === null) {
        addContribution(
          'accessible-name',
          config.weights.accessibleName,
          'missing',
          'Observed accessible name is unavailable',
        );
      } else if (observedName === expectedName) {
        addContribution(
          'accessible-name',
          config.weights.accessibleName,
          'matched',
          `Accessible name matches "${expectedName}"`,
        );
      } else {
        addContribution(
          'accessible-name',
          config.weights.accessibleName,
          'failed',
          `Accessible name differs: expected "${expectedName}", observed "${observedName}"`,
        );
      }
    }

    if (expected.role === undefined) {
      addContribution('role', config.weights.role, 'missing', 'Expected role was not configured');
    } else if (!observed?.role) {
      addContribution('role', config.weights.role, 'missing', 'Observed role is unavailable');
    } else if (observed.role === expected.role) {
      addContribution(
        'role',
        config.weights.role,
        'matched',
        `Role matches "${expected.role}"`,
      );
    } else {
      addContribution(
        'role',
        config.weights.role,
        'failed',
        `Role differs: expected "${expected.role}", observed "${observed.role}"`,
      );
    }

    if (expected.tagName === undefined) {
      addContribution('tag', config.weights.tag, 'missing', 'Expected HTML tag was not configured');
    } else if (!observed?.tagName) {
      addContribution('tag', config.weights.tag, 'missing', 'Observed HTML tag is unavailable');
    } else if (observed.tagName.toUpperCase() === expected.tagName.toUpperCase()) {
      addContribution(
        'tag',
        config.weights.tag,
        'matched',
        `HTML tag matches "${expected.tagName.toUpperCase()}"`,
      );
    } else {
      addContribution(
        'tag',
        config.weights.tag,
        'failed',
        `HTML tag differs: expected "${expected.tagName.toUpperCase()}, observed "${observed.tagName.toUpperCase()}"`,
      );
    }
  }

  if (evidence.matchCount === null) {
    addContribution('unique', config.weights.unique, 'missing', 'Match count is unavailable');
  } else if (evidence.matchCount === 1) {
    addContribution('unique', config.weights.unique, 'matched', 'Exactly one element matched');
  } else if (evidence.matchCount > 1) {
    addContribution(
      'unique',
      config.weights.unique,
      'failed',
      `Fallback matched ${evidence.matchCount} elements`,
    );
  } else {
    addContribution('unique', config.weights.unique, 'failed', 'Fallback matched no elements');
  }

  if (evidence.visible === null || evidence.enabled === null) {
    addContribution(
      'visible-enabled',
      config.weights.visibleEnabled,
      'missing',
      'Visibility or enabled-state evidence is unavailable',
    );
  } else if (evidence.visible && evidence.enabled) {
    addContribution(
      'visible-enabled',
      config.weights.visibleEnabled,
      'matched',
      'Element is visible and enabled',
    );
  } else if (!evidence.visible) {
    addContribution(
      'visible-enabled',
      config.weights.visibleEnabled,
      'failed',
      'Element is hidden',
    );
  } else {
    addContribution(
      'visible-enabled',
      config.weights.visibleEnabled,
      'failed',
      'Interactive element is disabled',
    );
  }

  const totalScore = contributions.reduce((total, contribution) => total + contribution.points, 0);
  const thresholdPassed = totalScore >= config.threshold;

  if (!evidence.approvedFallback) {
    rejectionReasons.push('Fallback is not in the approved JSON allowlist');
  }
  if (evidence.matchCount !== 1) {
    rejectionReasons.push(
      evidence.matchCount === null
        ? 'Match count could not be established'
        : evidence.matchCount > 1
          ? 'Fallback matched multiple elements'
          : 'Fallback matched no elements',
    );
  }
  if (!expected) {
    rejectionReasons.push('Mandatory expected identity evidence is missing');
  } else if (
    normalizeText(expected.accessibleName ?? null) === null &&
    normalizeText(expected.testId ?? null) === null &&
    normalizeText(expected.exactText ?? null) === null
  ) {
    rejectionReasons.push('Mandatory identity evidence (accessible name, test ID or exact text) is missing');
  } else if (!observed) {
    rejectionReasons.push('Observed identity evidence is unavailable');
  } else {
    if (expected.tagName !== undefined && observed.tagName !== null &&
      observed.tagName.toUpperCase() !== expected.tagName.toUpperCase()) {
      rejectionReasons.push('HTML tag identity differs');
    }
    if (expected.role !== undefined && observed.role !== null &&
      observed.role !== expected.role) {
      rejectionReasons.push('Role identity differs');
    }
    if (expected.accessibleName !== undefined &&
      normalizeText(observed.accessibleName) !== normalizeText(expected.accessibleName)) {
      rejectionReasons.push('Accessible-name identity differs');
    }
  }

  if (evidence.visible === false) rejectionReasons.push('Fallback element is hidden');
  if (evidence.visible === null) rejectionReasons.push('Visibility evidence is missing');
  if (evidence.interactive && evidence.enabled === false) {
    rejectionReasons.push('Fallback control is disabled');
  }
  if (evidence.enabled === null) rejectionReasons.push('Enabled-state evidence is missing');
  if (!thresholdPassed) {
    rejectionReasons.push(`Score ${totalScore} is below threshold ${config.threshold}`);
  }

  // Identity fields are hard gates even if their individual contributions are missing.
  const hasMandatoryIdentityEvidence = Boolean(
    expected &&
      (normalizeText(expected.accessibleName ?? null) !== null ||
        normalizeText(expected.testId ?? null) !== null ||
        normalizeText(expected.exactText ?? null) !== null),
  );
  let identityGatePassed = Boolean(expected && observed && hasMandatoryIdentityEvidence);
  if (expected && observed) {
    if (expected.tagName !== undefined) {
      identityGatePassed =
        identityGatePassed &&
        observed.tagName !== null &&
        observed.tagName.toUpperCase() === expected.tagName.toUpperCase();
    }
    if (expected.role !== undefined) {
      identityGatePassed =
        identityGatePassed &&
        observed.role !== null &&
        observed.role === expected.role;
    }
    if (expected.accessibleName !== undefined) {
      identityGatePassed =
        identityGatePassed &&
        normalizeText(observed.accessibleName) !== null &&
        normalizeText(observed.accessibleName) === normalizeText(expected.accessibleName);
    }
    if (expected.testId !== undefined) {
      identityGatePassed =
        identityGatePassed &&
        observed.testId !== null &&
        observed.testId === expected.testId;
    }
    if (expected.exactText !== undefined) {
      identityGatePassed =
        identityGatePassed &&
        normalizeText(observed.exactText) !== null &&
        normalizeText(observed.exactText) === normalizeText(expected.exactText);
    }
  }

  const safetyPassed =
    evidence.approvedFallback &&
    evidence.matchCount === 1 &&
    evidence.visible === true &&
    evidence.enabled === true &&
    identityGatePassed;

  if (!identityGatePassed) {
    if (!rejectionReasons.some((reason) => reason.includes('identity'))) {
      rejectionReasons.push('Mandatory element identity evidence does not match');
    }
  }

  const accepted = safetyPassed && thresholdPassed;
  const maxScore = 100;

  return {
    totalScore,
    maxScore,
    threshold: config.threshold,
    thresholdPassed,
    matchedCriteria,
    failedCriteria,
    missingEvidence,
    contributions,
    mandatorySafetyPassed: safetyPassed,
    accepted,
    rejectionReasons,
  };
}
