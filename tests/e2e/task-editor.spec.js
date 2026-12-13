import { expect, test } from '@playwright/test';
import { installFocusIndicator } from './focus-indicator.js';
import { assertLeftAligned, assertRightAligned, assertTopAligned, expectCenterAligned, expectCloserThan, expectLeftAligned, expectRightAligned, expectStackedBelow, expectTextStartAligned, expectTopAligned } from './geometry.js';

// The task editor: the Configuration draft with its Save bar, lists, notes, delete, and the read-only deleted task.

const COMPACT = { width: 390, height: 844 };
const WIDE = { width: 1440, height: 900 };

test.describe('Food suggestion pointer behavior', () => {
  test.use({ hasTouch: true });
  for (const width of [390, 1280]) {
    test(`closes editor food suggestions after a tap at ${width}px`, async ({ page }) => {
      const problems = watch(page);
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
      await page.locator('.task-row', { hasText: 'Calories' }).locator('.task-row__open').click();
      await page.locator('[data-editor-slot] [data-action="open-add-entry"]').click();
      const picker = page.locator('[data-editor-slot] [data-part="add-entry"]');
      const food = picker.getByRole('combobox', { name: 'Food' });
      // Focusing empty Food in Status opens nothing; ArrowDown opens the full catalogue.
      await food.click();
      await expect(picker.locator('[role="listbox"]')).toBeHidden();
      await expect(food).toHaveAttribute('aria-expanded', 'false');
      await food.press('ArrowDown');
      await expect(picker.locator('[role="listbox"]')).toBeVisible();
      await food.press('Escape');
      await expect(picker.locator('[role="listbox"]')).toBeHidden();
      await food.fill('Pot');
      await picker.getByRole('option', { name: /Potatoes, 100g baked/ }).tap();
      await expect(picker.locator('[role="listbox"]')).toBeHidden();
      await expect(food).toHaveAttribute('aria-expanded', 'false');
      if (process.env.AFTER_SCREENSHOTS) {
        for (const theme of ['light', 'dark']) {
          await page.evaluate((value) => {
            document.documentElement.dataset.theme = value;
          }, theme);
          await picker.scrollIntoViewIfNeeded();
          await page.screenshot({ path: `${process.env.AFTER_SCREENSHOTS}/after-status-log-${width}-${theme}.png` });
        }
      }
      await food.press('Tab');
      await expect(picker.getByLabel('Quantity')).toBeFocused();
      await expect(picker.locator('[role="listbox"]')).toBeHidden();
      await food.focus();
      await expect(picker.locator('[role="listbox"]')).toBeHidden();
      await expect(food).toHaveAttribute('aria-expanded', 'false');
      await food.press('Tab');
      await expect(picker.getByLabel('Quantity')).toBeFocused();
      await expect(picker.locator('[role="listbox"]')).toBeHidden();
      await food.fill('Pot');
      await expect(picker.locator('[role="listbox"]')).toBeVisible();
      await picker.getByRole('option', { name: /Potatoes, 100g baked/ }).click();
      await expect(picker.locator('[role="listbox"]')).toBeHidden();
      await food.press('Tab');
      await expect(picker.getByLabel('Quantity')).toBeFocused();
      await picker.getByLabel('Quantity').click();
      await expect(picker.locator('[role="listbox"]')).toBeHidden();
      await food.fill('Pot');
      await food.press('ArrowDown');
      await food.press('Escape');
      await expect(food).toHaveValue('Pot');
      await expect(food).toHaveAttribute('aria-expanded', 'false');
      await expect(food).not.toHaveAttribute('aria-activedescendant');
      await expect(picker.locator('[role="listbox"]')).toBeHidden();
      expect(problems).toEqual([]);
    });
  }
});

/**
 * Collect console errors, page errors, and HTTP errors of a page.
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
  page.on('requestfailed', (request) => problems.push(`network: ${request.url()} ${request.failure()?.errorText}`));
  page.on('response', (response) => {
    if (response.status() >= 400) {
      problems.push(`HTTP ${response.status()}: ${response.url()}`);
    }
  });
  return problems;
}

/**
 * Open All tasks, store the Home list and two tasks through a broadcasting store, and wait for the rows.
 * @param {import('@playwright/test').Page} page the page
 * @returns {Promise<string>} the identifier of the task "Buy paint"
 */
async function seed(page) {
  await page.goto('/#/tasks');
  await expect(page.locator('html[data-shell="ready"]')).toHaveCount(1);
  const id = await page.evaluate(async () => {
    const { openStore } = await import('/js/store/db.js');
    const store = await openStore({ broadcast: true });
    await store.createList({ name: 'Home' });
    const task = await store.createTask({ description: 'Buy paint' });
    await store.createTask({ description: 'Book flights' });
    store.close();
    return task.id;
  });
  await expect(page.locator('.task-row')).toHaveCount(2);
  return id;
}

/**
 * Open the editor of a task from its row, "Buy paint" by default.
 * @param {import('@playwright/test').Page} page the page
 * @param {string} [name] the task description
 * @returns {Promise<import('@playwright/test').Locator>} the editor panel
 */
async function openEditor(page, name = 'Buy paint') {
  await page.locator('.task-row', { hasText: name }).locator('.task-row__open').click();
  const panel = page.locator('[data-editor-slot] .editor-panel');
  await expect(panel).toBeVisible();
  await expect(panel.getByLabel('Description')).toHaveValue(name);
  return panel;
}

test.describe('History of a daily kcal task', () => {
  test.use({ timezoneId: 'UTC' });

  for (const viewport of [{ width: 390, height: 844 }, { width: 1280, height: 900 }]) {
    test(`shows how each day reached its total, with undone entries left out, at ${viewport.width} px`, async ({ page }) => {
      const problems = watch(page);
      await page.setViewportSize(viewport);
      // Day 1 is Wednesday 25 November 2026; the task logs three entries and undoes one.
      await page.clock.install({ time: new Date('2026-11-25T07:00:00Z') });
      const id = await seed(page);
      // Each step edits the rules, logs an entry, or logs one and undoes it, through a broadcasting store.
      const store = (steps) => page.evaluate(async ([taskId, list]) => {
        const { openStore } = await import('/js/store/db.js');
        const opened = await openStore({ broadcast: true });
        for (const [op, input] of list) {
          if (op === 'rules') {
            await opened.updateRules(taskId, input);
          }
          else {
            const { event } = await opened.logEntry(taskId, input);
            if (op === 'log-undo') {
              await opened.undoLog(taskId, event.id);
            }
          }
        }
        opened.close();
      }, [id, steps]);
      await store([['rules', { 'goal-direction': 'at-most', 'goal-measure': 'amount', 'goal-target': 1600, 'goal-unit': 'kcal',
        'recurrence-unit': 'day', 'recurrence-interval': 1, timezone: 'UTC' }], ['log', { amount: 900, label: 'Breakfast' }]]);
      await page.clock.fastForward(5 * 3_600_000);
      await store([['log', { amount: 700, label: 'Lunch' }]]);
      await page.clock.fastForward(3 * 3_600_000);
      await store([['log-undo', { amount: 300, label: 'Cake' }]]);
      // Day 2: the limit rises to 1,800 kcal, and one entry follows.
      await page.clock.fastForward(18 * 3_600_000);
      await store([['rules', { 'goal-target': 1800 }]]);
      await page.clock.fastForward(3.5 * 3_600_000);
      await store([['log', { amount: 640, label: 'Pasta salad\nand an apple' }]]);
      // Day 3, Friday 27 November.
      await page.clock.fastForward(22 * 3_600_000);
      await page.reload();
      const panel = await openEditor(page);
      await showTab(panel, 'History');
      if (process.env.HISTORY_SCREENSHOTS) {
        await panel.locator('[data-history="summary"]').waitFor();
        await page.screenshot({ path: `${process.env.HISTORY_SCREENSHOTS}/history-${viewport.width}.png`, fullPage: true });
      }
      const occurrences = panel.locator('[data-history="occurrences"] > li');
      await expect(occurrences).toHaveCount(3);
      await expect(panel.locator('[data-history="events"]')).toHaveCount(0);
      await expect(panel.locator('[data-history="summary"]')).toContainText('Entries3');
      const first = panel.locator('[data-occurrence="1"]');
      const second = panel.locator('[data-occurrence="2"]');
      await expect(first.locator('.task-history__fold-status')).toHaveAttribute('title', 'Completed');
      await expect(first.locator('.task-history__fold-period')).toHaveText('25 Nov 2026');
      await expect(first.locator('.task-history__item-detail')).toHaveText('1,600 / max 1,600 kcal');
      // Day 1 also holds the rule edit that set the goal up.
      await expect(first.locator('.task-history__fold-counts')).toHaveText('2 entries · 1 change');
      await expect(second.locator('.task-history__fold-counts')).toHaveText('1 entry · 1 change');
      await expect(first.locator('details')).not.toHaveAttribute('open', '');
      await first.locator('summary').click();
      await expect(first.locator('[data-record="entry"]')).toHaveCount(2);
      await expect(first.locator('[data-record="entry"] .record__text')).toHaveText(['700 kcal', '900 kcal']);
      await expect(first.locator('[data-record="entry"] .record__time')).toHaveText(['12:00 · You', '07:00 · You']);
      await expect(first.locator('[data-record="entry"] .record__comment')).toHaveText(['Lunch', 'Breakfast']);
      await second.locator('summary').click();
      await expect(second.locator('[data-record="change"] .record__text')).toHaveText('Goal: max 1,600 kcal → max 1,800 kcal');
      await expect(second.locator('[data-record="entry"] .record__comment')).toHaveText('Pasta salad\nand an apple');
      if (process.env.HISTORY_SCREENSHOTS) {
        await page.screenshot({ path: `${process.env.HISTORY_SCREENSHOTS}/history-open-${viewport.width}.png`, fullPage: true });
        await first.scrollIntoViewIfNeeded();
        await page.screenshot({ path: `${process.env.HISTORY_SCREENSHOTS}/history-day-one-${viewport.width}.png` });
      }

      // Each record puts its contents under its time line, indented; records sit further apart than their lines.
      const entry = first.locator('[data-record="entry"]').first();
      await expectStackedBelow(entry.locator('.record__time'), entry.locator('.record__text'), { label: 'entry value under its time' });
      // The indent is padding, so compare where the text itself starts.
      const indent = await entry.evaluate((item) => {
        const left = (selector) => {
          const range = document.createRange();
          range.selectNodeContents(item.querySelector(selector));
          return range.getBoundingClientRect().left;
        };
        return left('.record__text') - left('.record__time');
      });
      expect(indent, 'entry value indented').toBeGreaterThanOrEqual(8);
      await expectCloserThan(entry.locator('.record__text'), entry.locator('.record__comment'), first.locator('[data-record="entry"]').nth(1),
        { label: 'entry lines closer than entries' });
      // The status icon sits on the head's text line, and the head's parts share their top edge.
      const head = first.locator('.task-history__fold-head');
      await expectTopAligned(head.locator('.task-history__item-number'), head.locator('.task-history__fold-period'), { label: 'number and period' });
      const [icon, number] = await Promise.all([head.locator('.task-history__fold-status svg').boundingBox(), head.locator('.task-history__item-number').boundingBox()]);
      expect(Math.abs((icon.y + icon.height / 2) - (number.y + number.height / 2)), 'status icon centered on the head line').toBeLessThanOrEqual(2);
      // The chevron ends at the item's right edge, like the list rules.
      await expectRightAligned(first.locator('.task-history__fold-icon'), first, { label: 'chevron and item edge' });
      expect(await panel.locator('.editor-panel__body').evaluate((element) => element.scrollWidth - element.clientWidth)).toBe(0);
      expect(problems).toEqual([]);
    });
  }
});

test('shows status in the heading and pins the tab band', async ({ page }) => {
  await seed(page);
  const panel = await openEditor(page);
  await expect(panel.locator('[data-part="heading"] use')).toHaveAttribute('href', /status-/);
  await expect(panel.locator('[data-tab="status"] .task-editor__status')).toHaveCount(0);
  await expect(panel.getByRole('tablist', { name: 'Task sections' })).toHaveCSS('position', 'sticky');
  await showTab(panel, 'Notes');
  await panel.getByRole('textbox', { name: 'Add or search notes' }).fill('A note');
  await panel.getByRole('button', { name: 'Add note' }).click();
  await expect(panel.locator('.note time')).toHaveText(/^Today, \d{2}:\d{2}$/);
  await expect(panel.locator('.note time')).toHaveAttribute('title', /\d{4}.*\d{2}:\d{2}/);
});

/**
 * Select a tab of the open editor by a click.
 * @param {import('@playwright/test').Locator} panel the editor panel
 * @param {'Status'|'Notes'|'Configuration'|'History'} name the tab
 */
async function showTab(panel, name) {
  const tab = panel.getByRole('tablist', { name: 'Task sections' }).getByRole('tab', { name });
  await tab.click();
  await expect(tab).toHaveAttribute('aria-selected', 'true');
}

