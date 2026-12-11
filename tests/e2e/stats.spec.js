import { expect, test } from '@playwright/test';
import { assertLeftAligned, assertTopAligned, expectCenterAligned, expectCloserThan, expectHorizontallyCentered, expectLeftAligned, expectRightAligned, expectStackedBelow, expectTopAligned } from './geometry.js';

// The Stats view (`STAT-5` to `STAT-7`): the user menu item, the rows weakest first, the search, one task's stats, and the empty state.

const COMPACT = { width: 390, height: 844 };
const WIDE = { width: 1280, height: 800 };
// Thursday 12 November 2026; every period below is counted back from it, in UTC.
const NOW = new Date('2026-11-12T10:00:00Z');

/** The recurring tasks of the examples; each letter is a period, oldest first: c completed, f failed, o the open one. */
const TASKS = [
  { name: 'Calories', unit: 'day', outcomes: 'cfcccfcffcco', rules: { 'goal-direction': 'at-most', 'goal-measure': 'amount', 'goal-target': 1600, 'goal-unit': 'kcal' } },
  { name: 'Sport', unit: 'week', outcomes: 'cccccfccfcco', rules: { 'goal-measure': 'time', 'goal-target': 12_000 } },
  { name: 'Pay rent', unit: 'month', outcomes: 'ccccccccccco', rules: {} },
  { name: 'Floss', unit: 'day', outcomes: 'co', rules: {} },
  { name: 'Daily stretching', unit: 'day', outcomes: 'ccfccccccccc', ended: true, rules: { 'goal-measure': 'time', 'goal-target': 600 } },
];

/**
 * Collect console errors, page errors, failed requests, and HTTP errors of a page.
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
  page.on('requestfailed', (request) => problems.push(`request: ${request.url()}`));
  page.on('response', (response) => {
    if (response.status() >= 400) {
      problems.push(`HTTP ${response.status()}: ${response.url()}`);
    }
  });
  return problems;
}

/**
 * Wait until the shell has rendered.
 * @param {import('@playwright/test').Page} page the page
 */
async function ready(page) {
  await expect(page.locator('html[data-shell="ready"]')).toHaveCount(1);
}

/**
 * Store the example tasks with their closed periods, a one-off task, and a cancelled recurring task.
 * @param {import('@playwright/test').Page} page a page of the app, already started
 * @param {object[]} tasks the recurring tasks to store
 * @returns {Promise<Record<string, string>>} the task identifiers by description
 */
function seed(page, tasks) {
  return page.evaluate(async (specs) => {
    const { openStore } = await import('/js/store/db.js');
    const store = await openStore({ broadcast: true });
    const ids = {};
    const startOf = (unit, back) => {
      const now = new Date('2026-11-12T10:00:00Z');
      if (unit === 'day') {
        return Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() - back);
      }
      if (unit === 'week') {
        return Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() - 3 - 7 * back);
      }
      return Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - back, 1);
    };
    for (const spec of [...specs, { name: 'Buy paint', one: true }, { name: 'Dropped habit', unit: 'day', outcomes: 'ccco', cancelled: true, rules: {} }]) {
      const task = await store.createTask({ description: spec.name });
      ids[spec.name] = task.id;
      if (spec.one) {
        continue;
      }
      await store.updateRules(task.id, { 'recurrence-unit': spec.unit, 'recurrence-interval': 1, timezone: 'UTC', ...(spec.ended ? { 'recurrence-end-count': spec.outcomes.length } : {}), ...spec.rules });
    }
    store.close();
    const db = await new Promise((resolve, reject) => {
      const open = indexedDB.open('todos');
      open.onsuccess = () => resolve(open.result);
      open.onerror = () => reject(open.error);
    });
    const done = (transaction) => new Promise((resolve, reject) => {
      transaction.oncomplete = resolve;
      transaction.onerror = () => reject(transaction.error);
    });
    for (const spec of [...specs, { name: 'Dropped habit', unit: 'day', outcomes: 'ccco', cancelled: true }]) {
      const id = ids[spec.name];
      const transaction = db.transaction(['tasks', 'occurrences'], 'readwrite');
      const tasksStore = transaction.objectStore('tasks');
      const task = await new Promise((resolve) => {
        const get = tasksStore.get(id);
        get.onsuccess = () => resolve(get.result);
      });
      const count = spec.outcomes.length;
      // An ended series stops with its last closed period, which is the one before the current period.
      const offset = spec.ended ? 5 : 0;
      const periods = [...spec.outcomes].map((mark, index) => {
        const back = count - 1 - index + offset;
        const start = startOf(spec.unit, back);
        const end = startOf(spec.unit, back - 1);
        const open = mark === 'o';
        const target = task['current-occurrence']['goal-target'];
        return {
          'task-id': id,
          occurrence: index + 1,
          'start-time': new Date(start).toISOString(),
          'due-time': new Date(end).toISOString(),
          'close-time': open ? null : new Date(end).toISOString(),
          'goal-direction': task['current-occurrence']['goal-direction'],
          'goal-measure': task['current-occurrence']['goal-measure'],
          'goal-target': target,
          'goal-unit': task['current-occurrence']['goal-unit'],
          progress: mark === 'c' ? target : 0,
          'time-spent-seconds': 0,
          status: mark === 'c' ? 'completed' : (mark === 'f' ? 'failed' : 'ready'),
        };
      });
      for (const period of periods) {
        transaction.objectStore('occurrences').put(period, [id, period.occurrence]);
      }
      const current = { ...periods.at(-1) };
      delete current['task-id'];
      tasksStore.put({ ...task, 'current-occurrence': spec.cancelled ? { ...current, status: 'cancelled', 'close-time': null } : current });
      await done(transaction);
    }
    db.close();
    return ids;
  }, tasks);
}

/**
 * Read the box of the first line of an element's text, so two items on one baseline share a top edge.
 * @param {import('@playwright/test').Locator} locator the element, whose last text node is measured
 * @returns {Promise<{x: number, y: number, width: number, height: number}>} the box
 */
function firstLineBox(locator) {
  return locator.evaluate((element) => {
    const text = [...element.childNodes].filter((node) => node.nodeType === Node.TEXT_NODE).at(-1);
    const range = document.createRange();
    range.selectNodeContents(text);
    const { x, y, width, height } = range.getClientRects()[0];
    return { x, y, width, height };
  });
}

/**
 * Open the user menu and return it.
 * @param {import('@playwright/test').Page} page the page
 * @returns {Promise<import('@playwright/test').Locator>} the menu panel
 */
async function openMenu(page) {
  await page.getByRole('button', { name: 'Local User' }).click();
  const panel = page.locator('.account-menu__panel');
  await expect(panel).toBeVisible();
  return panel;
}

/**
 * Start the app at All tasks with the clock fixed, and seed the examples.
 * @param {import('@playwright/test').Page} page the page
 * @param {object[]} [tasks] the recurring tasks to seed
 * @returns {Promise<Record<string, string>>} the task identifiers by description
 */
async function start(page, tasks = TASKS) {
  await page.clock.install({ time: NOW });
  await page.goto('/');
  await ready(page);
  return seed(page, tasks);
}

test.use({ timezoneId: 'UTC' });

