import type { Page, Locator } from '@playwright/test';
import { LocatorProvider } from '../locators/LocatorProvider';

export class SpreadJSLabPage {
  readonly locators: LocatorProvider;
  readonly page: Page;

  constructor(page: Page) {
    this.page = page;
    this.locators = new LocatorProvider(page);
  }

  async navigate(): Promise<void> {
    await this.page.goto('/');
  }

  getHeading(): Locator {
    return this.locators.get('heading');
  }

  getStatusIndicator(): Locator {
    return this.locators.get('statusIndicator');
  }

  getLoadSampleButton(): Locator {
    return this.locators.get('loadSampleBtn');
  }

  getResetButton(): Locator {
    return this.locators.get('resetBtn');
  }

  getRowCountInfo(): Locator {
    return this.locators.get('rowCountInfo');
  }

  getSpreadsheetContainer(): Locator {
    return this.locators.get('spreadsheetContainer');
  }

  async clickLoadSample(): Promise<void> {
    await this.getLoadSampleButton().click();
  }

  async clickReset(): Promise<void> {
    await this.getResetButton().click();
  }

  async waitForReady(): Promise<void> {
    const indicator = this.getStatusIndicator();
    await indicator.waitFor({ state: 'visible' });
    await indicator.filter({ hasText: 'Ready' }).waitFor({ state: 'attached' });
  }

  async waitForStatus(expectedText: string): Promise<void> {
    const indicator = this.getStatusIndicator();
    await indicator.filter({ hasText: expectedText }).waitFor({ state: 'attached' });
  }
}
