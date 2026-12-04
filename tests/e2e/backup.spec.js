import { readFile } from 'node:fs/promises';
import { expect, test } from '@playwright/test';
import { VERSION } from '../../src/js/version.js';

// Export backup and the Import backup dialog in Settings (BAK-1, BAK-4, BAK-5, BAK-9, BAK-11 to BAK-13),
// and a merge import while connected to a mock of the ToDo's service on the app's own origin (BAK-6, BAK-10).

const SERVER = `http://127.0.0.1:${process.env.E2E_PORT ?? 8754}`;
const SESSION = { token: 'session-1', expiry: '2099-01-01T00:00:00Z', name: 'Jane Doe', email: 'jane@example.com', server: SERVER };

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
 * Open Settings with a list Home holding two tasks.
 * @param {import('@playwright/test').Page} page the page
 * @returns {Promise<{listId: string, waterId: string, billId: string}>} the identifiers
 */
async function openSeeded(page) {
  await page.goto('/#/settings');
  await expect(page.locator('html[data-shell="ready"]')).toHaveCount(1);
  return page.evaluate(async () => {
    const { openStore } = await import('/js/store/db.js');
    const store = await openStore({ broadcast: true });
    const home = await store.createList({ name: 'Home' });
    const water = await store.createTask({ description: 'Water the plants' }, { lists: [home.id] });
    const bill = await store.createTask({ description: 'Pay the electricity bill' }, { lists: [home.id] });
    store.close();
    return { listId: home.id, waterId: water.id, billId: bill.id };
  });
}

/**
 * Read every record of the store, through its own connection.
 * @param {import('@playwright/test').Page} page the page
 * @returns {Promise<object>} the snapshot
 */
function snapshot(page) {
  return page.evaluate(async () => {
    const { openStore } = await import('/js/store/db.js');
    const store = await openStore();
    const data = await store.snapshot();
    store.close();
    return data;
  });
}

/**
 * Delete a task for good, and optionally add a new one to a list.
 * @param {import('@playwright/test').Page} page the page
 * @param {string} purgeId the task to delete for good
 * @param {string} [listId] the list of a new task Call the plumber
 * @returns {Promise<string|null>} the new task's identifier
 */
function changeTasks(page, purgeId, listId = null) {
  return page.evaluate(async ([id, list]) => {
    const { openStore } = await import('/js/store/db.js');
    const store = await openStore({ broadcast: true });
    await store.deleteTask(id);
    await store.purgeForever('task', id);
    const extra = list ? await store.createTask({ description: 'Call the plumber' }, { lists: [list] }) : null;
    store.close();
    return extra?.id ?? null;
  }, [purgeId, listId]);
}

/**
 * Click Export backup and return the download's file name and text.
 * @param {import('@playwright/test').Page} page the page
 * @returns {Promise<{name: string, text: string}>} the download
 */
async function exportFile(page) {
  const downloading = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Export backup' }).click();
  const download = await downloading;
  return { name: download.suggestedFilename(), text: await readFile(await download.path(), 'utf8') };
}

/**
 * Open the Import backup dialog and pick a file in it.
 * @param {import('@playwright/test').Page} page the page
 * @param {{name: string, text: string}} file the file to pick
 * @returns {Promise<import('@playwright/test').Locator>} the dialog
 */
async function pickFile(page, file) {
  const dialog = page.getByRole('dialog', { name: 'Import backup' });
  if (!(await dialog.isVisible())) {
    await page.getByRole('button', { name: 'Import backup' }).click();
  }
  await expect(dialog).toBeVisible();
  await dialog.getByLabel('Backup file').setInputFiles({ name: file.name, mimeType: 'application/json', buffer: Buffer.from(file.text) });
  return dialog;
}

test('settings only restores the exported list sort and theme', async ({ page }) => {
  const problems = watch(page);
  await openSeeded(page);
  await page.evaluate(() => {
    localStorage.setItem('todos.view.lists', JSON.stringify({ sort: 'name' }));
    localStorage.setItem('todos.theme', 'dark');
  });
  const file = await exportFile(page);
  await page.evaluate(() => {
    localStorage.removeItem('todos.view.lists');
    localStorage.removeItem('todos.theme');
  });
  const dialog = await pickFile(page, file);
  await dialog.getByLabel('Settings only').check();
  await expect(dialog.getByLabel('Merge')).toBeHidden();
  await dialog.getByRole('button', { name: 'Import', exact: true }).click();
  await expect(dialog).toHaveCount(0);
  expect(await page.evaluate(() => [localStorage.getItem('todos.view.lists'), localStorage.getItem('todos.theme')]))
    .toEqual(['{"sort":"name"}', 'dark']);
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await expect(page.getByRole('radio', { name: 'Dark', exact: true })).toBeChecked();
  expect(problems).toEqual([]);
});

