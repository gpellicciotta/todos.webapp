import { expect, test } from '@playwright/test';
import { assertRightAligned, assertTopAligned } from './geometry.js';

// The sync indicator and the Sync log screen against a mock of the ToDo's service on the app's own origin.
// The mock answers like an empty account; `mode` switches it to unreachable, to a refused version, or to a failing server.

const SERVER = `http://127.0.0.1:${process.env.E2E_PORT ?? 8754}`;
const SESSION = { token: 'session-1', expiry: '2099-01-01T00:00:00Z', name: 'Jane Doe', email: 'jane@example.com', server: SERVER };

/**
 * Connect the page to a mocked service.
 * @param {import('@playwright/test').Page} page the page
 * @returns {Promise<{mode: string}>} the control: set `mode` to `online`, `offline`, `upgrade`, or `down`
 */
async function connect(page) {
  const service = { mode: 'online', schema: '0.21.0', events: [] };
  await page.addInitScript(([server, record]) => {
    if (!sessionStorage.getItem('seeded')) {
      sessionStorage.setItem('seeded', '1');
      localStorage.setItem('todos.server-url', JSON.stringify(server));
      localStorage.setItem('todos.session', JSON.stringify(record));
    }
  }, [SERVER, SESSION]);
  await page.route(`${SERVER}/api/**`, (route) => {
    const { pathname } = new URL(route.request().url());
    const json = (body, status = 200, headers = {}) => route.fulfill({ status, headers, contentType: 'application/json', body: JSON.stringify(body) });
    if (service.mode === 'offline') {
      return route.abort('failed');
    }
    if (service.mode === 'upgrade') {
      return json({ error: 'upgrade required' }, 426, { upgrade: 'todos/0.3.0' });
    }
    if (service.mode === 'down') {
      return json({ error: 'unavailable' }, 503);
    }
    if (pathname === '/api/notifications') {
      return json([]);
    }
    if (pathname === '/api/status') {
      return json({ 'repository-version': service.schema });
    }
    if (pathname.endsWith('/events') && route.request().method() === 'POST') {
      service.events.push(route.request().postDataJSON());
      return json({});
    }
    if (pathname === '/api/changes') {
      return json({ cursor: 'c1', 'has-more': false, lists: [], tasks: [], memberships: [], notes: [], tombstones: [], protocol: 1 });
    }
    return json({});
  });
  return service;
}

for (const version of ['0.21.0', '0.23.0']) {
  test(`applies schema ${version} to log comments`, async ({ page }) => {
    const problems = [];
    page.on('console', (message) => {
      if (message.type() === 'error') {
        problems.push(message.text());
      }
    });
    page.on('pageerror', (error) => problems.push(error.message));
    page.on('requestfailed', (request) => problems.push(`${request.url()}: ${request.failure()?.errorText}`));
    page.on('response', (response) => {
      if (response.status() >= 400) {
        problems.push(`${response.status()} ${response.url()}`);
      }
    });
    const service = await connect(page);
    service.schema = version;
    await open(page, '#/tasks');
    await addTask(page, 'Schema comment');
    await page.keyboard.press('Escape');
    await page.evaluate(async () => {
      const { openStore } = await import('/js/store/db.js');
      const store = await openStore({ broadcast: true });
      const task = (await store.listTasks()).find((item) => item.description === 'Schema comment');
      await store.updateRules(task.id, { 'goal-direction': 'at-least', 'goal-measure': 'time', 'goal-target': 3600 });
      store.close();
    });
    await page.evaluate(() => {
      location.hash = '#/tasks';
    });
    const row = page.locator('.task-row', { hasText: 'Schema comment' });
    await row.getByRole('button', { name: /^Log time for Schema comment/ }).click();
    const quick = row.locator('.quick-log');
    for (const width of [390, 1280]) {
      await page.setViewportSize({ width, height: 900 });
      const [hours, minutes, closeIcon, log] = await Promise.all([
        quick.getByLabel('Hours'), quick.getByLabel('Minutes'), quick.locator('.quick-log__close svg'),
        quick.getByRole('button', { name: 'Log', exact: true }),
      ].map((locator) => locator.boundingBox()));
      assertTopAligned(hours, minutes);
      assertRightAligned(closeIcon, log);
    }
    await quick.getByLabel('Minutes').fill('5');
    await quick.getByLabel('Comment').fill('x'.repeat(150));
    await quick.getByRole('button', { name: 'Log', exact: true }).click();
    if (version === '0.21.0') {
      await expect(quick).toContainText('Use at most 100 characters.');
      expect(service.events).toHaveLength(0);
    }
    else {
      await expect.poll(() => service.events.some((event) => event.label === 'x'.repeat(150))).toBe(true);
    }
    expect(problems).toEqual([]);
  });
}

