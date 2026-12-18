import type { Page, Locator } from '@playwright/test';
import { LocatorProvider } from '../locators/LocatorProvider';
import { parseHealingMode } from '../healing/HealingConfig';
import { HealingReporter } from '../healing/HealingReporter';
import type { HealingActionOutcome } from '../healing/HealingReporter';

declare const process: { env: { HEALING_MODE?: string } };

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
    await this.clickHealedAction('loadSampleBtn', 'Load-Sample-Button-Action');
  }

  async clickReset(): Promise<void> {
    await this.clickHealedAction('resetBtn', 'Reset-Button-Action');
  }

  private async clickHealedAction(
    key: 'loadSampleBtn' | 'resetBtn',
    testIdentifier: string,
  ): Promise<void> {
    const mode = parseHealingMode(process.env.HEALING_MODE);
    const result = await this.locators.resolveAsync(key, mode, 500);

    if (mode === 'OBSERVE' && result.status !== 'resolved-primary') {
      await HealingReporter.write(testIdentifier, result, 'not-attempted', null, key);
      throw new Error(
        `HEALING_MODE=OBSERVE: primary ${key} did not resolve; fallback was evaluated but the action was not executed.`,
      );
    }

    if (result.status === 'not-recovered') {
      await HealingReporter.write(testIdentifier, result, 'not-attempted', null, key);
      throw new Error(
        `Locator resolution failed for ${key}: ${result.primaryFailure?.reason ?? 'not-found'}. No fallback action was executed.`,
      );
    }

    let actionOutcome: HealingActionOutcome = 'not-attempted';
    try {
      await result.locator?.click({ timeout: 5000 });
      actionOutcome = 'succeeded';
      await HealingReporter.write(testIdentifier, result, actionOutcome, null, key);
    } catch (error) {
      actionOutcome = 'failed';
      const actionError =
        error instanceof Error ? `Playwright action failed: ${error.name}` : 'Playwright action failed';
      await HealingReporter.write(testIdentifier, result, actionOutcome, actionError, key);
      throw error;
    }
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
