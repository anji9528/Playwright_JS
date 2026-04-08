class InventoryPage {
  constructor(page) {
    this.page = page;

    this.pageTitle = page.locator('.title');
    this.inventoryItems = page.locator('.inventory_item');

    this.productNames = page.locator('.inventory_item_name');
    this.productPrices = page.locator('.inventory_item_price');
    this.productDescriptions = page.locator('.inventory_item_desc');

    this.sortDropdown = page.locator('[data-test="product_sort_container"], .product_sort_container');
    this.productImages = page.locator('.inventory_item_img img');
  }

  async getProductCount() {
    return await this.inventoryItems.count();
  }

  async getProductNames() {
    return await this.productNames.allTextContents();
  }

  async getProductPrices() {
    const prices = await this.productPrices.allTextContents();
    return prices.map(p => parseFloat(p.replace('$', '')));
  }

  async selectSort(optionValue) {
    await this.sortDropdown.first().waitFor({ state: 'visible', timeout: 10000 });
    await this.sortDropdown.first().selectOption(optionValue);
  }

  async waitForInventoryPageToLoad() {
    await this.page.waitForURL(/inventory.html/);
    await Promise.all([
      this.pageTitle.waitFor({ state: 'visible', timeout: 10000 }),
      this.inventoryItems.first().waitFor({ state: 'visible', timeout: 10000 }),
      this.sortDropdown.first().waitFor({ state: 'visible', timeout: 10000 })
    ]);
  }



  async openProductByIndex(index) {
    await this.productNames.nth(index).click();
  }

  async getImageSources() {
    return await this.productImages.evaluateAll(
      imgs => imgs.map(img => img.getAttribute('src'))
    );
  }
}

module.exports = { InventoryPage };