for (const width of [390, 1280]) {
  test(`returns focus to the note field after adding at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await seed(page);
    const panel = await openEditor(page);
    await showTab(panel, 'Notes');
    const note = panel.getByRole('textbox', { name: 'Add or search notes' });
    await note.fill('A note');
    await panel.getByRole('button', { name: 'Add note' }).click();
    await expect(note).toBeFocused();
  });
}

/**
 * Choose an option of a segmented control by a click on its label, since the radios themselves are visually hidden.
 * @param {import('@playwright/test').Locator} panel the editor panel
 * @param {string} name the option label
 */
async function pick(panel, name) {
  const section = ['Check', 'At least', 'At most'].includes(name) ? 'goal' : 'recurrence';
  await panel.locator(`[data-section="${section}"] select`).first().selectOption({ label: name });
}
/**
 * Click Save on the bar of the Configuration draft, which commits every changed Configuration field (T0450).
 * @param {import('@playwright/test').Locator} panel the editor panel
 * @returns {Promise<void>} resolves once clicked
 */
const saveDraft = (panel) => panel.locator('[data-part="config-actions"]').getByRole('button', { name: 'Save', exact: true }).click();
/**
 * Set the goal to at least a number of checks on Configuration, which also shows the Target field.
 * @param {import('@playwright/test').Locator} panel the editor panel
 * @param {string} count the number of checks
 * @returns {Promise<import('@playwright/test').Locator>} the Target field
 */
async function setTarget(panel, count) {
  await showTab(panel, 'Configuration');
  await pick(panel, 'At least');
  const target = panel.getByRole('textbox', { name: 'Target', exact: true });
  await target.fill(count);
  await saveDraft(panel);
  return target;
}

test('shows no partial editor while the first task read waits, and leaves the focus that the user moved', async ({ page }) => {
  const problems = watch(page);
  await page.route('**/js/views/task-editor.js', async (route) => {
    const response = await route.fetch();
    const source = (await response.text()).replace('const next = await store.getTask(taskId);',
      'const next = await store.getTask(taskId); await window.firstTaskReadGate;');
    await route.fulfill({ response, body: source });
  });
  await page.addInitScript(() => {
    window.firstTaskReadGate = new Promise((resolve) => {
      window.releaseFirstTaskRead = resolve;
    });
  });
  await seed(page);
  await page.locator('.task-row', { hasText: 'Buy paint' }).locator('.task-row__open').click();
  const panel = page.locator('[data-editor-slot] .editor-panel:not(.editor-panel--skeleton)');
  await expect(page.locator('[data-editor-slot] .editor-panel--skeleton')).toBeVisible();
  await expect(panel).toHaveCount(0);
  const add = page.getByLabel('Search or add a task');
  await add.focus();
  await page.evaluate(() => window.releaseFirstTaskRead());
  await expect(panel.getByLabel('Description')).toHaveValue('Buy paint');
  await expect(panel.getByRole('tab', { name: 'Status' })).toHaveAttribute('aria-selected', 'true');
  await expect(add).toBeFocused();
  expect(problems).toEqual([]);
});

for (const width of [390, 1280]) {
  test(`Configuration has one divider between sections at ${width} px`, async ({ page }) => {
    const problems = watch(page);
    await page.setViewportSize({ width, height: 900 });
    expect((await page.goto('/')).status()).toBe(200);
    await seed(page);
    const panel = await openEditor(page);
    await showTab(panel, 'Configuration');
    const config = panel.locator('[data-tab="configuration"][role="tabpanel"]');
    if (process.env.DIVIDER_SCREENSHOTS) {
      for (const theme of ['light', 'dark']) {
        await page.evaluate((value) => {
          document.documentElement.dataset.theme = value;
        }, theme);
        await page.screenshot({ path: `${process.env.DIVIDER_SCREENSHOTS}/${width}-${theme}.png` });
      }
    }
    for (const name of ['description', 'lists', 'goal', 'recurrence']) {
      const section = config.locator(`[data-section="${name}"]`);
      expect(await section.evaluate((element) => {
        const style = getComputedStyle(element);
        return { border: style.borderBottomWidth, next: element.nextElementSibling?.tagName };
      })).toEqual({ border: '1px', next: 'DIV' });
    }
    expect(problems).toEqual([]);
  });
}

for (const viewport of [COMPACT, WIDE]) {
  test(`the editor splits into Status, Notes, Configuration, and History tabs, edits a field on each, and deletes from Configuration at ${viewport.width} px`, async ({ page }) => {
    const problems = watch(page);
    await page.setViewportSize(viewport);
    await seed(page);
    const panel = await openEditor(page);
    const tabs = panel.getByRole('tablist', { name: 'Task sections' });
    const tab = (name) => tabs.getByRole('tab', { name });
    await expect(tabs.getByRole('tab')).toHaveText(['Status', 'Notes', 'Configuration', 'History']);
    await expect(tab('Status')).toHaveAttribute('aria-selected', 'true');
    await expect(tab('Status')).toBeFocused();
    expect(await tabs.evaluate((list) => list.scrollWidth <= list.clientWidth)).toBe(true);

    // Status: the status, progress, and the actions that no log derives, with no status buttons and no Cancel.
    await expect(panel.locator('.task-editor__heading-status')).toHaveText('To do');
    await expect(panel.locator('[data-part="progress-box"]')).toBeVisible();
    await expect(panel.getByLabel('Description')).toBeHidden();
    await expect(panel.getByRole('button', { name: 'Cancelled', exact: true })).toHaveCount(0);
    await expect(panel.getByRole('button', { name: 'Check off', exact: true })).toBeVisible();
    await panel.getByRole('button', { name: 'Mark started', exact: true }).click();
    await expect(panel.locator('.task-editor__heading-status')).toHaveText('In progress');

    // Notes by keyboard: the arrow keys move between the tabs; the add field also searches the notes.
    await tab('Status').focus();
    await page.keyboard.press('ArrowRight');
    await expect(tab('Notes')).toBeFocused();
    await expect(tab('Notes')).toHaveAttribute('aria-selected', 'true');
    const field = panel.getByRole('textbox', { name: 'Add or search notes' });
    await expect(field).toHaveAttribute('placeholder', 'Add or search notes');
    for (const text of ['Two coats.', 'Matte white.']) {
      await field.fill(text);
      await panel.getByRole('button', { name: 'Add note' }).click();
      await expect(field).toHaveValue('');
    }
    await field.fill('matte');
    await expect(panel.locator('.note .note__text')).toHaveText(['Matte white.']);
    await field.fill('');
    await expect(panel.locator('.note')).toHaveCount(2);

    // Configuration: Description, Lists, Goal, Recurrence, Time window, then the Danger zone, with rules between.
    await tab('Notes').focus();
    await page.keyboard.press('ArrowRight');
    await expect(tab('Configuration')).toBeFocused();
    await expect(panel.locator('.task-editor__heading-status')).toBeVisible();
    const tops = await Promise.all([
      panel.getByLabel('Description'), panel.getByRole('combobox', { name: 'Add to list' }), panel.getByLabel('Goal', { exact: true }),
      panel.getByLabel('Recurrence', { exact: true }), panel.getByLabel('Due date', { exact: true }), panel.getByRole('button', { name: 'Cancel task' }),
      panel.getByRole('button', { name: 'Delete task' }),
    ].map(async (control) => (await control.boundingBox()).y));
    expect(tops).toEqual([...tops].sort((a, b) => a - b));
    await expect(panel.locator('[role="tabpanel"]:not([hidden]) hr')).toHaveCount(1);
    await panel.getByLabel('Description').fill('Buy blue paint');
    await panel.getByLabel('Description').blur();
    await expect(page.locator('.task-row', { hasText: 'Buy blue paint' })).toHaveCount(0);
    await pick(panel, 'At least');
    const target = panel.getByRole('textbox', { name: 'Target', exact: true });
    await target.fill('3');
    await saveDraft(panel);
    const row = page.locator('.task-row', { hasText: 'Buy blue paint' });
    await expect(row).toHaveCount(1);
    await expect(row).toHaveAttribute('data-status', 'in-progress');
    await expect(row.locator('.task-row__count')).toHaveText('0/3');

    // History: Details, then History; the history loads when its tab first shows.
    await page.keyboard.press('Escape');
    await expect(panel).toHaveCount(0);
    await row.locator('.task-row__open').click();
    const reopened = page.locator('[data-editor-slot] .editor-panel');
    await expect(reopened.getByLabel('Description')).toHaveValue('Buy blue paint');
    await expect(reopened.getByRole('tab', { name: 'Status' })).toHaveAttribute('aria-selected', 'true');
    await showTab(reopened, 'History');
    await expect(reopened.locator('[data-history="occurrences"] [data-record="change"]').first()).toContainText('Goal: at least 1 check → at least 3 checks');
    await reopened.getByRole('button', { name: 'Refresh', exact: true }).click();
    await expect(reopened.locator('[data-history="occurrences"] > li').first()).toContainText('0 of 3');
    await expect(reopened.locator('[data-history="summary"]')).toContainText('Created');

    // Delete task sits in the Danger zone at the bottom of Configuration, closes the editor, and offers Undo.
    await showTab(reopened, 'Configuration');
    await reopened.getByRole('button', { name: 'Delete task' }).click();
    await expect(reopened).toHaveCount(0);
    await expect(page.locator('.toast', { hasText: 'Task moved to the recycle bin.' })).toBeVisible();
    await expect(row).toHaveCount(0);
    const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
    expect(scrollWidth).toBeLessThanOrEqual(viewport.width);
    expect(problems).toEqual([]);
  });
}

for (const viewport of [COMPACT, WIDE]) {
  test(`the editor opens from a row on Status with focus on its tab, and Escape returns to the row at ${viewport.width} px`, async ({ page }) => {
    const problems = watch(page);
    await page.setViewportSize(viewport);
    await seed(page);
    const panel = await openEditor(page);
    await expect(panel.getByRole('tab', { name: 'Status' })).toBeFocused();
    const box = await panel.boundingBox();
    if (viewport === WIDE) {
      expect(box.x).toBeGreaterThan(viewport.width / 2);
    }
    else {
      expect(box.width).toBeGreaterThan(viewport.width - 2);
    }
    await page.keyboard.press('Escape');
    await expect(page).toHaveURL(/#\/tasks$/);
    await expect(panel).toHaveCount(0);
    await expect(page.locator('.task-row', { hasText: 'Buy paint' }).locator('.task-row__open')).toBeFocused();
    const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
    expect(scrollWidth).toBeLessThanOrEqual(viewport.width);
    expect(problems).toEqual([]);
  });
}

/**
 * Measure the shown tab in whole pixels: its edges, each labeled field, and the right edges of the named elements.
 * @param {import('@playwright/test').Locator} panel the editor panel
 * @param {string[]} selectors elements that must end at the right edge; the first shown match of each is measured
 * @returns {Promise<{left: number, right: number, overflow: number, ends: object, fields: object[]}>} the measures
 */
function measureColumns(panel, selectors) {
  return panel.evaluate((element, wanted) => {
    const tab = element.querySelector('[role="tabpanel"]:not([hidden])');
    const box = (node) => node.getBoundingClientRect();
    const shown = (node) => box(node).width > 1 && box(node).height > 1;
    const edge = box(tab);
    const ends = Object.fromEntries(wanted.map((selector) => {
      const node = [...tab.querySelectorAll(selector)].find(shown);
      return [selector, node ? Math.round(box(node).right) : null];
    }));
    // A label is a field's own label, or the heading or legend that names a segmented control or the list chips.
    const pairs = [...tab.querySelectorAll('.field')].filter(shown)
      .map((field) => [field.querySelector(':scope > .field__label:not(.field__label--hidden)'), field.querySelector(':scope > .field__control')])
      .concat([['window', '[data-part="overdue"] .segmented__options']]
        .map(([name, control]) => {
          const section = tab.querySelector(`[data-section="${name}"]`);
          const label = section?.querySelector(name === 'window' ? '[data-part="overdue"] legend' : ':scope > .editor-panel__section-title');
          return [label, section?.querySelector(control)];
        }));
    // A word that the label column is too narrow for would continue on the next line.
    const wholeWords = (label) => [...label.firstChild.textContent.matchAll(/\S+/g)].every((word) => {
      const range = document.createRange();
      range.setStart(label.firstChild, word.index);
      range.setEnd(label.firstChild, word.index + word[0].length);
      return range.getClientRects().length === 1;
    });
    const fields = pairs.filter(([label, control]) => label && control && shown(label) && shown(control)).map(([label, control]) => ({
      name: label.textContent, wholeWords: wholeWords(label), labelLeft: Math.round(box(label).left), labelRight: Math.round(box(label).right),
      beside: box(label).top < box(control).bottom && box(label).bottom > box(control).top,
      left: Math.round(box(control).left), right: Math.round(box(control).right),
    }));
    const body = element.querySelector('.editor-panel__body');
    return { left: Math.round(edge.left), right: Math.round(edge.right), overflow: body.scrollWidth - body.clientWidth, ends, fields };
  }, selectors);
}

/**
 * Expect every labeled field of the shown tab to have its label on the left and its control in one right-hand column,
 * and every named element to end at the right edge of the panel.
 * @param {import('@playwright/test').Locator} panel the editor panel
 * @param {string[]} names the labels the tab must show
 * @param {string[]} selectors elements that must end at the right edge
 */
async function expectColumns(panel, names, selectors) {
  const { left, right, overflow, ends, fields } = await measureColumns(panel, selectors);
  expect(overflow).toBe(0);
  expect(ends).toEqual(Object.fromEntries(selectors.map((selector) => [selector, right])));
  expect(fields.map((field) => field.name).sort()).toEqual([...names].sort());
  for (const field of fields) {
    expect(field, field.name).toMatchObject({ labelLeft: left, wholeWords: true, beside: true, right });
    expect(field.labelRight, field.name).toBeLessThanOrEqual(field.left);
  }
  expect(new Set(fields.map((field) => field.left)).size).toBeLessThanOrEqual(1);
}

for (const [width, viewport, panelRem] of [['compact', COMPACT, null], ['wide', WIDE, null], ['narrowest wide panel', WIDE, 20]]) {
  test(`the editor shows labels on the left and fields and buttons in a right-hand column, ${width}`, async ({ page }) => {
    const problems = watch(page);
    await page.setViewportSize(viewport);
    if (panelRem) {
      await page.addInitScript((rem) => localStorage.setItem('todos.view.panels', JSON.stringify({ editor: rem })), panelRem);
    }
    await seed(page);
    const panel = await openEditor(page);

    await showTab(panel, 'Configuration');
    await pick(panel, 'At least');
    await panel.getByRole('textbox', { name: 'Target', exact: true }).fill('4');
    await panel.getByRole('combobox', { name: 'Add to list' }).fill('Home');
    await panel.getByRole('combobox', { name: 'Add to list' }).press('Enter');
    await expect(panel.locator('.chip-list .chip')).toHaveCount(1);
    await panel.getByLabel('Due date', { exact: true }).fill('2031-05-04');
    await panel.getByLabel('Due time', { exact: true }).focus();
    await panel.getByRole('textbox', { name: 'Target', exact: true }).focus();
    await expect(panel.getByRole('group', { name: 'When overdue' })).toBeVisible();
    await saveDraft(panel);
    await expect(panel.locator('[data-part="config-actions"]')).toBeHidden();
    await expectColumns(panel, ['Description', 'Add to list', 'Goal', 'Measure', 'Target', 'Recurrence', 'Starts', 'Due date', 'Due time', 'When overdue'],
      ['.combo-box .field__control', '[data-section="window"] .button', '[data-action="cancel-task"] ~ button']);

    await pick(panel, 'Month');
    await saveDraft(panel);
    await expect(panel.getByLabel('Timezone')).toBeVisible();
    await expectColumns(panel, ['Description', 'Add to list', 'Goal', 'Measure', 'Target', 'Recurrence', 'Every', 'Ends on', 'Ends after', 'Timezone', 'Starts'],
      ['[data-action="cancel-task"] ~ button']);

    await showTab(panel, 'Status');
    await panel.getByRole('button', { name: 'Add entry', exact: true }).click();
    const addBox = panel.locator('[data-part="add-entry"]');
    await expect(addBox.getByRole('group', { name: 'Time spent' })).toBeVisible();
    await expect(addBox.getByLabel('Counts as one')).toBeChecked();
    const duration = addBox.getByRole('group', { name: 'Time spent' });
    await duration.getByLabel('Hours', { exact: true }).fill('1');
    await duration.getByLabel('Minutes', { exact: true }).fill('30');
    await addBox.getByLabel('Comment').fill('A walk');
    await addBox.getByRole('button', { name: 'Log', exact: true }).click();
    await expect(panel.locator('.task-editor__entries > li')).toHaveCount(1);
    await expect(addBox).toHaveCount(0);
    const entry = await measureColumns(panel, ['.task-editor__entries [data-action="remove-entry"] svg']);
    expect(entry.ends).toEqual({ '.task-editor__entries [data-action="remove-entry"] svg': entry.right });
    const entryGeometry = await panel.locator('.task-editor__entries > li').evaluate((item) => {
      const box = (selector) => item.querySelector(selector).getBoundingClientRect();
      return {
        entriesWidth: item.parentElement.getBoundingClientRect().width,
        time: box('time'),
        value: box('.entry__value'),
        comment: box('.entry__comment'),
        icon: box('[data-action="remove-entry"] svg'),
      };
    });
    if (entryGeometry.entriesWidth < 576) {
      expect(entryGeometry.value.top).toBeGreaterThanOrEqual(entryGeometry.time.bottom - 1);
      expect(Math.abs(entryGeometry.value.left - entryGeometry.time.left)).toBeLessThanOrEqual(2);
    }
    else {
      expect(Math.abs(entryGeometry.value.top - entryGeometry.time.top)).toBeLessThanOrEqual(2);
    }
    expect(Math.abs(entryGeometry.comment.left - entryGeometry.value.left)).toBeLessThanOrEqual(2);
    expect(entryGeometry.comment.top - entryGeometry.value.bottom).toBeLessThan(8);
    expect(Math.abs(entryGeometry.icon.right - entry.right)).toBeLessThanOrEqual(2);

    await showTab(panel, 'Notes');
    await expectColumns(panel, [], ['.note-thread__actions > .button']);

    await showTab(panel, 'History');
    await expect(panel.locator('.task-history__summary .button[data-action="history"]')).toBeVisible();
    expect(await panel.locator('.editor-panel__body').evaluate((element) => element.scrollWidth - element.clientWidth)).toBe(0);
    expect(problems).toEqual([]);
  });
}

for (const [label, width, panelRem] of [['390 px', 390, null], ['1280 px', 1280, null], ['1280 px wide panel', 1280, 40]]) {
  test(`Status entries use the shared time/body/Remove row layout with aligned columns and optical edge at ${label}`, async ({ page }) => {
    const problems = watch(page);
    await page.clock.install({ time: new Date('2026-11-25T12:30:00Z') });
    await page.setViewportSize({ width, height: 900 });
    if (panelRem) {
      await page.addInitScript((rem) => localStorage.setItem('todos.view.panels', JSON.stringify({ editor: rem })), panelRem);
    }
    await page.goto('/#/tasks');
    await expect(page.locator('html[data-shell="ready"]')).toHaveCount(1);
    const id = await page.evaluate(async () => {
      const { openStore } = await import('/js/store/db.js');
      const store = await openStore({ broadcast: true });
      const task = await store.createTask({ description: 'Calories' });
      await store.updateRules(task.id, { 'goal-direction': 'at-most', 'goal-measure': 'amount', 'goal-target': 1600, 'goal-unit': 'kcal', 'recurrence-unit': 'day', 'recurrence-interval': 1, timezone: 'UTC' });
      await store.logEntry(task.id, { amount: 640, label: 'Lunch: pasta salad and an apple, with a long comment that wraps in a narrow panel' });
      store.close();
      return task.id;
    });
    await page.goto(`/#/tasks/${id}`);
    const panel = page.locator('[data-editor-slot] .editor-panel');
    const progressBox = panel.locator('[data-part="progress-box"]');
    const entriesList = panel.locator('[data-part="entries"]');
    const status = entriesList.locator('> li').first();
    await expect(status).toBeVisible();
    const entriesBox = await entriesList.boundingBox();
    await expectLeftAligned(progressBox, status.locator('.entry__time'), { label: `${label}: time column left edge` });
    if (entriesBox.width < 576) {
      await expectStackedBelow(status.locator('.entry__time'), status.locator('.entry__body'), { label: `${label}: body stacked below time` });
      await expectLeftAligned(status.locator('.entry__time'), status.locator('.entry__value'), { label: `${label}: time and value share left edge` });
    }
    else {
      await expectTopAligned(status.locator('.entry__time'), status.locator('.entry__body'), { label: `${label}: time and body top edge` });
    }
    await expectLeftAligned(status.locator('.entry__value'), status.locator('.entry__comment'), { label: `${label}: value and comment left edge` });
    await expectRightAligned(progressBox, status.locator('[data-action="remove-entry"] svg'), { label: `${label}: remove icon optical right edge` });
    const button = await status.locator('[data-action="remove-entry"] svg').boundingBox();
    const timeLine = await status.locator('.entry__time').boundingBox();
    expect(Math.abs(button.y + button.height / 2 - (timeLine.y + timeLine.height / 2)), `${label}: remove button centered on line 1`).toBeLessThanOrEqual(2);
    const textRight = await status.locator('.entry__comment').evaluate((node) => node.getBoundingClientRect().right);
    expect(textRight, `${label}: comment clear of the remove button`).toBeLessThanOrEqual(button.x + 0.5);
    expect(problems).toEqual([]);
  });
}

for (const width of [390, 1280]) {
  test(`the header names the task in one line over its status, beside Close, at ${width} px (TSK-23)`, async ({ page }) => {
    const problems = watch(page);
    await page.setViewportSize({ width, height: 800 });
    await page.goto('/#/tasks');
    await expect(page.locator('html[data-shell="ready"]')).toHaveCount(1);
    const description = 'Calories: stay under the daily limit, and log every meal and snack with its portion right after eating';
    const id = await page.evaluate(async (text) => {
      const { openStore } = await import('/js/store/db.js');
      const store = await openStore({ broadcast: true });
      const task = await store.createTask({ description: text, 'lifecycle-rules': { 'goal-target': 1 } });
      store.close();
      return task.id;
    }, description);
    await page.goto(`/#/tasks/${id}`);
    const panel = page.locator('[data-editor-slot] .editor-panel');
    const header = panel.locator('.editor-panel__header');
    const text = header.locator('.task-editor__heading-text');
    const status = header.locator('.task-editor__heading-status');
    const close = header.getByRole('button', { name: 'Close the task editor' });
    const band = panel.getByRole('tablist', { name: 'Task sections' });
    await expect(band).toBeVisible();
    if (process.env.HEADER_SCREENSHOTS) {
      await page.screenshot({ path: `${process.env.HEADER_SCREENSHOTS}-${width}.png` });
    }
    await expect(panel).toHaveAccessibleName(description);
    await expect(header.locator('.editor-panel__title')).toHaveCount(0);
    await expect(header.locator('[data-part="heading"]')).toHaveAttribute('title', description);
    await expect(status).toHaveText('To do');
    const line = await text.evaluate((node) => {
      const range = node.ownerDocument.createRange();
      range.selectNodeContents(node);
      const rects = [...range.getClientRects()];
      return { lines: new Set(rects.map((rect) => Math.round(rect.y))).size, y: rects[0].y, height: rects[0].height, cut: node.scrollWidth > node.clientWidth };
    });
    expect(line.lines, 'one line').toBe(1);
    expect(line.cut, 'an ellipsis').toBe(true);
    const button = await close.boundingBox();
    expect(Math.abs(line.y + line.height / 2 - (button.y + button.height / 2)), 'centered on Close').toBeLessThanOrEqual(2);
    await expectStackedBelow(text, status, { label: 'status under the description' });
    await expectStackedBelow(status, band, { label: 'tabs under the status words' });
    expect((await header.boundingBox()).height, 'header height').toBeLessThanOrEqual(80);
    const [icon, tab] = await Promise.all([header.locator('.task-editor__heading-line > .icon').boundingBox(), band.getByRole('tab').first().boundingBox()]);
    expect(Math.abs(icon.x - tab.x), 'icon over the first tab').toBeLessThanOrEqual(17);
    expect(problems).toEqual([]);
  });
}

for (const [name, viewport] of [['narrow phone', { width: 360, height: 740 }], ['wide screen', WIDE]]) {
  test(`the description stays in the header while a long history scrolls, on a ${name}`, async ({ page }) => {
    const problems = watch(page);
    await page.setViewportSize(viewport);
    await page.goto('/#/tasks');
    await expect(page.locator('html[data-shell="ready"]')).toHaveCount(1);
    const description = 'Water the plants on the balcony and in the kitchen, and check whether the basil needs a bigger pot before the winter';
    const id = await page.evaluate(async (text) => {
      const { openStore } = await import('/js/store/db.js');
      const store = await openStore({ broadcast: true });
      const task = await store.createTask({ description: text, 'lifecycle-rules': { 'goal-target': 100 } });
      for (let number = 1; number <= 45; number += 1) {
        await store.logEntry(task.id, { checked: true, label: `Round ${number} with a label long enough to wrap in a narrow panel` });
      }
      store.close();
      return task.id;
    }, description);
    await page.goto(`/#/tasks/${id}`);
    const panel = page.locator('[data-editor-slot] .editor-panel');
    const heading = panel.locator('.editor-panel__header [data-part="heading"]');
    await expect(heading.locator('.task-editor__heading-text')).toHaveText(description);
    await showTab(panel, 'History');
    // The newest occurrence starts open, with all its entries.
    const events = panel.locator('[data-history="occurrences"] [data-record="entry"]');
    await expect(events).toHaveCount(45);
    await expect(panel.locator('[data-tab="history"] h3')).toHaveText(['Summary', 'Occurrences']);
    await events.last().scrollIntoViewIfNeeded();
    await expect(events.last()).toBeInViewport();
    await expect(heading).toBeInViewport({ ratio: 1 });
    const band = panel.getByRole('tablist', { name: 'Task sections' });
    await expect(band).toBeInViewport({ ratio: 1 });
    const [bandTop, bodyTop] = await Promise.all([band.evaluate((element) => element.getBoundingClientRect().top),
      panel.locator('.editor-panel__body').evaluate((element) => element.getBoundingClientRect().top)]);
    expect(Math.abs(bandTop - bodyTop)).toBeLessThan(2);
    expect(await panel.locator('.editor-panel__body').evaluate((element) => element.scrollWidth - element.clientWidth)).toBe(0);
    for (const table of ['occurrences']) {
      const [right, room] = await panel.locator(`[data-history="${table}"]`)
        .evaluate((element) => [element.getBoundingClientRect().right, element.closest('.task-history').getBoundingClientRect().right]);
      expect(right).toBeLessThanOrEqual(room + 0.5);
    }
    expect(problems).toEqual([]);
  });
}

