import { expect, test } from '@playwright/test';
import { expectLeftAligned, expectStackedBelow, expectTopAligned } from './geometry.js';

const server = `http://127.0.0.1:${process.env.E2E_PORT ?? 8754}`;
const listId = '0192f1a2-0000-7000-8000-000000000001';

for (const width of [390, 1280]) {
  test(`manages both calendar feeds at ${width}px`, async ({ page, context }) => {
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
    await page.setViewportSize({ width, height: 900 });
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    await page.addInitScript((origin) => {
      localStorage.setItem('todos.session', JSON.stringify({ token: 'session', expiry: '2099-01-01T00:00:00Z', name: 'Jane', email: 'jane@example.com', server: origin }));
      localStorage.setItem('todos.server-url', JSON.stringify(origin));
    }, server);
    const feeds = [];
    await page.route('**/api/**', (route) => {
      const request = route.request();
      const path = new URL(request.url()).pathname;
      const json = (body, status = 200) => route.fulfill({ status, contentType: 'application/json', body: JSON.stringify(body) });
      if (path === '/api/calendar-feeds' && request.method() === 'GET') {
        return json(feeds);
      }
      if (path === '/api/calendar-feeds' && request.method() === 'POST') {
        const scope = request.postDataJSON()['list-id'];
        const feed = { id: scope ?? 'all', 'list-id': scope, url: `${server}/feed-${scope ?? 'all'}.ics` };
        feeds.push(feed);
        return json(feed, 201);
      }
      if (path.startsWith('/api/calendar-feeds/') && path.endsWith('/rotate')) {
        const feed = feeds.find((item) => item.id === path.split('/')[3]);
        feed.url += '?new';
        return json(feed);
      }
      if (path.startsWith('/api/calendar-feeds/') && request.method() === 'DELETE') {
        feeds.splice(feeds.findIndex((item) => item.id === path.split('/')[3]), 1);
        return route.fulfill({ status: 204 });
      }
      if (path === '/api/status') {
        return json({ 'repository-version': '0.24.0' });
      }
      if (path === '/api/users/me') {
        return json({ id: 3, name: 'Jane', email: 'jane@example.com' });
      }
      if (path === '/api/changes') {
        return json({ cursor: 'c1', 'has-more': false, protocol: 1, notes: [], tombstones: [], tasks: [], memberships: [], lists: [{ id: listId, name: 'Home', description: '', 'creation-time': '2026-01-01T00:00:00Z', 'last-update-time': '2026-01-01T00:00:00Z', 'deletion-time': null, revision: 1, role: 'owner', owner: { id: 3, name: 'Jane' }, sharing: [] }] });
      }
      if (path.endsWith('/sharing') || path.endsWith('/sharing-requests') || path === '/api/notifications') {
        return json([]);
      }
      return json({});
    });
    const response = await page.goto('/#/settings');
    expect(response.status()).toBe(200);
    for (const hash of ['#/settings', `#/lists/${listId}/edit`]) {
      await page.evaluate((target) => {
        location.hash = target; 
      }, hash);
      const section = hash === '#/settings' ? page.locator('#settings-calendar-feed').locator('..') : page.locator('[data-section="calendar-feed"]');
      await expect(section.getByText('Calendar feed')).toBeVisible();
      await section.getByRole('button', { name: 'Create calendar link' }).click();
      const input = section.getByRole('textbox');
      await expect(input).toBeFocused();
      await expectLeftAligned(input, section.getByRole('button', { name: 'Copy link' }));
      await expectStackedBelow(input, section.getByRole('button', { name: 'Copy link' }));
      await expectTopAligned(section.getByRole('button', { name: 'Copy link' }), section.getByRole('button', { name: 'Reset link' }));
      await section.getByRole('button', { name: 'Copy link' }).click();
      await expect(page.getByText('Calendar link copied.').last()).toBeVisible();
      await section.getByRole('button', { name: 'Reset link' }).click();
      await page.getByRole('dialog').getByRole('button', { name: 'Reset link' }).click();
      await expect(input).toHaveValue(/\?new$/);
      await section.getByRole('button', { name: 'Remove link' }).click();
      await page.getByRole('dialog').getByRole('button', { name: 'Remove link' }).click();
      await expect(section.getByRole('button', { name: 'Create calendar link' })).toBeVisible();
    }
    expect(problems).toEqual([]);
  });
}
