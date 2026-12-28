export type PrimaryClassification =
  | 'AUTOMATION_DEFECT'
  | 'PRODUCT_DEFECT'
  | 'ENVIRONMENT_ISSUE'
  | 'TEST_DATA_OR_SETUP'
  | 'INCONCLUSIVE';

export type ConfidenceLevel = 'HIGH' | 'MEDIUM' | 'LOW';
export type HumanReviewStatus =
  | 'PENDING_HUMAN_REVIEW'
  | 'CONFIRMED'
  | 'REJECTED'
  | 'NEEDS_MORE_EVIDENCE';

export type EvidenceKind =
  | 'playwright-json'
  | 'last-run'
  | 'error-context'
  | 'screenshot'
  | 'trace'
  | 'healing-audit'
  | 'performance-attachment'
  | 'test-source'
  | 'application-source'
  | 'test-data';

export interface EvidenceReference {
  kind: EvidenceKind;
  path: string;
  line?: number;
  description: string;
}

export interface FailureRecord {
  testId: string;
  testTitle: string;
  project: string | null;
  browser: string | null;
  executionStatus: 'failed' | 'timed-out' | 'interrupted' | 'passed' | 'skipped' | 'unknown';
  error: string | null;
  stackTrace: string | null;
  sourceLocation: string | null;
  evidence: EvidenceReference[];
  rawText: string;
  healingEvidence: readonly Record<string, unknown>[];
  matchedRules: string[];
  missingEvidence: string[];
}

export interface Classification {
  primaryClassification: PrimaryClassification;
  explanation: string;
  supportingEvidence: readonly string[];
  evidenceReferences: readonly EvidenceReference[];
  confidence: {
    level: ConfidenceLevel;
    rationale: string;
  };
  alternativePossibleCauses: readonly PrimaryClassification[];
  recommendedNextInvestigationStep: string;
  humanReviewStatus: HumanReviewStatus;
  matchedRules: readonly string[];
  missingEvidence: readonly string[];
  ai?: {
    providerStatus: 'NOT_CONFIGURED';
    observedFacts: readonly string[];
    hypotheses: readonly string[];
  };
}

export interface FailureAnalysis {
  testId: string;
  testTitle: string;
  project: string | null;
  browser: string | null;
  executionStatus: FailureRecord['executionStatus'];
  error: string | null;
  stackTrace: string | null;
  sourceLocation: string | null;
  classification: Classification;
}

export interface AnalysisRunReport {
  schemaVersion: '1.0';
  generatedAt: string;
  agentMode: 'READ_ONLY';
  run: {
    status: 'completed' | 'interrupted' | 'unknown';
    reportStatus: 'present' | 'missing';
    reportFreshness: 'fresh' | 'stale' | 'unknown';
    reportWarning: string | null;
    reportLastModifiedAt: string | null;
    reportFailedTests: number;
    reportSources: readonly string[];
    projectScope: readonly string[];
    browserScope: readonly string[];
  };
  failures: readonly FailureAnalysis[];
  summary: {
    totalFailures: number;
    counts: Record<PrimaryClassification, number>;
  };
}
