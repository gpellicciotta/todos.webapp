import { expect, test } from '@playwright/test';
import { expectCenterAligned, expectCloserThan, expectLeftAligned, expectTopAligned } from './geometry.js';

// The Recycle bin: multi-select with bulk restore and delete, and each deleted task's status and lists (BIN-10, BIN-11).

const VIEWPORTS = [{ name: '390 px', width: 390, height: 800 }, { name: '1280 px', width: 1280, height: 900 }];

/**
 * Open the bin and wait until the shell has rendered it.
 * @param {import('@playwright/test').Page} page the page
 */
async function open(page) {
  await page.goto('/#/bin');
  await expect(page.locator('html[data-shell="ready"]')).toHaveCount(1);
}

/**
 * Store four tasks and a list, and move them to the recycle bin; one list goes to the bin too.
 * @param {import('@playwright/test').Page} page a page of the app
 */
function seed(page) {
  return page.evaluate(async () => {
    const { openStore } = await import('/js/store/db.js');
    const store = await openStore({ broadcast: true });
    const home = await store.createList({ name: 'Home' });
    const plans = await store.createList({ name: 'Old plans' });
    const paint = await store.createTask({ description: 'Buy paint' }, { lists: [home.id, plans.id] });
    const receipts = await store.createTask({ description: 'Sort old receipts' }, { lists: [home.id] });
    const dentist = await store.createTask({ description: 'Book the dentist' });
    const fence = await store.createTask({ description: 'Paint the fence' }, { lists: [home.id] });
    await store.postEvent(receipts.id, 'complete');
    const garden = await store.createList({ name: 'Garden' });
    for (const task of [paint, receipts, dentist, fence]) {
      await store.deleteTask(task.id);
    }
    await store.deleteList(plans.id);
    await store.deleteList(garden.id);
    store.close();
  });
}

/**
 * Count the entries left in the bin.
 * @param {import('@playwright/test').Page} page a page of the app
 * @returns {Promise<number>} the count
 */
function binSize(page) {
  return page.evaluate(async () => {
    const { openStore } = await import('/js/store/db.js');
    const store = await openStore();
    const result = (await store.listBin()).length;
    store.close();
    return result;
  });
}

