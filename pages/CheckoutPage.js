const { By, until } = require('selenium-webdriver');

class CheckoutPage {
  constructor(driver) {
    this.driver = driver;
  }

  firstName = By.css('[data-test="firstName"]');
  lastName = By.css('[data-test="lastName"]');
  postalCode = By.css('[data-test="postalCode"]');
  continueBtn = By.css('[data-test="continue"]');
  finishBtn = By.css('[data-test="finish"]');
  backHomeBtn = By.css('[data-test="back-to-products"]');

  async fillInformation(first, last, zip) {
    await this.driver.findElement(this.firstName).sendKeys(first);
    await this.driver.findElement(this.lastName).sendKeys(last);
    await this.driver.findElement(this.postalCode).sendKeys(zip);
  }

  async clickContinue() {
    await this.driver.findElement(this.continueBtn).click();
    await this.driver.wait(until.urlContains('checkout-step-two.html'), 5000);
  }

  async finishCheckout() {
    await this.driver.findElement(this.finishBtn).click();
    await this.driver.wait(until.urlContains('checkout-complete.html'), 5000);
  }

  async backToHome() {
    await this.driver.findElement(this.backHomeBtn).click();
    await this.driver.wait(until.urlContains('inventory.html'), 5000);
  }
}

module.exports = CheckoutPage;