test('on a compact layout Import backup fills the main view between the bars, and the bars still work', async ({ page }) => {
  const problems = watch(page);
  await page.setViewportSize({ width: 390, height: 844 });
  const ids = await openSeeded(page);
  const file = await exportFile(page);
  await changeTasks(page, ids.billId);
  const dialog = await pickFile(page, file);
  expect(await dialog.evaluate((element) => element.matches(':modal'))).toBe(false);
  const box = await dialog.boundingBox();
  const bar = await page.locator('.app__top-bar').boundingBox();
  const nav = await page.locator('.app__bottom-nav').boundingBox();
  expect(box.x).toBeLessThanOrEqual(1);
  expect(box.width).toBeGreaterThanOrEqual(389);
  expect(Math.abs(box.y - (bar.y + bar.height))).toBeLessThanOrEqual(1);
  expect(Math.abs(box.y + box.height - nav.y)).toBeLessThanOrEqual(1);
  await expect(page.locator('.app__top-bar')).toBeVisible();
  await expect(page.locator('.app__bottom-nav')).toBeVisible();
  await expect(dialog.getByRole('heading', { name: 'Import backup' })).toBeVisible();
  await expect(dialog.getByRole('status')).toHaveText('2 added · 0 updated · 0 to recycle bin');
  await page.locator('.app__bottom-nav').getByRole('link', { name: 'Lists' }).click();
  await expect(page).toHaveURL(/#\/lists$/);
  await expect(dialog).toHaveCount(0);
  expect(problems).toEqual([]);
});

test('on a compact layout Import backup imports a file, with the bars in view', async ({ page }) => {
  const problems = watch(page);
  await page.setViewportSize({ width: 390, height: 844 });
  const ids = await openSeeded(page);
  const file = await exportFile(page);
  await changeTasks(page, ids.billId);
  const dialog = await pickFile(page, file);
  await dialog.getByRole('button', { name: 'Import', exact: true }).click();
  await expect(dialog).toHaveCount(0);
  await expect(page.locator('.toast', { hasText: 'Imported' })).toBeVisible();
  await expect(page.locator('.app__bottom-nav')).toBeVisible();
  expect(problems).toEqual([]);
});

test('on a compact layout the covered Settings stay out of reach, and Cancel returns focus to Import backup', async ({ page }) => {
  const problems = watch(page);
  await page.setViewportSize({ width: 390, height: 844 });
  await openSeeded(page);
  const dialog = await pickFile(page, { name: 'notes.json', text: '{}' });
  expect(await page.locator('.app__main').evaluate((main) => main.inert)).toBe(true);
  const covered = page.locator('.app__main').getByRole('button', { name: 'Import backup' });
  expect(await covered.evaluate((button) => Boolean(button.closest('[inert]')))).toBe(true);
  for (let presses = 0; presses < 12; presses += 1) {
    await page.keyboard.press('Tab');
    expect(await page.evaluate(() => Boolean(document.activeElement?.closest('.app__main')))).toBe(false);
  }
  await expect(page.locator('dialog[open]')).toHaveCount(1);
  await dialog.getByRole('button', { name: 'Close' }).click();
  await expect(dialog).toHaveCount(0);
  // The role query stops matching once the dialog is closed, but the close event wakes the column a task later.
  await expect(page.locator('.app__main')).toHaveJSProperty('inert', false);
  await expect(page.getByRole('button', { name: 'Import backup' })).toBeFocused();
  expect(problems).toEqual([]);
});

test('on a compact layout growing the window to a wide one cancels the in-view import', async ({ page }) => {
  await page.setViewportSize({ width: 800, height: 700 });
  await openSeeded(page);
  await page.getByRole('button', { name: 'Import backup' }).click();
  await expect(page.locator('dialog.dialog--in-view[open]')).toHaveCount(1);
  await page.setViewportSize({ width: 1200, height: 700 });
  await expect(page.locator('dialog')).toHaveCount(0);
  expect(await page.locator('.app__main').evaluate((main) => main.inert)).toBe(false);
});

test('on a wide layout Import backup stays a modal dialog', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await openSeeded(page);
  await page.getByRole('button', { name: 'Import backup' }).click();
  const dialog = page.getByRole('dialog', { name: 'Import backup' });
  await expect(dialog).toBeVisible();
  expect(await dialog.evaluate((element) => element.matches(':modal'))).toBe(true);
  await page.keyboard.press('Escape');
  await expect(dialog).toHaveCount(0);
});

