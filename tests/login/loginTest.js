const { Builder, By, until } = require('selenium-webdriver');
const chrome = require('selenium-webdriver/chrome');
const assert = require('assert');
const LoginPage = require('../../pages/LoginPage');

describe('Login Module Tests', function () {
  this.timeout(60000);

  let driver;
  let loginPage;

  beforeEach(async function () {
    let options = new chrome.Options();
    options.addArguments(
      '--headless=new',
      '--disable-gpu',
      '--no-sandbox',
      '--disable-dev-shm-usage'
    );

    driver = await new Builder()
      .forBrowser('chrome')
      .setChromeOptions(options)
      .build();

    loginPage = new LoginPage(driver);
    await loginPage.open();
  });

  afterEach(async function () {
    if (driver) await driver.quit();
  });

  // -------------------------
  // Functional Tests
  // -------------------------

  it('Valid Login', async function () {
    await loginPage.login('standard_user', 'secret_sauce');
    await driver.wait(until.urlContains('inventory'), 10000);
    const url = await driver.getCurrentUrl();
    assert.ok(url.includes('inventory'));
  });

  it('Invalid Login', async function () {
    await loginPage.login('invalid_user', 'wrong_pass');
    const error = await loginPage.getErrorMessage();
    assert.ok(error.includes('Username and password do not match'));
  });

  it('Empty Username', async function () {
    await loginPage.login('', 'secret_sauce');
    const error = await loginPage.getErrorMessage();
    assert.ok(error.includes('Username is required'));
  });

  it('Empty Password', async function () {
    await loginPage.login('standard_user', '');
    const error = await loginPage.getErrorMessage();
    assert.ok(error.includes('Password is required'));
  });

  it('Locked out user cannot login', async function () {
    await loginPage.login('locked_out_user', 'secret_sauce');
    const error = await loginPage.getErrorMessage();
    assert.ok(error.toLowerCase().includes('locked out'));
  });

  it('Error message is displayed for invalid login', async function () {
    await loginPage.login('wrong', 'wrong');
    const errorElement = await driver.findElement(By.css('[data-test="error"]'));
    assert.strictEqual(await errorElement.isDisplayed(), true);
  });

  it('Pressing Enter submits login form', async function () {
    const username = await driver.findElement(By.id('user-name'));
    await username.sendKeys('standard_user');
    await driver.findElement(By.id('password')).sendKeys('secret_sauce');
    await driver.findElement(By.id('password')).sendKeys('\n');

    await driver.wait(until.urlContains('inventory'), 10000);
    const url = await driver.getCurrentUrl();
    assert.ok(url.includes('inventory'));
  });

  // -------------------------
  // UI Validation Tests
  // -------------------------

  it('Login page URL validation', async function () {
    const url = await driver.getCurrentUrl();
    assert.ok(url.includes('saucedemo'));
  });

  it('Username field is displayed', async function () {
    const element = await driver.findElement(By.id('user-name'));
    assert.strictEqual(await element.isDisplayed(), true);
  });

  it('Password field is displayed', async function () {
    const element = await driver.findElement(By.id('password'));
    assert.strictEqual(await element.isDisplayed(), true);
  });

  it('Login button is displayed', async function () {
    const element = await driver.findElement(By.id('login-button'));
    assert.strictEqual(await element.isDisplayed(), true);
  });

  it('Username placeholder is correct', async function () {
    const element = await driver.findElement(By.id('user-name'));
    const placeholder = await element.getAttribute('placeholder');
    assert.strictEqual(placeholder, 'Username');
  });

  it('Password placeholder is correct', async function () {
    const element = await driver.findElement(By.id('password'));
    const placeholder = await element.getAttribute('placeholder');
    assert.strictEqual(placeholder, 'Password');
  });

  it('Login button text is correct', async function () {
    const button = await driver.findElement(By.id('login-button'));
    const text = await button.getAttribute('value');
    assert.strictEqual(text, 'Login');
  });

  it('Username field accepts input', async function () {
    const username = await driver.findElement(By.id('user-name'));
    await username.sendKeys('test_user');
    const value = await username.getAttribute('value');
    assert.strictEqual(value, 'test_user');
  });

  it('Password field accepts input', async function () {
    const password = await driver.findElement(By.id('password'));
    await password.sendKeys('test_pass');
    const value = await password.getAttribute('value');
    assert.strictEqual(value, 'test_pass');
  });

});
