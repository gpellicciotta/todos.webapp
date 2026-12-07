import { expect, test } from '@playwright/test';
import { expectCloserThan, expectLeftAligned, expectStackedBelow } from './geometry.js';

const SERVER = `http://127.0.0.1:${process.env.E2E_PORT ?? 8754}`;
const SESSION = { token: 'session-1', expiry: '2099-01-01T00:00:00Z', name: 'Jane Doe', email: 'jane@example.com', server: SERVER };
const JANE = { id: 3, email: 'jane@example.com', name: 'Jane Doe' };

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

function serveAccount(shared) {
  return (route) => {
    const request = route.request();
    const { pathname } = new URL(request.url());
    const json = (body, status = 200, headers = {}) => route.fulfill({ status, headers, contentType: 'application/json', body: JSON.stringify(body) });
    const tag = () => `"v${shared.version}"`;
    const view = () => ({ settings: Object.fromEntries([...shared.settings].sort(([a], [b]) => a.localeCompare(b))) });
    if (pathname === '/api/calendar-feeds' || pathname === '/api/notifications') {
      return json([]);
    }
    if (pathname === '/api/users/me') {
      return json(JANE);
    }
    if (pathname === '/api/changes') {
      return json({ cursor: 'c1', 'has-more': false, protocol: 1, lists: [], tasks: [], memberships: [], notes: [], tombstones: [] });
    }
    if (pathname === '/api/users/me/settings') {
      if (request.method() === 'GET') {
        if (request.headers()['if-none-match'] === tag()) {
          return route.fulfill({ status: 304, headers: { etag: tag() } });
        }
        return json(view(), 200, { etag: tag() });
      }
      const body = request.postDataJSON();
      for (const [name, value] of Object.entries(body.settings)) {
        const time = body['edit-times']?.[name] ?? new Date().toISOString();
        const stored = shared.settings.get(name);
        if (!stored || Date.parse(time) >= Date.parse(stored['edit-time'])) {
          shared.settings.set(name, { value, 'edit-time': time });
          shared.version += 1;
        }
      }
      return json(view(), 200, { etag: tag() });
    }
    return json({});
  };
}

for (const width of [390, 1280]) {
  test(`shows local connect hint with no requests at ${width}px`, async ({ page }) => {
    const problems = watch(page);
    const apiRequests = [];
    await page.setViewportSize({ width, height: 900 });
    await page.route('**/api/**', (route) => {
      apiRequests.push(route.request().url());
      return route.abort();
    });
    const response = await page.goto('/#/settings');
    expect(response.status()).toBe(200);
    await expect(page.locator('html[data-shell="ready"]')).toHaveCount(1);

    const section = page.locator('section[aria-labelledby="settings-daily-digest"]');
    await expect(section.locator('h2')).toHaveText('Daily email digest');
    await expect(section.getByRole('switch')).toHaveCount(0);
    const hint = section.locator('.settings__hint');
    const link = section.getByRole('link', { name: 'Connect to turn on the daily email digest.' });
    await expect(link).toHaveAttribute('href', '#/connect');
    await expectLeftAligned(section.locator('h2'), hint);
    await expectLeftAligned(section.locator('h2'), link);
    await expectStackedBelow(hint, link);
    expect(apiRequests).toEqual([]);
    expect(problems).toEqual([]);
  });

  test(`configures, validates, syncs, and persists the daily email digest at ${width}px`, async ({ page }) => {
    const problems = watch(page);
    const shared = { settings: new Map(), version: 1 };
    await page.setViewportSize({ width, height: 900 });
    await page.addInitScript(([origin, record]) => {
      if (!localStorage.getItem('todos.session')) {
        localStorage.setItem('todos.server-url', JSON.stringify(origin));
        localStorage.setItem('todos.session', JSON.stringify(record));
      }
    }, [SERVER, SESSION]);
    await page.route(`${SERVER}/api/**`, serveAccount(shared));

    const response = await page.goto('/#/settings?section=daily-digest');
    expect(response.status()).toBe(200);
    await expect(page.locator('html[data-shell="ready"]')).toHaveCount(1);

    const section = page.locator('section[aria-labelledby="settings-daily-digest"]');
    const heading = section.locator('#settings-daily-digest');
    await expect(heading).toBeFocused();

    const toggle = section.getByRole('switch', { name: 'Send a daily email digest' });
    const time = section.getByLabel('Send around');
    const zone = section.getByLabel('Time zone');
    await expect(toggle).not.toBeChecked();
    await expect(time).toHaveValue('07:30');
    await expect(time).toBeDisabled();
    await expect(zone).toBeDisabled();

    const switchRow = section.locator('.switch');
    const switchHint = section.locator('#settings-daily-digest-hint');
    await expectLeftAligned(heading, switchRow);
    await expectLeftAligned(heading, switchHint);
    await expectStackedBelow(switchRow, switchHint);
    await expectStackedBelow(switchHint, time);
    await expectStackedBelow(time, zone);
    await expectCloserThan(switchRow, switchHint, page.locator('section[aria-labelledby="settings-calendar-feed"]'));

    await toggle.click();
    await expect(toggle).toBeChecked();
    await expect(time).toBeEnabled();
    await expect(zone).toBeEnabled();
    await expect.poll(() => shared.settings.get('todos.daily-digest')?.value).toEqual({ enabled: true, time: '07:30' });
    await expect.poll(() => typeof shared.settings.get('timezone')?.value === 'string' && shared.settings.get('timezone').value.length > 0).toBe(true);

    await time.fill('08:45');
    await expect.poll(() => shared.settings.get('todos.daily-digest')?.value).toEqual({ enabled: true, time: '08:45' });

    await zone.fill('Mars/Olympus');
    await zone.blur();
    await expect(zone).toHaveAttribute('aria-invalid', 'true');
    await expect(section.locator('#settings-daily-digest-timezone-error')).toBeVisible();

    await zone.fill('America/New_York');
    await zone.blur();
    await expect(zone).not.toHaveAttribute('aria-invalid', 'true');
    await expect.poll(() => shared.settings.get('timezone')?.value).toBe('America/New_York');

    const overflow = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);
    expect(overflow).toBe(false);

    await page.reload();
    await expect(page.locator('html[data-shell="ready"]')).toHaveCount(1);
    await expect(toggle).toBeChecked();
    await expect(time).toHaveValue('08:45');
    await expect(zone).toHaveValue('America/New_York');
    expect(problems).toEqual([]);
  });
}
