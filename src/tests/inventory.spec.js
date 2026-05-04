const { test, expect } = require('../hooks/baseHooks');
const { LoginPage } = require('../pages/LoginPage');
const { InventoryPage } = require('../pages/InventoryPage');
const { ProductDetailPage } = require('../pages/ProductDetailPage');
const loginData = require('../test-data/loginData.json');

test.describe('Product & Inventory Module', () => {

  // ✅ Helper: login
  async function loginAs(page, user) {
    const loginPage = new LoginPage(page);
    await loginPage.navigate();
    await loginPage.login(user.username, user.password);
  }

  // ✅ 1. Validate product count
  test('Validate product count on inventory page', async ({ page }) => {
    await loginAs(page, loginData.validUsers[0]); // standard_user

    const inventoryPage = new InventoryPage(page);
    const count = await inventoryPage.getProductCount();

    expect(count).toBeGreaterThan(0);
  });

  // ✅ 2. Sorting validations (Programmatic)
 test('Validate all product sorting options', async ({ page }) => {
  await loginAs(page, loginData.validUsers[0]);

  const inventoryPage = new InventoryPage(page);
  await inventoryPage.waitForInventoryPageToLoad();

  // ✅ A–Z
  await inventoryPage.selectSort('az');
  const namesAZ = await inventoryPage.getProductNames();
  const expectedAZ = [...namesAZ].sort();
  expect(namesAZ).toEqual(expectedAZ);

  // ✅ Z–A
  await inventoryPage.selectSort('za');
  const namesZA = await inventoryPage.getProductNames();
  const expectedZA = [...namesZA].sort().reverse();
  expect(namesZA).toEqual(expectedZA);

  // ✅ Price Low–High
  await inventoryPage.selectSort('lohi');
  const pricesLowHigh = await inventoryPage.getProductPrices();
  const expectedLowHigh = [...pricesLowHigh].sort((a, b) => a - b);
  expect(pricesLowHigh).toEqual(expectedLowHigh);

  // ✅ Price High–Low
  await inventoryPage.selectSort('hilo');
  const pricesHighLow = await inventoryPage.getProductPrices();
  const expectedHighLow = [...pricesHighLow].sort((a, b) => b - a);
  expect(pricesHighLow).toEqual(expectedHighLow);
});

  // ✅ 3. Validate listing vs detail page data
  test('Validate product data consistency between listing and detail page', async ({ page }) => {
    await loginAs(page, loginData.validUsers[0]);

    const inventoryPage = new InventoryPage(page);

    const listingName = (await inventoryPage.getProductNames())[0];
    const listingPrice = (await inventoryPage.getProductPrices())[0];
    const listingDesc = await inventoryPage.productDescriptions.nth(0).textContent();

    await inventoryPage.openProductByIndex(0);

    const detailPage = new ProductDetailPage(page);
    const detailData = await detailPage.getProductDetails();

    expect(detailData.name).toBe(listingName);
    expect(detailData.price).toBe(listingPrice);
    expect(detailData.description).toBe(listingDesc);
  });

  // ✅ 4. Validate broken images for problem_user
  test('Validate problem_user has broken images', async ({ page }) => {

    // Login as standard_user
    await loginAs(page, loginData.validUsers.find(u => u.username === 'standard_user'));
    const inventoryStandard = new InventoryPage(page);
    const standardImages = await inventoryStandard.getImageSources();

    // Login as problem_user
    await page.context().clearCookies();
    await loginAs(page, loginData.validUsers.find(u => u.username === 'problem_user'));
    const inventoryProblem = new InventoryPage(page);
    const problemImages = await inventoryProblem.getImageSources();

    expect(problemImages).not.toEqual(standardImages);
  });

});