import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import type { AnalysisRunReport, FailureAnalysis } from '../types/AnalysisTypes.ts';

export async function writeJsonReport(report: AnalysisRunReport, directory: string): Promise<string> {
  await mkdir(directory, { recursive: true });
  const path = join(directory, 'analysis.json');
  await writeFile(path, `${JSON.stringify(report, null, 2)}\n`, 'utf8');
  return path;
}

function evidenceLines(failure: FailureAnalysis): string {
  if (failure.classification.supportingEvidence.length === 0) return '- No supporting evidence recorded';
  return failure.classification.supportingEvidence.map((item) => `- ${item}`).join('\n');
}

function referenceLines(failure: FailureAnalysis): string {
  if (failure.classification.evidenceReferences.length === 0) return '- No evidence references';
  return failure.classification.evidenceReferences
    .map((reference) => `- \`${reference.path}${reference.line ? `:${reference.line}` : ''}\` - ${reference.description}`)
    .join('\n');
}

export async function writeMarkdownReport(report: AnalysisRunReport, directory: string): Promise<string> {
  await mkdir(directory, { recursive: true });
  const counts = Object.entries(report.summary.counts)
    .map(([classification, count]) => `| ${classification} | ${count} |`)
    .join('\n');
  const failures = report.failures.map((failure) => [
    `### ${failure.testTitle}`,
    '',
    `- **Test ID:** ${failure.testId}`,
    `- **Project/browser:** ${failure.project ?? 'unknown'}`,
    `- **Execution status:** ${failure.executionStatus}`,
    `- **Primary classification:** ${failure.classification.primaryClassification}`,
    `- **Confidence:** ${failure.classification.confidence.level} - ${failure.classification.confidence.rationale}`,
    `- **Human review:** ${failure.classification.humanReviewStatus}`,
    '',
    `**Explanation:** ${failure.classification.explanation}`,
    '',
    '**Supporting evidence**',
    '',
    evidenceLines(failure),
    '',
    '**Evidence references**',
    '',
    referenceLines(failure),
    '',
    '**Alternative possible causes**',
    '',
    failure.classification.alternativePossibleCauses.map((cause) => `- ${cause}`).join('\n'),
    '',
    `**Recommended next investigation step:** ${failure.classification.recommendedNextInvestigationStep}`,
    '',
    '**Missing evidence**',
    '',
    failure.classification.missingEvidence.length > 0
      ? failure.classification.missingEvidence.map((item) => `- ${item}`).join('\n')
      : '- None recorded',
    '',
  ].join('\n')).join('\n');

  const markdown = [
    '# QA Failure Analysis',
    '',
    `Generated: ${report.generatedAt}`,
    '',
    '## Executive Summary',
    '',
    `- Agent mode: ${report.agentMode}`,
    `- Run status: ${report.run.status}`,
    `- Report status: ${report.run.reportStatus}`,
    `- Report freshness: ${report.run.reportFreshness}`,
    `- Report failed-test count: ${report.run.reportFailedTests}`,
    `- Report last modified: ${report.run.reportLastModifiedAt ?? 'unknown'}`,
    `- Report warning: ${report.run.reportWarning ?? 'none'}`,
    `- Total failures: ${report.summary.totalFailures}`,
    '',
    '| Classification | Count |',
    '|---|---:|',
    counts,
    '',
    '## Evidence Sources',
    '',
    report.run.reportSources.length > 0
      ? report.run.reportSources.map((source) => `- \`${source}\``).join('\n')
      : '- No Playwright machine-readable report source was found',
    '',
    '## Failure Details',
    '',
    failures || '- No failed tests were found',
    '',
    '## AI Analysis',
    '',
    '- Provider status: NOT_CONFIGURED',
    '- No external AI provider was called.',
    '- Any future AI interpretation must distinguish observed facts from hypotheses.',
    '',
    '## Limitations',
    '',
    '- Missing traces or insufficient evidence produce INCONCLUSIVE.',
    '- This agent never reruns tests, changes snapshots, fixes failures or modifies pass/fail results.',
    '',
  ].join('\n');

  const path = join(directory, 'analysis.md');
  await writeFile(path, markdown, 'utf8');
  return path;
}
