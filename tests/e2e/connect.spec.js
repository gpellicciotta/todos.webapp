import { expect, test } from '@playwright/test';
import { expectCenterAligned, expectLeftAligned, expectStackedBelow } from './geometry.js';

// The connect flow against mocks of Auth and the ToDo's service: sign-in, invitation only, disconnect, and local mode.
// The mocked service sits on the app's own origin: Playwright does not intercept the request a mocked redirect
// leads to, so the callback's redirect lands on the local server, and nothing reaches a live service.

const AUTH = 'https://auth.pellicciotta.com';
const SERVER = `http://127.0.0.1:${process.env.E2E_PORT ?? 8754}`;
const SESSION = { token: 'session-1', expiry: '2099-01-01T00:00:00Z', name: 'Jane Doe', email: 'jane@example.com', server: SERVER };

/**
 * Answer Auth with a redirect back to the connect route, and the service like the ToDo's server.
 * @param {import('@playwright/test').Page} page the page
 * @param {{callbackStatus?: number, realms?: string[]}} [options] the status of the code exchange, and the realms of the user
 * @returns {Promise<{url: string, method: string, authorization: string}[]>} the service requests, filled as they happen
 */
async function mockServices(page, { callbackStatus = 302, realms = ['user'] } = {}) {
  const calls = [];
  await page.addInitScript((server) => localStorage.setItem('todos.server-url', JSON.stringify(server)), SERVER);
  await page.route(`${AUTH}/**`, (route) => {
    const params = new URL(route.request().url()).searchParams;
    const state = encodeURIComponent(params.get('app-state') ?? '');
    return route.fulfill({ status: 302, headers: { location: `${params.get('app-redirect-url')}?state=${state}&authorization-code=auth-code-1` } });
  });
  await page.route(`${SERVER}/api/**`, (route) => {
    const request = route.request();
    const { pathname } = new URL(request.url());
    // The inbox loads and the first-connect adoption reads the snapshot once connected; neither is a sign-in call.
    if (pathname === '/api/notifications') {
      return route.fulfill({ status: 200, contentType: 'application/json', body: '[]' });
    }
    if (pathname === '/api/changes') {
      return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ cursor: 'c1', 'has-more': false, lists: [], tasks: [], memberships: [], notes: [], tombstones: [], protocol: 1 }) });
    }
    calls.push({ url: request.url(), method: request.method(), authorization: request.headers().authorization ?? '' });
    const json = (body) => route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(body) });
    if (pathname === '/api/auth-token/callback') {
      return callbackStatus === 302
        ? route.fulfill({ status: 302, headers: { location: '/sign-in?opc=123456&email=jane%40example.com' } })
        : route.fulfill({ status: callbackStatus, contentType: 'application/json', body: '{"error":"no access grant"}' });
    }
    if (pathname === '/api/auth-token' && request.method() === 'POST') {
      return json({ id: 7, 'bearer-token': 'session-1', 'expiration-time': '2099-01-01T00:00:00Z', 'user-id': 3, email: 'jane@example.com' });
    }
    if (pathname === '/api/users/me') {
      return json({ id: 3, name: 'Jane Doe', email: 'jane@example.com', realms });
    }
    return route.fulfill({ status: 204 });
  });
  return calls;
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
 * Read the stored session record.
 * @param {import('@playwright/test').Page} page the page
 * @returns {Promise<object|null>} the record
 */
function storedSession(page) {
  return page.evaluate(() => JSON.parse(localStorage.getItem('todos.session')));
}

test('local mode makes no network request outside the app origin', async ({ page, baseURL }) => {
  const foreign = [];
  page.on('request', (request) => {
    if (new URL(request.url()).origin !== new URL(baseURL).origin) {
      foreign.push(request.url());
    }
  });
  await open(page, '#/tasks');
  await page.getByRole('button', { name: 'Local User' }).click();
  await page.locator('.account-menu__panel').getByRole('menuitem', { name: 'Settings' }).click();
  await expect(page.locator('section[aria-labelledby="settings-connection"]')).toContainText('no longer anonymous');
  await expect(page.getByRole('button', { name: 'Connect', exact: true })).toHaveCount(0);
  expect(foreign).toEqual([]);
});

