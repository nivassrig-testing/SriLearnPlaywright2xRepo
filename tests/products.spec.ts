import { test, expect } from '@playwright/test';

test.describe('Products Page', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await page.locator('#user-name').fill('standard_user');
    await page.locator('#password').fill('secret_sauce');
    await page.locator('#login-button').click();
    await expect(page).toHaveURL('/inventory.html');
  });

  test('should display product list', async ({ page }) => {
    await expect(page.locator('.inventory_list')).toBeVisible();
    await expect(page.locator('.inventory_item')).toHaveCount(6);
  });

  test('each product shows name, description, price and image', async ({ page }) => {
    const firstItem = page.locator('.inventory_item').first();
    await expect(firstItem.locator('.inventory_item_name')).toBeVisible();
    await expect(firstItem.locator('.inventory_item_desc')).toBeVisible();
    await expect(firstItem.locator('.inventory_item_price')).toBeVisible();
    await expect(firstItem.locator('img.inventory_item_img')).toBeVisible();
  });

  test('sort products by name Z to A', async ({ page }) => {
    await page.locator('[data-test="product-sort-container"]').selectOption('za');
    const names = await page.locator('.inventory_item_name').allTextContents();
    const sorted = [...names].sort((a, b) => b.localeCompare(a));
    expect(names).toEqual(sorted);
  });

  test('sort products by name A to Z', async ({ page }) => {
    await page.locator('[data-test="product-sort-container"]').selectOption('az');
    const names = await page.locator('.inventory_item_name').allTextContents();
    const sorted = [...names].sort((a, b) => a.localeCompare(b));
    expect(names).toEqual(sorted);
  });

  test('sort products by price low to high', async ({ page }) => {
    await page.locator('[data-test="product-sort-container"]').selectOption('lohi');
    const prices = await page.locator('.inventory_item_price').allTextContents();
    const nums = prices.map(p => parseFloat(p.replace('$', '')));
    expect(nums).toEqual([...nums].sort((a, b) => a - b));
  });

  test('sort products by price high to low', async ({ page }) => {
    await page.locator('[data-test="product-sort-container"]').selectOption('hilo');
    const prices = await page.locator('.inventory_item_price').allTextContents();
    const nums = prices.map(p => parseFloat(p.replace('$', '')));
    expect(nums).toEqual([...nums].sort((a, b) => b - a));
  });

  test('add a product to cart updates badge', async ({ page }) => {
    await page.locator('.inventory_item').first().locator('button').click();
    await expect(page.locator('.shopping_cart_badge')).toHaveText('1');
  });

  test('remove a product from cart updates badge', async ({ page }) => {
    await page.locator('.inventory_item').first().locator('button').click();
    await expect(page.locator('.shopping_cart_badge')).toHaveText('1');

    await page.locator('.inventory_item').first().locator('button').click();
    await expect(page.locator('.shopping_cart_badge')).not.toBeVisible();
  });

  test('add multiple products to cart', async ({ page }) => {
    const items = page.locator('.inventory_item');
    await items.nth(0).locator('button').click();
    await items.nth(1).locator('button').click();
    await items.nth(2).locator('button').click();
    await expect(page.locator('.shopping_cart_badge')).toHaveText('3');
  });

  test('clicking product name navigates to detail page', async ({ page }) => {
    const firstName = await page.locator('.inventory_item_name').first().textContent();
    await page.locator('.inventory_item_name').first().click();
    await expect(page).toHaveURL(/inventory-item\.html/);
    await expect(page.locator('.inventory_details_name')).toHaveText(firstName!);
  });

  test('cart icon navigates to cart page', async ({ page }) => {
    await page.locator('.shopping_cart_link').click();
    await expect(page).toHaveURL('/cart.html');
  });
});
