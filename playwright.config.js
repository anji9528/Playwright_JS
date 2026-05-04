// @ts-check
const { defineConfig, devices } = require('@playwright/test');

/**
 * ═══════════════════════════════════════════════════════════════
 *  PARALLEL EXECUTION CONFIGURATION
 * ═══════════════════════════════════════════════════════════════
 *
 *  Workers (thread count) — configurable via:
 *    ENV:  WORKERS=4 npx playwright test
 *    CLI:  npx playwright test --workers=4
 *    Default: 50% of CPU cores (Playwright default)
 *
 *  Browser selection — configurable via:
 *    ENV:  BROWSERS=chromium,firefox npx playwright test
 *    CLI:  npx playwright test --project=chromium --project=firefox
 *    Default: all defined browsers (chromium + firefox)
 *
 *  Headless mode — configurable via:
 *    ENV:  HEADLESS=true npx playwright test
 *    Default: false (headed mode for local development)
 *
 * ═══════════════════════════════════════════════════════════════
 */

// ── Read configurable values from environment ──
const workerCount = process.env.WORKERS
  ? parseInt(process.env.WORKERS, 10)
  : undefined; // undefined = Playwright auto (50% CPU cores)

const isHeadless = process.env.HEADLESS === 'true' || !!process.env.CI;
const retryCount = process.env.CI ? 2 : 1;

// ── Browser filter: only include projects matching BROWSERS env ──
const requestedBrowsers = process.env.BROWSERS
  ? process.env.BROWSERS.split(',').map(b => b.trim().toLowerCase())
  : null; // null = include all browsers

// ── Shared browser settings ──
const sharedBrowserSettings = {
  headless: isHeadless,
  screenshot: /** @type {const} */ ('only-on-failure'),
  video: /** @type {const} */ ('on'),
  trace: /** @type {const} */ ('on'),
  viewport: { width: 1280, height: 720 },
};

// ── All available browser projects ──
const allProjects = [
  {
    name: 'chromium',
    use: {
      ...devices['Desktop Chrome'],
      ...sharedBrowserSettings,
    },
  },
  {
    name: 'firefox',
    use: {
      ...devices['Desktop Firefox'],
      ...sharedBrowserSettings,
    },
  },
];

// ── Filter projects if BROWSERS env is set ──
const activeProjects = requestedBrowsers
  ? allProjects.filter(p => requestedBrowsers.includes(p.name))
  : allProjects;

/**
 * @see https://playwright.dev/docs/test-configuration
 */
module.exports = defineConfig({
  testDir: './src/tests',

  /* Run tests in files in parallel */
  fullyParallel: true,

  /* Fail the build on CI if you accidentally left test.only in the source code */
  forbidOnly: !!process.env.CI,

  /* Retry flaky tests — 1 locally, 2 on CI */
  retries: retryCount,

  /* Configurable worker count for parallel execution */
  workers: workerCount,

  /* Reporter: HTML + list + Allure */
  reporter: [
    ['html', { outputFolder: 'reports/html-report' }],
    ['list'],
    ['allure-playwright', { outputFolder: 'reports/allure-results' }],
  ],

  /* Shared settings for all projects */
  use: {
    baseURL: 'https://www.saucedemo.com',
    trace: 'on-first-retry',
  },

  /* Browser projects — filtered by BROWSERS env if set */
  projects: activeProjects,
});