test('a click on the row of the open task closes the editor, and another row switches it', async ({ page }) => {
  const problems = watch(page);
  await page.setViewportSize(WIDE);
  await seed(page);
  const panel = await openEditor(page);
  await page.locator('.task-row', { hasText: 'Book flights' }).locator('.task-row__open').click();
  await expect(panel.getByLabel('Description')).toHaveValue('Book flights');
  await page.locator('.task-row', { hasText: 'Book flights' }).locator('.task-row__open').click();
  await expect(page).toHaveURL(/#\/tasks$/);
  await expect(page.locator('[data-editor-slot] .editor-panel')).toHaveCount(0);
  expect(problems).toEqual([]);
});

test('every Configuration field waits for Save, and the saved changes survive a reload (TSK-1 to TSK-7)', async ({ page }) => {
  const problems = watch(page);
  await page.setViewportSize(WIDE);
  const id = await seed(page);
  const panel = await openEditor(page);
  await expect(panel.getByRole('button', { name: /save/i })).toHaveCount(0);
  await showTab(panel, 'Configuration');
  const description = panel.getByLabel('Description');
  await description.fill('');
  await description.blur();
  await expect(description).toHaveAttribute('aria-invalid', 'true');
  await expect(panel.getByText('Enter a description.')).toBeVisible();
  await description.fill('Buy blue paint');
  await description.blur();
  await expect(description).not.toHaveAttribute('aria-invalid', 'true');
  await expect(page.locator('.task-row__description', { hasText: 'Buy blue paint' })).toHaveCount(0);
  await showTab(panel, 'Status');
  await panel.getByRole('button', { name: 'Mark started', exact: true }).click();
  await showTab(panel, 'Configuration');
  await expect(description).toHaveValue('Buy blue paint');
  await expect(panel.getByRole('group', { name: 'When overdue' })).toBeHidden();
  await panel.getByLabel('Due date', { exact: true }).fill('2030-05-06');
  await panel.getByLabel('Due time', { exact: true }).fill('18:00');
  await panel.getByLabel('Due time', { exact: true }).blur();
  await expect(panel.getByRole('group', { name: 'When overdue' })).toBeVisible();
  await panel.getByText('Fail', { exact: true }).click();
  await saveDraft(panel);
  await expect(page.locator('.task-row', { hasText: 'Buy blue paint' })).toHaveAttribute('data-status', 'in-progress');
  // The save is asynchronous, so wait until it is stored; reloading earlier can drop it.
  await expect.poll(() => page.evaluate(async (taskId) => {
    const { openStore } = await import('/js/store/db.js');
    const store = await openStore();
    const task = await store.getTask(taskId);
    store.close();
    return task['lifecycle-rules']['overdue-handling'];
  }, id)).toBe('fail');
  await page.reload();
  await expect(panel.getByLabel('Description')).toHaveValue('Buy blue paint');
  await showTab(panel, 'Status');
  await expect(panel.locator('.task-editor__heading-status')).toHaveText('In progress');
  await expect(panel.getByRole('button', { name: 'Unmark started', exact: true })).toBeVisible();
  await showTab(panel, 'Configuration');
  await expect(panel.getByLabel('Due date', { exact: true })).toHaveValue('2030-05-06');
  await expect(panel.getByLabel('Due time', { exact: true })).toHaveValue('18:00');
  await expect(panel.getByLabel('Fail', { exact: true })).toBeChecked();
  await panel.getByRole('button', { name: 'Clear the due date' }).click();
  await expect(panel.getByLabel('Due date', { exact: true })).toHaveValue('');
  await expect(panel.getByRole('group', { name: 'When overdue' })).toBeHidden();
  await saveDraft(panel);
  await expect(panel.locator('[data-part="config-actions"]')).toBeHidden();
  expect(problems).toEqual([]);
});

test('a time target takes 60 or more minutes without hours and shows them as hours and minutes', async ({ page }) => {
  const problems = watch(page);
  await seed(page);
  await page.locator('.task-row', { hasText: 'Buy paint' }).locator('.task-row__open').click();
  const panel = page.locator('[data-editor-slot] .editor-panel');
  await showTab(panel, 'Configuration');
  await pick(panel, 'At least');
  await panel.getByLabel('Measure', { exact: true }).selectOption('time');
  const hours = panel.getByLabel('Hours', { exact: true });
  const minutes = panel.getByLabel('Minutes', { exact: true });
  await minutes.fill('135');
  await minutes.press('Tab');
  await expect(hours).toHaveValue('2');
  await expect(minutes).toHaveValue('15');
  await expect(minutes).not.toHaveAttribute('aria-invalid', 'true');
  await saveDraft(panel);
  await expect(panel.locator('[data-part="goal-line"]')).toContainText('2 h 15 min');
  expect(problems).toEqual([]);
});

for (const width of [390, 1280]) {
  test(`keeps the time target fields on one row while their error shows at ${width}px`, async ({ page }) => {
    const problems = watch(page);
    await page.setViewportSize({ width, height: 900 });
    await seed(page);
    const panel = await openEditor(page);
    await showTab(panel, 'Configuration');
    await pick(panel, 'At least');
    await panel.getByLabel('Measure', { exact: true }).selectOption('time');
    const group = panel.locator('[data-part="goal-time"]');
    const parts = group.locator('.duration-field__parts');
    const hours = group.getByLabel('Hours', { exact: true });
    const minutes = group.getByLabel('Minutes', { exact: true });
    const units = group.locator('.duration-field__unit');
    const error = group.locator('.field__error:visible');
    // 75 minutes beside hours fail on Minutes alone; hours below 0 can fail on both fields, which show one line.
    for (const [name, h, m] of [['minutes', '1', '75'], ['hours', '-1', '30']]) {
      await hours.fill(h);
      await minutes.fill(m);
      await minutes.press('Tab');
      await expect(minutes).toHaveAttribute('aria-invalid', 'true');
      await expect(minutes).toHaveAccessibleDescription(/Enter whole hours and minutes/);
      if (name === 'hours') {
        // Leaving Hours again checks it too, so both fields now hold the error.
        await hours.focus();
        await hours.blur();
        await expect(hours).toHaveAttribute('aria-invalid', 'true');
        await expect(hours).toHaveAccessibleDescription(/Enter whole hours and minutes/);
      }
      if (process.env.AFTER_SCREENSHOTS) {
        for (const theme of ['light', 'dark']) {
          await page.evaluate((value) => {
            document.documentElement.dataset.theme = value;
          }, theme);
          await group.scrollIntoViewIfNeeded();
          await page.screenshot({ path: `${process.env.AFTER_SCREENSHOTS}/after-${name}-${width}-${theme}.png` });
        }
      }
      for (const item of [units.first(), minutes, units.last()]) {
        await expectCenterAligned(hours, item);
      }
      await expectTopAligned(group.locator('.field__label').first(), hours);
      await expect(error).toHaveCount(1);
      await expect(error).toContainText('Enter whole hours and minutes');
      await expectStackedBelow(parts, error);
      await expectLeftAligned(parts, error);
      await expectRightAligned(parts, units.last());
      // T0453: the error starts where the hours text box starts, not at the column edge left of the pair.
      await expectTextStartAligned(error, hours, { label: 'time target error start' });
      await expectCloserThan(parts, error, panel.locator('[data-part="goal-line"]'));
    }
    await hours.fill('1');
    await minutes.fill('15');
    await saveDraft(panel);
    await expect(error).toHaveCount(0);
    await expect(panel.locator('[data-part="goal-line"]')).toContainText('1 h 15 min');
    expect(problems).toEqual([]);
  });
}

for (const width of [390, 1280]) {
  test(`the At most goal error starts where the goal choice text starts at ${width}px (T0453)`, async ({ page }) => {
    const problems = watch(page);
    await page.setViewportSize({ width, height: 900 });
    await seed(page);
    const panel = await openEditor(page);
    await showTab(panel, 'Configuration');
    await pick(panel, 'At most');
    await saveDraft(panel);
    const error = panel.locator('[data-part="goal-error"]');
    await expect(error).toHaveText('At most needs a due time or a recurrence.');
    await expectTextStartAligned(error, panel.locator('[data-section="goal"] select').first(), { label: 'goal error start' });
    // The goal line above it works as the Target field's hint, so it starts with the Target text too.
    await expectTextStartAligned(panel.locator('[data-part="goal-line"]'), panel.getByRole('textbox', { name: 'Target', exact: true }), { label: 'goal line start' });
    expect(problems).toEqual([]);
  });
}

for (const width of [390, 1280]) {
  test(`all Configuration fields form one draft with one Save and Cancel bar fixed to the panel bottom (T0450) at ${width}px`, async ({ page }) => {
    const problems = watch(page);
    await page.setViewportSize({ width, height: 900 });
    await seed(page);
    const panel = await openEditor(page);
    await showTab(panel, 'Configuration');
    const body = panel.locator('.editor-panel__body');
    const bar = panel.locator('[data-part="config-actions"]');
    const cancel = bar.getByRole('button', { name: 'Cancel', exact: true });
    const save = bar.getByRole('button', { name: 'Save', exact: true });
    const goalLine = panel.locator('[data-part="goal-line"]');
    const target = panel.getByRole('textbox', { name: 'Target', exact: true });
    const every = panel.getByLabel('Every', { exact: true });
    const description = panel.getByLabel('Description');
    await expect(bar).toBeHidden();
    await expect(panel.getByRole('button', { name: 'Save', exact: true })).toHaveCount(0);

    // One draft: Description, Goal, and Recurrence change; the hints follow the draft, and nothing is stored yet.
    await description.fill('Buy blue paint');
    await pick(panel, 'At least');
    await target.fill('4');
    await pick(panel, 'Week');
    await every.fill('2');
    await expect(goalLine).toHaveText('Each week succeeds at 4 checks or more.');
    await expect(panel.locator('[data-part="window-note"]')).toHaveText('Each week ends the window, so Due hides.');
    await expect(page.locator('.task-row', { hasText: 'Buy blue paint' })).toHaveCount(0);
    await expect(panel.locator('.task-editor__heading-text')).toHaveText('Buy paint');
    await expect(bar).toBeVisible();

    // The bar stays at the bottom of the panel while the tab scrolls: Cancel, secondary, then Save, primary.
    for (const position of ['top', 'bottom']) {
      await body.evaluate((element, where) => element.scrollTo(0, where === 'top' ? 0 : element.scrollHeight), position);
      const [barBox, bodyBox] = await Promise.all([bar.boundingBox(), body.boundingBox()]);
      expect(Math.abs(barBox.y + barBox.height - (bodyBox.y + bodyBox.height)), position).toBeLessThanOrEqual(2);
      await expect(save).toBeInViewport();
    }
    await expect(cancel).toHaveClass('button button--secondary');
    await expect(save).toHaveClass('button');
    await expectTopAligned(cancel, save);
    expect((await cancel.boundingBox()).x).toBeLessThan((await save.boundingBox()).x);
    await expectRightAligned(save, description);
    await expectRightAligned(save, panel.getByLabel('Goal', { exact: true }));
    // The two buttons sit closer to each other than the bar's top edge sits to the content above it.
    const [cancelBox, saveBox, barBox] = await Promise.all([cancel.boundingBox(), save.boundingBox(), bar.boundingBox()]);
    expect(saveBox.x - (cancelBox.x + cancelBox.width)).toBeLessThan(barBox.width / 4);
    if (process.env.SCREENSHOTS) {
      for (const theme of ['light', 'dark']) {
        await page.evaluate((value) => {
          document.documentElement.dataset.theme = value;
        }, theme);
        await body.evaluate((element) => element.scrollTo(0, 0));
        await page.screenshot({ path: `${process.env.SCREENSHOTS}-${width}-${theme}-top.png` });
        await body.evaluate((element) => element.scrollTo(0, element.scrollHeight));
        await page.screenshot({ path: `${process.env.SCREENSHOTS}-${width}-${theme}-bottom.png` });
      }
      await page.evaluate(() => delete document.documentElement.dataset.theme);
    }

    // Other tabs keep the draft and hide the bar.
    await showTab(panel, 'Status');
    await expect(bar).toBeHidden();
    await showTab(panel, 'Configuration');
    await expect(target).toHaveValue('4');
    await expect(bar).toBeVisible();

    // Escape in a changed field restores that field only; Escape elsewhere asks first.
    await every.fill('5');
    await every.press('Escape');
    await expect(every).toHaveValue('2');
    await expect(bar).toBeVisible();
    await expect(panel).toBeVisible();
    await panel.getByLabel('Goal', { exact: true }).press('Escape');
    const dialog = page.getByRole('dialog', { name: 'Discard changes?' });
    await expect(dialog).toBeVisible();
    await dialog.getByRole('button', { name: 'Keep editing' }).click();
    await expect(dialog).toHaveCount(0);

    // Save stores every change at once and hides the bar; focus returns to the field focused before.
    await every.focus();
    await save.click();
    await expect(bar).toBeHidden();
    await expect(every).toBeFocused();
    await expect(page.locator('.task-row', { hasText: 'Buy blue paint' })).toHaveCount(1);
    await expect(panel.locator('.task-editor__heading-text')).toHaveText('Buy blue paint');

    // Cancel restores every field; closing with changes asks, and Discard drops them.
    await target.fill('9');
    await description.fill('Buy red paint');
    await cancel.click();
    await expect(target).toHaveValue('4');
    await expect(description).toHaveValue('Buy blue paint');
    await expect(bar).toBeHidden();
    await target.fill('7');
    const close = panel.getByRole('button', { name: 'Close the task editor' });
    await close.click();
    await expect(dialog).toBeVisible();
    await dialog.getByRole('button', { name: 'Keep editing' }).click();
    await expect(target).toHaveValue('7');
    await close.click();
    await dialog.getByRole('button', { name: 'Discard' }).click();
    await expect(panel).toHaveCount(0);

    // The saved draft survives a reload; the discarded target does not.
    await page.reload();
    const reopened = await openEditor(page, 'Buy blue paint');
    await showTab(reopened, 'Configuration');
    await expect(reopened.getByRole('textbox', { name: 'Target', exact: true })).toHaveValue('4');
    await expect(reopened.getByLabel('Recurrence', { exact: true })).toHaveValue('week');
    await expect(reopened.getByLabel('Every', { exact: true })).toHaveValue('2');
    await reopened.getByRole('button', { name: 'Close the task editor' }).click();
    await expect(page.getByRole('dialog')).toHaveCount(0);
    await expect(reopened).toHaveCount(0);
    expect(problems).toEqual([]);
  });
}

test('ticks a target-3 task to 3/3 and edits its deadline through the lifecycle rules in local mode', async ({ page }) => {
  const problems = watch(page);
  await page.setViewportSize(WIDE);
  const id = await seed(page);
  const panel = await openEditor(page);
  await setTarget(panel, '3');
  await showTab(panel, 'Status');
  const row = page.locator('.task-row', { hasText: 'Buy paint' });
  await expect(row.locator('.task-row__count')).toHaveText('0/3');
  for (const done of [1, 2]) {
    await row.getByRole('button', { name: `Tick Buy paint, ${done - 1} of 3 done` }).click();
    await expect(row.locator('.task-row__count')).toHaveText(`${done}/3`);
  }
  await expect(row).toHaveAttribute('data-status', 'in-progress');
  await expect(panel.locator('.task-editor__heading-status')).toHaveText('In progress');
  await expect(panel.locator('[data-part="progress"]')).toContainText('2 / 3');
  // The third tick reaches the target; the default filter of every status keeps the row, now completed.
  await row.getByRole('button', { name: 'Tick Buy paint, 2 of 3 done' }).click();
  await expect(row).toHaveAttribute('data-status', 'completed');
  await expect(panel.locator('.task-editor__heading-status')).toHaveText('Completed');
  await expect(panel.locator('[data-part="progress"]')).toContainText('3 / 3');
  await expect(panel.locator('[data-part="meter"]')).toHaveAttribute('data-color', 'green');

  await showTab(panel, 'Configuration');
  await panel.getByLabel('Due date', { exact: true }).fill('2030-05-06');
  await panel.getByLabel('Due time', { exact: true }).fill('18:00');
  await panel.getByLabel('Due time', { exact: true }).blur();
  await saveDraft(panel);
  const due = new Date(2030, 4, 6, 18, 0).toISOString();
  const read = () => page.evaluate(async (taskId) => {
    const { openStore } = await import('/js/store/db.js');
    const store = await openStore();
    const task = await store.getTask(taskId);
    const events = await store.eventsOfTask(taskId);
    store.close();
    return {
      rules: task['lifecycle-rules'], occurrence: task['current-occurrence'], events: events.map((event) => event.type),
    };
  }, id);
  await expect.poll(async () => (await read()).rules['due-time']).toBe(due);
  const stored = await read();
  expect(stored.rules['goal-target']).toBe(3);
  expect(stored.occurrence).toMatchObject({ 'goal-target': 3, progress: 3, status: 'completed', 'due-time': due });
  // The local history keeps each rule edit as the service does: the target, then the deadline.
  expect(stored.events).toEqual(['create', 'edit-lifecycle-rules', 'log', 'log', 'log', 'edit-lifecycle-rules']);
  await page.reload();
  await showTab(panel, 'Status');
  await expect(panel.locator('.task-editor__heading-status')).toHaveText('Completed');
  await showTab(panel, 'Configuration');
  await expect(panel.getByRole('textbox', { name: 'Target', exact: true })).toHaveValue('3');
  await expect(panel.getByLabel('Due date', { exact: true })).toHaveValue('2030-05-06');
  expect(problems).toEqual([]);
});

test('Log one increments a target-3 task without a stepper, Remove undoes entries, and Mark started toggles the start', async ({ page }) => {
  const problems = watch(page);
  await page.setViewportSize(WIDE);
  await seed(page);
  const panel = await openEditor(page);
  await setTarget(panel, '3');
  await showTab(panel, 'Status');
  const line = panel.locator('.task-editor__heading-status');
  const logOne = panel.getByRole('button', { name: 'Log one', exact: true });
  await expect(panel.locator('.task-editor__stepper')).toHaveCount(0);
  await expect(panel.getByRole('button', { name: 'Check off', exact: true })).toBeHidden();
  await expect(logOne).toBeVisible();
  await expect(line).toHaveText('To do');
  for (const done of [1, 2]) {
    await logOne.click();
    await expect(panel.locator('[data-part="progress"]')).toContainText(`${done} / 3`);
  }
  await expect(line).toHaveText('In progress');
  await expect(panel.locator('[data-part="entries"] > li')).toHaveCount(2);
  await expect(panel.getByRole('button', { name: 'Unmark started' })).toBeHidden();
  // Remove both entries via Select bulk removal, then confirm Mark started / Unmark started work again.
  await panel.getByRole('button', { name: 'Select', exact: true }).click();
  for (const checkbox of await panel.locator('[data-part="entries"] .entry__pick').all()) {
    await checkbox.check();
  }
  await panel.getByRole('button', { name: 'Remove 2 entries', exact: true }).click();
  await expect(panel.locator('[data-part="progress"]')).toContainText('0 / 3');
  await expect(line).toHaveText('To do');
  await panel.getByRole('button', { name: 'Mark started' }).click();
  await expect(line).toHaveText('In progress');
  await panel.getByRole('button', { name: 'Unmark started' }).click();
  await expect(line).toHaveText('To do');
  expect(problems).toEqual([]);
});

for (const width of [390, 1280]) {
  test(`Status actions log one on a 3-a-week task and mark a done to-do not done by pointer and keyboard at ${width} px`, async ({ page }) => {
    const problems = watch(page);
    await page.setViewportSize({ width, height: 844 });
    expect((await page.goto('/#/tasks')).status()).toBe(200);
    await expect(page.locator('html[data-shell="ready"]')).toHaveCount(1);
    const { runId, todoId } = await page.evaluate(async () => {
      const { openStore } = await import('/js/store/db.js');
      const store = await openStore({ broadcast: true });
      const run = await store.createTask({ description: 'Run 3 times a week' });
      await store.updateRules(run.id, {
        'goal-direction': 'at-least',
        'goal-measure': 'checks',
        'goal-target': 3,
        'recurrence-unit': 'week',
        'recurrence-interval': 1,
        timezone: 'UTC',
      });
      const todo = await store.createTask({ description: 'Water the plants' });
      store.close();
      return { runId: run.id, todoId: todo.id };
    });

    // 1. 3-a-week Times task: Log one + Mark started right-aligned under progress box, no stepper, no previous period.
    await page.goto(`/#/tasks/${runId}`);
    const panel = page.locator('[data-editor-slot] .editor-panel');
    const progressBox = panel.locator('[data-part="progress-box"]');
    const markStarted = panel.getByRole('button', { name: 'Mark started', exact: true });
    const logOne = panel.getByRole('button', { name: 'Log one', exact: true });
    await expect(logOne).toBeVisible();
    await expect(markStarted).toBeVisible();
    await expect(panel.locator('.task-editor__stepper')).toHaveCount(0);
    await expect(panel.locator('[data-action="previous-period"]')).toHaveCount(0);
    await expect(panel.getByRole('button', { name: 'Check off', exact: true })).toBeHidden();
    await expectStackedBelow(progressBox, logOne, { minGap: 8, label: `${width}px: Log one below progress box` });
    await expectRightAligned(progressBox, logOne, { label: `${width}px: Log one right-aligned with progress box` });
    await expectCenterAligned(markStarted, logOne, { label: `${width}px: Mark started and Log one center-aligned` });

    // Pointer click logs first check; keyboard Enter logs second check.
    await logOne.click();
    await expect(panel.locator('[data-part="progress"]')).toContainText('1 / 3');
    await expect(markStarted).toBeHidden();
    await logOne.focus();
    await page.keyboard.press('Enter');
    await expect(panel.locator('[data-part="progress"]')).toContainText('2 / 3');
    await expect(panel.locator('[data-part="entries"] > li')).toHaveCount(2);

    // 2. "At least 1" Times task: Check off -> done -> Mark not done -> Undo toast restores done.
    await page.goto(`/#/tasks/${todoId}`);
    const checkOff = panel.getByRole('button', { name: 'Check off', exact: true });
    const markNotDone = panel.getByRole('button', { name: 'Mark not done', exact: true });
    await expect(checkOff).toBeVisible();
    await expect(markStarted).toBeVisible();
    await expect(markNotDone).toBeHidden();
    await expectCenterAligned(markStarted, checkOff, { label: `${width}px: Mark started and Check off center-aligned` });
    await expectRightAligned(progressBox, checkOff, { label: `${width}px: Check off right-aligned with progress box` });

    await checkOff.click();
    await expect(panel.locator('.task-editor__heading-status')).toHaveText('Completed');
    await expect(checkOff).toBeHidden();
    await expect(markNotDone).toBeVisible();
    await expectStackedBelow(progressBox, markNotDone, { minGap: 8, label: `${width}px: Mark not done below progress box` });
    await expectRightAligned(progressBox, markNotDone, { label: `${width}px: Mark not done right-aligned with progress box` });

    // Keyboard activation of Mark not done marks not done, moves focus to status line, and shows Undo toast.
    await markNotDone.focus();
    await page.keyboard.press('Enter');
    await expect(panel.locator('.task-editor__heading-status')).toHaveText('To do');
    await expect(markNotDone).toBeHidden();
    await expect(checkOff).toBeVisible();
    await expect(panel.locator('.task-editor__status')).toBeFocused();
    const toast = page.locator('.toast', { hasText: 'Marked Water the plants not done.' });
    await expect(toast).toBeVisible();
    await toast.getByRole('button', { name: 'Undo' }).click();
    await expect(panel.locator('.task-editor__heading-status')).toHaveText('Completed');
    await expect(markNotDone).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0);
    expect(problems).toEqual([]);
  });
}

