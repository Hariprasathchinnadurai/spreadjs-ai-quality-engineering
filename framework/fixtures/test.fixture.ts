import { test as base } from '@playwright/test';
import { SpreadJSLabPage } from '../pages/SpreadJSLabPage';

type SpreadJSFixtures = {
  spreadLabPage: SpreadJSLabPage;
};

export const test = base.extend<SpreadJSFixtures>({
  spreadLabPage: async ({ page }, use) => {
    const spreadLabPage = new SpreadJSLabPage(page);
    await spreadLabPage.navigate();
    await spreadLabPage.waitForReady();
    await use(spreadLabPage);
  },
});

export { expect } from '@playwright/test';
