const base = require('@playwright/test');
const { LoginPage } = require('../pages/LoginPage');
const loginData = require('../test-data/loginData.json');

const test = base.test.extend({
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

module.exports = { test, expect: base.expect };