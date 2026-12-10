import { expect, test } from '@playwright/test';
import { assertCenterAligned, assertCloserThan, assertRightAligned, assertStackedBelow, assertTopAligned, expectCenterAligned, expectCloserThan, expectRightAligned, expectStackedBelow, expectTopAligned } from './geometry.js';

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
      const quick = row.locator('.quick-log');
      const food = quick.getByRole('combobox', { name: 'Food' });
      // Opening quick entry focuses empty Food without opening suggestions.
      await expect(food).toBeFocused();
      await expect(quick.locator('[role="listbox"]')).toBeHidden();
      await expect(food).toHaveAttribute('aria-expanded', 'false');
      await food.click();
      await expect(quick.locator('[role="listbox"]')).toBeHidden();
      // ArrowDown in an empty field opens the full list; Escape closes it.
      await food.press('ArrowDown');
      await expect(quick.locator('[role="listbox"]')).toBeVisible();
      await expect(food).toHaveAttribute('aria-expanded', 'true');
      await expect(quick.getByRole('option', { name: /Potatoes, 100g baked/ })).toBeVisible();
      await food.press('Escape');
      await expect(quick.locator('[role="listbox"]')).toBeHidden();
      await expect(food).toHaveValue('');
      // Typing opens filtered suggestions; clearing the field closes them again.
      await food.fill('Pot');
      await expect(quick.locator('[role="listbox"]')).toBeVisible();
      await food.fill('');
      await expect(quick.locator('[role="listbox"]')).toBeHidden();
      await food.fill('Pot');
      await quick.getByRole('option', { name: /Potatoes, 100g baked/ }).tap();
      await expect(quick.locator('[role="listbox"]')).toBeHidden();
      await expect(food).toHaveAttribute('aria-expanded', 'false');
      if (process.env.AFTER_SCREENSHOTS) {
        for (const theme of ['light', 'dark']) {
          await page.evaluate((value) => {
            document.documentElement.dataset.theme = value;
          }, theme);
          await page.screenshot({ path: `${process.env.AFTER_SCREENSHOTS}/after-quick-entry-${width}-${theme}.png` });
        }
      }
      await food.press('Tab');
      await expect(quick.getByLabel('Quantity')).toBeFocused();
      await expect(quick.locator('[role="listbox"]')).toBeHidden();
      // Focusing a field that already holds a chosen food opens nothing; typing reopens the list.
      await food.focus();
      await expect(quick.locator('[role="listbox"]')).toBeHidden();
      await expect(food).toHaveAttribute('aria-expanded', 'false');
      await food.press('Tab');
      await expect(quick.getByLabel('Quantity')).toBeFocused();
      await expect(quick.locator('[role="listbox"]')).toBeHidden();
      await food.fill('Pot');
      await expect(quick.locator('[role="listbox"]')).toBeVisible();
      await quick.getByRole('option', { name: /Potatoes, 100g baked/ }).click();
      await expect(quick.locator('[role="listbox"]')).toBeHidden();
      await food.press('Tab');
      await expect(quick.getByLabel('Quantity')).toBeFocused();
      await quick.getByLabel('Quantity').click();
      await expect(quick.locator('[role="listbox"]')).toBeHidden();
      await food.fill('Pot');
      await food.press('ArrowDown');
      await food.press('Escape');
      await expect(food).toHaveValue('Pot');
      await expect(food).toHaveAttribute('aria-expanded', 'false');
      await expect(food).not.toHaveAttribute('aria-activedescendant');
      await expect(quick.locator('[role="listbox"]')).toBeHidden();
      expect(problems).toEqual([]);
    });
  }
});

