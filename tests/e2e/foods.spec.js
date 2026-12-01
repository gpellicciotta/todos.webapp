import { expect, test } from '@playwright/test';
import { expectTopAligned, expectRightAligned, expectCloserThan } from './geometry.js';

for (const width of [390, 1280]) {
  test(`adds and focuses the first unit at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.addInitScript(() => {
      localStorage.setItem('todos.food-catalogue', 'true');
      localStorage.setItem('todos.food.a', JSON.stringify({ name: 'Apple', units: [{ name: 'piece', kcal: 50 }] }));
    });
    await page.goto('/#/foods/a');
    await page.getByRole('button', { name: 'Add unit' }).click();
    const first = page.locator('.food-units__row').first();
    await expect(first.getByLabel('Unit name')).toBeFocused();
    await first.getByLabel('Unit name').fill('slice');
    await first.getByLabel('kcal').fill('20');
    await first.getByLabel('kcal').blur();
    await expect(page.locator('.food-row__unit')).toHaveText(['slice', 'piece']);
  });
  test(`food editor aligns compact units at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.addInitScript(() => {
      localStorage.setItem('todos.food-catalogue', 'true');
      localStorage.setItem('todos.food.a', JSON.stringify({ name: 'Apple', units: [{ name: 'piece', kcal: 50 }, { name: 'slice', kcal: 20 }] }));
    });
    await page.goto('/#/foods/a');
    const rows = page.locator('.food-units__row');
    const first = rows.first();
    await expectTopAligned(first.getByLabel('Unit name'), first.getByLabel('kcal'));
    await expectRightAligned(first.locator('.food-units__remove svg'), page.locator('.food-units'));
    await expectCloserThan(first.getByLabel('Unit name'), first.getByLabel('Note'), rows.last().getByLabel('Unit name'));
    const unit = await first.getByLabel('Unit name').boundingBox();
    const note = await first.getByLabel('Note').boundingBox();
    expect(note.y).toBeGreaterThan(unit.y);
    await page.locator('.food-units').evaluate((element) => {
      element.style.width = '650px';
    });
    const wideUnit = await first.getByLabel('Unit name').boundingBox();
    const wideNote = await first.getByLabel('Note').boundingBox();
    expect(wideNote.y).toBe(wideUnit.y);
    await page.getByRole('button', { name: 'Close the food editor' }).click();
    await expect(page.locator('.foods-editor')).toHaveCount(0);
  });
}

test('saves a unit without submitting the food editor', async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem('todos.food-catalogue', 'true');
    localStorage.setItem('todos.food.a', JSON.stringify({ name: 'Apple', units: [] }));
  });
  await page.goto('/#/foods');
  await page.getByRole('link', { name: /Apple/ }).click();
  await page.getByLabel('Unit name').first().fill('piece');
  await page.getByLabel('kcal').first().fill('50');
  await page.getByLabel('kcal').first().blur();
  await expect(page.locator('.food-row__kcal')).toHaveText('50 kcal');
});

test('empty food icon is outlined', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('todos.food-catalogue', 'true'));
  await page.goto('/#/foods');
  const icon = page.locator('.empty-state__icon');
  await expect(icon).toBeVisible();
  await expect(icon).toHaveCSS('fill', 'none');
});

test('no food match has no icon', async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem('todos.food-catalogue', 'true');
    localStorage.setItem('todos.food.a', JSON.stringify({ name: 'Apple', units: [] }));
  });
  await page.goto('/#/foods');
  await page.getByLabel('Search or add a food').fill('Pear');
  await expect(page.getByText('Press Add to create it.')).toBeVisible();
  await expect(page.locator('.empty-state__icon')).toBeHidden();
});

test('food add field uses the task add field type', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('todos.food-catalogue', 'true'));
  await page.goto('/#/foods');
  await expect(page.getByLabel('Search or add a food')).toHaveAttribute('type', 'text');
});

test('food count follows task add bar responsive visibility', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('todos.food-catalogue', 'true'));
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/#/foods');
  const count = page.locator('.info-line');
  await expect(count).toBeHidden();
  await page.setViewportSize({ width: 1280, height: 800 });
  await expect(count).toBeVisible();
});

