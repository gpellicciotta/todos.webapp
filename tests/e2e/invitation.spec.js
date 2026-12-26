import { expect, test } from '@playwright/test';
import { expectNoBorderOverlap, expectRightAligned, expectStackedBelow, expectTopAligned } from './geometry.js';

// The page an invitation email opens, against mocks of Auth and the ToDo's service on the app's own origin.

const AUTH = 'https://auth.pellicciotta.com';
const SERVER = `http://127.0.0.1:${process.env.E2E_PORT ?? 8754}`;
const SESSION = { token: 'session-1', expiry: '2099-01-01T00:00:00Z', name: 'Jane Doe', email: 'jane@example.com', server: SERVER, admin: false };
const LIST = '0192f1a2-0000-7000-8000-000000000001';
const HASH = '#/invitations/318?otp=abc';
const SHARED = {
  id: LIST, name: 'Groceries', description: '', role: 'task-editor', owner: { id: 9, name: 'Alice', email: 'alice@example.com' },
  'owner-id': 9, 'creation-time': '2026-12-01T08:00:00Z', 'last-update-time': '2026-12-01T08:00:00Z', 'deletion-time': null, revision: 1, sharing: [],
};
const NOTIFICATION = {
  id: 41, title: 'Invitation to “Groceries”', message: 'Alice (alice@example.com) invites you to this list as task editor.', type: 'info', source: 'list-sharing',
  banner: false, 'action-url': `${SERVER}/${HASH}`, 'creation-time': '2026-12-26T08:00:00Z', 'read-time': null, read: false,
};

/**
 * Answer Auth and the service; the shared list joins the change feed once the invitation is accepted.
 * @param {import('@playwright/test').Page} page the page
 * @param {{session?: object|null, open?: boolean, notify?: boolean}} [options] the stored session, whether the invitation is open,
 *   and whether the inbox holds it until it is answered
 * @returns {Promise<{answers: string[], problems: string[]}>} the invitation calls, and console errors and exceptions
 */
async function mock(page, { session = null, open = true, notify = false } = {}) {
  const answers = [];
  const problems = [];
  let accepted = false;
  let answered = false;
  page.on('console', (message) => message.type() === 'error' && problems.push(message.text()));
  page.on('pageerror', (error) => problems.push(error.message));
  await page.addInitScript(([server, record]) => {
    localStorage.setItem('todos.server-url', JSON.stringify(server));
    if (record) {
      localStorage.setItem('todos.session', JSON.stringify(record));
    }
  }, [SERVER, session]);
  await page.route(`${AUTH}/**`, (route) => {
    const params = new URL(route.request().url()).searchParams;
    return route.fulfill({ status: 302, headers: { location: `${params.get('app-redirect-url')}?state=${encodeURIComponent(params.get('app-state'))}&authorization-code=auth-code-1` } });
  });
  await page.route(`${SERVER}/api/**`, (route) => {
    const request = route.request();
    const { pathname, search } = new URL(request.url());
    const json = (body, status = 200) => route.fulfill({ status, contentType: 'application/json', body: JSON.stringify(body) });
    if (pathname === '/api/sharing-requests/318') {
      answers.push(`${request.method()} ${search} ${request.headers().authorization ?? 'anonymous'}`);
      if (!open) {
        return json({ status: 'error' }, 404);
      }
      answered ||= request.method() === 'PUT' || search.includes('accept=false');
      if (request.method() === 'PUT') {
        accepted = true;
        return json({ status: 'ok', 'list-id': LIST });
      }
      return json(search.includes('accept=false') ? { status: 'ok' } : {
        id: 318, 'list-name': 'Groceries', 'target-user-email': 'jane@example.com', 'target-user-role': 'task-editor',
        'requester-name': 'Alice', 'requester-email': 'alice@example.com',
      });
    }
    if (pathname === '/api/auth-token/callback') {
      return json({ email: 'jane@example.com', 'one-time-passcode': '123456' });
    }
    if (pathname === '/api/auth-token') {
      return json({ id: 7, 'bearer-token': 'session-1', 'expiration-time': '2099-01-01T00:00:00Z', 'user-id': 3, email: 'jane@example.com' });
    }
    if (pathname === '/api/users/me') {
      return json({ id: 3, name: 'Jane Doe', email: 'jane@example.com', realms: ['user'] });
    }
    if (pathname === '/api/changes') {
      return json({ cursor: accepted ? 'c2' : 'c1', 'has-more': false, lists: accepted ? [SHARED] : [], tasks: [], memberships: [], notes: [], tombstones: [], protocol: 1 });
    }
    if (pathname === '/api/status') {
      return json({ 'repository-version': '0.27.0' });
    }
    return pathname === '/api/notifications' ? json(notify && !answered ? [NOTIFICATION] : []) : route.fulfill({ status: 204 });
  });
  return { answers, problems };
}