/**
 * Open a route and wait until the shell has rendered it.
 * @param {import('@playwright/test').Page} page the page
 * @param {string} hash the route
 */
async function open(page, hash) {
  await page.goto(`/${hash}`);
  await expect(page.locator('html[data-shell="ready"]')).toHaveCount(1);
}

/**
 * Add a task through the add bar.
 * @param {import('@playwright/test').Page} page the page
 * @param {string} text the description
 */
async function addTask(page, text) {
  await page.getByLabel('Search or add a task').fill(text);
  await page.getByRole('button', { name: 'Add', exact: true }).click();
  await expect(page.locator('.task-row__description', { hasText: text })).toBeVisible();
}

/**
 * Put a record into the sync log of the open database.
 * @param {import('@playwright/test').Page} page the page
 * @param {object} record the record
 */
async function seedLog(page, record) {
  await page.evaluate((entry) => new Promise((resolve, reject) => {
    const opening = indexedDB.open('todos');
    opening.onerror = () => reject(opening.error);
    opening.onsuccess = () => {
      const db = opening.result;
      const tx = db.transaction('sync-log', 'readwrite');
      tx.objectStore('sync-log').add(entry);
      tx.oncomplete = () => {
        db.close();
        resolve();
      };
      tx.onerror = () => reject(tx.error);
    };
  }), record);
}

const indicator = (page) => page.locator('.sync-indicator');

test('local mode shows Local only and a Connect link in the popover', async ({ page }) => {
  await open(page, '#/tasks');
  await expect(indicator(page)).toHaveAttribute('data-state', 'local');
  await expect(indicator(page)).toContainText('Local only');
  await indicator(page).click();
  await expect(page.locator('.sync-panel').getByRole('link', { name: 'Connect' })).toHaveAttribute('href', '#/connect');
  await expect(page.locator('[data-session-banner] .banner')).toHaveCount(0);
});

test('going offline with pending changes shows Offline · n pending, and going online syncs them', async ({ page }) => {
  const service = await connect(page);
  await open(page, '#/tasks');
  await expect(indicator(page)).toHaveAttribute('data-state', 'synced');
  service.mode = 'offline';
  await addTask(page, 'Buy paint');
  await expect(indicator(page)).toHaveAttribute('data-state', 'offline');
  await expect(indicator(page).locator('.sync-indicator__label')).toHaveText('Offline · 1 pending');
  service.mode = 'online';
  await indicator(page).click();
  await page.locator('.sync-panel').getByRole('button', { name: 'Sync now' }).click();
  await expect(indicator(page)).toHaveAttribute('data-state', 'synced');
});

test('a failing service shows Sync error with Retry in the popover', async ({ page }) => {
  const service = await connect(page);
  await open(page, '#/tasks');
  await expect(indicator(page)).toHaveAttribute('data-state', 'synced');
  service.mode = 'down';
  await addTask(page, 'Call the plumber');
  await expect(indicator(page)).toHaveAttribute('data-state', 'error');
  await indicator(page).click();
  await expect(page.locator('.sync-panel')).toContainText('The service is unavailable.');
  service.mode = 'online';
  await page.locator('.sync-panel').getByRole('button', { name: 'Retry' }).click();
  await expect(indicator(page)).toHaveAttribute('data-state', 'synced');
});

