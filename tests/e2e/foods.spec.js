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

test('imports counters foods and exports a round trip', async ({ page }) => {
  await page.goto('/#/foods');
  await page.getByRole('button', { name: 'Import foods' }).first().click();
  await page.locator('input[type=file]').setInputFiles('tests/fixtures/counters-food-export.json');
  const dialog = page.getByRole('dialog');
  await expect(dialog).toContainText('2 to add');
  await page.keyboard.press('Escape');
  await expect(page.getByRole('link', { name: /Apple/ })).toHaveCount(0);
  await page.getByRole('button', { name: 'Import foods' }).first().click();
  await page.locator('input[type=file]').setInputFiles('tests/fixtures/counters-food-export.json');
  await dialog.getByRole('button', { name: 'Import foods' }).click();
  await expect(page.getByText('Imported 2 foods.')).toBeVisible();
  const downloadPromise = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Export foods' }).click();
  const download = await downloadPromise;
  const path = await download.path();
  await page.getByRole('button', { name: 'Import foods' }).first().click();
  await page.locator('input[type=file]').setInputFiles(path);
  await expect(dialog).toContainText('2 unchanged');
});
