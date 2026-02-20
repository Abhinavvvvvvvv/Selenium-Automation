const { Builder, By } = require('selenium-webdriver');
const chrome = require('selenium-webdriver/chrome');
const assert = require('assert');

const LoginPage = require('../../pages/LoginPage');
const CartPage = require('../../pages/CartPage');

describe('Cart Module Tests', function () {
  this.timeout(60000);
  let driver;
  let cart;
  let login;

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

    await login.login('standard_user', 'secret_sauce');
  });

  afterEach(async () => {
    await driver.quit();
  });

  it('Add single product → badge shows 1', async () => {
    await cart.addBackpack();
    await cart.waitForBadgeCount(1);
  });

  it('Add two products → badge shows 2', async () => {
    await cart.addBackpack();
    await cart.addBikeLight();
    await cart.waitForBadgeCount(2);
  });

  it('Remove product → badge decreases', async () => {
    await cart.addBackpack();
    await cart.waitForBadgeCount(1);

    await driver.findElement(By.css('[data-test="remove-sauce-labs-backpack"]')).click();
    await cart.waitForBadgeCount(0);
  });

  it('Cart icon navigates to cart page', async () => {
    await cart.openCart();
    const url = await driver.getCurrentUrl();
    assert(url.includes('cart.html'));
  });

  it('Continue shopping returns to inventory', async () => {
    await cart.openCart();
    await cart.continueShoppingClick();
    const url = await driver.getCurrentUrl();
    assert(url.includes('inventory.html'));
  });

  it('Checkout button navigates to checkout page', async () => {
    await cart.addBackpack();
    await cart.openCart();
    await cart.proceedToCheckout();
    const url = await driver.getCurrentUrl();
    assert(url.includes('checkout-step-one.html'));
  });

  it('Cart badge disappears when empty', async () => {
    await cart.addBackpack();
    await cart.waitForBadgeCount(1);

    await driver.findElement(By.css('[data-test="remove-sauce-labs-backpack"]')).click();
    await cart.waitForBadgeCount(0);
  });

  it('Cart persists after page refresh', async () => {
    await cart.addBackpack();
    await cart.waitForBadgeCount(1);

    await driver.navigate().refresh();
    await cart.waitForBadgeCount(1);
  });
});