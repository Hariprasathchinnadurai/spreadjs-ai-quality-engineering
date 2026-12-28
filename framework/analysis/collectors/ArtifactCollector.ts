import { readdir, readFile, stat } from 'node:fs/promises';
import { basename, dirname, join, relative } from 'node:path';
import type {
  EvidenceReference,
  FailureRecord,
} from '../types/AnalysisTypes.ts';

function asRecord(value: unknown): Record<string, unknown> | null {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
    ? value as Record<string, unknown>
    : null;
}

function stringField(value: unknown): string | null {
  return typeof value === 'string' && value.trim().length > 0 ? value : null;
}

function normalizeStatus(value: unknown): FailureRecord['executionStatus'] {
  const status = stringField(value)?.toLowerCase();
  if (status === 'failed' || status === 'timedout' || status === 'timed-out'
    || status === 'unexpected' || status === 'interrupted'
    || status === 'passed' || status === 'skipped') {
    if (status === 'timedout' || status === 'timed-out') return 'timed-out';
    if (status === 'unexpected') return 'failed';
    return status;
  }
  return 'unknown';
}

async function listFiles(directory: string): Promise<string[]> {
  const entries = await readdir(directory, { withFileTypes: true }).catch(() => []);
  const files: string[] = [];
  for (const entry of entries) {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) files.push(...await listFiles(path));
    else files.push(path);
  }
  return files;
}

