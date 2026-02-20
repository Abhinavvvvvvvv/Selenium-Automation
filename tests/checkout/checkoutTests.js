const { Builder, By } = require('selenium-webdriver');
const chrome = require('selenium-webdriver/chrome');
const assert = require('assert');

const LoginPage = require('../../pages/LoginPage');
const CartPage = require('../../pages/CartPage');
const CheckoutPage = require('../../pages/CheckoutPage');

describe('Checkout Module Tests', function () {
  this.timeout(60000);
  let driver;
  let cart;
  let login;
  let checkout;

  beforeEach(async () => {
    const options = new chrome.Options();
    options.addArguments(
      '--incognito',
      '--disable-gpu',
      '--no-sandbox',
      '--disable-dev-shm-usage',
      '--disable-extensions',
      '--disable-notifications',
      '--disable-sync',
      '--no-first-run'
    );

    driver = await new Builder()
      .forBrowser('chrome')
      .setChromeOptions(options)
      .build();

    await driver.get('https://www.saucedemo.com/');

    login = new LoginPage(driver);
    cart = new CartPage(driver);
    checkout = new CheckoutPage(driver);

    await login.login('standard_user', 'secret_sauce');

    await cart.addBackpack();
    await cart.openCart();
    await cart.proceedToCheckout();
  });

  afterEach(async () => {
    await driver.quit();
  });

  it('Checkout page loads correctly', async () => {
    const url = await driver.getCurrentUrl();
    assert(url.includes('checkout-step-one.html'));
  });

  it('Cannot continue with empty fields', async () => {
    await driver.findElement(By.css('[data-test="continue"]')).click();
    const error = await driver.findElement(By.css('[data-test="error"]')).isDisplayed();
    assert(error);
  });

  it('Fill checkout info → navigate to overview', async () => {
    await checkout.fillInformation('aaaa', 'aaaa', '707070');
    await checkout.clickContinue();
    const url = await driver.getCurrentUrl();
    assert(url.includes('checkout-step-two.html'));
  });

  it('Overview page shows item', async () => {
    await checkout.fillInformation('aaaa', 'aaaa', '707070');
    await checkout.clickContinue();
    const item = await driver.findElement(By.className('inventory_item_name')).isDisplayed();
    assert(item);
  });

  it('Finish completes order', async () => {
    await checkout.fillInformation('aaaa', 'aaaa', '707070');
    await checkout.clickContinue();
    await checkout.finishCheckout();
    const url = await driver.getCurrentUrl();
    assert(url.includes('checkout-complete.html'));
  });

  it('Success message is displayed', async () => {
    await checkout.fillInformation('aaaa', 'aaaa', '707070');
    await checkout.clickContinue();
    await checkout.finishCheckout();
    const success = await driver.findElement(By.css('[data-test="complete-header"]')).isDisplayed();
    assert(success);
  });

  it('Back Home returns to inventory', async () => {
    await checkout.fillInformation('aaaa', 'aaaa', '707070');
    await checkout.clickContinue();
    await checkout.finishCheckout();
    await checkout.backToHome();
    const url = await driver.getCurrentUrl();
    assert(url.includes('inventory.html'));
  });

  it('Cancel button returns to cart', async () => {
    await driver.findElement(By.css('[data-test="cancel"]')).click();
    const url = await driver.getCurrentUrl();
    assert(url.includes('cart.html'));
  });
});