import { expect, test } from '@playwright/test';
import { assertTopAligned, expectCenterAligned, expectCloserThan, expectLeftAligned, expectStackedBelow, expectTopAligned } from './geometry.js';

// The Stats overview (`STAT-5`, `STAT-6`): the user menu item, the rows weakest first, the row link, and the empty state.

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

test('a row opens its task on the Stats tab, and closing the editor shows All tasks', async ({ page }) => {
  const problems = watch(page);
  await page.setViewportSize(WIDE);
  const ids = await start(page);
  await page.goto('/#/stats');
  await ready(page);
  await page.getByRole('link', { name: /Sport/ }).click();
  await expect(page).toHaveURL(new RegExp(`#/tasks/${ids.Sport}\\?tab=stats$`));
  await expect(page.locator('[data-editor-slot] .editor-panel')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page).toHaveURL(/#\/tasks$/);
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
