import { collectFailureArtifacts } from '../framework/analysis/collectors/ArtifactCollector.ts';
import { correlateSources } from '../framework/analysis/correlators/SourceCorrelator.ts';
import { applyDeterministicRules } from '../framework/analysis/rules/DeterministicRules.ts';
import { buildSanitizedAiEvidencePackage } from '../framework/analysis/ai/AiEvidencePackage.ts';
import {
  writeJsonReport,
  writeMarkdownReport,
} from '../framework/analysis/reporters/Reporters.ts';
import { writeFile, mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import type {
  AnalysisRunReport,
  FailureAnalysis,
  PrimaryClassification,
} from '../framework/analysis/types/AnalysisTypes.ts';

async function main(): Promise<void> {
  const root = process.cwd();
  const collected = await collectFailureArtifacts(root);
  const analyses: FailureAnalysis[] = [];

  for (const failure of collected.failures) {
    await correlateSources(failure, root);
    const classification = await applyDeterministicRules(failure, root);
    const analysis: FailureAnalysis = {
      testId: failure.testId,
      testTitle: failure.testTitle,
      project: failure.project,
      browser: failure.browser,
      executionStatus: failure.executionStatus,
      error: failure.error,
      stackTrace: failure.stackTrace,
      sourceLocation: failure.sourceLocation,
      classification: {
        ...classification,
        ai: {
          providerStatus: 'NOT_CONFIGURED',
          observedFacts: [
            `Test: ${failure.testTitle}`,
            `Status: ${failure.executionStatus}`,
          ],
          hypotheses: classification.alternativePossibleCauses.map(
            (cause) => `Alternative hypothesis: ${cause}`,
          ),
        },
      },
    };
    analyses.push(analysis);
  }

  const counts: Record<PrimaryClassification, number> = {
    AUTOMATION_DEFECT: 0,
    PRODUCT_DEFECT: 0,
    ENVIRONMENT_ISSUE: 0,
    TEST_DATA_OR_SETUP: 0,
    INCONCLUSIVE: 0,
  };
  for (const analysis of analyses) {
    counts[analysis.classification.primaryClassification]++;
  }

  const report: AnalysisRunReport = {
    schemaVersion: '1.0',
    generatedAt: new Date().toISOString(),
    agentMode: 'READ_ONLY',
    run: {
      status: collected.status,
      reportStatus: collected.reportStatus,
      reportFreshness: collected.reportFreshness,
      reportWarning: collected.reportWarning,
      reportLastModifiedAt: collected.reportLastModifiedAt,
      reportFailedTests: collected.reportFailedTests,
      reportSources: collected.reportSources,
      projectScope: collected.projectScope,
      browserScope: collected.browserScope,
    },
    failures: analyses,
    summary: {
      totalFailures: analyses.length,
      counts,
    },
  };

  const outputDirectory = join(root, 'evidence', 'failure-analysis');
  await mkdir(outputDirectory, { recursive: true });
  const jsonPath = await writeJsonReport(report, outputDirectory);
  const markdownPath = await writeMarkdownReport(report, outputDirectory);

  const aiPackage = {
    schemaVersion: '1.0',
    providerStatus: 'NOT_CONFIGURED',
    generatedAt: report.generatedAt,
    failures: analyses.map(buildSanitizedAiEvidencePackage),
  };
  const aiPackagePath = join(outputDirectory, 'ai-evidence-package.json');
  await writeFile(aiPackagePath, `${JSON.stringify(aiPackage, null, 2)}\n`, 'utf8');

  process.stdout.write(
    `QA failure analysis complete: ${analyses.length} failure(s) analyzed.\n`
    + `JSON: ${jsonPath}\n`
    + `Markdown: ${markdownPath}\n`
    + `Sanitized AI package: ${aiPackagePath}\n`,
  );
}

await main();