test('an overwritten value shows the dot; opening the Sync log clears it and lists the entry', async ({ page }) => {
  await connect(page);
  await open(page, '#/tasks');
  await expect(indicator(page)).toHaveAttribute('data-state', 'synced');
  await seedLog(page, {
    id: 'log-1', time: new Date().toISOString(), kind: 'overwritten', target: { type: 'rules', id: 'gone' }, field: 'due-time',
    sent: 'Fri 10:00', kept: 'Today 18:00',
  });
  await page.reload();
  await expect(page.locator('html[data-shell="ready"]')).toHaveCount(1);
  await expect(indicator(page).locator('.sync-indicator__dot')).toHaveCount(1);
  await indicator(page).click();
  await page.locator('.sync-panel').getByRole('link', { name: 'Sync log' }).click();
  await expect(page).toHaveURL(/#\/settings\/sync-log$/);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Sync log');
  const entry = page.getByRole('list', { name: 'Sync log entries' }).locator('.entry-list__item');
  await expect(entry).toHaveCount(1);
  await expect(entry.locator('.entry-list__message')).toContainText('A task');
  await expect(entry.locator('.entry-list__meta .chip--status')).toHaveText('Overwritten value');
  await expect(entry.locator('.entry-list__details')).toHaveText('Lost: Fri 10:00 · Kept: Today 18:00');
  await expect(indicator(page).locator('.sync-indicator__dot')).toHaveCount(0);
});

test('a 426 reply shows Update required; Check for update requests a worker update', async ({ page }) => {
  const service = await connect(page);
  await open(page, '#/tasks');
  await expect(indicator(page)).toHaveAttribute('data-state', 'synced');
  await page.evaluate(() => {
    window.updateChecks = 0;
    const update = async () => {
      window.updateChecks += 1;
    };
    navigator.serviceWorker.getRegistration = async () => ({ update });
  });
  service.mode = 'upgrade';
  await addTask(page, 'Water the plants');
  await expect(indicator(page)).toHaveAttribute('data-state', 'update-required');
  await indicator(page).click();
  await expect(page.locator('.sync-panel')).toContainText('0.3.0');
  await page.locator('.sync-panel').getByRole('button', { name: 'Check for update' }).click();
  await expect.poll(() => page.evaluate(() => window.updateChecks)).toBe(1);
});

test('an expired session shows Sign in needed and a banner with Sign in', async ({ page }) => {
  await connect(page);
  await page.addInitScript((record) => localStorage.setItem('todos.session', JSON.stringify({ ...record, expiry: '2000-01-01T00:00:00Z' })), SESSION);
  await open(page, '#/tasks');
  await expect(indicator(page)).toHaveAttribute('data-state', 'sign-in');
  await expect(page.locator('[data-session-banner]')).toContainText('Your session expired.');
  await page.locator('[data-session-banner]').getByRole('link', { name: 'Sign in' }).click();
  await expect(page).toHaveURL(/#\/settings$/);
  await expect(page.locator('section[aria-labelledby="settings-connection"]')).toContainText('Your session expired.');
});

test('a hidden leader tab pulls for a visible follower tab, which shows a remote change without a reload', async ({ context }) => {
  const TIME = '2026-11-04T09:00:00Z';
  const remote = {
    id: '0192f1a2-0000-7000-8000-000000000371', description: 'Remote errand', 'owner-id': 3,
    'creation-time': TIME, 'last-update-time': TIME, 'deletion-time': null, revision: 10,
    'lifecycle-rules': {
      'goal-target': 1, 'due-time': null, 'overdue-handling': 'keep', 'recurrence-unit': null,
      'recurrence-interval': null, 'recurrence-end-date': null, 'recurrence-end-count': null, timezone: null,
    },
    'current-occurrence': {
      occurrence: 1, 'start-time': TIME, 'due-time': null, 'goal-target': 1, progress: 0, status: 'ready', 'close-time': null,
    },
  };
  const feed = { tasks: [] };
  await context.addInitScript(([server, record]) => {
    localStorage.setItem('todos.server-url', JSON.stringify(server));
    localStorage.setItem('todos.session', JSON.stringify(record));
  }, [SERVER, SESSION]);
  await context.route(`${SERVER}/api/**`, (route) => {
    const { pathname } = new URL(route.request().url());
    const json = (body) => route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(body) });
    if (pathname === '/api/notifications') {
      return json([]);
    }
    if (pathname === '/api/status') {
      return json({ 'repository-version': '0.23.0' });
    }
    if (pathname === '/api/users/me') {
      return json({ id: 3, email: SESSION.email, name: SESSION.name });
    }
    if (pathname === '/api/changes') {
      return json({ cursor: 'c1', 'has-more': false, lists: [], tasks: feed.tasks, memberships: [], notes: [], tombstones: [], protocol: 1 });
    }
    return json({});
  });
  const leader = await context.newPage();
  await open(leader, '#/tasks');
  await expect(indicator(leader)).toHaveAttribute('data-state', 'synced');
  const follower = await context.newPage();
  await open(follower, '#/tasks');
  await expect(indicator(follower)).toHaveAttribute('data-state', 'synced');
  await leader.evaluate(() => {
    Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => 'hidden' });
    document.dispatchEvent(new Event('visibilitychange'));
  });
  feed.tasks = [remote];
  await follower.evaluate(() => window.dispatchEvent(new Event('focus')));
  await expect(follower.locator('.task-row__description', { hasText: 'Remote errand' })).toBeVisible({ timeout: 10_000 });
});