test('picks a food by click and by keyboard, logs it, logs a plain number, and aligns at 390px and 1280px', async ({ page }) => {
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
    createFood({ name: 'Croissant', units: [{ name: '1 piece', kcal: 230 }] });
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
  await expect(quick.getByText('From food catalogue')).toHaveCount(0);
  await expect(quick.getByLabel('Unit')).toHaveCount(0);
  await expect(quick.getByRole('button', { name: '↓ Add' })).toHaveCount(0);
  await expect(quick.getByLabel('Amount')).toHaveCount(0);
  await expect(quick.getByLabel('Comment')).toHaveCount(0);
  const food = quick.getByRole('combobox', { name: 'Food' });
  const quantity = quick.getByLabel('Quantity');
  const logBtn = quick.getByRole('button', { name: 'Log', exact: true });
  await expect(logBtn).toBeDisabled();

  // Search "pota" lists one option per unit, then pick Bread, 100g by click and verify geometry at 390 and 1280 px.
  await food.fill('pota');
  await expect(quick.getByRole('option')).toHaveCount(2);
  await food.fill('Bread');
  await quick.getByRole('option', { name: /Bread, 100g/ }).click();
  await expect(quick.locator('[role="listbox"]')).toBeHidden();
  await expect(quantity).toHaveValue('1');
  await quantity.fill('250g');
  const sum = quick.locator('.entry-form__sum');
  await expect(sum).toHaveText('250 g ÷ 100 g × 77 kcal = 192.5 kcal');

  for (const width of [390, 1280]) {
    await page.setViewportSize({ width, height: 900 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), `quick food ${width}px: no horizontal scroll`).toBeLessThanOrEqual(0);
    const [foodBox, quantityBox, logBox, sumBox] = await Promise.all([
      food.boundingBox(), quantity.boundingBox(), logBtn.boundingBox(), sum.boundingBox(),
    ]);
    const gap = logBox.x - (quantityBox.x + quantityBox.width);
    expect(gap, `quick food ${width}px: Log directly right of Quantity`).toBeGreaterThan(0);
    expect(gap, `quick food ${width}px: nothing between Quantity and Log`).toBeLessThan(logBox.width);
    assertCenterAligned(quantityBox, logBox, { tolerance: 1, label: `quick food ${width}px: Quantity and Log center` });
    assertStackedBelow(logBox, sumBox, { label: `quick food ${width}px: sum below Log` });
    assertRightAligned(logBox, sumBox, { label: `quick food ${width}px: sum right-aligned with Log` });
    assertRightAligned(await quick.locator('[aria-label="Close quick entry"] svg').boundingBox(), logBox, { label: `quick food ${width}px: Close icon optical edge` });
    if (width === 1280) {
      assertTopAligned(await quick.locator('.entry-form__food > .entry-form__label').boundingBox(), await quick.locator('.entry-form__value-row > .entry-form__label').boundingBox(), { label: 'quick food 1280px: Food and Quantity labels top' });
      assertCenterAligned(foodBox, logBox, { tolerance: 1, label: 'quick food 1280px: Food and Log center' });
    }
    else {
      assertStackedBelow(foodBox, quantityBox, { label: 'quick food 390px: Quantity below Food' });
      const qtyLabelBox = await quick.locator('.entry-form__value-row > .entry-form__label').boundingBox();
      expect(qtyLabelBox.height, 'quick food 390px: Quantity label single line').toBeLessThan(30);
      assertCenterAligned(qtyLabelBox, quantityBox, { tolerance: 1, label: 'quick food 390px: Quantity label and input center' });
    }
    expect(await quantity.evaluate((element) => [getComputedStyle(element).textAlign, getComputedStyle(element).fontVariantNumeric])).toEqual(['end', 'tabular-nums']);
  }

  // Click Log -> logs one entry and closes quick entry.
  await logBtn.click();
  await expect(quick).toHaveCount(0);
  await expect(row.locator('.task-row__progress')).toContainText('192.5');

  // Reopen, pick Croissant by keyboard (ArrowDown + Enter), set quantity to 2, press Enter to log and close.
  await row.getByRole('button', { name: /^Log amount for Calories/ }).click();
  await food.fill('Croi');
  await food.press('ArrowDown');
  await food.press('Enter');
  await expect(quick.locator('[role="listbox"]')).toBeHidden();
  await expect(food).toHaveValue('Croissant, 1 piece');
  await quantity.fill('2');
  await expect(sum).toHaveText('2 × 230 kcal = 460 kcal');
  await quantity.press('Enter');
  await expect(quick).toHaveCount(0);
  await expect(row.locator('.task-row__progress')).toContainText('652.5');

  // Reopen, enter plain number 250, choose option, verify Quantity disabled, log and close.
  await row.getByRole('button', { name: /^Log amount for Calories/ }).click();
  await food.fill('250');
  await expect(quick.getByRole('option', { name: '250 kcal as a plain amount' })).toBeVisible();
  await expect(quantity).toBeDisabled();
  await expect(sum).toHaveText('= 250 kcal');
  await quick.getByRole('option', { name: '250 kcal as a plain amount' }).click();
  await expect(quick.locator('[role="listbox"]')).toBeHidden();
  await logBtn.click();
  await expect(quick).toHaveCount(0);
  await expect(row.locator('.task-row__progress')).toContainText('902.5');

  // Open Status tab: no From food catalogue band, no Unit select, no Add step, no separate Amount field.
  await row.locator('.task-row__open').click();
  const panel = page.locator('[data-editor-slot] .editor-panel');
  await panel.getByRole('button', { name: 'Add entry', exact: true }).click();
  const editorLog = panel.locator('[data-part="add-entry"]');
  await expect(editorLog.getByText('From food catalogue')).toHaveCount(0);
  await expect(editorLog.getByLabel('Unit')).toHaveCount(0);
  await expect(editorLog.getByRole('button', { name: '↓ Add' })).toHaveCount(0);
  await expect(editorLog.getByLabel(/^Amount/)).toBeHidden();

  const editorFood = editorLog.getByRole('combobox', { name: 'Food' });
  const editorQty = editorLog.getByLabel('Quantity');
  await editorFood.fill('Potatoes');
  await editorLog.getByRole('option', { name: /Potatoes, 100g baked/ }).click();
  await editorQty.fill('1.5');
  const editorSum = editorLog.locator('.entry-form__sum');
  await expect(editorSum).toHaveText('1.5 × 122 kcal = 183 kcal');
  for (const width of [390, 1280]) {
    await page.setViewportSize({ width, height: 900 });
    const [fBox, qBox, sBox] = await Promise.all([editorFood.boundingBox(), editorQty.boundingBox(), editorSum.boundingBox()]);
    assertStackedBelow(fBox, qBox, { label: `status food ${width}px: Quantity below Food` });
    assertStackedBelow(qBox, sBox, { label: `status food ${width}px: sum below Quantity` });
    assertRightAligned(qBox, sBox, { label: `status food ${width}px: sum right-aligned with Quantity` });
    assertCloserThan(await editorLog.locator('.entry-form__food > .entry-form__label').boundingBox(), fBox, qBox, { label: `status food ${width}px: Food label proximity` });
  }

  await editorLog.getByRole('button', { name: 'Log', exact: true }).click();
  await expect(panel.locator('[data-part="entries"]')).toContainText('Potatoes · 1.5 × 100g baked');
  await expect(panel.locator('[data-part="entries"]')).toContainText('Croissant · 2 × 1 piece');
  await expect(panel.locator('[data-part="entries"]')).toContainText('Bread · 250 g (100g)');
  await expect(panel.locator('[data-part="entries"]')).toContainText('250 kcal');
  await panel.getByRole('tab', { name: 'History' }).click();
  await expect(panel).toContainText('Potatoes · 1.5 × 100g baked');
  await expect(panel).toContainText('Croissant · 2 × 1 piece');
  await expect(panel).toContainText('Bread · 250 g (100g)');
  expect(problems).toEqual([]);
});

