class ProductDetailPage {
  constructor(page) {
    this.page = page;

    this.productName = page.locator('.inventory_details_name');
    this.productPrice = page.locator('.inventory_details_price');
    this.productDescription = page.locator('.inventory_details_desc');
  }

  async getProductDetails() {
    return {
      name: await this.productName.textContent(),
      price: parseFloat(
        (await this.productPrice.textContent()).replace('$', '')
      ),
      description: await this.productDescription.textContent()
    };
  }
}

module.exports = { ProductDetailPage };
``