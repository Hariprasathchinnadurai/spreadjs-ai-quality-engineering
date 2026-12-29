import { defineConfig, devices } from '@playwright/test';

declare const process: { env: { CI?: string; HEADED?: string } };

/**
 * Read environment variables from file.
 * https://github.com/motdotla/dotenv
 */
// import dotenv from 'dotenv';
// import path from 'path';
// dotenv.config({ path: path.resolve(__dirname, '.env') });

/**
 * See https://playwright.dev/docs/test-configuration.
 */
export default defineConfig({
  testDir: './tests',
  /* Run tests in files in parallel */
  fullyParallel: true,
  /* Fail the build on CI if you accidentally left test.only in the source code. */
  forbidOnly: !!process.env.CI,
  /* Retry on CI only */
  retries: process.env.CI ? 2 : 0,
  /* Opt out of parallel tests on CI. */
  workers: process.env.CI ? 1 : undefined,
  /* Reporter to use. 'open: never' avoids blocking on a report server after failures. */
  reporter: [
    ['list'],
    ['html', { open: 'never' }],
    ['json', { outputFile: 'playwright-report/test-results.json' }],
  ],
  /* Shared settings for all the projects below. See https://playwright.dev/docs/api/class-testoptions. */
  use: {
    /* Base URL to use in actions like `await page.goto('')`. */
    baseURL: 'http://localhost:5173/',

    /* Keep traces and screenshots only for failed tests. */
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    // GitHub-hosted Ubuntu has no desktop session. Keep CI headless and allow
    // local headed debugging with HEADED=1.
    headless: process.env.CI ? true : process.env.HEADED !== '1',
  
  },

  webServer: [
    ...(process.env.PLAYWRIGHT_NO_SERVER === '1' || process.env.PLAYWRIGHT_NO_DEV_SERVER === '1'
      ? []
      : [{
          command: 'npm run dev -- --host localhost --port 5173',
          url: 'http://localhost:5173/',
          reuseExistingServer: !process.env.CI,
          timeout: 120_000,
        }]),
    ...(process.env.PLAYWRIGHT_PREVIEW === '1'
      ? [{
          command: 'npm run build && npm run preview -- --host 127.0.0.1 --port 4173',
          url: 'http://127.0.0.1:4173/',
          reuseExistingServer: !process.env.CI,
          timeout: 120_000,
        }]
      : []),
  ],

  /* Browser-independent unit tests run once in 'unit'; browser projects exclude them. */
  projects: [
    {
      // Pure TypeScript tests (no page fixture), so no browser is launched and no dev server is needed.
      name: 'unit',
      testMatch: 'unit/**/*.spec.ts',
    },

    {
      name: 'chromium',
      testIgnore: ['unit/**', 'visual/**', 'security/**', 'performance/**', 'healing/**'],
      use: { ...devices['Desktop Chrome'] },
    },

    {
      name: 'firefox',
      testIgnore: ['unit/**', 'visual/**', 'security/**', 'performance/**', 'healing/**'],
      use: { ...devices['Desktop Firefox'] },
    },

    {
      name: 'visual',
      testMatch: 'visual/**/*.spec.ts',
      use: {
        ...devices['Desktop Chrome'],
        viewport: { width: 1280, height: 720 },
        deviceScaleFactor: 1,
        colorScheme: 'light',
        reducedMotion: 'reduce',
      },
    },

    {
      name: 'security',
      testMatch: 'security/**/*.spec.ts',
      use: { ...devices['Desktop Chrome'] },
    },

    {
      name: 'healing',
      testMatch: 'healing/**/*.spec.ts',
      use: { ...devices['Desktop Chrome'] },
    },

    {
      name: 'performance',
      testMatch: 'performance/**/*.spec.ts',
      workers: 1,
      fullyParallel: false,
      use: { ...devices['Desktop Chrome'] },
    },

    /* Test against mobile viewports. */
    // {
    //   name: 'Mobile Chrome',
    //   use: { ...devices['Pixel 5'] },
    // },
    // {
    //   name: 'Mobile Safari',
    //   use: { ...devices['iPhone 12'] },
    // },

    /* Test against branded browsers. */
    // {
    //   name: 'Microsoft Edge',
    //   use: { ...devices['Desktop Edge'], channel: 'msedge' },
    // },
    // {
    //   name: 'Google Chrome',
    //   use: { ...devices['Desktop Chrome'], channel: 'chrome' },
    // },
  ],

  /* Run your local dev server before starting the tests */
  // webServer: {
  //   command: 'npm run start',
  //   url: 'http://localhost:3000',
  //   reuseExistingServer: !process.env.CI,
  // },
});