test('shows the food parts of a synced kcal goal whose occurrence has no unit', async ({ page }) => {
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
    await expect(row.locator('.task-row__progress')).toContainText('1,600 kcal');
    await expect(quick.getByRole('combobox', { name: 'Food' })).toBeVisible();
    await expect(quick.getByLabel('Quantity')).toBeVisible();
    await expect(quick.getByLabel('Amount')).toHaveCount(0);
    await quick.getByRole('button', { name: 'Close quick entry' }).click();
  }
  await page.locator('.task-row', { hasText: 'Synced calories' }).locator('.task-row__open').click();
  await page.locator('[data-editor-slot] .editor-panel [data-action="open-add-entry"]').click();
  const editorLog = page.locator('[data-editor-slot] .editor-panel [data-part="add-entry"]');
  await expect(editorLog.getByRole('combobox', { name: 'Food' })).toBeVisible();
  await expect(editorLog.getByLabel('Quantity')).toBeVisible();
  await expect(editorLog.getByLabel(/^Amount/)).toBeHidden();
  expect(problems).toEqual([]);
});

test.describe('Times row clicks, Details toast, and long-press quick entry', () => {
  test.use({ hasTouch: true });
  for (const width of [390, 1280]) {
    test(`logs a run with Details, unchecks a done to-do with Undo, and long-presses a to-do at ${width}px`, async ({ page }) => {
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
      expect((await page.goto('/#/tasks')).status()).toBe(200);
      await expect(page.locator('html')).toHaveAttribute('data-shell', 'ready');
      await page.evaluate(async () => {
        const { openStore } = await import('/js/store/db.js');
        const store = await openStore({ broadcast: true });
        await store.createTask({ description: 'Buy paint' });
        await store.createTask({ description: 'Water the plants', status: 'completed' });
        const run = await store.createTask({ description: 'Run' });
        await store.updateRules(run.id, { 'goal-target': 3, 'recurrence-unit': 'week', 'recurrence-interval': 1, timezone: 'UTC' });
        await store.logEntry(run.id, { checked: true });
        store.close();
      });

      // 1. Click Run to log one check, verify Details + Undo toast alignment, open Details, and save time + comment.
      const run = page.locator('.task-row', { hasText: 'Run' });
      await expect(run.locator('.task-row__count')).toHaveText('1/3');
      await run.getByRole('button', { name: 'Tick Run, 1 of 3 done' }).click();
      await expect(run.locator('.task-row__count')).toHaveText('2/3');
      const toast = page.locator('.toast', { hasText: 'Ticked, 2 of 3 done.' });
      const detailsBtn = toast.getByRole('button', { name: 'Details' });
      const undoBtn = toast.getByRole('button', { name: 'Undo' });
      await expect(detailsBtn).toBeVisible();
      await expect(undoBtn).toBeVisible();
      await expectCenterAligned(toast.locator('.toast__text'), detailsBtn, { label: 'toast text and Details' });
      await expectCenterAligned(detailsBtn, undoBtn, { label: 'toast Details and Undo' });

      await detailsBtn.click();
      await expect(toast).toHaveCount(0);
      const runQuick = run.locator('.quick-log');
      await expect(runQuick).toBeVisible();
      await expect(runQuick.getByLabel('Hours')).toBeFocused();
      // Geometry checks on the open Times quick entry at 390 and 1280 px.
      const hoursBox = await runQuick.getByLabel('Hours').boundingBox();
      const minutesBox = await runQuick.getByLabel('Minutes').boundingBox();
      assertTopAligned(hoursBox, minutesBox, { label: 'Hours and Minutes' });
      assertRightAligned(
        await runQuick.locator('[aria-label="Close quick entry"] svg').boundingBox(),
        await runQuick.getByRole('button', { name: 'Save', exact: true }).boundingBox(),
        { label: 'Close icon and Save button right edge' },
      );
      if (width === 390) {
        assertCloserThan(
          await runQuick.locator('.entry-form__comment .entry-form__label').boundingBox(),
          await runQuick.getByLabel('Comment').boundingBox(),
          await runQuick.getByRole('button', { name: 'Save', exact: true }).boundingBox(),
          { label: 'Comment label proximity' },
        );
      }
      else {
        await expectTopAligned(runQuick.getByLabel('Hours'), runQuick.getByLabel('Comment'), { label: 'Wide Hours and Comment top alignment' });
        await expectTopAligned(runQuick.getByLabel('Hours'), runQuick.getByRole('button', { name: 'Save', exact: true }), { label: 'Wide Hours and Save top alignment' });
      }
      await runQuick.getByLabel('Minutes').fill('45');
      await runQuick.getByLabel('Comment').fill('10 km');
      await runQuick.getByRole('button', { name: 'Save', exact: true }).click();
      await expect(runQuick).toHaveCount(0);
      await expect(run.locator('.task-row__count')).toHaveText('2/3');
      await expect(run.locator('.task-row__spent')).toHaveText('45 min spent');

      // 2. Click done "at least 1" to-do to uncheck with Undo, then restore with Undo.
      const plants = page.locator('.task-row', { hasText: 'Water the plants' });
      await plants.getByRole('button', { name: 'Mark Water the plants not done' }).click();
      await expect(plants).toHaveAttribute('data-status', 'ready');
      const uncheckedToast = page.locator('.toast', { hasText: 'Marked Water the plants not done.' });
      await expect(uncheckedToast).toBeVisible();
      await expect(uncheckedToast.getByRole('button', { name: 'Details' })).toHaveCount(0);
      await uncheckedToast.getByRole('button', { name: 'Undo' }).click();
      await expect(plants).toHaveAttribute('data-status', 'completed');

      // 3. Long-press Buy paint status button to open quick entry without logging, then Escape to close.
      const paint = page.locator('.task-row', { hasText: 'Buy paint' });
      const paintStatus = paint.locator('.status-button');
      await paintStatus.dispatchEvent('pointerdown', { pointerType: 'touch', isPrimary: true, button: 0, pointerId: 1, clientX: 5, clientY: 5 });
      await page.waitForTimeout(450);
      await expect(paint.locator('.quick-log')).toBeVisible();
      await paintStatus.dispatchEvent('pointerup', { pointerType: 'touch', isPrimary: true, pointerId: 1 });
      await expect(paint).toHaveAttribute('data-status', 'ready');
      await page.keyboard.press('Escape');
      await expect(paint.locator('.quick-log')).toHaveCount(0);
      await expect(paintStatus).toBeFocused();

      // 4. Right-click and keyboard `e` on Buy paint open quick entry without logging.
      await paintStatus.click({ button: 'right' });
      await expect(paint.locator('.quick-log')).toBeVisible();
      await expect(paint).toHaveAttribute('data-status', 'ready');
      await page.keyboard.press('Escape');
      await expect(paint.locator('.quick-log')).toHaveCount(0);

      await paint.locator('.task-row__open').focus();
      await page.keyboard.press('e');
      await expect(paint.locator('.quick-log')).toBeVisible();
      await expect(paint).toHaveAttribute('data-status', 'ready');
      await page.keyboard.press('Escape');
      await expect(paint.locator('.quick-log')).toHaveCount(0);

      expect(problems).toEqual([]);
    });
  }
});

