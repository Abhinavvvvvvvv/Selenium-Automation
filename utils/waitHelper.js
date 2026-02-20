const { until } = require('selenium-webdriver');

async function waitForUrlContains(driver, text) {
  await driver.wait(async () => {
    const url = await driver.getCurrentUrl();
    return url.includes(text);
  }, 5000);
}

async function waitForElement(driver, locator) {
  await driver.wait(until.elementLocated(locator), 5000);
}

module.exports = {
  waitForUrlContains,
  waitForElement
};
