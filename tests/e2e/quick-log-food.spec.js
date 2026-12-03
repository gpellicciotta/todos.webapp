import { expect, test } from '@playwright/test';
import { assertCloserThan, assertLeftAligned, assertRightAligned, assertTopAligned } from './geometry.js';

test.describe('Food suggestion pointer behavior', () => {
  test.use({ hasTouch: true });
  for (const width of [390, 1280]) {
    test(`closes quick log food suggestions after a tap at ${width}px`, async ({ page }) => {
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
      await page.setViewportSize({ width, height: 900 });
      await page.addInitScript(() => localStorage.setItem('todos.food-catalogue', 'true'));
      expect((await page.goto('/#/tasks')).status()).toBe(200);
      await expect(page.locator('html[data-shell="ready"]')).toHaveCount(1);
      await page.evaluate(async () => {
        const { createFood } = await import('/js/core/foods.js');
        createFood({ name: 'Potatoes', units: [{ name: '100g baked', kcal: 122 }] });
        const { openStore } = await import('/js/store/db.js');
        const store = await openStore({ broadcast: true });
        const task = await store.createTask({ description: 'Calories' });
        await store.updateRules(task.id, { 'goal-direction': 'at-most', 'goal-measure': 'amount', 'goal-target': 1600, 'goal-unit': 'kcal', 'recurrence-unit': 'day', 'recurrence-interval': 1, timezone: 'UTC' });
        store.close();
      });
      const row = page.locator('.task-row', { hasText: 'Calories' });
      await row.getByRole('button', { name: /^Log amount for Calories/ }).click();
      const picker = row.locator('.food-picker');
      const food = picker.getByRole('combobox', { name: 'Food' });
      await food.fill('Pot');
      await picker.getByRole('option', { name: /Potatoes/ }).tap();
      await expect(picker.locator('[role="listbox"]')).toBeHidden();
      await expect(food).toHaveAttribute('aria-expanded', 'false');
      if (process.env.REVIEW_2_SCREENSHOTS) {
        for (const theme of ['light', 'dark']) {
          await page.evaluate((value) => {
            document.documentElement.dataset.theme = value;
          }, theme);
          await page.screenshot({ path: `${process.env.REVIEW_2_SCREENSHOTS}/review-2-after-quick-${width}-${theme}.png` });
        }
      }
      await food.press('Tab');
      await expect(picker.getByLabel('Unit')).toBeFocused();
      await expect(picker.locator('[role="listbox"]')).toBeHidden();
      await food.focus();
      await expect(picker.locator('[role="listbox"]')).toBeVisible();
      await food.press('Tab');
      await expect(picker.getByLabel('Unit')).toBeFocused();
      await expect(picker.locator('[role="listbox"]')).toBeHidden();
      await food.focus();
      await picker.getByRole('option', { name: /Potatoes/ }).click();
      await expect(picker.locator('[role="listbox"]')).toBeHidden();
      await food.press('Tab');
      await expect(picker.getByLabel('Unit')).toBeFocused();
      await picker.getByLabel('Unit').click();
      await expect(picker.locator('[role="listbox"]')).toBeHidden();
      await food.fill('Pot');
      await food.press('ArrowDown');
      await food.press('Escape');
      await expect(food).toHaveValue('Pot');
      await expect(food).toHaveAttribute('aria-expanded', 'false');
      await expect(food).not.toHaveAttribute('aria-activedescendant');
      await expect(picker.locator('[role="listbox"]')).toBeHidden();
      expect(problems).toEqual([]);
    });
  }
});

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
    createFood({ name: 'Potatoes', units: [{ name: '100g baked', kcal: 122 }, { name: '100g boiled', kcal: 93 }] });
    createFood({ name: 'Rice', units: [{ name: '100g cooked', kcal: 130 }] });
    createFood({ name: 'Bread', units: [{ name: '100g', kcal: 77 }, { name: 'piece', kcal: 77 }] });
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
  for (const width of [390, 1280]) {
    await page.setViewportSize({ width, height: 900 });
    const unitBox = await quick.getByLabel('Unit').boundingBox();
    const quantityBox = await quick.getByLabel('Quantity').boundingBox();
    const addBox = await quick.getByRole('button', { name: '↓ Add' }).boundingBox();
    assertTopAligned(unitBox, quantityBox);
    if (width === 1280) {
      assertTopAligned(await quick.getByRole('combobox', { name: 'Food' }).boundingBox(), unitBox);
    }
    else {
      expect(unitBox.y).toBeGreaterThan((await quick.getByRole('combobox', { name: 'Food' }).boundingBox()).y);
    }
    assertLeftAligned(quantityBox, addBox);
    assertRightAligned(quantityBox, addBox);
    assertRightAligned(quantityBox, await quick.getByLabel('Comment').boundingBox());
    expect(await quick.getByLabel('Amount').evaluate((element) => [getComputedStyle(element).textAlign, getComputedStyle(element).fontVariantNumeric])).toEqual(['end', 'tabular-nums']);
    assertCloserThan(await quick.locator('.food-picker__quantity span').boundingBox(), quantityBox, addBox);
    assertRightAligned(await quick.locator('[aria-label="Close the quick log"] svg').boundingBox(), await quick.getByRole('button', { name: 'Log', exact: true }).boundingBox());
    expect((await quick.getByLabel('Comment').boundingBox()).height).toBe((await quick.getByLabel('Amount').boundingBox()).height);
  }
  await quick.getByRole('combobox', { name: 'Food' }).fill('Bread');
  await quick.getByRole('option', { name: /Bread/ }).click();
  await quick.getByLabel('Quantity').fill('250g');
  await expect(quick.locator('.food-picker__text')).toHaveText('250 g ÷ 100 g × 77 kcal = 192.5 kcal');
  for (const width of [390, 1280]) {
    await page.setViewportSize({ width, height: 900 });
    assertTopAligned(await quick.getByLabel('Unit').boundingBox(), await quick.getByLabel('Quantity').boundingBox());
    assertRightAligned(await quick.getByLabel('Quantity').boundingBox(), await quick.getByRole('button', { name: '↓ Add' }).boundingBox());
    assertCloserThan(await quick.locator('.food-picker__quantity span').boundingBox(), await quick.getByLabel('Quantity').boundingBox(), await quick.getByRole('button', { name: '↓ Add' }).boundingBox());
  }
  await quick.getByRole('button', { name: '↓ Add' }).click();
  await expect(quick.getByLabel('Amount')).toHaveValue('192.5');
  await expect(quick.getByLabel('Comment')).toHaveValue('250 g Bread (100g)');
  await quick.getByRole('combobox', { name: 'Food' }).fill('Bread');
  await quick.getByRole('option', { name: /Bread/ }).click();
  await quick.getByLabel('Unit').selectOption('1');
  await quick.getByLabel('Quantity').fill('1/2');
  await expect(quick.locator('.food-picker__text')).toHaveText('1/2 × 77 kcal = 38.5 kcal');
  await quick.getByRole('button', { name: '↓ Add' }).click();
  await expect(quick.getByLabel('Amount')).toHaveValue('231');
  await expect(quick.getByLabel('Comment')).toHaveValue('250 g Bread (100g)\n1/2 × Bread (piece)');
  for (const [food, quantity] of [['Potatoes', '1.5'], ['Rice', '1']]) {
    await quick.getByRole('combobox', { name: 'Food' }).fill(food);
    await quick.getByRole('option', { name: new RegExp(food) }).click();
    await quick.getByLabel('Quantity').fill(quantity);
    await quick.getByRole('button', { name: '↓ Add' }).click();
  }
  await expect(quick.getByLabel('Amount')).toHaveValue('544');
  if (process.env.SCREENSHOT_DIR) {
    await quick.getByRole('combobox', { name: 'Food' }).fill('Pot');
    for (const [name, viewport] of [['compact', { width: 390, height: 844 }], ['wide', { width: 1280, height: 900 }]]) {
      await page.setViewportSize(viewport);
      for (const theme of ['light', 'dark']) {
        await page.evaluate((value) => {
          document.documentElement.dataset.theme = value; 
        }, theme);
        await quick.scrollIntoViewIfNeeded();
        await page.screenshot({ path: `${process.env.SCREENSHOT_DIR}/${name}-${theme}.png` });
      }
    }
    await quick.getByRole('combobox', { name: 'Food' }).press('Escape');
  }
  await quick.getByRole('button', { name: 'Log', exact: true }).click();
  await expect(row.locator('.task-row__progress')).toContainText('544');
  await row.locator('.task-row__open').click();
  const panel = page.locator('[data-editor-slot] .editor-panel');
  const editorLog = panel.locator('[data-part="log-form"]');
  for (const width of [390, 1280]) {
    await page.setViewportSize({ width, height: 900 });
    const unitBox = await editorLog.getByLabel('Unit').boundingBox();
    const quantityBox = await editorLog.getByLabel('Quantity').boundingBox();
    const addBox = await editorLog.getByRole('button', { name: '↓ Add' }).boundingBox();
    assertTopAligned(unitBox, quantityBox);
    assertLeftAligned(quantityBox, addBox);
    assertRightAligned(quantityBox, addBox);
    expect(await editorLog.getByLabel(/^Amount/).evaluate((element) => [getComputedStyle(element).textAlign, getComputedStyle(element).fontVariantNumeric])).toEqual(['end', 'tabular-nums']);
    assertCloserThan(await editorLog.locator('.food-picker__quantity span').boundingBox(), quantityBox, addBox);
    expect((await editorLog.getByLabel('Comment').boundingBox()).height).toBe((await editorLog.getByLabel(/^Amount/).boundingBox()).height);
  }
  for (const [food, quantity] of [['Potatoes', '1.5'], ['Rice', '1']]) {
    await editorLog.getByRole('combobox', { name: 'Food' }).fill(food);
    await editorLog.getByRole('option', { name: new RegExp(food) }).click();
    await editorLog.getByLabel('Quantity').fill(quantity);
    await editorLog.getByRole('button', { name: '↓ Add' }).click();
  }
  await expect(editorLog.getByLabel(/^Amount/)).toHaveValue('313');
  await editorLog.getByRole('button', { name: 'Log', exact: true }).click();
  await expect(panel.locator('[data-part="entries"]')).toContainText('1 × Rice (100g cooked)');
  await panel.getByRole('tab', { name: 'History' }).click();
  await expect(panel).toContainText('1.5 × Potatoes (100g baked)');
  await expect(panel).toContainText('1 × Rice (100g cooked)');
  await expect(panel).toContainText('250 g Bread (100g)');
  await expect(panel).toContainText('1/2 × Bread (piece)');
  expect(problems).toEqual([]);
});

