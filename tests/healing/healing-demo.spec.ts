import { test, expect } from '@playwright/test';
import { readFile, readdir } from 'node:fs/promises';
import { SpreadJSLabPage } from '../../framework/pages/SpreadJSLabPage';
import { parseHealingMode } from '../../framework/healing/HealingConfig';

declare const process: { env: { HEALING_MODE?: string } };

function auditProperty(audit: object, property: string): unknown {
  return Object.getOwnPropertyDescriptor(audit, property)?.value;
}

test.describe('Controlled healing demonstrations', () => {
  test.afterEach(() => {
    delete process.env.HEALING_MODE;
  });

  test('normal primary locator executes', async ({ page }) => {
    await page.setContent(`
      <button id="load-sample-btn" data-testid="load-sample-btn">Load Sample Data</button>
      <div id="result">Initial</div>
      <script>document.querySelector('[data-testid="load-sample-btn"]').onclick = () => {
        document.getElementById('result').textContent = 'Loaded';
      }</script>
    `);
    process.env.HEALING_MODE = 'OFF';

    await new SpreadJSLabPage(page).clickLoadSample();
    await expect(page.getByText('Loaded')).toBeVisible();
  });

  test('changed primary with OFF does not use the fallback', async ({ page }) => {
    await page.setContent(`
      <button role="button">Load Sample Data</button>
      <div id="result">Initial</div>
    `);
    process.env.HEALING_MODE = 'OFF';

    await expect(new SpreadJSLabPage(page).clickLoadSample()).rejects.toThrow(/No fallback action/i);
    await expect(page.getByText('Initial')).toBeVisible();
  });

  test('changed primary with OBSERVE reports without action execution', async ({ page }) => {
    await page.setContent(`
      <button role="button" data-testid="load-sample-fallback">Load Sample Data</button>
      <div id="result">Initial</div>
      <script>document.querySelector('button').onclick = () => {
        document.getElementById('result').textContent = 'Loaded';
      }</script>
    `);
    process.env.HEALING_MODE = 'OBSERVE';

    await expect(new SpreadJSLabPage(page).clickLoadSample()).rejects.toThrow(/OBSERVE/i);
    await expect(page.getByText('Initial')).toBeVisible();
  });

  test('controlled recovery executes one approved fallback', async ({ page }) => {
    await page.setContent(`
      <button role="button" data-testid="load-sample-fallback">Load Sample Data</button>
      <div id="result">Initial</div>
      <script>document.querySelector('button').onclick = () => {
        document.getElementById('result').textContent = 'Loaded';
      }</script>
    `);
    process.env.HEALING_MODE = 'CONTROLLED';

    await new SpreadJSLabPage(page).clickLoadSample();
    await expect(page.getByText('Loaded')).toBeVisible();
  });

  test('wrong element identity is rejected', async ({ page }) => {
    await page.setContent('<div role="button">Load Sample Data</div>');
    process.env.HEALING_MODE = 'CONTROLLED';

    await expect(new SpreadJSLabPage(page).clickLoadSample()).rejects.toThrow(/No fallback action/i);
  });

  test('multiple approved fallback candidates are rejected', async ({ page }) => {
    await page.setContent(`
      <button role="button">Load Sample Data</button>
      <button role="button">Load Sample Data</button>
    `);
    process.env.HEALING_MODE = 'CONTROLLED';

    await expect(new SpreadJSLabPage(page).clickLoadSample()).rejects.toThrow(/No fallback action/i);
  });

  test('audit evidence is written for controlled recovery', async ({ page }) => {
    await page.setContent(`
      <button role="button">Load Sample Data</button>
      <script>document.querySelector('button').onclick = () => {}</script>
    `);
    process.env.HEALING_MODE = 'CONTROLLED';

    await new SpreadJSLabPage(page).clickLoadSample();

    const files = await readdir('evidence/healing-audits');
    const relevant = files.filter((file) => file.endsWith('.json') && file.includes('Load-Sample'));
    expect(relevant.length).toBeGreaterThan(0);
    const newest = relevant.sort().at(-1);
    expect(newest).toBeDefined();
    const audit: unknown = JSON.parse(await readFile(`evidence/healing-audits/${newest}`, 'utf8'));
    expect(typeof audit === 'object' && audit !== null).toBe(true);
    if (typeof audit !== 'object' || audit === null) throw new Error('Audit evidence is not an object');
    expect(auditProperty(audit, 'healingMode')).toBe('CONTROLLED');
    expect(auditProperty(audit, 'recoveryOutcome')).toBe('fallback-resolved');
    expect(auditProperty(audit, 'actionSucceeded')).toBe(true);
    expect(auditProperty(audit, 'safetyValidationResult')).toBe('passed');
  });

  test('business assertion remains enforced after actual page recovery', async ({ page }) => {
    await page.goto('/');
    const status = page.locator('#status-indicator');
    await status.filter({ hasText: 'Ready' }).waitFor({ state: 'attached' });

    await page.locator('#load-sample-btn').evaluate((element) => element.removeAttribute('data-testid'));
    process.env.HEALING_MODE = 'CONTROLLED';

    await new SpreadJSLabPage(page).clickLoadSample();
    await status.filter({ hasText: 'Sample Data Loaded' }).waitFor({ state: 'attached' });
    await expect(status).toHaveText('Sample Data Loaded');
  });

  test('invalid HEALING_MODE is rejected', () => {
    expect(() => parseHealingMode('sometimes')).toThrow(/Expected one of: OFF, OBSERVE, CONTROLLED/);
  });
});