/**
 * Open a route and wait until the shell has rendered it.
 * @param {import('@playwright/test').Page} page the page
 */
async function open(page) {
  await page.goto(`/${HASH}`);
  await expect(page.locator('html[data-shell="ready"]')).toHaveCount(1);
}

test('a signed-out recipient signs in, returns to the invitation, accepts, and lands on the list', async ({ page }) => {
  const { answers, problems } = await mock(page);
  await open(page);
  await expect(page.getByRole('heading', { name: 'Join “Groceries”' })).toBeVisible();
  expect(answers).toEqual(['GET ?otp=abc anonymous']);
  await page.getByRole('button', { name: 'Sign in to accept' }).click();
  await expect(page.getByRole('button', { name: 'Accept', exact: true })).toBeVisible();
  expect(page.url()).toBe(`${SERVER}/${HASH}`);
  expect(answers.some((answer) => answer.startsWith('PUT'))).toBe(false);
  await page.getByRole('button', { name: 'Accept', exact: true }).click();
  await expect(page).toHaveURL(new RegExp(`#/lists/${LIST}$`));
  await expect(page.locator('.app__view[data-view="list"]')).toBeVisible();
  await expect(page.locator('.app__top-bar')).toContainText('Groceries');
  expect(answers.at(-1)).toBe('PUT  Bearer session-1');
  expect(problems).toEqual([]);
});

test('denying needs no sign-in and leaves the page through All tasks', async ({ page }) => {
  const { answers, problems } = await mock(page);
  await open(page);
  await page.getByRole('button', { name: 'Deny' }).click();
  await expect(page.getByRole('heading', { name: 'Invitation denied' })).toBeFocused();
  expect(answers.at(-1)).toBe('GET ?accept=false&otp=abc anonymous');
  await page.getByRole('link', { name: 'Go to All tasks' }).click();
  await expect(page).toHaveURL(/#\/tasks$/);
  expect(problems).toEqual([]);
});

test('an invitation opens from the inbox in the same tab, and leaves the inbox once denied', async ({ page, context }) => {
  const { answers, problems } = await mock(page, { session: SESSION, notify: true });
  await page.goto('/#/inbox');
  await expect(page.locator('html[data-shell="ready"]')).toHaveCount(1);
  await expect(page.getByRole('link', { name: 'Inbox, 1 unread' })).toBeVisible();
  await page.getByRole('link', { name: 'Open: Invitation to “Groceries”' }).click();
  await expect(page.getByRole('heading', { name: 'Join “Groceries”' })).toBeVisible();
  expect(page.url()).toBe(`${SERVER}/${HASH}`);
  expect(context.pages()).toHaveLength(1);
  await page.getByRole('button', { name: 'Deny' }).click();
  await expect(page.getByRole('heading', { name: 'Invitation denied' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Inbox', exact: true })).toBeVisible();
  expect(answers.at(-1)).toContain('accept=false');
  await page.goBack();
  await expect(page.locator('.app__main .inbox')).toContainText('No notifications');
  expect(problems).toEqual([]);
});

test('a device connected to another account goes to Settings instead', async ({ page }) => {
  await mock(page, { session: { ...SESSION, email: 'bob@example.com' } });
  await open(page);
  await expect(page.getByRole('status').filter({ hasText: 'bob@example.com is connected on this device' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Accept' })).toHaveCount(0);
  await page.getByRole('link', { name: 'Open Settings' }).click();
  await expect(page.getByRole('heading', { name: 'Connection' })).toBeVisible();
});

test('a closed invitation says so, and Escape leaves it', async ({ page }) => {
  await mock(page, { open: false });
  await open(page);
  await expect(page.getByRole('heading', { name: 'This invitation is no longer open' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Close the invitation' })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page).toHaveURL(/#\/tasks$/);
});

for (const width of [390, 1280]) {
  for (const colorScheme of ['light', 'dark']) {
    test(`the card lines up at ${width} px in the ${colorScheme} theme`, async ({ page }) => {
      await page.setViewportSize({ width, height: 800 });
      await page.emulateMedia({ colorScheme });
      const { problems } = await mock(page, { session: SESSION });
      await open(page);
      const [deny, accept] = ['Deny', 'Accept'].map((name) => page.getByRole('button', { name, exact: true }));
      await expectTopAligned(deny, accept, { label: 'answers' });
      await expectStackedBelow(page.locator('.invitation__body'), accept, { minGap: 8, label: 'answers under the text' });
      await expectRightAligned(accept, page.locator('.invitation__body'), { label: 'answers at the end edge' });
      await expectNoBorderOverlap(page.locator('.invitation'), { label: 'invitation' });
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
      if (process.env.SHOTS) {
        await page.screenshot({ path: `${process.env.SHOTS}/after-${width}-${colorScheme}.png` });
      }
      expect(problems).toEqual([]);
    });
  }
}
