import { expect, test } from '@playwright/test';
import { assertCloserThan, assertTopAligned, expectCloserThan, expectLeftAligned, expectRightAligned, expectStackedBelow, expectTopAligned } from './geometry.js';

// The Sharing section, the role-aware controls, and the Shared filter, against a mock of the ToDo's service.
// The mock sits on the app's own origin, so nothing reaches a live service (see connect.spec.js).

const SERVER = `http://127.0.0.1:${process.env.E2E_PORT ?? 8754}`;
const SESSION = { token: 'session-1', expiry: '2099-01-01T00:00:00Z', name: 'Jane Doe', email: 'jane@example.com', server: SERVER };
const JANE = { id: 3, email: 'jane@example.com', name: 'Jane Doe' };
const SAM = { id: 9, email: 'sam@example.com', name: 'Sam Roe' };
const WIDE = { width: 1440, height: 900 };
const FAMILY = '0192f1a2-0000-7000-8000-000000000001';
const SOLO = '0192f1a2-0000-7000-8000-000000000002';
const TIME = '2026-11-04T09:00:00Z';

const list = (id, name, fields) => ({
  id, name, description: '', 'creation-time': TIME, 'last-update-time': TIME, 'deletion-time': null, revision: 10, ...fields,
});
const task = (id, description, fields = {}) => ({
  id, description, 'owner-id': 3, 'creation-time': TIME, 'last-update-time': TIME, 'deletion-time': null, revision: 10,
  'lifecycle-rules': {
    'goal-target': 1, 'due-time': null, 'overdue-handling': 'keep', 'recurrence-unit': null,
    'recurrence-interval': null, 'recurrence-end-date': null, 'recurrence-end-count': null, timezone: null,
  },
  'current-occurrence': {
    occurrence: 1, 'start-time': TIME, 'due-time': null, 'goal-target': 1, progress: 0, status: 'ready', 'close-time': null,
  },
  ...fields,
});

const member = (listId, taskId) => ({ 'list-id': listId, 'task-id': taskId, position: 'a0', 'added-time': TIME, revision: 10 });

/**
 * Connect the page to a mock service that serves a feed and the sharing calls.
 * @param {import('@playwright/test').Page} page the page
 * @param {object} feed the feed rows: `lists`, `tasks`, and `memberships`
 * @param {object[]} [rules] the sharing rules of the family list
 * @returns {Promise<{calls: {method: string, path: string, body: any}[], rules: object[]}>} the recorded calls and the live rules
 */
async function connect(page, feed, rules = [], schema = '0.23.0') {
  const state = { calls: [], rules: [...rules], pending: [], next: 60 };
  await page.addInitScript((session) => {
    localStorage.setItem('todos.session', JSON.stringify(session));
    localStorage.setItem('todos.server-url', JSON.stringify(session.server));
  }, SESSION);
  await page.route(`${SERVER}/api/**`, (route) => {
    const request = route.request();
    const url = new URL(request.url());
    const { pathname } = url;
    const json = (body, status = 200) => route.fulfill({ status, contentType: 'application/json', body: JSON.stringify(body) });
    if (pathname === '/api/notifications') {
      return json([]);
    }
    if (pathname === '/api/status') {
      return json({ 'repository-version': schema });
    }
    if (pathname === '/api/users/me') {
      return json(JANE);
    }
    if (pathname === '/api/changes') {
      if (url.searchParams.get('cursor') === 'c1') {
        return json({ cursor: 'c1', 'has-more': false, lists: [], tasks: [], memberships: [], notes: [], tombstones: [], protocol: 1 });
      }
      return json({ cursor: 'c1', 'has-more': false, notes: [], tombstones: [], protocol: 1, ...feed });
    }
    const eventsMatch = pathname.match(/^\/api\/tasks\/([^/]+)\/events$/);
    if (eventsMatch && feed.eventsByTask?.[eventsMatch[1]]) {
      return json(feed.eventsByTask[eventsMatch[1]]);
    }
    const occMatch = pathname.match(/^\/api\/tasks\/([^/]+)\/occurrences$/);
    if (occMatch && feed.occurrencesByTask?.[occMatch[1]]) {
      return json(feed.occurrencesByTask[occMatch[1]]);
    }
    const body = request.postDataJSON?.() ?? undefined;
    state.calls.push({ method: request.method(), path: pathname, body });
    if (pathname === `/api/lists/${FAMILY}/sharing` && request.method() === 'GET') {
      return json(state.rules);
    }
    if (pathname === `/api/lists/${FAMILY}/sharing` && request.method() === 'POST') {
      state.next += 1;
      state.rules.push({ id: state.next, 'shared-list-id': FAMILY, 'shared-with-email': body['target-user-email'], 'shared-role': body['target-user-role'] });
      return json(state.rules.at(-1));
    }
    if (pathname.startsWith(`/api/lists/${FAMILY}/sharing/`) && request.method() === 'DELETE') {
      state.rules = state.rules.filter((rule) => String(rule.id) !== pathname.split('/').pop());
      return json({ result: 'ok' });
    }
    if (pathname === `/api/lists/${FAMILY}/sharing-requests` && request.method() === 'GET') {
      return json(state.pending);
    }
    if (pathname.startsWith('/api/sharing-requests/') && request.method() === 'DELETE') {
      state.pending = state.pending.filter((item) => String(item.id) !== pathname.split('/').pop());
      return json({ result: 'ok' });
    }
    if (pathname === '/api/sharing-requests' && request.method() === 'POST') {
      state.pending.unshift({ id: 5, 'target-user-email': body['target-user-email'], 'target-user-role': body['target-user-role'], 'created-at': new Date().toISOString(), 'expires-at': '2099-01-01T00:00:00Z' });
      return json({ id: 5 });
    }
    return json({});
  });
  return new Proxy(state, { get: (target, key) => target[key] });
}

