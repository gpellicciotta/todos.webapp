import { expect, test } from '@playwright/test';
import { expectTopAligned, expectRightAligned, expectCloserThan, expectStackedBelow } from './geometry.js';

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
    await first.getByLabel('Unit name').blur();
    await expect(page.locator('.food-row__unit')).toHaveText(['piece']);
    await first.getByLabel('kcal').fill('20');
    await first.getByLabel('kcal').blur();
    await expect(page.locator('.food-row__unit')).toHaveText(['slice', 'piece']);
    await expect(first.locator('.food-units__handle')).toHaveCount(1);
    await expectTopAligned(first.getByLabel('Unit name'), first.getByLabel('kcal'));
  });
  test(`food editor aligns compact units without a Note column or field at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.addInitScript(() => {
      localStorage.setItem('todos.food-catalogue', 'true');
      localStorage.setItem('todos.food.a', JSON.stringify({
        name: 'Apple',
        units: [{ name: 'piece', kcal: 50, description: 'Crisp' }, { name: 'slice', kcal: 20 }],
      }));
    });
    await page.goto('/#/foods/a');
    await expect(page.locator('.food-row__note')).toHaveCount(0);
    await expect(page.locator('.food-units__note')).toHaveCount(0);
    await expect(page.getByRole('columnheader', { name: 'Note' })).toHaveCount(0);
    await expect(page.getByLabel('Note')).toHaveCount(0);
    const rows = page.locator('.food-units__row');
    const first = rows.first();
    await expectTopAligned(first.getByLabel('Unit name'), first.getByLabel('kcal'));
    await expectRightAligned(first.locator('.food-units__remove svg'), page.locator('.food-units'));
    await expectStackedBelow(first.getByLabel('Unit name'), rows.last().getByLabel('Unit name'));
    await page.getByRole('button', { name: 'Close the food editor' }).click();
    await expect(page.locator('.foods-editor')).toHaveCount(0);
  });
}

test('saves a new unit on Enter in its kcal field', async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem('todos.food-catalogue', 'true');
    localStorage.setItem('todos.food.a', JSON.stringify({ name: 'Apple', units: [] }));
  });
  await page.goto('/#/foods');
  await page.getByRole('link', { name: /Apple/ }).click();
  await page.getByLabel('Unit name').first().fill('piece');
  await page.getByLabel('kcal').first().fill('50');
  await page.getByLabel('kcal').first().press('Enter');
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
    await expect(page.locator('.food-row__note')).toHaveCount(0);
    await expectCloserThan(page.locator('.food-row__name').first(), page.locator('.food-row__units').first(), page.locator('.food-row__name').nth(1));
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
  await expect(page.locator('.food-units__row[data-saved]')).toHaveCount(2);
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
  await expect(page.locator('.toast__text', { hasText: 'Imported 2 foods.' })).toBeVisible();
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

for (const width of [390, 1280]) {
  test(`places the info link icon at the top right at --icon-sm with a 44px target and tooltip at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.addInitScript(() => {
      localStorage.setItem('todos.food-catalogue', 'true');
      localStorage.setItem('todos.food.a', JSON.stringify({
        name: 'Potatoes',
        'info-url': 'https://ok.example/yogurt',
        units: [{ name: '100g baked', kcal: 122 }],
      }));
      localStorage.setItem('todos.food.b', JSON.stringify({
        name: 'Rice',
        'info-url': null,
        units: [{ name: '100g cooked', kcal: 130 }],
      }));
      localStorage.setItem('todos.food.c', JSON.stringify({
        name: 'Whole-grain sourdough country loaf with roasted sesame seeds and toasted flax seeds from the bakery',
        'info-url': 'https://example.com/a/very/long/path/to/a/food/page',
        units: [{ name: '1 slice', kcal: 110 }],
      }));
    });
    await page.goto('/#/foods');
    const rows = page.locator('.lists-view__rows > li');
    await expect(rows).toHaveCount(3);

    const iconSm = await page.evaluate(() => {
      const probe = document.createElement('span');
      probe.style.display = 'inline-block';
      probe.style.width = 'var(--icon-sm)';
      document.body.append(probe);
      const size = probe.getBoundingClientRect().width;
      probe.remove();
      return size;
    });

    const potatoesName = rows.nth(0).locator('.food-row__name');
    const potatoesUnits = rows.nth(0).locator('.food-row__units');
    const potatoesLink = rows.nth(0).getByRole('link', { name: 'Open the info link of Potatoes' });
    const potatoesGlyph = potatoesLink.locator('svg');
    await expect(potatoesLink).toBeVisible();
    expect((await potatoesGlyph.boundingBox()).width).toBeCloseTo(iconSm, 1);
    await expectTopAligned(potatoesName, potatoesGlyph);
    await expectRightAligned(potatoesGlyph, potatoesUnits);

    // Hit target is at least 44x44 via ::after without inflating the name line height.
    const target = await potatoesLink.evaluate((element) => {
      const style = getComputedStyle(element, '::after');
      return {
        lineHeight: element.getBoundingClientRect().height,
        width: parseFloat(style.width),
        height: parseFloat(style.height),
      };
    });
    expect(target.lineHeight).toBeLessThan(30);
    expect(target.width).toBeGreaterThanOrEqual(44);
    expect(target.height).toBeGreaterThanOrEqual(44);

    // Food without an info link has no icon link.
    await expect(rows.nth(1).locator('.food-row__link')).toHaveCount(0);

    // Long food name ellipsizes before the icon's column, which stays right-aligned and top-aligned.
    const longRow = rows.nth(2);
    const longName = longRow.locator('.food-row__name');
    const longUnits = longRow.locator('.food-row__units');
    const longLink = longRow.locator('.food-row__link');
    const longGlyph = longLink.locator('svg');
    await expect(longLink).toBeVisible();
    expect((await longGlyph.boundingBox()).width).toBeCloseTo(iconSm, 1);
    await expectTopAligned(longName, longGlyph);
    await expectRightAligned(longGlyph, longUnits);
    const longNameBox = await longName.boundingBox();
    const longLinkBox = await longLink.boundingBox();
    expect(longLinkBox.x).toBeGreaterThanOrEqual(longNameBox.x + longNameBox.width);

    // Tab reaches the info link between the row's open link and the next row's open link, and shows its tooltip.
    await rows.nth(0).locator('.food-row__open').focus();
    await page.keyboard.press('Tab');
    await expect(potatoesLink).toBeFocused();
    const tooltip = page.getByRole('tooltip');
    await expect(tooltip).toBeVisible();
    await expect(tooltip).toHaveText('Open https://ok.example/yogurt');
    await page.keyboard.press('Tab');
    await expect(rows.nth(1).locator('.food-row__open')).toBeFocused();
  });
}

