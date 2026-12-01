import { expect, test } from '@playwright/test';

test('logs a food snapshot and shows it in history', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('todos.food-catalogue', 'true'));
  const problems = [];
  page.on('console', (message) => {
    if (message.type() === 'error') {
      problems.push(message.text()); 
    } 
  });
  page.on('pageerror', (error) => problems.push(error.message));
  page.on('requestfailed', (request) => problems.push(request.url()));
  page.on('response', (response) => {
    if (response.status() >= 400) {
      problems.push(`${response.status()} ${response.url()}`); 
    } 
  });
  const response = await page.goto('/#/tasks');
  expect(response.status()).toBe(200);
  await expect(page.locator('html')).toHaveAttribute('data-shell', 'ready');
  await page.evaluate(async () => {
    const { createFood } = await import('/js/core/foods.js');
    createFood({ name: 'Aardappelen', units: [{ name: '100g gekookt', kcal: 93 }] });
    const { openStore } = await import('/js/store/db.js');
    const store = await openStore({ broadcast: true });
    const task = await store.createTask({ description: 'Calories' });
    await store.updateRules(task.id, { 'goal-direction': 'at-most', 'goal-measure': 'amount', 'goal-target': 1600, 'goal-unit': 'kcal', 'recurrence-unit': 'day', 'recurrence-interval': 1, timezone: 'UTC' });
    store.close();
  });
  const row = page.locator('.task-row', { hasText: 'Calories' });
  await row.getByRole('button', { name: /^Log amount for Calories/ }).click();
  const quick = row.locator('.quick-log');
  if (process.env.BEFORE_SCREENSHOT) {
    await page.screenshot({ path: process.env.BEFORE_SCREENSHOT });
  }
  await quick.getByRole('combobox', { name: 'Food' }).fill('aard');
  await quick.getByRole('option', { name: 'Aardappelen' }).click();
  await quick.getByLabel('Quantity').fill('2.5');
  await expect(quick.getByLabel('Amount')).toHaveValue('232.5');
  if (process.env.SCREENSHOT_DIR) {
    for (const [name, viewport] of [['compact', { width: 390, height: 844 }], ['wide', { width: 1440, height: 900 }]]) {
      await page.setViewportSize(viewport);
      for (const theme of ['light', 'dark']) {
        await page.evaluate((value) => {
          document.documentElement.dataset.theme = value; 
        }, theme);
        await quick.scrollIntoViewIfNeeded();
        await page.screenshot({ path: `${process.env.SCREENSHOT_DIR}/${name}-${theme}.png` });
      }
    }
  }
  await quick.getByRole('button', { name: 'Log', exact: true }).click();
  await expect(row.locator('.task-row__progress')).toContainText('232.5');
  await row.locator('.task-row__open').click();
  const panel = page.locator('[data-editor-slot] .editor-panel');
  await panel.getByRole('tab', { name: 'History' }).click();
  await expect(panel).toContainText('2.5 × Aardappelen (100g gekookt)');
  expect(problems).toEqual([]);
});