test('Export backup downloads todos-backup-{{date}}.json holding the stored data, and a toast names it', async ({ page }) => {
  const problems = watch(page);
  const ids = await openSeeded(page);
  const today = await page.evaluate(() => {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  });
  const file = await exportFile(page);
  expect(file.name).toBe(`todos-backup-${today}.json`);
  const backup = JSON.parse(file.text);
  expect(backup).toMatchObject({ format: 'todos-backup', 'format-version': 4, 'app-version': VERSION });
  expect(backup.lists.map((list) => [list.id, list.name])).toEqual([[ids.listId, 'Home']]);
  expect(backup.tasks.map((task) => task.id).sort()).toEqual([ids.waterId, ids.billId].sort());
  expect(backup.memberships.map((m) => m['task-id'])).toEqual([ids.waterId, ids.billId]);
  const stored = await snapshot(page);
  expect(backup.tasks.map((task) => task.description).sort()).toEqual(stored.tasks.map((task) => task.description).sort());
  await expect(page.locator('.toast')).toContainText(`Saved todos-backup-${today}.json with 1 list and 2 tasks.`);
  expect(problems).toEqual([]);
});

test('importing an export in Merge mode shows its counts, and Cancel changes nothing', async ({ page }) => {
  const problems = watch(page);
  const ids = await openSeeded(page);
  const file = await exportFile(page);
  await changeTasks(page, ids.billId);
  const before = await snapshot(page);
  const dialog = await pickFile(page, file);
  await expect(dialog).toContainText(file.name);
  await expect(dialog).toContainText(/Exported \d{1,2} \w{3} \d{4} · 1 list · 2 tasks/);
  await expect(dialog.getByRole('radio', { name: 'Merge' })).toBeChecked();
  await expect(dialog.getByRole('radio', { name: 'Overwrite' })).toHaveAccessibleDescription(/missing items go to the recycle bin/);
  await expect(dialog.getByRole('status')).toHaveText('2 added · 0 updated · 0 to recycle bin');
  await expect(dialog.getByRole('button', { name: 'Import', exact: true })).toBeEnabled();
  await dialog.getByRole('button', { name: 'Cancel' }).click();
  await expect(dialog).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Import backup' })).toBeFocused();
  expect(await snapshot(page)).toEqual(before);
  expect(problems).toEqual([]);
});

test('Overwrite updates the counts, and Import restores the missing task and bins the extra one', async ({ page }) => {
  const problems = watch(page);
  const ids = await openSeeded(page);
  const file = await exportFile(page);
  const extraId = await changeTasks(page, ids.billId, ids.listId);
  const dialog = await pickFile(page, file);
  await expect(dialog.getByRole('status')).toHaveText('2 added · 0 updated · 0 to recycle bin');
  await dialog.getByRole('radio', { name: 'Overwrite' }).check();
  await expect(dialog.getByRole('status')).toHaveText('2 added · 0 updated · 1 to recycle bin');
  await dialog.getByRole('button', { name: 'Import', exact: true }).click();
  await expect(dialog).toHaveCount(0);
  await expect(page.locator('.toast', { hasText: 'Imported' })).toHaveText(`Imported ${file.name}: 2 added · 0 updated · 1 to recycle bin.`);
  await expect(page.getByRole('button', { name: 'Import backup' })).toBeFocused();
  const { tasks } = await snapshot(page);
  const byId = Object.fromEntries(tasks.map((task) => [task.id, task]));
  expect(byId[ids.billId]?.['deletion-time']).toBeNull();
  expect(byId[extraId]['deletion-time']).not.toBeNull();
  expect(problems).toEqual([]);
});