test('tooltips never break words and ellipsize overlong addresses at 390px', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.addInitScript(() => {
    localStorage.setItem('todos.food-catalogue', 'true');
    localStorage.setItem('todos.food.a', JSON.stringify({
      name: 'Potatoes',
      'info-url': 'https://example.com/a/very/long/path/to/a/food/page',
      units: [{ name: '100g baked', kcal: 122 }],
    }));
  });
  await page.goto('/#/foods');
  await page.getByRole('link', { name: 'Open the info link of Potatoes' }).focus();
  const tooltip = page.getByRole('tooltip');
  await expect(tooltip).toBeVisible();
  const metrics = await tooltip.evaluate((element) => {
    const style = getComputedStyle(element);
    const node = element.firstChild;
    const text = node.textContent;
    const urlStart = text.indexOf('https://');
    const range = document.createRange();
    range.setStart(node, urlStart);
    range.setEnd(node, text.length);
    const urlLines = new Set([...range.getClientRects()].map((rect) => Math.round(rect.top))).size;
    return {
      overflowWrap: style.overflowWrap,
      wordBreak: style.wordBreak,
      overflow: style.overflow,
      textOverflow: style.textOverflow,
      urlLines,
      scrollWidth: element.scrollWidth,
      clientWidth: element.clientWidth,
    };
  });
  expect(metrics.overflowWrap).toBe('normal');
  expect(metrics.wordBreak).toBe('normal');
  expect(metrics.overflow).toBe('hidden');
  expect(metrics.textOverflow).toBe('ellipsis');
  expect(metrics.urlLines).toBe(1);
  expect(metrics.scrollWidth).toBeGreaterThan(metrics.clientWidth);

  const plainMetrics = await page.evaluate(() => {
    const tip = document.createElement('span');
    tip.className = 'tooltip';
    tip.textContent = 'Remove this entry';
    tip.style.position = 'fixed';
    tip.style.maxInlineSize = '12ch';
    document.body.append(tip);
    const node = tip.firstChild;
    const words = ['Remove', 'this', 'entry'];
    const lines = words.map((word) => {
      const start = node.textContent.indexOf(word);
      const range = document.createRange();
      range.setStart(node, start);
      range.setEnd(node, start + word.length);
      return new Set([...range.getClientRects()].map((rect) => Math.round(rect.top))).size;
    });
    const result = { lines, overflow: tip.scrollWidth > tip.clientWidth };
    tip.remove();
    return result;
  });
  expect(plainMetrics.lines).toEqual([1, 1, 1]);
  expect(plainMetrics.overflow).toBe(false);
});

