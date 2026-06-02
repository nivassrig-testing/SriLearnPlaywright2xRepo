import { test, expect } from '@playwright/test';

test.describe('Login Page', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('should display login form elements', async ({ page }) => {
    await expect(page.locator('#user-name')).toBeVisible();
    await expect(page.locator('#password')).toBeVisible();
    await expect(page.locator('#login-button')).toBeVisible();
  });

  test('successful login with valid credentials', async ({ page }) => {
    await page.locator('#user-name').fill('standard_user');
    await page.locator('#password').fill('secret_sauce');
    await page.locator('#login-button').click();

    await expect(page).toHaveURL('/inventory.html');
    await expect(page.locator('.inventory_list')).toBeVisible();
  });

  test('login fails with locked out user', async ({ page }) => {
    await page.locator('#user-name').fill('locked_out_user');
    await page.locator('#password').fill('secret_sauce');
    await page.locator('#login-button').click();

    await expect(page.locator('[data-test="error"]')).toContainText(
      'Epic sadface: Sorry, this user has been locked out.'
    );
  });

  test('login fails with invalid username', async ({ page }) => {
    await page.locator('#user-name').fill('invalid_user');
    await page.locator('#password').fill('secret_sauce');
    await page.locator('#login-button').click();

    await expect(page.locator('[data-test="error"]')).toContainText(
      'Username and password do not match'
    );
  });

  test('login fails with empty credentials', async ({ page }) => {
    await page.locator('#login-button').click();

    await expect(page.locator('[data-test="error"]')).toContainText(
      'Username is required'
    );
  });

  test('login fails with empty password', async ({ page }) => {
    await page.locator('#user-name').fill('standard_user');
    await page.locator('#login-button').click();

    await expect(page.locator('[data-test="error"]')).toContainText(
      'Password is required'
    );
  });

  test('error message is dismissible', async ({ page }) => {
    await page.locator('#login-button').click();
    const errorEl = page.locator('[data-test="error"]');
    await expect(errorEl).toBeVisible();

    await page.locator('.error-button').click();
    await expect(errorEl).not.toBeVisible();
  });
});