test('the user menu opens Stats, marks it as the current route, and Close Stats returns to All tasks', async ({ page }) => {
  const problems = watch(page);
  await page.setViewportSize(COMPACT);
  await page.goto('/');
  await ready(page);
  let panel = await openMenu(page);
  await expect(panel.getByRole('menuitem')).toHaveText(['Local only', 'Stats', 'Recycle bin', 'Settings', 'Help']);
  await panel.getByRole('menuitem', { name: 'Stats' }).click();
  await expect(page).toHaveURL(/#\/stats$/);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Stats');
  await expect(page.locator('.app__view[data-view="stats"]')).toBeVisible();
  panel = await openMenu(page);
  await expect(panel.getByRole('menuitem', { name: 'Stats' })).toHaveAttribute('aria-current', 'page');
  await expect(panel.locator('[aria-current]')).toHaveCount(1);
  await page.keyboard.press('Escape');
  await page.getByRole('button', { name: 'Close Stats' }).click();
  await expect(page).toHaveURL(/#\/tasks$/);
  // A reload clears the tooltip of the close button, which would take the first Escape.
  await page.goto('/#/stats');
  await page.reload();
  await ready(page);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Stats');
  await page.keyboard.press('Escape');
  await expect(page).toHaveURL(/#\/tasks$/);
  expect(problems).toEqual([]);
});

test('rows list the recurring tasks, the weakest first, then those without history, then ended series', async ({ page }) => {
  const problems = watch(page);
  await page.setViewportSize(WIDE);
  await start(page);
  await page.goto('/#/stats');
  await ready(page);
  const rows = page.locator('.stats-row');
  await expect(rows).toHaveCount(5);
  await expect(rows.locator('.stats-row__name')).toHaveText(['Calories', 'Sport', 'Pay rent', 'Floss', 'Daily stretching']);
  await expect(page.locator('.info-line__text')).toHaveText('5 recurring tasks, weakest first · the share completed over each one\'s last 12 periods');
  await expect(rows.locator('.stats-row__rate')).toHaveText(['64% completed', '82% completed', '100% completed', '–', '92% completed']);
  await expect(rows.nth(0).locator('.stats-row__meta')).toHaveText('Daily · at most 1,600 kcal');
  await expect(rows.nth(0).locator('.stats-row__streak')).toHaveText('2-day streak');
  await expect(rows.nth(1).locator('.stats-row__meta')).toHaveText('Weekly · at least 3 h 20 min');
  await expect(rows.nth(1).locator('.stats-row__streak')).toHaveText('2-week streak');
  await expect(rows.nth(2).locator('.stats-row__meta')).toHaveText('Monthly · check off');
  await expect(rows.nth(2).locator('.stats-row__streak')).toHaveText('11-month streak');
  await expect(rows.nth(3).locator('.stats-row__streak')).toHaveText('Not enough history yet.');
  await expect(rows.nth(4).locator('.stats-row__meta')).toHaveText(/^Daily · at least 10 min · Ended \d{1,2} \w{3}$/);
  await expect(rows.nth(0).locator('.stats-dot')).toHaveCount(12);
  await expect(rows.nth(0).locator('.stats-dot[data-status="completed"]')).toHaveCount(7);
  await expect(rows.nth(0).locator('.stats-dot[data-status="failed"]')).toHaveCount(4);
  await expect(rows.nth(0).locator('.stats-dot[data-status="in-progress"]')).toHaveCount(1);
  await expect(rows.nth(0).locator('.stats-dot').last()).toHaveAttribute('data-status', 'in-progress');
  await expect(rows.nth(0).locator('.stats-dots')).toHaveAttribute('aria-label', 'Last 12 days: 7 completed, 4 failed, 1 open');
  await expect(rows.nth(3).locator('.stats-dot')).toHaveCount(2);
  await expect(page.locator('.stats-row', { hasText: 'Buy paint' })).toHaveCount(0);
  await expect(page.locator('.stats-row', { hasText: 'Dropped habit' })).toHaveCount(0);
  expect(problems).toEqual([]);
});

test('the strip label counts its periods in the singular and the plural', async ({ page }) => {
  const problems = watch(page);
  await page.setViewportSize(WIDE);
  await start(page, [
    { name: 'Fresh', unit: 'day', outcomes: 'o', rules: {} },
    { name: 'Fortnight', unit: 'week', outcomes: 'o', rules: { 'recurrence-interval': 2 } },
    { name: 'Second', unit: 'day', outcomes: 'co', rules: {} },
  ]);
  await page.goto('/#/stats');
  await ready(page);
  const label = (name) => page.locator('.stats-row', { hasText: name }).locator('.stats-dots');
  await expect(label('Fresh')).toHaveAttribute('aria-label', 'Last 1 day: 0 completed, 1 open');
  await expect(label('Fortnight')).toHaveAttribute('aria-label', 'Last 1 period: 0 completed, 1 open');
  await expect(label('Second')).toHaveAttribute('aria-label', 'Last 2 days: 1 completed, 1 open');
  expect(problems).toEqual([]);
});

test('a task that is not recurring leaves Stats empty, and the empty state names what makes a task appear', async ({ page }) => {
  const problems = watch(page);
  await page.setViewportSize(COMPACT);
  await start(page, []);
  await page.goto('/#/stats');
  await ready(page);
  await expect(page.locator('.stats-row')).toHaveCount(0);
  await expect(page.locator('.empty-state__title')).toHaveText('No recurring tasks.');
  await expect(page.locator('.empty-state__text')).toHaveText('Stats appear here once a task repeats. Set its Recurrence in the task\'s Configuration.');
  await page.getByRole('link', { name: 'Open All tasks' }).click();
  await expect(page).toHaveURL(/#\/tasks$/);
  expect(problems).toEqual([]);
});

for (const [label, viewport] of [['390', COMPACT], ['1280', WIDE]]) {
  for (const theme of ['light', 'dark']) {
    test(`rows keep their geometry at ${label} px in the ${theme} theme`, async ({ page }) => {
      const problems = watch(page);
      await page.setViewportSize(viewport);
      await page.addInitScript((value) => localStorage.setItem('todos.theme', value), theme);
      await start(page);
      await page.goto('/#/stats');
      await ready(page);
      await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
      const row = page.locator('.stats-row').first();
      const [name, rate, meta, streak, dots] = ['.stats-row__name', '.stats-row__rate', '.stats-row__meta', '.stats-row__streak', '.stats-dots']
        .map((selector) => row.locator(selector));
      expect((await row.locator('.stats-row__open').boundingBox()).height).toBeGreaterThanOrEqual(44);
      if (viewport.width < 640) {
        // Two lines and a strip: the name and the rate share a top edge, the meta and the streak the next line.
        await expectTopAligned(name, rate);
        await expectTopAligned(meta, streak);
        await expectStackedBelow(name, meta);
        await expectStackedBelow(meta, dots);
      }
      else {
        // One line: name and meta, the dots, the rate, and the streak center on one line.
        await expectCenterAligned(name, dots, { tolerance: 14 });
        await expectCenterAligned(dots, rate, { tolerance: 2 });
        await expectCenterAligned(rate, streak, { tolerance: 2 });
      }
      // Icon edges: the repeat icon, and on two lines the first dot, start where the name starts.
      await expectLeftAligned(row.locator('.stats-row__meta .icon'), name);
      const next = page.locator('.stats-row').nth(1).locator('.stats-row__name');
      // Item proximity: a row's lines sit closer together than the next row.
      await expectCloserThan(name, meta, next);
      if (viewport.width < 640) {
        await expectLeftAligned(dots.locator('.stats-dot').first(), name);
        await expectCloserThan(meta, dots, next);
      }
      // The repeat word and the goal text share one baseline, also in the row whose goal wraps.
      for (const index of [0, 1]) {
        const meta = page.locator('.stats-row').nth(index).locator('.stats-row__meta');
        assertTopAligned(await firstLineBox(meta.locator('.task-row__repeat')), await firstLineBox(meta.locator('.stats-row__goal')), { tolerance: 0.5, label: 'meta baselines' });
      }
      const [first, last] = await Promise.all([page.locator('.stats-row').first().boundingBox(), page.locator('.stats-row').last().boundingBox()]);
      expect(last.y).toBeGreaterThan(first.y);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(viewport.width);
      expect(await page.locator('.app__main').evaluate((element) => element.scrollWidth - element.clientWidth)).toBe(0);
      expect(problems).toEqual([]);
    });
  }
}

/**
 * Open the Stats view of the seeded app.
 * @param {import('@playwright/test').Page} page the page
 * @param {string} [hash] the route
 */
async function openStats(page, hash = '/#/stats') {
  await page.goto(hash);
  await ready(page);
}

const search = (page) => page.getByRole('searchbox', { name: 'Search recurring tasks' });
const names = (page) => page.locator('.stats-row__name');
const detail = (page) => page.locator('.stats-view--task');

test('the search field filters the rows by description, ignoring case, and keeps its text and focus', async ({ page }) => {
  const problems = watch(page);
  await page.setViewportSize(COMPACT);
  await start(page);
  await openStats(page);
  await page.keyboard.press('/');
  await expect(search(page)).toBeFocused();
  await search(page).pressSequentially('  pAy ');
  await expect(names(page)).toHaveText(['Pay rent']);
  await search(page).fill('zzz');
  await expect(page.locator('.stats-row')).toHaveCount(0);
  await expect(page.getByText('No matching tasks.')).toBeVisible();
  await expect(search(page)).toBeFocused();
  // A change from another tab redraws the rows and leaves the field alone.
  await page.evaluate(async () => {
    const { openStore } = await import('/js/store/db.js');
    const store = await openStore({ broadcast: true });
    const task = await store.createTask({ description: 'Zzz nap' });
    await store.updateRules(task.id, { 'recurrence-unit': 'day', 'recurrence-interval': 1, timezone: 'UTC' });
    store.close();
  });
  await expect(names(page)).toHaveText(['Zzz nap']);
  await expect(page.getByText('No matching tasks.')).toBeHidden();
  await expect(search(page)).toBeFocused();
  await expect(search(page)).toHaveValue('zzz');
  await search(page).fill('sp');
  await expect(names(page)).toHaveText(['Sport']);
  // The text survives opening a task and closing it again.
  await page.getByRole('link', { name: /Sport/ }).click();
  await expect(detail(page)).toBeVisible();
  await page.getByRole('button', { name: 'Back to Stats' }).click();
  await expect(search(page)).toHaveValue('sp');
  await expect(names(page)).toHaveText(['Sport']);
  await search(page).fill('');
  await expect(names(page)).toHaveCount(6);
  expect(problems).toEqual([]);
});

const info = (page) => page.locator('.info-line__text');
const order = (words) => `5 recurring tasks, ${words} · the share completed over each one's last 12 periods`;
const headers = (page) => page.getByRole('group', { name: 'Sort by' });
const actionsButton = (page) => page.getByRole('button', { name: 'Stats actions' });
const actionsMenu = (page) => page.getByRole('menu', { name: 'Stats actions' });

test('the column headers sort the rows at 1280 px, together with the search, and the order lasts for the session', async ({ page }) => {
  const problems = watch(page);
  await page.setViewportSize(WIDE);
  await start(page);
  await openStats(page);
  const header = (name) => headers(page).getByRole('button', { name, exact: true });
  await expect(headers(page).getByRole('button')).toHaveText(['Task', 'Last 12', 'Completion rate', 'Streak']);
  // Wide lists sort by their headers alone: the top bar holds no Stats actions button.
  await expect(actionsButton(page)).toHaveCount(0);
  await expect(header('Completion rate, sorted ascending')).toBeVisible();
  // The active header shows an arrow, which points up for ascending.
  await expect(header('Completion rate, sorted ascending').locator('svg use')).toHaveAttribute('href', /#arrow-down$/);
  await expect(header('Completion rate, sorted ascending')).toHaveAttribute('data-direction', 'asc');
  await expect(header('Task').locator('svg')).toHaveCount(0);
  await expect(names(page)).toHaveText(['Calories', 'Sport', 'Pay rent', 'Floss', 'Daily stretching']);
  await expect(info(page)).toHaveText(order('weakest first'));
  // A new key starts ascending; choosing it again reverses it. Ended series stay last.
  await header('Task').click();
  await expect(header('Task, sorted ascending')).toBeFocused();
  await expect(header('Completion rate')).toBeVisible();
  await expect(names(page)).toHaveText(['Calories', 'Floss', 'Pay rent', 'Sport', 'Daily stretching']);
  await expect(info(page)).toHaveText(order('by name, A to Z'));
  await page.keyboard.press('Enter');
  await expect(header('Task, sorted descending')).toBeFocused();
  await expect(names(page)).toHaveText(['Sport', 'Pay rent', 'Floss', 'Calories', 'Daily stretching']);
  await expect(info(page)).toHaveText(order('by name, Z to A'));
  // Rows without enough history follow the valued rows under streak sorting; ties go by name.
  await header('Streak').click();
  await expect(names(page)).toHaveText(['Calories', 'Sport', 'Pay rent', 'Floss', 'Daily stretching']);
  await expect(info(page)).toHaveText(order('shortest streak first'));
  await header('Streak, sorted ascending').click();
  await expect(names(page)).toHaveText(['Pay rent', 'Calories', 'Sport', 'Floss', 'Daily stretching']);
  await expect(info(page)).toHaveText(order('longest streak first'));
  await header('Last 12').click();
  await expect(names(page)).toHaveText(['Floss', 'Calories', 'Sport', 'Pay rent', 'Daily stretching']);
  await expect(info(page)).toHaveText(order('fewest completed first'));
  await search(page).fill('o');
  await expect(names(page)).toHaveText(['Floss', 'Calories', 'Sport']);
  await header('Last 12, sorted ascending').click();
  await expect(names(page)).toHaveText(['Sport', 'Calories', 'Floss']);
  await expect(info(page)).toHaveText(order('most completed first'));
  await search(page).fill('');
  await header('Completion rate').click();
  await header('Completion rate, sorted ascending').click();
  await expect(names(page)).toHaveText(['Pay rent', 'Sport', 'Calories', 'Floss', 'Daily stretching']);
  await expect(info(page)).toHaveText(order('strongest first'));
  // The order survives opening a task, leaving the view, and a change from another tab.
  await page.getByRole('link', { name: /Sport/ }).click();
  await expect(detail(page)).toBeVisible();
  await page.getByRole('button', { name: 'Back to Stats' }).click();
  await expect(names(page)).toHaveText(['Pay rent', 'Sport', 'Calories', 'Floss', 'Daily stretching']);
  await page.getByRole('button', { name: 'Close Stats' }).click();
  await expect(page).toHaveURL(/#\/tasks$/);
  const panel = await openMenu(page);
  await panel.getByRole('menuitem', { name: 'Stats' }).click();
  await expect(header('Completion rate, sorted descending')).toBeVisible();
  await expect(names(page)).toHaveText(['Pay rent', 'Sport', 'Calories', 'Floss', 'Daily stretching']);
  await page.evaluate(async () => {
    const { openStore } = await import('/js/store/db.js');
    const store = await openStore({ broadcast: true });
    const task = await store.createTask({ description: 'Zzz nap' });
    await store.updateRules(task.id, { 'recurrence-unit': 'day', 'recurrence-interval': 1, timezone: 'UTC' });
    store.close();
  });
  await expect(names(page)).toHaveText(['Pay rent', 'Sport', 'Calories', 'Floss', 'Zzz nap', 'Daily stretching']);
  await expect(header('Completion rate, sorted descending')).toBeVisible();
  expect(problems).toEqual([]);
});

test('the Stats actions menu sorts the rows at 390 px, by pointer and keyboard', async ({ page }) => {
  const problems = watch(page);
  await page.setViewportSize(COMPACT);
  await start(page);
  await openStats(page);
  await expect(headers(page)).toBeHidden();
  // The menu sits in the top bar, before the account button, and holds two radio groups with the order checked.
  const bar = page.locator('.app__view-actions');
  await expect(bar.getByRole('button', { name: 'Stats actions' })).toBeVisible();
  await actionsButton(page).click();
  const menu = actionsMenu(page);
  await expect(menu).toBeVisible();
  const sortGroup = menu.getByRole('group', { name: 'Sort by' });
  const orderGroup = menu.getByRole('group', { name: 'Order' });
  await expect(sortGroup.getByRole('menuitemradio')).toHaveText(['Task', 'Last 12', 'Completion rate', 'Streak']);
  await expect(orderGroup.getByRole('menuitemradio')).toHaveText(['Weakest first', 'Strongest first']);
  await expect(sortGroup.getByRole('menuitemradio', { name: 'Completion rate' })).toHaveAttribute('aria-checked', 'true');
  await expect(orderGroup.getByRole('menuitemradio', { name: 'Weakest first' })).toHaveAttribute('aria-checked', 'true');
  // Choosing an item applies it at once, closes the menu, and returns the focus to the button.
  await sortGroup.getByRole('menuitemradio', { name: 'Streak' }).click();
  await expect(menu).toBeHidden();
  await expect(actionsButton(page)).toBeFocused();
  await expect(names(page)).toHaveText(['Calories', 'Sport', 'Pay rent', 'Floss', 'Daily stretching']);
  await expect(info(page)).toHaveText(order('shortest streak first'));
  await actionsButton(page).click();
  await expect(orderGroup.getByRole('menuitemradio')).toHaveText(['Shortest streak first', 'Longest streak first']);
  await expect(sortGroup.getByRole('menuitemradio', { name: 'Streak' })).toHaveAttribute('aria-checked', 'true');
  await orderGroup.getByRole('menuitemradio', { name: 'Longest streak first' }).click();
  await expect(actionsButton(page)).toBeFocused();
  await expect(names(page)).toHaveText(['Pay rent', 'Calories', 'Sport', 'Floss', 'Daily stretching']);
  await expect(info(page)).toHaveText(order('longest streak first'));
  // By keyboard: Enter opens the menu at its first item; the arrow keys move; Enter chooses. A new key starts ascending.
  await page.keyboard.press('Enter');
  await expect(sortGroup.getByRole('menuitemradio', { name: 'Task' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(menu).toBeHidden();
  await expect(actionsButton(page)).toBeFocused();
  await expect(names(page)).toHaveText(['Calories', 'Floss', 'Pay rent', 'Sport', 'Daily stretching']);
  await expect(info(page)).toHaveText(order('by name, A to Z'));
  await page.keyboard.press('ArrowUp');
  await expect(orderGroup.getByRole('menuitemradio', { name: 'By name, Z to A' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(names(page)).toHaveText(['Sport', 'Pay rent', 'Floss', 'Calories', 'Daily stretching']);
  await page.keyboard.press('Enter');
  await expect(orderGroup.getByRole('menuitemradio', { name: 'By name, Z to A' })).toHaveAttribute('aria-checked', 'true');
  await page.keyboard.press('Escape');
  await expect(menu).toBeHidden();
  await expect(actionsButton(page)).toBeFocused();
  // A wider list shows the same order on its headers, and the button leaves; a narrower one brings it back.
  await page.setViewportSize(WIDE);
  await expect(headers(page).getByRole('button', { name: 'Task, sorted descending', exact: true })).toBeVisible();
  await expect(actionsButton(page)).toBeHidden();
  await page.setViewportSize(COMPACT);
  await expect(actionsButton(page)).toBeVisible();
  // One task's stats offer no sort, so the button leaves there too.
  await page.getByRole('link', { name: /Sport/ }).click();
  await expect(detail(page)).toBeVisible();
  await expect(actionsButton(page)).toBeHidden();
  // T0441: every view actions menu closed by keyboard logs this vendored tooltip error; nothing else may show up.
  expect(problems.filter((problem) => !problem.includes('Invalid to show a popover during another show operation'))).toEqual([]);
});

for (const theme of ['light', 'dark']) {
  test(`the sort controls keep their geometry at 390 and 1280 px in the ${theme} theme`, async ({ page }) => {
    const problems = watch(page);
    await page.addInitScript((value) => localStorage.setItem('todos.theme', value), theme);
    await page.setViewportSize(WIDE);
    await start(page);
    await openStats(page);
    await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
    // Each header sits over its column: the name and the dots start under theirs, the rate and the streak end under theirs.
    const row = page.locator('.stats-row').first();
    const header = (name) => headers(page).getByRole('button', { name: new RegExp(`^${name}`) });
    await expectLeftAligned(header('Task'), row.locator('.stats-row__name'), { label: 'Task over the names' });
    await expectLeftAligned(header('Last 12'), row.locator('.stats-dot').first(), { label: 'Last 12 over the dots' });
    await expectRightAligned(header('Completion rate'), row.locator('.stats-row__rate'), { label: 'Completion rate over the rates' });
    await expectRightAligned(header('Streak'), row.locator('.stats-row__streak'), { label: 'Streak over the streaks' });
    for (const name of ['Last 12', 'Completion rate', 'Streak']) {
      await expectTopAligned(header('Task'), header(name), { label: `${name} on the header line` });
    }
    // The arrow of the active header sits inside its button, on its center line.
    await expectCenterAligned(header('Completion rate').locator('.icon'), header('Completion rate'), { tolerance: 1 });
    await expectStackedBelow(headers(page), row);
    expect((await header('Task').boundingBox()).height).toBeGreaterThanOrEqual(44);
    await page.setViewportSize(COMPACT);
    // The Stats actions button shares the top bar's center line with the account button, before it.
    const account = page.getByRole('button', { name: 'Local User' });
    await expectCenterAligned(actionsButton(page), account, { tolerance: 1 });
    expect((await actionsButton(page).boundingBox()).x).toBeLessThan((await account.boundingBox()).x);
    await expect(page.locator('.stats-sort')).toHaveCount(0);
    // The open menu: each group's heading starts with its items, a separator parts the groups, and it fits the screen.
    await actionsButton(page).click();
    const menu = actionsMenu(page);
    const [sortHead, orderHead] = [menu.locator('.stats-menu__heading').first(), menu.locator('.stats-menu__heading').last()];
    const firstSort = menu.getByRole('menuitemradio').first();
    assertLeftAligned(await firstLineBox(sortHead), await firstLineBox(firstSort.locator('span').last()), { label: 'Sort by heading over the item text' });
    await expectStackedBelow(sortHead, firstSort);
    await expectStackedBelow(menu.getByRole('separator'), orderHead);
    await expectCloserThan(sortHead, firstSort, orderHead);
    const box = await menu.boundingBox();
    expect(box.x).toBeGreaterThanOrEqual(0);
    expect(box.x + box.width).toBeLessThanOrEqual(COMPACT.width);
    expect(box.y + box.height).toBeLessThanOrEqual(COMPACT.height);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(COMPACT.width);
    expect(problems).toEqual([]);
  });
}

test('a row opens the stats of its task, whose one way out is its close button', async ({ page }) => {
  const problems = watch(page);
  await page.setViewportSize(WIDE);
  const ids = await start(page);
  await openStats(page);
  await page.getByRole('link', { name: /Calories/ }).click();
  await expect(page).toHaveURL(new RegExp(`#/stats/${ids.Calories}$`));
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Stats');
  await expect(detail(page).getByRole('heading', { level: 2 })).toHaveText('Calories');
  // The figures of local mode match the overview row: 7 of the 11 finished days.
  await expect(page.locator('.stat-tile__value')).toHaveText(['64%', '2 days', /kcal$/, '0']);
  await expect(page.locator('.stat-tile__note').first()).toHaveText('7 of 11 days');
  await expect(page.locator('.stats-bar')).toHaveCount(12);
  await expect(page.getByRole('radio', { name: '12 days' })).toBeChecked();
  await expect(page.locator('[data-editor-slot] .editor-panel')).toHaveCount(0);
  const panel = await openMenu(page);
  await expect(panel.getByRole('menuitem', { name: 'Stats' })).toHaveAttribute('aria-current', 'page');
  await page.keyboard.press('Escape');
  // No back link and no Open task: the close button, named for the overview, is the one way out.
  await expect(detail(page).getByRole('link', { name: 'All recurring tasks' })).toHaveCount(0);
  await expect(detail(page).getByRole('link', { name: 'Open task', exact: true })).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Close Stats' })).toHaveCount(0);
  await page.getByRole('button', { name: 'Back to Stats' }).click();
  await expect(page).toHaveURL(/#\/stats$/);
  await expect(page.locator('.stats-row')).toHaveCount(5);
  await page.getByRole('link', { name: /Floss/ }).click();
  await expect(detail(page).getByText('Not enough history yet.')).toBeVisible();
  expect(problems).toEqual([]);
});

test('a table period, or Enter on a chart column, opens the editor on Status at that period', async ({ page }) => {
  const problems = watch(page);
  await page.setViewportSize(WIDE);
  const ids = await start(page);
  await openStats(page, `/#/stats/${ids.Calories}`);
  const title = page.locator('[data-part="period-title"]');
  await page.locator('.stats-chart__plot').focus();
  await page.keyboard.press('ArrowLeft');
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(new RegExp(`#/tasks/${ids.Calories}\\?period=11$`));
  await expect(title).toHaveText('Wed 11 Nov');
  await expect(title).toBeFocused();
  await page.goBack();
  await expect(detail(page)).toBeVisible();
  await page.locator('label', { hasText: 'Table' }).click();
  const link = page.locator('.stats-table__period').nth(3);
  const text = await link.textContent();
  await link.click();
  await expect(page).toHaveURL(new RegExp(`#/tasks/${ids.Calories}\\?period=9$`));
  await expect(page.getByRole('tab', { name: 'Status' })).toHaveAttribute('aria-selected', 'true');
  await expect(title).toHaveText(text);
  await expect(title).toBeFocused();
  expect(problems).toEqual([]);
});

test('a one-off, cancelled, deleted, or unknown task leads to the overview', async ({ page }) => {
  const problems = watch(page);
  await page.setViewportSize(WIDE);
  const ids = await start(page);
  await openStats(page);
  const history = await page.evaluate(() => window.history.length);
  for (const id of [ids['Buy paint'], ids['Dropped habit'], 'no-such-task']) {
    await page.evaluate((hash) => location.replace(hash), `#/stats/${id}`);
    await expect(page).toHaveURL(/#\/stats$/);
    await expect(page.locator('.stats-row')).toHaveCount(5);
  }
  expect(await page.evaluate(() => window.history.length)).toBe(history);
  // Deleting the shown task, such as in another tab, leaves its screen too.
  await page.getByRole('link', { name: /Sport/ }).click();
  await expect(detail(page)).toBeVisible();
  await page.evaluate(async (id) => {
    const { openStore } = await import('/js/store/db.js');
    const store = await openStore({ broadcast: true });
    await store.deleteTask(id);
    store.close();
  }, ids.Sport);
  await expect(page).toHaveURL(/#\/stats$/);
  await expect(page.locator('.stats-row')).toHaveCount(4);
  expect(problems).toEqual([]);
});

test('a task opened by a link closes to the overview, and the overview closes to the last primary view', async ({ page }) => {
  const problems = watch(page);
  await page.setViewportSize(COMPACT);
  const ids = await start(page);
  await openStats(page, `/#/stats/${ids.Sport}`);
  await page.getByRole('button', { name: 'Back to Stats' }).click();
  await expect(page).toHaveURL(/#\/stats$/);
  await page.getByRole('button', { name: 'Close Stats' }).click();
  await expect(page).toHaveURL(/#\/tasks$/);
  // A reload clears the tooltip of the close button, which would take the first Escape.
  await openStats(page, `/#/stats/${ids.Sport}`);
  await page.reload();
  await ready(page);
  await expect(detail(page)).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page).toHaveURL(/#\/stats$/);
  await page.reload();
  await ready(page);
  await page.keyboard.press('Escape');
  await expect(page).toHaveURL(/#\/tasks$/);
  expect(problems).toEqual([]);
});

for (const [label, viewport] of [['390', COMPACT], ['1280', WIDE]]) {
  test(`a task's stats close back to the editor that opened them, by pointer and keyboard, at ${label} px`, async ({ page }) => {
    const problems = watch(page);
    await page.setViewportSize(viewport);
    const ids = await start(page);
    await page.goto(`/#/tasks/${ids.Calories}`);
    const panel = page.locator('[data-editor-slot] .editor-panel');
    await expect(panel.getByLabel('Description')).toHaveValue('Calories');
    await panel.getByRole('tab', { name: 'History' }).click();
    const stats = panel.getByRole('link', { name: 'Stats', exact: true });
    const close = page.locator('.app__top-bar .app__top-actions').getByRole('button', { name: 'Back to the task' });
    const back = new RegExp(`#/tasks/${ids.Calories}\\?tab=history&focus=stats$`);
    // Pointer: Stats opens the task's stats, and the close button returns to History with focus on Stats.
    await stats.click();
    await expect(detail(page).getByRole('heading', { level: 2 })).toHaveText('Calories');
    await expect(page.getByRole('button', { name: /^(Close Stats|Back to Stats)$/ })).toHaveCount(0);
    await close.click();
    await expect(page).toHaveURL(back);
    await expect(panel.getByRole('tab', { name: 'History' })).toHaveAttribute('aria-selected', 'true');
    await expect(stats).toBeFocused();
    // Keyboard: Enter opens them, and Escape, or Enter on the close button, returns the same way.
    await page.keyboard.press('Enter');
    await expect(detail(page).getByRole('heading', { level: 2 })).toHaveText('Calories');
    await page.mouse.move(0, 0);
    await page.keyboard.press('Escape');
    await expect(page).toHaveURL(back);
    await expect(stats).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(close).toBeVisible();
    await close.focus();
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(back);
    await expect(stats).toBeFocused();
    expect(problems).toEqual([]);
  });

  test(`a task's stats close back to the overview that opened them, keeping its search, by pointer and keyboard, at ${label} px`, async ({ page }) => {
    const problems = watch(page);
    await page.setViewportSize(viewport);
    await start(page);
    await openStats(page);
    await search(page).fill('cal');
    await expect(names(page)).toHaveText(['Calories']);
    const row = page.getByRole('link', { name: /Calories/ });
    const close = page.locator('.app__top-bar .app__top-actions').getByRole('button', { name: 'Back to Stats' });
    // Pointer.
    await row.click();
    await expect(detail(page)).toBeVisible();
    await close.click();
    await expect(page).toHaveURL(/#\/stats$/);
    await expect(search(page)).toHaveValue('cal');
    await expect(names(page)).toHaveText(['Calories']);
    // Keyboard: Enter on the row opens the task, and Escape, or Enter on the close button, returns.
    await row.focus();
    await page.keyboard.press('Enter');
    await expect(detail(page)).toBeVisible();
    await page.mouse.move(0, 0);
    await page.keyboard.press('Escape');
    await expect(page).toHaveURL(/#\/stats$/);
    await expect(search(page)).toHaveValue('cal');
    await row.focus();
    await page.keyboard.press('Enter');
    await expect(detail(page)).toBeVisible();
    await close.focus();
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(/#\/stats$/);
    await expect(names(page)).toHaveText(['Calories']);
    expect(problems).toEqual([]);
  });
}

for (const [label, viewport] of [['390', COMPACT], ['1280', WIDE]]) {
  for (const theme of ['light', 'dark']) {
    test(`the search field and one task's stats keep their geometry at ${label} px in the ${theme} theme`, async ({ page }) => {
      const problems = watch(page);
      await page.setViewportSize(viewport);
      await page.addInitScript((value) => localStorage.setItem('todos.theme', value), theme);
      await start(page, [...TASKS, { name: `Read the whole pile of ${'long '.repeat(20)}books`, unit: 'day', outcomes: 'cco', rules: {} }]);
      await openStats(page);
      await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
      const row = page.locator('.stats-row').first();
      const [field, info, rows] = [search(page), page.locator('.info-line'), page.locator('.stats-rows')];
      expect((await field.boundingBox()).height).toBeGreaterThanOrEqual(44);
      await expectLeftAligned(field, rows);
      await expectRightAligned(field, rows);
      await expectStackedBelow(field, info);
      await expectCloserThan(field, info, row.locator('.stats-row__name'));
      await page.getByRole('link', { name: /Read the whole pile/ }).click();
      const view = detail(page);
      const [heading, stats, close] = [view.getByRole('heading', { level: 2 }), view.locator('.stats'), page.getByRole('button', { name: 'Back to Stats' })];
      await expect(view.locator('.stat-tile')).toHaveCount(4);
      const ranges = view.locator('.stats__range .segmented__option');
      await expect(ranges).toHaveCount(3);
      await expectTopAligned(ranges.first(), ranges.last(), { label: 'the three ranges on one line' });
      // The heading starts the screen, under the top bar's close button, with nothing beside it.
      await expect(view.getByRole('link', { name: 'All recurring tasks' })).toHaveCount(0);
      await expect(view.getByRole('link', { name: 'Open task', exact: true })).toHaveCount(0);
      expect((await close.boundingBox()).height).toBeGreaterThanOrEqual(44);
      await expect(page.locator('.app__top-actions').getByRole('button', { name: 'Back to Stats' })).toBeVisible();
      await expectTopAligned(page.locator('.app__view'), view, { label: 'the task stats at the view top' });
      await expectStackedBelow(close, heading);
      await expectLeftAligned(heading, view.locator('.stat-tile').first());
      await expectLeftAligned(heading, stats);
      await expectStackedBelow(heading, stats);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(viewport.width);
      expect(await page.locator('.app__main').evaluate((element) => element.scrollWidth - element.clientWidth)).toBe(0);
      expect(problems).toEqual([]);
    });
  }
}

// One task's stats in the Stats view: a range, four tiles, and progress by period as a chart or a table (STAT-1 to STAT-4).
test.describe('Stats of a daily kcal task', () => {
  // Day 1 is Sunday 1 November 2026; day 14 is today and still open. Days 2 and 6 went over the limit.
  const AMOUNTS = [900, 1700, 1500, 1550, 1400, 1650, 1500, 1500, 1500, 1500, 1500, 1500, 1500, 400];

  /**
   * Store a daily 1,600 kcal limit with one entry a day, and open its stats in the Stats view.
   * @param {import('@playwright/test').Page} page the page
   * @param {number[]} amounts the entry of each day
   * @returns {Promise<import('@playwright/test').Locator>} the stats of the task
   */
  /**
   * List the horizontal lines drawn in the main area below an element's bottom edge, its own bottom border included as the edge.
   * @param {import('@playwright/test').Page} page the page
   * @param {import('@playwright/test').Locator} element the element whose bottom ends the screen
   * @returns {Promise<string[]>} the classes and edges of the elements that draw a line lower down
   */
  async function linesBelow(page, element) {
    const box = await element.boundingBox();
    return page.locator('.app__main').evaluate((main, edge) => {
      const found = [];
      for (const node of [main, ...main.querySelectorAll('*')]) {
        const rect = node.getBoundingClientRect();
        if (rect.width === 0 || rect.height === 0) {
          continue;
        }
        const style = getComputedStyle(node);
        const sides = [['top', rect.top], ['bottom', rect.bottom]];
        for (const [side, y] of sides) {
          const drawn = parseFloat(style[`border-${side}-width`]) > 0 && style[`border-${side}-style`] !== 'none' && style[`border-${side}-color`] !== 'rgba(0, 0, 0, 0)';
          if (drawn && y > edge + 0.5) {
            found.push(`${node.tagName.toLowerCase()}.${[...node.classList].join('.')} ${side} at ${Math.round(y)}`);
          }
        }
      }
      return found;
    }, box.y + box.height);
  }

  async function openDaily(page, amounts) {
    await page.clock.install({ time: new Date('2026-11-01T07:00:00Z') });
    await page.goto('/#/tasks');
    await ready(page);
    const id = await page.evaluate(async () => {
      const { openStore } = await import('/js/store/db.js');
      const store = await openStore({ broadcast: true });
      const task = await store.createTask({ description: 'Calories' });
      await store.updateRules(task.id, { 'goal-direction': 'at-most', 'goal-measure': 'amount', 'goal-target': 1600, 'goal-unit': 'kcal',
        'recurrence-unit': 'day', 'recurrence-interval': 1, timezone: 'UTC' });
      store.close();
      return task.id;
    });
    for (const [index, amount] of amounts.entries()) {
      if (index > 0) {
        await page.clock.fastForward(24 * 3_600_000);
      }
      await page.evaluate(async ([taskId, value]) => {
        const { openStore } = await import('/js/store/db.js');
        const store = await openStore({ broadcast: true });
        await store.logEntry(taskId, { amount: value });
        store.close();
      }, [id, amount]);
    }
    await page.goto(`/#/stats/${id}`);
    await page.reload();
    await ready(page);
    await expect(detail(page).getByRole('heading', { level: 2 })).toHaveText('Calories');
    return detail(page).locator('.stats');
  }

  /**
   * Save screenshots of the stats in both themes when AFTER_SCREENSHOTS names a directory.
   * @param {import('@playwright/test').Page} page the page
   * @param {import('@playwright/test').Locator} part the part to scroll into view
   * @param {string} name the file name stem
   */
  async function shoot(page, part, name) {
    if (!process.env.AFTER_SCREENSHOTS) {
      return;
    }
    await part.scrollIntoViewIfNeeded();
    for (const theme of ['light', 'dark']) {
      await page.evaluate((value) => {
        document.documentElement.dataset.theme = value;
      }, theme);
      await page.screenshot({ path: `${process.env.AFTER_SCREENSHOTS}/${name}-${theme}.png` });
    }
  }

  for (const viewport of [COMPACT, WIDE]) {
    test(`shows the range, tiles, chart, tooltip, and table of a daily limit at ${viewport.width} px`, async ({ page }) => {
      const problems = watch(page);
      await page.setViewportSize(viewport);
      const stats = await openDaily(page, AMOUNTS);
      // The range defaults to 12 days and names the unit.
      const range = stats.getByRole('group', { name: 'Range' });
      await expect(range.getByRole('radio')).toHaveCount(3);
      await expect(range.locator('label')).toHaveText(['12 days', '30 days', 'All']);
      await expect(range.getByRole('radio', { name: '12 days' })).toBeChecked();
      // Four tiles, each with a label, a value, and a note.
      const tiles = stats.locator('.stat-tile');
      await expect(tiles).toHaveCount(4);
      await expect(tiles.nth(0)).toHaveText('Completion rate83%10 of 12 days');
      await expect(tiles.nth(1)).toHaveText('Current streak7 daysBest: 7 days');
      await expect(tiles.nth(2)).toHaveText('Average a day1,525 kcalLimit 1,600 kcal');
      await expect(tiles.nth(3)).toHaveText('Entries131.0 a day');
      await shoot(page, stats, `stats-daily-${viewport.width}`);
      await expect(stats.locator('.stats__note')).toHaveText('Rates and averages count finished days. Today is still open.');
      if (viewport.width < 640) {
        // Two across on a phone.
        await expectTopAligned(tiles.nth(0), tiles.nth(1), { label: `Stats ${viewport.width}px: first two tiles` });
        await expectTopAligned(tiles.nth(2), tiles.nth(3), { label: `Stats ${viewport.width}px: last two tiles` });
        await expectStackedBelow(tiles.nth(0), tiles.nth(2), { label: `Stats ${viewport.width}px: tile rows` });
        await expectLeftAligned(tiles.nth(0), tiles.nth(2), { label: `Stats ${viewport.width}px: first tile column` });
        await expectLeftAligned(tiles.nth(1), tiles.nth(3), { label: `Stats ${viewport.width}px: second tile column` });
        await expectRightAligned(tiles.nth(1), tiles.nth(3), { label: `Stats ${viewport.width}px: second tile column right edge` });
      }
      else {
        // Four across in the wide view.
        for (const index of [1, 2, 3]) {
          await expectTopAligned(tiles.nth(0), tiles.nth(index), { label: `Stats ${viewport.width}px: tile ${index + 1} on the first row` });
        }
      }
      await expectStackedBelow(tiles.nth(3), stats.locator('.stats__note'), { label: `Stats ${viewport.width}px: note under tiles` });
      const chartHead = stats.locator('.stats__head');
      if (viewport.width < 640) {
        // Proximity: on a phone the chart title sits closer to its Chart or Table choice than that choice does to the chart.
        await expectCloserThan(chartHead.locator('.editor-panel__section-title'), chartHead.locator('.segmented'), stats.locator('.stats-chart'),
          { label: `Stats ${viewport.width}px: chart title, choice, and chart` });
      }
      else {
        // The wide view sets the title and the choice on one line, over the chart.
        await expectCenterAligned(chartHead.locator('.editor-panel__section-title'), chartHead.locator('.segmented'), { tolerance: 2, label: `Stats ${viewport.width}px: chart title and choice` });
        await expectStackedBelow(chartHead, stats.locator('.stats-chart'), { label: `Stats ${viewport.width}px: chart under its title` });
      }

      // The chart: 12 finished days and the open day, with a target line and a key.
      await expect(stats.locator('.editor-panel__section-title', { hasText: 'Progress by day' })).toBeVisible();
      const bars = stats.locator('.stats-bar');
      await expect(bars).toHaveCount(13);
      await expect(bars.nth(0)).toHaveAttribute('data-status', 'failed');
      await expect(bars.nth(1)).toHaveAttribute('data-status', 'completed');
      await expect(bars.nth(12)).toHaveAttribute('data-status', 'in-progress');
      await expect(stats.locator('.stats-chart__line--target')).toHaveCount(1);
      await expect(stats.locator('.stats-legend__item')).toHaveText(['Completed', 'Failed', 'In progress', 'Limit 1,600 kcal']);
      await expect(stats.locator('[role="tooltip"]')).toHaveCount(0);
      await bars.nth(0).hover();
      const tip = stats.locator('[role="tooltip"]');
      await expect(tip).toBeVisible();
      await expect(tip).toContainText('1,700 kcal of max 1,600 kcal');
      await expect(tip).toContainText('Mon 2 Nov');
      await expect(tip).toContainText('Failed');
      await expect(tip.locator('svg')).toHaveCount(1);
      // Escape hides it; arrow keys move between the columns of the one tab stop.
      const plot = stats.locator('.stats-chart__plot');
      await plot.focus();
      await page.keyboard.press('Escape');
      await expect(tip).toHaveCount(0);
      await page.keyboard.press('End');
      await expect(tip).toContainText('400 kcal of max 1,600 kcal');
      await expect(tip).toContainText('In progress');
      await page.keyboard.press('ArrowLeft');
      await expect(tip).toContainText('Fri 13 Nov');
      await page.keyboard.press('Home');
      await expect(tip).toContainText('Mon 2 Nov');
      expect(await stats.locator('.stats-chart').evaluate((chart) => chart.scrollWidth - chart.clientWidth)).toBeLessThanOrEqual(0);
      // The target tick sits on its line; the date marks sit under the plot, and the key under the axis and the marks.
      const chart = stats.locator('.stats-chart');
      await expectCenterAligned(chart.locator('.stats-chart__tick').nth(1), chart.locator('.stats-chart__line--target'), { tolerance: 1.5, label: `Stats ${viewport.width}px: target tick and line` });
      await expectCenterAligned(chart.locator('.stats-chart__tick').first(), chart.locator('.stats-chart__line').first(), { tolerance: 1.5, label: `Stats ${viewport.width}px: zero tick and baseline` });
      await expectRightAligned(chart.locator('.stats-chart__tick').nth(1), chart.locator('.stats-chart__y'), { label: `Stats ${viewport.width}px: ticks end at the axis edge` });
      await expectStackedBelow(chart.locator('.stats-chart__plot'), chart.locator('.stats-chart__marks'), { label: `Stats ${viewport.width}px: marks under the plot` });
      await expectLeftAligned(chart.locator('.stats-chart__marks'), chart.locator('.stats-chart__plot'), { label: `Stats ${viewport.width}px: marks and plot` });
      await expectStackedBelow(chart.locator('.stats-chart__marks'), chart.locator('.stats-legend'), { label: `Stats ${viewport.width}px: key under the marks` });
      // The chart sits centered in the stats column, its label gutter mirrored on the right, with the key centered under it.
      await expectHorizontallyCentered(chart.locator('.stats-chart__plot'), stats, { label: `Stats ${viewport.width}px: plot and stats column centers` });
      await expectHorizontallyCentered(chart.locator('.stats-legend__item'), stats, { label: `Stats ${viewport.width}px: key items and stats column centers` });
      await expectRightAligned(chart.locator('.stats-chart__plot'), chart.locator('.stats-chart__marks'), { label: `Stats ${viewport.width}px: marks end with the plot` });
      // The gutter is as wide as the widest axis label, so the phone plot keeps its width.
      expect(await chart.evaluate((figure) => {
        const axis = figure.querySelector('.stats-chart__y').getBoundingClientRect().width;
        const widest = Math.max(...[...figure.querySelectorAll('.stats-chart__tick')].map((tick) => tick.getBoundingClientRect().width));
        return Math.abs(axis - widest);
      }), `Stats ${viewport.width}px: gutter as wide as the widest label`).toBeLessThanOrEqual(1);
      // The last section draws no closing line under the chart.
      expect(await linesBelow(page, chart.locator('.stats-legend')), `Stats ${viewport.width}px: no line under the key`).toEqual([]);
      await expectCenterAligned(chart.locator('.stats-legend__item').first().locator('.stats-key'), chart.locator('.stats-legend__item').first(), { tolerance: 1.5, label: `Stats ${viewport.width}px: key swatch and word` });

      // Choosing All redraws the tiles and the chart over every finished day.
      await range.getByText('All', { exact: true }).click();
      await expect(tiles.nth(0)).toHaveText('Completion rate85%11 of 13 days');
      await expect(bars).toHaveCount(14);
      await expect(range.getByRole('radio', { name: 'All' })).toBeChecked();

      // The table lists the same values, newest first.
      const view = stats.getByRole('group', { name: 'View' });
      await view.getByText('Table', { exact: true }).click();
      await expect(stats.locator('.stats-bar')).toHaveCount(0);
      const rows = stats.locator('.stats-table tbody tr');
      await expect(rows).toHaveCount(14);
      await expect(stats.locator('.stats-table thead th')).toHaveText(['Day', 'Amount', 'Outcome']);
      await expect(rows.nth(0)).toContainText('Sat 14 Nov');
      await expect(rows.nth(0)).toContainText('400 kcal');
      await expect(rows.nth(0)).toContainText('In progress');
      await expect(rows.nth(12)).toContainText('Mon 2 Nov');
      await expect(rows.nth(12)).toContainText('1,700 kcal');
      await expect(rows.nth(12)).toContainText('Failed');
      expect((await rows.nth(1).boundingBox()).height).toBeGreaterThanOrEqual(44);
      // The last row's own border ends the table; no section border draws a second line under it.
      expect(await linesBelow(page, rows.last()), `Stats ${viewport.width}px: no line under the last row`).toEqual([]);
      expect(await stats.evaluate((element) => element.scrollWidth - element.clientWidth)).toBeLessThanOrEqual(0);
      // The choices last for the session: leaving for the overview and returning keeps them.
      await page.getByRole('button', { name: 'Back to Stats' }).click();
      await page.getByRole('link', { name: /Calories/ }).click();
      await expect(stats.locator('.stats-table')).toBeVisible();
      await expect(range.getByRole('radio', { name: 'All' })).toBeChecked();
      expect(await page.locator('.app__main').evaluate((element) => element.scrollWidth - element.clientWidth)).toBe(0);
      expect(problems).toEqual([]);
    });
  }

  for (const viewport of [COMPACT, WIDE]) {
    test(`keeps the tooltip of the first, middle, and last column inside the stats and the screen at ${viewport.width} px`, async ({ page }) => {
      await page.setViewportSize(viewport);
      const stats = await openDaily(page, AMOUNTS);
      const bars = stats.locator('.stats-bar');
      const tip = stats.locator('[role="tooltip"]');
      await expect(bars).toHaveCount(13);
      const inside = async (label) => {
        await expect(tip).toBeVisible();
        const [box, area] = await Promise.all([tip.boundingBox(), stats.boundingBox()]);
        expect(box.x, `${label}: tooltip left edge in the stats`).toBeGreaterThanOrEqual(area.x - 0.5);
        expect(box.x + box.width, `${label}: tooltip right edge in the stats`).toBeLessThanOrEqual(area.x + area.width + 0.5);
        expect(box.x, `${label}: tooltip left edge on the screen`).toBeGreaterThanOrEqual(0);
        expect(box.x + box.width, `${label}: tooltip right edge on the screen`).toBeLessThanOrEqual(viewport.width);
        // The whole text shows: no line is cut by the tooltip's edge.
        expect(await tip.evaluate((element) => element.scrollWidth - element.clientWidth), `${label}: tooltip text not cut`).toBeLessThanOrEqual(0);
        const column = await tip.evaluate((element) => element.parentElement.getBoundingClientRect().toJSON());
        expect(box.y + box.height, `${label}: tooltip above its column`).toBeLessThanOrEqual(column.y + column.height);
      };
      for (const index of [0, 6, 12]) {
        await bars.nth(index).hover();
        await inside(`hover column ${index + 1}`);
        await page.mouse.move(0, 0);
        await expect(tip).toHaveCount(0);
      }
      const plot = stats.locator('.stats-chart__plot');
      await plot.focus();
      for (const key of ['Home', 'ArrowRight', 'ArrowRight', 'ArrowRight', 'ArrowRight', 'ArrowRight', 'ArrowRight', 'End']) {
        await page.keyboard.press(key);
        await inside(`focus after ${key}`);
      }
      await page.keyboard.press('Escape');
      await expect(tip).toHaveCount(0);
    });
  }

  test('keeps the tooltip of the last column inside the screen on tap', async ({ browser }) => {
    const context = await browser.newContext({ viewport: COMPACT, hasTouch: true, timezoneId: 'UTC' });
    const page = await context.newPage();
    const stats = await openDaily(page, AMOUNTS);
    await stats.locator('.stats-bar').nth(12).tap();
    const tip = stats.locator('[role="tooltip"]');
    await expect(tip).toBeVisible();
    const box = await tip.boundingBox();
    expect(box.x).toBeGreaterThanOrEqual(0);
    expect(box.x + box.width).toBeLessThanOrEqual(COMPACT.width);
    await context.close();
  });

  for (const viewport of [COMPACT, WIDE]) {
    test(`shows a weekly time goal with weeks, durations, and no streak at ${viewport.width} px`, async ({ page }) => {
      const problems = watch(page);
      await page.setViewportSize(viewport);
      // Week 1 is Monday 7 September 2026; the 12 finished weeks log 3 h 20 min or more in nine of them, and week 13 is open.
      await page.clock.install({ time: new Date('2026-09-07T07:00:00Z') });
      await page.goto('/#/tasks');
      await ready(page);
      const id = await page.evaluate(async () => {
        const { openStore } = await import('/js/store/db.js');
        const store = await openStore({ broadcast: true });
        const task = await store.createTask({ description: 'Sport' });
        await store.updateRules(task.id, { 'goal-direction': 'at-least', 'goal-measure': 'time', 'goal-target': 12000,
          'recurrence-unit': 'week', 'recurrence-interval': 1, timezone: 'UTC' });
        store.close();
        return task.id;
      });
      const minutes = [200, 215, 205, 230, 200, 150, 205, 210, 185, 225, 245, 170, 60];
      for (const [index, value] of minutes.entries()) {
        if (index > 0) {
          await page.clock.fastForward(7 * 24 * 3_600_000);
        }
        await page.evaluate(async ([taskId, seconds]) => {
          const { openStore } = await import('/js/store/db.js');
          const store = await openStore({ broadcast: true });
          await store.logEntry(taskId, { 'time-spent-seconds': seconds });
          store.close();
        }, [id, value * 60]);
      }
      await page.goto(`/#/stats/${id}`);
      await page.reload();
      await expect(detail(page).getByRole('heading', { level: 2 })).toHaveText('Sport');
      const stats = detail(page).locator('.stats');
      await expect(stats.getByRole('group', { name: 'Range' }).locator('label')).toHaveText(['12 weeks', '30 weeks', 'All']);
      const tiles = stats.locator('.stat-tile');
      await expect(tiles).toHaveCount(4);
      await expect(tiles.nth(0)).toHaveText('Completion rate75%9 of 12 weeks');
      await expect(tiles.nth(1)).toHaveText('Current streak0 weeksBest: 5 weeks');
      await expect(tiles.nth(2)).toHaveText('Average a week3 h 23 minTarget 3 h 20 min');
      await expect(tiles.nth(3)).toHaveText('Entries131.0 a week');
      await expect(stats.locator('.stats__note')).toHaveText('Rates and averages count finished weeks. This week is still open.');
      await expect(stats.locator('.stats-bar')).toHaveCount(13);
      await expect(stats.locator('.stats-legend__item').last()).toHaveText('Target 3 h 20 min');
      await shoot(page, stats, `stats-weekly-${viewport.width}`);
      await stats.locator('.stats-bar').nth(5).hover();
      const tip = stats.locator('[role="tooltip"]');
      await expect(tip).toContainText('2 h 30 min of 3 h 20 min');
      await expect(tip).toContainText('Week 6 · 12 – 18 Oct');
      await expect(tip).toContainText('Failed');
      await stats.getByRole('group', { name: 'View' }).getByText('Table', { exact: true }).click();
      await expect(stats.locator('.stats-table thead th')).toHaveText(['Week', 'Time', 'Outcome']);
      await expect(stats.locator('.stats-table tbody tr')).toHaveCount(13);
      await shoot(page, stats.locator('.stats-table'), `stats-table-${viewport.width}`);
      expect(await page.locator('.app__main').evaluate((element) => element.scrollWidth - element.clientWidth)).toBe(0);
      expect(problems).toEqual([]);
    });
  }

  test('shows the empty state until two periods have ended', async ({ page }) => {
    const stats = await openDaily(page, [900, 1000]);
    await expect(stats.locator('.empty-state__title')).toHaveText('Not enough history yet.');
    await expect(stats.locator('.empty-state__text')).toHaveText('Stats appear after two days have ended. Today ends on Mon 2 Nov.');
    await expect(stats.locator('.stat-tile')).toHaveCount(0);
  });
});