test('opens the info link in a new tab without opening the editor, while clicking row edges still opens it', async ({ page, context }) => {
  await context.route('https://info.example.com/**', (route) => route.fulfill({
    status: 200,
    contentType: 'text/html',
    body: '<!doctype html><title>Info</title><p>Details</p>',
  }));
  await page.addInitScript(() => {
    localStorage.setItem('todos.food-catalogue', 'true');
    localStorage.setItem('todos.food.a', JSON.stringify({
      name: 'Potatoes',
      'info-url': 'https://info.example.com/potatoes',
      units: [{ name: '100g baked', kcal: 122 }],
    }));
    localStorage.setItem('todos.food.b', JSON.stringify({
      name: 'Rice',
      'info-url': null,
      units: [{ name: '100g cooked', kcal: 130 }],
    }));
  });
  await page.goto('/#/foods');
  const popupPromise = context.waitForEvent('page');
  await page.getByRole('link', { name: 'Open the info link of Potatoes' }).click();
  const popup = await popupPromise;
  await expect(popup).toHaveURL('https://info.example.com/potatoes');
  await popup.close();
  await expect(page.locator('.foods-editor')).toHaveCount(0);

  // Clicking 3 px inside the row's top-left corner opens the editor.
  const firstRow = page.locator('.lists-view__rows > li').first();
  const firstBox = await firstRow.boundingBox();
  await page.mouse.click(firstBox.x + 3, firstBox.y + 3);
  await expect(page.locator('.foods-editor')).toBeVisible();
  await page.getByRole('button', { name: 'Close the food editor' }).click();
  await expect(page.locator('.foods-editor')).toHaveCount(0);

  // Clicking 3 px inside the row's right end also opens the editor.
  await page.mouse.click(firstBox.x + firstBox.width - 3, firstBox.y + firstBox.height - 3);
  await expect(page.locator('.foods-editor')).toBeVisible();
  await page.getByRole('button', { name: 'Close the food editor' }).click();

  const secondBox = await page.locator('.lists-view__rows > li').nth(1).boundingBox();
  await page.mouse.click(secondBox.x + secondBox.width - 3, secondBox.y + 3);
  await expect(page.locator('.foods-editor')).toBeVisible();
});

test('checks an edited info link in the food editor for reachable and unreachable hosts', async ({ page }) => {
  await page.route('https://reachable.example.com/**', (route) => route.fulfill({ status: 200, body: 'ok' }));
  await page.route('https://unreachable.example.com/**', (route) => route.abort('failed'));
  await page.addInitScript(() => {
    localStorage.setItem('todos.food-catalogue', 'true');
    localStorage.setItem('todos.food.a', JSON.stringify({
      name: 'Potatoes',
      'info-url': null,
      units: [],
    }));
  });
  await page.goto('/#/foods/a');
  const input = page.getByLabel('Info link', { exact: true });
  const status = page.locator('.field__status');
  await expect(status).toBeHidden();

  await input.fill('https://reachable.example.com/potatoes');
  await input.blur();
  await expect(status).toBeVisible();
  await expect(status).toHaveText('Link works');
  await expect(status.locator('svg use')).toHaveAttribute('href', /#check$/);

  await input.fill('https://unreachable.example.com/potatoes');
  await input.blur();
  await expect(status).toBeVisible();
  await expect(status).toHaveText('Could not reach this link. It is saved anyway.');
  await expect(input).toHaveAttribute('aria-invalid', 'false');
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('todos.food.a'))['info-url'])).toBe('https://unreachable.example.com/potatoes');
});