test('a target-3 task with two completions shows 2/3 after an export and an import into an empty app', async ({ page }) => {
  const problems = watch(page);
  await page.goto('/#/settings');
  await expect(page.locator('html[data-shell="ready"]')).toHaveCount(1);
  const listId = await page.evaluate(async () => {
    const { openStore } = await import('/js/store/db.js');
    const store = await openStore({ broadcast: true });
    const home = await store.createList({ name: 'Home' });
    const paint = await store.createTask({ description: 'Buy paint' }, { lists: [home.id] });
    await store.updateRules(paint.id, { 'goal-target': 3 });
    await store.postEvent(paint.id, 'complete');
    await store.postEvent(paint.id, 'complete');
    store.close();
    return home.id;
  });
  const file = await exportFile(page);
  const backup = JSON.parse(file.text);
  expect(backup['format-version']).toBe(4);
  expect(backup.occurrences).toEqual([expect.objectContaining({ 'goal-measure': 'checks', 'goal-target': 3, progress: 2, status: 'in-progress' })]);
  const types = ['create', 'edit-lifecycle-rules', 'log', 'log'];
  expect(backup.events.map((event) => event.type)).toEqual(types);
  await page.evaluate(async () => {
    const { openStore } = await import('/js/store/db.js');
    const store = await openStore({ broadcast: true });
    await store.deleteAllData();
    store.close();
  });
  expect(await snapshot(page)).toMatchObject({ lists: [], tasks: [], occurrences: [], events: [] });
  const dialog = await pickFile(page, file);
  await expect(dialog.getByRole('status')).toHaveText('3 added · 0 updated · 0 to recycle bin');
  await dialog.getByRole('button', { name: 'Import', exact: true }).click();
  await expect(dialog).toHaveCount(0);
  await page.goto(`/#/lists/${listId}`);
  const row = page.locator('.task-row', { hasText: 'Buy paint' });
  await expect(row.locator('.task-row__count')).toHaveText('2/3');
  await expect(row).toHaveAttribute('data-status', 'in-progress');
  const stored = await snapshot(page);
  expect(stored.events.map((event) => event.type)).toEqual(types);
  expect(stored.events.map((event) => event.id)).toEqual(backup.events.map((event) => event.id));
  expect(problems).toEqual([]);
});

test('a goal task with entries exports in format 3 and imports into an empty app with its goal, window, and entries', async ({ page }) => {
  const problems = watch(page);
  await page.goto('/#/settings');
  await expect(page.locator('html[data-shell="ready"]')).toHaveCount(1);
  const taskId = await page.evaluate(async () => {
    const { openStore } = await import('/js/store/db.js');
    const store = await openStore({ broadcast: true });
    const rules = {
      'start-time': '2020-01-01T00:00:00.000Z', 'due-time': '2099-12-31T18:00:00.000Z', 'overdue-handling': 'fail',
      'goal-measure': 'amount', 'goal-unit': 'km', 'goal-target': 10,
    };
    const run = await store.createTask({ description: 'Run 10 km', 'lifecycle-rules': rules });
    const { event } = await store.logEntry(run.id, { amount: 4, label: 'Park' });
    await store.logEntry(run.id, { amount: 3 });
    await store.undoLog(run.id, event.id);
    store.close();
    return run.id;
  });
  const before = await snapshot(page);
  const file = await exportFile(page);
  const backup = JSON.parse(file.text);
  expect(backup['format-version']).toBe(4);
  expect(backup['lifecycle-rules']).toEqual([expect.objectContaining({
    'task-id': taskId, 'start-time': '2020-01-01T00:00:00.000Z', 'goal-direction': 'at-least', 'goal-measure': 'amount',
    'goal-target': 10, 'goal-unit': 'km', 'overdue-handling': 'fail',
  })]);
  expect(backup.occurrences).toEqual([expect.objectContaining({ 'goal-measure': 'amount', 'goal-target': 10, progress: 3, status: 'in-progress' })]);
  expect(backup.events.map((event) => event.type)).toEqual(['create', 'log', 'log', 'undo-log']);
  expect(file.text).not.toContain('target-count');
  await page.evaluate(async () => {
    const { openStore } = await import('/js/store/db.js');
    const store = await openStore({ broadcast: true });
    await store.deleteAllData();
    store.close();
  });
  const dialog = await pickFile(page, file);
  await expect(dialog.getByRole('status')).toHaveText('1 added · 0 updated · 0 to recycle bin');
  await dialog.getByRole('button', { name: 'Import', exact: true }).click();
  await expect(dialog).toHaveCount(0);
  expect(await snapshot(page)).toEqual(before);
  expect(problems).toEqual([]);
});