test('shows the unit and food pickers of a synced kcal goal whose occurrence has no unit', async ({ page }) => {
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
  expect((await page.goto('/#/tasks')).status()).toBe(200);
  await expect(page.locator('html')).toHaveAttribute('data-shell', 'ready');
  // The service sends occurrences without `goal-unit`; its rules may hold a unit with stray spaces.
  await page.evaluate(async () => {
    const { createFood } = await import('/js/core/foods.js');
    createFood({ name: 'Bread', units: [{ name: 'piece', kcal: 77 }] });
    const { openStore } = await import('/js/store/db.js');
    const store = await openStore({ broadcast: true });
    const task = await store.createTask({ description: 'Synced calories' });
    await store.updateRules(task.id, { 'goal-direction': 'at-most', 'goal-measure': 'amount', 'goal-target': 1600, 'goal-unit': 'kcal', 'recurrence-unit': 'day', 'recurrence-interval': 1, timezone: 'UTC' });
    store.close();
    const db = await new Promise((resolve, reject) => {
      const request = indexedDB.open('todos');
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
    const tasks = db.transaction('tasks', 'readwrite').objectStore('tasks');
    const record = await new Promise((resolve) => {
      tasks.get(task.id).onsuccess = (event) => resolve(event.target.result);
    });
    record['lifecycle-rules']['goal-unit'] = ' kcal ';
    record['current-occurrence']['goal-unit'] = null;
    await new Promise((resolve) => {
      db.transaction('tasks', 'readwrite').objectStore('tasks').put(record).onsuccess = resolve;
    });
    db.close();
  });
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-shell', 'ready');
  for (const width of [390, 1280]) {
    await page.setViewportSize({ width, height: 900 });
    const row = page.locator('.task-row', { hasText: 'Synced calories' });
    await row.getByRole('button', { name: /^Log amount for Synced calories/ }).click();
    const quick = row.locator('.quick-log');
    await expect(quick).toBeVisible();
    if (process.env.T0353_SCREENSHOTS) {
      for (const theme of ['light', 'dark']) {
        await page.evaluate((value) => {
          document.documentElement.dataset.theme = value;
        }, theme);
        await page.screenshot({ path: `${process.env.T0353_SCREENSHOTS}-${width}-${theme}.png` });
      }
      await page.evaluate(() => delete document.documentElement.dataset.theme);
    }
    await expect(row.locator('.task-row__progress')).toContainText('1,600 kcal');
    await expect(quick.locator('.quick-log__unit')).toHaveText('kcal');
    await expect(quick.getByRole('combobox', { name: 'Food' })).toBeVisible();
    await quick.getByRole('button', { name: 'Close the quick log' }).click();
  }
  await page.locator('.task-row', { hasText: 'Synced calories' }).locator('.task-row__open').click();
  const editorLog = page.locator('[data-editor-slot] .editor-panel [data-part="log-form"]');
  await expect(editorLog.getByLabel('Amount (kcal)')).toBeVisible();
  await expect(editorLog.getByRole('combobox', { name: 'Food' })).toBeVisible();
  expect(problems).toEqual([]);
});