function parseErrorContext(text: string): {
  title: string | null;
  location: string | null;
  error: string | null;
  stackTrace: string | null;
} {
  const titleMatch = text.match(/^- Name:\s*(.+)$/m);
  const locationMatch = text.match(/^- Location:\s*(.+)$/m);
  const errorMatch = text.match(/# Error details\s*\n+```(?:text)?\n([\s\S]*?)\n```/);
  const stackLines = text.match(/at\s+.+/g);
  return {
    title: titleMatch?.[1]?.trim() ?? null,
    location: locationMatch?.[1]?.trim() ?? null,
    error: errorMatch?.[1]?.trim() ?? null,
    stackTrace: stackLines?.join('\n') ?? null,
  };
}

function inferProject(path: string): string | null {
  if (path.toLowerCase().includes('-chromium')) return 'chromium';
  if (path.toLowerCase().includes('-firefox')) return 'firefox';
  if (path.toLowerCase().includes('-unit')) return 'unit';
  if (path.toLowerCase().includes('-visual')) return 'visual';
  if (path.toLowerCase().includes('-security')) return 'security';
  if (path.toLowerCase().includes('-healing')) return 'healing';
  if (path.toLowerCase().includes('-performance')) return 'performance';
  return null;
}

function evidenceRef(kind: EvidenceReference['kind'], path: string, description: string, line?: number): EvidenceReference {
  return { kind, path: relative(process.cwd(), path).replace(/\\/g, '/'), description, ...(line ? { line } : {}) };
}

export interface CollectorResult {
  failures: FailureRecord[];
  reportSources: string[];
  status: 'completed' | 'interrupted' | 'unknown';
  projectScope: string[];
  browserScope: string[];
  reportStatus: 'present' | 'missing';
  reportFreshness: 'fresh' | 'stale' | 'unknown';
  reportWarning: string | null;
  reportLastModifiedAt: string | null;
  reportFailedTests: number;
}

export async function collectFailureArtifacts(root = process.cwd()): Promise<CollectorResult> {
  const failures = new Map<string, FailureRecord>();
  const reportSources: string[] = [];
  const projectScope = new Set<string>();
  const browserScope = new Set<string>();
  let reportStatus: CollectorResult['reportStatus'] = 'missing';
  let reportFreshness: CollectorResult['reportFreshness'] = 'unknown';
  let reportWarning: string | null = null;
  let reportLastModifiedAt: string | null = null;
  let reportFailedTests = 0;

  const addFailure = (failure: FailureRecord): void => {
    const key = `${failure.project ?? 'unknown'}::${failure.testTitle}`;
    const existing = failures.get(key);
    if (!existing) {
      failures.set(key, failure);
      return;
    }
    existing.evidence.push(...failure.evidence);
    existing.matchedRules.push(...failure.matchedRules);
    existing.missingEvidence.push(...failure.missingEvidence);
  };

  const jsonReport = join(root, 'playwright-report', 'test-results.json');
  const lastRunPath = join(root, 'test-results', '.last-run.json');
  try {
    await stat(jsonReport);
    const jsonStat = await stat(jsonReport);
    reportStatus = 'present';
    reportLastModifiedAt = jsonStat.mtime.toISOString();
    reportSources.push(relative(root, jsonReport).replace(/\\/g, '/'));
    const parsed = JSON.parse(await readFile(jsonReport, 'utf8')) as unknown;
    const jsonFailures = collectFromPlaywrightJson(parsed);
    reportFailedTests = jsonFailures.length;
    jsonFailures.forEach(addFailure);

    const parsedRecord = asRecord(parsed);
    const stats = asRecord(parsedRecord?.stats);
    const unexpected = typeof stats?.unexpected === 'number' ? stats.unexpected : null;
    if (unexpected !== null && unexpected !== jsonFailures.length) {
      reportWarning = `JSON report stats unexpected=${unexpected}, but ${jsonFailures.length} failed results were collected.`;
    }

    const config = asRecord(parsedRecord?.config);
    if (!config) {
      reportWarning = reportWarning
        ? `${reportWarning} Report config metadata is missing.`
        : 'Report config metadata is missing.';
    } else if (Array.isArray(config.projects)) {
      const projects = config.projects
        .map((projectValue) => asRecord(projectValue))
        .filter((project): project is Record<string, unknown> => project !== null)
        .map((project) => stringField(project.name))
        .filter((name): name is string => name !== null);
      const argv = Array.isArray(config.argv)
        ? config.argv.filter((value): value is string => typeof value === 'string')
        : [];
      if (
        jsonFailures.length === 0
        && (projects.length > 0 && projects.every((name) => name === 'unit')
          || argv.some((argument) => argument === '--project=unit'))
      ) {
        reportWarning = 'The latest Playwright JSON report is from the unit project and contains no browser failures.';
      }
    }

    const testResultsStat = await stat(lastRunPath).catch(() => null);
    if (testResultsStat) {
      const ageMinutes = (jsonStat.mtimeMs - testResultsStat.mtimeMs) / 60000;
      reportFreshness = ageMinutes >= -5 ? 'fresh' : 'stale';
      if (ageMinutes < -5) {
        reportWarning = 'Playwright JSON report appears older than test-results/.last-run.json.';
      }
    } else {
      reportFreshness = 'unknown';
    }
  } catch (error) {
    reportStatus = 'missing';
    reportWarning = error instanceof Error
      ? `Playwright JSON report could not be read: ${error.message}`
      : 'Playwright JSON report could not be read.';
  }

  let runStatus: CollectorResult['status'] = 'unknown';
  try {
    const lastRun = asRecord(JSON.parse(await readFile(lastRunPath, 'utf8')));
    if (lastRun) {
      reportSources.push(relative(root, lastRunPath).replace(/\\/g, '/'));
      const status = stringField(lastRun.status);
      if (status === 'failed' || status === 'interrupted') {
        runStatus = status === 'failed' ? 'completed' : status;
      }
    }
  } catch {
    // Historical runs may not contain this file.
  }

  const testResultsRoot = join(root, 'test-results');
  const testResultFiles = await listFiles(testResultsRoot).catch(() => []);
  const htmlReport = join(root, 'playwright-report', 'index.html');
  try {
    await stat(htmlReport);
    reportSources.push(relative(root, htmlReport).replace(/\\/g, '/'));
  } catch {
    // HTML is an optional human-readable report.
  }
  for (const attachment of testResultFiles.filter((path) =>
    /-performance\.json$/i.test(path) || /^.*performance.*\.json$/i.test(basename(path)))) {
    reportSources.push(relative(root, attachment).replace(/\\/g, '/'));
  }
  const contextFiles = testResultFiles.filter((path) => basename(path) === 'error-context.md');
  const screenshotFiles = testResultFiles.filter((path) => /\.(png|jpe?g|webp)$/i.test(path));
  const traceFiles = testResultFiles.filter((path) => /\.zip$/i.test(path));

  for (const contextPath of contextFiles) {
    const text = await readFile(contextPath, 'utf8');
    const parsed = parseErrorContext(text);
    const directory = dirname(contextPath);
    const dirName = basename(directory);
    const project = inferProject(contextPath);
    if (project) {
      projectScope.add(project);
      if (project !== 'unit') browserScope.add(project);
    }
    const evidence: EvidenceReference[] = [
      evidenceRef('error-context', contextPath, 'Playwright generated error context'),
    ];
    for (const screenshot of screenshotFiles) {
      if (dirname(screenshot) === directory)
        evidence.push(evidenceRef('screenshot', screenshot, 'Failure screenshot'));
    }
    for (const trace of traceFiles) {
      if (trace.startsWith(directory)) evidence.push(evidenceRef('trace', trace, 'Retained Playwright trace'));
    }
    const missingEvidence: string[] = [];
    if (screenshotFiles.filter((path) => path.startsWith(directory)).length === 0)
      missingEvidence.push('Failure screenshot');
    if (traceFiles.filter((path) => path.startsWith(directory)).length === 0)
      missingEvidence.push('Playwright trace');

    addFailure({
      testId: dirName,
      testTitle: parsed.title ?? dirName,
      project,
      browser: project,
      executionStatus: 'failed',
      error: parsed.error,
      stackTrace: parsed.stackTrace,
      sourceLocation: parsed.location,
      evidence,
      rawText: text,
      healingEvidence: [],
      matchedRules: [],
      missingEvidence,
    });
  }

  return {
    failures: [...failures.values()],
    reportSources,
    status: runStatus,
    projectScope: [...projectScope],
    browserScope: [...browserScope],
    reportStatus,
    reportFreshness,
    reportWarning,
    reportLastModifiedAt,
    reportFailedTests,
  };
}

function collectFromPlaywrightJson(root: unknown): FailureRecord[] {
  const result: FailureRecord[] = [];

  function visit(node: unknown, suiteTitle = ''): void {
    const record = asRecord(node);
    if (!record) return;

    const specs = Array.isArray(record.specs) ? record.specs : [];
    for (const specValue of specs) {
      const spec = asRecord(specValue);
      if (!spec) continue;
      const title = stringField(spec.title) ?? 'Unknown test';
      const file = stringField(spec.file);
      const line = typeof spec.line === 'number' ? spec.line : null;
      const specId = stringField(spec.id);
      const tests = Array.isArray(spec.tests) ? spec.tests : [];

      for (const testValue of tests) {
        const test = asRecord(testValue);
        if (!test) continue;
        const project = stringField(test.projectName) ?? stringField(test.projectId);
        const results = Array.isArray(test.results) ? test.results : [];

        for (const failedValue of results) {
          const failed = asRecord(failedValue);
          const status = normalizeStatus(failed?.status);
          if (status !== 'failed' && status !== 'timed-out' && status !== 'interrupted') continue;

          const errors = Array.isArray(failed?.errors) ? failed.errors : [];
          const firstError = asRecord(errors[0]);
          const directError = asRecord(failed?.error);
          const message =
            stringField(firstError?.message)
            ?? stringField(directError?.message)
            ?? 'Playwright did not provide an error message.';
          const stack =
            stringField(firstError?.stack)
            ?? stringField(directError?.stack)
            ?? null;
          const evidence: EvidenceReference[] = [];
          if (file) {
            evidence.push(evidenceRef(
              'test-source',
              join(process.cwd(), 'tests', file),
              'Correlated Playwright test source',
              line ?? undefined,
            ));
          }

          const missingEvidence: string[] = [];
          const attachments = Array.isArray(failed?.attachments) ? failed.attachments : [];
          let hasScreenshot = false;
          let hasTrace = false;
          let hasErrorContext = false;
          for (const attachmentValue of attachments) {
            const attachment = asRecord(attachmentValue);
            if (!attachment) continue;
            const name = stringField(attachment.name)?.toLowerCase();
            const attachmentPath = stringField(attachment.path);
            if (!attachmentPath) continue;
            if (name === 'screenshot' || /\.(png|jpe?g|webp)$/i.test(attachmentPath)) {
              hasScreenshot = true;
              evidence.push(evidenceRef('screenshot', attachmentPath, 'Playwright failure screenshot'));
            } else if (name === 'trace' || /\.zip$/i.test(attachmentPath)) {
              hasTrace = true;
              evidence.push(evidenceRef('trace', attachmentPath, 'Playwright retained trace'));
            } else if (name === 'error-context' || /error-context\.md$/i.test(attachmentPath)) {
              hasErrorContext = true;
              evidence.push(evidenceRef('error-context', attachmentPath, 'Playwright error context'));
            }
          }
          if (!hasScreenshot) missingEvidence.push('Failure screenshot');
          if (!hasTrace) missingEvidence.push('Playwright trace');
          if (!hasErrorContext) missingEvidence.push('Playwright error context');

          const testId =
            stringField(test.testId)
            ?? `${project ?? 'unknown'}-${specId ?? title}-${line ?? 0}`;
          result.push({
            testId,
            testTitle: title,
            project,
            browser: project,
            executionStatus: status,
            error: message,
            stackTrace: stack,
            sourceLocation: file && line ? `${file}:${line}` : file,
            evidence,
            rawText: [title, suiteTitle, message, stack].filter(Boolean).join('\n'),
            healingEvidence: [],
            matchedRules: [],
            missingEvidence,
          });
        }
      }
    }

    if (Array.isArray(record.suites)) {
      for (const suiteValue of record.suites) {
        const suite = asRecord(suiteValue);
        if (suite) visit(suite, [suiteTitle, stringField(suite.title)].filter(Boolean).join(' >> '));
      }
    }
  }

  visit(root);
  return result;
}
