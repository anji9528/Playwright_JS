/**
 * Login Fixture — extends baseHooks
 *
 * Provides a `loggedInPage` fixture that logs in as standard_user
 * and inherits all centralized hooks (screenshot on failure, console capture, timing).
 *
 * NOTE: Prefer using baseFixtures.js which provides this and more.
 * This file is kept for backward compatibility.
 */
const { test: baseTest, expect } = require('../hooks/baseHooks');
const { LoginPage } = require('../pages/LoginPage');
const loginData = require('../test-data/loginData.json');

const test = baseTest.extend({
  loggedInPage: async ({ page }, use) => {
    const loginPage = new LoginPage(page);

    // Perform login with standard_user
    await loginPage.navigate();
    await loginPage.login(
      loginData.validUsers.find(u => u.username === 'standard_user').username,
      loginData.validUsers.find(u => u.username === 'standard_user').password
    );

    // Provide logged-in page to tests
    await use(page);
  },
});

module.exports = { test, expect };