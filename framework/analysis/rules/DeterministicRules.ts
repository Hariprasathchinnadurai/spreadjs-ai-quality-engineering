import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import type {
  Classification,
  FailureRecord,
  PrimaryClassification,
} from '../types/AnalysisTypes.ts';

interface RuleMatch {
  ruleId: string;
  classification: PrimaryClassification;
  confidence: 'HIGH' | 'MEDIUM' | 'LOW';
  explanation: string;
  evidence: readonly string[];
}

async function readSource(root: string, location: string | null): Promise<string | null> {
  if (!location) return null;
  const match = location.match(/^(.+?):(\d+)/);
  if (!match) return null;
  try {
    return await readFile(join(root, match[1]!), 'utf8');
  } catch {
    return null;
  }
}

export async function applyDeterministicRules(
  failure: FailureRecord,
  root = process.cwd(),
): Promise<Classification> {
  const text = [failure.error, failure.stackTrace, failure.rawText].filter(Boolean).join('\n').toLowerCase();
  const matches: RuleMatch[] = [];

  const healing = failure.healingEvidence[0];
  if (healing) {
    const mode = typeof healing.healingMode === 'string' ? healing.healingMode : null;
    const recovery = typeof healing.recoveryOutcome === 'string' ? healing.recoveryOutcome : null;
    const actionError = typeof healing.actionError === 'string' ? healing.actionError : null;
    if (actionError || recovery === 'healing-rejected' || recovery === 'healing-off') {
      matches.push({
        ruleId: 'HEALING-LOCATOR-ACTION',
        classification: 'AUTOMATION_DEFECT',
        confidence: 'MEDIUM',
        explanation: 'The existing healing audit identifies an automation locator/action failure or healing rejection.',
        evidence: [
          `Healing mode: ${mode ?? 'unknown'}`,
          `Recovery outcome: ${recovery ?? 'unknown'}`,
          actionError ? `Action error: ${actionError}` : 'No action error recorded',
        ],
      });
    }
  }

  if (
    /locator|waiting for (locator|selector)|could not find|no fallback|not-found|strict mode violation/
      .test(text)
  ) {
    matches.push({
      ruleId: 'LOCATOR-RESOLUTION',
      classification: 'AUTOMATION_DEFECT',
      confidence: 'MEDIUM',
      explanation: 'The failure is rooted in locator resolution or a locator action rather than a reported business-state mismatch.',
      evidence: ['The error or stack indicates locator resolution or selector failure.'],
    });
  }

  if (
    /test timeout|tearing down "context"|timed out|waiting for .* to be visible|timeout of \d+ms/.test(text)
  ) {
    if (/server|webserver|connection refused|econnrefused|browser|context teardown|launch|startup|exceeded the test timeout/.test(text)) {
      matches.push({
        ruleId: 'ENVIRONMENT-TIMEOUT',
        classification: 'ENVIRONMENT_ISSUE',
        confidence: 'MEDIUM',
        explanation: 'The timeout explicitly references server, browser, startup or context teardown infrastructure.',
        evidence: ['Timeout text contains an environment or browser/server lifecycle signal.'],
      });
    } else {
      matches.push({
        ruleId: 'TIMEOUT-INSUFFICIENT-EVIDENCE',
        classification: 'INCONCLUSIVE',
        confidence: 'LOW',
        explanation: 'A timeout is observable, but there is insufficient evidence to distinguish application, automation and environment causes.',
        evidence: ['Timeout text is present without a concrete root-cause signal.'],
      });
    }
  }

  if (/beforeeach|beforeall|fixture|setting up/.test(text)) {
    matches.push({
      ruleId: 'SETUP-OR-FIXTURE',
      classification: 'TEST_DATA_OR_SETUP',
      confidence: 'LOW',
      explanation: 'The failure occurred while setting up or initializing test state.',
      evidence: ['The error context identifies setup or fixture execution.'],
    });
  }

  if (/expected:|received:|expect\(|assert|tohave|tobec|toequal|toless|tomatch/.test(text)) {
    const dataDriven = /data-driven|formula-scenarios|scenario|ddf-/i.test(text);
    const source = await readSource(root, failure.sourceLocation);
    const independentDataPath = join(root, 'test-data', 'formula-scenarios.json');
    let hasIndependentData = false;
    try {
      await readFile(independentDataPath, 'utf8');
      hasIndependentData = true;
    } catch {
      hasIndependentData = false;
    }

    if (dataDriven && hasIndependentData) {
      matches.push({
        ruleId: 'DATA-DRIVEN-PRODUCT-MISMATCH',
        classification: 'PRODUCT_DEFECT',
        confidence: 'MEDIUM',
        explanation: 'A data-driven formula assertion failed against independently calculated JSON scenario expectations.',
        evidence: [
          'The failure is in a data-driven formula or scenario assertion.',
          'test-data/formula-scenarios.json provides an independent expected value.',
        ],
      });
    } else {
      matches.push({
        ruleId: 'ASSERTION-INSUFFICIENT-EVIDENCE',
        classification: 'INCONCLUSIVE',
        confidence: 'LOW',
        explanation: 'An assertion mismatch is observed, but the evidence does not independently establish product behavior versus test setup or automation defects.',
        evidence: ['Expected/received assertion information is present.', source ? 'Related test source was correlated.' : 'Related test source was unavailable.'],
      });
    }
  }

  if (/navigate|net::err_|err_name_not_resolved|certificate|dns|ssl/.test(text)) {
    matches.push({
      ruleId: 'NAVIGATION-ENVIRONMENT',
      classification: 'ENVIRONMENT_ISSUE',
      confidence: 'MEDIUM',
      explanation: 'Navigation failed with an explicit network, DNS, TLS or server connectivity signal.',
      evidence: ['The error contains navigation or network infrastructure evidence.'],
    });
  }

  if (/visual|screenshot|pixel|snapshot|baseline|toler/.test(text)) {
    matches.push({
      ruleId: 'VISUAL-DIFFERENCE',
      classification: 'INCONCLUSIVE',
      confidence: 'LOW',
      explanation: 'A visual mismatch is reported, but the evidence does not establish whether it is product behavior, environment rendering or an intentionally mismatched baseline.',
      evidence: ['Visual/screenshot wording is present.'],
    });
  }

  if (failure.missingEvidence.includes('Playwright trace') && matches.length === 0) {
    matches.push({
      ruleId: 'MISSING-TRACE',
      classification: 'INCONCLUSIVE',
      confidence: 'LOW',
      explanation: 'The failure has no retained trace, so the available evidence is insufficient for a stronger classification.',
      evidence: ['The Playwright trace archive is missing.'],
    });
  }

  const selected = matches.length > 0
    ? [...matches].sort((left, right) => confidenceRank(right.confidence) - confidenceRank(left.confidence))[0]!
    : {
        ruleId: 'NO-SUPPORTING-EVIDENCE',
        classification: 'INCONCLUSIVE' as const,
        confidence: 'LOW' as const,
        explanation: 'No sufficient supporting evidence matched a deterministic classification rule.',
        evidence: ['Only the available failure metadata was inspected.'],
      };

  const references = failure.evidence;
  const alternatives = uniqueAlternatives(selected.classification);

  return {
    primaryClassification: selected.classification,
    explanation: selected.explanation,
    supportingEvidence: selected.evidence,
    evidenceReferences: references,
    confidence: {
      level: selected.confidence,
      rationale: selected.confidence === 'HIGH'
        ? 'Strong, direct evidence matched a transparent rule.'
        : selected.confidence === 'MEDIUM'
          ? 'Relevant evidence matched a rule, but at least one competing cause remains possible.'
          : 'The evidence is incomplete or ambiguous, so the result must remain conservative.',
    },
    alternativePossibleCauses: alternatives,
    recommendedNextInvestigationStep: recommendedStep(selected.classification),
    humanReviewStatus: 'PENDING_HUMAN_REVIEW',
    matchedRules: matches.map((match) => match.ruleId),
    missingEvidence: uniqueStrings(failure.missingEvidence),
  };
}

function confidenceRank(confidence: RuleMatch['confidence']): number {
  if (confidence === 'HIGH') return 3;
  if (confidence === 'MEDIUM') return 2;
  return 1;
}

function uniqueStrings(values: readonly string[]): string[] {
  return [...new Set(values)];
}

function uniqueAlternatives(primary: PrimaryClassification): PrimaryClassification[] {
  const all: readonly PrimaryClassification[] = [
    'AUTOMATION_DEFECT',
    'PRODUCT_DEFECT',
    'ENVIRONMENT_ISSUE',
    'TEST_DATA_OR_SETUP',
    'INCONCLUSIVE',
  ];
  const alternatives = all.filter((classification) => classification !== primary);
  if (primary === 'INCONCLUSIVE') {
    return alternatives.filter((classification) => classification !== 'INCONCLUSIVE');
  }
  return alternatives;
}

function recommendedStep(classification: PrimaryClassification): string {
  switch (classification) {
    case 'AUTOMATION_DEFECT':
      return 'Review the correlated test source and Playwright trace to determine whether locator, fixture or assertion code is responsible.';
    case 'PRODUCT_DEFECT':
      return 'Correlate the expected value with application behavior and test data, then request human confirmation before creating or changing a defect record.';
    case 'ENVIRONMENT_ISSUE':
      return 'Inspect server startup, browser lifecycle, network and CI resource evidence for a reproducible environmental signal.';
    case 'TEST_DATA_OR_SETUP':
      return 'Inspect fixture readiness, workbook reset/load state and test-data loading before changing tests or application code.';
    case 'INCONCLUSIVE':
      return 'Preserve the failure evidence and review the trace, source and page state. Do not assign a root cause until sufficient evidence exists.';
  }
}