for (const viewport of VIEWPORTS) {
  test.describe(viewport.name, () => {
    test.use({ viewport: { width: viewport.width, height: viewport.height } });

    test('shows each task with its status and lists, aligned and close to its name', async ({ page }) => {
      await open(page);
      await seed(page);
      const row = (text) => page.locator('.bin-row', { hasText: text });
      await expect(row('Buy paint').locator('.bin-row__details')).toHaveText('To do · In: Home, Old plans');
      await expect(row('Sort old receipts').locator('.bin-row__details')).toHaveText('Completed · In: Home');
      await expect(row('Book the dentist').locator('.bin-row__details')).toHaveText('To do · In no list');
      await expect(row('Garden').locator('.bin-row__details')).toHaveCount(0);
      await expect(row('Buy paint').locator('.bin-row__binned')).toHaveAttribute('title', 'In the recycle bin');
      const first = row('Sort old receipts');
      await expectLeftAligned(first.locator('.bin-row__name'), first.locator('.bin-row__details'), { label: 'name and details' });
      await expectCenterAligned(first.locator('.selection__control'), first.locator('.bin-row__type .icon'), { tolerance: 1, label: 'checkbox and type icon' });
      await expectCloserThan(first.locator('.bin-row__name'), first.locator('.bin-row__details'), row('Buy paint').locator('.bin-row__name'));
      const actions = await first.locator('.bin-row__actions').boundingBox();
      const rowBox = await first.boundingBox();
      expect(actions.y + actions.height).toBeLessThanOrEqual(rowBox.y + rowBox.height);
      expect(actions.x + actions.width).toBeLessThanOrEqual(viewport.width);
    });

    test('aligns the Select all checkbox with the row checkboxes, with and without a selection', async ({ page }) => {
      await open(page);
      await seed(page);
      await expect(page.locator('.bin-row')).toHaveCount(6);
      const all = page.locator('.bin__select-all .selection__control');
      const rowBox = page.locator('.bin-row .selection__control').first();
      await expectLeftAligned(all, rowBox, { tolerance: 1, label: 'Select all and row checkboxes' });
      const target = await page.locator('.bin__select-all').boundingBox();
      expect(target.height).toBeGreaterThanOrEqual(44);
      await rowBox.check();
      await expectLeftAligned(all, rowBox, { tolerance: 1, label: 'Select all and row checkboxes with a selection' });
    });

    test('opens Empty recycle bin from the Recycle bin actions menu by pointer and keyboard', async ({ page }) => {
      await open(page);
      await seed(page);
      await expect(page.locator('.bin-row')).toHaveCount(6);
      const more = page.getByRole('button', { name: 'Recycle bin actions' });
      await expectTopAligned(more, page.getByRole('button', { name: /account|user/i }).first(), { tolerance: 8, label: 'actions and account buttons' });
      await expect(page.locator('.bin__toolbar')).toBeHidden();
      await more.click();
      await expect(page.getByRole('menuitem', { name: 'Empty recycle bin' })).toBeFocused();
      await page.keyboard.press('Escape');
      await expect(more).toBeFocused();
      await page.keyboard.press('Enter');
      await page.keyboard.press('Enter');
      const question = page.getByRole('group', { name: 'Empty recycle bin' });
      await expect(question).toContainText('Permanently delete 2 lists and 4 tasks? This cannot be undone.');
      await expect(question.getByRole('button', { name: 'Keep' })).toBeFocused();
      await page.keyboard.press('Escape');
      await expect(question).toHaveCount(0);
      await expect(more).toBeFocused();
      await more.click();
      await page.getByRole('menuitem', { name: 'Empty recycle bin' }).click();
      await question.getByRole('button', { name: 'Keep' }).click();
      await expect(more).toBeFocused();
      expect(await page.locator('.bin-row').count()).toBe(6);
    });

    test('selects rows, restores some, and deletes some after the question', async ({ page }) => {
      await open(page);
      await seed(page);
      await expect(page.locator('.bin-row')).toHaveCount(6);
      await page.getByRole('checkbox', { name: 'Select Buy paint' }).check();
      await page.getByRole('checkbox', { name: 'Select Book the dentist' }).check();
      await expect(page.locator('.bin__selected')).toHaveText('2 selected');
      await expect(page.getByRole('button', { name: 'Empty recycle bin' })).toHaveCount(0);
      await expect(page.locator('.bin-row', { hasText: 'Buy paint' }).getByRole('button', { name: /Restore/ })).toHaveCount(0);
      const bar = await page.getByRole('button', { name: 'Restore 2' }).boundingBox();
      const delta = await page.getByRole('button', { name: 'Delete 2 permanently' }).boundingBox();
      expect(Math.abs(bar.y - delta.y)).toBeLessThanOrEqual(2);
      await page.getByRole('button', { name: 'Restore 2' }).click();
      await expect(page.locator('.toast', { hasText: 'Restored 2 tasks.' })).toBeVisible();
      await expect(page.locator('.bin-row')).toHaveCount(4);
      await expect(page.locator('.bin__selected')).toHaveText('');
      await expect(page.locator('[data-role="find"]')).toBeFocused();
      await page.getByRole('checkbox', { name: 'Select Sort old receipts' }).check();
      await page.getByRole('checkbox', { name: 'Select Garden' }).check();
      await page.getByRole('button', { name: 'Delete 2 permanently' }).click();
      await expect(page.locator('.bin__confirm')).toContainText('Permanently delete 1 list and 1 task? This cannot be undone.');
      await page.getByRole('button', { name: 'Keep' }).click();
      await expect(page.getByRole('button', { name: 'Delete 2 permanently' })).toBeFocused();
      await page.getByRole('button', { name: 'Delete 2 permanently' }).click();
      await page.getByRole('button', { name: 'Delete all' }).click();
      await expect(page.locator('.toast', { hasText: 'Deleted 1 list and 1 task permanently.' })).toBeVisible();
      await expect(page.locator('.bin-row')).toHaveCount(2);
      expect(await binSize(page)).toBe(2);
    });

    test('selects a range with shift-click on the target around the box, without selecting text', async ({ page }) => {
      await open(page);
      await seed(page);
      const targets = page.locator('.bin-row .bin-row__select');
      await targets.nth(0).click({ position: { x: 3, y: 3 } });
      await targets.nth(3).click({ position: { x: 3, y: 3 }, modifiers: ['Shift'] });
      await expect(page.locator('.bin__selected')).toHaveText('4 selected');
      expect(await page.evaluate(() => String(getSelection()))).toBe('');
    });

    test('selects a range with shift and every row with Select all', async ({ page }) => {
      await open(page);
      await seed(page);
      const boxes = page.locator('.bin-row .selection__control');
      await boxes.nth(0).click();
      await boxes.nth(2).click({ modifiers: ['Shift'] });
      await expect(page.locator('.bin__selected')).toHaveText('3 selected');
      await page.getByRole('checkbox', { name: 'Select all' }).check();
      await expect(page.locator('.bin__selected')).toHaveText('6 selected');
      await page.getByRole('checkbox', { name: 'Select all' }).uncheck();
      await expect(page.locator('.bin__selected')).toHaveText('');
    });
  });
}
