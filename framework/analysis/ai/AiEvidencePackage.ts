import { redactSensitiveData } from '../../ai/FailureAnalyzer.ts';
import type { FailureAnalysis } from '../types/AnalysisTypes.ts';

export interface SanitizedAiEvidencePackage {
  purpose: 'OPTIONAL_HUMAN_REVIEW';
  providerStatus: 'NOT_CONFIGURED';
  constraints: readonly string[];
  observedFacts: readonly string[];
  hypotheses: readonly string[];
  evidenceReferences: readonly string[];
  missingEvidence: readonly string[];
}

export function buildSanitizedAiEvidencePackage(
  analysis: FailureAnalysis,
): SanitizedAiEvidencePackage {
  const observedFacts = [
    `Test: ${redactSensitiveData(analysis.testTitle)}`,
    `Project: ${analysis.project ?? 'unknown'}`,
    `Status: ${analysis.executionStatus}`,
    analysis.error ? `Error: ${redactSensitiveData(analysis.error)}` : 'Error: not recorded',
    `Deterministic classification: ${analysis.classification.primaryClassification}`,
  ];

  const hypotheses = analysis.classification.alternativePossibleCauses.map(
    (cause) => `Alternative hypothesis: ${cause}`,
  );

  return {
    purpose: 'OPTIONAL_HUMAN_REVIEW',
    providerStatus: 'NOT_CONFIGURED',
    constraints: [
      'Treat the deterministic classification as evidence-assisted, not certain.',
      'Distinguish observed facts from hypotheses.',
      'Do not claim a product defect without sufficient independent evidence.',
      'Do not execute fixes, rerun tests, modify snapshots or change repository files.',
    ],
    observedFacts,
    hypotheses,
    evidenceReferences: analysis.classification.evidenceReferences.map((reference) => reference.path),
    missingEvidence: [...analysis.classification.missingEvidence],
  };
}
