import { expect, test } from '@playwright/test';
import { assertCenterAligned, expectTopAligned } from './geometry.js';

// The close button of a utility view sits in the top bar, right before the account button, so it never scrolls away (T0440).

const SERVER = `http://127.0.0.1:${process.env.E2E_PORT ?? 8754}`;
const SESSION = { token: 'session-1', expiry: '2099-01-01T00:00:00Z', name: 'Jane Doe', email: 'jane@example.com', server: SERVER };
const VIEWS = [
  ['settings', '#/settings', 'Close Settings'],
  ['help', '#/help', 'Close Help'],
  ['bin', '#/bin', 'Close the recycle bin'],
  ['sync-log', '#/settings/sync-log', 'Close the sync log'],
  ['stats', '#/stats', 'Close Stats'],
];

/**
 * Collect console errors and uncaught exceptions.
 * @param {import('@playwright/test').Page} page the page
 * @returns {string[]} the problems, filled as they happen
 */
function watch(page) {
  const problems = [];
  page.on('console', (message) => {
    if (message.type() === 'error') {
      problems.push(message.text());
    }
  });
  page.on('pageerror', (error) => problems.push(error.message));
  return problems;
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
 * Store a connected session and answer the service with one unread notification and no changes.
 * @param {import('@playwright/test').Page} page the page
 */
async function connect(page) {
  await page.addInitScript((session) => localStorage.setItem('todos.session', JSON.stringify(session)), SESSION);
  await page.route(`${SERVER}/api/**`, (route) => {
    const { pathname } = new URL(route.request().url());
    const json = (body) => route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(body) });
    if (pathname === '/api/status') {
      return json({ 'repository-version': '0.23.0' });
    }
    if (pathname === '/api/notifications') {
      return json([{
        id: 1, title: 'Title 1', message: 'Message 1', type: 'info', source: 'admin-broadcast', banner: false,
        'action-url': null, 'creation-time': '2026-11-07T08:00:00Z', 'read-time': null, read: false,
      }]);
    }
    return route.fulfill({ status: 204 });
  });
}

/**
 * Put a task and a list in the recycle bin, so the bin shows its actions button.
 * @param {import('@playwright/test').Page} page a page of the app
 */
function seedBin(page) {
  return page.evaluate(async () => {
    const { openStore } = await import('/js/store/db.js');
    const store = await openStore({ broadcast: true });
    const list = await store.createList({ name: 'Old plans' });
    const task = await store.createTask({ description: 'Sort old receipts' });
    await store.deleteTask(task.id);
    await store.deleteList(list.id);
    store.close();
  });
}

/**
 * Measure an element and its first icon.
 * @param {import('@playwright/test').Locator} locator the element
 * @returns {Promise<{box: DOMRect, glyph: DOMRect}>} the boxes
 */
function measure(locator) {
  return locator.evaluate((element) => {
    const plain = (rect) => ({ x: rect.x, y: rect.y, width: rect.width, height: rect.height });
    return { box: plain(element.getBoundingClientRect()), glyph: plain(element.querySelector('svg').getBoundingClientRect()) };
  });
}

/**
 * Check the close button of the current utility view: its place, its size, its glyph, and the room the top bar keeps.
 * @param {import('@playwright/test').Page} page the page
 * @param {string} name the accessible name
 * @param {string} label the context of failures
 */