/**
 * Open a route and wait until the shell has rendered it.
 * @param {import('@playwright/test').Page} page the page
 * @param {string} hash the route
 */
async function open(page, hash) {
  await page.setViewportSize(WIDE);
  await page.goto('/#/tasks');
  await expect(page.locator('html[data-shell="ready"]')).toHaveCount(1);
  // A connected app pulls its lists first; a route to a list that is not stored yet would fall back to All tasks.
  await expect(page.locator('.task-row').first()).toBeVisible();
  await page.evaluate((target) => {
    location.hash = target;
  }, hash);
}

const OWNED = {
  lists: [list(FAMILY, 'Family', { owner: JANE, role: 'owner', sharing: [] })],
  tasks: [task('t1', 'Plan the trip')],
  memberships: [member(FAMILY, 't1')],
};

const RULES = [{ id: 51, 'shared-list-id': FAMILY, 'shared-with-email': 'partner@example.com', 'shared-role': 'viewer' }];

test('older servers hide pending invitations while invitations still send', async ({ page }) => {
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
  const service = await connect(page, { ...OWNED, lists: [{ ...OWNED.lists[0], sharing: RULES }] }, RULES, '0.21.0');
  await open(page, `#/lists/${FAMILY}/edit`);
  const section = page.locator('[data-section="sharing"]');
  for (const width of [390, 1280]) {
    await page.setViewportSize({ width, height: 900 });
    const person = section.locator('[data-sharing="person"]');
    await expect(person).toHaveCount(1);
    const [select, button, ownerName, ownerRole, next] = await Promise.all([
      person.locator('select'), person.locator('button'), section.locator('.sharing__people li').first().locator('.sharing__email'),
      section.locator('.sharing__people li').first().locator('.sharing__role'), person.locator('.sharing__email'),
    ].map((locator) => locator.boundingBox()));
    assertTopAligned(select, button);
    assertCloserThan(ownerName, ownerRole, next);
  }
  await expect(section.getByRole('heading', { name: 'Pending invitations' })).toBeHidden();
  await section.getByLabel('Email address').fill('friend@example.com');
  await section.getByRole('button', { name: 'Invite' }).click();
  await section.locator('[data-sharing="confirm-invite"]').click();
  await expect(section.getByRole('status').filter({ hasText: 'friend@example.com' })).toBeVisible();
  expect(service.calls.some((call) => call.path === `/api/lists/${FAMILY}/sharing-requests`)).toBe(false);
  expect(service.calls.some((call) => call.path === '/api/sharing-requests' && call.method === 'POST')).toBe(true);
  expect(problems).toEqual([]);
});

