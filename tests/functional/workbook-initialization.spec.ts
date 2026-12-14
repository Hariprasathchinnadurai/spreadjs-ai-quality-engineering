import { test, expect } from '../../framework/fixtures/test.fixture';

// BUG-002 regression: the application must create exactly one workbook in the spreadsheet host.
// Observable evidence: the number of worksheet viewport canvases rendered in the host.
// Limitation: the canvas attribute is SpreadJS-internal DOM (not a documented API), so this check
// depends on the rendering structure of SpreadJS 19.x. It is combined with the documented
// getSheetCount() through the adapter.
test.describe('BUG-002 regression: duplicate workbook initialization', () => {
  test('host contains exactly one rendered workbook after the initialization fallback has run', async ({
    page,
    spreadLabPage,
    spreadAdapter,
  }) => {
    // The application schedules its fallback initialization with setTimeout(50). A timer queued
    // now with a longer delay is guaranteed to run after it, so any duplicate workbook exists by then.
    await page.evaluate(() => new Promise<void>((resolve) => setTimeout(resolve, 100)));

    const worksheetCanvases = spreadLabPage
      .getSpreadsheetContainer()
      .locator('canvas[gcuielement="gcWorksheetCanvas"]');
    await expect(worksheetCanvases).toHaveCount(1);
    expect(await spreadAdapter.getSheetCount()).toBe(1);
  });
});