test('a synced amount log holding checked false exports without it, and a file holding it imports through Settings', async ({ page }) => {
  const problems = watch(page);
  await page.goto('/#/settings');
  await expect(page.locator('html[data-shell="ready"]')).toHaveCount(1);
  const { taskId, eventId } = await page.evaluate(async () => {
    const { openStore } = await import('/js/store/db.js');
    const store = await openStore({ broadcast: true });
    const water = await store.createTask({ description: 'Drink water', 'lifecycle-rules': { 'goal-measure': 'amount', 'goal-unit': 'l', 'goal-target': 2 } });
    const { event } = await store.logEntry(water.id, { amount: 1.5 });
    store.close();
    // The service sends `checked: false` on an unchecked log, and the pull stores the event as received.
    const db = await new Promise((resolve, reject) => {
      const open = indexedDB.open('todos');
      open.onsuccess = () => resolve(open.result);
      open.onerror = () => reject(open.error);
    });
    await new Promise((resolve, reject) => {
      const tx = db.transaction('events', 'readwrite');
      tx.objectStore('events').put({ ...event, checked: false }, [water.id, event.id]);
      tx.oncomplete = resolve;
      tx.onerror = () => reject(tx.error);
    });
    db.close();
    return { taskId: water.id, eventId: event.id };
  });
  const file = await exportFile(page);
  const exported = JSON.parse(file.text).events.find((event) => event.id === eventId);
  expect(exported).toMatchObject({ type: 'log', amount: 1.5 });
  expect(exported).not.toHaveProperty('checked');
  // A file exported before the fix still holds the flag.
  const old = JSON.parse(file.text);
  old.events = old.events.map((event) => (event.id === eventId ? { ...event, checked: false } : event));
  await page.evaluate(async () => {
    const { openStore } = await import('/js/store/db.js');
    const store = await openStore({ broadcast: true });
    await store.deleteAllData();
    store.close();
  });
  const dialog = await pickFile(page, { name: file.name, text: JSON.stringify(old, null, 2) });
  await expect(dialog.getByRole('alert')).toBeHidden();
  await expect(dialog.getByRole('status')).toHaveText('1 added · 0 updated · 0 to recycle bin');
  await dialog.getByRole('button', { name: 'Import', exact: true }).click();
  await expect(dialog).toHaveCount(0);
  const { tasks, events } = await snapshot(page);
  const log = events.find((event) => event.id === eventId);
  expect(log).toMatchObject({ type: 'log', amount: 1.5 });
  expect(log).not.toHaveProperty('checked');
  expect(tasks.find((task) => task.id === taskId)['current-occurrence']).toMatchObject({ progress: 1.5, status: 'in-progress' });
  expect(problems).toEqual([]);
});

test('progress beyond 10,000 missing checks is named in the dialog, before and after the import, and stays until Done', async ({ page }) => {
  const problems = watch(page);
  await openSeeded(page);
  const id = '0192f1a2-0000-7000-8000-000000000901';
  const text = JSON.stringify({
    format: 'todos-backup', 'format-version': 3, 'app-version': VERSION, 'export-time': '2026-11-05T00:00:00.000Z',
    lists: [], memberships: [], notes: [],
    tasks: [{ id, description: 'Count the steps', 'owner-id': null, 'creation-time': '2026-11-01T09:00:00.000Z', 'last-update-time': '2026-11-01T09:00:00.000Z', 'deletion-time': null }],
    'lifecycle-rules': [{ 'task-id': id, 'goal-target': 100_000 }],
    occurrences: [{ 'task-id': id, occurrence: 1, 'start-time': '2026-11-01T09:00:00.000Z', status: 'in-progress', progress: 50_000 }],
    events: [{ id: '0192f1a2-0000-7000-8000-000000000902', 'task-id': id, occurrence: 1, 'creation-time': '2026-11-01T09:00:00.000Z', 'owner-id': null, type: 'create', details: null }],
  });
  const dialog = await pickFile(page, { name: 'steps.json', text });
  const warning = dialog.locator('.import-dialog__warning');
  await expect(warning).toContainText('Count the steps (50,000 checks)');
  await expect(warning).toContainText('10,000');
  await dialog.getByRole('button', { name: 'Import', exact: true }).click();
  await expect(dialog.getByRole('button', { name: 'Done' })).toBeVisible();
  await expect(warning).toContainText('Count the steps (50,000 checks)');
  await dialog.getByRole('button', { name: 'Done' }).click();
  await expect(dialog).toHaveCount(0);
  const { tasks, events } = await snapshot(page);
  expect(tasks.find((task) => task.id === id)['current-occurrence'].progress).toBe(0);
  expect(events.filter((event) => event['task-id'] === id && event.type === 'log')).toHaveLength(0);
  expect(problems).toEqual([]);
});