test('an owner invites an email with a role, changes a role, and stops sharing with a person (SHR-1, SHR-2)', async ({ page }) => {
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
  const service = await connect(page, { ...OWNED, lists: [{ ...OWNED.lists[0], sharing: RULES }] }, RULES);
  await open(page, `#/lists/${FAMILY}/edit`);
  const section = page.locator('[data-section="sharing"]');
  await expect(section.getByRole('heading', { level: 4 })).toHaveText(['Invite someone', 'People with access', 'Pending invitations']);
  const access = section.locator('.sharing__part').filter({ has: page.getByRole('heading', { name: 'People with access' }) });
  await expect(access.getByRole('listitem')).toHaveText([/^Jane Doe \(you\)\s*Owner$/u, /^partner@example\.com/u]);
  await expect(section.getByText('partner@example.com')).toBeVisible();
  await expect(section.getByRole('combobox', { name: 'Role of partner@example.com' })).toHaveValue('viewer');
  await expect(section.getByLabel('Role', { exact: true })).toHaveValue('task-editor');
  await section.getByLabel('Email address').fill('friend@example.com');
  await section.getByLabel('Role', { exact: true }).selectOption('viewer');
  await section.getByRole('button', { name: 'Invite' }).click();
  const invitation = section.getByRole('group', { name: 'Confirm invitation' });
  await expect(invitation).toContainText('friend@example.com as Viewer');
  for (const width of [390, 1280]) {
    await page.setViewportSize({ width, height: 900 });
    await expectTopAligned(invitation.getByRole('button', { name: 'Cancel' }), invitation.locator('[data-sharing="confirm-invite"]'));
  }
  expect(service.calls.some((call) => call.path === '/api/sharing-requests')).toBe(false);
  await invitation.getByRole('button', { name: 'Cancel' }).click();
  await expect(section.getByRole('button', { name: 'Invite' })).toBeFocused();
  await section.getByRole('button', { name: 'Invite' }).click();
  await section.locator('[data-sharing="confirm-invite"]').click();
  await expect(section.getByRole('button', { name: 'Cancel the invitation of friend@example.com' })).toBeVisible();
  await section.getByRole('button', { name: 'Cancel the invitation of friend@example.com' }).click();
  await expect(section.getByText('No pending invitations.')).toBeVisible();
  await expect(section.getByRole('status').filter({ hasText: 'friend@example.com' })).toBeVisible();
  expect(service.calls.find((call) => call.path === '/api/sharing-requests').body)
    .toEqual({ 'list-id': FAMILY, 'target-user-email': 'friend@example.com', 'target-user-role': 'viewer' });
  await section.getByRole('combobox', { name: 'Role of partner@example.com' }).selectOption('editor');
  await expect(section.getByRole('status').filter({ hasText: 'partner@example.com is now editor.' })).toBeVisible();
  await expect(section.getByRole('combobox', { name: 'Role of partner@example.com' })).toHaveValue('editor');
  expect(service.rules.map((rule) => [rule['shared-with-email'], rule['shared-role']])).toEqual([['partner@example.com', 'editor']]);
  await expect(access.getByText('Not shared with anyone yet.')).toBeHidden();
  await section.getByRole('button', { name: 'Stop sharing with partner@example.com' }).click();
  const question = section.getByRole('group', { name: 'Stop sharing with partner@example.com' });
  await expect(question).toContainText('Stop sharing this list?');
  for (const width of [390, 1280]) {
    await page.setViewportSize({ width, height: 900 });
    await expectTopAligned(question.getByRole('button', { name: 'Keep' }), question.locator('[data-sharing="confirm-stop"]'));
  }
  await question.press('Escape');
  await expect(section.getByRole('button', { name: 'Stop sharing with partner@example.com' })).toBeFocused();
  await section.getByRole('button', { name: 'Stop sharing with partner@example.com' }).click();
  await section.locator('[data-sharing="confirm-stop"]').click();
  await expect(access.getByRole('status').filter({ hasText: 'partner@example.com no longer has access.' })).toBeVisible();
  await expect(section.getByText('partner@example.com', { exact: true })).toHaveCount(0);
  await expect(access.getByText('Not shared with anyone yet.')).toBeVisible();
  expect(service.rules).toEqual([]);
  expect(problems).toEqual([]);
});