test('logs kcal past an at-most limit, sees the orange box, undoes the entry, and sees it clear (TSK-21, TSK-22)', async ({ page }) => {
  const problems = watch(page);
  await page.setViewportSize(WIDE);
  await seed(page);
  const panel = await openEditor(page);
  await showTab(panel, 'Configuration');
  const dueDate = panel.getByLabel('Due date', { exact: true });
  await dueDate.fill('2030-05-06');
  await panel.getByLabel('Due time', { exact: true }).fill('18:00');
  await panel.getByLabel('Due time', { exact: true }).blur();
  // The due time and the At most goal it allows commit together in one draft.
  await pick(panel, 'At most');
  await panel.getByLabel('Measure').selectOption('amount');
  const target = panel.getByRole('textbox', { name: 'Target', exact: true });
  await target.fill('1600');
  const unit = panel.getByLabel('Unit', { exact: true });
  await unit.fill('kcal');
  await saveDraft(panel);
  await expect(panel.locator('[data-part="goal-line"]')).toContainText('kcal or less.');

  await showTab(panel, 'Status');
  const box = panel.locator('[data-part="progress-box"]');
  const log = async (amount, label) => {
    await panel.getByRole('button', { name: 'Add entry', exact: true }).click();
    const box = panel.locator('[data-part="add-entry"]');
    await box.getByLabel(/^Amount/).fill(amount);
    const comment = box.getByLabel('Comment', { exact: true });
    const [first, second] = label.split('\n');
    await comment.fill(first);
    if (second) {
      await comment.press('Shift+Enter');
      await comment.pressSequentially(second);
    }
    await box.getByRole('button', { name: 'Log', exact: true }).click();
  };
  const commentText = `Lunch\nSecond line ${'with a longer comment '.repeat(5).trim()}`;
  await log('1500', commentText);
  if (process.env.T0326_CAPTURE) {
    await panel.locator('[data-part="entries"]').scrollIntoViewIfNeeded();
    await panel.screenshot({ path: `${process.env.T0326_CAPTURE}/after-log.png` });
    for (const width of [390, 1440]) {
      for (const theme of ['light', 'dark']) {
        await page.setViewportSize({ width, height: 900 });
        await page.emulateMedia({ colorScheme: theme });
        await panel.screenshot({ path: `${process.env.T0326_CAPTURE}/after-${theme}-${width}.png` });
      }
    }
    await page.setViewportSize(WIDE);
    await page.emulateMedia({ colorScheme: 'light' });
  }
  await expect(panel.locator('.task-editor__entries .entry__comment').first()).toHaveText(commentText);
  await expect(panel.locator('.task-editor__entries .entry__comment').first()).toHaveCSS('white-space', 'pre-line');
  await expect(box).toHaveAttribute('data-state', 'normal');
  await expect(panel.locator('[data-part="meter"]')).toHaveAttribute('data-color', 'orange');
  await log('220', 'Pizza');
  await expect(box).toHaveAttribute('data-state', 'over');
  await expect(box).toContainText('120 kcal over the limit');
  await expect(panel.locator('.task-editor__heading-status')).toHaveText('In progress, not on track');
  await expect(panel.locator('[data-part="entries"] > li')).toHaveText([/220 kcal[\s\S]*Pizza/, /1,500 kcal[\s\S]*Lunch[\s\S]*Second line/]);
  await expect(panel.locator('[data-part="progress"]')).toContainText('1,720 / max 1,600 kcal');
  await expect(panel.locator('[data-part="entries-total"]')).toHaveCount(0);

  const pizza = panel.locator('[data-part="entries"] > li', { hasText: 'Pizza' });
  const taskRow = page.locator('.task-row', { hasText: 'Buy paint' });
  await expect(taskRow).toContainText('1,720');
  await expect(taskRow).toHaveAttribute('data-track', 'over-limit');
  const originalTime = await pizza.locator('time').getAttribute('datetime');
  await pizza.getByRole('button', { name: /^Remove/ }).click();
  await expect(taskRow).toContainText('1,500');
  await expect(taskRow).not.toContainText('120 over');
  await expect(taskRow).not.toHaveAttribute('data-track', 'over-limit');
  await page.locator('.toast', { hasText: 'Removed 220 kcal.' }).getByRole('button', { name: 'Undo' }).click();
  await expect(taskRow).toContainText('1,720');
  await expect(taskRow).toHaveAttribute('data-track', 'over-limit');
  await expect(pizza.locator('time')).toHaveAttribute('datetime', originalTime);
  await pizza.getByRole('button', { name: /^Remove/ }).click();
  await page.locator('.toast', { hasText: 'Removed 220 kcal.' }).dispatchEvent('keydown', { key: 'Escape', bubbles: false });
  await expect(box).toHaveAttribute('data-state', 'normal');
  await expect(panel.locator('[data-part="progress"]')).toContainText('1,500 / max 1,600 kcal');
  await expect(panel.locator('.task-editor__heading-status')).toHaveText('In progress');
  await expect(panel.locator('[data-part="entries"] > li')).toHaveCount(1);

  await showTab(panel, 'History');
  const multiline = panel.locator('[data-record="entry"]', { hasText: 'Second line' }).locator('.record__comment');
  await expect(multiline).toHaveText(commentText);
  await expect(multiline).toHaveCSS('white-space', 'pre-line');
  // The undone entry never shows.
  await expect(panel.locator('[data-record="entry"]', { hasText: 'Pizza' })).toHaveCount(0);
  expect(problems).toEqual([]);
});

test('typing a due date by keyboard writes nothing until Save, not even once focus leaves the due fields', async ({ page }) => {
  const problems = watch(page);
  await page.setViewportSize(WIDE);
  const id = await seed(page);
  const panel = await openEditor(page);
  const stored = () => page.evaluate(async (taskId) => {
    const { openStore } = await import('/js/store/db.js');
    const store = await openStore();
    const task = await store.getTask(taskId);
    store.close();
    return task['lifecycle-rules']['due-time'];
  }, id);
  await showTab(panel, 'Configuration');
  const date = panel.getByLabel('Due date', { exact: true });
  await date.focus();
  await page.keyboard.type('11052026');
  // The time field's segments depend on the browser locale (an AM/PM segment in en-US), so fill it directly.
  await panel.getByLabel('Due time', { exact: true }).fill('09:30');
  await page.waitForTimeout(300);
  expect(await stored()).toBeNull();
  const [year, month, day] = (await date.inputValue()).split('-').map(Number);
  expect(year).toBe(2026);
  await panel.getByLabel('Description').focus();
  await page.waitForTimeout(300);
  expect(await stored()).toBeNull();
  await saveDraft(panel);
  const expected = await page.evaluate(([y, m, d]) => new Date(y, m - 1, d, 9, 30).toISOString(), [year, month, day]);
  await expect.poll(stored).toBe(expected);
  expect(problems).toEqual([]);
});

test('the Add to list box drafts adding the task to an existing list or a new one, and chips removing it, until Save (TSK-8)', async ({ page }) => {
  const problems = watch(page);
  await page.setViewportSize(WIDE);
  await seed(page);
  const panel = await openEditor(page);
  await showTab(panel, 'Configuration');
  const box = panel.getByRole('combobox', { name: 'Add to list' });
  await box.fill('ho');
  await expect(panel.getByRole('option', { name: 'Home' })).toBeVisible();
  await box.press('ArrowDown');
  await box.press('Enter');
  const chips = panel.locator('.chip-list .chip');
  await expect(chips).toHaveText(['Home']);
  await expect(box).toBeFocused();
  await box.fill('Garden');
  await panel.getByRole('option', { name: 'Create list "Garden"' }).click();
  await expect(chips).toHaveText(['Garden', 'Home']);
  const garden = page.locator('.app__sidebar .nav-item--list', { hasText: 'Garden' });
  await expect(garden).toHaveCount(0);
  await panel.getByRole('button', { name: 'Remove from Home' }).click();
  await expect(chips).toHaveText(['Garden']);
  await expect(box).toBeFocused();
  await saveDraft(panel);
  await expect(garden).toHaveCount(1);
  await expect(panel.locator('[data-part="config-actions"]')).toBeHidden();
  await page.reload();
  await showTab(panel, 'Configuration');
  await expect(panel.locator('.chip-list .chip')).toHaveText(['Garden']);
  expect(problems).toEqual([]);
});

test('a new note appears at the top, editing marks it edited, and deleting asks in place (NOT-1 to NOT-5)', async ({ page }) => {
  const problems = watch(page);
  await page.setViewportSize(WIDE);
  await seed(page);
  const panel = await openEditor(page);
  await showTab(panel, 'Notes');
  const field = panel.getByRole('textbox', { name: 'Add or search notes' });
  await field.fill('Two coats should be enough.');
  await panel.getByRole('button', { name: 'Add note' }).click();
  await expect(field).toHaveValue('');
  await field.fill('Get the matte white.');
  await panel.getByRole('button', { name: 'Add note' }).click();
  const notes = panel.locator('.note');
  await expect(notes.locator('.note__text')).toHaveText(['Get the matte white.', 'Two coats should be enough.']);
  await notes.first().getByRole('button', { name: /More actions for your note/ }).click();
  await page.getByRole('menuitem', { name: 'Edit' }).click();
  const edit = notes.first().getByRole('textbox', { name: 'Edit note' });
  await expect(edit).toBeFocused();
  await edit.fill('Get the matte white, not the gloss.');
  await notes.first().getByRole('button', { name: 'Save', exact: true }).click();
  await expect(notes.first().locator('.note__text')).toHaveText('Get the matte white, not the gloss.');
  await expect(notes.first().locator('.note__meta')).toContainText('edited');
  await expect(notes.nth(1).locator('.note__meta')).not.toContainText('edited');
  await notes.nth(1).getByRole('button', { name: /More actions for your note/ }).click();
  await page.getByRole('menuitem', { name: 'Delete' }).click();
  await expect(notes.nth(1).getByText('Delete this note?')).toBeVisible();
  await notes.nth(1).getByRole('button', { name: 'Delete', exact: true }).click();
  await expect(notes).toHaveCount(1);
  await page.reload();
  await showTab(panel, 'Notes');
  await expect(panel.locator('.note .note__text')).toHaveText(['Get the matte white, not the gloss.']);
  expect(problems).toEqual([]);
});

for (const width of [390, 1280]) {
  test(`a note edit commits with Save, cancels with Cancel or Escape, and asks before a dirty close (Rule 2) at ${width}px`, async ({ page }) => {
    const problems = watch(page);
    await page.setViewportSize({ width, height: 844 });
    await seed(page);
    const panel = await openEditor(page);
    await showTab(panel, 'Notes');
    await panel.getByRole('textbox', { name: 'Add or search notes' }).fill('Two coats should be enough.');
    await panel.getByRole('button', { name: 'Add note' }).click();
    const note = panel.locator('.note');
    const more = note.getByRole('button', { name: /More actions for your note/ });
    const edit = note.getByRole('textbox', { name: 'Edit note' });
    const link = note.getByRole('combobox', { name: 'Belongs to' });
    const cancel = note.getByRole('button', { name: 'Cancel' });
    const save = note.getByRole('button', { name: 'Save', exact: true });
    const openEdit = async () => {
      await more.click();
      await page.getByRole('menuitem', { name: 'Edit' }).click();
      await expect(edit).toBeFocused();
    };

    // Cancel is secondary and comes first; Save is primary, on one row below Belongs to, ending at its right edge.
    await openEdit();
    await expect(cancel).toHaveClass('button button--secondary');
    await expect(save).toHaveClass('button');
    await expectTopAligned(cancel, save);
    await expectRightAligned(save, link);
    await expectStackedBelow(link, save);
    expect((await cancel.boundingBox()).x).toBeLessThan((await save.boundingBox()).x);

    // Cancel and Escape, from the text or from Belongs to, leave the note as it was.
    await edit.fill('Three coats.');
    await cancel.click();
    await expect(note.locator('.note__text')).toHaveText('Two coats should be enough.');
    for (const control of [edit, link]) {
      await openEdit();
      await edit.fill('Three coats.');
      await control.focus();
      await control.press('Escape');
      await expect(edit).toHaveCount(0);
      await expect(more).toBeFocused();
      await expect(panel).toBeVisible();
    }
    await expect(note.locator('.note__text')).toHaveText('Two coats should be enough.');

    // Save, and Ctrl+Enter in the text, commit the edit.
    await openEdit();
    await edit.fill('Three coats.');
    await save.click();
    await expect(note.locator('.note__text')).toHaveText('Three coats.');
    await openEdit();
    await edit.fill('Four coats.');
    await edit.press('Control+Enter');
    await expect(note.locator('.note__text')).toHaveText('Four coats.');

    // Closing the panel with changes asks first; Keep editing keeps the draft, Discard closes.
    await openEdit();
    await edit.fill('Five coats.');
    const close = panel.getByRole('button', { name: 'Close the task editor' });
    await close.click();
    const dialog = page.getByRole('dialog', { name: 'Discard changes?' });
    await expect(dialog).toBeVisible();
    await dialog.getByRole('button', { name: 'Keep editing' }).click();
    await expect(dialog).toHaveCount(0);
    await expect(edit).toHaveValue('Five coats.');
    await close.click();
    await dialog.getByRole('button', { name: 'Discard' }).click();
    await expect(panel).toHaveCount(0);

    // An unchanged edit closes at once.
    const reopened = await openEditor(page);
    await showTab(reopened, 'Notes');
    await openEdit();
    await reopened.getByRole('button', { name: 'Close the task editor' }).click();
    await expect(page.getByRole('dialog')).toHaveCount(0);
    await expect(reopened).toHaveCount(0);
    expect(problems).toEqual([]);
  });
}

for (const width of [390, 1280]) {
  test(`Escape restores a changed field in the editors and Settings, and closes or asks only from an unchanged one (Rule 1) at ${width}px`, async ({ page }) => {
    const problems = watch(page);
    await page.setViewportSize({ width, height: 844 });
    await seed(page);
    let panel = await openEditor(page);
    await showTab(panel, 'Configuration');

    // Escape in a changed field puts back its on-focus value and keeps the panel and the focus; nothing saves.
    const description = panel.getByLabel('Description');
    await description.fill('Buy blue paint');
    await description.press('Escape');
    await expect(description).toHaveValue('Buy paint');
    await expect(description).toBeFocused();
    const date = panel.getByRole('textbox', { name: 'Due date' });
    await date.fill('2026-12-01');
    await date.press('Escape');
    await expect(date).toHaveValue('');
    await expect(panel).toBeVisible();

    // Escape in an unchanged field closes an unchanged panel at once.
    await date.press('Escape');
    await expect(page.getByRole('dialog')).toHaveCount(0);
    await expect(panel).toHaveCount(0);
    await expect(page.locator('.task-row', { hasText: 'Buy paint' })).toHaveCount(1);
    panel = await openEditor(page);
    await showTab(panel, 'Configuration');
    await expect(panel.getByRole('textbox', { name: 'Due date' })).toHaveValue('');

    // With a note edit holding changes, the Escape that closes asks "Discard changes?" first.
    await showTab(panel, 'Notes');
    await panel.getByRole('textbox', { name: 'Add or search notes' }).fill('Two coats.');
    await panel.getByRole('button', { name: 'Add note' }).click();
    await panel.locator('.note').getByRole('button', { name: /More actions for your note/ }).click();
    await page.getByRole('menuitem', { name: 'Edit' }).click();
    await panel.locator('.note').getByRole('textbox', { name: 'Edit note' }).fill('Three coats.');
    const notesTab = panel.getByRole('tablist', { name: 'Task sections' }).getByRole('tab', { name: 'Notes' });
    await notesTab.focus();
    await notesTab.press('Escape');
    const dialog = page.getByRole('dialog', { name: 'Discard changes?' });
    await expect(dialog).toBeVisible();
    await dialog.getByRole('button', { name: 'Discard' }).click();
    await expect(panel).toHaveCount(0);

    // The list editor and Settings restore the same way.
    const homeId = await page.evaluate(async () => {
      const { openStore } = await import('/js/store/db.js');
      const store = await openStore({ broadcast: true });
      const [home] = await store.listLists();
      store.close();
      return home.id;
    });
    await page.goto(`/#/lists/${homeId}`);
    await page.getByRole('button', { name: /^[^:]+ actions$/ }).click();
    await page.getByRole('menuitem', { name: 'Edit list' }).click();
    panel = page.locator('[data-editor-slot] .editor-panel');
    const name = panel.getByRole('textbox', { name: 'Name' });
    await expect(name).toHaveValue('Home');
    await name.fill('House');
    await name.press('Escape');
    await expect(name).toHaveValue('Home');
    await expect(panel).toBeVisible();
    await name.press('Escape');
    await expect(panel).toHaveCount(0);
    await expect(page.locator('.app__sidebar .nav-item--list .nav-item__label')).toHaveText(['Home']);

    await page.goto('/#/settings');
    const url = page.getByRole('textbox', { name: 'Server URL' });
    await expect(url).toHaveValue('https://todos.pellicciotta.com');
    await url.fill('https://todos.example.com');
    await url.press('Escape');
    await expect(url).toHaveValue('https://todos.pellicciotta.com');
    await url.blur();
    await page.reload();
    await expect(page.getByRole('textbox', { name: 'Server URL' })).toHaveValue('https://todos.pellicciotta.com');
    expect(problems).toEqual([]);
  });
}

