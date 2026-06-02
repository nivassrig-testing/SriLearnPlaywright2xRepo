import { test, expect } from '@playwright/test';

test.describe('Checkout', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await page.locator('#user-name').fill('standard_user');
    await page.locator('#password').fill('secret_sauce');
    await page.locator('#login-button').click();
    await expect(page).toHaveURL('/inventory.html');
    await page.locator('.inventory_item').first().locator('button').click();
    await page.locator('.shopping_cart_link').click();
    await expect(page).toHaveURL('/cart.html');
    await page.locator('[data-test="checkout"]').click();
    await expect(page).toHaveURL('/checkout-step-one.html');
  });

  test.describe('Step One — Customer Info', () => {
    test('should display checkout form elements', async ({ page }) => {
      await expect(page.locator('[data-test="firstName"]')).toBeVisible();
      await expect(page.locator('[data-test="lastName"]')).toBeVisible();
      await expect(page.locator('[data-test="postalCode"]')).toBeVisible();
      await expect(page.locator('[data-test="continue"]')).toBeVisible();
      await expect(page.locator('[data-test="cancel"]')).toBeVisible();
    });

    test('error when submitting empty form', async ({ page }) => {
      await page.locator('[data-test="continue"]').click();
      await expect(page.locator('[data-test="error"]')).toContainText('First Name is required');
    });

    test('error when first name is missing', async ({ page }) => {
      await page.locator('[data-test="lastName"]').fill('Doe');
      await page.locator('[data-test="postalCode"]').fill('12345');
      await page.locator('[data-test="continue"]').click();
      await expect(page.locator('[data-test="error"]')).toContainText('First Name is required');
    });

    test('error when last name is missing', async ({ page }) => {
      await page.locator('[data-test="firstName"]').fill('John');
      await page.locator('[data-test="postalCode"]').fill('12345');
      await page.locator('[data-test="continue"]').click();
      await expect(page.locator('[data-test="error"]')).toContainText('Last Name is required');
    });

    test('error when postal code is missing', async ({ page }) => {
      await page.locator('[data-test="firstName"]').fill('John');
      await page.locator('[data-test="lastName"]').fill('Doe');
      await page.locator('[data-test="continue"]').click();
      await expect(page.locator('[data-test="error"]')).toContainText('Postal Code is required');
    });

    test('cancel navigates back to cart', async ({ page }) => {
      await page.locator('[data-test="cancel"]').click();
      await expect(page).toHaveURL('/cart.html');
    });

    test('valid info navigates to step two', async ({ page }) => {
      await page.locator('[data-test="firstName"]').fill('John');
      await page.locator('[data-test="lastName"]').fill('Doe');
      await page.locator('[data-test="postalCode"]').fill('12345');
      await page.locator('[data-test="continue"]').click();
      await expect(page).toHaveURL('/checkout-step-two.html');
    });
  });

  test.describe('Step Two — Order Overview', () => {
    test.beforeEach(async ({ page }) => {
      await page.locator('[data-test="firstName"]').fill('John');
      await page.locator('[data-test="lastName"]').fill('Doe');
      await page.locator('[data-test="postalCode"]').fill('12345');
      await page.locator('[data-test="continue"]').click();
      await expect(page).toHaveURL('/checkout-step-two.html');
    });

    test('shows ordered items', async ({ page }) => {
      await expect(page.locator('.cart_item')).toHaveCount(1);
      await expect(page.locator('.inventory_item_name')).toBeVisible();
    });

    test('shows subtotal, tax and total', async ({ page }) => {
      await expect(page.locator('[data-test="subtotal-label"]')).toBeVisible();
      await expect(page.locator('[data-test="tax-label"]')).toBeVisible();
      await expect(page.locator('[data-test="total-label"]')).toBeVisible();
    });

    test('total equals subtotal plus tax', async ({ page }) => {
      const subtotalText = await page.locator('[data-test="subtotal-label"]').textContent();
      const taxText = await page.locator('[data-test="tax-label"]').textContent();
      const totalText = await page.locator('[data-test="total-label"]').textContent();

      const subtotal = parseFloat(subtotalText!.replace(/[^0-9.]/g, ''));
      const tax = parseFloat(taxText!.replace(/[^0-9.]/g, ''));
      const total = parseFloat(totalText!.replace(/[^0-9.]/g, ''));

      expect(total).toBeCloseTo(subtotal + tax, 2);
    });

    test('cancel navigates back to products', async ({ page }) => {
      await page.locator('[data-test="cancel"]').click();
      await expect(page).toHaveURL('/inventory.html');
    });

    test('finish navigates to confirmation page', async ({ page }) => {
      await page.locator('[data-test="finish"]').click();
      await expect(page).toHaveURL('/checkout-complete.html');
    });
  });

  test.describe('Step Three — Order Confirmation', () => {
    test.beforeEach(async ({ page }) => {
      await page.locator('[data-test="firstName"]').fill('John');
      await page.locator('[data-test="lastName"]').fill('Doe');
      await page.locator('[data-test="postalCode"]').fill('12345');
      await page.locator('[data-test="continue"]').click();
      await page.locator('[data-test="finish"]').click();
      await expect(page).toHaveURL('/checkout-complete.html');
    });

    test('shows order confirmation message', async ({ page }) => {
      await expect(page.locator('[data-test="complete-header"]')).toHaveText('Thank you for your order!');
    });

    test('shows confirmation image and text', async ({ page }) => {
      await expect(page.locator('[data-test="pony-express"]')).toBeVisible();
      await expect(page.locator('[data-test="complete-text"]')).toBeVisible();
    });

    test('back home navigates to products page', async ({ page }) => {
      await page.locator('[data-test="back-to-products"]').click();
      await expect(page).toHaveURL('/inventory.html');
    });
  });
});
