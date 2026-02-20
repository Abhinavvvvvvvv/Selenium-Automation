const { By } = require('selenium-webdriver');
const { Select } = require('selenium-webdriver/lib/select');

class InventoryPage {
  constructor(driver) {
    this.driver = driver;
  }

  async addProductByIndex(index) {
    const items = await this.driver.findElements(By.className('inventory_item'));
    const button = await items[index].findElement(By.tagName('button'));
    await button.click();
  }

  async openCart() {
    await this.driver.findElement(By.className('shopping_cart_link')).click();
  }

  async sortBy(value) {
    const dropdown = await this.driver.findElement(By.className('product_sort_container'));
    const select = new Select(dropdown);
    await select.selectByValue(value);
  }
}

module.exports = InventoryPage;
