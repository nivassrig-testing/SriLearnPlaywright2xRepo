import { test, expect } from '@playwright/test';

test.describe('Cart Page', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await page.locator('#user-name').fill('standard_user');
    await page.locator('#password').fill('secret_sauce');
    await page.locator('#login-button').click();
    await expect(page).toHaveURL('/inventory.html');
  });

  test('empty cart shows no items', async ({ page }) => {
    await page.locator('.shopping_cart_link').click();
    await expect(page).toHaveURL('/cart.html');
    await expect(page.locator('.cart_item')).toHaveCount(0);
  });

  test('added item appears in cart with correct details', async ({ page }) => {
    const productName = await page.locator('.inventory_item_name').first().textContent();
    const productPrice = await page.locator('.inventory_item_price').first().textContent();
    await page.locator('.inventory_item').first().locator('button').click();

    await page.locator('.shopping_cart_link').click();
    await expect(page).toHaveURL('/cart.html');

    const cartItem = page.locator('.cart_item').first();
    await expect(cartItem.locator('.inventory_item_name')).toHaveText(productName!);
    await expect(cartItem.locator('.inventory_item_price')).toHaveText(productPrice!);
    await expect(cartItem.locator('.cart_quantity')).toHaveText('1');
  });

  test('multiple added items all appear in cart', async ({ page }) => {
    const items = page.locator('.inventory_item');
    await items.nth(0).locator('button').click();
    await items.nth(1).locator('button').click();
    await items.nth(2).locator('button').click();

    await page.locator('.shopping_cart_link').click();
    await expect(page.locator('.cart_item')).toHaveCount(3);
  });

  test('remove item from cart', async ({ page }) => {
    await page.locator('.inventory_item').first().locator('button').click();
    await page.locator('.shopping_cart_link').click();

    await expect(page.locator('.cart_item')).toHaveCount(1);
    await page.locator('.cart_item').first().locator('button').click();
    await expect(page.locator('.cart_item')).toHaveCount(0);
  });

  test('removing item from cart clears badge', async ({ page }) => {
    await page.locator('.inventory_item').first().locator('button').click();
    await page.locator('.shopping_cart_link').click();

    await page.locator('.cart_item').first().locator('button').click();
    await expect(page.locator('.shopping_cart_badge')).not.toBeVisible();
  });

  test('continue shopping navigates back to products', async ({ page }) => {
    await page.locator('.shopping_cart_link').click();
    await page.locator('[data-test="continue-shopping"]').click();
    await expect(page).toHaveURL('/inventory.html');
  });

  test('checkout button navigates to checkout page', async ({ page }) => {
    await page.locator('.inventory_item').first().locator('button').click();
    await page.locator('.shopping_cart_link').click();
    await page.locator('[data-test="checkout"]').click();
    await expect(page).toHaveURL('/checkout-step-one.html');
  });

  test('cart item description is visible', async ({ page }) => {
    await page.locator('.inventory_item').first().locator('button').click();
    await page.locator('.shopping_cart_link').click();
    await expect(page.locator('.cart_item .inventory_item_desc')).toBeVisible();
  });
});
