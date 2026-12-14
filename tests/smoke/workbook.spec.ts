import { test, expect } from '../../framework/fixtures/test.fixture';

test.describe('SpreadJS QA Lab - Smoke Tests', () => {
  
  test('TC-041: Application heading renders correctly', async ({ spreadLabPage }) => {
    // REQ-UI-01 / TC-041: Verify application heading
    const heading = spreadLabPage.getHeading();
    await expect(heading).toBeVisible();
    await expect(heading).toHaveText('SpreadJS QA Lab');
  });

  test('TC-046: Spreadsheet container renders correctly', async ({ spreadLabPage }) => {
    // REQ-UI-06 / TC-046: Verify spreadsheet container element exists and is visible
    const container = spreadLabPage.getSpreadsheetContainer();
    await expect(container).toBeVisible();
  });

  test('TC-044: Load Sample Data button renders with test ID', async ({ spreadLabPage }) => {
    // REQ-UI-04 / TC-044: Verify load sample button is visible and interactive
    const loadBtn = spreadLabPage.getLoadSampleButton();
    await expect(loadBtn).toBeVisible();
    await expect(loadBtn).toHaveText('Load Sample Data');
  });

  test('TC-045: Reset Workbook button renders with test ID', async ({ spreadLabPage }) => {
    // REQ-UI-05 / TC-045: Verify reset button is visible and interactive
    const resetBtn = spreadLabPage.getResetButton();
    await expect(resetBtn).toBeVisible();
    await expect(resetBtn).toHaveText('Reset Workbook');
  });

  test('TC-042: Status indicator initializes and becomes ready', async ({ spreadLabPage }) => {
    // REQ-UI-02 / TC-042: Verify status indicator updates to ready state
    const indicator = spreadLabPage.getStatusIndicator();
    await expect(indicator).toBeVisible();
    await expect(indicator).toHaveClass(/ready/);
    await expect(indicator).toHaveText(/Ready/);
  });

  test('REQ-DATA-01/02: UI Status verification for Load Sample Data and Reset Workbook', async ({ spreadLabPage }) => {
    // Verify clicking Load Sample Data updates UI status indicator
    await spreadLabPage.clickLoadSample();
    await spreadLabPage.waitForStatus('Sample Data Loaded');
    const indicator = spreadLabPage.getStatusIndicator();
    await expect(indicator).toHaveText('Sample Data Loaded');

    // Verify clicking Reset Workbook updates UI status indicator
    await spreadLabPage.clickReset();
    await spreadLabPage.waitForStatus('Workbook Reset');
    await expect(indicator).toHaveText('Workbook Reset');
  });

});