test.describe('Shared entry form quick entry for Time, Amount, and Reading', () => {
  for (const width of [390, 1280]) {
    test(`logs time and amount, lists period entries with Edit and Remove, and aligns at ${width}px`, async ({ page }) => {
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
      expect((await page.goto('/#/tasks')).status()).toBe(200);
      await expect(page.locator('html')).toHaveAttribute('data-shell', 'ready');
      await page.evaluate(async () => {
        const { openStore } = await import('/js/store/db.js');
        const store = await openStore({ broadcast: true });
        const sport = await store.createTask({ description: 'Sport' });
        await store.updateRules(sport.id, { 'goal-direction': 'at-least', 'goal-measure': 'time', 'goal-target': 12000, 'recurrence-unit': 'week', 'recurrence-interval': 1, timezone: 'UTC' });
        await store.logEntry(sport.id, { 'time-spent-seconds': 4200, label: 'Run' });
        await store.logEntry(sport.id, { 'time-spent-seconds': 6000, label: 'Swim' });
        const situps = await store.createTask({ description: 'Sit-ups' });
        await store.updateRules(situps.id, { 'goal-direction': 'at-least', 'goal-measure': 'amount', 'goal-target': 150, 'recurrence-unit': 'week', 'recurrence-interval': 1, timezone: 'UTC' });
        await store.logEntry(situps.id, { amount: 40 });
        await store.logEntry(situps.id, { amount: 50 });
        const weight = await store.createTask({ description: 'Weight' });
        await store.updateRules(weight.id, { 'goal-direction': 'at-most', 'goal-measure': 'reading', 'goal-target': 78, 'goal-unit': 'kg', 'recurrence-unit': 'week', 'recurrence-interval': 1, timezone: 'UTC' });
        await store.logEntry(weight.id, { amount: 76.5 });
        store.close();
      });

      // 1. Time spent: disabled Log while empty, two-line wide / value-row narrow geometry, period entries with Edit & Remove + Undo, and close after Log.
      const sport = page.locator('.task-row', { hasText: 'Sport' });
      await sport.getByRole('button', { name: /^Log time for Sport/ }).click();
      const quick = sport.locator('.quick-log');
      await expect(quick).toBeVisible();
      const logBtn = quick.getByRole('button', { name: 'Log', exact: true });
      await expect(logBtn).toBeDisabled();
      await expect(quick.getByRole('button', { name: 'Check & Log' })).toHaveCount(0);
      await expect(quick.locator('.qe-entries__title')).toHaveText('This week · 2 h 50 min of 3 h 20 min');
      const entries = quick.locator('.entries > .entry');
      await expect(entries).toHaveCount(2);

      // Geometry checks at 390 and 1280 px.
      const hours = quick.getByLabel('Hours');
      const minutes = quick.getByLabel('Minutes');
      const comment = quick.getByLabel('Comment');
      const closeIcon = quick.locator('.quick-log__close svg');
      await expectRightAligned(closeIcon, logBtn, { label: `time ${width}px: Close icon and Log right edge` });
      await expectRightAligned(quick.locator('.qe-entries'), entries.first().locator('.entry__remove svg'), { label: `time ${width}px: entry Remove optical edge` });
      await expectCloserThan(entries.first().locator('.entry__value'), entries.first().locator('.entry__comment'), entries.nth(1), { label: `time ${width}px: entry proximity` });
      if (width === 390) {
        const [hoursBox, minutesBox, logBox, labelBox, commentBox] = await Promise.all([
          hours.boundingBox(), minutes.boundingBox(), logBtn.boundingBox(),
          quick.locator('.entry-form__value-row > .entry-form__label').boundingBox(),
          comment.boundingBox(),
        ]);
        assertCenterAligned(hoursBox, minutesBox, { tolerance: 1, label: 'time 390px: Hours and Minutes center' });
        assertCenterAligned(hoursBox, logBox, { tolerance: 1, label: 'time 390px: Hours and Log center' });
        assertStackedBelow(logBox, commentBox, { label: 'time 390px: Comment below value row' });
        expect(labelBox.height).toBeLessThan(30);
      }
      else {
        await expectTopAligned(
          quick.locator('.entry-form__value-row > .entry-form__label'),
          quick.locator('.entry-form__comment > .entry-form__label'),
          { tolerance: 1, label: 'time 1280px: labels row 1' },
        );
        await expectTopAligned(hours, comment, { label: 'time 1280px: Hours and Comment row 2' });
        await expectTopAligned(hours, logBtn, { label: 'time 1280px: Hours and Log row 2' });
      }

      // Inline Edit opens the filled form with Cancel and enabled Save; Cancel restores the row.
      await entries.first().locator('.entry__edit').click();
      const editBox = quick.locator('.entry--editing .entry-edit');
      await expect(editBox).toBeVisible();
      await expect(editBox.getByRole('button', { name: 'Save', exact: true })).toBeEnabled();
      await editBox.getByRole('button', { name: 'Cancel', exact: true }).click();
      await expect(editBox).toHaveCount(0);

      // Remove an entry and restore it with Undo while quick entry stays open.
      await entries.first().locator('.entry__remove').click();
      await expect(entries).toHaveCount(1);
      const undoRemove = page.locator('.toast', { hasText: /^Removed / }).getByRole('button', { name: 'Undo' });
      await expect(undoRemove).toBeVisible();
      await undoRemove.click();
      await expect(entries).toHaveCount(2);

      // Log 30 min -> closes with Undo toast.
      await minutes.fill('30');
      await expect(logBtn).toBeEnabled();
      await comment.fill('Cycling');
      await logBtn.click();
      await expect(quick).toHaveCount(0);
      await expect(sport.locator('.task-row__progress')).toContainText('3 h 20');
      await expect(page.locator('.toast', { hasText: 'Logged 30 min on Sport.' }).getByRole('button', { name: 'Undo' })).toBeVisible();

      // 2. Amount: disabled Log while empty, geometry, Enter in Comment logs and closes.
      const situps = page.locator('.task-row', { hasText: 'Sit-ups' });
      await situps.getByRole('button', { name: /^Log amount for Sit-ups/ }).click();
      const amountQuick = situps.locator('.quick-log');
      await expect(amountQuick).toBeVisible();
      const amountLog = amountQuick.getByRole('button', { name: 'Log', exact: true });
      await expect(amountLog).toBeDisabled();
      await expect(amountQuick.locator('.qe-entries__title')).toHaveText('This week · 90 of 150');
      if (width === 1280) {
        await expectTopAligned(amountQuick.getByLabel('Amount'), amountQuick.getByLabel('Comment'), { label: 'amount 1280px: Amount and Comment row 2' });
        await expectTopAligned(amountQuick.getByLabel('Amount'), amountLog, { label: 'amount 1280px: Amount and Log row 2' });
      }
      else {
        await expectCenterAligned(amountQuick.getByLabel('Amount'), amountLog, { tolerance: 1, label: 'amount 390px: Amount and Log center' });
        await expectStackedBelow(amountLog, amountQuick.getByLabel('Comment'), { label: 'amount 390px: Comment below value row' });
      }
      await amountQuick.getByLabel('Amount').fill('30');
      await expect(amountLog).toBeEnabled();
      await amountQuick.getByLabel('Comment').fill('Morning set');
      await amountQuick.getByLabel('Comment').press('Enter');
      await expect(amountQuick).toHaveCount(0);
      await expect(situps.locator('.task-row__progress')).toContainText('120');

      // 3. Latest value: prefills latest value, labeled Value, Log enabled, shows latest in period heading.
      const weight = page.locator('.task-row', { hasText: 'Weight' });
      await weight.getByRole('button', { name: /^Log value for Weight/ }).click();
      const readingQuick = weight.locator('.quick-log');
      await expect(readingQuick.getByLabel('Value')).toHaveValue('76.5');
      await expect(readingQuick.getByRole('button', { name: 'Log', exact: true })).toBeEnabled();
      await expect(readingQuick.locator('.qe-entries__title')).toHaveText('This week · latest 76.5 kg, max 78');
      await page.keyboard.press('Escape');
      await expect(readingQuick).toHaveCount(0);

      expect(problems).toEqual([]);
    });
  }
});