test('Delete task moves it to the recycle bin with an Undo toast, and a deleted task opens read-only (TSK-11, BIN-6)', async ({ page }) => {
  const problems = watch(page);
  await page.setViewportSize(WIDE);
  const id = await seed(page);
  const panel = await openEditor(page);
  await showTab(panel, 'Configuration');
  await panel.getByRole('button', { name: 'Delete task' }).click();
  await expect(panel).toHaveCount(0);
  await expect(page.locator('.task-row', { hasText: 'Buy paint' })).toHaveCount(0);
  await page.locator('.toast', { hasText: 'Task moved to the recycle bin.' }).getByRole('button', { name: 'Undo' }).click();
  const again = await openEditor(page);
  await showTab(again, 'Configuration');
  await again.getByRole('button', { name: 'Delete task' }).click();
  await expect(page.locator('.task-row', { hasText: 'Buy paint' })).toHaveCount(0);
  await page.goto(`/#/tasks/${id}`);
  await expect(panel.getByText('This task is in the recycle bin.')).toBeVisible();
  await expect(panel.getByRole('button', { name: 'Restore' })).toBeFocused();
  await expect(panel.getByLabel('Description')).toBeDisabled();
  await showTab(panel, 'Configuration');
  await expect(panel.getByLabel('Due date', { exact: true })).toBeDisabled();
  await expect(panel.getByRole('button', { name: 'Delete task' })).toHaveCount(0);
  await panel.getByRole('button', { name: 'Restore' }).click();
  // Restoring returns to Status and focuses its tab.
  await expect(panel.getByRole('tab', { name: 'Status' })).toBeFocused();
  await expect(panel.getByLabel('Description')).toBeEnabled();
  await expect(page.locator('.task-row', { hasText: 'Buy paint' })).toHaveCount(1);
  await page.goto('/#/tasks/no-such-task');
  await expect(page.locator('.toast', { hasText: 'That task was not found.' })).toBeVisible();
  await expect(page).toHaveURL(/#\/tasks$/);
  expect(problems).toEqual([]);
});

test('a weekly at-most kcal goal with a start time saves as lifecycle rules and survives a reload (TSK-15, TSK-16, TSK-20)', async ({ page }) => {
  const problems = watch(page);
  await page.setViewportSize(WIDE);
  const id = await seed(page);
  const panel = await openEditor(page);
  await showTab(panel, 'Configuration');
  await pick(panel, 'At most');
  await saveDraft(panel);
  await expect(panel.getByText('At most needs a due time or a recurrence.')).toBeVisible();
  await pick(panel, 'Year');
  await pick(panel, 'Week');
  await saveDraft(panel);
  await pick(panel, 'At most');
  await panel.getByLabel('Measure').selectOption('amount');
  const target = panel.getByRole('textbox', { name: 'Target', exact: true });
  await target.fill('1600.5');
  const unit = panel.getByLabel('Unit', { exact: true });
  await unit.fill('kcal');
  await saveDraft(panel);
  const start = panel.getByLabel('Starts', { exact: true });
  await start.fill('2030-05-06T09:30');
  await start.blur();
  await saveDraft(panel);
  await expect(panel.locator('[data-part="goal-line"]')).toContainText('Each week succeeds at');
  await expect(panel.locator('[data-part="goal-line"]')).toContainText('kcal or less.');
  await expect(panel.getByLabel('Due date', { exact: true })).toBeHidden();
  const read = () => page.evaluate(async (taskId) => {
    const { openStore } = await import('/js/store/db.js');
    const store = await openStore();
    const task = await store.getTask(taskId);
    store.close();
    return task['lifecycle-rules'];
  }, id);
  await expect.poll(async () => (await read())['start-time']).toBe(new Date(2030, 4, 6, 9, 30).toISOString());
  expect(await read()).toMatchObject({
    'goal-direction': 'at-most', 'goal-measure': 'amount', 'goal-target': 1600.5, 'goal-unit': 'kcal', 'recurrence-unit': 'week',
  });
  await page.reload();
  const reopened = page.locator('[data-editor-slot] .editor-panel');
  await showTab(reopened, 'Configuration');
  await expect(reopened.getByLabel('Goal', { exact: true })).toHaveValue('at-most');
  await expect(reopened.getByLabel('Measure')).toHaveValue('amount');
  await expect(reopened.getByRole('textbox', { name: 'Target', exact: true })).toHaveValue('1600.5');
  await expect(reopened.getByLabel('Unit', { exact: true })).toHaveValue('kcal');
  await expect(reopened.getByLabel('Recurrence', { exact: true })).toHaveValue('week');
  await expect(reopened.getByLabel('Starts', { exact: true })).toHaveValue('2030-05-06T09:30');
  expect(problems).toEqual([]);
});

test('Cancel task cancels the task and Uncancel reopens it, from the Danger zone of Configuration', async ({ page }) => {
  const problems = watch(page);
  await page.setViewportSize(WIDE);
  await seed(page);
  const panel = await openEditor(page);
  const row = page.locator('.task-row', { hasText: 'Buy paint' });
  await showTab(panel, 'Configuration');
  await panel.getByRole('button', { name: 'Cancel task' }).click();
  await expect(row).toHaveAttribute('data-status', 'cancelled');
  await expect(panel.getByRole('button', { name: 'Uncancel' })).toBeEnabled();
  // Cancelled is gray in the row and in the editor header alike; red marks Failed only.
  const [rowColor, headerColor, muted] = await Promise.all([
    row.locator('.status-button > .icon').evaluate((node) => getComputedStyle(node).color),
    panel.locator('.editor-panel__header .task-editor__heading-line > .icon').evaluate((node) => getComputedStyle(node).color),
    page.locator('body').evaluate((node) => {
      const probe = node.appendChild(document.createElement('span'));
      probe.style.color = 'var(--color-text-muted)';
      const color = getComputedStyle(probe).color;
      probe.remove();
      return color;
    }),
  ]);
  expect(rowColor, 'row icon').toBe(muted);
  expect(headerColor, 'header icon').toBe(muted);
  await showTab(panel, 'Status');
  await expect(panel.getByText('Uncancel in Configuration.')).toBeVisible();
  await showTab(panel, 'Configuration');
  await panel.getByRole('button', { name: 'Uncancel' }).click();
  await expect(row).toHaveAttribute('data-status', 'ready');
  expect(problems).toEqual([]);
});

test.describe('recurring tasks in local mode', () => {
  test.use({ timezoneId: 'Europe/Brussels' });

  test('a weekly task ticked this week comes back as ready next week, and its history shows the roll-over', async ({ page }) => {
    const problems = watch(page);
    await page.setViewportSize(WIDE);
    // Wednesday 4 November 2026; the week ends on Monday 9 November, 00:00 in Brussels.
    await page.clock.install({ time: new Date('2026-11-04T10:00:00Z') });
    await seed(page);
    const panel = await openEditor(page);
    await showTab(panel, 'Configuration');
    await pick(panel, 'Week');
    await expect(panel.getByLabel('Timezone')).toHaveValue('Europe/Brussels');
    await saveDraft(panel);
    await expect(page.locator('.task-row', { hasText: 'Buy paint' }).locator('.task-row__repeat')).toHaveText('Weekly');
    await showTab(panel, 'Status');
    await panel.getByRole('button', { name: 'Check off', exact: true }).click();
    await expect(panel.locator('.task-editor__heading-status')).toHaveText('Completed');
    // Completed this week, the task stays completed until its next period.
    const row = page.locator('.task-row', { hasText: 'Buy paint' });
    await expect(row).toHaveAttribute('data-status', 'completed');
    await page.keyboard.press('Escape');
    await expect(panel).toHaveCount(0);
    // Into Monday 9 November, 09:00 in Brussels: the minute timer rolls the task over.
    await page.clock.fastForward(119 * 3_600_000);
    await expect(row).toHaveAttribute('data-status', 'ready');
    await page.reload();
    await expect(row).toHaveAttribute('data-status', 'ready');
    const reopened = await openEditor(page);
    await showTab(reopened, 'History');
    await expect(reopened.locator('[data-history="occurrences"] [data-occurrence]')).toHaveCount(2);
    await expect(reopened.locator('[data-history="occurrences"] [data-occurrence]').nth(1).locator('.task-history__fold-status')).toHaveAttribute('title', 'Completed');
    expect(problems).toEqual([]);
  });
});

test.describe('note links in local mode', () => {
  test.use({ timezoneId: 'UTC' });

  test('a note on a daily task shows on its occurrence in the history, and can be made global', async ({ page }) => {
    const problems = watch(page);
    await page.setViewportSize(WIDE);
    await page.clock.install({ time: new Date('2026-11-04T10:00:00Z') });
    await seed(page);
    const panel = await openEditor(page);
    await showTab(panel, 'Configuration');
    await pick(panel, 'Day');
    await saveDraft(panel);
    await expect(page.locator('.task-row', { hasText: 'Buy paint' }).locator('.task-row__repeat')).toHaveText('Daily');
    await showTab(panel, 'Notes');
    for (const text of ['Watered the roses.', 'Pruned the hedge.']) {
      await panel.getByRole('textbox', { name: 'Add or search notes' }).fill(text);
      await panel.getByRole('button', { name: 'Add note' }).click();
      // A note on the current occurrence needs no occurrence mark.
      await expect(panel.locator('.note', { hasText: text })).toBeVisible();
      await expect(panel.locator('.note', { hasText: text }).locator('.note__occurrence')).toHaveCount(0);
    }
    await showTab(panel, 'History');
    const firstOccurrence = panel.locator('[data-history="occurrences"] [data-occurrence="1"]');
    await expect(firstOccurrence.locator('[data-record="note"] .record__text')).toHaveText([/Pruned the hedge\./, /Watered the roses\./]);
    await showTab(panel, 'Notes');

    // While the note is edited its text sits in a field, so find it by its identifier.
    const rosesId = await panel.locator('.note', { hasText: 'Watered the roses.' }).getAttribute('data-note-id');
    const roses = panel.locator(`.note[data-note-id="${rosesId}"]`);
    await roses.getByRole('button', { name: /More actions for your note/ }).click();
    await roses.getByRole('menuitem', { name: 'Edit' }).click();
    const link = roses.getByLabel('Belongs to');
    await expect(link.locator('option:checked')).toContainText('#1');
    await link.focus();
    await page.keyboard.press('ArrowUp');
    await expect(link).toHaveValue('');
    await roses.getByRole('button', { name: 'Save', exact: true }).click();
    await expect(roses.locator('.note__occurrence')).toHaveCount(0);
    await expect(panel.locator('.note').first()).toContainText('Watered the roses.');
    await showTab(panel, 'History');
    await panel.getByRole('button', { name: 'Refresh', exact: true }).click();
    await expect(firstOccurrence.locator('[data-record="note"] .record__text')).toHaveText([/Pruned the hedge\./]);

    // The next day the task rolls over: the global note leads, and the note of the past day follows, marked with it.
    await page.keyboard.press('Escape');
    await page.clock.fastForward(24 * 3_600_000);
    await page.reload();
    const reopened = await openEditor(page);
    await showTab(reopened, 'Notes');
    await expect(reopened.locator('.note .note__text')).toHaveText(['Watered the roses.', 'Pruned the hedge.']);
    const hedge = reopened.locator('.note', { hasText: 'Pruned the hedge.' });
    await expect(hedge.locator('.note__occurrence')).toContainText('#1');
    await expect(hedge.getByRole('button', { name: /More actions for your note/ })).toBeVisible();
    await showTab(reopened, 'History');
    await expect(reopened.locator('[data-history="occurrences"] [data-occurrence="1"] [data-record="note"] .record__text')).toHaveText([/Pruned the hedge\./]);
    await expect(reopened.locator('[data-history="occurrences"] [data-occurrence="2"] [data-record="note"]')).toHaveCount(0);
    expect(problems).toEqual([]);
  });
});

for (const width of [390, 1280]) {
  test(`renders Markdown notes and clickable links in Notes and History without horizontal scroll at ${width} px (NOT-1, NOT-7)`, async ({ page }) => {
    const problems = watch(page);
    await page.setViewportSize({ width, height: 844 });
    await page.clock.install({ time: new Date('2026-11-04T10:00:00Z') });
    await seed(page);
    const panel = await openEditor(page);
    await showTab(panel, 'Configuration');
    await pick(panel, 'Day');
    await saveDraft(panel);
    await showTab(panel, 'Notes');

    const source = [
      '## Paint plan',
      'Use **matte** white, *two* coats, and `primer`.',
      '- Check [sample card](https://example.com/swatches)',
      '- Open [Settings](#/settings)',
      'Guide: https://example.com/very-long-paint-coverage-guide-with-extra-segments-for-wrapping-check/details.',
      'Shop at www.example.com/hardware!',
      '<script>alert(1)</script>',
    ].join('\n');

    const field = panel.getByRole('textbox', { name: 'Add or search notes' });
    await field.fill(source);
    await panel.getByRole('button', { name: 'Add note' }).click();
    await expect(field).toHaveValue('');

    const note = panel.locator('.note').first();
    const body = note.locator('.note__text');
    await expect(body.locator('h1, h2, h3, script, img')).toHaveCount(0);
    await expect(body.locator('p strong').first()).toHaveText('Paint plan');
    await expect(body.locator('em')).toHaveText('two');
    await expect(body.locator('code')).toHaveText('primer');
    await expect(body.locator('ul > li')).toHaveCount(2);
    await expect(body).toContainText('<script>alert(1)</script>');

    const links = body.locator('a');
    await expect(links).toHaveCount(4);
    await expect(links.nth(0)).toHaveText('sample card');
    await expect(links.nth(0)).toHaveAttribute('href', 'https://example.com/swatches');
    await expect(links.nth(0)).toHaveAttribute('target', '_blank');
    await expect(links.nth(0)).toHaveAttribute('rel', 'noopener noreferrer');
    await expect(links.nth(1)).toHaveText('Settings');
    await expect(links.nth(1)).toHaveAttribute('href', '#/settings');
    await expect(links.nth(1)).not.toHaveAttribute('target');
    await expect(links.nth(2)).toHaveAttribute('href', 'https://example.com/very-long-paint-coverage-guide-with-extra-segments-for-wrapping-check/details');
    await expect(links.nth(2)).toHaveAttribute('target', '_blank');
    await expect(links.nth(2)).toHaveAttribute('rel', 'noopener noreferrer');
    await expect(links.nth(3)).toHaveText('www.example.com/hardware');
    await expect(links.nth(3)).toHaveAttribute('href', 'https://www.example.com/hardware');
    await expect(links.nth(3)).toHaveAttribute('target', '_blank');
    await expect(links.nth(3)).toHaveAttribute('rel', 'noopener noreferrer');

    // Links are reachable by Tab with a visible focus ring.
    await installFocusIndicator(page);
    const more = note.getByRole('button', { name: /More actions for your note/ });
    await more.focus();
    await page.keyboard.press('Tab');
    await expect(links.nth(0)).toBeFocused();
    expect(await links.nth(0).evaluate((node) => window.focusIndicator(node)), 'link focus ring').toBe(true);

    // Layout and zero horizontal overflow on Notes.
    await expectStackedBelow(note.locator('.note__header'), body, { label: 'note body under its header' });
    await expectRightAligned(note, more.locator('svg'), { label: 'note More icon aligned to note edge', tolerance: 14 });
    expect(await panel.locator('.editor-panel__body').evaluate((el) => el.scrollWidth - el.clientWidth)).toBe(0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0);

    // Search matches the Markdown source text.
    await field.fill('**matte**');
    await expect(panel.locator('.note')).toHaveCount(1);
    await field.fill('');

    // Editing shows the raw Markdown source in a plain-text textarea.
    await more.click();
    await page.getByRole('menuitem', { name: 'Edit' }).click();
    const edit = note.getByRole('textbox', { name: 'Edit note' });
    await expect(edit).toHaveValue(source);
    await note.getByRole('button', { name: 'Cancel' }).click();

    // History renders the same Markdown note and clickable links without overflow.
    await showTab(panel, 'History');
    const historyNote = panel.locator('[data-history="occurrences"] [data-occurrence="1"] [data-record="note"] .record__text');
    await expect(historyNote.locator('h1, h2, h3, script, img')).toHaveCount(0);
    await expect(historyNote.locator('strong').first()).toHaveText('Paint plan');
    await expect(historyNote.locator('a')).toHaveCount(4);
    await expect(historyNote.locator('a').nth(3)).toHaveAttribute('href', 'https://www.example.com/hardware');
    expect(await panel.locator('.editor-panel__body').evaluate((el) => el.scrollWidth - el.clientWidth)).toBe(0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0);

    // Clicking an app-route link in a note follows it without starting an edit.
    await showTab(panel, 'Notes');
    await panel.locator('.note .note__text a', { hasText: 'Settings' }).click();
    await expect(page).toHaveURL(/#\/settings$/);
    await expect(page.locator('[data-role="edit"]')).toHaveCount(0);
    expect(problems).toEqual([]);
  });
}

test.describe('Status period navigation and Select (TSK-25)', () => {
  test.use({ timezoneId: 'UTC' });

  for (const viewport of [{ width: 390, height: 844 }, { width: 1280, height: 900 }]) {
    test(`navigates to yesterday, removes an entry and selected entries with Undo, and sees the verdict change at ${viewport.width} px`, async ({ page }) => {
      const problems = watch(page);
      await page.setViewportSize(viewport);
      await page.clock.install({ time: new Date('2026-11-15T09:00:00Z') });
      await page.goto('/#/tasks');
      await expect(page.locator('html[data-shell="ready"]')).toHaveCount(1);
      const id = await page.evaluate(async () => {
        const { openStore } = await import('/js/store/db.js');
        const store = await openStore({ broadcast: true });
        const task = await store.createTask({ description: 'Calories' });
        await store.updateRules(task.id, {
          'goal-direction': 'at-most', 'goal-measure': 'amount', 'goal-target': 1600, 'goal-unit': 'kcal',
          'recurrence-unit': 'day', 'recurrence-interval': 1, timezone: 'UTC',
        });
        await store.logEntry(task.id, { amount: 1400, label: 'Sunday meals' });
        store.close();
        return task.id;
      });
      // Day 2 (Mon 16 Nov): 3 entries totaling 1,720 kcal -> Failed; Day 3 (Tue 17 Nov): 2 entries totaling 1,220 kcal.
      for (const [hours, amount, label] of [
        [23, 580, 'Bread'], [4, 640, 'Pasta salad'], [6, 500, 'Pizza'],
        [16, 580, 'Oatmeal'], [3, 640, 'Salad'],
      ]) {
        await page.clock.fastForward(hours * 3_600_000);
        await page.evaluate(async ([taskId, value, text]) => {
          const { openStore } = await import('/js/store/db.js');
          const store = await openStore({ broadcast: true });
          await store.logEntry(taskId, { amount: value, label: text });
          store.close();
        }, [id, amount, label]);
      }

      await page.goto(`/#/tasks/${id}`);
      const panel = page.locator('[data-editor-slot] .editor-panel');
      const nav = panel.locator('[data-part="period-nav"]');
      const prev = nav.getByRole('button', { name: 'Previous period' });
      const next = nav.getByRole('button', { name: 'Next period' });
      const todayBtn = nav.getByRole('button', { name: 'Today', exact: true });
      const title = nav.locator('[data-part="period-title"]');
      const progressBox = panel.locator('[data-part="progress-box"]');
      const entriesHead = panel.locator('[data-part="entries-head"]');

      await expect(nav).toBeVisible();
      await expect(title).toHaveText('Today, Tue 17 Nov');
      await expect(prev).toBeEnabled();
      await expect(next).toBeDisabled();
      await expect(todayBtn).toBeHidden();
      await expect(panel.getByText(/^Total:/)).toHaveCount(0);

      // Geometry on Today: optical edges of ‹ and › align with progressBox, and controls share center line.
      await expectLeftAligned(progressBox, prev.locator('svg'), { label: 'prev chevron left edge' });
      await expectRightAligned(progressBox, next.locator('svg'), { label: 'next chevron right edge' });
      await expectCenterAligned(title, prev, { tolerance: 1, label: 'title and prev' });
      await expectCenterAligned(title, next, { tolerance: 1, label: 'title and next' });
      await expectCenterAligned(entriesHead.getByRole('heading', { name: 'Entries' }), entriesHead.getByRole('button', { name: 'Select', exact: true }),
        { tolerance: 1, label: 'Entries heading and Select' });

      // Navigate to yesterday (Mon 16 Nov) by pointer.
      await prev.click();
      await expect(title).toHaveText('Mon 16 Nov');
      await expect(next).toBeEnabled();
      await expect(todayBtn).toBeVisible();
      await expect(progressBox).toHaveAttribute('data-state', 'over');
      await expect(panel.locator('[data-part="progress"]')).toHaveText('1,720 / max 1,600 kcal · Failed');
      await expect(panel.locator('[data-part="next"]')).toHaveText('Ended 120 kcal over the limit.');
      const entries = panel.locator('[data-part="entries"] > li');
      await expect(entries).toHaveCount(3);
      await expect(entries).toHaveText([/500 kcal[\s\S]*Pizza/, /640 kcal[\s\S]*Pasta salad/, /580 kcal[\s\S]*Bread/]);

      // Geometry on Yesterday: Today right-aligns with progressBox, nav items share center line, entry columns and optical edges align.
      await expectLeftAligned(progressBox, prev.locator('svg'), { label: 'yesterday prev chevron left edge' });
      await expectRightAligned(progressBox, todayBtn, { label: 'Today button right edge' });
      await expectCenterAligned(todayBtn, prev, { tolerance: 1, label: 'Today and prev' });
      await expectCenterAligned(todayBtn, title, { tolerance: 1, label: 'Today and title' });
      await expectCenterAligned(todayBtn, next, { tolerance: 1, label: 'Today and next' });
      await expectLeftAligned(progressBox, entries.first().locator('.entry__time'), { label: 'yesterday time column left edge' });
      await expectLeftAligned(entries.first().locator('.entry__time'), entries.nth(1).locator('.entry__time'), { label: 'time column aligned across rows' });
      const entriesBox = await panel.locator('[data-part="entries"]').boundingBox();
      if (entriesBox.width < 576) {
        await expectStackedBelow(entries.first().locator('.entry__time'), entries.first().locator('.entry__body'), { label: 'body stacked below time' });
        await expectLeftAligned(entries.first().locator('.entry__time'), entries.first().locator('.entry__value'), { label: 'time and value share left edge' });
      }
      else {
        await expectTopAligned(entries.first().locator('.entry__time'), entries.first().locator('.entry__body'), { label: 'time and body top-aligned' });
      }
      await expectLeftAligned(entries.first().locator('.entry__value'), entries.first().locator('.entry__comment'), { label: 'value and comment share left edge' });
      await expectLeftAligned(entries.first().locator('.entry__value'), entries.nth(1).locator('.entry__value'), { label: 'value column aligned across rows' });
      await expectRightAligned(progressBox, entries.first().locator('[data-action="remove-entry"] svg'), { label: 'yesterday remove icon right edge' });
      await expectCloserThan(entries.first().locator('.entry__value'), entries.first().locator('.entry__comment'), entries.nth(1),
        { label: 'entry lines closer than sibling entries' });

      // Navigate to Sunday and back to Monday by keyboard.
      await prev.focus();
      await page.keyboard.press('Enter');
      await expect(title).toHaveText('Sun 15 Nov');
      await expect(prev).toBeDisabled();
      await expect(next).toBeFocused();
      await page.keyboard.press('Space');
      await expect(title).toHaveText('Mon 16 Nov');

      // Remove one entry on yesterday and see the verdict flip to Completed, then Undo.
      await entries.first().getByRole('button', { name: /^Remove/ }).click();
      await expect(panel.locator('[data-part="progress"]')).toHaveText('1,220 / max 1,600 kcal');
      await expect(progressBox).toHaveAttribute('data-state', 'normal');
      await expect(panel.locator('[data-part="next"]')).toHaveText('Completed: stayed within the limit.');
      await page.locator('.toast', { hasText: 'Removed 500 kcal.' }).getByRole('button', { name: 'Undo' }).click();
      await expect(panel.locator('[data-part="progress"]')).toHaveText('1,720 / max 1,600 kcal · Failed');
      await expect(entries).toHaveCount(3);

      // Use Select by keyboard and pointer to remove two entries at once.
      const selectBtn = entriesHead.getByRole('button', { name: 'Select', exact: true });
      await selectBtn.focus();
      await page.keyboard.press('Enter');
      const removeSelected = entriesHead.getByRole('button', { name: /^Remove/ });
      const doneBtn = entriesHead.getByRole('button', { name: 'Done', exact: true });
      await expect(removeSelected).toBeDisabled();
      await expect(doneBtn).toBeVisible();
      await expectCenterAligned(removeSelected, doneBtn, { tolerance: 1, label: 'Remove selected and Done' });
      const picks = panel.locator('[data-part="entries"] .entry__pick');
      await expect(picks).toHaveCount(3);
      await expectLeftAligned(progressBox, picks.first(), { label: 'select checkbox left edge' });
      await expectLeftAligned(entries.first().locator('.entry__value'), entries.nth(1).locator('.entry__value'), { label: 'select value column aligned' });
      await expect(picks.first()).toBeFocused();
      await page.keyboard.press('Space');
      await picks.nth(1).check();
      await expect(removeSelected).toHaveText('Remove 2 entries');
      await expect(removeSelected).toBeEnabled();
      await removeSelected.click();
      await expect(entries).toHaveCount(1);
      await expect(panel.locator('[data-part="progress"]')).toHaveText('580 / max 1,600 kcal');
      await expect(panel.locator('[data-part="next"]')).toHaveText('Completed: stayed within the limit.');
      const bulkToast = page.locator('.toast', { hasText: 'Removed 2 entries.' });
      await expect(bulkToast).toBeVisible();
      await bulkToast.dispatchEvent('keydown', { key: 'Escape', bubbles: false });

      // Jump back to Today and verify no overflow; reload and verify yesterday's new verdict persisted.
      await todayBtn.click();
      await expect(title).toHaveText('Today, Tue 17 Nov');
      await expect(todayBtn).toBeHidden();
      expect(await panel.locator('.editor-panel__body').evaluate((el) => el.scrollWidth - el.clientWidth)).toBe(0);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0);

      await page.reload();
      await expect(panel.locator('[data-part="period-title"]')).toHaveText('Today, Tue 17 Nov');
      await panel.getByRole('button', { name: 'Previous period' }).click();
      await expect(panel.locator('[data-part="period-title"]')).toHaveText('Mon 16 Nov');
      await expect(panel.locator('[data-part="progress"]')).toHaveText('580 / max 1,600 kcal');
      await expect(panel.locator('[data-part="next"]')).toHaveText('Completed: stayed within the limit.');
      await expect(panel.locator('[data-part="entries"] > li')).toHaveCount(1);
      expect(problems).toEqual([]);
    });
  }
});

test.describe('Status Add entry box (TSK-24, TSK-25, TSK-26)', () => {
  test.use({ timezoneId: 'UTC' });

  for (const viewport of [{ width: 390, height: 844 }, { width: 1280, height: 900 }]) {
    test(`adds an entry on last week and logs time-only work with aligned geometry at ${viewport.width} px`, async ({ page }) => {
      const problems = watch(page);
      await page.setViewportSize(viewport);
      await page.clock.install({ time: new Date('2026-11-10T09:00:00Z') });
      await page.goto('/#/tasks');
      await expect(page.locator('html[data-shell="ready"]')).toHaveCount(1);
      const ids = await page.evaluate(async () => {
        const { openStore } = await import('/js/store/db.js');
        const store = await openStore({ broadcast: true });
        const sport = await store.createTask({ description: 'Sport' });
        await store.updateRules(sport.id, {
          'goal-direction': 'at-least', 'goal-measure': 'time', 'goal-target': 12_000,
          'recurrence-unit': 'week', 'recurrence-interval': 1, timezone: 'UTC',
        });
        await store.logEntry(sport.id, { 'time-spent-seconds': 2700, label: 'Crosstrainer' });
        const report = await store.createTask({ description: 'Write the report' });
        store.close();
        return { sport: sport.id, report: report.id };
      });
      await page.clock.fastForward(7 * 24 * 3_600_000);
      await page.evaluate(async (id) => {
        const { openStore } = await import('/js/store/db.js');
        const store = await openStore({ broadcast: true });
        await store.rollOverTask(id);
        store.close();
      }, ids.sport);

      // Navigate to last week (9 – 15 Nov) on Sport and add an entry dated Thu 12 Nov, 18:30.
      await page.goto(`/#/tasks/${ids.sport}`);
      const panel = page.locator('[data-editor-slot] .editor-panel');
      const progressBox = panel.locator('[data-part="progress-box"]');
      await expect(panel.locator('[data-part="period-title"]')).toHaveText('This week, 16 – 22 Nov');
      await expect(panel.locator('form[data-part="log-form"]')).toHaveCount(0);
      await panel.getByRole('button', { name: 'Previous period' }).click();
      await expect(panel.locator('[data-part="period-title"]')).toHaveText('9 – 15 Nov');

      const addBtn = panel.getByRole('button', { name: 'Add entry on 9 – 15 Nov' });
      await expect(addBtn).toBeVisible();
      await expectRightAligned(progressBox, addBtn, { label: 'Add entry button right edge' });

      await addBtn.focus();
      await page.keyboard.press('Enter');
      const box = panel.locator('[data-part="add-entry"]');
      await expect(box).toBeVisible();
      await expect(box.locator('.quick-log__title')).toHaveText('Add entry on 9 – 15 Nov');
      await expect(box.getByLabel('Hours', { exact: true })).toBeFocused();
      await expect(box.getByRole('button', { name: 'Log', exact: true })).toBeDisabled();

      const chip = box.locator('[data-part="when-chip"]');
      await expect(chip).toHaveText('Sun 15 Nov, 12:00');
      const closeBtn = box.getByRole('button', { name: 'Close Add entry' });
      await expectCenterAligned(box.locator('.quick-log__title'), closeBtn, { tolerance: 1, label: 'Add entry title and Close' });
      await expectCenterAligned(chip, box.getByRole('button', { name: 'Log', exact: true }), { tolerance: 1, label: 'When chip and Log' });
      const closeIconRight = (await closeBtn.locator('svg').boundingBox()).x + (await closeBtn.locator('svg').boundingBox()).width;
      const logRight = (await box.getByRole('button', { name: 'Log', exact: true }).boundingBox()).x + (await box.getByRole('button', { name: 'Log', exact: true }).boundingBox()).width;
      expect(Math.abs(closeIconRight - logRight), 'Close glyph and Log right edges align').toBeLessThanOrEqual(2);

      // Open When popover, check presets, close when focus leaves, and pick a custom date in last week.
      await chip.click();
      const popover = box.locator('.when-popover');
      await expect(popover).toBeVisible();
      await expect(popover.getByRole('button', { name: 'Now', exact: true })).toBeVisible();
      await expect(popover.getByRole('button', { name: 'Earlier today', exact: true })).toBeVisible();
      await expect(popover.getByRole('button', { name: 'Yesterday', exact: true })).toBeVisible();
      await box.getByLabel('Hours', { exact: true }).focus();
      await expect(popover).toBeHidden();

      await chip.focus();
      await page.keyboard.press('Enter');
      await expect(popover).toBeVisible();
      await popover.getByLabel('Date and time').fill('2026-11-12T18:30');
      await page.keyboard.press('Escape');
      await expect(popover).toBeHidden();
      await expect(chip).toBeFocused();
      await expect(chip).toHaveText('Thu 12 Nov, 18:30');

      // Without hours, 60 or more minutes move into hours on leaving the field.
      await box.getByLabel('Minutes', { exact: true }).fill('75');
      await box.getByLabel('Minutes', { exact: true }).press('Tab');
      await expect(box.getByLabel('Hours', { exact: true })).toHaveValue('1');
      await expect(box.getByLabel('Minutes', { exact: true })).toHaveValue('15');
      await box.getByLabel('Comment', { exact: true }).fill('Swim');
      await box.getByRole('button', { name: 'Log', exact: true }).click();
      await expect(box).toHaveCount(0);
      await expect(panel.locator('[data-part="entries"] > li')).toHaveCount(2);
      await expect(panel.locator('[data-part="entries"]')).toContainText('1 h 15 min');
      await expect(panel.locator('[data-part="entries"]')).toContainText('Swim');
      await expect(panel.locator('[data-part="entries"]')).toContainText('Thu, 18:30');
      await expect(panel.locator('[data-part="progress"]')).toContainText('2 h / 3 h 20 min');

      // Reload and confirm the entry persists in last week.
      await page.reload();
      await panel.getByRole('button', { name: 'Previous period' }).click();
      await expect(panel.locator('[data-part="entries"] > li')).toHaveCount(2);
      await expect(panel.locator('[data-part="entries"]')).toContainText('Swim');

      // On a one-off Times task, log 2 h with "Counts as done" off and keep the to-do open.
      await page.goto(`/#/tasks/${ids.report}`);
      await panel.getByRole('button', { name: 'Add entry', exact: true }).click();
      const reportBox = panel.locator('[data-part="add-entry"]');
      const counts = reportBox.getByLabel('Counts as done');
      await expect(counts).toBeChecked();
      await counts.uncheck();
      await expect(reportBox.getByRole('button', { name: 'Log', exact: true })).toBeDisabled();
      await reportBox.getByLabel('Hours', { exact: true }).fill('2');
      await reportBox.getByLabel('Comment', { exact: true }).fill('Draft of chapter 2');
      await reportBox.getByRole('button', { name: 'Log', exact: true }).click();
      await expect(panel.locator('.task-editor__heading-status')).toHaveText('In progress');
      await expect(panel.locator('[data-part="progress"]')).toContainText('0 / 1');
      await expect(panel.locator('[data-part="entries"]')).toContainText('2 h');
      await expect(panel.locator('[data-part="entries"]')).toContainText('Draft of chapter 2');

      // Escape closes the Add entry box without closing the editor.
      await panel.getByRole('button', { name: 'Add entry', exact: true }).click();
      await expect(panel.locator('[data-part="add-entry"]')).toBeVisible();
      await page.keyboard.press('Escape');
      await expect(panel.locator('[data-part="add-entry"]')).toHaveCount(0);
      await expect(panel).toBeVisible();
      await expect(panel.getByRole('button', { name: 'Add entry', exact: true })).toBeFocused();
      expect(await panel.locator('.editor-panel__body').evaluate((el) => el.scrollWidth - el.clientWidth)).toBe(0);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0);
      expect(problems).toEqual([]);
    });
  }
});