for (const width of [390, 1280]) {
  test(`aligns food units and adds from search at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.addInitScript(() => {
      localStorage.setItem('todos.food-catalogue', 'true');
      localStorage.setItem('todos.food.a', JSON.stringify({ name: 'Apple', units: [{ name: 'piece', kcal: 50 }] }));
      localStorage.setItem('todos.food.b', JSON.stringify({ name: 'Pear', units: [{ name: 'piece', kcal: 60 }] }));
    });
    await page.goto('/#/foods');
    const calories = page.locator('.food-row__kcal');
    await expect(calories).toHaveCount(2);
    const positions = await calories.evaluateAll((nodes) => nodes.map((node) => node.getBoundingClientRect().right));
    expect(positions[0]).toBe(positions[1]);
    await page.getByRole('button', { name: 'Food catalogue actions' }).click();
    const download = page.waitForEvent('download');
    await page.getByRole('menuitem', { name: 'Export foods' }).click();
    await download;
    await page.getByLabel('Search or add a food').fill('Plum');
    await expect(page.getByText('Press Add to create it.')).toBeVisible();
    await page.getByRole('button', { name: 'Add', exact: true }).click();
    await expect(page.getByLabel('Name', { exact: true })).toHaveValue('Plum');
  });
}

test('requires the food catalogue setting for navigation', async ({ page }) => {
  await page.goto('/#/foods');
  await expect(page).toHaveURL(/#\/tasks$/);
  for (const hash of ['#/foods/new', '#/foods/example']) {
    await page.goto(`/${hash}`);
    await expect(page).toHaveURL(/#\/tasks$/);
  }
  await expect(page.locator('.app__sidebar [href="#/foods"]')).toHaveCount(0);
  await page.goto('/#/settings');
  await page.getByRole('switch', { name: 'Use a food catalogue' }).check();
  await expect(page.locator('.app__sidebar [href="#/foods"]')).toBeVisible();
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(page.locator('.app__bottom-nav [href="#/foods"]')).toBeVisible();
  await page.locator('.app__bottom-nav [href="#/foods"]').click();
  await expect(page.locator('#app-title')).toHaveText('Food catalogue');
  await expect(page.locator('.app__bottom-nav [href="#/foods"]')).toHaveAttribute('aria-current', 'page');
});

test('manages foods from navigation', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('todos.food-catalogue', 'true'));
  await page.goto('/');
  await expect(page.locator('html')).toHaveAttribute('data-shell', 'ready');
  await page.locator('.app__sidebar [href="#/foods"]').click();
  await page.getByLabel('Search or add a food').fill('Potato');
  await page.getByRole('button', { name: 'Add', exact: true }).click();
  await page.getByLabel('Unit name').first().fill('100g baked');
  await page.getByLabel('kcal').first().fill('122');
  await page.getByRole('button', { name: 'Add unit' }).click();
  await page.getByLabel('Unit name').first().fill('100g boiled');
  await page.getByLabel('kcal').first().fill('93');
  await page.getByLabel('kcal').first().blur();
  await page.getByLabel('Name', { exact: true }).first().fill('Sweet potato');
  await page.getByLabel('Name', { exact: true }).first().blur();
  await page.getByRole('button', { name: 'Close the food editor' }).click();
  await page.getByLabel('Search or add a food').fill('sweet');
  await page.getByRole('link', { name: /Sweet potato/ }).click();
  await page.getByRole('button', { name: 'Delete food' }).click();
  await expect(page.getByRole('link', { name: /Sweet potato/ })).toHaveCount(0);
  await page.getByRole('button', { name: 'Undo' }).click();
  await expect(page.getByRole('link', { name: /Sweet potato/ })).toBeVisible();
});

test('imports counters foods and exports a round trip', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('todos.food-catalogue', 'true'));
  await page.goto('/#/foods');
  await page.getByRole('button', { name: 'Food catalogue actions' }).click();
  await page.getByRole('menuitem', { name: 'Import foods' }).click();
  await page.locator('input[type=file]').setInputFiles('tests/fixtures/counters-food-export.json');
  const dialog = page.getByRole('dialog');
  await expect(dialog).toContainText('2 to add');
  await page.keyboard.press('Escape');
  await expect(page.getByRole('link', { name: /Apple/ })).toHaveCount(0);
  await page.getByRole('button', { name: 'Food catalogue actions' }).click();
  await page.getByRole('menuitem', { name: 'Import foods' }).click();
  await page.locator('input[type=file]').setInputFiles('tests/fixtures/counters-food-export.json');
  await dialog.getByRole('button', { name: 'Import foods' }).click();
  await expect(page.getByText('Imported 2 foods.')).toBeVisible();
  const downloadPromise = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Food catalogue actions' }).click();
  await page.getByRole('menuitem', { name: 'Export foods' }).click();
  const download = await downloadPromise;
  const path = await download.path();
  await page.getByRole('button', { name: 'Food catalogue actions' }).click();
  await page.getByRole('menuitem', { name: 'Import foods' }).click();
  await page.locator('input[type=file]').setInputFiles(path);
  await expect(dialog).toContainText('2 unchanged');
});