test('the list editor ends with a Danger zone: its note above Delete list, which aligns right (LST-6)', async ({ page }) => {
  await connect(page, OWNED);
  await open(page, `#/lists/${FAMILY}/edit`);
  const zone = page.locator('.list-editor > [data-section="danger"]');
  await expect(zone.getByRole('heading', { name: 'Danger zone' })).toBeVisible();
  await expect(page.locator('.list-editor > :last-child')).toHaveAttribute('data-section', 'danger');
  const note = await zone.getByText('Deleting a list never deletes its tasks.').boundingBox();
  const button = await zone.getByRole('button', { name: 'Delete list' }).boundingBox();
  const box = await zone.boundingBox();
  expect(note.y + note.height).toBeLessThanOrEqual(button.y);
  expect(Math.abs(button.x + button.width - (box.x + box.width))).toBeLessThan(1);
});

test('Share list opens the list editor at its Sharing section (SHR-1)', async ({ page }) => {
  await connect(page, OWNED);
  await open(page, `#/lists/${FAMILY}`);
  // Name the list: until the route renders, the All tasks view's "All tasks actions" button would match a pattern.
  await page.getByRole('button', { name: 'Family actions', exact: true }).click();
  await page.getByRole('menuitem', { name: 'Share list' }).click();
  await expect(page).toHaveURL(new RegExp(`#/lists/${FAMILY}/share$`));
  await expect(page.locator('[data-section="sharing"]').getByRole('button', { name: 'Invite' })).toBeVisible();
});

test('a list shared with the user names its owner under the description, on a phone and a desktop (SHR-3)', async ({ page }) => {
  await connect(page, {
    lists: [list(FAMILY, 'Family', { description: 'Chores and repairs around the house', owner: SAM, role: 'viewer', sharing: [] })],
    tasks: [task('t1', 'Plan the trip', { 'owner-id': 9 })],
    memberships: [member(FAMILY, 't1')],
  });
  await open(page, `#/lists/${FAMILY}`);
  const parts = ['.list-view__description', '.list-view__owner'].map((name) => page.locator(name));
  for (const viewport of [{ width: 360, height: 740 }, WIDE]) {
    await page.setViewportSize(viewport);
    await expect(parts[1]).toHaveText('Shared by Sam Roe · Viewer');
    const [description, owner] = await Promise.all(parts.map((part) => part.boundingBox()));
    expect(owner.y, 'under the description').toBeGreaterThanOrEqual(description.y + description.height);
    expect(owner.x, 'from the same edge').toBe(description.x);
  }
});

test('a viewer sees the list read-only, without edit, move, or delete controls (SHR-3, SHR-4)', async ({ page }) => {
  await connect(page, {
    lists: [list(FAMILY, 'Family', { owner: SAM, role: 'viewer', sharing: [] })],
    tasks: [task('t1', 'Plan the trip', { 'owner-id': 9 })],
    memberships: [member(FAMILY, 't1')],
  });
  await open(page, `#/lists/${FAMILY}`);
  await expect(page.locator('.list-view__owner')).toHaveText('Shared by Sam Roe · Viewer');
  await expect(page.getByRole('button', { name: 'Add', exact: true })).toBeHidden();
  const row = page.locator('.task-row', { hasText: 'Plan the trip' });
  await expect(row.locator('.status-button')).toBeDisabled();
  await expect(row.locator('[data-role="more"]')).toHaveCount(0);
  await expect(row.locator('.task-row__handle')).toHaveCount(0);
  await page.getByRole('button', { name: /^[^:]+ actions$/ }).click();
  await expect(page.getByRole('menuitem')).toHaveText(['List details', 'Edit view options']);
  await page.keyboard.press('Escape');
  await row.locator('.task-row__open').click();
  const editor = page.locator('[data-editor-slot]');
  await expect(editor.locator('[data-banner="read-only"]')).toContainText('Sam Roe');
  await expect(editor.getByLabel('Description')).toBeDisabled();
  await expect(editor.getByRole('button', { name: 'Delete task' })).toBeHidden();
  await page.evaluate((target) => {
    location.hash = target;
  }, `#/lists/${FAMILY}/edit`);
  await expect(editor.getByRole('textbox', { name: 'Name' })).toBeDisabled();
  await expect(editor.getByRole('button', { name: 'Delete list' })).toBeHidden();
  await expect(editor.locator('[data-sharing="own-role"]')).toContainText('Viewer');
  await expect(editor.locator('[data-section="sharing"] input, [data-section="sharing"] select, [data-section="sharing"] button')).toHaveCount(0);
});

