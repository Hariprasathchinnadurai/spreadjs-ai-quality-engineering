import { readFile } from 'node:fs/promises';
import {
  buildFailureDiagnosticContext,
  generateAnalysisPrompt,
} from './FailureAnalyzer.ts';

async function main(): Promise<void> {
  const filePath = process.argv[2];
  if (!filePath) {
    throw new Error(
      'Usage: npm run ai:diagnose -- evidence/healing-audits/<audit-file>.json',
    );
  }

  const text = await readFile(filePath, 'utf8');
  const parsed: unknown = JSON.parse(text);
  const context = buildFailureDiagnosticContext(parsed);
  process.stdout.write(`${generateAnalysisPrompt(context)}\n`);
}

await main();
