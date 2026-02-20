const { Builder, By, until } = require('selenium-webdriver');
const chrome = require('selenium-webdriver/chrome');
const assert = require('assert');
const LoginPage = require('../../pages/LoginPage');

describe('Inventory Module Tests', function () {
  let driver;
  let loginPage;

  beforeEach(async function () {
    const options = new chrome.Options();
    options.addArguments('--start-maximized');
    options.addArguments('--disable-gpu');
    options.addArguments('--no-sandbox');

    driver = await new Builder()
      .forBrowser('chrome')
      .setChromeOptions(options)
      .build();

    loginPage = new LoginPage(driver);

    await loginPage.open();
    await loginPage.login('standard_user', 'secret_sauce');
    await driver.wait(until.urlContains('inventory'), 5000);
  });

  afterEach(async function () {
    if (driver) {
      await driver.quit();
    }
  });

  it('Verify product count is 6', async function () {
    const items = await driver.findElements(By.css('.inventory_item'));
    assert.strictEqual(items.length, 6);
  });

  it('Inventory page URL is correct after login', async function () {
    const url = await driver.getCurrentUrl();
    assert.ok(url.includes('inventory'));
  });

  it('All product names are displayed', async function () {
    const names = await driver.findElements(By.css('.inventory_item_name'));
    assert.strictEqual(names.length, 6);
  });

  it('All product prices are displayed', async function () {
    const prices = await driver.findElements(By.css('.inventory_item_price'));
    assert.strictEqual(prices.length, 6);
  });

  it('Shopping cart icon is always visible', async function () {
    const cart = await driver.findElement(By.css('.shopping_cart_link'));
    assert.ok(await cart.isDisplayed());
  });

  it('Add first product and verify in cart', async function () {
    let button = await driver.findElement(By.css('.inventory_item button'));
    await button.click();

    const badge = await driver.findElement(By.css('.shopping_cart_badge'));
    assert.strictEqual(await badge.getText(), '1');
  });

  it('Add two products and verify in cart', async function () {
    const buttons = await driver.findElements(By.css('.inventory_item button'));
    await buttons[0].click();
    await buttons[1].click();

    const badge = await driver.findElement(By.css('.shopping_cart_badge'));
    assert.strictEqual(await badge.getText(), '2');
  });

  it('Remove product after adding', async function () {
    let button = await driver.findElement(By.css('.inventory_item button'));
    await button.click();

    button = await driver.findElement(By.css('.inventory_item button'));
    await button.click();

    const badges = await driver.findElements(By.css('.shopping_cart_badge'));
    assert.strictEqual(badges.length, 0);
  });

  it('Add button changes to Remove after adding', async function () {
    let button = await driver.findElement(By.css('.inventory_item button'));
    await button.click();

    button = await driver.findElement(By.css('.inventory_item button'));
    assert.strictEqual((await button.getText()).toLowerCase(), 'remove');
  });

  it('Remove button changes back to Add', async function () {
    let button = await driver.findElement(By.css('.inventory_item button'));
    await button.click();

    button = await driver.findElement(By.css('.inventory_item button'));
    await button.click();

    button = await driver.findElement(By.css('.inventory_item button'));
    assert.strictEqual((await button.getText()).toLowerCase(), 'add to cart');
  });

  it('Each product has an image', async function () {
    const images = await driver.findElements(By.css('.inventory_item_img img'));
    assert.strictEqual(images.length, 6);
  });

  it('Each product has a description', async function () {
    const desc = await driver.findElements(By.css('.inventory_item_desc'));
    assert.strictEqual(desc.length, 6);
  });

  it('All products initially show Add to Cart button', async function () {
    const buttons = await driver.findElements(By.css('.inventory_item button'));
    for (let btn of buttons) {
      assert.strictEqual((await btn.getText()).toLowerCase(), 'add to cart');
    }
  });

  it('Cart badge disappears when cart is empty', async function () {
    const badges = await driver.findElements(By.css('.shopping_cart_badge'));
    assert.strictEqual(badges.length, 0);
  });

  it('Clicking same product twice adds then removes item', async function () {
    let button = await driver.findElement(By.css('.inventory_item button'));
    await button.click();

    button = await driver.findElement(By.css('.inventory_item button'));
    await button.click();

    const badges = await driver.findElements(By.css('.shopping_cart_badge'));
    assert.strictEqual(badges.length, 0);
  });

  it('Cart state persists after page refresh', async function () {
    let button = await driver.findElement(By.css('.inventory_item button'));
    await button.click();

    await driver.navigate().refresh();
    await driver.wait(until.urlContains('inventory'), 5000);

    const badge = await driver.findElement(By.css('.shopping_cart_badge'));
    assert.strictEqual(await badge.getText(), '1');
  });

  it('Footer text is visible', async function () {
    const footer = await driver.findElement(By.css('.footer_copy'));
    assert.ok(await footer.isDisplayed());
  });

  it('All product names are non-empty', async function () {
    const names = await driver.findElements(By.className('inventory_item_name'));
    for (let name of names) {
      const text = await name.getText();
      assert.ok(text.trim().length > 0);
    }
  });

  it('All product prices start with $', async function () {
    const prices = await driver.findElements(By.className('inventory_item_price'));
    for (let price of prices) {
      const text = await price.getText();
      assert.ok(text.startsWith('$'));
    }
  });

  it('All product images are displayed', async function () {
    const images = await driver.findElements(By.css('.inventory_item img'));
    for (let img of images) {
      assert.strictEqual(await img.isDisplayed(), true);
    }
  });

  it('Sort Z to A works', async function () {
    const dropdown = await driver.findElement(By.className('product_sort_container'));
    await dropdown.click();
    await dropdown.findElement(By.css('option[value="za"]')).click();
    await driver.sleep(500);

    const items = await driver.findElements(By.className('inventory_item_name'));
    assert.ok(items.length > 0);
  });

  it('Sort Price High to Low works', async function () {
    const dropdown = await driver.findElement(By.className('product_sort_container'));
    await dropdown.click();
    await dropdown.findElement(By.css('option[value="hilo"]')).click();
    await driver.sleep(500);

    const prices = await driver.findElements(By.className('inventory_item_price'));
    const first = parseFloat((await prices[0].getText()).replace('$', ''));
    const second = parseFloat((await prices[1].getText()).replace('$', ''));

    assert.ok(first >= second);
  });

  it('Clicking product name opens detail page', async function () {
    const firstProduct = await driver.findElement(By.className('inventory_item_name'));
    const nameText = await firstProduct.getText();

    await firstProduct.click();
    await driver.wait(until.elementLocated(By.className('inventory_details_name')), 5000);

    const detailName = await driver.findElement(By.className('inventory_details_name')).getText();
    assert.strictEqual(detailName, nameText);
  });

});