async function expectTopBarClose(page, name, label) {
  const actions = page.locator('.app__top-bar > .app__top-actions');
  const close = actions.getByRole('button', { name, exact: true });
  await expect(close, label).toBeVisible();
  await expect(close).toHaveClass(/\bicon-button\b/);
  await expect(close).not.toHaveAttribute('title');
  expect(await close.locator('use').getAttribute('href')).toMatch(/#close$/);
  // Right before the account button, with nothing visible between them.
  expect(await close.evaluate((element) => element.nextElementSibling?.classList.contains('account-menu')), `${label}: before the account`).toBe(true);
  await expect(page.locator('.utility-close')).toHaveCount(0);
  const own = await measure(close);
  const account = await page.locator('.account-menu__button').boundingBox();
  // The size of the other top bar icon buttons, with the glyph at the same inset, so its optical edge matches.
  // The tokens give the size where no other icon button shows, such as on a phone without a bell or actions.
  const token = await page.evaluate(() => {
    const probe = document.createElement('div');
    probe.style.cssText = 'position: absolute; inline-size: var(--target-min); block-size: var(--icon-md)';
    document.body.append(probe);
    const { width, height } = probe.getBoundingClientRect();
    probe.remove();
    return { box: { width, height: width }, glyph: { width: height } };
  });
  const others = page.locator('.app__top-bar .icon-button:visible:not([data-view-close])');
  const references = [token];
  for (let index = 0; index < await others.count(); index += 1) {
    references.push(await measure(others.nth(index)));
  }
  for (const reference of references) {
    expect(Math.abs(own.box.width - reference.box.width), `${label}: width`).toBeLessThanOrEqual(0.5);
    expect(Math.abs(own.box.height - reference.box.height), `${label}: height`).toBeLessThanOrEqual(0.5);
    expect(Math.abs(own.glyph.width - reference.glyph.width), `${label}: glyph size`).toBeLessThanOrEqual(0.5);
  }
  expect(Math.abs((own.glyph.x - own.box.x) - (token.box.width - token.glyph.width) / 2), `${label}: glyph inset`).toBeLessThanOrEqual(1);
  assertCenterAligned(own.box, account, { label: `${label}: close and account center lines` });
  assertCenterAligned(own.glyph, account, { label: `${label}: close glyph and account center lines` });
  // The top bar's icon gap separates it from the account button.
  const gap = await actions.evaluate((element) => parseFloat(getComputedStyle(element).columnGap));
  expect(Math.abs(account.x - (own.box.x + own.box.width) - gap), `${label}: gap to the account`).toBeLessThanOrEqual(1);
  // The title truncates first: no top bar button overlaps it, clips, or leaves the window.
  const fit = await page.locator('.app__top-bar').evaluate((bar) => {
    const title = bar.querySelector('.app__title').getBoundingClientRect();
    const controls = [...bar.querySelectorAll('button, a')].filter((element) => element.getClientRects().length && !element.closest('[popover]'));
    return {
      overflow: bar.scrollWidth - bar.clientWidth,
      overlaps: controls.filter((element) => element.getBoundingClientRect().left < title.right - 0.5 && !element.matches('.app__nav-toggle')).length,
      outside: controls.filter((element) => element.getBoundingClientRect().right > window.innerWidth + 0.5 || element.getBoundingClientRect().left < -0.5).length,
      narrowed: controls.filter((element) => element.matches('.icon-button, .account-menu__button') && element.getBoundingClientRect().width < 43.5).length,
    };
  });
  expect(fit, `${label}: top bar fit`).toEqual({ overflow: 0, overlaps: 0, outside: 0, narrowed: 0 });
  // The view starts at the top of its column, with no in-view close row above the content.
  const view = page.locator('.app__view');
  await expectTopAligned(view, view.locator(':scope > :not([hidden])').first(), { label: `${label}: content at the view top` });
}

for (const width of [390, 1280]) {
  test.describe(`${width} px`, () => {
    test.use({ viewport: { width, height: 800 } });

    test('every utility view closes from the top bar, right before the account button', async ({ page }) => {
      const problems = watch(page);
      for (const [view, hash, name] of VIEWS) {
        await open(page, hash);
        await expect(page.locator(`.app__view[data-view="${view}"]`)).toBeVisible();
        await expectTopBarClose(page, name, `${view} ${width}px`);
      }
      expect(problems).toEqual([]);
    });

    test('primary views show no close button', async ({ page }) => {
      const problems = watch(page);
      for (const hash of ['#/tasks', '#/lists']) {
        await open(page, hash);
        await expect(page.locator('.app__top-bar').getByRole('button', { name: /^(Close|Back to) / })).toHaveCount(0);
        await expect(page.locator('.app__top-bar .icon-button[aria-label^="Close"]:visible')).toHaveCount(0);
      }
      expect(problems).toEqual([]);
    });

    test('the close button returns by pointer and keyboard, and joins the top bar tab order', async ({ page }) => {
      const problems = watch(page);
      await open(page, '#/tasks');
      // Opening a utility view still focuses the main column.
      await page.evaluate(() => {
        location.hash = '#/help';
      });
      await expect(page.locator('#main')).toBeFocused();
      const close = page.locator('.app__top-actions').getByRole('button', { name: 'Close Help' });
      await close.click();
      await expect(page).toHaveURL(/#\/tasks$/);
      await expect(close).toBeHidden();
      await page.evaluate(() => {
        location.hash = '#/settings';
      });
      const settingsClose = page.locator('.app__top-actions').getByRole('button', { name: 'Close Settings' });
      await settingsClose.focus();
      await page.keyboard.press('Tab');
      await expect(page.locator('.account-menu__button')).toBeFocused();
      await page.keyboard.press('Shift+Tab');
      await expect(settingsClose).toBeFocused();
      await page.keyboard.press('Enter');
      await expect(page).toHaveURL(/#\/tasks$/);
      await expect(page.locator('#main')).toBeFocused();
      expect(problems).toEqual([]);
    });

    test('the close button stays in sight while the view scrolls', async ({ page }) => {
      const problems = watch(page);
      await page.setViewportSize({ width, height: 500 });
      await open(page, '#/help');
      const close = page.locator('.app__top-actions').getByRole('button', { name: 'Close Help' });
      const before = await close.boundingBox();
      await page.locator('.app__main').evaluate((main) => {
        main.scrollTop = main.scrollHeight;
      });
      expect(await page.locator('.app__main').evaluate((main) => main.scrollTop)).toBeGreaterThan(0);
      await expect(close).toBeInViewport();
      expect(await close.boundingBox()).toEqual(before);
      expect(problems).toEqual([]);
    });

    test('a connected inbox and a full recycle bin fit the bell, actions, close, and account buttons', async ({ page }) => {
      await connect(page);
      await open(page, '#/inbox');
      await expect(page.getByRole('link', { name: 'Inbox, 1 unread' })).toBeVisible();
      await expectTopBarClose(page, 'Close the inbox', `inbox ${width}px`);
      await seedBin(page);
      await open(page, '#/bin');
      await expect(page.getByRole('button', { name: 'Recycle bin actions' })).toBeVisible();
      await expectTopBarClose(page, 'Close the recycle bin', `bin ${width}px`);
    });
  });
}

test('at 360 px the connected Recycle bin top bar fits the bell, actions, close, and account buttons', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await connect(page);
  await open(page, '#/tasks');
  await seedBin(page);
  await open(page, '#/bin');
  await expect(page.getByRole('link', { name: 'Inbox, 1 unread' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Recycle bin actions' })).toBeVisible();
  await expectTopBarClose(page, 'Close the recycle bin', 'bin 360px');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
});
