import { expect, test } from '@playwright/test';
import { expectTopAligned, expectRightAligned, expectCloserThan } from './geometry.js';

test.describe('food unit drag feedback', () => {
  test.use({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 } });
  test('shows a full touch target on every saved unit', async ({ page }) => {
    await page.addInitScript(() => {
      localStorage.setItem('todos.food-catalogue', 'true');
      localStorage.setItem('todos.food.a', JSON.stringify({ name: 'Apple', units: [{ name: 'piece', kcal: 50 }, { name: 'slice', kcal: 20 }] }));
    });
    await page.goto('/#/foods/a');
    const handles = page.locator('.food-units__handle');
    await expect(handles).toHaveCount(2);
    for (const handle of await handles.all()) {
      await expect(handle).toBeVisible();
      const target = await handle.evaluate((element) => {
        const style = getComputedStyle(element, '::after');
        const box = element.getBoundingClientRect();
        const right = box.right - parseFloat(style.right);
        const top = box.top + parseFloat(style.top);
        const width = parseFloat(style.width);
        const height = parseFloat(style.height);
        const corners = [[right - width + 1, top + 1], [right - 1, top + 1], [right - width + 1, top + height - 1], [right - 1, top + height - 1]];
        return { width, height, hits: corners.every(([x, y]) => element.contains(document.elementFromPoint(x, y))) };
      });
      expect(target.width).toBeGreaterThanOrEqual(44);
      expect(target.height).toBeGreaterThanOrEqual(44);
      expect(target.hits).toBe(true);
    }
  });
  test('moves a unit after holding its touch handle', async ({ page }) => {
    await page.addInitScript(() => {
      localStorage.setItem('todos.food-catalogue', 'true');
      localStorage.setItem('todos.food.a', JSON.stringify({ name: 'Apple', units: [{ name: 'piece', kcal: 50 }, { name: 'slice', kcal: 20 }] }));
    });
    await page.goto('/#/foods/a');
    const rows = page.locator('.food-units__row');
    const handle = await rows.nth(1).locator('.food-units__handle').boundingBox();
    const first = await rows.first().boundingBox();
    const client = await page.context().newCDPSession(page);
    await client.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: handle.x + 2, y: handle.y + 2 }] });
    await expect(rows.nth(1)).toHaveAttribute('data-dragging', 'true');
    await client.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: handle.x + 2, y: first.y + 1 }] });
    await client.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await expect(page.locator('.food-row__unit')).toHaveText(['slice', 'piece']);
  });
});

test('lifts the dragged unit and marks its destination without shifting rows', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 844 });
  await page.addInitScript(() => {
    localStorage.setItem('todos.food-catalogue', 'true');
    localStorage.setItem('todos.food.a', JSON.stringify({
      name: 'Apple',
      units: [{ name: 'piece', kcal: 50 }, { name: 'slice', kcal: 20 }, { name: 'cup', kcal: 65 }],
    }));
  });
  await page.goto('/#/foods/a');
  const rows = page.locator('.food-units__row');
  const first = rows.first();
  const second = rows.nth(1);
  const third = rows.nth(2);
  const tops = [await first.boundingBox(), await second.boundingBox()].map((box) => box.y);
  await third.hover();
  const handle = await third.locator('.food-units__handle').boundingBox();
  await page.mouse.move(handle.x + handle.width / 2, handle.y + handle.height / 2);
  await page.mouse.down();
  await page.mouse.move(handle.x + handle.width / 2, tops[0] + 1);
  await expect(third).toHaveAttribute('data-dragging', 'true');
  await expect(first).toHaveAttribute('data-drop', 'before');
  expect(await third.evaluate((element) => getComputedStyle(element).boxShadow)).not.toBe('none');
  expect([await first.boundingBox(), await second.boundingBox()].map((box) => box.y)).toEqual(tops);
  const line = await first.evaluate((element) => {
    const probe = document.createElement('span');
    probe.style.color = 'var(--color-primary)';
    element.append(probe);
    const result = { color: getComputedStyle(element, '::before').backgroundColor, primary: getComputedStyle(probe).color };
    probe.remove();
    return result;
  });
  expect(line.color).toBe(line.primary);
  await page.mouse.up();
});

for (const width of [390, 1280]) {
  test(`reorders food units at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.addInitScript(() => {
      localStorage.setItem('todos.food-catalogue', 'true');
      localStorage.setItem('todos.food.a', JSON.stringify({ name: 'Apple', units: [{ name: 'piece', kcal: 50 }, { name: 'slice', kcal: 20 }] }));
    });
    await page.goto('/#/foods/a');
    const rows = page.locator('.food-units__row');
    if (width === 390) {
      await rows.nth(1).getByLabel('Unit name').focus();
      await page.keyboard.press('Alt+ArrowUp');
      await expect(rows.first().getByLabel('Unit name')).toBeFocused();
    }
    else {
      const handle = rows.nth(1).locator('.food-units__handle');
      await rows.nth(1).hover();
      await handle.dragTo(rows.first().getByLabel('Unit name'), { targetPosition: { x: 5, y: 1 } });
    }
    await expect(page.locator('.food-row__unit')).toHaveText(['slice', 'piece']);
    expect(await page.evaluate(() => JSON.parse(localStorage.getItem('todos.food.a')).units.map((unit) => unit.name))).toEqual(['slice', 'piece']);
  });
}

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
    await expect(page.getByLabel('Info link')).toBeFocused();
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