test('an invalid file shows its reason, keeps Import disabled, and changes nothing', async ({ page }) => {
  const problems = watch(page);
  await openSeeded(page);
  const before = await snapshot(page);
  let dialog = await pickFile(page, { name: 'notes.json', text: 'not json' });
  const error = dialog.getByRole('alert');
  await expect(error).toContainText('The file is not valid JSON');
  await expect(dialog.getByLabel('Backup file')).toHaveAttribute('aria-invalid', 'true');
  await expect(dialog.getByRole('button', { name: 'Import', exact: true })).toBeDisabled();
  dialog = await pickFile(page, { name: 'other.json', text: '{"format": "other"}' });
  await expect(error).toHaveText('Invalid backup: format must be todos-backup.');
  await expect(dialog.getByRole('radio', { name: 'Merge' })).toBeHidden();
  await expect(dialog.getByRole('button', { name: 'Import', exact: true })).toBeDisabled();
  await page.keyboard.press('Escape');
  await expect(dialog).toHaveCount(0);
  expect(await snapshot(page)).toEqual(before);
  expect(problems).toEqual([]);
});

/**
 * Connect the app to a mock service that records every call and holds back task creates until released.
 * @param {import('@playwright/test').Page} page the page
 * @returns {Promise<{calls: {method: string, path: string}[], release: () => void}>} the recorded calls, and the gate
 */
async function connectToMock(page) {
  const calls = [];
  let release = () => {};
  const gate = new Promise((resolve) => {
    release = resolve;
  });
  await page.addInitScript((session) => localStorage.setItem('todos.session', JSON.stringify(session)), SESSION);
  await page.route(`${SERVER}/api/**`, async (route) => {
    const request = route.request();
    const { pathname } = new URL(request.url());
    const json = (body) => route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(body) });
    if (pathname === '/api/notifications') {
      return json([]);
    }
    if (pathname === '/api/changes') {
      return json({ cursor: 'c1', 'has-more': false, lists: [], tasks: [], memberships: [], notes: [], tombstones: [], protocol: 1 });
    }
    if (pathname === '/api/users/me') {
      return json({ id: 3, name: 'Jane Doe', email: 'jane@example.com' });
    }
    calls.push({ method: request.method(), path: pathname });
    if (request.method() === 'POST' && pathname === '/api/tasks') {
      await gate;
    }
    return json({});
  });
  return { calls, release };
}

test('connected, a merge import queues its changes, shows Syncing then Synced, and drains the queue', async ({ page }) => {
  const problems = watch(page);
  const { calls, release } = await connectToMock(page);
  await page.goto('/#/settings');
  await expect(page.locator('html[data-shell="ready"]')).toHaveCount(1);
  const adopted = () => page.evaluate(async () => {
    const { openStore } = await import('/js/store/db.js');
    const store = await openStore();
    const state = await store.queue.getState('adoption');
    store.close();
    return state?.status;
  });
  await expect.poll(adopted).toBe('done');
  const ids = await openSeeded(page);
  const file = await exportFile(page);
  await changeTasks(page, ids.billId);
  const dialog = await pickFile(page, file);
  const overwrite = dialog.getByRole('radio', { name: 'Overwrite' });
  await expect(overwrite).toBeDisabled();
  await expect(overwrite).toHaveAccessibleDescription(/not available while connected/);
  await expect(dialog.getByRole('radio', { name: 'Merge' })).toBeChecked();
  await expect(dialog.getByRole('status').first()).toHaveText('2 added · 0 updated · 0 to recycle bin');
  calls.length = 0;
  await dialog.getByRole('button', { name: 'Import', exact: true }).click();
  const sync = dialog.locator('.import-dialog__sync');
  await expect(sync).toHaveText(/^Syncing \d+ changes?…$/);
  release();
  await expect(sync).toHaveText('Synced.');
  const queued = await page.evaluate(async () => {
    const { openStore } = await import('/js/store/db.js');
    const store = await openStore();
    const count = await store.queue.count();
    store.close();
    return count;
  });
  expect(queued).toBe(0);
  expect(calls.filter((call) => call.method !== 'GET').map((call) => `${call.method} ${call.path}`)).toEqual([
    'POST /api/tasks', `PUT /api/lists/${ids.listId}/tasks/${ids.billId}`,
  ]);
  await dialog.getByRole('button', { name: 'Done' }).click();
  await expect(dialog).toHaveCount(0);
  await expect(page.locator('.toast', { hasText: 'Imported' })).toContainText(`Imported ${file.name}: 2 added`);
  expect(problems).toEqual([]);
});
