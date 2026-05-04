/**
 * ═══════════════════════════════════════════════════════════════
 *  BASE FIXTURES — Pre-instantiated Page Objects
 * ═══════════════════════════════════════════════════════════════
 *
 *  Extends baseHooks with reusable fixtures that inject
 *  ready-to-use page objects into tests, eliminating boilerplate.
 *
 *  Available fixtures:
 *    loginPage     — LoginPage instance (not logged in)
 *    inventoryPage — InventoryPage instance
 *    cartPage      — CartPage instance
 *    loggedInPage  — Page already logged in as standard_user
 *
 *  Usage:
 *    const { test, expect } = require('../hooks/baseFixtures');
 *    test('example', async ({ loggedInPage, cartPage }) => { ... });
 * ═══════════════════════════════════════════════════════════════
 */

const { test: baseTest, expect } = require('./baseHooks');
const { LoginPage } = require('../pages/LoginPage');
const { InventoryPage } = require('../pages/InventoryPage');
const { CartPage } = require('../pages/CartPage');
const loginData = require('../test-data/loginData.json');

const test = baseTest.extend({
  // ── LoginPage fixture — navigated to login page, not logged in ──
  loginPage: async ({ page }, use) => {
    const loginPage = new LoginPage(page);
    await loginPage.navigate();
    await use(loginPage);
  },

  // ── InventoryPage fixture — instance only, requires login first ──
  inventoryPage: async ({ page }, use) => {
    const inventoryPage = new InventoryPage(page);
    await use(inventoryPage);
  },

  // ── CartPage fixture — instance only, requires login first ──
  cartPage: async ({ page }, use) => {
    const cartPage = new CartPage(page);
    await use(cartPage);
  },

  // ── loggedInPage — page already logged in as standard_user ──
  // Includes login setup and post-test cleanup (clear cookies/storage)
  loggedInPage: async ({ page, context }, use) => {
    const loginPage = new LoginPage(page);
    await loginPage.navigate();

    const user = loginData.validUsers.find(u => u.username === 'standard_user');
    await loginPage.login(user.username, user.password);
    await page.waitForURL(/inventory.html/);

    // Provide logged-in page to the test
    await use(page);

    // Teardown: clear session to prevent state leakage between tests
    await context.clearCookies();
    await page.evaluate(() => {
      localStorage.clear();
      sessionStorage.clear();
    });
  },
});

module.exports = { test, expect };