test('offline, the sharing controls are disabled and a banner says sharing needs a connection (SHR-6)', async ({ page, context }) => {
  await connect(page, { ...OWNED, lists: [{ ...OWNED.lists[0], sharing: RULES }] }, RULES);
  await open(page, `#/lists/${FAMILY}/edit`);
  const section = page.locator('[data-section="sharing"]');
  await expect(section.getByRole('button', { name: 'Invite' })).toBeEnabled();
  await context.setOffline(true);
  await expect(section.getByText('Sharing needs a connection.')).toBeVisible();
  for (const control of await section.locator('button, select, input').all()) {
    await expect(control).toBeDisabled();
  }
  await context.setOffline(false);
  await expect(section.getByText('Sharing needs a connection.')).toBeHidden();
  await expect(section.getByRole('button', { name: 'Invite' })).toBeEnabled();
});

test('the Shared filter of All tasks shows only the tasks of shared lists while connected (TV-7)', async ({ page }) => {
  await connect(page, {
    lists: [
      list(FAMILY, 'Family', { owner: JANE, role: 'owner', sharing: RULES }),
      list(SOLO, 'Solo', { owner: JANE, role: 'owner', sharing: [] }),
    ],
    tasks: [task('t1', 'Plan the trip'), task('t2', 'Buy paint')],
    memberships: [member(FAMILY, 't1'), member(SOLO, 't2')],
  });
  await open(page, '#/tasks/view-options');
  const options = page.locator('[data-editor-slot] .view-options');
  await options.getByRole('button', { name: /^Shared/ }).click();
  await options.getByRole('radio', { name: 'Shared', exact: true }).check();
  await expect(page.locator('.task-row__description')).toHaveText(['Plan the trip']);
  await expect(page.locator('.info-line__text')).toContainText('Shared: yes');
  await options.getByRole('radio', { name: 'Not shared' }).check();
  await expect(page.locator('.task-row__description')).toHaveText(['Buy paint']);
});

test('a task added under Shared: yes names the filter in the toast, and Show reveals it (TV-7)', async ({ page }) => {
  await connect(page, { ...OWNED, lists: [{ ...OWNED.lists[0], sharing: RULES }] }, RULES);
  await open(page, '#/tasks/view-options');
  const options = page.locator('[data-editor-slot] .view-options');
  await options.getByRole('button', { name: /^Shared/ }).click();
  await options.getByRole('radio', { name: 'Shared', exact: true }).check();
  await expect(page.locator('.task-row__description')).toHaveText(['Plan the trip']);
  await page.getByLabel('Search or add a task').fill('Paint the door');
  await page.getByRole('button', { name: 'Add', exact: true }).click();
  const toast = page.locator('.toast', { hasText: 'Task added.' });
  await expect(toast).toContainText('Shared: yes hides it.');
  await toast.getByRole('button', { name: 'Show' }).click();
  await expect(page.locator('.task-row', { hasText: 'Paint the door' })).toBeVisible();
  await expect(page.locator('.info-line__text')).not.toContainText('Shared: yes');
});

test('All tasks offers no Shared filter in local mode (TV-7)', async ({ page }) => {
  await page.setViewportSize(WIDE);
  await page.goto('/#/tasks/view-options');
  await expect(page.locator('html[data-shell="ready"]')).toHaveCount(1);
  await expect(page.locator('[data-editor-slot] .view-options').getByRole('button', { name: /^Shared/ })).toBeHidden();
});

