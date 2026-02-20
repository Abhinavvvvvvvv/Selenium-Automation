const { By, until } = require('selenium-webdriver');

class CartPage {
  constructor(driver) {
    this.driver = driver;
  }

  // LOCATORS
  backpackAdd = By.css('[data-test="add-to-cart-sauce-labs-backpack"]');
  bikeLightAdd = By.css('[data-test="add-to-cart-sauce-labs-bike-light"]');
  cartIcon = By.css('[data-test="shopping-cart-link"]');
  badge = By.css('[data-test="shopping-cart-badge"]');
  continueShopping = By.css('[data-test="continue-shopping"]');
  checkoutBtn = By.css('[data-test="checkout"]');

  async addBackpack() {
    await this.driver.findElement(this.backpackAdd).click();
  }

  async addBikeLight() {
    await this.driver.findElement(this.bikeLightAdd).click();
  }

  async openCart() {
    await this.driver.findElement(this.cartIcon).click();
    await this.driver.wait(until.urlContains('cart.html'), 5000);
  }

  async continueShoppingClick() {
    await this.driver.findElement(this.continueShopping).click();
    await this.driver.wait(until.urlContains('inventory.html'), 5000);
  }

  async proceedToCheckout() {
    await this.driver.findElement(this.checkoutBtn).click();
    await this.driver.wait(until.urlContains('checkout-step-one.html'), 5000);
  }

  async waitForBadgeCount(expected) {
    await this.driver.wait(async () => {
      const elements = await this.driver.findElements(this.badge);
      if (elements.length === 0 && expected === 0) return true;
      if (elements.length === 0) return false;
      const text = await elements[0].getText();
      return parseInt(text) === expected;
    }, 5000);
  }
}

module.exports = CartPage;