test('#/connect opens Settings at the Connection section and replaces the address', async ({ page }) => {
  await open(page, '#/connect');
  await expect(page).toHaveURL(/#\/settings$/);
  await expect(page.getByRole('heading', { name: 'Connection' })).toBeFocused();
  await expect(page.locator('section[aria-labelledby="settings-connection"]')).toContainText('no longer anonymous');
});

test('signing in from Settings returns through #/connect and lands in Settings, connected', async ({ page }) => {
  const calls = await mockServices(page);
  await open(page, '#/settings');
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page.getByText('Signed in as Jane Doe (jane@example.com)')).toBeVisible();
  await expect(page).toHaveURL(/#\/settings$/);
  // The sync engine may start its own account read before this check runs, so only the first three calls are fixed.
  expect(calls.slice(0, 3).map((call) => `${call.method} ${new URL(call.url).pathname}`)).toEqual([
    'GET /api/auth-token/callback', 'POST /api/auth-token', 'GET /api/users/me',
  ]);
  expect(new URL(calls[0].url).searchParams.get('authorization-code')).toBe('auth-code-1');
  expect(calls[1].authorization).toBe(`Basic ${Buffer.from('jane@example.com:123456').toString('base64')}`);
  expect(await storedSession(page)).toMatchObject({ token: 'session-1', email: 'jane@example.com', server: SERVER });
  await expect(page.getByRole('button', { name: 'Done' })).toHaveCount(0);
});

/**
 * Sign in from Settings and open the user menu.
 * @param {import('@playwright/test').Page} page the page
 * @returns {Promise<import('@playwright/test').Locator>} the open menu
 */
async function signInAndOpenMenu(page) {
  await open(page, '#/settings');
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page.getByText('Signed in as Jane Doe (jane@example.com)')).toBeVisible();
  await page.getByRole('button', { name: 'Jane Doe' }).click();
  const menu = page.locator('.account-menu__panel');
  await expect(menu).toBeVisible();
  return menu;
}

test('an administrator sees Admin Console above Help, linking to the server Admin Console', async ({ page }) => {
  await mockServices(page, { realms: ['user', 'admin'] });
  const menu = await signInAndOpenMenu(page);
  await expect(menu.getByRole('menuitem')).toHaveText(['Connected', 'Stats', 'Recycle bin', 'Settings', 'Admin Console', 'Help']);
  const admin = menu.getByRole('menuitem', { name: 'Admin Console' });
  await expect(admin).toHaveAttribute('href', `${SERVER}/admin/`);
  await expect(admin).not.toHaveAttribute('aria-current', 'page');
  expect(await storedSession(page)).toMatchObject({ admin: true });
});

test('a session saved before the role learns it on the next sync, and shows Admin Console without a reload', async ({ page }) => {
  await mockServices(page, { realms: ['admin'] });
  await page.addInitScript((record) => localStorage.setItem('todos.session', JSON.stringify(record)), SESSION);
  await open(page, '#/tasks');
  await expect.poll(async () => (await storedSession(page)).admin).toBe(true);
  await page.getByRole('button', { name: 'Jane Doe' }).click();
  await expect(page.locator('.account-menu__panel').getByRole('menuitem', { name: 'Admin Console' })).toBeVisible();
});