for (const width of [390, 1280]) {
  test(`renders clickable plain-text links in entry comments and the task editor header at ${width} px (TSK-19, TSK-21, TSK-23)`, async ({ page, context }) => {
    const problems = watch(page);
    await page.setViewportSize({ width, height: 844 });
    await page.clock.install({ time: new Date('2026-11-04T10:00:00Z') });
    await page.goto('/#/tasks');
    await expect(page.locator('html[data-shell="ready"]')).toHaveCount(1);
    const description = 'Check https://example.com/paint-shop and buy matte paint for the hallway walls before Friday afternoon';
    const comment = 'Swatches at https://example.com/swatches, shop www.example.com/hardware, mailto:ann@example.com, '
      + 'guide https://example.com/very-long-comment-link-segment-for-wrapping-check/details.';
    const taskId = await page.evaluate(async ({ description: desc, comment: text }) => {
      const { openStore } = await import('/js/store/db.js');
      const store = await openStore({ broadcast: true });
      const task = await store.createTask({ description: desc });
      await store.updateRules(task.id, { 'goal-measure': 'time', 'goal-target': 3600 });
      await store.logEntry(task.id, { 'time-spent-seconds': 1800, label: text });
      store.close();
      return task.id;
    }, { description, comment });

    await page.goto(`/#/tasks/${taskId}`);
    const panel = page.locator('[data-editor-slot] .editor-panel');
    await expect(panel).toBeVisible();

    // Editor header keeps one-line ellipsis while turning its link clickable.
    const headingText = panel.locator('.task-editor__heading-text');
    const headingLink = headingText.locator('a');
    await expect(headingLink).toHaveCount(1);
    await expect(headingLink).toHaveText('https://example.com/paint-shop');
    await expect(headingLink).toHaveAttribute('href', 'https://example.com/paint-shop');
    await expect(headingLink).toHaveAttribute('target', '_blank');
    await expect(headingLink).toHaveAttribute('rel', 'noopener noreferrer');
    const headerMetrics = await headingText.evaluate((node) => {
      const style = getComputedStyle(node);
      return {
        whiteSpace: style.whiteSpace,
        textOverflow: style.textOverflow,
        overflowX: style.overflowX,
        truncated: node.scrollWidth > node.clientWidth,
      };
    });
    expect(headerMetrics.whiteSpace).toBe('nowrap');
    expect(headerMetrics.textOverflow).toBe('ellipsis');
    expect(headerMetrics.overflowX).toBe('clip');
    expect(headerMetrics.truncated).toBe(true);
    await expect(panel.locator('.task-editor__heading')).toHaveAttribute('title', description);

    await context.route('https://example.com/**', (route) => route.fulfill({ status: 200, contentType: 'text/html', body: '<title>Shop</title>' }));
    const headerPopup = context.waitForEvent('page');
    await headingLink.click();
    const openedHeader = await headerPopup;
    await openedHeader.waitForLoadState('domcontentloaded');
    expect(openedHeader.url()).toBe('https://example.com/paint-shop');
    await openedHeader.close();

    // Status tab entry comment renders all four links without horizontal scroll.
    const statusComment = panel.locator('.task-editor__entries .entry__comment').first();
    const commentLinks = statusComment.locator('a');
    await expect(commentLinks).toHaveCount(4);
    await expect(commentLinks.nth(0)).toHaveAttribute('href', 'https://example.com/swatches');
    await expect(commentLinks.nth(1)).toHaveAttribute('href', 'https://www.example.com/hardware');
    await expect(commentLinks.nth(2)).toHaveAttribute('href', 'mailto:ann@example.com');
    await expect(commentLinks.nth(3)).toHaveAttribute('href', 'https://example.com/very-long-comment-link-segment-for-wrapping-check/details');
    for (let index = 0; index < 4; index += 1) {
      await expect(commentLinks.nth(index)).toHaveAttribute('target', '_blank');
      await expect(commentLinks.nth(index)).toHaveAttribute('rel', 'noopener noreferrer');
    }

    await installFocusIndicator(page);
    await commentLinks.nth(0).focus();
    await page.keyboard.press('Shift');
    expect(await commentLinks.nth(0).evaluate((node) => window.focusIndicator(node)), 'comment link focus ring').toBe(true);
    expect(await panel.locator('.editor-panel__body').evaluate((node) => node.scrollWidth - node.clientWidth)).toBe(0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0);

    // History tab renders the same clickable links in the entry comment without overflow.
    await showTab(panel, 'History');
    const historyComment = panel.locator('[data-record="entry"] .record__comment').first();
    await expect(historyComment.locator('a')).toHaveCount(4);
    await expect(historyComment.locator('a').nth(1)).toHaveAttribute('href', 'https://www.example.com/hardware');
    expect(await panel.locator('.editor-panel__body').evaluate((node) => node.scrollWidth - node.clientWidth)).toBe(0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0);

    // Configuration description field stays plain text.
    await showTab(panel, 'Configuration');
    await expect(panel.getByLabel('Description')).toHaveValue(description);
    expect(problems).toEqual([]);
  });

  test(`tabbing through four links in a truncated task editor header reveals each link and restores unscrolled ellipsis at ${width} px`, async ({ page }) => {
    const problems = watch(page);
    await page.setViewportSize({ width, height: 844 });
    await page.goto('/#/tasks');
    await expect(page.locator('html[data-shell="ready"]')).toHaveCount(1);
    const longDescription = 'Compare paint samples at https://example.com/one and https://example.com/two then order rollers at https://example.com/three and tape at https://example.com/four';
    const taskId = await page.evaluate(async (desc) => {
      const { openStore } = await import('/js/store/db.js');
      const store = await openStore({ broadcast: true });
      const task = await store.createTask({ description: desc });
      store.close();
      return task.id;
    }, longDescription);

    await page.goto(`/#/tasks/${taskId}`);
    const panel = page.locator('[data-editor-slot] .editor-panel');
    const headingText = panel.locator('.task-editor__heading-text');
    const links = headingText.locator('a');
    await expect(links).toHaveCount(4);

    // Truncated to one line before focus, with zero scroll offset.
    const before = await headingText.evaluate((node) => ({
      truncated: node.scrollWidth > node.clientWidth,
      whiteSpace: getComputedStyle(node).whiteSpace,
      scrollLeft: node.scrollLeft,
      scrollTop: node.scrollTop,
    }));
    expect(before.truncated).toBe(true);
    expect(before.whiteSpace).toBe('nowrap');
    expect(before.scrollLeft).toBe(0);
    expect(before.scrollTop).toBe(0);

    // Tab through all four header links; each focused link is visible without clipping or scrolling.
    await installFocusIndicator(page);
    await panel.locator('.task-editor__heading-line').focus();
    for (let index = 0; index < 4; index += 1) {
      await page.keyboard.press('Tab');
      const target = links.nth(index);
      await expect(target).toBeFocused();
      const visibility = await target.evaluate((anchor) => {
        const container = anchor.closest('.task-editor__heading-text');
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
      expect(visibility.inContainer, `header link ${index + 1} visible in heading`).toBe(true);
      expect(visibility.inViewport, `header link ${index + 1} visible in viewport`).toBe(true);
      expect(visibility.focusRing, `header link ${index + 1} focus ring`).toBe(true);
      expect(visibility.scrollLeft, `header link ${index + 1} scrollLeft`).toBe(0);
      expect(visibility.scrollTop, `header link ${index + 1} scrollTop`).toBe(0);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0);
    }

    // Tab past the last header link to Close: one-line ellipsis returns and heading stays unscrolled.
    await page.keyboard.press('Tab');
    await expect(headingText.locator('a:focus')).toHaveCount(0);
    const after = await headingText.evaluate((node) => ({
      truncated: node.scrollWidth > node.clientWidth,
      whiteSpace: getComputedStyle(node).whiteSpace,
      scrollLeft: node.scrollLeft,
      scrollTop: node.scrollTop,
    }));
    expect(after.truncated).toBe(true);
    expect(after.whiteSpace).toBe('nowrap');
    expect(after.scrollLeft).toBe(0);
    expect(after.scrollTop).toBe(0);
    expect(problems).toEqual([]);
  });
}

test.describe('History Edit entries (TSK-17, TSK-25)', () => {
  test.use({ timezoneId: 'UTC' });

  for (const viewport of [{ width: 390, height: 844 }, { width: 1280, height: 900 }]) {
    test(`opens Status at a past period from History Edit entries by pointer and keyboard at ${viewport.width} px`, async ({ page }) => {
      const problems = watch(page);
      await page.setViewportSize(viewport);
      await page.clock.install({ time: new Date('2026-11-14T09:00:00Z') });
      await page.goto('/#/tasks');
      await expect(page.locator('html[data-shell="ready"]')).toHaveCount(1);
      // Day 1 (Sat 14 Nov): setup; Day 2 (Sun 15 Nov): empty (0 changes/entries/notes); Day 3 (Mon 16 Nov): rule change + 3 entries (Failed); Day 4 (Tue 17 Nov): 2 entries.
      const id = await page.evaluate(async () => {
        const { openStore } = await import('/js/store/db.js');
        const store = await openStore({ broadcast: true });
        const task = await store.createTask({ description: 'Calories' });
        await store.updateRules(task.id, {
          'goal-direction': 'at-most', 'goal-measure': 'amount', 'goal-target': 1500, 'goal-unit': 'kcal',
          'recurrence-unit': 'day', 'recurrence-interval': 1, timezone: 'UTC',
        });
        store.close();
        return task.id;
      });
      await page.clock.fastForward(47 * 3_600_000);
      await page.evaluate(async (taskId) => {
        const { openStore } = await import('/js/store/db.js');
        const store = await openStore({ broadcast: true });
        await store.updateRules(taskId, { 'goal-target': 1600 });
        await store.logEntry(taskId, { amount: 580, label: 'Bread' });
        store.close();
      }, id);
      for (const [hours, amount, label] of [
        [4, 640, 'Pasta salad'], [6, 500, 'Pizza'],
        [16, 580, 'Oatmeal'], [3, 640, 'Salad'],
      ]) {
        await page.clock.fastForward(hours * 3_600_000);
        await page.evaluate(async ([taskId, value, text]) => {
          const { openStore } = await import('/js/store/db.js');
          const store = await openStore({ broadcast: true });
          await store.logEntry(taskId, { amount: value, label: text });
          store.close();
        }, [id, amount, label]);
      }

      await page.goto(`/#/tasks/${id}`);
      const panel = page.locator('[data-editor-slot] .editor-panel');
      await showTab(panel, 'History');
      const occ4 = panel.locator('[data-history="occurrences"] [data-occurrence="4"]');
      const occ3 = panel.locator('[data-history="occurrences"] [data-occurrence="3"]');
      const occ2 = panel.locator('[data-history="occurrences"] [data-occurrence="2"]');
      await expect(occ4).toBeVisible();
      await expect(occ3).toBeVisible();
      await expect(occ2).toBeVisible();

      // Occurrence #4 (newest) starts open; Edit entries shares a center-aligned row with its first group title (Entries).
      const edit4 = occ4.locator('button[data-action="edit-entries"]');
      await expect(edit4).toBeVisible();
      await expect(edit4).toHaveText('Edit entries');
      await expectCenterAligned(occ4.locator('.task-history__group-title').first(), edit4, { tolerance: 1, label: 'occ4 group title and Edit entries' });
      await expectRightAligned(occ4, edit4, { tolerance: 2, label: 'occ4 Edit entries right edge' });
      const edit4Box = await edit4.boundingBox();
      expect(edit4Box.height).toBeGreaterThanOrEqual(44);
      expect(edit4Box.width).toBeGreaterThanOrEqual(44);

      // Open occurrence #3 (Mon 16 Nov: Changes + Entries): Edit entries sits beside Changes, not Entries.
      await occ3.locator('summary').click();
      const edit3 = occ3.locator('button[data-action="edit-entries"]');
      await expect(edit3).toHaveCount(1);
      await expect(edit3).toBeVisible();
      await expect(occ3.locator('.task-history__group-head .task-history__group-title')).toHaveText('Changes');
      await expectCenterAligned(occ3.locator('.task-history__group-title').first(), edit3, { tolerance: 1, label: 'occ3 first group title and Edit entries' });
      await expectRightAligned(occ3, edit3, { tolerance: 2, label: 'occ3 Edit entries right edge' });
      await expectRightAligned(occ3, occ3.locator('.task-history__fold-icon'), { tolerance: 2, label: 'occ3 chevron optical right edge' });
      const occ3Entries = occ3.locator('[data-record="entry"]');
      await expectCloserThan(occ3Entries.first().locator('.record__time'), occ3Entries.first().locator('.record__text'), occ3Entries.nth(1),
        { label: 'occ3 history record lines closer than sibling records' });

      // Open occurrence #2 (Sun 15 Nov: empty fold): Edit entries sits alone on the right.
      await occ2.locator('summary').click();
      const edit2 = occ2.locator('button[data-action="edit-entries"]');
      await expect(edit2).toBeVisible();
      await expect(occ2.locator('.task-history__group-head--only')).toHaveCount(1);
      await expectRightAligned(occ2, edit2, { tolerance: 2, label: 'occ2 Edit entries right edge' });

      // Zero horizontal overflow in History.
      expect(await panel.locator('.editor-panel__body').evaluate((el) => el.scrollWidth - el.clientWidth)).toBe(0);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0);

      // Pointer activation on #3 switches to Status at Mon 16 Nov and focuses the period title.
      await edit3.click();
      await expect(panel.getByRole('tab', { name: 'Status' })).toHaveAttribute('aria-selected', 'true');
      const title = panel.locator('[data-part="period-title"]');
      await expect(title).toHaveText('Mon 16 Nov');
      await expect(title).toBeFocused();
      await expect(panel.locator('[data-part="progress"]')).toHaveText('1,720 / max 1,600 kcal · Failed');
      await expect(panel.locator('[data-part="entries"] > li')).toHaveCount(3);
      await expect(panel.getByRole('button', { name: 'Today', exact: true })).toBeVisible();

      // Keyboard activation on #2 switches to Status at Sun 15 Nov and shows a focus ring on the period title.
      await installFocusIndicator(page);
      await showTab(panel, 'History');
      await edit2.focus();
      await page.keyboard.press('Enter');
      await expect(panel.getByRole('tab', { name: 'Status' })).toHaveAttribute('aria-selected', 'true');
      await expect(title).toHaveText('Sun 15 Nov');
      await expect(title).toBeFocused();
      expect(await title.evaluate((node) => window.focusIndicator(node)), 'period title keyboard focus ring').toBe(true);
      await expect(panel.locator('[data-part="entries"] > li')).toHaveCount(0);

      // Deleted task hides History Edit entries.
      await page.evaluate(async (taskId) => {
        const { openStore } = await import('/js/store/db.js');
        const store = await openStore({ broadcast: true });
        await store.deleteTask(taskId);
        store.close();
      }, id);
      await showTab(panel, 'History');
      await expect(panel.locator('[data-history="occurrences"] [data-occurrence="4"]')).toBeVisible();
      await expect(panel.locator('[data-history="occurrences"] button[data-action="edit-entries"]')).toHaveCount(0);
      expect(problems).toEqual([]);
    });
  }
});