for (const width of [390, 1280]) {
  test(`creates a new food draft with Cancel and Create at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.addInitScript(() => localStorage.setItem('todos.food-catalogue', 'true'));
    await page.goto('/#/foods/new');
    await expect(page.locator('.editor-panel__title')).toHaveText('New food');
    const actions = page.locator('.foods-editor__actions[data-role="draft"]');
    const cancel = actions.getByRole('button', { name: 'Cancel' });
    const create = actions.getByRole('button', { name: 'Create' });
    await expect(actions.getByRole('button')).toHaveText(['Cancel', 'Create']);
    await expect(create).toBeDisabled();
    await expect(page.getByRole('button', { name: 'Delete food' })).toHaveCount(0);
    await page.getByLabel('Name', { exact: true }).fill('Plum');
    await page.getByLabel('Name', { exact: true }).blur();
    await page.getByLabel('Unit name').first().fill('piece');
    await page.getByLabel('kcal').first().fill('30');
    await page.getByLabel('kcal').first().blur();
    await expect(page.getByRole('link', { name: /Plum/ })).toHaveCount(0);
    expect(await page.evaluate(() => Object.keys(localStorage).filter((name) => name.startsWith('todos.food.')))).toEqual([]);
    await expect(create).toBeEnabled();
    await expectTopAligned(cancel, create);
    await expectRightAligned(create, page.locator('.food-units'));
    expect((await cancel.boundingBox()).x).toBeLessThan((await create.boundingBox()).x);
    await expectStackedBelow(page.locator('.food-units'), create);
    await create.click();
    await expect(page).toHaveURL(/#\/foods\/[0-9a-f-]+$/);
    await expect(page.locator('.editor-panel__title')).toHaveText('Food');
    await expect(page.getByRole('link', { name: /Plum/ })).toContainText('30 kcal');
    await expect(page.getByRole('button', { name: 'Delete food' })).toBeVisible();
  });
}

test('asks before closing a changed food draft and cancels without saving', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('todos.food-catalogue', 'true'));
  await page.goto('/#/foods/new');
  await page.getByLabel('Name', { exact: true }).fill('Plum');
  await page.getByRole('button', { name: 'Close the food editor' }).click();
  const dialog = page.getByRole('dialog', { name: 'Discard changes?' });
  await expect(dialog).toBeVisible();
  await dialog.getByRole('button', { name: 'Keep editing' }).click();
  await expect(page.getByLabel('Name', { exact: true })).toHaveValue('Plum');
  await page.getByLabel('Name', { exact: true }).press('Escape');
  await dialog.getByRole('button', { name: 'Discard' }).click();
  await expect(page.locator('.foods-editor')).toHaveCount(0);
  await page.goto('/#/foods/new');
  await page.getByLabel('Name', { exact: true }).fill('Plum');
  await page.getByRole('button', { name: 'Cancel' }).click();
  await expect(page.locator('.foods-editor')).toHaveCount(0);
  await expect(page).toHaveURL(/#\/foods$/);
  expect(await page.evaluate(() => Object.keys(localStorage).filter((name) => name.startsWith('todos.food.')))).toEqual([]);
});

for (const width of [390, 1280]) {
  test(`saves unit edits on change without a unit Save or Cancel at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.addInitScript(() => {
      localStorage.setItem('todos.food-catalogue', 'true');
      if (!localStorage.getItem('todos.food.a')) {
        localStorage.setItem('todos.food.a', JSON.stringify({ name: 'Apple', units: [{ name: 'piece', kcal: 50 }] }));
      }
    });
    await page.goto('/#/foods/a');
    const stored = () => page.evaluate(() => JSON.parse(localStorage.getItem('todos.food.a')).units);
    const kcal = page.getByLabel('kcal').first();
    await kcal.fill('55');
    await kcal.blur();
    await expect.poll(stored).toEqual([{ name: 'piece', kcal: 55 }]);
    await expect(page.locator('.food-row__kcal')).toHaveText('55 kcal');
    await expect(page.locator('.foods-editor__actions')).toHaveCount(0);
    await expect(page.locator('.foods-editor').getByRole('button', { name: /^(Save|Cancel)$/ })).toHaveCount(0);
    const name = page.getByLabel('Unit name').first();
    await name.fill('large piece');
    await name.press('Enter');
    await expect.poll(stored).toEqual([{ name: 'large piece', kcal: 55 }]);
    await expect(name).toBeFocused();
    const row = page.locator('.food-units__row').first();
    await expectTopAligned(row.getByLabel('Unit name'), row.getByLabel('kcal'));
    await expectRightAligned(row.locator('.food-units__remove svg'), page.locator('.food-units'));
    await page.reload();
    await expect(page.getByLabel('Unit name').first()).toHaveValue('large piece');
    await expect(page.getByLabel('kcal').first()).toHaveValue('55');
    await page.getByLabel('kcal').first().fill('60');
    await page.getByRole('button', { name: 'Close the food editor' }).click();
    await expect(page.locator('.foods-editor')).toHaveCount(0);
    await expect(page.getByRole('dialog', { name: 'Discard changes?' })).toHaveCount(0);
    expect(await stored()).toEqual([{ name: 'large piece', kcal: 60 }]);
  });
}

