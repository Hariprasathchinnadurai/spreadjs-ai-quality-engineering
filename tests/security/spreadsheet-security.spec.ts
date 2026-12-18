import { test, expect } from '../../framework/fixtures/test.fixture';

const LOCAL_HOSTS = new Set(['localhost', '127.0.0.1']);

test.describe('SpreadJS local security checks', () => {
  test('HTML-like cell input remains literal data', async ({ page, spreadsheet, spreadAdapter }) => {
    const payload = '<img src=x onerror=window.__spreadjsSecurityExecuted=true>';
    await spreadsheet.editCell(1, 0, payload);

    await expect
      .poll(() => spreadAdapter.getCellValue(1, 0))
      .toBe(payload);
    expect(await spreadAdapter.getCellText(1, 0)).toBe(payload);
    expect(
      await page.evaluate(() =>
        document.querySelectorAll('img[src="x"]').length,
      ),
    ).toBe(0);
  });

  test('script-like cell input does not execute JavaScript', async ({ page, spreadsheet, spreadAdapter }) => {
    const payload = '<script>window.__spreadjsSecurityExecuted=true</script>';
    await spreadsheet.editCell(1, 0, payload);

    await expect
      .poll(() => spreadAdapter.getCellValue(1, 0))
      .toBe(payload);
    expect(
      await page.evaluate(() => 'securityExecuted' in window ||
        '__spreadjsSecurityExecuted' in window),
    ).toBe(false);
  });

  test('malicious-looking input does not corrupt unrelated cells or formulas', async ({
    spreadsheet,
    spreadAdapter,
  }) => {
    await spreadsheet.editCell(1, 0, '<b>literal</b>');
    await spreadsheet.editCell(1, 1, '3');

    await expect.poll(() => spreadAdapter.getCellValue(1, 3)).toBe(150000);
    await expect.poll(() => spreadAdapter.getCellValue(4, 3)).toBe(155500);
    expect(await spreadAdapter.getCellFormula(1, 3)).toBe('B2*C2');
    expect(await spreadAdapter.getCellFormula(4, 3)).toBe('SUM(D2:D4)');
  });

  test('controlled workbook operations produce no unexpected external requests', async ({
    page,
    spreadLabPage,
  }) => {
    const externalRequests: string[] = [];
    page.on('request', (request) => {
      const url = new URL(request.url());
      if (!LOCAL_HOSTS.has(url.hostname) && url.protocol !== 'data:' && url.protocol !== 'blob:') {
        externalRequests.push(request.url());
      }
    });

    await spreadLabPage.clickLoadSample();
    await spreadLabPage.waitForStatus('Sample Data Loaded');
    await spreadLabPage.clickReset();
    await spreadLabPage.waitForStatus('Workbook Reset');

    expect(externalRequests).toEqual([]);
  });

  test('development window.GC bridge is absent in production preview', async ({ browser }) => {
    const context = await browser.newContext();
    const page = await context.newPage();
    await page.goto('http://127.0.0.1:4173/', { waitUntil: 'domcontentloaded', timeout: 10_000 });
    await page.getByTestId('status-indicator').filter({ hasText: 'Ready' }).waitFor({
      state: 'visible',
      timeout: 10_000,
    });

    const bridge = await page.evaluate(() =>
      typeof window.GC,
    );
    expect(bridge).toBe('undefined');
    await context.close();
  });
});
