const { test, expect } = require('../hooks/baseHooks');
const { LoginPage } = require('../pages/LoginPage');
const data = require('../test-data/loginData.json');
const constants = require('../utils/constants');

test.describe('Authentication Module', () => {

  // ✅ Valid Users
  for (const user of data.validUsers) {
    test(`Valid login for user: ${user.username}`, async ({ page }) => {
      const loginPage = new LoginPage(page);

      await loginPage.navigate();
      await loginPage.login(user.username, user.password);
      await expect(page).toHaveURL(constants.INVENTORY_URL);
    });
  }

  // ✅ Locked Out Users
  for (const user of data.lockedUsers) {
    test(`Locked user validation: ${user.username}`, async ({ page }) => {
      const loginPage = new LoginPage(page);

      await loginPage.navigate();
      await loginPage.login(user.username, user.password);

      await expect(await loginPage.getErrorMessage())
        .toContain(user.errorMessage);

      await loginPage.dismissError();
      await expect(loginPage.errorMessage).toBeHidden();
    });
  }

  // ✅ Invalid Credentials
  for (const user of data.invalidUsers) {
    test(`Invalid login: ${user.username}`, async ({ page }) => {
      const loginPage = new LoginPage(page);

      await loginPage.navigate();
      await loginPage.login(user.username, user.password);

      await expect(await loginPage.getErrorMessage())
        .toContain(user.errorMessage);
    });
  }

  // ✅ Blank Field Scenarios
  for (const scenario of data.blankCombinations) {
    test(`Blank field case: ${scenario.errorMessage}`, async ({ page }) => {
      const loginPage = new LoginPage(page);

      await loginPage.navigate();
      await loginPage.login(scenario.username, scenario.password);

      await expect(await loginPage.getErrorMessage())
        .toContain(scenario.errorMessage);
    });
  }
});