test.describe('Entry editing in quick entry and Status (TSK-24, TSK-26)', () => {
  test.use({ timezoneId: 'UTC' });

  for (const viewport of [{ width: 390, height: 844 }, { width: 1280, height: 900 }]) {
    test(`edits a run in quick entry and a past food entry with verdict warning and Undo in Status at ${viewport.width} px`, async ({ page }) => {
      const problems = watch(page);
      await page.setViewportSize(viewport);
      await page.clock.install({ time: new Date('2026-11-16T08:00:00Z') });
      await page.goto('/#/tasks');
      await expect(page.locator('html[data-shell="ready"]')).toHaveCount(1);

      const ids = await page.evaluate(async () => {
        const { openStore } = await import('/js/store/db.js');
        const { createFood } = await import('/js/core/foods.js');
        const { writeFoodCatalogue } = await import('/js/core/preferences.js');
        writeFoodCatalogue(true);
        createFood({ name: 'Bread', units: [{ name: 'slice', kcal: 145 }] });
        createFood({ name: 'Pasta salad', units: [{ name: 'bowl', kcal: 640 }, { name: 'small bowl', kcal: 460 }] });
        createFood({ name: 'Pizza', units: [{ name: 'slice', kcal: 500 }] });
        const store = await openStore({ broadcast: true });
        const kcal = await store.createTask({ description: 'Calories' });
        await store.updateRules(kcal.id, {
          'goal-direction': 'at-most', 'goal-measure': 'amount', 'goal-target': 1600, 'goal-unit': 'kcal',
          'recurrence-unit': 'day', 'recurrence-interval': 1, timezone: 'UTC',
        });
        await store.logEntry(kcal.id, {
          amount: 580, label: 'Bread · 4 × slice',
          food: { name: 'Bread', unit: 'slice', 'unit-kcal': 145, quantity: 4 },
        });
        const run = await store.createTask({ description: 'Run' });
        await store.updateRules(run.id, {
          'goal-direction': 'at-least', 'goal-measure': 'checks', 'goal-target': 3,
          'recurrence-unit': 'week', 'recurrence-interval': 1, timezone: 'UTC',
        });
        await store.logEntry(run.id, { checked: true, 'time-spent-seconds': 4200, label: '12 km' });
        store.close();
        return { kcal: kcal.id, run: run.id };
      });
      await page.clock.fastForward(11 * 3_600_000); // Mon 16 Nov 19:00
      await page.evaluate(async (taskId) => {
        const { openStore } = await import('/js/store/db.js');
        const store = await openStore({ broadcast: true });
        await store.logEntry(taskId, {
          amount: 640, label: 'Pasta salad · 1 × bowl',
          food: { name: 'Pasta salad', unit: 'bowl', 'unit-kcal': 640, quantity: 1 },
        });
        store.close();
      }, ids.kcal);
      await page.clock.fastForward(2 * 3_600_000); // Mon 16 Nov 21:00
      await page.evaluate(async (taskId) => {
        const { openStore } = await import('/js/store/db.js');
        const store = await openStore({ broadcast: true });
        await store.logEntry(taskId, {
          amount: 500, label: 'Pizza · 1 × slice',
          food: { name: 'Pizza', unit: 'slice', 'unit-kcal': 500, quantity: 1 },
        });
        store.close();
      }, ids.kcal);
      await page.clock.fastForward(15 * 3_600_000); // Tue 17 Nov 12:00
      await page.evaluate(async (taskId) => {
        const { openStore } = await import('/js/store/db.js');
        const store = await openStore({ broadcast: true });
        await store.rollOverTask(taskId);
        await store.logEntry(taskId, {
          amount: 640, label: 'Pasta salad · 1 × bowl',
          food: { name: 'Pasta salad', unit: 'bowl', 'unit-kcal': 640, quantity: 1 },
        });
        store.close();
      }, ids.kcal);

      // 1. Quick entry: edit Run's comment, save with Enter, confirm one entry, and undo back to 12 km.
      await page.goto('/#/tasks');
      const runRow = page.locator(`.task-row[data-task-id="${ids.run}"]`);
      await expect(runRow).toBeVisible();
      await runRow.locator('.task-row__open').focus();
      await page.keyboard.press('e');
      const quick = runRow.locator('.quick-log');
      await expect(quick).toBeVisible();
      await quick.locator('.entry__edit').first().click();
      const quickEdit = quick.locator('.entry--editing .entry-edit');
      await expect(quickEdit).toBeVisible();
      await expect(quickEdit.getByRole('button', { name: 'Save', exact: true })).toBeEnabled();
      const quickComment = quickEdit.getByLabel('Comment');
      await quickComment.fill('9 km');
      await quickComment.press('Enter');
      await expect(quick.locator('.entry--editing')).toHaveCount(0);
      await expect(quick.locator('.entries .entry__comment')).toHaveText(['9 km']);
      await expect(quick.locator('.entries > li').first().locator('.entry__edit')).toBeFocused();
      const quickUndo = page.locator('.toast').last().getByRole('button', { name: 'Undo' });
      await expect(quickUndo).toBeVisible();
      await quickUndo.click();
      await expect(quick.locator('.entries .entry__comment')).toHaveText(['12 km']);
      await expect(quick.locator('.entries > li')).toHaveCount(1);

      // 2. Status tab: navigate to Mon 16 Nov, check geometry, edit Pasta salad -> small bowl, see verdict warning, save, and Undo.
      await page.goto(`/#/tasks/${ids.kcal}`);
      const panel = page.locator('[data-editor-slot] .editor-panel');
      await expect(panel).toBeVisible();
      await panel.getByRole('button', { name: 'Previous period' }).click();
      await expect(panel.locator('[data-part="period-title"]')).toHaveText('Mon 16 Nov');
      await expect(panel.locator('[data-part="progress"]')).toHaveText('1,720 / max 1,600 kcal · Failed');

      const entries = panel.locator('[data-part="entries"] > li');
      await expect(entries).toHaveCount(3);
      await expectRightAligned(panel.locator('[data-part="progress-box"]'), entries.first().locator('.entry__remove svg'),
        { label: `Status ${viewport.width}px: entry Remove optical right edge` });
      await expectCloserThan(entries.first().locator('.entry__value'), entries.first().locator('.entry__comment'), entries.nth(1),
        { label: `Status ${viewport.width}px: entry lines closer than sibling` });

      // Open Pasta salad edit via keyboard.
      const pastaEditBtn = entries.nth(1).locator('.entry__edit');
      await pastaEditBtn.focus();
      await page.keyboard.press('Enter');
      const statusEdit = panel.locator('.entry--editing .entry-edit');
      await expect(statusEdit).toBeVisible();

      // Verify When popover opens and closes when focus leaves.
      const whenChip = statusEdit.locator('[data-part="when-chip"]');
      await expect(whenChip).toHaveText('Mon 16 Nov, 19:00');
      await whenChip.click();
      const whenPop = statusEdit.locator('.when-popover');
      await expect(whenPop).toBeVisible();
      await statusEdit.getByLabel('Food', { exact: true }).focus();
      await expect(whenPop).toBeHidden();

      // Change food to Pasta salad, small bowl (460 kcal) via keyboard and check suggestion popup closes.
      const foodInput = statusEdit.getByLabel('Food', { exact: true });
      await foodInput.fill('small bowl');
      const foodOptions = statusEdit.locator('.food-picker__options');
      await expect(foodOptions).toBeVisible();
      await page.keyboard.press('ArrowDown');
      await page.keyboard.press('Enter');
      await expect(foodOptions).toBeHidden();

      // Verdict warning appears above Cancel and Save.
      const warning = statusEdit.locator('[data-part="verdict-warning"]');
      await expect(warning).toBeVisible();
      await expect(warning).toHaveText('Saving changes Mon 16 Nov from Failed to Completed: 1,540 of max 1,600 kcal.');
      const cancelBtn = statusEdit.getByRole('button', { name: 'Cancel', exact: true });
      const saveBtn = statusEdit.getByRole('button', { name: 'Save', exact: true });
      await expectStackedBelow(warning, saveBtn, { label: `Status ${viewport.width}px: verdict warning above Save` });
      await expectCenterAligned(cancelBtn, saveBtn, { label: `Status ${viewport.width}px: Cancel and Save center-aligned` });
      await expectRightAligned(statusEdit.locator('.entry-form'), saveBtn, { label: `Status ${viewport.width}px: Save right-aligned` });
      expect(await panel.locator('.editor-panel__body').evaluate((el) => el.scrollWidth - el.clientWidth)).toBe(0);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0);

      // Save changes verdict to Completed with 3 entries and moves focus to the replacement entry's Edit button, then Undo brings Failed and 640 kcal back.
      await saveBtn.click();
      await expect(panel.locator('.entry--editing')).toHaveCount(0);
      await expect(panel.locator('[data-part="progress"]')).toHaveText('1,540 / max 1,600 kcal');
      await expect(panel.locator('[data-part="next"]')).toHaveText('Completed: stayed within the limit.');
      await expect(panel.locator('[data-part="entries"] > li')).toHaveCount(3);
      await expect(panel.locator('[data-part="entries"] > li', { hasText: 'Pasta salad' }).locator('.entry__edit')).toBeFocused();

      const statusUndo = page.locator('.toast').last().getByRole('button', { name: 'Undo' });
      await expect(statusUndo).toBeVisible();
      await statusUndo.click();
      await expect(panel.locator('[data-part="progress"]')).toHaveText('1,720 / max 1,600 kcal · Failed');
      await expect(panel.locator('[data-part="entries"] > li')).toHaveCount(3);
      await expect(panel.locator('[data-part="entries"]')).toContainText('640 kcal');
      await expect(panel.locator('[data-part="entries"]')).toContainText('Pasta salad · 1 × bowl');

      // Escape cancels inline edit without closing the editor and returns focus to Edit.
      await panel.locator('[data-part="entries"] > li').first().locator('.entry__edit').click();
      await expect(panel.locator('.entry--editing')).toHaveCount(1);
      await page.keyboard.press('Escape');
      await expect(panel.locator('.entry--editing')).toHaveCount(0);
      await expect(panel).toBeVisible();
      await expect(panel.locator('[data-part="entries"] > li').first().locator('.entry__edit')).toBeFocused();
      expect(problems).toEqual([]);
    });
  }
});