test('Empty recycle bin while connected purges at the service, so a fresh snapshot keeps the bin empty', async ({ page }) => {
  const service = await connect(page);
  const calls = [];
  let trashed = null;
  await page.route(`${SERVER}/api/**`, (route) => {
    const { pathname, search } = new URL(route.request().url());
    const method = route.request().method();
    calls.push(`${method} ${pathname}${search}`);
    const json = (body) => route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(body) });
    if (pathname === '/api/recycle-bin' && method === 'DELETE') {
      const count = trashed ? 1 : 0;
      trashed = null;
      return json({ lists: 0, tasks: count });
    }
    if (pathname === '/api/changes') {
      return json({ cursor: 'c1', 'has-more': false, lists: [], tasks: trashed ? [trashed] : [], memberships: [], notes: [], tombstones: [], protocol: 1 });
    }
    return pathname === '/api/notifications' ? json([]) : route.fallback();
  });
  await open(page, '#/bin');
  await expect(indicator(page)).toHaveAttribute('data-state', 'synced');
  const task = await page.evaluate(async () => {
    const { openStore } = await import('/js/store/db.js');
    const store = await openStore({ broadcast: true, tracking: () => true });
    const created = await store.createTask({ description: 'Buy paint' });
    const deleted = await store.deleteTask(created.id);
    store.close();
    return deleted;
  });
  await expect(page.locator('.bin-row', { hasText: 'Buy paint' })).toBeVisible();
  await expect(indicator(page)).toHaveAttribute('data-state', 'synced');
  trashed = { ...task, revision: 5 };
  await page.getByRole('button', { name: 'Recycle bin actions' }).click();
  await page.getByRole('menuitem', { name: 'Empty recycle bin' }).click();
  await page.getByRole('group', { name: 'Empty recycle bin' }).getByRole('button', { name: 'Delete all' }).click();
  await expect(page.locator('.bin-row')).toHaveCount(0);
  await expect.poll(() => calls.some((call) => call === 'DELETE /api/recycle-bin')).toBe(true);
  await expect.poll(() => trashed).toBeNull();
  await page.evaluate(() => new Promise((resolve, reject) => {
    const opening = indexedDB.open('todos');
    opening.onerror = () => reject(opening.error);
    opening.onsuccess = () => {
      const db = opening.result;
      const tx = db.transaction('sync-state', 'readwrite');
      tx.objectStore('sync-state').delete('cursor');
      tx.oncomplete = () => {
        db.close();
        resolve();
      };
    };
  }));
  await page.reload();
  await expect(page.locator('html[data-shell="ready"]')).toHaveCount(1);
  await expect(indicator(page)).toHaveAttribute('data-state', 'synced');
  await expect(page.locator('.bin-row')).toHaveCount(0);
  await expect(page.locator('.empty-state')).toBeVisible();
  expect(service.mode).toBe('online');
});
