import { expect, test } from '@playwright/test';

test('manages foods from the user menu', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('html')).toHaveAttribute('data-shell', 'ready');
  await page.locator('.account-menu__button').click();
  await page.getByRole('menuitem', { name: 'Foods' }).click();
  await page.getByRole('link', { name: 'Add food' }).first().click();
  await page.getByLabel('Name', { exact: true }).first().fill('Potato');
  await page.getByLabel('Unit name').first().fill('100g baked');
  await page.getByLabel('kcal').first().fill('122');
  await page.getByRole('button', { name: 'Add unit' }).click();
  await page.getByLabel('Unit name').last().fill('100g boiled');
  await page.getByLabel('kcal').last().fill('93');
  await page.getByRole('button', { name: 'Save' }).click();
  await page.getByRole('link', { name: /Potato/ }).click();
  await page.getByLabel('Name', { exact: true }).first().fill('Sweet potato');
  await page.getByRole('button', { name: 'Save' }).click();
  await page.getByLabel('Find foods').fill('sweet');
  await page.getByRole('link', { name: /Sweet potato/ }).click();
  await page.getByRole('button', { name: 'Delete food' }).click();
  await expect(page.getByRole('link', { name: /Sweet potato/ })).toHaveCount(0);
  await page.getByRole('button', { name: 'Undo' }).click();
  await expect(page.getByRole('link', { name: /Sweet potato/ })).toBeVisible();
});
