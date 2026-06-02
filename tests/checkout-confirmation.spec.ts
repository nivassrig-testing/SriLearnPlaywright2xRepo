import { test, expect } from '@playwright/test';

test.describe('Checkout Confirmation Page', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await page.locator('#user-name').fill('standard_user');
    await page.locator('#password').fill('secret_sauce');
    await page.locator('#login-button').click();
    await expect(page).toHaveURL('/inventory.html');
    await page.locator('.inventory_item').first().locator('button').click();
    await page.locator('.shopping_cart_link').click();
    await page.locator('[data-test="checkout"]').click();
    await page.locator('[data-test="firstName"]').fill('John');
    await page.locator('[data-test="lastName"]').fill('Doe');
    await page.locator('[data-test="postalCode"]').fill('12345');
    await page.locator('[data-test="continue"]').click();
    await page.locator('[data-test="finish"]').click();
    await expect(page).toHaveURL('/checkout-complete.html');
  });

  test('lands on correct URL', async ({ page }) => {
    await expect(page).toHaveURL('/checkout-complete.html');
  });

  test('shows page header', async ({ page }) => {
    await expect(page.locator('.header_secondary_container')).toContainText('Checkout: Complete!');
  });

  test('shows thank you message', async ({ page }) => {
    await expect(page.locator('[data-test="complete-header"]')).toHaveText('Thank you for your order!');
  });

  test('shows dispatch confirmation text', async ({ page }) => {
    await expect(page.locator('[data-test="complete-text"]')).toContainText(
      'Your order has been dispatched'
    );
  });

  test('shows pony express image', async ({ page }) => {
    const img = page.locator('[data-test="pony-express"]');
    await expect(img).toBeVisible();
    await expect(img).toHaveAttribute('src', /\S+/);
  });

  test('cart badge is cleared after order', async ({ page }) => {
    await expect(page.locator('.shopping_cart_badge')).not.toBeVisible();
  });

  test('back home button is visible and labelled correctly', async ({ page }) => {
    const btn = page.locator('[data-test="back-to-products"]');
    await expect(btn).toBeVisible();
    await expect(btn).toHaveText('Back Home');
  });

  test('back home navigates to products page', async ({ page }) => {
    await page.locator('[data-test="back-to-products"]').click();
    await expect(page).toHaveURL('/inventory.html');
  });

  test('products page is fully functional after returning home', async ({ page }) => {
    await page.locator('[data-test="back-to-products"]').click();
    await expect(page.locator('.inventory_list')).toBeVisible();
    await expect(page.locator('.inventory_item')).toHaveCount(6);
  });
});
