import { expect, test } from '@playwright/test';
import { installFocusIndicator } from './focus-indicator.js';
import { expectLeftAligned, expectRightAligned, expectStackedBelow, expectTopAligned } from './geometry.js';

// The Lists overview and the list editor: counts, Search or add a list, editing, and deleting a list.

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
 * Open the app and store a Home list with three tasks, two of them open, and a Work list without tasks.
 * @param {import('@playwright/test').Page} page the page
 * @returns {Promise<string>} the Home list identifier
 */
async function seed(page) {
  await page.setViewportSize(WIDE);
  await page.goto('/#/tasks');
  await expect(page.locator('html[data-shell="ready"]')).toHaveCount(1);
  return page.evaluate(async () => {
    const { openStore } = await import('/js/store/db.js');
    const store = await openStore({ broadcast: true });
    const home = await store.createList({ name: 'Home', description: 'Chores and repairs around the house' });
    await store.createList({ name: 'Work' });
    await store.createTask({ description: 'Buy paint' }, { lists: [home.id] });
    await store.createTask({ description: 'Fix the door', status: 'in-progress' }, { lists: [home.id] });
    await store.createTask({ description: 'Water the plants', status: 'completed' }, { lists: [home.id] });
    store.close();
    return home.id;
  });
}

/**
 * Run a store change in the page, through a second store that tells the app's store of it.
 * @param {import('@playwright/test').Page} page the page
 * @param {string} change the change: `complete` or `add`
 * @param {string} listId the list of the change
 * @returns {Promise<void>}
 */
function storeChange(page, change, listId) {
  return page.evaluate(async ([kind, id]) => {
    const { openStore } = await import('/js/store/db.js');
    const store = await openStore({ broadcast: true });
    if (kind === 'add') {
      await store.createTask({ description: 'Clean the gutters' }, { lists: [id] });
    }
    else {
      const task = (await store.listTasks()).find((candidate) => candidate.description === 'Buy paint');
      await store.updateTask(task.id, { status: 'completed' });
    }
    store.close();
  }, [change, listId]);
}

test('the overview shows each list with its description and counts, which follow task changes (LST-5)', async ({ page }) => {
  const problems = watch(page);
  const homeId = await seed(page);
  await page.goto('/#/lists');
  const items = page.locator('.lists-view .list-item');
  const rows = page.locator('.lists-view .list-row');
  await expect(rows.locator('.list-row__name')).toHaveText(['Home', 'Work']);
  await expect(items.first().locator('.list-row__description')).toHaveText('Chores and repairs around the house');
  await expect(rows.locator('.list-row__counts')).toHaveText(['2 open · 3 total', '0 open · 0 total']);
  await storeChange(page, 'complete', homeId);
  await expect(rows.first().locator('.list-row__counts')).toHaveText('1 open · 3 total');
  await storeChange(page, 'add', homeId);
  await expect(rows.first().locator('.list-row__counts')).toHaveText('2 open · 4 total');
  await rows.first().click();
  await expect(page).toHaveURL(new RegExp(`#/lists/${homeId}$`));
  await expect(page.locator('#app-title')).toHaveText('Home');
  expect(problems).toEqual([]);
});