for (const [label, width, panelRem] of [['390 px', 390, null], ['1280 px', 1280, null], ['1280 px wide panel', 1280, 40]]) {
  test(`shared task entries show authors after the time in quick entry and Status with aligned geometry at ${label}`, async ({ page }) => {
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

    await page.clock.install({ time: new Date('2026-11-17T12:00:00Z') });
    await page.setViewportSize({ width, height: 900 });
    if (panelRem) {
      await page.addInitScript((rem) => localStorage.setItem('todos.view.panels', JSON.stringify({ editor: rem })), panelRem);
    }

    const start = '2026-11-16T00:00:00Z';
    const due = '2026-11-23T00:00:00Z';
    const sharedEntries = [
      { id: 'e-you', 'task-id': 't-shared', type: 'log', occurrence: 1, 'creation-time': '2026-11-16T09:00:00Z', 'time-spent-seconds': 4200, label: 'Morning run', 'owner-id': 3, revision: 11 },
      { id: 'e-collab', 'task-id': 't-shared', type: 'log', occurrence: 1, 'creation-time': '2026-11-16T19:10:00Z', 'time-spent-seconds': 6000, label: 'Evening swim', 'owner-id': 9, revision: 12 },
      { id: 'e-former', 'task-id': 't-shared', type: 'log', occurrence: 1, 'creation-time': '2026-11-16T07:30:00Z', 'time-spent-seconds': 1800, label: 'Warmup', 'owner-id': null, revision: 13 },
    ];
    const soloEntries = [
      { id: 'e-solo', 'task-id': 't-solo', type: 'log', occurrence: 1, 'creation-time': '2026-11-16T09:00:00Z', 'time-spent-seconds': 1800, label: 'Stretch', 'owner-id': 3, revision: 14 },
    ];
    const weeklyRules = {
      'goal-direction': 'at-least', 'goal-measure': 'time', 'goal-target': 18000, 'goal-unit': null,
      'due-time': null, 'overdue-handling': 'keep', 'recurrence-unit': 'week', 'recurrence-interval': 1,
      'recurrence-end-date': null, 'recurrence-end-count': null, timezone: 'UTC',
    };
    const sharedOcc = {
      occurrence: 1, 'start-time': start, 'due-time': due, 'goal-direction': 'at-least', 'goal-measure': 'time',
      'goal-target': 18000, progress: 12000, 'time-spent-seconds': 12000, status: 'in-progress', 'close-time': null, entries: sharedEntries,
    };
    const soloOcc = {
      occurrence: 1, 'start-time': start, 'due-time': due, 'goal-direction': 'at-least', 'goal-measure': 'time',
      'goal-target': 18000, progress: 1800, 'time-spent-seconds': 1800, status: 'in-progress', 'close-time': null, entries: soloEntries,
    };
    await connect(page, {
      lists: [
        list(FAMILY, 'Family', { owner: JANE, role: 'owner', sharing: RULES }),
        list(SOLO, 'Solo', { owner: JANE, role: 'owner', sharing: [] }),
      ],
      tasks: [
        task('t-shared', 'Weekly sport', { 'lifecycle-rules': weeklyRules, 'current-occurrence': sharedOcc }),
        task('t-solo', 'Solo sport', { 'lifecycle-rules': weeklyRules, 'current-occurrence': soloOcc }),
      ],
      memberships: [member(FAMILY, 't-shared'), member(SOLO, 't-solo')],
      eventsByTask: { 't-shared': sharedEntries, 't-solo': soloEntries },
      occurrencesByTask: { 't-shared': [sharedOcc], 't-solo': [soloOcc] },
    }, RULES);

    expect((await page.goto('/#/tasks')).status()).toBe(200);
    await expect(page.locator('html[data-shell="ready"]')).toHaveCount(1);
    const sharedRow = page.locator('.task-row', { hasText: 'Weekly sport' });
    const soloRow = page.locator('.task-row', { hasText: 'Solo sport' });
    await expect(sharedRow).toBeVisible();
    await expect(page.locator('.sync-indicator')).toHaveAttribute('data-state', 'synced');

    const checkEntryRow = async (listLocator, edgeLocator, tag, hasEdit) => {
      const items = listLocator.locator('> li.entry');
      const first = items.first();
      const second = items.nth(1);
      const time = first.locator('.entry__time');
      const body = first.locator('.entry__body');
      const value = first.locator('.entry__value');
      const comment = first.locator('.entry__comment');
      const removeSvg = first.locator('.entry__remove svg');
      const firstAction = first.locator(hasEdit ? '.entry__edit' : '.entry__remove');
      const [listBox, timeBox, bodyBox, actionBox, lineMetrics] = await Promise.all([
        listLocator.boundingBox(),
        time.boundingBox(),
        body.boundingBox(),
        firstAction.boundingBox(),
        time.evaluate((node) => {
          const style = getComputedStyle(node);
          return {
            height: node.getBoundingClientRect().height,
            lineHeight: parseFloat(style.lineHeight),
            whiteSpace: style.whiteSpace,
            overflow: style.overflow,
            textOverflow: style.textOverflow,
          };
        }),
      ]);
      expect(lineMetrics.height, `${tag}: time line stays on one line`).toBeLessThan(lineMetrics.lineHeight * 1.6);
      expect(lineMetrics.whiteSpace, `${tag}: nowrap`).toBe('nowrap');
      expect(lineMetrics.overflow, `${tag}: overflow hidden`).toBe('hidden');
      expect(lineMetrics.textOverflow, `${tag}: ellipsis`).toBe('ellipsis');
      expect(timeBox.x + timeBox.width, `${tag}: time clears action button`).toBeLessThanOrEqual(actionBox.x + 0.5);
      await expectLeftAligned(time, second.locator('.entry__time'), { label: `${tag}: time left edges` });
      if (listBox.width < 576) {
        await expectStackedBelow(time, body, { label: `${tag}: body stacked below time` });
        await expectLeftAligned(time, value, { label: `${tag}: time and value left edge` });
      }
      else {
        await expectTopAligned(time, body, { label: `${tag}: time and body top-aligned` });
        expect(timeBox.x + timeBox.width, `${tag}: time clears body`).toBeLessThanOrEqual(bodyBox.x + 0.5);
      }
      await expectRightAligned(edgeLocator, removeSvg, { label: `${tag}: remove icon optical edge` });
      await expectCloserThan(value, comment, second, { label: `${tag}: intra-item proximity` });

      // Long author name stays on one line and ends in an ellipsis without overflowing.
      const longMetrics = await first.locator('.entry__who').evaluate((whoNode) => {
        const original = whoNode.textContent;
        whoNode.textContent = ' · Alexandria-Catherine-Montgomery-Featherstonehaugh-Longname';
        const line = whoNode.parentElement;
        const style = getComputedStyle(line);
        const result = {
          height: line.getBoundingClientRect().height,
          lineHeight: parseFloat(style.lineHeight),
          scrollWidth: line.scrollWidth,
          clientWidth: line.clientWidth,
          pageOverflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
        };
        whoNode.textContent = original;
        return result;
      });
      expect(longMetrics.height, `${tag}: long author stays on one line`).toBeLessThan(longMetrics.lineHeight * 1.6);
      expect(longMetrics.scrollWidth, `${tag}: long author truncates with ellipsis`).toBeGreaterThan(longMetrics.clientWidth);
      expect(longMetrics.pageOverflow, `${tag}: no horizontal overflow`).toBeLessThanOrEqual(0);
    };

    // 1. Quick entry on shared task (skip redundant wide-panel case for quick entry).
    if (!panelRem) {
      await sharedRow.locator('.status-button').click();
      const quick = sharedRow.locator('.quick-log');
      const qeList = quick.locator('.entries');
      await expect(qeList.locator('> li .entry__time')).toHaveText([
        'Mon, 19:10 · Collaborator',
        'Mon, 09:00 · You',
        'Mon, 07:30 · Former member',
      ]);
      await checkEntryRow(qeList, quick.locator('.qe-entries'), `quick-entry ${label}`, true);
      await page.keyboard.press('Escape');

      // Quick entry on unshared task keeps time alone.
      await soloRow.locator('.status-button').click();
      const soloQuick = soloRow.locator('.quick-log');
      await expect(soloQuick.locator('.entries > li .entry__time')).toHaveText(['Mon, 09:00']);
      await expect(soloQuick.locator('.entry__who')).toHaveCount(0);
      await page.keyboard.press('Escape');
    }

    // 2. Status tab on shared task.
    await sharedRow.locator('.task-row__open').click();
    const panel = page.locator('[data-editor-slot] .editor-panel');
    const statusList = panel.locator('[data-part="entries"]');
    await expect(statusList.locator('> li .entry__time')).toHaveText([
      'Mon, 19:10 · Collaborator',
      'Mon, 09:00 · You',
      'Mon, 07:30 · Former member',
    ]);
    await statusList.scrollIntoViewIfNeeded();
    await expectLeftAligned(panel.locator('[data-part="progress-box"]'), statusList.locator('> li .entry__time').first(), { label: `Status ${label}: time aligns with progress box` });
    await checkEntryRow(statusList, panel.locator('[data-part="progress-box"]'), `Status ${label}`, true);

    // 3. Status tab on unshared task keeps time alone.
    await page.goto('/#/tasks/t-solo');
    await expect(statusList.locator('> li .entry__time')).toHaveText(['Mon, 09:00']);
    await expect(statusList.locator('.entry__who')).toHaveCount(0);
    expect(problems).toEqual([]);
  });
}