test.describe('Goal measure labels and Latest value geometry', () => {
  for (const width of [390, 1280]) {
    test(`shows Check count and Latest value labels with aligned Rules editor and Status at ${width}px`, async ({ page }) => {
      const problems = watch(page);
      await page.clock.install({ time: new Date('2026-11-16T08:00:00.000Z') });
      await page.setViewportSize({ width, height: 844 });
      expect((await page.goto('/#/tasks')).status()).toBe(200);
      await expect(page.locator('html[data-shell="ready"]')).toHaveCount(1);

      const taskId = await page.evaluate(async () => {
        const { openStore } = await import('/js/store/db.js');
        const store = await openStore({ broadcast: true });
        const task = await store.createTask({ description: 'Weight' });
        await store.updateRules(task.id, {
          'goal-direction': 'at-most', 'goal-measure': 'reading', 'goal-target': 78, 'goal-unit': 'kg',
          'recurrence-unit': 'week', 'recurrence-interval': 1, timezone: 'UTC',
        });
        store.close();
        return task.id;
      });
      await page.clock.fastForward(8 * 86_400_000);
      await page.evaluate(async (id) => {
        const { openStore } = await import('/js/store/db.js');
        const store = await openStore({ broadcast: true });
        await store.rollOverTask(id);
        store.close();
      }, taskId);

      await page.goto(`/#/tasks/${taskId}`);
      const panel = page.locator('[data-editor-slot] .editor-panel');
      await expect(panel).toBeVisible();

      // Status tab: current period shows "No value yet." and Add entry labels the field "Value" followed by unit "kg".
      await expect(panel.locator('[data-part="next"]')).toHaveText('No value yet.');
      await panel.locator('[data-action="open-add-entry"]').click();
      const addEntry = panel.locator('[data-part="add-entry"]');
      await expect(addEntry).toBeVisible();
      const valueInput = addEntry.getByLabel('Value', { exact: true });
      await expect(valueInput).toBeVisible();
      const valueLabel = addEntry.locator('.entry-form__value-row').first().locator('.entry-form__label');
      const unitLabel = addEntry.locator('.quick-log__unit');
      await expect(unitLabel).toHaveText('kg');
      await expectCenterAligned(valueLabel, valueInput, { tolerance: 2, label: `Status ${width}px: Value label and input` });
      await expectCenterAligned(valueInput, unitLabel, { tolerance: 2, label: `Status ${width}px: Value input and unit` });
      await expectRightAligned(addEntry.locator('.quick-log__head'), addEntry.locator('.quick-log__close svg'),
        { label: `Status ${width}px: Add entry close optical right edge` });
      expect(await panel.locator('.editor-panel__body').evaluate((el) => el.scrollWidth - el.clientWidth)).toBe(0);

      // Previous period failed with no value logged.
      await panel.getByRole('button', { name: 'Previous period' }).click();
      await expect(panel.locator('[data-part="next"]')).toHaveText('Failed: no value logged.');

      // Configuration tab (Rules editor): Check count and Latest value choices, aligned fields.
      await showTab(panel, 'Configuration');
      const goalSection = panel.locator('[data-section="goal"]');
      const measureSelect = goalSection.getByLabel('Measure', { exact: true });
      await expect(measureSelect.locator('option')).toHaveText(['Check count', 'Time spent', 'Amount (sum)', 'Latest value']);
      const goalSelect = goalSection.getByLabel('Goal', { exact: true });
      const targetInput = goalSection.getByRole('textbox', { name: 'Target', exact: true });
      const unitInput = goalSection.getByLabel('Unit', { exact: true });
      await expectLeftAligned(goalSelect, measureSelect, { label: `Rules ${width}px: Goal and Measure left edges` });
      await expectLeftAligned(measureSelect, targetInput, { label: `Rules ${width}px: Measure and Target left edges` });
      await expectLeftAligned(targetInput, unitInput, { label: `Rules ${width}px: Target and Unit left edges` });
      await expectStackedBelow(measureSelect, targetInput, { minGap: 4, label: `Rules ${width}px: Target below Measure` });
      expect(await panel.locator('.editor-panel__body').evaluate((el) => el.scrollWidth - el.clientWidth)).toBe(0);
      expect(problems).toEqual([]);
    });
  }
});

// The editor keeps four tabs; History of a recurring task has a Stats button beside Refresh (STAT-1).
test.describe('History Stats button of a recurring task (STAT-1)', () => {
  /**
   * Store a recurring task and a one-off task, and open the editor of the recurring one.
   * @param {import('@playwright/test').Page} page the page
   * @returns {Promise<{panel: import('@playwright/test').Locator, id: string, oneOff: string}>} the panel and the task identifiers
   */
  async function openHistory(page) {
    await page.goto('/#/tasks');
    await expect(page.locator('html[data-shell="ready"]')).toHaveCount(1);
    const [id, oneOff] = await page.evaluate(async () => {
      const { openStore } = await import('/js/store/db.js');
      const store = await openStore({ broadcast: true });
      const task = await store.createTask({ description: 'Calories' });
      await store.updateRules(task.id, { 'goal-direction': 'at-most', 'goal-measure': 'amount', 'goal-target': 1600, 'goal-unit': 'kcal',
        'recurrence-unit': 'day', 'recurrence-interval': 1, timezone: 'UTC' });
      await store.logEntry(task.id, { amount: 400 });
      const single = await store.createTask({ description: 'Buy paint' });
      store.close();
      return [task.id, single.id];
    });
    await page.goto(`/#/tasks/${id}`);
    const panel = page.locator('[data-editor-slot] .editor-panel');
    await expect(panel.getByLabel('Description')).toHaveValue('Calories');
    return { panel, id, oneOff };
  }

  for (const viewport of [{ width: 390, height: 844 }, { width: 1280, height: 900 }]) {
    test(`keeps four tabs at --text-base that fit, and sets Stats beside Refresh in History at ${viewport.width} px`, async ({ page }) => {
      const problems = watch(page);
      await page.setViewportSize(viewport);
      const { panel, id } = await openHistory(page);
      const tablist = panel.getByRole('tablist', { name: 'Task sections' });
      await expect(tablist.getByRole('tab')).toHaveText(['Status', 'Notes', 'Configuration', 'History']);
      expect(await tablist.evaluate((list) => list.scrollWidth - list.clientWidth), 'tab strip overflow').toBeLessThanOrEqual(0);
      const [tabSize, baseSize] = await tablist.getByRole('tab', { name: 'History' }).evaluate((tab) => {
        const probe = document.createElement('span');
        probe.style.fontSize = 'var(--text-base)';
        document.body.append(probe);
        const base = getComputedStyle(probe).fontSize;
        probe.remove();
        return [getComputedStyle(tab).fontSize, base];
      });
      expect(tabSize, 'tab font size is --text-base').toBe(baseSize);

      await showTab(panel, 'History');
      const history = panel.locator('[data-tab="history"]');
      const summary = history.locator('.task-history__summary');
      const stats = summary.getByRole('link', { name: 'Stats', exact: true });
      const refresh = summary.getByRole('button', { name: 'Refresh' });
      await expect(stats).toBeVisible();
      await expect(refresh).toBeVisible();
      await expect(history.getByRole('navigation')).toHaveCount(0);
      await expect(history.locator('h3').first()).toHaveText('Summary');
      await expect(stats).toHaveAttribute('href', `#/stats/${id}?back=${encodeURIComponent(`#/tasks/${id}`)}`);
      // The same button style: one height, one font, one border.
      const style = (locator) => locator.evaluate((element) => {
        const computed = getComputedStyle(element);
        return [element.getBoundingClientRect().height, computed.fontSize, computed.fontWeight, computed.borderTopWidth, computed.borderRadius];
      });
      expect(await style(stats), 'Stats looks like Refresh').toEqual(await style(refresh));
      // Geometry: one row at the end of the summary, Stats first; the two sit closer together than the row sits to the facts above.
      await expectTopAligned(stats, refresh, { label: `History ${viewport.width}px: Stats and Refresh` });
      await expectCenterAligned(stats, refresh, { label: `History ${viewport.width}px: Stats and Refresh center line` });
      await expectRightAligned(refresh, summary, { label: `History ${viewport.width}px: Refresh at the summary end` });
      const [statsBox, refreshBox, facts] = await Promise.all([stats.boundingBox(), refresh.boundingBox(), summary.locator('.task-history__facts').boundingBox()]);
      const between = refreshBox.x - (statsBox.x + statsBox.width);
      expect(between, 'Stats before Refresh').toBeGreaterThan(0);
      expect(between, 'Stats close to Refresh').toBeLessThan(statsBox.y - (facts.y + facts.height));
      expect(statsBox.height, 'Stats target height').toBeGreaterThanOrEqual(44);
      await shoot(page, `r1-history-${viewport.width}`);
      expect(await panel.locator('.editor-panel__body').evaluate((element) => element.scrollWidth - element.clientWidth)).toBe(0);

      await stats.click();
      await expect(page).toHaveURL(new RegExp(`#/stats/${id}\\?back=`));
      await expect(page.locator('.stats-view--task').getByRole('heading', { level: 2 })).toHaveText('Calories');
      await expect(page.locator('[data-editor-slot] .editor-panel')).toHaveCount(0);
      expect(problems).toEqual([]);
    });
  }

  test('a one-off task shows no Stats button, and Recurrence adds and removes it', async ({ page }) => {
    const problems = watch(page);
    const { oneOff } = await openHistory(page);
    await page.goto(`/#/tasks/${oneOff}`);
    const panel = page.locator('[data-editor-slot] .editor-panel');
    await expect(panel.getByLabel('Description')).toHaveValue('Buy paint');
    await showTab(panel, 'History');
    const summary = panel.locator('[data-tab="history"] .task-history__summary');
    await expect(summary.getByRole('button', { name: 'Refresh' })).toBeVisible();
    await expect(panel.getByRole('link', { name: 'Stats', exact: true })).toHaveCount(0);
    // Setting a Recurrence adds the button; Never removes it again.
    await showTab(panel, 'Configuration');
    await pick(panel, 'Day');
    await saveDraft(panel);
    await showTab(panel, 'History');
    await expect(summary.getByRole('link', { name: 'Stats', exact: true })).toBeVisible();
    await showTab(panel, 'Configuration');
    await pick(panel, 'Never');
    await saveDraft(panel);
    await showTab(panel, 'History');
    await expect(panel.getByRole('link', { name: 'Stats', exact: true })).toHaveCount(0);
    expect(problems).toEqual([]);
  });

  test('an old Stats route opens Status with four tabs', async ({ page }) => {
    const problems = watch(page);
    const { id } = await openHistory(page);
    await page.goto(`/#/tasks/${id}?tab=stats`);
    await page.reload();
    const panel = page.locator('[data-editor-slot] .editor-panel');
    await expect(panel.getByLabel('Description')).toHaveValue('Calories');
    await expect(panel.getByRole('tablist', { name: 'Task sections' }).getByRole('tab')).toHaveText(['Status', 'Notes', 'Configuration', 'History']);
    await expect(panel.getByRole('tab', { name: 'Status' })).toHaveAttribute('aria-selected', 'true');
    await expect(panel.getByRole('tab', { name: 'Status' })).toBeFocused();
    expect(problems).toEqual([]);
  });
});

/**
 * Connect the page to a mocked service whose task event reads wait until the test releases them.
 * @param {import('@playwright/test').Page} page the page
 * @returns {Promise<{answer: () => Promise<void>}>} the service: `answer` replies to the next held read, with one logged entry
 */
async function connectSlowly(page) {
  const server = `http://127.0.0.1:${process.env.E2E_PORT ?? 8754}`;
  const held = [];
  await page.addInitScript((origin) => {
    localStorage.setItem('todos.server-url', JSON.stringify(origin));
    localStorage.setItem('todos.session', JSON.stringify({ token: 'session', expiry: '2099-01-01T00:00:00Z', name: 'Jane', email: 'jane@example.com', server: origin }));
  }, server);
  await page.route(`${server}/api/**`, (route) => {
    const { pathname } = new URL(route.request().url());
    const json = (body) => route.fulfill({ contentType: 'application/json', body: JSON.stringify(body) });
    const events = /^\/api\/tasks\/([^/]+)\/events$/.exec(pathname);
    if (events && route.request().method() === 'GET') {
      held.push(() => json([{ id: `entry-${events[1]}`, 'task-id': events[1], occurrence: 1, 'creation-time': new Date().toISOString(), type: 'log', checked: true }]));
      return undefined;
    }
    if (pathname === '/api/status') {
      return json({ 'repository-version': '0.24.0' });
    }
    if (pathname === '/api/changes') {
      return json({ cursor: 'c1', 'has-more': false, lists: [], tasks: [], memberships: [], notes: [], tombstones: [], protocol: 1 });
    }
    return json(pathname === '/api/notifications' ? [] : {});
  });
  return {
    async answer() {
      await expect.poll(() => held.length).toBeGreaterThan(0);
      await held.shift()();
    },
  };
}

for (const width of [390, 1280]) {
  test(`shows a pulsing skeleton of the task editor until it is complete, at ${width}px`, async ({ page }) => {
    const problems = watch(page);
    await page.setViewportSize({ width, height: 900 });
    const service = await connectSlowly(page);
    const id = await seed(page);
    // Record what the first real panel holds when it enters the slot.
    await page.evaluate(() => {
      const slot = document.querySelector('[data-editor-slot]');
      new MutationObserver(() => {
        if (!slot.hidden && slot.querySelector('.editor-panel:not(.editor-panel--skeleton)')) {
          window.firstShown ??= {
            description: slot.querySelector('textarea[name="description"]')?.value,
            entries: slot.querySelectorAll('[data-part="entries"] li').length,
            binBanner: [...slot.querySelectorAll('.banner')].some((banner) => !banner.hidden && banner.textContent.includes('recycle bin')),
          };
        }
      }).observe(slot, { attributes: true, childList: true });
    });

    await page.locator('.task-row', { hasText: 'Buy paint' }).locator('.task-row__open').click();
    const slot = page.locator('[data-editor-slot]');
    const indicator = page.locator('.editor-wait');
    const skeleton = slot.locator('.editor-panel--skeleton');
    await expect(skeleton).toBeVisible();
    await expect(indicator).toHaveText('Loading…');
    await expect(indicator.locator('.spinner')).toHaveCount(0);
    await expect(skeleton.locator('.editor-panel__body')).toHaveAttribute('aria-busy', 'true');
    await expect(skeleton.locator('.skeleton--heading')).toBeVisible();
    await expect(skeleton.locator('.skeleton--tabs')).toBeVisible();
    expect(await skeleton.evaluate((element) => element.innerText.trim())).toBe('');
    const close = skeleton.getByRole('button', { name: 'Close the task editor' });
    await expect(close).toBeVisible();
    await expect(close).not.toBeFocused();
    const bones = {
      header: await skeleton.locator('.editor-panel__header').boundingBox(),
      close: await close.boundingBox(),
      section: await skeleton.locator('.editor-panel__section').first().boundingBox(),
    };
    await shoot(page, `loading-${width}`);

    await service.answer();
    const real = slot.locator('.editor-panel:not(.editor-panel--skeleton)');
    await expect(real).toBeVisible();
    await expect(skeleton).toHaveCount(0);
    await expect(indicator).toBeEmpty();
    expect(await page.evaluate(() => window.firstShown)).toEqual({ description: 'Buy paint', entries: 1, binBanner: false });
    await expect(slot.getByRole('tab', { name: 'Status' })).toBeFocused();
    // The real panel lands on its skeleton: the same header, Close, and section column.
    assertTopAligned(bones.header, await real.locator('.editor-panel__header').boundingBox(), { label: 'panel headers' });
    assertRightAligned(bones.close, await real.getByRole('button', { name: 'Close the task editor' }).boundingBox(), { label: 'close buttons' });
    assertTopAligned(bones.close, await real.getByRole('button', { name: 'Close the task editor' }).boundingBox(), { label: 'close buttons' });
    assertLeftAligned(bones.section, await real.locator('.editor-panel__section').first().boundingBox(), { label: 'panel sections' });

    // Switching editors keeps the previous panel, inert, then puts the next panel's skeleton in its place.
    await page.evaluate((previous) => {
      location.hash = location.hash.replace(previous, [...document.querySelectorAll('.task-row')].map((row) => row.dataset.taskId).find((other) => other !== previous));
    }, id);
    await expect(skeleton).toBeVisible();
    await expect(slot.locator('.editor-panel')).toHaveCount(1);
    await expect(slot.locator('textarea[name="description"]')).toHaveCount(0);
    await expect(indicator).toHaveText('Loading…');
    await shoot(page, `switching-${width}`);

    await service.answer();
    await expect(slot.locator('textarea[name="description"]')).toHaveValue('Book flights');
    await expect(slot.locator('.editor-panel')).toHaveJSProperty('inert', false);
    await expect(skeleton).toHaveCount(0);
    await expect(indicator).toBeEmpty();
    expect(problems).toEqual([]);
  });
}

/**
 * Save a screenshot when `AFTER_SCREENSHOTS` names a directory.
 * @param {import('@playwright/test').Page} page the page
 * @param {string} name the screenshot name
 */
async function shoot(page, name) {
  if (process.env.AFTER_SCREENSHOTS) {
    await page.screenshot({ path: `${process.env.AFTER_SCREENSHOTS}/after-${name}.png` });
  }
}