for (const viewport of [{ width: 390, height: 844 }, { width: 1280, height: 800 }]) {
  test(`Add in the Search or add a list bar creates the list and focuses Name in its editor at ${viewport.width}px (LST-11)`, async ({ page }) => {
    const problems = watch(page);
    await seed(page);
    await page.setViewportSize(viewport);
    await page.goto('/#/lists');
    await expect(page.locator('.app__overlays .fab')).toHaveCount(0);
    const bar = page.locator('.app__action-bar .lists-find .add-bar');
    const add = bar.getByRole('button', { name: 'Add', exact: true });
    await expect(add).toBeDisabled();
    await bar.getByRole('textbox', { name: 'Search or add a list' }).fill('Garden');
    await expect(page.locator('.empty-state__text')).toHaveText('No list matches. Add creates it.');
    await add.click();
    await expect(page).toHaveURL(/#\/lists\/[^/]+\/edit$/);
    const name = page.locator('[data-editor-slot] .editor-panel').getByRole('textbox', { name: 'Name', exact: true });
    await expect(name).toHaveValue('Garden');
    await expect(name).toBeFocused();
    // Closing the editor opens the new list; back on Lists, the field and the filter are clear.
    await page.keyboard.press('Escape');
    await expect(page).toHaveURL(/#\/lists\/[^/]+$/);
    await page.locator('.app__nav, .app__sidebar, .app__bottom-nav').getByRole('link', { name: 'Lists', exact: true }).first().click();
    await expect(page).toHaveURL(/#\/lists$/);
    await expect(bar.getByRole('textbox', { name: 'Search or add a list' })).toHaveValue('');
    await expect(page.locator('.lists-view .list-row__name')).toHaveText(['Garden', 'Home', 'Work']);
    expect(problems).toEqual([]);
  });
}

test('New list creates only through Create and discards drafts on close (LST-1, LST-3)', async ({ page }) => {
  const problems = watch(page);
  await seed(page);
  await page.goto('/#/lists');
  const rows = page.locator('.lists-view .list-row__name');
  await expect(rows).toHaveText(['Home', 'Work']);
  await page.goto('/#/lists/new');
  await expect(page).toHaveURL(/#\/lists\/new$/);
  const panel = page.locator('[data-editor-slot] .editor-panel');
  await expect(panel.locator('.editor-panel__title')).toHaveText('New list');
  const name = panel.getByRole('textbox', { name: 'Name' });
  await expect(name).toBeFocused();
  const create = panel.getByRole('button', { name: 'Create', exact: true });
  await expect(create).toBeDisabled();
  await name.fill('Discarded with Escape');
  await name.press('Tab');
  await expect(create).toBeEnabled();
  await expect(rows).toHaveText(['Home', 'Work']);
  // A changed draft asks before Escape discards it (Rule 2).
  const discard = page.getByRole('dialog', { name: 'Discard changes?' });
  await page.keyboard.press('Escape');
  await expect(discard).toBeVisible();
  await discard.getByRole('button', { name: 'Keep editing' }).click();
  await expect(name).toHaveValue('Discarded with Escape');
  await page.keyboard.press('Escape');
  await discard.getByRole('button', { name: 'Discard' }).click();
  await expect(panel).toHaveCount(0);
  await expect(page).toHaveURL(/#\/lists$/);
  await expect(rows).toHaveText(['Home', 'Work']);

  await page.goto('/#/lists/new');
  await name.fill('Discarded with close');
  await panel.getByRole('textbox', { name: 'Description' }).fill('Never saved');
  await panel.getByRole('button', { name: 'Close the list editor' }).click();
  await discard.getByRole('button', { name: 'Discard' }).click();
  await expect(panel).toHaveCount(0);
  await expect(rows).toHaveText(['Home', 'Work']);

  // An untouched draft closes without asking.
  await page.goto('/#/lists/new');
  await expect(name).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(panel).toHaveCount(0);
  await expect(discard).toHaveCount(0);

  await page.goto('/#/lists/new');
  await expect(name).toBeFocused();
  await name.fill('home');
  await name.press('Tab');
  const error = panel.locator('[data-section="fields"] .field__error').first();
  await expect(error).toHaveText('A list named "Home" already exists.');
  await expect(create).toBeDisabled();
  await expect(rows).toHaveText(['Home', 'Work']);
  await name.fill('Garden');
  await name.press('Tab');
  await expect(create).toBeEnabled();
  await expect(rows).toHaveText(['Home', 'Work']);
  await expect(error).toBeHidden();
  await panel.getByRole('textbox', { name: 'Description' }).fill('Flowers and vegetables');
  await create.click();
  await expect(rows).toHaveText(['Garden', 'Home', 'Work']);
  await expect(create).toBeHidden();
  await page.keyboard.press('Escape');
  await expect(page).toHaveURL(/#\/lists$/);
  await expect(page.locator('.list-item', { hasText: 'Garden' }).locator('.list-row__description')).toHaveText('Flowers and vegetables');
  await expect(page.locator('.app__sidebar .nav-item--list .nav-item__label')).toHaveText(['Garden', 'Home', 'Work']);
  expect(problems).toEqual([]);
});

for (const width of [390, 1280]) {
  test(`New list shows Cancel before Create, and Cancel closes without a list or a question at ${width}px (Rule 3)`, async ({ page }) => {
    const problems = watch(page);
    await seed(page);
    await page.setViewportSize({ width, height: 844 });
    await page.goto('/#/lists');
    const rows = page.locator('.lists-view .list-row__name');
    await expect(rows).toHaveText(['Home', 'Work']);
    await page.goto('/#/lists/new');
    const panel = page.locator('[data-editor-slot] .editor-panel');
    const actions = panel.locator('.list-editor__actions');
    await expect(actions.getByRole('button')).toHaveText(['Cancel', 'Create']);
    const cancel = actions.getByRole('button', { name: 'Cancel', exact: true });
    const create = actions.getByRole('button', { name: 'Create', exact: true });
    await expect(cancel).toHaveClass('button button--secondary');
    const name = panel.getByRole('textbox', { name: 'Name', exact: true });
    await name.fill('Garden');
    await name.press('Tab');
    await expect(create).toBeEnabled();
    await expectTopAligned(cancel, create);
    await expectRightAligned(create, name);
    await expectStackedBelow(panel.getByRole('textbox', { name: 'Description' }), create);
    expect((await cancel.boundingBox()).x + (await cancel.boundingBox()).width).toBeLessThan((await create.boundingBox()).x);
    await cancel.click();
    await expect(page.getByRole('dialog', { name: 'Discard changes?' })).toHaveCount(0);
    await expect(panel).toHaveCount(0);
    await expect(page).toHaveURL(/#\/lists$/);
    // Opened by its URL, the draft has no opener, so focus goes where Close sends it: the main region.
    await expect(page.locator('#main')).toBeFocused();
    await expect(rows).toHaveText(['Home', 'Work']);
    await page.goto('/#/lists/new');
    await panel.getByRole('button', { name: 'Close the list editor' }).click();
    await expect(panel).toHaveCount(0);
    await expect(page.locator('#main')).toBeFocused();
    expect(problems).toEqual([]);
  });
}

test('dragging a list handle reorders the Lists screen, and the sidebar and a reload keep the order', async ({ page }) => {
  const problems = watch(page);
  await seed(page);
  await page.goto('/#/lists');
  const names = page.locator('.lists-view .list-row__name');
  const sidebar = page.locator('.app__sidebar .nav-item--list .nav-item__label');
  await expect(names).toHaveText(['Home', 'Work']);
  const handle = await page.locator('.lists-view .list-item__handle').first().boundingBox();
  const last = await page.locator('.lists-view .list-item').last().boundingBox();
  await page.mouse.move(handle.x + handle.width / 2, handle.y + handle.height / 2);
  await page.mouse.down();
  await page.mouse.move(handle.x + handle.width / 2, last.y + last.height - 4, { steps: 8 });
  await page.mouse.up();
  await expect(names).toHaveText(['Work', 'Home']);
  await expect(sidebar).toHaveText(['Work', 'Home']);
  await page.reload();
  await expect(names).toHaveText(['Work', 'Home']);
  await expect(sidebar).toHaveText(['Work', 'Home']);
  expect(problems).toEqual([]);
});

test('the More button of a list row opens the menu of the list view, and Edit list opens the list editor (LST-9, VO-4)', async ({ page }) => {
  const problems = watch(page);
  const homeId = await seed(page);
  await page.goto('/#/lists');
  await page.getByRole('button', { name: 'List actions: Home' }).click();
  await expect(page.getByRole('menuitem')).toHaveText(['Edit list', 'Edit view options', 'Share list', 'Move to bottom', 'Delete list']);
  await page.getByRole('menuitem', { name: 'Edit list' }).click();
  await expect(page).toHaveURL(new RegExp(`#/lists/${homeId}/edit$`));
  await expect(page.locator('[data-editor-slot] .editor-panel').getByRole('textbox', { name: 'Name' })).toHaveValue('Home');
  await page.goto('/#/lists');
  await page.getByRole('button', { name: 'List actions: Home' }).click();
  await page.getByRole('menuitem', { name: 'Edit view options' }).click();
  await expect(page).toHaveURL(new RegExp(`#/lists/${homeId}/view-options$`));
  await expect(page.locator('[data-editor-slot] .view-options')).toBeVisible();
  expect(problems).toEqual([]);
});

test('Alt+Up and Alt+Down reorder lists by keyboard, announce the move, and keep new lists last', async ({ page }) => {
  const problems = watch(page);
  await seed(page);
  await page.goto('/#/lists');
  const names = page.locator('.lists-view .list-row__name');
  const sidebar = page.locator('.app__sidebar .nav-item--list .nav-item__label');
  await expect(names).toHaveText(['Home', 'Work']);
  await expect(page.getByRole('button', { name: /^Move (up|down)/ })).toHaveCount(0);
  await page.locator('.lists-view .list-row', { hasText: 'Home' }).focus();
  await page.keyboard.press('Alt+ArrowDown');
  await expect(names).toHaveText(['Work', 'Home']);
  await expect(page.locator('.lists-view .list-row', { hasText: 'Home' })).toBeFocused();
  await expect(page.locator('[aria-live="polite"]').filter({ hasText: 'Home moved to position 2 of 2.' })).toHaveCount(1);
  await expect(sidebar).toHaveText(['Work', 'Home']);
  await page.keyboard.press('Alt+ArrowUp');
  await expect(names).toHaveText(['Home', 'Work']);
  await page.locator('.app__sidebar [data-nav^="list:"]').nth(1).focus();
  await page.keyboard.press('Alt+ArrowUp');
  await expect(sidebar).toHaveText(['Work', 'Home']);
  await expect(page.locator('.app__sidebar [data-nav^="list:"]').first()).toBeFocused();
  await expect(names).toHaveText(['Work', 'Home']);
  await page.evaluate(async () => {
    const { openStore } = await import('/js/store/db.js');
    const store = await openStore({ broadcast: true });
    await store.createList({ name: 'Archive' });
    store.close();
  });
  await expect(names).toHaveText(['Work', 'Home', 'Archive']);
  await expect(sidebar).toHaveText(['Work', 'Home', 'Archive']);
  expect(problems).toEqual([]);
});

test('with 124 lists, Move to bottom and Alt+Home move a list to an end, scroll it into view, and the sidebar keeps the order (LST-13)', async ({ page }) => {
  const problems = watch(page);
  const total = 124;
  const nameAt = (index) => `List ${String(index).padStart(3, '0')}`;
  await page.setViewportSize(WIDE);
  await page.goto('/#/tasks');
  await expect(page.locator('html[data-shell="ready"]')).toHaveCount(1);
  await page.evaluate(async (count) => {
    const { openStore } = await import('/js/store/db.js');
    const store = await openStore({ broadcast: true });
    for (let index = 1; index <= count; index += 1) {
      await store.createList({ name: `List ${String(index).padStart(3, '0')}` });
    }
    store.close();
  }, total);
  await page.goto('/#/lists');
  const names = page.locator('.lists-view .list-row__name');
  const sidebar = page.locator('.app__sidebar .nav-item--list .nav-item__label');
  const live = page.locator('[aria-live="polite"]');
  await expect(names).toHaveCount(total);
  await expect(names.first()).toHaveText(nameAt(1));
  const more = page.getByRole('button', { name: `List actions: ${nameAt(1)}` });
  await more.click();
  await expect(page.getByRole('menuitem', { name: 'Move to top' })).toHaveCount(0);
  await page.getByRole('menuitem', { name: 'Move to bottom' }).click();
  await expect(names.last()).toHaveText(nameAt(1));
  await expect(names.first()).toHaveText(nameAt(2));
  await expect(live.filter({ hasText: `${nameAt(1)} moved to position ${total} of ${total}.` })).toHaveCount(1);
  await expect(more).toBeFocused();
  await expect(more).toBeInViewport();
  await expect(sidebar.last()).toHaveText(nameAt(1));
  await page.reload();
  await expect(names.last()).toHaveText(nameAt(1));
  await expect(sidebar.last()).toHaveText(nameAt(1));
  await expect(sidebar.first()).toHaveText(nameAt(2));
  // Alt+Home brings the last row back to the top, from the keyboard alone.
  const row = page.locator('.lists-view .list-row', { hasText: nameAt(1) });
  await row.focus();
  await page.keyboard.press('Alt+Home');
  await expect(names.first()).toHaveText(nameAt(1));
  await expect(row).toBeFocused();
  await expect(row).toBeInViewport();
  await expect(live.filter({ hasText: `${nameAt(1)} moved to position 1 of ${total}.` })).toHaveCount(1);
  await expect(sidebar.first()).toHaveText(nameAt(1));
  // The sidebar takes Alt+End on a focused link too, and keeps focus on it.
  const link = page.locator('.app__sidebar [data-nav^="list:"]', { hasText: nameAt(1) });
  await link.focus();
  await page.keyboard.press('Alt+End');
  await expect(sidebar.last()).toHaveText(nameAt(1));
  await expect(link).toBeFocused();
  await expect(link).toBeInViewport();
  await expect(names.last()).toHaveText(nameAt(1));
  expect(problems).toEqual([]);
});

test('connected with two shared lists, Shared only shows just those lists and survives a reload (LST-16)', async ({ page }) => {
  const server = `http://127.0.0.1:${process.env.E2E_PORT ?? 8754}`;
  const time = '2026-11-04T09:00:00Z';
  const jane = { id: 3, email: 'jane@example.com', name: 'Jane Doe' };
  const sam = { id: 9, email: 'sam@example.com', name: 'Sam Roe' };
  const list = (id, name, fields) => ({
    id, name, description: '', 'creation-time': time, 'last-update-time': time, 'deletion-time': null, revision: 10, ...fields,
  });
  const feed = {
    lists: [
      list('0192f1a2-0000-7000-8000-0000000000a1', 'Family', { owner: jane, role: 'owner', sharing: [{ id: 1, 'shared-with-email': 'p@example.com', 'shared-role': 'viewer' }] }),
      list('0192f1a2-0000-7000-8000-0000000000a2', 'Garden', { owner: sam, role: 'editor', sharing: [] }),
      ...Array.from({ length: 10 }, (_, index) => list(`0192f1a2-0000-7000-8000-0000000001${String(index).padStart(2, '0')}`, `Solo ${index + 1}`, { owner: jane, role: 'owner', sharing: [] })),
    ],
    tasks: [],
    memberships: [],
  };
  await page.addInitScript((session) => {
    localStorage.setItem('todos.session', JSON.stringify(session));
    localStorage.setItem('todos.server-url', JSON.stringify(session.server));
  }, { token: 'session-1', expiry: '2099-01-01T00:00:00Z', name: 'Jane Doe', email: 'jane@example.com', server });
  await page.route(`${server}/api/**`, (route) => {
    const { pathname } = new URL(route.request().url());
    const json = (body) => route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(body) });
    if (pathname === '/api/users/me') {
      return json(jane);
    }
    if (pathname === '/api/changes') {
      return json({ cursor: 'c1', 'has-more': false, notes: [], tombstones: [], protocol: 1, ...feed });
    }
    return json(pathname === '/api/notifications' ? [] : {});
  });
  await page.setViewportSize(WIDE);
  await page.goto('/#/lists');
  await expect(page.locator('html[data-shell="ready"]')).toHaveCount(1);
  const names = page.locator('[data-view="lists"] .list-row__name');
  await expect(names).toHaveCount(12);
  await page.getByRole('button', { name: /^Sort:/ }).click();
  await page.getByRole('menuitemcheckbox', { name: 'Shared only' }).click();
  await expect(names).toHaveText(['Family', 'Garden']);
  await expect(page.locator('.lists-find .info-line__text')).toHaveText('2 of 12 lists · Shared only');
  await page.reload();
  await expect(names).toHaveText(['Family', 'Garden']);
  await page.locator('.lists-find .info-line__reset').click();
  await expect(names).toHaveCount(12);
});

test('Enter in the new list name creates the draft', async ({ page }) => {
  const problems = watch(page);
  await page.goto('/#/lists/new');
  const name = page.getByRole('textbox', { name: 'Name', exact: true });
  await name.fill('Created by Enter');
  await name.press('Enter');
  await expect(page.locator('.lists-view .list-row__name')).toHaveText(['Created by Enter']);
  await page.keyboard.press('Escape');
  await expect(page.locator('[data-editor-slot]')).toBeHidden();
  expect(problems).toEqual([]);
});

test('Edit list renames the list, and deleting it keeps its tasks visible in All tasks (LST-4, LST-6, LST-7)', async ({ page }) => {
  const problems = watch(page);
  const homeId = await seed(page);
  await page.goto(`/#/lists/${homeId}`);
  await page.getByRole('button', { name: /^[^:]+ actions$/ }).click();
  await page.getByRole('menuitem', { name: 'Edit list' }).click();
  await expect(page).toHaveURL(new RegExp(`#/lists/${homeId}/edit$`));
  const panel = page.locator('[data-editor-slot] .editor-panel');
  const name = panel.getByRole('textbox', { name: 'Name' });
  await expect(name).toHaveValue('Home');
  await expect(panel.getByRole('link', { name: 'Connect to share this list' })).toHaveAttribute('href', '#/connect');
  await expect(panel.locator('[data-section="details"]')).toContainText('Created');
  await name.fill('House');
  await name.press('Tab');
  await expect(page.locator('#app-title')).toHaveText('House');
  await panel.getByRole('button', { name: 'Delete list' }).click();
  const dialog = page.getByRole('dialog');
  await expect(dialog).toContainText('Its tasks stay in your other lists.');
  await dialog.getByRole('button', { name: 'Delete list' }).click();
  await expect(page).toHaveURL(/#\/tasks$/);
  await expect(page.locator('.toast')).toHaveText([/List moved to the recycle bin\./]);
  await expect(page.locator('.task-row__description')).toHaveText(['Water the plants', 'Fix the door', 'Buy paint']);
  await expect(page.locator('.app__sidebar .nav-item--list .nav-item__label')).toHaveText(['Work']);
  expect(problems).toEqual([]);
});

for (const width of [390, 1280]) {
  test(`list description links work on Lists overview and List view without nesting anchors at ${width} px (LST-2, NOT-7)`, async ({ page, context }) => {
    const problems = watch(page);
    await page.setViewportSize({ width, height: 844 });
    await page.goto('/#/tasks');
    await expect(page.locator('html[data-shell="ready"]')).toHaveCount(1);
    const ids = await page.evaluate(async () => {
      const { openStore } = await import('/js/store/db.js');
      const store = await openStore({ broadcast: true });
      const home = await store.createList({
        name: 'Home',
        description: 'Docs at https://example.com/home-guide and www.example.com/checklist.',
      });
      const guide = await store.createList({
        name: 'Long URL',
        description: 'Guide: https://example.com/very-long-list-description-url-that-must-wrap-cleanly-on-phone/details',
      });
      store.close();
      return { homeId: home.id, guideId: guide.id };
    });

    await page.goto('/#/lists');
    await expect(page.locator('.lists-view .list-item')).toHaveCount(2);
    await expect(page.locator('a a')).toHaveCount(0);

    const homeItem = page.locator('.lists-view .list-item', { hasText: 'Home' });
    const rowLinks = homeItem.locator('.list-row__description a');
    await expect(rowLinks).toHaveCount(2);
    await expect(rowLinks.nth(0)).toHaveAttribute('href', 'https://example.com/home-guide');
    await expect(rowLinks.nth(0)).toHaveAttribute('target', '_blank');
    await expect(rowLinks.nth(0)).toHaveAttribute('rel', 'noopener noreferrer');
    await expect(rowLinks.nth(1)).toHaveAttribute('href', 'https://www.example.com/checklist');

    await expectStackedBelow(homeItem.locator('.list-row__name'), homeItem.locator('.list-row__description'), { label: 'list row description below name' });
    await expectLeftAligned(homeItem.locator('.list-row__name'), homeItem.locator('.list-row__description'), { label: 'list row description aligned with name' });
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0);

    // Clicking the visible part of the description link opens a new tab without opening the list or scrolling.
    await context.route('https://example.com/**', (route) => route.fulfill({ status: 200, contentType: 'text/html', body: '<title>Home</title>' }));
    const popupPromise = context.waitForEvent('page');
    await rowLinks.nth(0).click({ position: { x: 12, y: 8 } });
    const popup = await popupPromise;
    await popup.waitForLoadState('domcontentloaded');
    expect(popup.url()).toBe('https://example.com/home-guide');
    await popup.close();
    await expect(page).toHaveURL(/#\/lists$/);
    expect(await homeItem.locator('.list-row__description').evaluate((node) => node.scrollLeft)).toBe(0);

    // Clicking the list name still opens the list view.
    await homeItem.locator('.list-row__name').click();
    await expect(page).toHaveURL(new RegExp(`#/lists/${ids.homeId}$`));

    const viewLinks = page.locator('.list-view__description a');
    await expect(viewLinks).toHaveCount(2);
    await expect(viewLinks.nth(0)).toHaveAttribute('href', 'https://example.com/home-guide');
    await expect(viewLinks.nth(1)).toHaveAttribute('href', 'https://www.example.com/checklist');
    await installFocusIndicator(page);
    await viewLinks.nth(0).focus();
    await page.keyboard.press('Shift');
    expect(await viewLinks.nth(0).evaluate((node) => window.focusIndicator(node)), 'list view link focus ring').toBe(true);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0);

    // Long URL in list view description wraps without horizontal scroll.
    await page.goto(`/#/lists/${ids.guideId}`);
    await expect(page.locator('.list-view__description a')).toHaveCount(1);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0);
    expect(problems).toEqual([]);
  });

  test(`tabbing through four links in a truncated Lists overview description reveals each link and stays unscrolled at ${width} px`, async ({ page }) => {
    const problems = watch(page);
    await page.setViewportSize({ width, height: 844 });
    await page.goto('/#/tasks');
    await expect(page.locator('html[data-shell="ready"]')).toHaveCount(1);
    const longDescription = 'Reference docs at https://example.com/one and https://example.com/two plus https://example.com/three and checklists at https://example.com/four for the entire renovation project schedule';
    await page.evaluate(async (desc) => {
      const { openStore } = await import('/js/store/db.js');
      const store = await openStore({ broadcast: true });
      await store.createList({ name: 'Renovation', description: desc });
      store.close();
    }, longDescription);

    await page.goto('/#/lists');
    const item = page.locator('.lists-view .list-item', { hasText: 'Renovation' });
    const description = item.locator('.list-row__description');
    const links = description.locator('a');
    await expect(links).toHaveCount(4);

    const before = await description.evaluate((node) => ({
      truncated: node.scrollWidth > node.clientWidth,
      scrollLeft: node.scrollLeft,
      scrollTop: node.scrollTop,
    }));
    expect(before.truncated).toBe(true);
    expect(before.scrollLeft).toBe(0);
    expect(before.scrollTop).toBe(0);

    await installFocusIndicator(page);
    await item.locator('.list-row').focus();
    for (let index = 0; index < 4; index += 1) {
      await page.keyboard.press('Tab');
      const target = links.nth(index);
      await expect(target).toBeFocused();
      const visibility = await target.evaluate((anchor) => {
        const container = anchor.closest('.list-row__description');
        const box = anchor.getBoundingClientRect();
        const outer = container.getBoundingClientRect();
        return {
          inContainer: box.top >= outer.top - 1 && box.bottom <= outer.bottom + 1
            && box.left >= outer.left - 1 && box.right <= outer.right + 1,
          inViewport: box.top >= 0 && box.bottom <= window.innerHeight && box.left >= 0 && box.right <= window.innerWidth,
          focusRing: window.focusIndicator(anchor),
          scrollLeft: container.scrollLeft,
          scrollTop: container.scrollTop,
        };
      });
      expect(visibility.inContainer, `list row link ${index + 1} visible in description`).toBe(true);
      expect(visibility.inViewport, `list row link ${index + 1} visible in viewport`).toBe(true);
      expect(visibility.focusRing, `list row link ${index + 1} focus ring`).toBe(true);
      expect(visibility.scrollLeft, `list row link ${index + 1} scrollLeft`).toBe(0);
      expect(visibility.scrollTop, `list row link ${index + 1} scrollTop`).toBe(0);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0);
    }

    await page.keyboard.press('Tab');
    await expect(description.locator('a:focus')).toHaveCount(0);
    const after = await description.evaluate((node) => ({
      truncated: node.scrollWidth > node.clientWidth,
      scrollLeft: node.scrollLeft,
      scrollTop: node.scrollTop,
    }));
    expect(after.truncated).toBe(true);
    expect(after.scrollLeft).toBe(0);
    expect(after.scrollTop).toBe(0);
    expect(problems).toEqual([]);
  });
}
