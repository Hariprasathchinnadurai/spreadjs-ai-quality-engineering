export type HealingExecutionMode = 'OFF' | 'OBSERVE' | 'CONTROLLED';

export type LocatorRole = 'heading' | 'button' | 'link' | 'textbox' | 'checkbox';

export interface TestIdLocator {
  type: 'testid';
  value: string;
}

export interface RoleLocator {
  type: 'role';
  role: LocatorRole;
  name: string;
  level?: number;
}

export type LocatorDefinition = TestIdLocator | RoleLocator;

export interface ExpectedElementIdentity {
  tagName?: string;
  role?: LocatorRole;
  accessibleName?: string;
  testId?: string;
  exactText?: string;
}

export interface LocatorMetadata {
  /** Approved alternatives, stored alongside the primary definition in JSON. */
  fallbacks?: readonly LocatorDefinition[];
  /** Identity invariants every primary or fallback candidate must satisfy. */
  expectedIdentity?: ExpectedElementIdentity;
}

export type LocatorRepositoryEntry = LocatorDefinition & LocatorMetadata;

export interface PrimaryLocator<TKey extends string = string> {
  key: TKey;
  definition: LocatorDefinition;
}

/** A fallback is approved by being explicitly listed in the JSON repository. */
export type ApprovedFallbackLocator = LocatorDefinition;

export type LocatorResolutionFailureReason =
  | 'not-found'
  | 'ambiguous'
  | 'not-visible'
  | 'disabled'
  | 'identity-mismatch'
  | 'unsupported-locator';

export interface LocatorResolutionFailure<TKey extends string = string> {
  locatorKey: TKey;
  reason: LocatorResolutionFailureReason;
  message: string;
  occurredAt: string;
}

export interface ConfidenceScore {
  /** Legacy normalized display value in [0, 1]; hard validation gates still apply. */
  value: number;
  totalScore: number;
  threshold: number;
  thresholdPassed: boolean;
  accepted: boolean;
  matchedCriteria?: readonly HealingScoringCriterion[];
  failedCriteria?: readonly HealingScoringCriterion[];
  missingEvidence?: readonly HealingScoringCriterion[];
  contributions?: readonly HealingScoringContribution[];
  mandatorySafetyPassed?: boolean;
  rejectionReasons?: readonly string[];
}

export type HealingScoringCriterion =
  | 'approved-fallback'
  | 'accessible-name'
  | 'role'
  | 'tag'
  | 'unique'
  | 'visible-enabled';

export interface HealingScoringContribution {
  criterion: HealingScoringCriterion;
  points: number;
  awarded: boolean;
  evidence: 'matched' | 'failed' | 'missing';
  detail: string;
}

export interface HealingIdentityEvidence {
  tagName: string | null;
  role: LocatorRole | null;
  accessibleName: string | null;
  testId: string | null;
  exactText: string | null;
}

export interface HealingCandidate {
  locator: LocatorDefinition;
  source: 'approved-fallback' | 'diagnostic';
  matchCount: number;
  visible: boolean;
  enabled: boolean;
  identityMatches: boolean;
  confidence: ConfidenceScore;
}

export type HealingDecisionOutcome =
  | 'keep-primary'
  | 'report-only'
  | 'use-approved-fallback'
  | 'reject-candidates';

export interface HealingDecision {
  outcome: HealingDecisionOutcome;
  selectedCandidate?: HealingCandidate;
  rationale: string;
}

export interface HealingEvent<TKey extends string = string> {
  eventId: string;
  occurredAt: string;
  mode: HealingExecutionMode;
  locatorKey: TKey;
  failure: LocatorResolutionFailure<TKey>;
  candidates: readonly HealingCandidate[];
  decision: HealingDecision;
}

export type LocatorResolutionStatus = 'resolved-primary' | 'resolved-fallback' | 'not-recovered';

export interface LocatorResolutionResult<TLocator = unknown, TKey extends string = string> {
  status: LocatorResolutionStatus;
  mode: HealingExecutionMode;
  locator: TLocator | null;
  primaryLocator: LocatorDefinition | null;
  primaryFailure: LocatorResolutionFailure<TKey> | null;
  candidates: readonly HealingCandidate[];
  decision: HealingDecision;
  event: HealingEvent<TKey> | null;
}