for (const width of [390, 1280]) {
  test(`Admin Console lines up with the other user menu items at ${width} px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await mockServices(page, { realms: ['admin'] });
    const menu = await signInAndOpenMenu(page);
    const [settings, admin, help] = ['Settings', 'Admin Console', 'Help'].map((name) => menu.getByRole('menuitem', { name }));
    for (const other of [settings, help]) {
      await expectLeftAligned(admin.locator('svg'), other.locator('svg'), { label: 'icon edges' });
      await expectLeftAligned(admin, other, { label: 'item edges' });
    }
    await expectCenterAligned(admin.locator('svg'), admin, { label: 'icon and its item' });
    await expectStackedBelow(settings, admin);
    await expectStackedBelow(admin, help);
    const textStart = (item) => item.evaluate((element) => {
      const range = element.ownerDocument.createRange();
      range.selectNodeContents(element.lastChild);
      return range.getBoundingClientRect().left;
    });
    expect(Math.abs(await textStart(admin) - await textStart(help))).toBeLessThanOrEqual(1);
    const [settingsBox, adminBox, helpBox] = await Promise.all([settings, admin, help].map((item) => item.boundingBox()));
    expect(Math.abs(adminBox.height - helpBox.height)).toBeLessThanOrEqual(1);
    expect(Math.abs((adminBox.y - settingsBox.y - settingsBox.height) - (helpBox.y - adminBox.y - adminBox.height))).toBeLessThanOrEqual(1);
  });
}

test('a normal user sees no Admin Console in the user menu', async ({ page }) => {
  await mockServices(page);
  const menu = await signInAndOpenMenu(page);
  await expect(menu.getByRole('menuitem')).toHaveText(['Connected', 'Stats', 'Recycle bin', 'Settings', 'Help']);
});

test('an uninvited user sees that access is by invitation only, and stays local', async ({ page }) => {
  await mockServices(page, { callbackStatus: 403 });
  await open(page, '#/settings');
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page.locator('section[aria-labelledby="settings-connection"]')).toContainText('Access to ToDo\'s is by invitation only.');
  await expect(page).toHaveURL(/#\/settings$/);
  expect(await storedSession(page)).toBeNull();
  await page.reload();
  await expect(page.locator('html[data-shell="ready"]')).toHaveCount(1);
  await expect(page.locator('.settings')).toContainText('Not connected. Your data stays on this device.');
});

test('a code that no sign-in on this device started is ignored', async ({ page }) => {
  const calls = await mockServices(page);
  await open(page, '#/connect?authorization-code=crafted');
  await expect(page).toHaveURL(/#\/settings$/);
  await expect(page.locator('section[aria-labelledby="settings-connection"]')).toContainText('Sign-in did not finish.');
  expect(calls).toEqual([]);
});

test('a return whose state differs from the one sent is rejected before any request', async ({ page }) => {
  const calls = await mockServices(page);
  let sent = null;
  await page.route(`${AUTH}/**`, (route) => {
    const params = new URL(route.request().url()).searchParams;
    sent = params.get('app-state');
    return route.fulfill({ status: 302, headers: { location: `${params.get('app-redirect-url')}?state=forged&authorization-code=auth-code-1` } });
  });
  await open(page, '#/settings');
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page.locator('section[aria-labelledby="settings-connection"]')).toContainText('Sign-in did not finish.');
  await expect(page).toHaveURL(/#\/settings$/);
  expect(sent).toMatch(/^[A-Za-z0-9_-]{22,}$/);
  expect(calls).toEqual([]);
  expect(await storedSession(page)).toBeNull();
});

test('disconnecting deletes the token and shows Local only', async ({ page }) => {
  const calls = await mockServices(page);
  await page.addInitScript((record) => {
    if (!sessionStorage.getItem('seeded')) {
      sessionStorage.setItem('seeded', '1');
      localStorage.setItem('todos.session', JSON.stringify(record));
    }
  }, SESSION);
  await open(page, '#/settings');
  const card = page.locator('section[aria-labelledby="settings-connection"]');
  await expect(card).toContainText('Signed in as Jane Doe (jane@example.com)');
  await expect(card).toContainText(SERVER);
  await expect(card.getByRole('textbox', { name: 'Server URL' })).toHaveCount(0);
  await card.getByRole('button', { name: 'Disconnect' }).click();
  const dialog = page.getByRole('dialog', { name: 'Disconnect from your account?' });
  await expect(dialog).toContainText('Your own lists and tasks stay on this device.');
  await dialog.getByRole('button', { name: 'Disconnect' }).click();
  await expect(card).toContainText('Not connected. Your data stays on this device.');
  await expect(card.getByRole('textbox', { name: 'Server URL' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Local User' })).toHaveAttribute('title', 'Local User');
  expect(await storedSession(page)).toBeNull();
  expect(calls.at(-1)).toMatchObject({ method: 'DELETE', url: `${SERVER}/api/auth-token`, authorization: 'Bearer session-1' });
});

test('Delete account marks the account on the service, disconnects, and keeps the local data', async ({ page }) => {
  const calls = await mockServices(page);
  await page.addInitScript((record) => {
    if (!sessionStorage.getItem('seeded')) {
      sessionStorage.setItem('seeded', '1');
      localStorage.setItem('todos.session', JSON.stringify(record));
    }
  }, SESSION);
  await open(page, '#/settings');
  const card = page.locator('section[aria-labelledby="settings-connection"]');
  await expect(card).toContainText('Signed in as Jane Doe (jane@example.com)');
  await card.getByRole('button', { name: 'Delete account' }).click();
  const dialog = page.getByRole('dialog', { name: 'Delete your account?' });
  await expect(dialog).toContainText('jane@example.com');
  const confirm = dialog.getByRole('button', { name: 'Delete account' });
  await expect(confirm).toBeDisabled();
  await dialog.getByRole('textbox').fill('jane@example.com');
  await confirm.click();
  await expect(card).toContainText('Not connected. Your data stays on this device.');
  expect(await storedSession(page)).toBeNull();
  const marked = calls.find((call) => call.method === 'PUT');
  expect(marked).toMatchObject({ url: `${SERVER}/api/users/3`, authorization: 'Bearer session-1' });
});

/**
 * Mock Auth, and a service that keeps the account's tasks and erases them as `DELETE /api/users/3/data?before=` does.
 * @param {import('@playwright/test').Page} page the page
 * @returns {Promise<{tasks: Map<string, object>, erases: string[]}>} the account's tasks by id, and the `before` of each erase
 */
async function mockAccount(page) {
  const account = { tasks: new Map([['old-1', { id: 'old-1', description: 'Old account task', 'creation-time': '2026-01-01T00:00:00.000Z' }]]), erases: [] };
  await mockServices(page);
  await page.route(`${SERVER}/api/**`, (route) => {
    const request = route.request();
    const url = new URL(request.url());
    if (url.pathname === '/api/tasks' && request.method() === 'POST') {
      const task = request.postDataJSON();
      account.tasks.set(task.id, task);
      return route.fulfill({ status: 201, contentType: 'application/json', body: JSON.stringify(task) });
    }
    if (url.pathname === '/api/users/3/data' && request.method() === 'DELETE') {
      const before = url.searchParams.get('before');
      account.erases.push(before);
      const erased = [...account.tasks.values()].filter((task) => task['creation-time'] < before);
      erased.forEach((task) => account.tasks.delete(task.id));
      return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ lists: 0, tasks: erased.length, notes: 0 }) });
    }
    return route.fallback();
  });
  return account;
}

