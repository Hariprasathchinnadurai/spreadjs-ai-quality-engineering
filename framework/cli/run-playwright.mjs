import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';

const [scope, ...extraArgs] = process.argv.slice(2);
if (!scope) {
  throw new Error('Usage: node framework/cli/run-playwright.mjs <unit|chromium|firefox|healing|visual|security|performance|smoke|regression|all>');
}

const cli = resolve('node_modules', '@playwright', 'test', 'cli.js');
if (!existsSync(cli)) {
  throw new Error('Playwright is not installed. Run npm ci first.');
}

const args = [cli];
const env = { ...process.env };

switch (scope) {
  case 'unit':
    env.PLAYWRIGHT_NO_SERVER = '1';
    args.push('test', '--project=unit');
    break;
  case 'chromium':
    args.push('test', '--project=chromium');
    break;
  case 'firefox':
    args.push('test', '--project=firefox', '--workers=1');
    break;
  case 'healing':
    args.push('test', 'tests/healing/', '--project=healing');
    break;
  case 'visual':
    args.push('test', 'tests/visual/spreadsheet-visual.spec.ts', '--project=visual');
    break;
  case 'visual:update':
    args.push('test', 'tests/visual/spreadsheet-visual.spec.ts', '--project=visual', '--update-snapshots');
    break;
  case 'security':
    env.PLAYWRIGHT_PREVIEW = '1';
    args.push('test', 'tests/security/spreadsheet-security.spec.ts', '--project=security');
    break;
  case 'performance':
    args.push('test', 'tests/performance/spreadsheet-performance.spec.ts', '--project=performance');
    break;
  case 'smoke':
    args.push('test', 'tests/smoke/workbook.spec.ts', '--project=chromium');
    break;
  case 'regression':
    args.push('test', '--project=chromium', '--project=firefox', '--workers=1');
    break;
  case 'all':
    args.push('test');
    break;
  default:
    throw new Error(`Unknown scope: ${scope}`);
}

args.push(...extraArgs);

const child = spawn(process.execPath, args, {
  stdio: 'inherit',
  env,
  cwd: process.cwd(),
});

child.on('exit', (code, signal) => {
  if (signal) process.exitCode = 1;
  else process.exitCode = code ?? 1;
});
