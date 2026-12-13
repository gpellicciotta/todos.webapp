import { expect, test } from '@playwright/test';
import { expectLeftAligned, expectStackedBelow, expectTopAligned } from './geometry.js';

// The inbox against a mock of the ToDo's service on the app's own origin: bell, badge, the inbox view, the broadcast bar,
// and local mode. Nothing reaches a live service.

const SERVER = `http://127.0.0.1:${process.env.E2E_PORT ?? 8754}`;
const SESSION = { token: 'session-1', expiry: '2099-01-01T00:00:00Z', name: 'Jane Doe', email: 'jane@example.com', server: SERVER };

/**
 * Create a server notification.
 * @param {number} id the identifier
 * @param {object} [overrides] fields to override
 * @returns {object} the notification
 */
function notification(id, overrides = {}) {
  return {
    id, title: `Title ${id}`, message: `Message ${id}`, type: 'info', source: 'admin-broadcast', banner: false,
    'action-url': null, 'creation-time': '2026-11-07T08:00:00Z', 'read-time': null, read: false, ...overrides,
  };
}

/**
 * Mock the service's inbox endpoints over a notification list.
 * @param {import('@playwright/test').Page} page the page
 * @param {object[]} initial the notifications
 * @returns {Promise<{calls: {method: string, path: string, authorization: string}[]}>} the recorded calls
 */
async function mockInbox(page, initial) {
  let items = initial;
  const calls = [];
  await page.route(`${SERVER}/api/**`, (route) => {
    const request = route.request();
    const { pathname } = new URL(request.url());
    const json = (body) => route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(body) });
    // The public status read of the server's capabilities is no inbox call, so it is answered but not recorded.
    if (pathname === '/api/status') {
      return json({ 'repository-version': '0.23.0' });
    }
    calls.push({ method: request.method(), path: pathname, authorization: request.headers().authorization ?? '' });
    const id = Number(pathname.split('/')[3]);
    if (pathname === '/api/notifications') {
      return json(items);
    }
    if (pathname === '/api/notifications/clear-all') {
      items = [];
      return json({ success: true });
    }
    if (pathname.endsWith('/read')) {
      items = items.map((item) => (item.id === id ? { ...item, read: true, 'read-time': '2026-11-07T09:00:00Z' } : item));
      return json(items.find((item) => item.id === id));
    }
    if (request.method() === 'DELETE') {
      items = items.filter((item) => item.id !== id);
      return json({ success: true });
    }
    return route.fulfill({ status: 204 });
  });
  return { calls };
}

/**
 * Open the app and wait until the shell is ready.
 * @param {import('@playwright/test').Page} page the page
 */
async function open(page) {
  await page.goto('/#/tasks');
  await expect(page.locator('html[data-shell="ready"]')).toHaveCount(1);
}

/**
 * Store a connected session before the app starts.
 * @param {import('@playwright/test').Page} page the page
 */
async function connect(page) {
  await page.addInitScript((session) => localStorage.setItem('todos.session', JSON.stringify(session)), SESSION);
}