for (const width of [390, 1280]) {
  test(`restores a unit field with one Escape and closes the editor with a second at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.addInitScript(() => {
      localStorage.setItem('todos.food-catalogue', 'true');
      localStorage.setItem('todos.food.a', JSON.stringify({ name: 'Apple', units: [{ name: 'piece', kcal: 50 }] }));
    });
    await page.goto('/#/foods/a');
    const kcal = page.getByLabel('kcal').first();
    await kcal.click();
    await kcal.press('ControlOrMeta+a');
    await page.keyboard.type('55');
    await page.keyboard.press('Escape');
    await expect(kcal).toHaveValue('50');
    await expect(kcal).toBeFocused();
    await expect(page.locator('.foods-editor')).toHaveCount(1);
    const name = page.getByLabel('Unit name').first();
    await name.click();
    await name.press('End');
    await page.keyboard.type('s');
    await expect(name).toHaveValue('pieces');
    await page.keyboard.press('Escape');
    await expect(name).toHaveValue('piece');
    await expect(page.locator('.foods-editor')).toHaveCount(1);
    const row = page.locator('.food-units__row').first();
    await expectTopAligned(row.getByLabel('Unit name'), row.getByLabel('kcal'));
    await expect(row.locator('.field__error').first()).toBeEmpty();
    await page.keyboard.press('Escape');
    await expect(page.locator('.foods-editor')).toHaveCount(0);
    await expect(page.getByRole('dialog', { name: 'Discard changes?' })).toHaveCount(0);
    expect(await page.evaluate(() => JSON.parse(localStorage.getItem('todos.food.a')).units)).toEqual([{ name: 'piece', kcal: 50 }]);
  });
}

for (const width of [390, 1280]) {
  test(`shows a duplicate unit name on the new unit and saves nothing at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.addInitScript(() => {
      localStorage.setItem('todos.food-catalogue', 'true');
      localStorage.setItem('todos.food.a', JSON.stringify({ name: 'Apple', units: [{ name: 'piece', kcal: 50 }] }));
    });
    await page.goto('/#/foods/a');
    await page.getByRole('button', { name: 'Add unit' }).click();
    const first = page.locator('.food-units__row').first();
    const name = first.getByLabel('Unit name');
    await expect(name).toBeFocused();
    await page.keyboard.type('Piece');
    await page.keyboard.press('Tab');
    await page.keyboard.type('70');
    await page.keyboard.press('Tab');
    await expect(name).toHaveAttribute('aria-invalid', 'true');
    await expect(first.locator('.food-units__unit .field__error')).toContainText('Unit names must be unique');
    await expect(first.locator('.food-units__kcal .field__error')).toBeEmpty();
    await expect(first).not.toHaveAttribute('data-saved');
    await expectTopAligned(name, first.getByLabel('kcal'));
    // Error text starts where the text inside its field starts, measured on the text, not the element box.
    const nameError = first.locator('.food-units__unit .field__error');
    expect(Math.abs(await textStart(nameError) - await textStart(name))).toBeLessThanOrEqual(1);
    const kcal = first.getByLabel('kcal');
    await kcal.fill('-1');
    await kcal.press('Tab');
    const kcalError = first.locator('.food-units__kcal .field__error');
    await expect(kcalError).toContainText('Calories must be');
    expect(Math.abs(await textStart(kcalError) - await textStart(kcal))).toBeLessThanOrEqual(1);
    expect(await page.evaluate(() => JSON.parse(localStorage.getItem('todos.food.a')).units)).toEqual([{ name: 'piece', kcal: 50 }]);
  });
}

/**
 * The x where the text of a field or message line starts.
 * An input's text starts after its border and inline padding; a message line's text is measured with a range box.
 * @param {import('@playwright/test').Locator} locator an input or a message line
 * @returns {Promise<number>} the x of the text start, in CSS pixels
 */
function textStart(locator) {
  return locator.evaluate((element) => {
    if (element.localName === 'input') {
      const style = getComputedStyle(element);
      return element.getBoundingClientRect().left + parseFloat(style.borderInlineStartWidth) + parseFloat(style.paddingInlineStart);
    }
    const range = document.createRange();
    range.selectNodeContents(element);
    return range.getBoundingClientRect().left;
  });
}