test('keeps entry values unbroken on one line with a 20-character unit and full-width comments at 360px and 1280px', async ({ page }) => {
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
  await page.setViewportSize({ width: 360, height: 900 });
  expect((await page.goto('/#/tasks')).status()).toBe(200);
  await expect(page.locator('html')).toHaveAttribute('data-shell', 'ready');
  await page.evaluate(async () => {
    const { openStore } = await import('/js/store/db.js');
    const store = await openStore({ broadcast: true });
    const longUnit = await store.createTask({ description: 'Drills' });
    await store.updateRules(longUnit.id, {
      'goal-direction': 'at-least',
      'goal-measure': 'amount',
      'goal-target': 150,
      'goal-unit': 'repetitions per side',
      'recurrence-unit': 'week',
      'recurrence-interval': 1,
      timezone: 'UTC',
    });
    await store.logEntry(longUnit.id, { amount: 1200.125, label: 'Warm up set before heavier work' });
    await store.logEntry(longUnit.id, { amount: 50, label: 'Main working set' });
    const readingLong = await store.createTask({ description: 'Balance' });
    await store.updateRules(readingLong.id, {
      'goal-direction': 'at-most',
      'goal-measure': 'reading',
      'goal-target': 78,
      'goal-unit': 'repetitions per side',
      'recurrence-unit': 'week',
      'recurrence-interval': 1,
      timezone: 'UTC',
    });
    await store.logEntry(readingLong.id, { amount: 76.5 });
    const sport = await store.createTask({ description: 'Sport' });
    await store.updateRules(sport.id, {
      'goal-direction': 'at-least',
      'goal-measure': 'time',
      'goal-target': 12000,
      'recurrence-unit': 'week',
      'recurrence-interval': 1,
      timezone: 'UTC',
    });
    await store.logEntry(sport.id, { 'time-spent-seconds': 4200, label: 'Easy morning run around the park' });
    await store.logEntry(sport.id, { 'time-spent-seconds': 6000, label: 'Longer swim session at the pool' });
    store.close();
  });

  /**
   * Measure the line count and bounding box of an exact substring inside an element.
   * @param {import('@playwright/test').Locator} locator host element
   * @param {string} needle exact substring to measure
   * @returns {Promise<{lines: number, height: number, lineHeight: number}>} line metrics
   */
  async function substringLines(locator, needle) {
    return locator.evaluate((root, text) => {
      const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
      const nodes = [];
      let full = '';
      for (let node = walker.nextNode(); node; node = walker.nextNode()) {
        nodes.push({ node, start: full.length, end: full.length + node.nodeValue.length });
        full += node.nodeValue;
      }
      const start = full.indexOf(text);
      if (start < 0) {
        throw new Error(`Substring "${text}" not found in "${full}"`);
      }
      const end = start + text.length;
      const startNode = nodes.find((entry) => start >= entry.start && start < entry.end);
      const endNode = nodes.find((entry) => end > entry.start && end <= entry.end);
      const range = document.createRange();
      range.setStart(startNode.node, start - startNode.start);
      range.setEnd(endNode.node, end - endNode.start);
      const rect = range.getBoundingClientRect();
      const tops = new Set([...range.getClientRects()].filter((r) => r.width > 0 && r.height > 0).map((r) => Math.round(r.top)));
      return { lines: tops.size, height: rect.height, lineHeight: parseFloat(getComputedStyle(root).lineHeight) };
    }, needle);
  }

  // 1. Amount with a 20-character spaced unit ("repetitions per side") at 360px and 1280px.
  const drills = page.locator('.task-row', { hasText: 'Drills' });
  await drills.getByRole('button', { name: /^Log amount for Drills/ }).click();
  const drillsQuick = drills.locator('.quick-log');
  const drillsEntries = drillsQuick.locator('.entries > .entry');
  await expect(drillsEntries).toHaveCount(2);

  for (const width of [360, 1280]) {
    await page.setViewportSize({ width, height: 900 });
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow, `Drills at ${width}px: no horizontal scroll`).toBeLessThanOrEqual(0);
    const heading = drillsQuick.locator('.qe-entries__title');
    await expect(heading).toHaveText('This week · 1,250.125 of 150 repetitions per side');
    const targetSpan = await substringLines(heading, '150 repetitions per side');
    expect(targetSpan.lines, `Drills ${width}px: heading target+unit stays on one line`).toBe(1);
    const first = drillsEntries.first();
    const value = first.locator('.entry__value');
    const comment = first.locator('.entry__comment');
    const time = first.locator('.entry__time');
    const body = first.locator('.entry__body');
    const editBtn = first.locator('.entry__edit');
    const removeSvg = first.locator('.entry__remove svg');
    const metrics = await value.evaluate((node) => ({
      height: node.getBoundingClientRect().height,
      lineHeight: parseFloat(getComputedStyle(node).lineHeight),
      scrollWidth: node.scrollWidth,
      clientWidth: node.clientWidth,
    }));
    expect(metrics.height, `Drills ${width}px: value stays on one line`).toBeLessThan(metrics.lineHeight * 1.6);
    expect(metrics.scrollWidth, `Drills ${width}px: 20-char unit not clipped`).toBeLessThanOrEqual(metrics.clientWidth + 1);
    const [valueBox, editBox, timeBox, bodyBox, commentBox] = await Promise.all([
      value.boundingBox(), editBtn.boundingBox(), time.boundingBox(), body.boundingBox(), comment.boundingBox(),
    ]);
    expect(valueBox.x + valueBox.width, `Drills ${width}px: value clears Edit button`).toBeLessThanOrEqual(editBox.x + 0.5);
    await expectRightAligned(drillsQuick.locator('.qe-entries'), removeSvg, { label: `Drills ${width}px: Remove optical edge` });
    await expectCloserThan(value, comment, drillsEntries.nth(1), { label: `Drills ${width}px: entry proximity` });
    if (width === 360) {
      assertStackedBelow(timeBox, bodyBox, { label: 'Drills 360px: body stacked below time' });
      expect(commentBox.width, 'Drills 360px: comment spans up to icons').toBeGreaterThanOrEqual(180);
    }
    else {
      assertTopAligned(timeBox, bodyBox, { label: 'Drills 1280px: time and body top-aligned' });
    }
  }
  await page.keyboard.press('Escape');

  // 1b. Reading heading keeps latest value+unit and bound unbroken at 360px.
  await page.setViewportSize({ width: 360, height: 900 });
  const balance = page.locator('.task-row', { hasText: 'Balance' });
  await balance.getByRole('button', { name: /^Log value for Balance/ }).click();
  const balanceQuick = balance.locator('.quick-log');
  const balanceHeading = balanceQuick.locator('.qe-entries__title');
  await expect(balanceHeading).toHaveText('This week · latest 76.5 repetitions per side, max 78');
  expect((await substringLines(balanceHeading, '76.5 repetitions per side')).lines, 'Balance 360px: reading value+unit stays on one line').toBe(1);
  expect((await substringLines(balanceHeading, 'max 78')).lines, 'Balance 360px: reading bound stays on one line').toBe(1);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), 'Balance 360px: no horizontal scroll').toBeLessThanOrEqual(0);
  await page.keyboard.press('Escape');

  // 2. Time spent at 340px: duration stays on one line and read-only edit inputs keep visible borders.
  await page.setViewportSize({ width: 340, height: 900 });
  const sport = page.locator('.task-row', { hasText: 'Sport' });
  await sport.getByRole('button', { name: /^Log time for Sport/ }).click();
  const sportQuick = sport.locator('.quick-log');
  const sportFirst = sportQuick.locator('.entries > .entry').first();
  const sportValue = sportFirst.locator('.entry__value');
  const sportMetrics = await sportValue.evaluate((node) => ({
    height: node.getBoundingClientRect().height,
    lineHeight: parseFloat(getComputedStyle(node).lineHeight),
  }));
  expect(sportMetrics.height, 'Sport 340px: duration value stays on one line').toBeLessThan(sportMetrics.lineHeight * 1.6);
  const [sportValBox, sportEditBox] = await Promise.all([
    sportValue.boundingBox(), sportFirst.locator('.entry__edit').boundingBox(),
  ]);
  expect(sportValBox.x + sportValBox.width, 'Sport 340px: value clears Edit button').toBeLessThanOrEqual(sportEditBox.x + 0.5);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), 'Sport 340px: no horizontal scroll').toBeLessThanOrEqual(0);
  await sportFirst.locator('.entry__edit').click();
  const editBox = sportQuick.locator('.entry--editing .entry-edit');
  for (const label of ['Minutes', 'Comment']) {
    const border = await editBox.getByLabel(label).evaluate((node) => getComputedStyle(node).borderTopColor);
    expect(border, `read-only edit ${label} keeps visible border`).not.toBe('rgba(0, 0, 0, 0)');
  }
  expect(problems).toEqual([]);
});

