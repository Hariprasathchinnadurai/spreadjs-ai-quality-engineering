import { test, expect } from '../../framework/fixtures/test.fixture';
import type { Page } from '@playwright/test';

test.use({
  viewport: { width: 1280, height: 720 },
  deviceScaleFactor: 1,
  colorScheme: 'light',
  reducedMotion: 'reduce',
});

const screenshotOptions = {
  animations: 'disabled' as const,
  timeout: 10_000,
};

async function prepareVisualState(page: Page): Promise<void> {
  await page.emulateMedia({ colorScheme: 'light', reducedMotion: 'reduce' });
  await page.evaluate(async () => {
    await document.fonts.ready;
  });
}

test.describe('SpreadJS Chromium visual regression', () => {
test('initial workbook rendering', async ({ spreadLabPage, page }) => {
    await expect(spreadLabPage.getSpreadsheetContainer()).toBeVisible();
    await prepareVisualState(page);

    await expect(page.locator('.qa-app'))
        .toHaveScreenshot('initial-workbook.png', screenshotOptions);
});

  test('spreadsheet header and sample data formatting', async ({ spreadLabPage }) => {
    await expect(spreadLabPage.getSpreadsheetContainer()).toHaveScreenshot(
      'header-and-sample-data.png',
      screenshotOptions,
    );
  });

  test('workbook appearance after editing a numeric cell', async ({ spreadsheet, spreadLabPage, page }) => {
    await spreadsheet.editCell(1, 1, '3');
    await prepareVisualState(page);
    await expect(spreadLabPage.getSpreadsheetContainer()).toHaveScreenshot(
      'numeric-cell-edited.png',
      screenshotOptions,
    );
  });

  test('workbook appearance after reset', async ({ spreadLabPage, page }) => {
    await spreadLabPage.clickReset();
    await spreadLabPage.waitForStatus('Workbook Reset');
    await prepareVisualState(page);
    await expect(spreadLabPage.getSpreadsheetContainer()).toHaveScreenshot(
      'workbook-reset.png',
      screenshotOptions,
    );
  });

  test('workbook appearance after reloading sample data', async ({ spreadLabPage, page }) => {
    await spreadLabPage.clickReset();
    await spreadLabPage.waitForStatus('Workbook Reset');
    await spreadLabPage.clickLoadSample();
    await spreadLabPage.waitForStatus('Sample Data Loaded');
    await prepareVisualState(page);
    await expect(spreadLabPage.getSpreadsheetContainer()).toHaveScreenshot(
      'sample-data-reloaded.png',
      screenshotOptions,
    );
  });

  test('isolated DOM difference probe', async ({ spreadLabPage, page }) => {
    test.skip(
      process.env.VISUAL_DIFFERENCE_PROBE !== '1',
      'Opt-in probe: set VISUAL_DIFFERENCE_PROBE=1 to demonstrate a visual mismatch.',
    );
    await expect(spreadLabPage.getHeading()).toBeVisible();
    await page.locator('.qa-lab-header h1').evaluate((element) => {
      element.textContent = 'VISUAL DIFFERENCE PROBE';
    });
    await expect(page.locator('.qa-app')).toHaveScreenshot('initial-workbook.png', screenshotOptions);
  });
});
