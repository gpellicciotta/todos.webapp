import { expect, test } from '@playwright/test';
import { expectLeftAligned, expectStackedBelow, expectTextEndAligned, expectTopAligned } from './geometry.js';

test('list editor aligns labels and fields at 1280px', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 844 });
  await page.goto('/#/lists/new');
  const fields = page.locator('.list-editor .editor-columns .field');
  const first = fields.first();
  const second = fields.last();
  await expectTopAligned(first.locator('.field__label'), first.locator('.field__control'), { tolerance: 12 });
  await expectLeftAligned(first.locator('.field__control'), second.locator('.field__control'));
  const label = await first.locator('.field__label').boundingBox();
  const control = await first.locator('.field__control').boundingBox();
  expect(label.x + label.width).toBeLessThanOrEqual(control.x);
});

// The List screen: manual order, drag and keyboard moves, the view options, and the info line.

const WIDE = { width: 1440, height: 900 };

/**
 * Collect console errors and page errors of a page.
 * @param {import('@playwright/test').Page} page the page to watch
 * @returns {string[]} the problems, filled as they happen
 */
function watch(page) {
  const problems = [];
  page.on('console', (message) => {
    if (message.type() === 'error') {
      problems.push(`console: ${message.text()}`);
    }
  });
  page.on('pageerror', (error) => problems.push(`page: ${error.message}`));
  return problems;
}

/**
 * Open the app, store a list with tasks of every status, and open that list.
 * Most tests store a status filter of the open statuses for the list, so its completed task stays hidden.
 * @param {import('@playwright/test').Page} page the page
 * @param {object} [options] what to store
 * @param {string[]|null} [options.statuses] the stored status filter, or null to keep the default of every status
 * @returns {Promise<string>} the list identifier
 */
async function openList(page, { statuses = ['ready', 'in-progress'] } = {}) {
  await page.setViewportSize(WIDE);
  await page.goto('/#/tasks');
  await expect(page.locator('html[data-shell="ready"]')).toHaveCount(1);
  const listId = await page.evaluate(async () => {
    const { openStore } = await import('/js/store/db.js');
    const store = await openStore({ broadcast: true });
    const home = await store.createList({ name: 'Home', description: 'Chores and repairs around the house' });
    const hours = (count) => new Date(Date.now() + count * 3_600_000).toISOString();
    await store.createTask({ description: 'Clean the gutters', 'due-time': hours(50) }, { lists: [home.id] });
    await store.createTask({ description: 'Buy paint', 'due-time': hours(5) }, { lists: [home.id] });
    await store.createTask({ description: 'Water the plants', status: 'completed' }, { lists: [home.id] });
    await store.createTask({ description: 'Fix the door', status: 'in-progress', 'due-time': hours(20) }, { lists: [home.id] });
    store.close();
    return home.id;
  });
  if (statuses) {
    await page.evaluate(([id, filter]) => localStorage.setItem(`todos.view.list.${id}`, JSON.stringify({
      filter: { statuses: filter }, order: { field: 'manual', direction: 'asc' }, group: 'none',
    })), [listId, statuses]);
  }
  await page.goto(`/#/lists/${listId}`);
  await expect(page.locator('.list-view .task-row')).toHaveCount(statuses ? 3 : 4);
  return listId;
}

/**
 * Open the view options from the More menu of the list header.
 * @param {import('@playwright/test').Page} page the page
 * @returns {Promise<import('@playwright/test').Locator>} the view options
 */
