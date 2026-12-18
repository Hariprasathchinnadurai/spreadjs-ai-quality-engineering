import { test, expect } from '@playwright/test';
import { LocatorProvider } from '../../framework/locators/LocatorProvider';

const loadButtonHtml = '<button id="load-sample-btn" data-testid="load-sample-btn">Load Sample Data</button>';
const roleFallbackHtml = '<button type="button" role="button">Load Sample Data</button>';

test.describe('Controlled fallback locator resolution', () => {
  test('primary locator exists and is returned', async ({ page }) => {
    await page.setContent(loadButtonHtml);
    const result = await new LocatorProvider(page).resolveAsync('loadSampleBtn', 'CONTROLLED', 500);

    expect(result.status).toBe('resolved-primary');
    expect(result.locator).not.toBeNull();
    expect(result.primaryFailure).toBeNull();
    expect(result.decision.outcome).toBe('keep-primary');
  });

  test('missing primary with healing OFF preserves standard failure', async ({ page }) => {
    await page.setContent('<main>No load button</main>');
    const result = await new LocatorProvider(page).resolveAsync('loadSampleBtn', 'OFF', 500);

    expect(result.status).toBe('not-recovered');
    expect(result.locator).toBeNull();
    expect(result.primaryFailure?.reason).toBe('not-found');
    expect(result.candidates).toEqual([]);
  });

  test('missing primary with valid fallback in OBSERVE mode does not recover', async ({ page }) => {
    await page.setContent(roleFallbackHtml);
    const result = await new LocatorProvider(page).resolveAsync('loadSampleBtn', 'OBSERVE', 500);

    expect(result.status).toBe('not-recovered');
    expect(result.locator).toBeNull();
    expect(result.decision.outcome).toBe('report-only');
    expect(result.candidates).toHaveLength(1);
    expect(result.candidates[0]?.matchCount).toBe(1);
    expect(result.candidates[0]?.confidence.totalScore).toBe(100);
    expect(result.candidates[0]?.confidence.thresholdPassed).toBe(true);
  });

  test('missing primary with valid fallback in CONTROLLED mode returns fallback', async ({ page }) => {
    await page.setContent(roleFallbackHtml);
    const result = await new LocatorProvider(page).resolveAsync('loadSampleBtn', 'CONTROLLED', 500);

    expect(result.status).toBe('resolved-fallback');
    expect(result.locator).not.toBeNull();
    expect(result.primaryFailure?.reason).toBe('not-found');
    expect(result.decision.outcome).toBe('use-approved-fallback');
    expect(result.candidates[0]?.confidence.totalScore).toBe(100);
    expect(result.candidates[0]?.confidence.accepted).toBe(true);
  });

  test('multiple matching fallback elements are rejected', async ({ page }) => {
    await page.setContent(`
      ${roleFallbackHtml}
      ${roleFallbackHtml}
    `);
    const result = await new LocatorProvider(page).resolveAsync('loadSampleBtn', 'CONTROLLED', 500);

    expect(result.status).toBe('not-recovered');
    expect(result.locator).toBeNull();
    expect(result.candidates.some((candidate) => candidate.matchCount === 2)).toBe(true);
  });

  test('no matching fallback is rejected', async ({ page }) => {
    await page.setContent('<main>No approved fallback</main>');
    const result = await new LocatorProvider(page).resolveAsync('loadSampleBtn', 'CONTROLLED', 500);

    expect(result.status).toBe('not-recovered');
    expect(result.locator).toBeNull();
    expect(result.candidates).toHaveLength(1);
    expect(result.candidates[0]?.matchCount).toBe(0);
  });

  test('incorrect element identity is rejected', async ({ page }) => {
    await page.setContent('<div role="button">Load Sample Data</div>');
    const result = await new LocatorProvider(page).resolveAsync('loadSampleBtn', 'CONTROLLED', 500);

    expect(result.status).toBe('not-recovered');
    expect(result.locator).toBeNull();
    expect(result.candidates[0]?.identityMatches).toBe(false);
  });

  test('hidden fallback element is rejected', async ({ page }) => {
    await page.setContent('<button role="button" hidden>Load Sample Data</button>');
    const result = await new LocatorProvider(page).resolveAsync('loadSampleBtn', 'CONTROLLED', 500);

    expect(result.status).toBe('not-recovered');
    expect(result.locator).toBeNull();
    expect(result.candidates[0]?.visible).toBe(false);
  });

  test('disabled button fallback is rejected', async ({ page }) => {
    await page.setContent('<button role="button" disabled>Load Sample Data</button>');
    const result = await new LocatorProvider(page).resolveAsync('loadSampleBtn', 'CONTROLLED', 500);

    expect(result.status).toBe('not-recovered');
    expect(result.locator).toBeNull();
    expect(result.candidates[0]?.enabled).toBe(false);
  });

  test('existing but hidden primary element does not trigger healing', async ({ page }) => {
    await page.setContent(`
      <button id="load-sample-btn" data-testid="load-sample-btn" style="display:none">Load Sample Data</button>
      <button role="button">Load Sample Data</button>
    `);
    const result = await new LocatorProvider(page).resolveAsync('loadSampleBtn', 'CONTROLLED', 500);

    expect(result.status).toBe('not-recovered');
    expect(result.locator).toBeNull();
    expect(result.primaryFailure?.reason).toBe('not-visible');
    expect(result.candidates).toEqual([]);
  });

  test('ambiguous primary locator does not trigger healing', async ({ page }) => {
    await page.setContent(`
      <button data-testid="load-sample-btn">Load Sample Data A</button>
      <button data-testid="load-sample-btn">Load Sample Data B</button>
    `);
    const result = await new LocatorProvider(page).resolveAsync('loadSampleBtn', 'CONTROLLED', 500);

    expect(result.status).toBe('not-recovered');
    expect(result.locator).toBeNull();
    expect(result.primaryFailure?.reason).toBe('ambiguous');
    expect(result.candidates).toEqual([]);
  });
});