/**
 * Add a task from the All tasks screen.
 * @param {import('@playwright/test').Page} page the page
 * @param {string} description the task
 */
async function addTask(page, description) {
  await open(page, '#/tasks');
  await page.getByRole('combobox', { name: 'Search or add a task' }).fill(description);
  await page.getByRole('button', { name: 'Add', exact: true }).click();
  await expect(page.getByRole('link', { name: description })).toBeVisible();
}

/**
 * Erase all data on this device through Settings.
 * @param {import('@playwright/test').Page} page the page
 */
async function deleteAllData(page) {
  await open(page, '#/settings');
  await page.getByRole('button', { name: 'Delete all data' }).click();
  const dialog = page.getByRole('dialog', { name: 'Delete all data?' });
  await dialog.getByLabel('Type DELETE to confirm').fill('DELETE');
  await dialog.getByRole('button', { name: 'Delete everything' }).click();
  await expect(page.locator('.toast', { hasText: 'All data deleted.' })).toBeVisible();
}

test('a local Delete all data erases the last account on the next connect, before the new local data uploads', async ({ page }) => {
  const account = await mockAccount(page);
  const card = page.locator('section[aria-labelledby="settings-connection"]');
  await addTask(page, 'Uploaded on the first connect');
  await open(page, '#/settings');
  await card.getByRole('button', { name: 'Sign in' }).click();
  await expect(card).toContainText('Signed in as Jane Doe (jane@example.com)');
  await expect.poll(() => [...account.tasks.values()].map((task) => task.description).sort()).toEqual(['Old account task', 'Uploaded on the first connect']);
  await card.getByRole('button', { name: 'Disconnect' }).click();
  await page.getByRole('dialog', { name: 'Disconnect from your account?' }).getByRole('button', { name: 'Disconnect' }).click();
  await expect(card).toContainText('Not connected. Your data stays on this device.');
  await deleteAllData(page);
  await addTask(page, 'Created after the erase');
  await open(page, '#/settings');
  await card.getByRole('button', { name: 'Sign in' }).click();
  await expect(card).toContainText('Signed in as Jane Doe (jane@example.com)');
  await expect.poll(() => [...account.tasks.values()].map((task) => task.description)).toEqual(['Created after the erase']);
  expect(account.erases).toHaveLength(1);
  await expect(card).not.toContainText('You deleted all data');
});