test('the bell opens the inbox as a view of its own, which lists the notifications', async ({ page }) => {
  await connect(page);
  const { calls } = await mockInbox(page, [notification(2), notification(1, { read: true })]);
  await open(page);
  const bell = page.getByRole('link', { name: 'Inbox, 1 unread' });
  await expect(bell).toBeVisible();
  await expect(bell.locator('[data-inbox-count]')).toHaveText('1');
  await bell.click();
  await expect(page).toHaveURL(/#\/inbox$/);
  await expect(page.locator('#app-title')).toHaveText('Inbox');
  await expect(bell).toHaveAttribute('aria-current', 'page');
  await expect(page.locator('.inbox-panel, .popover:popover-open')).toHaveCount(0);
  const view = page.locator('.app__main .inbox');
  const rows = view.locator('[data-inbox-item]');
  await expect(rows).toHaveCount(2);
  await expect(rows.first()).toContainText('Title 2');
  await expect(rows.first()).toContainText('Message 2');
  await expect(rows.first()).toHaveAttribute('data-inbox-unread', 'true');
  await expect(view.locator('[data-inbox-summary]')).toHaveText('1 unread · 2 total');
  expect(calls[0]).toEqual({ method: 'GET', path: '/api/notifications', authorization: 'Bearer session-1' });
  await page.goto('/#/lists');
  await expect(bell).not.toHaveAttribute('aria-current', 'page');
});

test('checked rows take Mark read and Discard from the toolbar, and Select all with Discard empties the inbox in one request', async ({ page }) => {
  await connect(page);
  const { calls } = await mockInbox(page, [notification(4), notification(3), notification(2), notification(1)]);
  await page.goto('/#/inbox');
  await expect(page.locator('html[data-shell="ready"]')).toHaveCount(1);
  const view = page.locator('.app__main .inbox');
  const bulk = view.getByRole('group', { name: 'Bulk actions' });
  await expect(view.locator('[data-inbox-item] button')).toHaveCount(0);
  await expect(view.getByRole('button', { name: /Discard all|Clear selection/ })).toHaveCount(0);
  await expect(bulk).toBeHidden();
  await view.getByRole('checkbox', { name: 'Select Title 4' }).check();
  await bulk.getByRole('button', { name: 'Mark read' }).click();
  await expect(view.locator('[data-inbox-item="4"]')).not.toHaveAttribute('data-inbox-unread', 'true');
  await expect(page.getByRole('link', { name: 'Inbox, 3 unread' })).toBeVisible();
  await view.getByRole('checkbox', { name: 'Select Title 3' }).check();
  await bulk.getByRole('button', { name: 'Discard' }).click();
  await expect(view.locator('[data-inbox-item]')).toHaveCount(3);
  await view.getByRole('checkbox', { name: 'Select all' }).check();
  await bulk.getByRole('button', { name: 'Discard' }).click();
  await expect(view.locator('[data-inbox-item]')).toHaveCount(0);
  await expect(view).toContainText('No notifications');
  expect(calls.filter((call) => call.method !== 'GET').map((call) => `${call.method} ${call.path}`)).toEqual([
    'POST /api/notifications/4/read', 'DELETE /api/notifications/3', 'POST /api/notifications/clear-all',
  ]);
});

for (const width of [390, 1280]) {
  test(`an error broadcast shows in the full-width bar under the top bar until dismissed, at ${width} px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await connect(page);
    const { calls } = await mockInbox(page, [
      notification(5, { type: 'error', title: 'Sync outage', message: 'Sync is paused.', banner: true }),
      notification(4, { type: 'warning', title: 'Scheduled maintenance', message: 'Sunday at 02:00 UTC.', banner: true }),
    ]);
    await open(page);
    const bar = page.locator('.app > .app__broadcast-bar');
    const banner = bar.locator('[data-notices-banner]');
    await expect(banner).toHaveCount(1);
    await expect(banner).toHaveAttribute('role', 'alert');
    await expect(banner).toHaveClass(/banner--danger/);
    await expect(banner).toContainText('Sync outage');
    await expect(page.locator('.app__banners [data-notices-banner]')).toHaveCount(0);
    const [box, top, viewport] = await Promise.all([bar.boundingBox(), page.locator('.app__top-bar').boundingBox(), page.evaluate(() => document.documentElement.clientWidth)]);
    expect(box.x).toBe(0);
    expect(Math.abs(box.x + box.width - viewport)).toBeLessThanOrEqual(1);
    expect(Math.abs(box.y - (top.y + top.height))).toBeLessThanOrEqual(1);
    await expectStackedBelow(bar, page.locator('.app__main'), { label: 'bar above the main column' });
    if (width >= 1024) {
      await expectStackedBelow(bar, page.locator('.app__sidebar'), { label: 'bar above the sidebar' });
      await expectLeftAligned(page.locator('.app__sidebar .nav-item[aria-current="page"]'), banner, { tolerance: 1, label: 'banner edge over the current nav item' });
      await expectLeftAligned(page.locator('.app__nav-toggle .icon'), banner.locator(':scope > .icon'), { label: 'banner icon under the nav glyph' });
    }
    else {
      await expectLeftAligned(page.locator('.app__top-bar > .app__brand-logo'), banner, { tolerance: 1, label: 'banner edge under the app icon' });
    }
    await banner.getByRole('link', { name: 'View all 2 alerts' }).click();
    await expect(page).toHaveURL(/#\/inbox$/);
    await expect(page.locator('.app__main .inbox [data-inbox-item]')).toHaveCount(2);
    await banner.getByRole('button', { name: 'Dismiss' }).click();
    await expect(banner).toContainText('Scheduled maintenance');
    await banner.getByRole('button', { name: 'Dismiss' }).click();
    await expect(bar).toBeHidden();
    expect(calls.filter((call) => call.method === 'POST').map((call) => call.path)).toEqual(['/api/notifications/5/read', '/api/notifications/4/read']);
    await expect(page.getByRole('link', { name: 'Inbox', exact: true })).toBeVisible();
  });
}

for (const width of [390, 1280]) {
  test(`the inbox toolbar stays at the top while the rows scroll, with a card per notification when wide, at ${width} px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 700 });
    await connect(page);
    await mockInbox(page, Array.from({ length: 12 }, (_, index) => notification(12 - index)));
    await page.goto('/#/inbox');
    await expect(page.locator('html[data-shell="ready"]')).toHaveCount(1);
    const view = page.locator('.app__main .inbox');
    const toolbar = view.locator('.inbox-view__toolbar');
    await expect(toolbar.locator('[data-selection-count]')).toHaveText('0 selected');
    await expectStackedBelow(toolbar, view.locator('[data-inbox-item]').first(), { label: 'toolbar above the rows' });
    const rem = await page.evaluate(() => parseFloat(getComputedStyle(document.documentElement).fontSize));
    expect(await toolbar.evaluate((node) => parseFloat(getComputedStyle(node).paddingBottom)), 'at least 1rem under the toolbar controls').toBeGreaterThanOrEqual(rem);
    const firstRow = view.locator('[data-inbox-item]').first();
    await expectLeftAligned(toolbar.getByRole('checkbox', { name: 'Select all' }), firstRow.getByRole('checkbox'), { tolerance: 1, label: 'Select all over the row checkboxes' });
    const rows = await view.locator('[data-inbox-item]').evaluateAll((items) => items.slice(0, 2).map((item) => ({
      ...item.getBoundingClientRect().toJSON(), radius: parseFloat(getComputedStyle(item).borderTopLeftRadius), border: parseFloat(getComputedStyle(item).borderTopWidth),
    })));
    if (width >= 1024) {
      expect(rows[1].y - rows[0].bottom, 'a gap between the cards').toBeGreaterThan(4);
      expect(rows[0].radius, 'rounded cards').toBeGreaterThan(0);
      expect(rows[0].border, 'bordered cards').toBeGreaterThan(0);
    }
    else {
      expect(Math.abs(rows[1].y - rows[0].bottom), 'rows share one card').toBeLessThanOrEqual(1);
    }
    await page.locator('.app__main').evaluate((main) => main.scrollTo(0, main.scrollHeight));
    const [bar, main] = await Promise.all([toolbar.boundingBox(), page.locator('.app__main').boundingBox()]);
    expect(Math.abs(bar.y - main.y), 'toolbar stuck to the top of the main column').toBeLessThanOrEqual(1);
    await view.getByRole('checkbox', { name: 'Select Title 1', exact: true }).check();
    await expect(toolbar.locator('[data-selection-count]')).toHaveText('1 selected');
    await expect(toolbar.getByRole('group', { name: 'Bulk actions' })).toBeInViewport();
    const bulk = toolbar.locator('[data-selection-bar]');
    const [discard, rowEnd] = await Promise.all([bulk.getByRole('button', { name: 'Discard' }).boundingBox(), firstRow.evaluate((row) => {
      const style = getComputedStyle(row);
      return row.getBoundingClientRect().right - parseFloat(style.borderRightWidth) - parseFloat(style.paddingRight);
    })]);
    expect(Math.abs(discard.x + discard.width - rowEnd), 'bulk actions end at the row content edge').toBeLessThanOrEqual(1);
    const selectAll = toolbar.locator('label').first();
    if (width >= 1024) {
      await expectTopAligned(selectAll, bulk, { label: 'one toolbar line when wide' });
    }
    else {
      await expectStackedBelow(selectAll, bulk, { label: 'bulk actions on a line of their own on a phone' });
    }
  });
}

test('local mode shows no bell, opens All tasks for the inbox route, and sends no request', async ({ page }) => {
  const { calls } = await mockInbox(page, [notification(1, { banner: true })]);
  await page.goto('/#/inbox');
  await expect(page.locator('html[data-shell="ready"]')).toHaveCount(1);
  await expect(page).toHaveURL(/#\/tasks$/);
  await expect(page.locator('.app__notifications-button')).toBeHidden();
  await expect(page.locator('.banner')).toHaveCount(0);
  await expect(page.locator('.app__broadcast-bar')).toBeHidden();
  expect(calls).toEqual([]);
});

test('an expired session shows no bell and sends no request', async ({ page }) => {
  await page.addInitScript((session) => localStorage.setItem('todos.session', JSON.stringify({ ...session, expiry: '2020-01-01T00:00:00Z' })), SESSION);
  const { calls } = await mockInbox(page, [notification(1)]);
  await open(page);
  await expect(page.locator('.app__notifications-button')).toBeHidden();
  expect(calls).toEqual([]);
});
