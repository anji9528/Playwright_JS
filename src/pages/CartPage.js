class CartPage {
  constructor(page) {
    this.page = page;

    // Inventory page locators (for add/remove from listing)
    this.addToCartButtons = page.locator('button[id^="add-to-cart-"]');
    this.removeButtons = page.locator('button[id^="remove-"]');
    this.cartBadge = page.locator('.shopping_cart_badge');
    this.cartLink = page.locator('.shopping_cart_link');

    // Cart page locators
    this.cartItems = page.locator('.cart_item');
    this.cartItemNames = page.locator('.cart_item .inventory_item_name');
    this.cartItemPrices = page.locator('.cart_item .inventory_item_price');
    this.cartItemRemoveButtons = page.locator('.cart_item button[id^="remove-"]');
    this.continueShoppingButton = page.locator('#continue-shopping');
    this.checkoutButton = page.locator('#checkout');

    // Sidebar / logout locators
    this.menuButton = page.locator('#react-burger-menu-btn');
    this.logoutLink = page.locator('#logout_sidebar_link');
  }

  // ── Inventory page actions ──

  async addProductToCartByIndex(index) {
    await this.addToCartButtons.nth(index).click();
  }

  async removeProductFromInventoryByIndex(index) {
    await this.removeButtons.nth(index).click();
  }

  async getCartBadgeCount() {
    const isVisible = await this.cartBadge.isVisible();
    if (!isVisible) return 0;
    const text = await this.cartBadge.textContent();
    return parseInt(text, 10);
  }

  async goToCart() {
    await this.cartLink.click();
    await this.page.waitForURL(/cart.html/);
  }

  // ── Cart page actions ──

  async getCartItemCount() {
    return await this.cartItems.count();
  }

  async getCartItemNames() {
    return await this.cartItemNames.allTextContents();
  }

  async getCartItemPrices() {
    const prices = await this.cartItemPrices.allTextContents();
    return prices.map(p => parseFloat(p.replace('$', '')));
  }

  async removeCartItemByIndex(index) {
    await this.cartItemRemoveButtons.nth(index).click();
  }

  async clickContinueShopping() {
    await this.continueShoppingButton.click();
    await this.page.waitForURL(/inventory.html/);
  }

  async clickCheckout() {
    await this.checkoutButton.click();
  }

  // ── Logout action ──

  async logout() {
    await this.menuButton.click();
    await this.logoutLink.waitFor({ state: 'visible', timeout: 5000 });
    await this.logoutLink.click();
    await this.page.waitForURL(/.*saucedemo\.com\/?$/);
  }
}

module.exports = { CartPage };
