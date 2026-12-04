import { expect, test } from '@playwright/test';
import { expectRightAligned, expectStackedBelow, expectTopAligned } from './geometry.js';

// The Search or add a list bar of the Lists screen: find, Add and its disabled state, the sort menu, the info line,
// and the reorder lock (`LST-10`, `LST-11`, `LST-12`).

/**
 * Open the app and store lists named "List 1" to "List n"; then open the Lists screen.
 * @param {import('@playwright/test').Page} page the page
 * @param {number} total how many lists
 * @param {{width: number, height: number}} size the viewport
 */
async function seed(page, total, size = { width: 1440, height: 900 }) {
  await page.setViewportSize(size);
  await page.goto('/#/tasks');
  await expect(page.locator('html[data-shell="ready"]')).toHaveCount(1);
  await page.evaluate(async (count) => {
    const { openStore } = await import('/js/store/db.js');
    const store = await openStore({ broadcast: true });
    for (let index = 1; index <= count; index += 1) {
      await store.createList({ name: `List ${index}` });
    }
    store.close();
  }, total);
  await page.goto('/#/lists');
  await expect(page.locator('.lists-view__rows .list-item')).toHaveCount(total);
}

/**
 * Find the field of the Search or add a list bar.
 * @param {import('@playwright/test').Page} page the page
 * @returns {import('@playwright/test').Locator} the field
 */
const field = (page) => page.locator('.app__action-bar').getByRole('textbox', { name: 'Search or add a list' });

test('find filters the rows, names the count, and Reset clears it', async ({ page }) => {
  await seed(page, 30);
  await field(page).fill('st 2');
  await expect(page.locator('.lists-view__rows .list-item')).toHaveCount(11);
  await expect(page.locator('.info-line__text')).toHaveText('11 of 30 lists');
  await page.locator('.info-line__reset').click();
  await expect(field(page)).toHaveValue('');
  await expect(page.locator('.lists-view__rows .list-item')).toHaveCount(30);
});

test('/ and n focus the Search or add a list field', async ({ page }) => {
  await seed(page, 3);
  for (const key of ['/', 'n']) {
    await page.locator('.app__main').click({ position: { x: 5, y: 5 } });
    await page.keyboard.press(key);
    await expect(field(page)).toBeFocused();
  }
});

test('the sort choice persists after a reload, and a sort hides the drag handles', async ({ page }) => {
  await seed(page, 20);
  await expect(page.locator('.list-item__handle').first()).toBeVisible();
  await page.getByRole('button', { name: /Sort: Manual order/ }).click();
  await page.getByRole('menuitemradio', { name: 'Name (A to Z)' }).click();
  await expect(page.locator('.info-line__text')).toHaveText('20 lists · Sorted by Name');
  await expect(page.locator('.lists-view__rows .list-row__name').nth(1)).toHaveText('List 10');
  await expect(page.locator('.list-item__handle').first()).toBeHidden();
  await page.reload();
  await expect(page.getByRole('button', { name: /Sort: Name/ })).toBeVisible();
  await expect(page.locator('.lists-view__rows .list-row__name').nth(1)).toHaveText('List 10');
});

for (const viewport of [{ width: 390, height: 844 }, { width: 1280, height: 800 }]) {
  test(`the bar keeps Add and Sort on the field line and disables Add for a taken name at ${viewport.width}px`, async ({ page }) => {
    const problems = [];
    page.on('console', (message) => {
      if (message.type() === 'error') {
        problems.push(message.text());
      }
    });
    page.on('pageerror', (error) => problems.push(error.message));
    await seed(page, 3, viewport);
    const bar = page.locator('.app__action-bar .lists-find .add-bar');
    const add = bar.getByRole('button', { name: 'Add', exact: true });
    const sort = bar.getByRole('button', { name: /^Sort:/ });
    const info = page.locator('.lists-find .info-line');
    await expect(page.locator('.app__overlays .fab')).toHaveCount(0);
    await expectTopAligned(field(page), add, { label: 'field and Add' });
    await expectTopAligned(field(page), sort, { label: 'field and Sort' });
    await expectRightAligned(sort, bar, { label: 'Sort ends the bar' });
    await expectStackedBelow(bar, info, { label: 'info line under the bar' });
    await expect(info.locator('.info-line__text')).toHaveText('3 lists');
    await field(page).fill('list 2');
    await expect(page.locator('.lists-view__rows .list-item')).toHaveCount(1);
    await expect(info.locator('.info-line__text')).toHaveText('A list named "List 2" exists.');
    await expect(info).toBeVisible();
    await expect(add).toBeDisabled();
    await field(page).fill('Garden');
    await expect(add).toBeEnabled();
    await expect(page.locator('.empty-state__text')).toHaveText('No list matches. Add creates it.');
    expect(problems).toEqual([]);
  });
}

test('compact layouts show Add and the sort button as icons that keep their names', async ({ page }) => {
  await seed(page, 14, { width: 390, height: 800 });
  const sort = page.locator('.lists-find__sort');
  await expect(sort).toBeVisible();
  await expect(sort.locator('.lists-find__sort-label')).toBeHidden();
  await expect(sort).toHaveAccessibleName('Sort: Manual order');
  const add = page.locator('.lists-find .add-bar').getByRole('button', { name: 'Add', exact: true });
  await expect(add).toBeVisible();
  const box = await add.boundingBox();
  expect(Math.abs(box.width - box.height)).toBeLessThanOrEqual(0.5);
});