for (const [label, width] of [['390 px', 390], ['1280 px', 1280]]) {
  test(`a two-week period shows full-date entry times unclipped in quick entry and Status at ${label}`, async ({ page }) => {
    await page.clock.install({ time: new Date('2026-11-17T12:00:00Z') });
    await page.setViewportSize({ width, height: 900 });
    const entries = [
      { id: 'e-collab', 'task-id': 't-shared', type: 'log', occurrence: 1, 'creation-time': '2026-11-16T19:10:00Z', 'time-spent-seconds': 6000, label: 'Evening swim', 'owner-id': 9, revision: 12 },
      { id: 'e-you', 'task-id': 't-shared', type: 'log', occurrence: 1, 'creation-time': '2026-11-10T09:00:00Z', 'time-spent-seconds': 4200, label: 'Morning run', 'owner-id': 3, revision: 11 },
    ];
    const rules = {
      'goal-direction': 'at-least', 'goal-measure': 'time', 'goal-target': 36000, 'goal-unit': null,
      'due-time': null, 'overdue-handling': 'keep', 'recurrence-unit': 'week', 'recurrence-interval': 2,
      'recurrence-end-date': null, 'recurrence-end-count': null, timezone: 'UTC',
    };
    const occurrence = {
      occurrence: 1, 'start-time': '2026-11-09T00:00:00Z', 'due-time': '2026-11-23T00:00:00Z', 'goal-direction': 'at-least', 'goal-measure': 'time',
      'goal-target': 36000, progress: 10200, 'time-spent-seconds': 10200, status: 'in-progress', 'close-time': null, entries,
    };
    await connect(page, {
      lists: [list(FAMILY, 'Family', { owner: JANE, role: 'owner', sharing: RULES })],
      tasks: [task('t-shared', 'Fortnightly sport', { 'lifecycle-rules': rules, 'current-occurrence': occurrence })],
      memberships: [member(FAMILY, 't-shared')],
      eventsByTask: { 't-shared': entries },
      occurrencesByTask: { 't-shared': [occurrence] },
    }, RULES);

    expect((await page.goto('/#/tasks')).status()).toBe(200);
    await expect(page.locator('html[data-shell="ready"]')).toHaveCount(1);
    const row = page.locator('.task-row', { hasText: 'Fortnightly sport' });
    const expected = ['2026-11-16 19:10 · Collaborator', '2026-11-10 09:00 · You'];
    const unclipped = async (times, tag) => {
      const metrics = await times.evaluateAll((nodes) => nodes.map((node) => ({ scroll: node.scrollWidth, client: node.clientWidth })));
      for (const { scroll, client } of metrics) {
        expect(scroll, `${tag}: full-date time is not clipped`).toBeLessThanOrEqual(client);
      }
    };

    await row.locator('.status-button').click();
    const quickTimes = row.locator('.quick-log .entries > li .entry__time');
    await expect(quickTimes).toHaveText(expected);
    await unclipped(quickTimes, `quick entry ${label}`);
    await page.keyboard.press('Escape');

    await row.locator('.task-row__open').click();
    const statusTimes = page.locator('[data-editor-slot] .editor-panel [data-part="entries"] > li .entry__time');
    await expect(statusTimes).toHaveText(expected);
    await unclipped(statusTimes, `Status ${label}`);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
  });
}
