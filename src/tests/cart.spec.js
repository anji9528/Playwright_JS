const { test, expect } = require('../hooks/baseHooks');
const { LoginPage } = require('../pages/LoginPage');
const { CartPage } = require('../pages/CartPage');
const { InventoryPage } = require('../pages/InventoryPage');
const loginData = require('../test-data/loginData.json');

test.describe('Cart Module', () => {

  // Helper: login as standard_user
  async function loginAsStandardUser(page) {
    const loginPage = new LoginPage(page);
    await loginPage.navigate();
    const user = loginData.validUsers.find(u => u.username === 'standard_user');
    await loginPage.login(user.username, user.password);
    await page.waitForURL(/inventory.html/);
  }

  // ✅ 1. Add multiple products and verify cart badge count updates after each addition
  test('Cart badge count updates correctly after each product addition', async ({ page }) => {
    await loginAsStandardUser(page);

    const cartPage = new CartPage(page);
    const inventoryPage = new InventoryPage(page);

    const totalProducts = await inventoryPage.getProductCount();
    const productsToAdd = Math.min(totalProducts, 3); // Add up to 3 products

    for (let i = 0; i < productsToAdd; i++) {
      await cartPage.addProductToCartByIndex(i);
      const badgeCount = await cartPage.getCartBadgeCount();
      expect(badgeCount).toBe(i + 1);
    }

    // Verify cart page shows the correct number of items
    await cartPage.goToCart();
    const cartItemCount = await cartPage.getCartItemCount();
    expect(cartItemCount).toBe(productsToAdd);
  });

  // ✅ 2. Remove a product from cart mid-session and validate remaining items are preserved
  test('Removing a product from cart preserves remaining items', async ({ page }) => {
    await loginAsStandardUser(page);

    const cartPage = new CartPage(page);
    const inventoryPage = new InventoryPage(page);

    // Get product names from inventory to verify later
    const allProductNames = await inventoryPage.getProductNames();

    // Add 3 products
    for (let i = 0; i < 3; i++) {
      await cartPage.addProductToCartByIndex(i);
    }

    await cartPage.goToCart();

    // Capture names before removal
    const cartNamesBefore = await cartPage.getCartItemNames();
    expect(cartNamesBefore).toHaveLength(3);

    // Remove the first item
    const removedProduct = cartNamesBefore[0];
    await cartPage.removeCartItemByIndex(0);

    // Verify remaining items
    const cartNamesAfter = await cartPage.getCartItemNames();
    expect(cartNamesAfter).toHaveLength(2);
    expect(cartNamesAfter).not.toContain(removedProduct);

    // Verify the remaining items are the correct ones
    expect(cartNamesAfter).toEqual(cartNamesBefore.slice(1));

    // Verify badge count updated
    const badgeCount = await cartPage.getCartBadgeCount();
    expect(badgeCount).toBe(2);
  });

  // ✅ 3. Cart state persists across page navigation
  test('Cart state persists across page navigation', async ({ page }) => {
    await loginAsStandardUser(page);

    const cartPage = new CartPage(page);
    const inventoryPage = new InventoryPage(page);

    // Add 2 products from inventory
    await cartPage.addProductToCartByIndex(0);
    await cartPage.addProductToCartByIndex(1);

    // Navigate to cart and capture items
    await cartPage.goToCart();
    const cartNamesBeforeNav = await cartPage.getCartItemNames();
    expect(cartNamesBeforeNav).toHaveLength(2);

    // Navigate away — back to inventory
    await cartPage.clickContinueShopping();

    // Verify badge is still showing correct count
    const badgeAfterNav = await cartPage.getCartBadgeCount();
    expect(badgeAfterNav).toBe(2);

    // Navigate back to cart
    await cartPage.goToCart();

    // Verify cart items are preserved
    const cartNamesAfterNav = await cartPage.getCartItemNames();
    expect(cartNamesAfterNav).toEqual(cartNamesBeforeNav);
    expect(cartNamesAfterNav).toHaveLength(2);
  });

  // ✅ 4. Cart state is cleared after logout and re-login (session isolation)
  // Simulates a fresh browser session by clearing cookies and storage after logout
  test('Cart state is cleared after logout and re-login', async ({ page, context }) => {
    await loginAsStandardUser(page);

    const cartPage = new CartPage(page);

    // Add 2 products
    await cartPage.addProductToCartByIndex(0);
    await cartPage.addProductToCartByIndex(1);

    // Verify badge shows 2
    const badgeBefore = await cartPage.getCartBadgeCount();
    expect(badgeBefore).toBe(2);

    // Logout
    await cartPage.logout();

    // Clear all browser state to simulate a fresh session (session isolation)
    await context.clearCookies();
    await page.evaluate(() => {
      localStorage.clear();
      sessionStorage.clear();
    });

    // Re-login as same user in the fresh session
    await loginAsStandardUser(page);

    // Verify cart is empty after fresh session re-login
    const badgeAfter = await cartPage.getCartBadgeCount();
    expect(badgeAfter).toBe(0);

    // Double-check by navigating to cart page
    await cartPage.goToCart();
    const cartItemCount = await cartPage.getCartItemCount();
    expect(cartItemCount).toBe(0);
  });

});
