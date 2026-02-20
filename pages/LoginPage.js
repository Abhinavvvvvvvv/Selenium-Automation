const { By, until } = require('selenium-webdriver');

class LoginPage {
  constructor(driver) {
    this.driver = driver;

    this.usernameInput = By.id('user-name');
    this.passwordInput = By.id('password');
    this.loginButton = By.id('login-button');
    this.errorMessage = By.css('[data-test="error"]');
  }

  async open() {
    await this.driver.get('https://www.saucedemo.com/');
    await this.driver.wait(until.elementLocated(this.loginButton), 7000);
  }

  async login(username, password) {
    const user = await this.driver.findElement(this.usernameInput);
    await user.clear();
    await user.sendKeys(username);

    const pass = await this.driver.findElement(this.passwordInput);
    await pass.clear();
    await pass.sendKeys(password);

    const button = await this.driver.findElement(this.loginButton);
    await button.click();
  }

  async getErrorMessage() {
    const error = await this.driver.wait(
      until.elementLocated(this.errorMessage),
      7000
    );
    return await error.getText();
  }
}

module.exports = LoginPage;
