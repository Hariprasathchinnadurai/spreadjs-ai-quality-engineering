import { stat } from 'node:fs/promises';
import { join } from 'node:path';
import type { EvidenceReference, FailureRecord } from '../types/AnalysisTypes.ts';

function ref(kind: EvidenceReference['kind'], path: string, description: string, line?: number): EvidenceReference {
  return {
    kind,
    path: path.replace(/\\/g, '/'),
    description,
    ...(line ? { line } : {}),
  };
}

async function exists(path: string): Promise<boolean> {
  try {
    await stat(path);
    return true;
  } catch {
    return false;
  }
}

export async function correlateSources(
  failure: FailureRecord,
  root = process.cwd(),
): Promise<void> {
  const text = [failure.testTitle, failure.error, failure.rawText].filter(Boolean).join('\n').toLowerCase();
  const location = failure.sourceLocation?.match(/^(.+?):(\d+)/);
  if (location) {
    const path = join(root, location[1]!);
    if (await exists(path)) {
      failure.evidence.push(ref('test-source', location[1]!, 'Correlated failing test source', Number(location[2])));
    }
  }

  if (/fixture|spreadlabpage|waitforready|navigate|spreadsheet-container/.test(text)) {
    for (const candidate of [
      'framework/fixtures/test.fixture.ts',
      'framework/pages/SpreadJSLabPage.ts',
    ]) {
      const path = join(root, candidate);
      if (await exists(path)) failure.evidence.push(ref('application-source', candidate, 'Related framework/application setup source'));
    }
  }

  if (/formula|grand total|row total|d2|d5|cell|spreadjs|workbook/.test(text)) {
    for (const candidate of [
      'src/main.ts',
      'framework/adapters/SpreadJSAdapter.ts',
      'framework/components/SpreadsheetComponent.ts',
    ]) {
      const path = join(root, candidate);
      if (await exists(path)) failure.evidence.push(ref('application-source', candidate, 'Related SpreadJS implementation or adapter source'));
    }
  }

  if (/data-driven|formula-scenarios|scenario|ddf-/i.test(text)) {
    const candidate = 'test-data/formula-scenarios.json';
    if (await exists(join(root, candidate))) {
      failure.evidence.push(ref('test-data', candidate, 'Independently calculated formula scenario data'));
    }
  }
}
