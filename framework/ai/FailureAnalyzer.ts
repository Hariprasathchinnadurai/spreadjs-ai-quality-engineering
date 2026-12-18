export type FailureCategory =
  | 'locator'
  | 'assertion'
  | 'timeout'
  | 'unknown';

export interface SanitizedDiagnosticContext {
  testIdentifier: string;
  failureCategory: FailureCategory;
  sanitizedErrorMessage: string;
  locatorFailureReason: string | null;
  confidenceScore: number | null;
  rejectionReasons: readonly string[];
  suggestedInvestigationSteps: readonly string[];
  evidenceSource: 'healing-audit';
}

export interface DiagnosticAuditRecord {
  testIdentifier?: unknown;
  primaryFailureReason?: unknown;
  confidence?: unknown;
  actionError?: unknown;
  finalDecision?: unknown;
  recoveryOutcome?: unknown;
  safetyValidationResult?: unknown;
  [key: string]: unknown;
}

const SENSITIVE_PATTERNS: readonly RegExp[] = [
  /bearer\s+[A-Za-z0-9._~+/=-]+/gi,
  /(api[_-]?key|token|password|secret|authorization)\s*[:=]\s*["']?[^\s,"']+/gi,
  /\beyJ[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\b/g,
];

export function redactSensitiveData(input: string): string {
  let result = input;
  for (const pattern of SENSITIVE_PATTERNS) {
    if (pattern instanceof RegExp) {
      result = result.replace(pattern, '[REDACTED]');
    }
  }
  return result;
}

function asRecord(value: unknown): Record<string, unknown> | null {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return null;
  const candidate: Record<string, unknown> = Object.fromEntries(
    Object.entries(value),
  );
  return candidate;
}

function stringField(record: Record<string, unknown>, key: string): string | null {
  const value = record[key];
  return typeof value === 'string' && value.trim().length > 0 ? value : null;
}

function readConfidence(record: Record<string, unknown>): number | null {
  const confidence = asRecord(record.confidence);
  if (!confidence) return null;
  const total = confidence.totalScore;
  return typeof total === 'number' && Number.isFinite(total) ? total : null;
}

function readRejectionReasons(record: Record<string, unknown>): readonly string[] {
  const confidence = asRecord(record.confidence);
  if (!confidence || !Array.isArray(confidence.rejectionReasons)) return [];

  const reasons: string[] = [];
  confidence.rejectionReasons.forEach((value: unknown) => {
    if (typeof value === 'string' && value.trim().length > 0) {
      reasons.push(redactSensitiveData(value));
    }
  });
  return reasons;
}

export function classifyFailure(record: DiagnosticAuditRecord): FailureCategory {
  const audit = asRecord(record);
  if (!audit) return 'unknown';

  const text = [
    stringField(audit, 'actionError'),
    stringField(audit, 'finalDecision'),
    stringField(audit, 'recoveryOutcome'),
  ]
    .filter((value): value is string => value !== null)
    .join(' ')
    .toLowerCase();

  if (
    text.includes('timeout') ||
    text.includes('timed out') ||
    text.includes('30000ms') ||
    text.includes('exceeded')
  ) {
    return 'timeout';
  }

  if (
    typeof audit.primaryFailureReason === 'string' &&
    audit.primaryFailureReason.trim().length > 0
  ) {
    return 'locator';
  }

  if (
    text.includes('expect(') ||
    text.includes('assert') ||
    text.includes('expected:') ||
    text.includes('expected value') ||
    text.includes('received:')
  ) {
    return 'assertion';
  }

  return 'unknown';
}

export function generateSuggestedInvestigationSteps(
  category: FailureCategory,
  locatorFailureReason: string | null,
): readonly string[] {
  switch (category) {
    case 'locator':
      return [
        `Verify primary locator resolution: ${locatorFailureReason ?? 'reason unavailable'}.`,
        'Confirm whether the primary element is present, unique, visible and enabled.',
        'Review the candidate safety checks and approved fallback identity before any manual change.',
      ];
    case 'timeout':
      return [
        'Inspect the trace and network/page state at the timeout point.',
        'Verify that the timeout represents actual application slowness rather than a selector mismatch.',
        'Review whether the test can provide an evidence-based wait condition instead of a fixed delay.',
      ];
    case 'assertion':
      return [
        'Inspect the expected and received values in the Playwright error context.',
        'Separate locator success from business/formula state assertions.',
        'Review application state and the failing test step before proposing a fix.',
      ];
    case 'unknown':
      return [
        'Inspect the trace, screenshot and error context.',
        'Determine whether the failure occurred during locator resolution or action execution.',
        'Reproduce once with logs before assigning a root cause.',
      ];
  }
}

export function buildFailureDiagnosticContext(
  auditValue: unknown,
): SanitizedDiagnosticContext {
  const audit = asRecord(auditValue);
  if (!audit) {
    return {
      testIdentifier: 'unknown',
      failureCategory: 'unknown',
      sanitizedErrorMessage: 'The diagnostic file did not contain a JSON object.',
      locatorFailureReason: null,
      confidenceScore: null,
      rejectionReasons: [],
      suggestedInvestigationSteps: generateSuggestedInvestigationSteps('unknown', null),
      evidenceSource: 'healing-audit',
    };
  }

  const rawError =
    stringField(audit, 'actionError') ??
    stringField(audit, 'finalDecision') ??
    'No error message was recorded.';
  const category = classifyFailure(audit);
  const locatorFailureReason = stringField(audit, 'primaryFailureReason');

  return {
    testIdentifier: stringField(audit, 'testIdentifier') ?? 'unknown',
    failureCategory: category,
    sanitizedErrorMessage: redactSensitiveData(rawError),
    locatorFailureReason,
    confidenceScore: readConfidence(audit),
    rejectionReasons: readRejectionReasons(audit),
    suggestedInvestigationSteps: generateSuggestedInvestigationSteps(category, locatorFailureReason),
    evidenceSource: 'healing-audit',
  };
}

export function generateAnalysisPrompt(context: SanitizedDiagnosticContext): string {
  const rejectionLines = context.rejectionReasons.length > 0
    ? context.rejectionReasons.map((reason) => `- ${reason}`).join('\n')
    : '- None recorded';
  const steps = context.suggestedInvestigationSteps
    .map((step) => `- ${step}`)
    .join('\n');

  return [
    'Review this sanitized Playwright/healing diagnostic. Do not assume a root cause.',
    'Do not execute locators, modify repository files, or claim that a fix is certain.',
    'Distinguish deterministic evidence from hypotheses. Require human review before recommendations.',
    '',
    `Test identifier: ${context.testIdentifier}`,
    `Failure category: ${context.failureCategory}`,
    `Sanitized error: ${context.sanitizedErrorMessage}`,
    `Locator failure reason: ${context.locatorFailureReason ?? 'not recorded'}`,
    `Confidence score: ${context.confidenceScore ?? 'not recorded'}`,
    '',
    'Rejection reasons:',
    rejectionLines,
    '',
    'Suggested investigation steps:',
    steps,
    '',
    'Requested output:',
    '1. Evidence-based diagnosis or explicit unknown',
    '2. Ranked investigation hypotheses',
    '3. Validation steps',
    '4. Potential files or code areas to inspect',
    '5. What must remain unchanged until human approval',
  ].join('\n');
}