test('connecting a device never connected asks before erasing, and Keep leaves the account alone', async ({ page }) => {
  const account = await mockAccount(page);
  const card = page.locator('section[aria-labelledby="settings-connection"]');
  await deleteAllData(page);
  await addTask(page, 'Created after the erase');
  await open(page, '#/settings');
  await card.getByRole('button', { name: 'Sign in' }).click();
  const question = card.getByText('Also erase the lists and tasks of jane@example.com created before then?');
  await expect(question).toBeVisible();
  await expect(card).toContainText('You deleted all data on this device on');
  await expect(card.locator('.settings__sync-state')).toHaveText('Sync state: Waiting for your answer');
  expect([...account.tasks.keys()]).toEqual(['old-1']);
  await card.screenshot({ path: test.info().outputPath('erase-question-after-light.png') });
  await page.emulateMedia({ colorScheme: 'dark' });
  await card.screenshot({ path: test.info().outputPath('erase-question-after-dark.png') });
  await card.getByRole('button', { name: 'Keep' }).click();
  await expect(question).toHaveCount(0);
  await expect.poll(() => [...account.tasks.values()].map((task) => task.description).sort()).toEqual(['Created after the erase', 'Old account task']);
  expect(account.erases).toEqual([]);
});

test('Erase in the connect question erases the account before the local data uploads', async ({ page }) => {
  const account = await mockAccount(page);
  const card = page.locator('section[aria-labelledby="settings-connection"]');
  await deleteAllData(page);
  await addTask(page, 'Created after the erase');
  await open(page, '#/settings');
  await card.getByRole('button', { name: 'Sign in' }).click();
  await card.getByRole('button', { name: 'Erase' }).click();
  await expect(card.getByText('Also erase the lists and tasks')).toHaveCount(0);
  await expect.poll(() => [...account.tasks.values()].map((task) => task.description)).toEqual(['Created after the erase']);
  expect(account.erases).toHaveLength(1);
});

test('an expired session asks to sign in again and keeps local work going', async ({ page }) => {
  await page.addInitScript((record) => localStorage.setItem('todos.session', JSON.stringify(record)), { ...SESSION, expiry: '2000-01-01T00:00:00Z' });
  await open(page, '#/settings');
  const card = page.locator('section[aria-labelledby="settings-connection"]');
  await expect(card).toContainText('Your session expired.');
  await expect(card.getByRole('button', { name: 'Sign in again' })).toBeVisible();
  await open(page, '#/tasks');
  await page.getByRole('combobox', { name: 'Search or add a task' }).fill('Water the plants');
  await page.getByRole('button', { name: 'Add', exact: true }).click();
  await expect(page.getByRole('link', { name: 'Water the plants' })).toBeVisible();
});