for (const width of [390, 1280]) {
  test(`starts a chosen or edited food on Quantity and closes the edit with its button at ${width}px`, async ({ page }) => {
    const problems = [];
    page.on('console', (message) => {
      if (message.type() === 'error') {
        problems.push(message.text());
      }
    });
    page.on('pageerror', (error) => problems.push(error.message));
    page.on('requestfailed', (request) => problems.push(request.url()));
    await page.setViewportSize({ width, height: 900 });
    await page.addInitScript(() => localStorage.setItem('todos.food-catalogue', 'true'));
    await page.goto('/#/tasks');
    await expect(page.locator('html[data-shell="ready"]')).toHaveCount(1);
    const taskId = await page.evaluate(async () => {
      const { createFood } = await import('/js/core/foods.js');
      createFood({ name: 'Potatoes', units: [{ name: '100g baked', kcal: 122 }] });
      const { openStore } = await import('/js/store/db.js');
      const store = await openStore({ broadcast: true });
      const task = await store.createTask({ description: 'Calories' });
      await store.updateRules(task.id, { 'goal-direction': 'at-most', 'goal-measure': 'amount', 'goal-target': 1600, 'goal-unit': 'kcal', 'recurrence-unit': 'day', 'recurrence-interval': 1, timezone: 'UTC' });
      store.close();
      return task.id;
    });
    const row = page.locator('.task-row', { hasText: 'Calories' });
    const open = row.getByRole('button', { name: /^Log amount for Calories/ });
    await open.click();
    const quick = row.locator('.quick-log');
    await quick.getByRole('combobox', { name: 'Food' }).fill('Pot');
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('Enter');
    await expect(quick.getByLabel('Quantity')).toBeFocused();
    // The selected default is replaced by typing, and Enter logs.
    await page.keyboard.type('2');
    await expect(quick.getByLabel('Quantity')).toHaveValue('2');
    await page.keyboard.press('Enter');
    await expect(quick).toHaveCount(0);

    await open.click();
    await quick.locator('.entry__edit').click();
    const edit = quick.locator('.entry--editing .entry-edit');
    await expect(edit.getByLabel('Quantity')).toBeFocused();
    await page.keyboard.type('3');
    await expect(edit.getByLabel('Quantity')).toHaveValue('3');
    // A click on the chosen food selects it all, so typing searches anew.
    const editFood = edit.getByRole('combobox', { name: 'Food' });
    const selection = () => editFood.evaluate((input) => [input.selectionStart, input.selectionEnd, input.value.length]);
    // A second click, in the focused field, places the caret; leaving and clicking selects all again.
    await editFood.click();
    await expect.poll(selection).toEqual([0, 20, 20]);
    await editFood.click({ position: { x: 20, y: 10 } });
    const [start, end] = await selection();
    expect(end).toBe(start);
    await page.keyboard.press('Shift+Tab');
    await editFood.click();
    await page.keyboard.type('Pot');
    await expect(edit.getByRole('option', { name: /Potatoes/ })).toBeVisible();
    await page.keyboard.press('Escape');
    const close = edit.getByRole('button', { name: 'Close entry editor' });
    await expectCenterAligned(edit.locator('.quick-log__title'), close, { tolerance: 1, label: `${width}px: Edit entry title and Close` });
    await expectRightAligned(edit.getByRole('button', { name: 'Save', exact: true }), close.locator('svg'), { label: `${width}px: Close optical edge and Save` });
    if (process.env.AFTER_SCREENSHOTS) {
      for (const theme of ['light', 'dark']) {
        await page.evaluate((value) => {
          document.documentElement.dataset.theme = value;
        }, theme);
        await page.screenshot({ path: `${process.env.AFTER_SCREENSHOTS}/quick-edit-${width}-${theme}.png`, animations: 'disabled' });
      }
    }
    await close.click();
    await expect(edit).toHaveCount(0);
    await expect(quick.locator('.entry__edit')).toBeFocused();

    // The Status tab's inline edit behaves the same.
    await page.goto(`/#/tasks/${taskId}`);
    const panel = page.locator('[data-editor-slot] .editor-panel');
    await panel.locator('[data-action="edit-entry"]').click();
    const statusEdit = panel.locator('.entry--editing .entry-edit');
    await expect(statusEdit.getByLabel('Quantity')).toBeFocused();
    const statusClose = statusEdit.getByRole('button', { name: 'Close entry editor' });
    await expectRightAligned(statusEdit.getByRole('button', { name: 'Save', exact: true }), statusClose.locator('svg'), { label: `${width}px: Status Close optical edge and Save` });
    if (process.env.AFTER_SCREENSHOTS) {
      await page.screenshot({ path: `${process.env.AFTER_SCREENSHOTS}/status-edit-${width}.png`, animations: 'disabled' });
    }
    await statusClose.click();
    await expect(statusEdit).toHaveCount(0);
    await expect(panel).toBeVisible();
    expect(problems).toEqual([]);
  });
}
