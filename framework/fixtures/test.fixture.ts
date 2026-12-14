import { test as base } from '@playwright/test';
import { SpreadJSAdapter } from '../adapters/SpreadJSAdapter';
import { SpreadsheetComponent } from '../components/SpreadsheetComponent';
import { SpreadJSLabPage } from '../pages/SpreadJSLabPage';

type SpreadJSFixtures = {
  spreadLabPage: SpreadJSLabPage;
  spreadAdapter: SpreadJSAdapter;
  spreadsheet: SpreadsheetComponent;
};

export const test = base.extend<SpreadJSFixtures>({
  spreadLabPage: async ({ page }, use) => {
    const spreadLabPage = new SpreadJSLabPage(page);
    await spreadLabPage.navigate();
    await spreadLabPage.waitForReady();
    await use(spreadLabPage);
  },
  spreadAdapter: async ({ spreadLabPage }, use) => {
    await use(new SpreadJSAdapter(spreadLabPage.getSpreadsheetContainer()));
  },
  spreadsheet: async ({ page, spreadLabPage, spreadAdapter }, use) => {
    await use(new SpreadsheetComponent(page, spreadLabPage.getSpreadsheetContainer(), spreadAdapter));
  },
});

export { expect } from '@playwright/test';