async function openOptions(page) {
  await page.getByRole('button', { name: /^[^:]+ actions$/ }).click();
  await page.getByRole('menuitem', { name: 'Edit view options' }).click();
  await expect(page).toHaveURL(/#\/lists\/[^/]+\/view-options$/);
  const options = page.locator('[data-editor-slot] .view-options');
  await expect(options).toBeVisible();
  return options;
}

/** The text of the info line under the add bar. */
const INFO = '.app__action-bar .info-line__text';

/**
 * Read the descriptions of the shown rows, top to bottom.
 * @param {import('@playwright/test').Page} page the page
 * @returns {Promise<string[]>} the descriptions
 */
function rows(page) {
  return page.locator('.list-view .task-row__description').allTextContents();
}

test.describe('List screen', () => {
  test('the add field filters the list rows, and Enter puts the new task at the end of the list (VO-3, LV-5)', async ({ page }) => {
    const problems = watch(page);
    await openList(page);
    const field = page.getByLabel('Search or add a task');
    await field.fill('paint');
    await expect(page.locator('.list-view .task-row')).toHaveCount(1);
    await field.fill('Paint the door');
    await expect(page.locator('.add-hint')).toHaveText('No task matches. Add creates it.');
    await field.press('Enter');
    await expect(field).toHaveValue('');
    await expect(page).toHaveURL(new RegExp('#/lists/[0-9a-f-]+/tasks/[0-9a-f-]+\\?tab=configuration$'));
    await expect(page.getByLabel('Description')).toHaveValue('Paint the door');
    await expect(field).toBeFocused();
    await expect(page.locator('.list-view .task-row')).toHaveCount(4);
    expect((await rows(page)).at(-1)).toBe('Paint the door');
    expect(problems).toEqual([]);
  });

  test('on a compact screen, Enter adds five tasks in a row at the end of the list without opening the editor (TSK-13, LV-5)', async ({ page }) => {
    const problems = watch(page);
    const listId = await openList(page);
    await page.setViewportSize({ width: 390, height: 844 });
    const field = page.getByLabel('Search or add a task');
    const groceries = ['Milk', 'Eggs', 'Bread', 'Apples', 'Coffee'];
    for (const item of groceries) {
      await field.fill(item);
      await field.press('Enter');
      await expect(field).toHaveValue('');
      await expect(field).toBeFocused();
    }
    await expect(page.locator('.list-view .task-row')).toHaveCount(8);
    expect((await rows(page)).slice(-5)).toEqual(groceries);
    await expect(page).toHaveURL(new RegExp(`#/lists/${listId}$`));
    await expect(page.locator('[data-editor-slot] .task-editor')).toHaveCount(0);
    await expect(page.locator('[data-live-region="polite"]', { hasText: 'Added “Coffee”.' })).toHaveCount(1);
    expect(problems).toEqual([]);
  });

  for (const shortcut of ['Shift+Enter', 'Alt+Enter']) {
    test(`${shortcut} in the add field adds tasks in a row at the end of the list, keeping the focus (TSK-1, LV-5)`, async ({ page }) => {
      const problems = watch(page);
      await openList(page);
      const field = page.getByLabel('Search or add a task');
      await field.fill('Paint the door');
      await field.press(shortcut);
      await expect(field).toHaveValue('');
      await expect(page).toHaveURL(new RegExp('#/lists/[0-9a-f-]+/tasks/[0-9a-f-]+\\?tab=configuration$'));
      await expect(page.locator('[data-editor-slot]').getByLabel('Description')).toHaveValue('Paint the door');
      await expect(field).toBeFocused();
      await page.keyboard.type('Paint the gate');
      await page.keyboard.press(shortcut);
      await expect(page.locator('[data-editor-slot]').getByLabel('Description')).toHaveValue('Paint the gate');
      await expect(field).toBeFocused();
      await expect(page.locator('.list-view .task-row')).toHaveCount(5);
      expect((await rows(page)).slice(-2)).toEqual(['Paint the door', 'Paint the gate']);
      expect(problems).toEqual([]);
    });
  }

  test('Group by offers Due date and Status but not List, keeps the manual order inside groups, and hides the grips (LV-8, LV-11)', async ({ page }) => {
    const problems = watch(page);
    await openList(page);
    await expect(page.locator('.list-view .task-row__handle')).toHaveCount(3);
    const options = await openOptions(page);
    const group = options.getByRole('combobox', { name: 'Group by' });
    await expect(group.locator('option')).toHaveText(['None', 'Due date', 'Status']);
    await group.selectOption({ label: 'Status' });
    await expect(page.locator(INFO)).toHaveText('3 of 4 tasks · Status: open · Grouped by Status');
    expect(await page.locator('.list-view .task-list > li').evaluateAll((items) => items.map((item) => (item.classList.contains('group-header')
      ? `# ${item.querySelector('.group-header__name').textContent} ${item.querySelector('.group-header__count').textContent}`
      : item.querySelector('.task-row__description').textContent)))).toEqual([
      '# To do 2', 'Clean the gutters', 'Buy paint', '# In progress 1', 'Fix the door',
    ]);
    await expect(page.locator('.list-view .task-row__handle')).toHaveCount(0);
    await page.reload();
    await expect(page.locator('.list-view .group-header')).toHaveCount(2);
    await page.locator('.app__action-bar .info-line__reset').click();
    await expect(page.locator('.list-view .group-header')).toHaveCount(0);
    await expect(page.locator('.list-view .task-row__handle')).toHaveCount(4);
    expect(problems).toEqual([]);
  });

  test('group headers pad their text, count n of m while search hides tasks, and collapse by mouse and keyboard (VO-10, VO-15)', async ({ page }) => {
    const problems = watch(page);
    await openList(page);
    const options = await openOptions(page);
    await options.getByRole('combobox', { name: 'Group by' }).selectOption({ label: 'Status' });
    const rows = page.locator('.list-view .task-row');
    const header = page.locator('.list-view .group-header').first();
    const toggle = header.getByRole('button', { name: 'To do, 2 tasks', exact: true });
    await expect(toggle).toHaveAttribute('aria-expanded', 'true');
    await expect(toggle).toHaveCSS('padding-inline-start', '12px');
    await expect(toggle).toHaveCSS('padding-inline-end', '12px');
    expect((await header.boundingBox()).height).toBe(32);
    await expect(page.getByRole('heading', { name: 'To do, 2 tasks' })).toBeVisible();
    const field = page.getByLabel('Search or add a task');
    await field.fill('paint');
    await expect(header.locator('.group-header__count')).toHaveText('1 of 2');
    await expect(header.getByRole('button', { name: 'To do, 1 of 2 tasks', exact: true })).toBeVisible();
    await field.fill('');
    await expect(header.locator('.group-header__count')).toHaveText('2');
    await toggle.click();
    await expect(toggle).toHaveAttribute('aria-expanded', 'false');
    await expect(rows).toHaveCount(1);
    await expect(rows).toHaveText(/Fix the door/);
    await expect(toggle).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(toggle).toHaveAttribute('aria-expanded', 'true');
    await expect(rows).toHaveCount(3);
    await page.keyboard.press('Space');
    await expect(toggle).toHaveAttribute('aria-expanded', 'false');
    await expect(rows).toHaveCount(1);
    await expect(toggle).toBeFocused();
    await page.keyboard.press('Space');
    await expect(rows).toHaveCount(3);
    expect(problems).toEqual([]);
  });

  test('shows the header, every task in manual order, and the info line (LV-1, LV-2, LV-10, VO-2)', async ({ page }) => {
    const problems = watch(page);
    await openList(page, { statuses: null });
    await expect(page.locator('#app-title')).toHaveText('Home');
    await expect(page.locator('.list-view__description')).toHaveText('Chores and repairs around the house');
    expect(await rows(page)).toEqual(['Clean the gutters', 'Buy paint', 'Water the plants', 'Fix the door']);
    await expect(page.locator(INFO)).toHaveText('4 tasks');
    await expect(page.locator('.info-line__reset')).toBeHidden();
    await expect(page.locator('.list-view .filter-chip, .list-view__orders, .list-view__note')).toHaveCount(0);
    await expect(page.locator('.list-view .task-row__handle')).toHaveCount(4);
    expect(problems).toEqual([]);
  });

  test('pressing and dragging a row stores the new order, which survives a reload, and opens no editor (LV-3)', async ({ page }) => {
    const problems = watch(page);
    const listId = await openList(page);
    const open = page.locator('.list-view .task-row').first().locator('.task-row__open');
    const target = await page.locator('.list-view .task-row').nth(2).boundingBox();
    await open.hover();
    await page.mouse.down();
    await page.mouse.move(target.x + 20, target.y + target.height * 0.5, { steps: 8 });
    await expect(page.locator('.list-view .task-row[data-dragging="true"]')).toHaveCount(1);
    await page.mouse.move(target.x + 20, target.y + target.height * 0.9, { steps: 4 });
    await expect(page.locator('.list-view .task-row').nth(2)).toHaveAttribute('data-drop', 'after');
    await page.mouse.up();
    await expect.poll(() => rows(page)).toEqual(['Buy paint', 'Fix the door', 'Clean the gutters']);
    await expect(page.locator('.list-view .task-row[data-dragging], .list-view .task-row[data-drop]')).toHaveCount(0);
    expect(new URL(page.url()).hash).toBe(`#/lists/${listId}`);
    await page.reload();
    await expect(page.locator('.list-view .task-row')).toHaveCount(3);
    expect(await rows(page)).toEqual(['Buy paint', 'Fix the door', 'Clean the gutters']);

    // A press that barely moves stays a click and opens the editor.
    const first = page.locator('.list-view .task-row').first().locator('.task-row__description');
    const box = await first.boundingBox();
    await page.mouse.move(box.x + 10, box.y + box.height / 2);
    await page.mouse.down();
    await page.mouse.move(box.x + 13, box.y + box.height / 2 + 2);
    await page.mouse.up();
    await expect.poll(() => new URL(page.url()).hash).toMatch(new RegExp(`^#/lists/${listId}/tasks/`));
    expect(problems).toEqual([]);
  });

  test('the grip shows outside the hovered or focused row only, and rows keep no room for it (LV-3)', async ({ page }) => {
    const problems = watch(page);
    await openList(page);
    const shown = page.locator('.list-view .task-row');
    await page.locator('.list-view__description').hover();
    await expect(shown.locator('.task-row__handle')).toHaveCount(3);
    for (let index = 0; index < 3; index += 1) {
      await expect(shown.nth(index).locator('.task-row__handle')).toBeHidden();
    }
    await shown.nth(1).locator('.task-row__open').hover();
    await expect(shown.nth(1).locator('.task-row__handle')).toBeVisible();
    await expect(shown.nth(0).locator('.task-row__handle')).toBeHidden();
    const row = await shown.nth(1).boundingBox();
    const grip = await shown.nth(1).locator('.task-row__handle').boundingBox();
    const status = await shown.nth(1).locator('.status-button').boundingBox();
    expect(grip.x + grip.width).toBeLessThanOrEqual(row.x + 0.5);
    expect(grip.x).toBeGreaterThanOrEqual(0);
    expect(status.x - row.x).toBeLessThan(16);

    await page.locator('.list-view__description').hover();
    await shown.nth(2).locator('.task-row__open').focus();
    await expect(shown.nth(2).locator('.task-row__handle')).toBeVisible();
    await expect(shown.nth(1).locator('.task-row__handle')).toBeHidden();
    expect(problems).toEqual([]);
  });

  test('Alt+End and Alt+Home move the focused row to the bottom and the top, keeping focus on it (LV-3)', async ({ page }) => {
    const problems = watch(page);
    await openList(page);
    await page.locator('.list-view .task-row__open').first().focus();
    await page.keyboard.press('Alt+End');
    await expect.poll(() => rows(page)).toEqual(['Buy paint', 'Fix the door', 'Clean the gutters']);
    await expect(page.locator('.list-view .task-row').nth(2).locator('.task-row__open')).toBeFocused();
    await expect(page.locator('[data-live-region="polite"]').filter({ hasText: 'Clean the gutters moved to position 3 of 3.' }))
      .toHaveCount(1);
    await page.keyboard.press('Alt+Home');
    await expect.poll(() => rows(page)).toEqual(['Clean the gutters', 'Buy paint', 'Fix the door']);
    await expect(page.locator('.list-view .task-row').first().locator('.task-row__open')).toBeFocused();
    await page.locator('.list-view .task-row').nth(1).locator('.task-row__open').focus();
    await page.keyboard.press('Alt+End');
    await expect.poll(() => rows(page)).toEqual(['Clean the gutters', 'Fix the door', 'Buy paint']);
    await page.reload();
    await expect(page.locator('.list-view .task-row')).toHaveCount(3);
    expect(await rows(page)).toEqual(['Clean the gutters', 'Fix the door', 'Buy paint']);
    expect(problems).toEqual([]);
  });

  test('Alt+Down moves the focused row, keeps focus on it, and announces the move (LV-3)', async ({ page }) => {
    const problems = watch(page);
    await openList(page);
    await page.locator('.list-view .task-row__open').first().focus();
    await page.keyboard.press('Alt+ArrowDown');
    await expect.poll(() => rows(page)).toEqual(['Buy paint', 'Clean the gutters', 'Fix the door']);
    await expect(page.locator('.list-view .task-row').nth(1).locator('.task-row__open')).toBeFocused();
    await expect(page.locator('[data-live-region="polite"]').filter({ hasText: 'Clean the gutters moved to position 2 of 3.' }))
      .toHaveCount(1);
    await page.keyboard.press('Alt+ArrowUp');
    await expect.poll(() => rows(page)).toEqual(['Clean the gutters', 'Buy paint', 'Fix the door']);
    await expect(page.locator('.list-view .task-row').first().locator('.task-row__open')).toBeFocused();

    // The rows have no More button with Move up and Move down; the Alt keys and drags replace them.
    await expect(page.locator('.list-view .task-row__more, .list-view .task-row [aria-haspopup]')).toHaveCount(0);
    await expect(page.getByRole('button', { name: /^More actions for / })).toHaveCount(0);

    // On a status button, Alt+Down moves the row too, and no menu opens.
    await page.locator('.list-view .status-button').first().focus();
    await page.keyboard.press('Alt+ArrowDown');
    await expect.poll(() => rows(page)).toEqual(['Buy paint', 'Clean the gutters', 'Fix the door']);
    await expect(page.locator('.list-view .task-row').nth(1).locator('.status-button')).toBeFocused();
    await expect(page.getByRole('menu')).toHaveCount(0);
    expect(problems).toEqual([]);
  });

  test('the Lists section of the editor Configuration tab removes a task from the list on Save, and its row leaves (TSK-8)', async ({ page }) => {
    const problems = watch(page);
    const listId = await openList(page);
    const row = page.locator('.list-view .task-row', { hasText: 'Buy paint' });
    await row.locator('.task-row__open').click();
    const panel = page.locator('[data-editor-slot] .editor-panel');
    await expect(panel.getByLabel('Description')).toHaveValue('Buy paint');
    await panel.getByRole('tab', { name: 'Configuration' }).click();
    await panel.getByRole('button', { name: 'Remove from Home' }).click();
    await expect(row).toHaveCount(1);
    await panel.locator('[data-part="config-actions"]').getByRole('button', { name: 'Save', exact: true }).click();
    await expect(row).toHaveCount(0);
    expect(await rows(page)).toEqual(['Clean the gutters', 'Fix the door']);
    const members = await page.evaluate(async (id) => {
      const { openStore } = await import('/js/store/db.js');
      const store = await openStore();
      const tasks = await store.listTasks();
      const paint = tasks.find((task) => task.description === 'Buy paint');
      const lists = await store.listsOfTask(paint.id);
      store.close();
      return { exists: Boolean(paint), inList: lists.includes(id) };
    }, listId);
    expect(members).toEqual({ exists: true, inList: false });
    expect(problems).toEqual([]);
  });

  test('one click completes a task with an Undo toast, the row opens no status menu, and the editor cancels a task (TSK-4)', async ({ page }) => {
    const problems = watch(page);
    await openList(page);
    const paint = page.locator('.list-view .task-row', { hasText: 'Buy paint' });
    await paint.getByRole('button', { name: 'Mark Buy paint completed' }).click();
    await expect(paint).toHaveCount(0);
    const done = page.locator('.toast', { hasText: 'Task marked completed.' });
    await done.getByRole('button', { name: 'Undo' }).click();
    await expect(paint).toHaveAttribute('data-status', 'ready');

    // Right-click, Down, Up, Shift+F10, the Menu key, and a long press by touch open no menu on the status button.
    const door = page.locator('.list-view .task-row', { hasText: 'Fix the door' }).locator('.status-button');
    await door.click({ button: 'right' });
    await expect(page.getByRole('menu')).toHaveCount(0);
    await door.focus();
    for (const key of ['ArrowDown', 'ArrowUp', 'Shift+F10', 'ContextMenu']) {
      await page.keyboard.press(key);
      await expect(page.getByRole('menu'), key).toHaveCount(0);
      await expect(door, key).toBeFocused();
    }
    await door.dispatchEvent('pointerdown', { pointerType: 'touch', isPrimary: true, clientX: 5, clientY: 5 });
    await page.waitForTimeout(800);
    await expect(page.getByRole('menu')).toHaveCount(0);
    await door.dispatchEvent('pointerup', { pointerType: 'touch', isPrimary: true });
    await expect(door).toHaveAttribute('data-status', 'in-progress');
    await expect(door).not.toHaveAttribute('title', /menu|actions/i);

    // The task editor holds the other status actions, such as Cancel task.
    const gutters = page.locator('.list-view .task-row', { hasText: 'Clean the gutters' });
    await gutters.locator('.task-row__open').click();
    const panel = page.locator('[data-editor-slot] .editor-panel');
    await expect(panel.getByLabel('Description')).toHaveValue('Clean the gutters');
    await panel.getByRole('tab', { name: 'Configuration' }).click();
    await panel.getByRole('button', { name: 'Cancel task' }).click();
    await expect(gutters).toHaveCount(0);

    const statuses = await page.evaluate(async () => {
      const { openStore } = await import('/js/store/db.js');
      const store = await openStore();
      const tasks = await store.listTasks();
      store.close();
      return Object.fromEntries(tasks.map((task) => [task.description, task['current-occurrence'].status]));
    });
    expect(statuses).toMatchObject({ 'Buy paint': 'ready', 'Clean the gutters': 'cancelled', 'Fix the door': 'in-progress' });
    expect(problems).toEqual([]);
  });

  test('a completed target-1 row unchecks on click with Undo, while a cancelled row stays inert (TSK-4)', async ({ page }) => {
    const problems = watch(page);
    await openList(page, { statuses: null });
    const plants = page.locator('.list-view .task-row', { hasText: 'Water the plants' });
    const button = plants.getByRole('button', { name: 'Mark Water the plants not done' });
    await expect(button).not.toHaveAttribute('aria-disabled', 'true');
    await expect(button).toHaveAttribute('title', 'Completed');
    await button.click();
    await expect(plants).toHaveAttribute('data-status', 'ready');
    const toast = page.locator('.toast', { hasText: 'Marked Water the plants not done.' });
    await toast.getByRole('button', { name: 'Undo' }).click();
    await expect(plants).toHaveAttribute('data-status', 'completed');

    // A cancelled row stays inert to click, x, and right-click.
    await page.evaluate(async () => {
      const { openStore } = await import('/js/store/db.js');
      const store = await openStore({ broadcast: true });
      const lists = await store.listLists();
      const home = lists.find((list) => list.name === 'Home');
      const task = await store.createTask({ description: 'Old chore' }, { lists: [home.id] });
      await store.postEvent(task.id, 'cancel');
      store.close();
    });
    const old = page.locator('.list-view .task-row', { hasText: 'Old chore' });
    const inert = old.getByRole('button', { name: 'Old chore, cancelled' });
    await expect(inert).toHaveAttribute('aria-disabled', 'true');
    await expect(inert).toHaveAttribute('title', 'Open the task to change its status.');
    await inert.click({ force: true });
    await inert.focus();
    await page.keyboard.press('x');
    await expect(old).toHaveAttribute('data-status', 'cancelled');
    await inert.click({ button: 'right', force: true });
    await expect(page.getByRole('menu')).toHaveCount(0);
    await expect(old.locator('.quick-log')).toHaveCount(0);
    expect(problems).toEqual([]);
  });

  test('the More menu holds Edit list, Edit view options, Share list, and Delete list (VO-4)', async ({ page }) => {
    const problems = watch(page);
    await openList(page);
    await page.getByRole('button', { name: /^[^:]+ actions$/ }).click();
    await expect(page.getByRole('menuitem')).toHaveText(['Edit list', 'Edit view options', 'Share list', 'Delete list']);
    await page.keyboard.press('Escape');
    expect(problems).toEqual([]);
  });

  test('the list view options offer no Lists filter and put Manual order first, and Show N tasks is hidden when wide (VO-6, LV-6)', async ({ page }) => {
    const problems = watch(page);
    await openList(page);
    const options = await openOptions(page);
    await expect(options.getByRole('button', { name: /^(Status|Due|Created)/ })).toHaveCount(3);
    await expect(options.getByRole('button', { name: /^Lists/ })).toHaveCount(0);
    await expect(options.getByLabel('Sort by')).toHaveValue('manual');
    await expect(options.getByLabel('Sort by').locator('option').first()).toHaveText('Manual order');
    await expect(options.getByRole('button', { name: /^Show/ })).toBeHidden();
    await expect(page.locator('.list-view .task-row')).toHaveCount(3);
    expect(problems).toEqual([]);
  });

  test('a sorted view hides the move controls and leaves the stored order unchanged (LV-7, LV-8)', async ({ page }) => {
    const problems = watch(page);
    await openList(page);
    const options = await openOptions(page);
    await options.getByLabel('Sort by').selectOption({ label: 'Due time' });
    expect(await rows(page)).toEqual(['Buy paint', 'Fix the door', 'Clean the gutters']);
    await expect(page.locator(INFO)).toHaveText('3 of 4 tasks · Status: open · Sorted by Due time');
    await expect(page.locator('.info-line__reset')).toBeVisible();
    await expect(page.locator('.list-view .task-row__handle')).toHaveCount(0);
    await page.locator('.list-view .task-row__open').first().focus();
    await page.keyboard.press('Alt+ArrowDown');
    expect(await rows(page)).toEqual(['Buy paint', 'Fix the door', 'Clean the gutters']);
    await options.getByLabel('Sort by').selectOption({ label: 'Manual order' });
    await expect(page.locator(INFO)).toHaveText('3 of 4 tasks · Status: open');
    expect(await rows(page)).toEqual(['Clean the gutters', 'Buy paint', 'Fix the door']);
    await expect(page.locator('.list-view .task-row__handle')).toHaveCount(3);
    expect(problems).toEqual([]);
  });

  test('the status, due, and created filters apply, persist, and Reset restores manual order and every status (TV-12, VO-8)', async ({ page }) => {
    const problems = watch(page);
    await openList(page, { statuses: null });
    const options = await openOptions(page);
    await options.getByRole('button', { name: /^Status/ }).click();
    await expect(options.getByLabel('Completed')).toBeChecked();
    await options.getByLabel('To do').uncheck();
    await expect(page.locator('.list-view .task-row')).toHaveCount(2);
    await options.getByRole('button', { name: /^Due/ }).click();
    await options.getByLabel('No due time').check();
    expect(await rows(page)).toEqual(['Water the plants']);
    await expect(page.locator(INFO)).toHaveText('1 of 4 tasks · Status: 4 statuses · Due: no due time');
    await page.reload();
    await expect(page.locator('.list-view .task-row')).toHaveCount(1);
    await page.locator('.info-line__reset').click();
    await expect(page.locator(INFO)).toHaveText('4 tasks');
    expect(await rows(page)).toEqual(['Clean the gutters', 'Buy paint', 'Water the plants', 'Fix the door']);
    expect(problems).toEqual([]);
  });

  test('a list of 300 tasks renders the rows in view, and moves and drags reach rows past them (TEC-16)', async ({ page }) => {
    test.setTimeout(60_000);
    const problems = watch(page);
    const listId = await openList(page);
    await page.evaluate(async (id) => {
      const { openStore } = await import('/js/store/db.js');
      const store = await openStore({ broadcast: true });
      for (let index = 0; index < 296; index += 1) {
        await store.createTask({ description: `Step ${String(index).padStart(3, '0')}` }, { lists: [id] });
      }
      store.close();
    }, listId);
    const shown = page.locator('.list-view .task-row');
    await expect(shown.first()).toHaveAttribute('aria-setsize', '299');
    expect(await shown.count()).toBeLessThan(80);
    expect(await page.locator('.list-view .task-list').evaluate((list) => list.scrollHeight)).toBeGreaterThan(299 * 47);

    // Alt+Down past the rendered rows keeps focus on the moved row, in view.
    await shown.first().locator('.task-row__open').focus();
    for (let position = 2; position <= 40; position += 1) {
      await page.keyboard.press('Alt+ArrowDown');
      await expect(page.locator('.list-view .task-row:focus-within')).toHaveAttribute('aria-posinset', String(position));
    }
    await expect(page.locator('.list-view .task-row:focus-within .task-row__description')).toHaveText('Clean the gutters');
    await expect(page.locator('.list-view .task-row:focus-within')).toBeInViewport();

    // A drag held at the bottom edge scrolls, renders the rows it reaches, and drops past the first rendered rows.
    const scroller = page.locator('.app__main');
    const main = await scroller.boundingBox();
    const top = await scroller.evaluate((element) => element.scrollTop);
    const rendered = Math.max(...(await shown.evaluateAll((rows) => rows.map((row) => Number(row.getAttribute('aria-posinset'))))));
    await page.locator('.list-view .task-row:focus-within .task-row__handle').hover();
    await page.mouse.down();
    await page.mouse.move(main.x + 200, main.y + main.height - 10, { steps: 8 });
    await expect(page.locator('.list-view .task-row[data-dragging="true"]')).toHaveCount(1);
    await expect.poll(() => scroller.evaluate((element) => element.scrollTop), { timeout: 15_000 }).toBeGreaterThan(top + 40 * 48);
    await page.mouse.up();
    const moved = page.locator('.list-view .task-row').filter({ hasText: 'Clean the gutters' });
    await expect.poll(async () => Number(await moved.getAttribute('aria-posinset'))).toBeGreaterThan(rendered);
    await expect(page.locator('.list-view .task-row[data-dragging], .list-view .task-row[data-drop]')).toHaveCount(0);
    expect(problems).toEqual([]);
  });
});


test('the quick log fills only Log and Log anyway, and keeps its question buttons apart under the question (TSK-21)', async ({ page }) => {
  const problems = watch(page);
  const listId = await openList(page);
  await page.evaluate(async (id) => {
    const { openStore } = await import('/js/store/db.js');
    const store = await openStore({ broadcast: true });
    const task = await store.createTask({ description: 'Sport', 'due-time': new Date(Date.now() + 20 * 3_600_000).toISOString() }, { lists: [id] });
    await store.updateRules(task.id, { 'goal-direction': 'at-least', 'goal-measure': 'time', 'goal-target': 3600 });
    store.close();
  }, listId);
  const row = page.locator('.list-view .task-row', { hasText: 'Sport' });
  const quick = row.locator('.quick-log');
  const fill = (locator) => locator.evaluate((node) => getComputedStyle(node).backgroundColor);
  for (const viewport of [{ width: 390, height: 740 }, { width: 1280, height: 800 }]) {
    await page.setViewportSize(viewport);
    await row.getByRole('button', { name: /^Log time for Sport/ }).click();
    const geometry = await quick.evaluate((form) => {
      const box = (selector) => form.querySelector(selector).getBoundingClientRect();
      return { valueRow: box('.entry-form__value-row'), heading: box('.entry-form__value-row > .entry-form__label'), hours: box('[name="hours"]'),
        comment: box('[name="label"]'), commentLabel: box('.entry-form__comment > .entry-form__label'), minutes: box('[name="minutes"] + .duration-field__unit') };
    });
    if (viewport.width === 390) {
      expect(geometry.comment.top).toBeGreaterThanOrEqual(geometry.valueRow.bottom);
      expect(geometry.minutes.right).toBeGreaterThan(geometry.valueRow.left + geometry.valueRow.width / 2);
    }
    else {
      expect(Math.abs(geometry.commentLabel.top - geometry.heading.top)).toBeLessThanOrEqual(2);
      expect(Math.abs(geometry.comment.top - geometry.hours.top)).toBeLessThanOrEqual(2);
      expect(geometry.hours.left - geometry.heading.left).toBeLessThan(40);
    }
    await expect(quick.getByRole('button', { name: 'Check & Log' })).toHaveCount(0);
    const alignment = await quick.evaluate((form) => {
      const close = form.querySelector('[aria-label="Close quick entry"] svg').getBoundingClientRect();
      const log = form.querySelector('[data-action="log"]').getBoundingClientRect();
      return Math.abs(close.right - log.right);
    });
    expect(alignment).toBeLessThanOrEqual(2);
    await quick.getByLabel('Hours').fill('13');
    await quick.getByRole('button', { name: 'Log', exact: true }).click();
    const change = quick.getByRole('button', { name: 'Change', exact: true });
    const anyway = quick.getByRole('button', { name: 'Log anyway' });
    await expect(anyway).toBeVisible();
    expect(await fill(change)).not.toBe(await fill(anyway));
    const [question, first, second] = await Promise.all([quick.locator('.quick-log__question'), change, anyway].map((part) => part.boundingBox()));
    expect(first.y, 'the buttons sit under the question').toBeGreaterThanOrEqual(question.y + question.height);
    expect(second.x - (first.x + first.width), 'a gap between the buttons').toBeGreaterThanOrEqual(8);
    await expect(anyway).toBeFocused();
    await expect(quick.getByRole('button', { name: 'Log', exact: true })).toBeHidden();
    await change.click();
    await expect(quick.getByLabel('Hours')).toBeFocused();
    await expect(quick.getByRole('button', { name: 'Log', exact: true })).toBeVisible();
    await quick.getByRole('button', { name: 'Close quick entry' }).click();
    await expect(quick).toHaveCount(0);
  }
  expect(problems).toEqual([]);
});

test('aligns quick-log amount and reading units with their controls', async ({ page }) => {
  const problems = watch(page);
  const listId = await openList(page);
  await page.evaluate(async (id) => {
    const { openStore } = await import('/js/store/db.js');
    const store = await openStore({ broadcast: true });
    for (const [description, measure] of [['Water', 'amount'], ['Weight', 'reading']]) {
      const task = await store.createTask({ description, 'due-time': new Date(Date.now() + 72000000).toISOString() }, { lists: [id] });
      await store.updateRules(task.id, { 'goal-direction': 'at-least', 'goal-measure': measure, 'goal-target': 10, 'goal-unit': 'kg' });
    }
    store.close();
  }, listId);
  for (const width of [390, 1280]) {
    await page.setViewportSize({ width, height: 900 });
    for (const name of ['Water', 'Weight']) {
      const row = page.locator('.task-row', { hasText: name });
      await row.getByRole('button', { name: /^Log / }).click();
      const boxes = await row.locator('.quick-log').evaluate((form) => {
        const box = (selector) => form.querySelector(selector).getBoundingClientRect();
        return { input: box('[name="amount"]'), unit: box('.quick-log__unit'), comment: box('[name="label"]') };
      });
      expect(boxes.unit.top).toBeGreaterThanOrEqual(boxes.input.top);
      expect(boxes.unit.bottom).toBeLessThanOrEqual(boxes.input.bottom);
      if (width === 1280) {
        expect(Math.abs(boxes.input.top - boxes.comment.top)).toBeLessThanOrEqual(2);
      }
      await page.keyboard.press('Escape');
    }
  }
  expect(problems).toEqual([]);
});

test('updates a list row while an entry removal is pending and restores it on Undo', async ({ page }) => {
  const problems = watch(page);
  const listId = await openList(page);
  await page.evaluate(async (id) => {
    const { openStore } = await import('/js/store/db.js');
    const store = await openStore({ broadcast: true });
    const task = await store.createTask({ description: 'Calories', 'due-time': new Date(Date.now() + 72000000).toISOString() }, { lists: [id] });
    await store.updateRules(task.id, { 'goal-direction': 'at-most', 'goal-measure': 'amount', 'goal-target': 1600, 'goal-unit': 'kcal' });
    await store.logEntry(task.id, { amount: 1080 });
    await store.logEntry(task.id, { amount: 640 });
    store.close();
  }, listId);
  const row = page.locator('.list-view .task-row', { hasText: 'Calories' });
  await expect(row).toContainText('1,720');
  await row.locator('.task-row__open').click();
  const panel = page.locator('[data-editor-slot] .editor-panel');
  await panel.getByRole('button', { name: 'Remove 640 kcal' }).click();
  await expect(row).toContainText('1,080');
  await expect(row).not.toContainText('120 over');
  await page.locator('.toast', { hasText: 'Removed 640 kcal.' }).getByRole('button', { name: 'Undo' }).click();
  await expect(row).toContainText('1,720');
  expect(problems).toEqual([]);
});

test('logs from a row past an at-most limit, shows the marks, and undoes the entry from the toast (TSK-4, TSK-21, TSK-22)', async ({ page }) => {
  const problems = watch(page);
  const listId = await openList(page);
  await page.evaluate(async (id) => {
    const { openStore } = await import('/js/store/db.js');
    const store = await openStore({ broadcast: true });
    const task = await store.createTask({ description: 'Calories', 'due-time': new Date(Date.now() + 20 * 3_600_000).toISOString() }, { lists: [id] });
    await store.updateRules(task.id, { 'goal-direction': 'at-most', 'goal-measure': 'amount', 'goal-target': 100, 'goal-unit': 'kcal' });
    store.close();
  }, listId);
  const row = page.locator('.list-view .task-row', { hasText: 'Calories' });
  await expect(row.locator('.task-row__progress')).toHaveText('0 / max 100 kcal');
  await row.getByRole('button', { name: /^Log amount for Calories/ }).click();
  const quick = row.locator('.quick-log');
  await expect(quick).toBeVisible();
  await quick.getByLabel('Amount').fill('130');
  await quick.getByRole('button', { name: 'Log', exact: true }).click();
  await expect(quick).toHaveCount(0);
  await expect(row.locator('.task-row__progress')).toHaveText('130 / max 100 kcal · 30 over');
  await expect(row.locator('.task-row__meter')).toHaveAttribute('data-color', 'orange');
  await expect(row.locator('.status-button')).toHaveAttribute('data-track', 'over-limit');
  const toast = page.locator('.toast', { hasText: 'Logged 130 kcal on Calories.' });
  await toast.getByRole('button', { name: 'Undo' }).click();
  await expect(row.locator('.task-row__progress')).toHaveText('0 / max 100 kcal');
  await expect(row.locator('.status-button')).toHaveAttribute('data-track', 'on-track');
  expect(problems).toEqual([]);
});

for (const viewport of [{ width: 390, height: 844 }, { width: 1280, height: 900 }]) {
  test(`the quick log comment counter sits under the comment and ends where its text ends at ${viewport.width}px (T0453)`, async ({ page }) => {
    const problems = watch(page);
    const listId = await openList(page);
    await page.setViewportSize(viewport);
    await page.evaluate(async (id) => {
      const { openStore } = await import('/js/store/db.js');
      const store = await openStore({ broadcast: true });
      const task = await store.createTask({ description: 'Sport', 'due-time': new Date(Date.now() + 20 * 3_600_000).toISOString() }, { lists: [id] });
      await store.updateRules(task.id, { 'goal-direction': 'at-least', 'goal-measure': 'time', 'goal-target': 3600 });
      store.close();
    }, listId);
    const row = page.locator('.list-view .task-row', { hasText: 'Sport' });
    await row.getByRole('button', { name: /^Log time for Sport/ }).click();
    const quick = row.locator('.quick-log');
    const comment = quick.getByRole('textbox', { name: 'Comment' });
    const counter = quick.locator('.entry-form__counter');
    // The counter shows from 80 % of the 500 character limit.
    await comment.fill('Ran along the river and back over the old bridge. '.repeat(9));
    await expect(counter).toHaveText('450 / 500');
    await expectStackedBelow(comment, counter);
    await expectTextEndAligned(counter, comment, { label: 'comment counter end' });
    expect(problems).toEqual([]);
  });
}
