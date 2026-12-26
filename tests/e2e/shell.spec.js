import { expect, test } from '@playwright/test';
import { assertLeftAligned, assertTopAligned, expectCenterAligned, expectCloserThan, expectStackedBelow } from './geometry.js';

const COMPACT = { width: 390, height: 844 };
const WIDE = { width: 1440, height: 900 };

test('the desktop add bar stays between the sidebar and open side panel', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto('/');
  await ready(page);
  const listId = await createList(page, 'Home');
  await page.goto(`/#/lists/${listId}`);
  await page.getByRole('link', { name: 'Buy paint' }).click();
  await expect(page.locator('.app__side-panel .editor-panel')).toBeVisible();
  const [bar, sidebar, panel] = await Promise.all(['.app__action-bar', '.app__sidebar', '.app__side-panel'].map((selector) => page.locator(selector).boundingBox()));
  expect(bar.x).toBeGreaterThanOrEqual(sidebar.x + sidebar.width - 1);
  expect(bar.x + bar.width).toBeLessThanOrEqual(panel.x + 1);
  expect(sidebar.y + sidebar.height).toBeCloseTo(900, 0);
  expect(panel.y + panel.height).toBeCloseTo(900, 0);
});

test('list creation stays in the main Lists view', async ({ page }) => {
  const problems = watch(page);
  await page.setViewportSize(WIDE);
  await page.goto('/#/lists');
  await ready(page);
  await expect(page.locator('.app__sidebar').getByRole('link', { name: 'New list' })).toHaveCount(0);
  await expect(page.locator('.app__sidebar .nav-item__label')).toHaveText(['All tasks', 'Lists']);
  await expect(page.locator('.app__overlays .fab')).toHaveCount(0);
  const field = page.locator('.app > .app__action-bar .lists-find').getByRole('textbox', { name: 'Search or add a list' });
  await expect(field).toBeVisible();
  await field.fill('Garden');
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/#\/lists\/[^/]+\/edit$/);
  await expect(page.getByRole('textbox', { name: 'Name', exact: true })).toBeFocused();
  expect(problems).toEqual([]);
});

test('the view menu sits beside the user button at every width, and leaves no empty row below the top bar', async ({ page }) => {
  const problems = watch(page);
  await page.setViewportSize(WIDE);
  await page.goto('/#/tasks');
  await ready(page);
  await page.getByLabel('Search or add a task').fill('Buy paint');
  await page.keyboard.press('Enter');
  const header = page.locator('.app__top-bar').getByRole('button', { name: 'All tasks actions' });
  await expect(header).toBeVisible();
  await expect(page.locator('.view-header').getByRole('button')).toHaveCount(0);
  const [button, user] = await Promise.all([header.boundingBox(), page.locator('.account-menu__button').boundingBox()]);
  expect(button.x + button.width).toBeLessThanOrEqual(user.x);
  await header.click();
  await page.getByRole('menuitem', { name: 'Edit view options' }).click();
  await expect(page).toHaveURL(/#\/tasks\/view-options$/);
  await page.goto('/#/settings');
  await expect(page.locator('.app__top-bar').getByRole('button', { name: /actions$/ })).toHaveCount(0);
  await page.goto('/#/tasks');
  await page.setViewportSize(COMPACT);
  for (const width of [COMPACT.width, 360]) {
    await page.setViewportSize({ width, height: COMPACT.height });
    await expect(header).toBeVisible();
    await expect(page.locator('.view-header')).toBeHidden();
    const [actions, account, bar, row] = await Promise.all([header.boundingBox(), page.locator('.account-menu__button').boundingBox(),
      page.locator('.app__top-bar').boundingBox(), page.locator('.app__view[data-view="tasks"] .task-row').first().boundingBox()]);
    expect(actions.x + actions.width).toBeLessThanOrEqual(account.x);
    expect(actions.y).toBeLessThan(bar.y + bar.height);
    expect(actions.width).toBeGreaterThanOrEqual(44);
    // The rows start one gutter below the top bar, with no row of their own for the button.
    expect(row.y - (bar.y + bar.height)).toBeLessThan(24);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0);
  }
  await header.click();
  await expect(page.getByRole('menuitem', { name: 'Edit view options' })).toBeInViewport({ ratio: 1 });
  await page.getByRole('menuitem', { name: 'Edit view options' }).click();
  await expect(page).toHaveURL(/#\/tasks\/view-options$/);
  expect(problems).toEqual([]);
});

test('row views fill the main area at 1440 px while Settings keeps the 45rem column', async ({ page }) => {
  const problems = watch(page);
  await page.setViewportSize(WIDE);
  await page.goto('/#/tasks');
  await ready(page);
  const listId = await createList(page, 'Home');
  await page.evaluate(async (id) => {
    const { openStore } = await import('/js/store/db.js');
    const store = await openStore({ broadcast: true });
    const long = 'Buy paint for the living room walls, the hallway, and the two bedrooms upstairs before the weekend';
    await store.createTask({ description: long }, { lists: [id] });
    const gone = await store.createTask({ description: `${long}, then return the old brushes` }, { lists: [id] });
    await store.deleteTask(gone.id);
    store.close();
  }, listId);
  const widthOf = (selector) => page.locator(selector).first().evaluate((el) => el.getBoundingClientRect().width);
  const main = await widthOf('.app__main');
  const rows = [
    ['/#/tasks', '.app__view[data-view="tasks"] .task-row'],
    [`/#/lists/${listId}`, '.app__view[data-view="list"] .task-row'],
    ['/#/lists', '.app__view[data-view="lists"] .list-row'],
    ['/#/bin', '.app__view[data-view="bin"] .bin-row'],
  ];
  for (const [route, selector] of rows) {
    await page.goto(route);
    await expect(page.locator(selector).first()).toBeVisible();
    expect(await widthOf(selector), route).toBeGreaterThan(720);
    expect(await widthOf(selector), route).toBeGreaterThan(main - 160); // list rows sit beside a drag handle and move buttons
  }
  // The action bar fills the main column between the sidebar and the side panel, and the add block fills it between the content gutters.
  await page.goto('/#/tasks');
  await expect(page.locator('.app__action-bar > .add-block')).toBeVisible();
  const content = await page.locator('.app > .app__action-bar').evaluate((element) => {
    const style = getComputedStyle(element);
    return element.clientWidth - parseFloat(style.paddingInlineStart) - parseFloat(style.paddingInlineEnd);
  });
  expect(await widthOf('.app > .app__action-bar')).toBe(main);
  expect(Math.abs((await widthOf('.app__action-bar > .add-block')) - content)).toBeLessThanOrEqual(1);
  await page.goto('/#/settings');
  await expect(page.locator('.app__view[data-view="settings"]')).toBeVisible();
  expect(Math.round(await widthOf('.app__view[data-view="settings"]'))).toBe(720);
  expect(problems).toEqual([]);
});

test('dragging the separators resizes the sidebar and the editor, and the widths survive a reload', async ({ page }) => {
  const problems = watch(page);
  await page.setViewportSize(WIDE);
  await page.goto('/#/lists/new');
  await ready(page);
  const sidebar = page.getByRole('separator', { name: 'Resize lists sidebar' });
  const editor = page.getByRole('separator', { name: 'Resize task editor' });
  const widthOf = (selector) => page.locator(selector).evaluate((element) => Math.round(element.getBoundingClientRect().width));
  await expect(editor).toBeVisible();
  const grab = async (separator, dx) => {
    const box = await separator.boundingBox();
    await page.mouse.move(box.x + box.width / 2, box.y + 100);
    await page.mouse.down();
    await page.mouse.move(box.x + box.width / 2 + dx, box.y + 100, { steps: 4 });
    await page.mouse.up();
  };
  await grab(sidebar, 64);
  await grab(editor, -80);
  expect(await widthOf('.app__sidebar')).toBe(320);
  expect(await widthOf('[data-editor-slot]')).toBe(480);
  await page.reload();
  await ready(page);
  expect(await widthOf('.app__sidebar')).toBe(320);
  expect(await widthOf('[data-editor-slot]')).toBe(480);
  await sidebar.dblclick();
  expect(await widthOf('.app__sidebar')).toBe(256);
  expect(problems).toEqual([]);
});

test('the editor limits follow the rail and hidden sidebar, and reopening restores the stored widths', async ({ page }) => {
  const problems = watch(page);
  await page.setViewportSize({ width: 1100, height: 800 });
  await page.goto('/');
  await ready(page);
  const id = await page.evaluate(async () => {
    const { openStore } = await import('/js/store/db.js');
    const store = await openStore({ broadcast: true });
    const task = await store.createTask({ description: 'Sand the fence' });
    store.close();
    return task.id;
  });
  await page.goto(`/#/tasks/${id}`);
  const editor = page.getByRole('separator', { name: 'Resize task editor' });
  const toggle = page.locator('.app__top-bar > .app__nav-toggle');
  const widthOf = (selector) => page.locator(selector).evaluate((element) => Math.round(element.getBoundingClientRect().width));
  await expect(editor).toBeVisible();
  // Open at 68.75rem: the 16rem sidebar leaves the editor 28.75rem.
  await expect(editor).toHaveAttribute('aria-valuemax', '460');
  await toggle.click();
  await expect(toggle).toHaveAccessibleName('Hide navigation');
  await expect(editor).toHaveAttribute('aria-valuemax', '640');
  await editor.focus();
  await page.keyboard.press('End');
  expect(await widthOf('[data-editor-slot]')).toBe(640);
  await toggle.click();
  await expect(page.locator('.app__sidebar')).toBeHidden();
  await expect(editor).toHaveAttribute('aria-valuemax', '640');
  expect(await widthOf('[data-editor-slot]')).toBe(640);
  // Reopening clamps the editor back; the sidebar yields first, as on a window resize.
  await toggle.click();
  await expect(toggle).toHaveAccessibleName('Collapse navigation');
  await expect(editor).toHaveAttribute('aria-valuemax', '524');
  expect(await widthOf('[data-editor-slot]')).toBe(524);
  expect(await widthOf('.app__sidebar')).toBe(192);
  // The stored widths stay, so a wider window shows both again.
  await page.setViewportSize(WIDE);
  await expect(editor).toHaveAttribute('aria-valuenow', '640');
  expect(await widthOf('.app__sidebar')).toBe(256);
  expect(await widthOf('[data-editor-slot]')).toBe(640);
  expect(problems).toEqual([]);
});

test('the separators stay hidden in the compact layout', async ({ page }) => {
  await page.setViewportSize(COMPACT);
  await page.goto('/#/lists/new');
  await ready(page);
  await expect(page.locator('.panel-resize')).toHaveCount(2);
  await expect(page.locator('.panel-resize').first()).toBeHidden();
  await expect(page.locator('.panel-resize').last()).toBeHidden();
});

test('the nav toggle cycles the wide sidebar through open, a rail of list monograms, and hidden, and the state survives a reload', async ({ page }) => {
  const problems = watch(page);
  await page.setViewportSize(WIDE);
  await page.goto('/');
  await ready(page);
  const garden = await createList(page, 'Garden');
  await createList(page, 'Work');
  const sidebar = page.locator('.app__sidebar');
  const toggle = page.locator('.app__top-bar > .app__nav-toggle');
  const widthOf = () => sidebar.evaluate((element) => Math.round(element.getBoundingClientRect().width));
  await expect(sidebar.locator('[data-nav-lists] li')).toHaveCount(2);
  await expect(toggle).toHaveAccessibleName('Collapse navigation');
  await expect(sidebar.locator('.nav-item__mark').first()).toBeHidden();
  expect(await widthOf()).toBe(256);
  const glyph = () => toggle.locator('use').getAttribute('href');
  expect(await glyph()).toBe('img/icons.svg#icon-nav-collapse');
  // The toggle's glyph tops the column of the navigation glyphs.
  const glyphX = async (locator) => Math.round((await locator.locator('.icon').first().boundingBox()).x);
  expect(await glyphX(toggle)).toBe(await glyphX(sidebar.getByRole('link', { name: /^All tasks/ })));

  await toggle.click();
  await expect(toggle).toHaveAccessibleName('Hide navigation');
  await expect(toggle).toHaveAttribute('aria-expanded', 'false');
  expect(await glyph()).toBe('img/icons.svg#icon-nav-hide');
  expect(await widthOf()).toBeLessThan(64);
  await expect(page.getByRole('separator', { name: 'Resize lists sidebar' })).toBeHidden();
  const marks = sidebar.locator('[data-nav-lists] .nav-item__mark');
  await expect(marks).toHaveText(['G', 'W']);
  for (const mark of await marks.all()) {
    const box = await mark.boundingBox();
    const bounds = await sidebar.boundingBox();
    expect(box.x + box.width).toBeLessThanOrEqual(bounds.x + bounds.width);
  }
  const link = sidebar.getByRole('link', { name: /^Garden/ });
  await expect(link).toHaveAttribute('title', 'Garden');
  await link.click();
  await expect(page).toHaveURL(new RegExp(`#/lists/${garden}$`));
  await expect(link).toHaveAttribute('aria-current', 'page');

  await page.reload();
  await ready(page);
  await expect(toggle).toHaveAccessibleName('Hide navigation');
  expect(await widthOf()).toBeLessThan(64);

  await toggle.click();
  await expect(sidebar).toBeHidden();
  await expect(toggle).toHaveAccessibleName('Show navigation');
  expect(await glyph()).toBe('img/icons.svg#icon-nav-menu');
  const main = await page.locator('.app__main').boundingBox();
  expect(main.x).toBe(0);
  await toggle.click();
  await expect(toggle).toHaveAccessibleName('Collapse navigation');
  expect(await glyph()).toBe('img/icons.svg#icon-nav-collapse');
  expect(await widthOf()).toBe(256);

  await page.setViewportSize(COMPACT);
  await expect(toggle).toBeHidden();
  await expect(page.locator('.app__bottom-nav')).toBeVisible();
  expect(problems).toEqual([]);
});

test('a rail entry shows one label tooltip on hover and on focus, without a native title', async ({ page }) => {
  const problems = watch(page);
  await page.setViewportSize(WIDE);
  await page.goto('/');
  await ready(page);
  await createList(page, 'Garden');
  await page.locator('.app__top-bar > .app__nav-toggle').click();
  const link = page.locator('.app__sidebar').getByRole('link', { name: /^Garden/ });
  const tooltip = page.locator('.tooltip--label:visible');
  await expect(link).toHaveAttribute('title', 'Garden');
  await link.hover();
  await expect(tooltip).toBeVisible();
  await expect(tooltip).toHaveText('Garden');
  await expect(link).not.toHaveAttribute('title', /.*/);
  await page.mouse.move(700, 500);
  await expect(tooltip).toBeHidden();
  await expect(link).toHaveAttribute('title', 'Garden');
  await link.focus();
  await page.keyboard.press('Shift+Tab');
  await page.keyboard.press('Tab');
  await expect(tooltip).toBeVisible();
  await expect(tooltip).toHaveText('Garden');
  await expect(link).not.toHaveAttribute('title', /.*/);
  expect(problems).toEqual([]);
});

test('an icon button shows its name in a label tooltip on hover and on focus, without a native title', async ({ page }) => {
  const problems = watch(page);
  await page.setViewportSize(WIDE);
  await page.goto('/#/tasks');
  await ready(page);
  await page.getByLabel('Search or add a task').fill('Buy paint');
  await page.keyboard.press('Enter');
  const more = page.locator('.app__top-bar').getByRole('button', { name: 'All tasks actions' });
  const tooltip = page.locator('.tooltip--label:visible');
  await expect(more).not.toHaveAttribute('title', /.*/);
  await more.hover();
  await expect(tooltip).toHaveCount(1);
  await expect(tooltip).toHaveText('All tasks actions');
  const [box, tip] = await Promise.all([more.boundingBox(), tooltip.boundingBox()]);
  expect(tip.y).toBeGreaterThanOrEqual(box.y + box.height);
  await page.mouse.move(700, 500);
  await expect(tooltip).toBeHidden();
  await more.focus();
  await page.keyboard.press('Shift+Tab');
  await page.keyboard.press('Tab');
  await expect(more).toBeFocused();
  await expect(tooltip).toHaveText('All tasks actions');
  await page.keyboard.press('Escape');
  await expect(tooltip).toBeHidden();
  expect(problems).toEqual([]);
});

test('a task status button keeps its native hint title and shows no label tooltip', async ({ page }) => {
  const problems = watch(page);
  await page.setViewportSize(WIDE);
  await page.goto('/#/tasks');
  await ready(page);
  await page.getByLabel('Search or add a task').fill('Buy paint');
  await page.keyboard.press('Enter');
  const status = page.locator('.status-button').first();
  await expect(status).toHaveAttribute('title', /.+/);
  const hint = await status.getAttribute('title');
  await status.hover();
  await expect(page.locator('.tooltip--label:visible')).toHaveCount(0);
  await expect(status).toHaveAttribute('title', hint);
  expect(problems).toEqual([]);
});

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

test('with 150 lists only the list region scrolls, and the current list scrolls into view once (LST-14)', async ({ page }) => {
  const problems = watch(page);
  await page.setViewportSize(WIDE);
  await page.goto('/');
  await ready(page);
  const ids = await page.evaluate(async () => {
    const { openStore } = await import('/js/store/db.js');
    const store = await openStore({ broadcast: true });
    const made = [];
    for (let index = 1; index <= 150; index += 1) {
      made.push((await store.createList({ name: `List ${index}` })).id);
    }
    store.close();
    return made;
  });
  const sidebar = page.locator('.app__sidebar');
  const region = page.locator('.app__sidebar .sidebar__scroll');
  await expect(sidebar.locator('[data-nav-lists] li')).toHaveCount(150);
  const metrics = (selector) => page.locator(selector).evaluate((element) => ({ scroll: element.scrollTop, over: element.scrollHeight > element.clientHeight }));
  expect(await metrics('.app__sidebar')).toEqual({ scroll: 0, over: false });
  expect((await metrics('.app__sidebar .sidebar__scroll')).over).toBe(true);
  await page.goto(`/#/lists/${ids[119]}`);
  const current = sidebar.locator(`[data-nav="list:${ids[119]}"]`);
  await expect(current).toHaveAttribute('aria-current', 'page');
  await expect(current).toBeInViewport();
  await expect(sidebar.getByRole('link', { name: /^All tasks/ })).toBeInViewport();
  await expect(sidebar.getByRole('link', { name: /^Lists/ })).toBeInViewport();
  const top = (await metrics('.app__sidebar .sidebar__scroll')).scroll;
  expect(top).toBeGreaterThan(0);
  expect((await metrics('.app__sidebar')).scroll).toBe(0);
  await region.evaluate((element) => {
    element.scrollTop += 200;
  });
  const moved = (await metrics('.app__sidebar .sidebar__scroll')).scroll;
  await createList(page, 'Zulu list');
  await expect(sidebar.locator('[data-nav-lists] li')).toHaveCount(151);
  expect((await metrics('.app__sidebar .sidebar__scroll')).scroll).toBe(moved);
  expect(problems).toEqual([]);
});

/**
 * Wait until the shell has rendered its first route.
 * @param {import('@playwright/test').Page} page the page
 */
async function ready(page) {
  await expect(page.locator('html[data-shell="ready"]')).toHaveCount(1);
}

/**
 * Create a list through a second store connection that broadcasts the change to the app.
 * @param {import('@playwright/test').Page} page a page of the app
 * @param {string} name the list name
 * @returns {Promise<string>} the list identifier
 */
function createList(page, name) {
  return page.evaluate(async (listName) => {
    const { openStore } = await import('/js/store/db.js');
    const store = await openStore({ broadcast: true });
    const list = await store.createList({ name: listName });
    await store.createTask({ description: 'Buy paint' }, { lists: [list.id] });
    store.close();
    return list.id;
  }, name);
}

for (const [viewport, compact] of [[COMPACT, true], [{ width: 1023, height: 800 }, true], [{ width: 1024, height: 800 }, false], [WIDE, false]]) {
  test(`the ${compact ? 'compact' : 'wide'} layout shows at ${viewport.width} px`, async ({ page }) => {
    const problems = watch(page);
    await page.setViewportSize(viewport);
    await page.goto('/');
    await ready(page);
    await expect(page.locator('.app__bottom-nav')).toBeVisible({ visible: compact });
    await expect(page.locator('.app__top-bar .sync-indicator')).toBeVisible();
    await expect(page.locator('.app__top-bar .account-menu__button')).toBeVisible();
    await expect(page.locator('.app__more')).toHaveCount(0);
    await expect(page.locator('.app__sidebar')).toBeVisible({ visible: !compact });
    await expect(page.locator('.app__sidebar, .app__bottom-nav').getByRole('link', { name: /Recycle bin|Bin|Settings/ })).toHaveCount(0);
    // The top bar spans the window, and the user button ends it on the content column's end edge.
    const bar = await page.locator('.app__top-bar').boundingBox();
    const button = await page.locator('.app__top-bar .account-menu__button').boundingBox();
    const gutter = await page.locator('.app__main').evaluate((element) => parseFloat(getComputedStyle(element).paddingInlineEnd));
    expect(bar.width).toBe(viewport.width);
    expect(Math.abs(bar.x + bar.width - (button.x + button.width) - gutter)).toBeLessThanOrEqual(1);
    expect(button.y).toBeLessThan(bar.y + bar.height);
    await expect(page.locator('[data-editor-slot]')).toBeHidden();
    const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
    expect(scrollWidth).toBeLessThanOrEqual(viewport.width);
    expect(problems).toEqual([]);
  });
}

for (const width of [360, 390, 1280]) {
  test(`the app icon starts the title on one center line, and a long title truncates without moving a button, at ${width} px`, async ({ page }) => {
    const problems = watch(page);
    await page.setViewportSize({ width, height: 800 });
    await page.goto('/');
    await ready(page);
    const bar = page.locator('.app__top-bar');
    const logo = bar.locator(':scope > img.app__brand-logo');
    const title = bar.locator(':scope > #app-title');
    const account = bar.locator('.account-menu__button');
    await expect(logo).toBeVisible();
    await expect(logo).toHaveAttribute('alt', '');
    expect(await logo.evaluate((image) => image.complete && image.naturalWidth > 0)).toBe(true);
    await expect(title).toHaveText('All tasks');
    await expect(page.locator('.app__main')).toHaveAccessibleName('All tasks');
    await expectCenterAligned(logo, title, { label: 'icon and title center line' });
    const [shortLogo, shortTitle, shortAccount] = await Promise.all([logo.boundingBox(), title.boundingBox(), account.boundingBox()]);
    expect(shortLogo.width).toBe(32);
    expect(shortLogo.height).toBe(32);
    // The icon sits right before the title, one top bar gap away.
    expect(shortTitle.x - (shortLogo.x + shortLogo.width)).toBeGreaterThanOrEqual(0);
    expect(shortTitle.x - (shortLogo.x + shortLogo.width)).toBeLessThanOrEqual(8.5);
    if (width < 1024) {
      // Compact: the toggle is hidden, so the icon starts the bar on the content column.
      const gutter = await page.locator('.app__main').evaluate((element) => parseFloat(getComputedStyle(element).paddingInlineStart));
      expect(Math.abs(shortLogo.x - gutter)).toBeLessThanOrEqual(1);
    }
    else {
      const toggle = await bar.locator('.app__nav-toggle').boundingBox();
      expect(shortLogo.x).toBeGreaterThanOrEqual(toggle.x + toggle.width);
    }
    // Wide capitals near the 100 character name limit overflow even the 1280 px top bar.
    const id = await createList(page, 'WEEKEND WORK: MOW THE MEADOW, WASH WINDOWS, MOP WOODEN FLOORS, AND MEND THE WOBBLY WARDROBE DOORS');
    await page.goto(`/#/lists/${id}`);
    await expect(title).toHaveText(/^WEEKEND WORK/);
    const [longLogo, longAccount] = await Promise.all([logo.boundingBox(), account.boundingBox()]);
    expect(longLogo).toEqual(shortLogo);
    expect(longAccount).toEqual(shortAccount);
    expect(await title.evaluate((heading) => heading.scrollWidth > heading.clientWidth)).toBe(true);
    await expectCenterAligned(logo, title, { label: 'icon and long title center line' });
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    expect(problems).toEqual([]);
  });
}

test('navigation marks the current route, and back and forward move between routes', async ({ page }) => {
  const problems = watch(page);
  await page.setViewportSize(COMPACT);
  await page.goto('/');
  await ready(page);
  const bottom = page.locator('.app__bottom-nav');
  await expect(bottom.getByRole('link', { name: 'Tasks' })).toHaveAttribute('aria-current', 'page');
  await expect(bottom.getByRole('link')).toHaveCount(2);
  await page.getByRole('button', { name: 'Local User' }).click();
  const panel = page.locator('.account-menu__panel');
  await panel.getByRole('menuitem', { name: 'Recycle bin' }).click();
  await expect(page).toHaveURL(/#\/bin$/);
  await expect(panel).toBeHidden();
  await expect(page.locator('#main')).toBeFocused();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Recycle bin');
  await expect(bottom.locator('[aria-current]')).toHaveCount(0);
  await page.getByRole('button', { name: 'Local User' }).click();
  await expect(panel.getByRole('menuitem', { name: 'Recycle bin' })).toHaveAttribute('aria-current', 'page');
  await expect(panel.locator('[aria-current]')).toHaveCount(1);
  await page.keyboard.press('Escape');
  await page.goBack();
  await expect(bottom.getByRole('link', { name: 'Tasks' })).toHaveAttribute('aria-current', 'page');
  await page.setViewportSize(WIDE);
  await page.goForward();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Recycle bin');
  await expect(page.locator('.app__sidebar [aria-current]')).toHaveCount(0);
  expect(problems).toEqual([]);
});

test('utility close returns to the last primary list and direct entry defaults to tasks', async ({ page }) => {
  await page.goto('/#/tasks');
  await ready(page);
  const listId = await createList(page, 'Return target');
  await page.evaluate((id) => {
    location.hash = `#/lists/${id}`;
  }, listId);
  await expect(page.locator('.app__view[data-view="list"]')).toBeVisible();
  await page.evaluate(() => {
    location.hash = '#/settings';
  });
  await page.getByRole('button', { name: 'Close Settings' }).click();
  await expect(page).toHaveURL(new RegExp(`#/lists/${listId}$`));
  await expect(page.locator('#main')).toBeFocused();
  await page.goto('/#/help');
  await page.reload();
  await page.getByRole('button', { name: 'Close Help' }).click();
  await expect(page).toHaveURL(/#\/tasks$/);
});

for (const width of [390, 1280]) {
  test(`utility close sits in the top bar before the account button at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    for (const [view, hash] of [['settings', 'settings'], ['help', 'help'], ['bin', 'bin'], ['sync-log', 'settings/sync-log']]) {
      await page.goto(`/#/${hash}`);
      await expect(page.locator(`.app__view[data-view="${view}"]`)).toBeVisible();
      const button = page.locator('.app__top-actions > .icon-button[aria-label^="Close"]');
      await expect(button).toBeVisible();
      await expectCenterAligned(button, page.locator('.account-menu__button'));
      await expect(page.locator('.utility-close')).toHaveCount(0);
    }
    await page.goto('/#/settings');
    const section = page.locator('section[aria-labelledby="settings-adding"]');
    await expectCloserThan(section.locator('.switch'), section.locator('.settings__hint'), page.locator('section[aria-labelledby="settings-reminders"]'));
  });
}

for (const [name, viewport] of [['compact', COMPACT], ['wide', WIDE]]) {
  test(`the ${name} user button names Local User and opens Stats, Recycle bin, and Settings`, async ({ page }) => {
    const problems = watch(page);
    await page.setViewportSize(viewport);
    await page.goto('/');
    await ready(page);
    const button = page.locator('.app__top-bar .account-menu__button');
    await expect(button).toHaveAttribute('title', 'Local User');
    await expect(page.locator('[data-session-banner] .banner')).toHaveCount(0);
    const panel = page.locator('.account-menu__panel');
    await expect(panel).toBeHidden();
    await button.click();
    await expect(panel).toBeVisible();
    await expect(panel).toContainText('Local User');
    await expect(panel).toContainText('Local only');
    // The panel hangs under the button, its end edge lined up with the button's.
    const box = await panel.boundingBox();
    const trigger = await button.boundingBox();
    expect(box.x).toBeGreaterThanOrEqual(0);
    expect(box.x + box.width).toBeLessThanOrEqual(viewport.width);
    expect(Math.abs(box.x + box.width - (trigger.x + trigger.width))).toBeLessThanOrEqual(1);
    expect(Math.abs(box.y - (trigger.y + trigger.height))).toBeLessThanOrEqual(8);
    await panel.getByRole('menuitem', { name: 'Settings' }).click();
    await expect(page).toHaveURL(/#\/settings$/);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Settings');
    await expect(panel).toBeHidden();
    // The account menu is a menu: Enter opens it at the first item, and the arrow keys move between items.
    await button.focus();
    await page.keyboard.press('Enter');
    await expect(panel.getByRole('menuitem', { name: 'Local only' })).toBeFocused();
    await page.keyboard.press('ArrowDown');
    await expect(panel.getByRole('menuitem', { name: 'Stats' })).toBeFocused();
    await page.keyboard.press('ArrowDown');
    await expect(panel.getByRole('menuitem', { name: 'Recycle bin' })).toBeFocused();
    await expect(panel.getByRole('menuitem', { name: 'Settings' })).toHaveAttribute('aria-current', 'page');
    await page.keyboard.press('Escape');
    await expect(panel).toBeHidden();
    await expect(button).toBeFocused();
    expect(problems).toEqual([]);
  });
}

// WebKit up to iOS 18 stretches a grid popover to the window height while its height is the platform's `fit-content`.
// Chromium never does, so this checks the height the panels ask for beside the row heights that result.
test('menus and popovers take the height of their content, not the platform default', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 629 });
  await page.goto('/#/lists');
  await ready(page);
  await page.locator('.account-menu__button').click();
  const panel = page.locator('.account-menu__panel');
  await expect(panel).toBeVisible();
  const heights = await panel.getByRole('menuitem').evaluateAll((items) => items.map((item) => item.getBoundingClientRect().height));
  expect(heights).toEqual(heights.map(() => 44));
  const asked = await page.evaluate(() => ['menu', 'popover', 'popover sync-panel'].map((name) => {
    const node = document.createElement('div');
    node.className = name;
    node.popover = 'manual';
    document.body.append(node);
    node.showPopover();
    const height = node.computedStyleMap().get('height').toString();
    // Not placed yet, as while a script measures it: the platform still pins both block edges to the window.
    const fills = node.offsetHeight > innerHeight / 2;
    node.remove();
    return `${name}: ${height}${fills ? ', fills the window' : ''}`;
  }));
  expect(asked).toEqual(['menu: auto', 'popover: auto', 'popover sync-panel: auto']);
});

test('the account menu scrolls inside a low window, so its last item stays in reach', async ({ page }) => {
  await page.setViewportSize({ width: 734, height: 260 });
  await page.goto('/#/lists');
  await ready(page);
  await page.locator('.account-menu__button').click();
  const panel = page.locator('.account-menu__panel');
  const box = await panel.boundingBox();
  expect(box.y + box.height).toBeLessThanOrEqual(260);
  await page.keyboard.press('End');
  const help = panel.getByRole('menuitem', { name: 'Help' });
  await expect(help).toBeFocused();
  await expect(help).toBeInViewport({ ratio: 1 });
});

test('the bottom bar spreads its two destinations over the full width', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 });
  await page.goto('/');
  await ready(page);
  const boxes = await page.locator('.app__bottom-nav .bottom-nav__item').evaluateAll((items) => items.map((item) => {
    const box = item.getBoundingClientRect();
    return { left: box.left, right: box.right };
  }));
  expect(boxes).toHaveLength(2);
  expect(boxes[0].left).toBeLessThanOrEqual(1);
  expect(boxes[1].right).toBeGreaterThanOrEqual(319);
  expect(Math.abs((boxes[0].right - boxes[0].left) - (boxes[1].right - boxes[1].left))).toBeLessThanOrEqual(1);
});

for (const [name, viewport] of [['narrow', { width: 320, height: 700 }], ['desktop', { width: 1280, height: 800 }]]) {
  test(`the ${name} panel stays aligned with the button for a long name`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await page.addInitScript(() => localStorage.setItem('todos.session', JSON.stringify({
      token: 'session-1', expiry: '2099-01-01T00:00:00Z', name: 'Jane Doe Verylongnamehere Smithsonian-Montgomery',
      email: 'jane.doe.with.a.very.long.address@example.com', server: 'http://127.0.0.1:1',
    })));
    await page.goto('/');
    await ready(page);
    const button = page.locator('.app__top-bar .account-menu__button');
    await button.click();
    const box = await page.locator('.account-menu__panel').boundingBox();
    const trigger = await button.boundingBox();
    expect(box.x).toBeGreaterThanOrEqual(0);
    expect(box.x + box.width).toBeLessThanOrEqual(viewport.width - 3);
    expect(box.width).toBeLessThanOrEqual(400);
    expect(Math.abs(box.x + box.width - (trigger.x + trigger.width))).toBeLessThanOrEqual(1);
  });
}

test('a connected account shows its initials and name, and Connected in the panel', async ({ page }) => {
  const problems = watch(page);
  await page.route('http://127.0.0.1:1/api/notifications', (route) => route.fulfill({ status: 200, contentType: 'application/json', body: '[]' }));
  await page.route('http://127.0.0.1:1/api/status', (route) => route.fulfill({ status: 200, contentType: 'application/json', body: '{"repository-version":"0.23.0"}' }));
  await page.route('http://127.0.0.1:1/api/users/me',(route) => route.fulfill({ status: 200, contentType: 'application/json', body: '{"id":7}' }));
  await page.route('http://127.0.0.1:1/api/users/me/settings', (route) => route.fulfill({ status: 200, contentType: 'application/json', body: '{"settings":{}}' }));
  await page.route('http://127.0.0.1:1/api/changes?**', (route) => route.fulfill({
    status: 200, contentType: 'application/json', body: JSON.stringify({ cursor: 'c1', 'has-more': false, lists: [], tasks: [], memberships: [], notes: [], tombstones: [], protocol: 1 }),
  }));
  await page.addInitScript(() => localStorage.setItem('todos.session', JSON.stringify({
    token: 'session-1', expiry: '2099-01-01T00:00:00Z', name: 'Jane Doe', email: 'jane@example.com', server: 'http://127.0.0.1:1',
  })));
  await page.goto('/');
  await ready(page);
  const button = page.getByRole('button', { name: 'Jane Doe' });
  await expect(button).toHaveText('JD');
  await expect(button).toHaveAttribute('title', 'Jane Doe');
  await expect(page.locator('[data-session-banner] .banner')).toHaveCount(0);
  await button.click();
  await expect(page.locator('.account-menu__panel')).toContainText('Jane Doe');
  await expect(page.locator('.account-menu__panel')).toContainText('Connected');
  await expect(page.locator('.account-menu__panel').getByRole('menuitem')).toHaveText(['Connected', 'Stats', 'Recycle bin', 'Settings', 'Help']);
  for (const width of [390, 1280]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/#/inbox');
    const close = page.locator('.app__top-actions').getByRole('button', { name: 'Close the inbox' });
    await expect(close).toBeVisible();
    await expectCenterAligned(close, page.locator('.account-menu__button'));
    await expect(page.locator('.utility-close')).toHaveCount(0);
  }
  expect(problems).toEqual([]);
});

test('an expired session shows a banner with Sign in that opens Settings at the Connection section', async ({ page }) => {
  const problems = watch(page);
  await page.addInitScript(() => localStorage.setItem('todos.session', JSON.stringify({
    token: 'session-1', expiry: '2000-01-01T00:00:00Z', name: 'Jane Doe', email: 'jane@example.com', server: 'http://127.0.0.1:1',
  })));
  await page.goto('/');
  await ready(page);
  await page.locator('[data-session-banner]').getByRole('link', { name: 'Sign in' }).click();
  await expect(page).toHaveURL(/#\/settings$/);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Settings');
  await expect(page.getByRole('heading', { name: 'Connection' })).toBeFocused();
  await page.getByRole('button', { name: 'Jane Doe' }).click();
  await expect(page.locator('.account-menu__panel')).toContainText('Sign in needed');
  await expect(page.locator('.account-menu__panel').getByRole('menuitem')).toHaveText(['Sign in needed', 'Stats', 'Recycle bin', 'Settings', 'Help']);
  expect(problems).toEqual([]);
});

test('every route renders its title and its view, and the sidebar follows the lists', async ({ page }) => {
  const problems = watch(page);
  await page.setViewportSize(WIDE);
  await page.goto('/');
  await ready(page);
  const sidebar = page.locator('.app__sidebar');
  await expect(sidebar.getByRole('link', { name: /All tasks/ })).toHaveText(/^All tasks0 open tasks$/);
  await expect(sidebar.getByRole('link', { name: /All tasks/ }).locator('.nav-item__count > [aria-hidden="true"]')).toHaveText('');
  const id = await createList(page, 'Home');
  // The rail's hidden monogram "H" opens the link text; the label and the count follow it.
  await expect(sidebar.getByRole('link', { name: /^Home/ })).toHaveText(/^HHome1\s*1 open tasks$/);
  await expect(sidebar.getByRole('link', { name: /All tasks/ })).toHaveText(/^All tasks1\s*1 open tasks$/);
  const routes = [
    ['#/tasks', 'All tasks', 'tasks'],
    ['#/tasks/0192f1a2-0000-7000-8000-000000000002', 'All tasks', 'tasks'],
    ['#/lists', 'Lists', 'lists'],
    [`#/lists/${id}`, 'Home', 'list'],
    [`#/lists/${id}/tasks/0192f1a2-0000-7000-8000-000000000002`, 'Home', 'list'],
    [`#/lists/${id}/edit`, 'Home', 'list'],
    ['#/lists/new', 'New list', 'lists'],
    ['#/bin', 'Recycle bin', 'bin'],
    ['#/settings', 'Settings', 'settings'],
    ['#/settings/sync-log', 'Sync log', 'sync-log'],
  ];
  for (const [hash, title, view] of routes) {
    await page.evaluate((target) => {
      location.hash = target;
    }, hash);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(title);
    // Every route fills its view.
    if (view === 'lists') {
      await expect(page.locator('main [data-view="lists"] .list-row')).toHaveCount(1);
    }
    else if (view === 'tasks' || view === 'list') {
      await expect(page.locator(`main [data-view="${view}"] .task-row`)).toHaveCount(1);
    }
    else {
      await expect(page.locator(`main [data-view="${view}"] .${view}`)).toHaveCount(1);
    }
    await expect(page).toHaveTitle(`${title} · ToDo's`);
    if (view === 'list') {
      await expect(sidebar.getByRole('link', { name: /^Home/ })).toHaveAttribute('aria-current', 'page');
    }
  }
  expect(problems).toEqual([]);
});

test('an unknown route or list opens All tasks with a toast naming it', async ({ page }) => {
  const problems = watch(page);
  await page.goto('/#/nope');
  await ready(page);
  await expect(page).toHaveURL(/#\/tasks$/);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('All tasks');
  await expect(page.locator('.toast')).toContainText('#/nope');
  await page.evaluate(() => {
    location.hash = '#/lists/0192f1a2-0000-7000-8000-00000000ffff';
  });
  await expect(page).toHaveURL(/#\/tasks$/);
  await expect(page.locator('.toast').last()).toContainText('list');
  expect(problems).toEqual([]);
});

test('the n and / shortcuts focus the add bar and search once a view has them', async ({ page }) => {
  const problems = watch(page);
  await page.goto('/#/settings');
  await ready(page);
  await page.keyboard.press('n');
  expect(await page.evaluate(() => document.activeElement === document.body)).toBe(true);
  await page.evaluate(() => {
    const view = document.querySelector('[data-view="settings"]');
    view.insertAdjacentHTML('beforeend', '<input data-shortcut="add" aria-label="Add a task"><input data-shortcut="search" aria-label="Search">');
  });
  await page.keyboard.press('n');
  await expect(page.getByLabel('Add a task')).toBeFocused();
  await page.keyboard.press('/');
  await expect(page.getByLabel('Add a task')).toBeFocused();
  await expect(page.getByLabel('Add a task')).toHaveValue('/');
  await page.getByLabel('Add a task').blur();
  await page.keyboard.press('/');
  await expect(page.getByLabel('Search')).toBeFocused();
  expect(problems).toEqual([]);
});

test('Escape closes an open editor route', async ({ page }) => {
  await page.goto('/#/tasks/0192f1a2-0000-7000-8000-000000000002');
  await ready(page);
  await page.keyboard.press('Escape');
  await expect(page).toHaveURL(/#\/tasks$/);
});

test('the theme follows the system by default and a stored preference pins it', async ({ page }) => {
  await page.goto('/');
  await ready(page);
  expect(await page.evaluate(() => document.documentElement.dataset.theme ?? null)).toBeNull();
  const colors = page.locator('meta[name="theme-color"]');
  await expect(colors.nth(0)).toHaveAttribute('content', '#ffffff');
  await expect(colors.nth(1)).toHaveAttribute('content', '#1a1a1f');
  await page.evaluate(() => localStorage.setItem('todos.theme', JSON.stringify('dark')));
  await page.reload();
  await ready(page);
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  // The browser bar color follows the stored theme too, under either system scheme.
  await expect(colors.nth(0)).toHaveAttribute('content', '#1a1a1f');
  await expect(colors.nth(1)).toHaveAttribute('content', '#1a1a1f');
});

test('a newer app version in another tab shows a lasting banner with Reload', async ({ page }) => {
  const problems = watch(page);
  await page.goto('/');
  await ready(page);
  await page.evaluate(() => new Promise((resolve, reject) => {
    const request = indexedDB.open('todos', 99);
    request.onsuccess = () => {
      request.result.close();
      resolve();
    };
    request.onerror = () => reject(request.error);
  }));
  const banner = page.locator('.app__banners .banner');
  await expect(banner).toContainText('updated in another tab');
  await expect(banner.getByRole('button', { name: 'Reload' })).toBeVisible();
  await expect(page.locator('.toast')).toHaveCount(0);
  await page.evaluate(() => {
    location.hash = '#/bin';
  });
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Recycle bin');
  await expect(banner).toBeVisible();
  expect(problems).toEqual([]);
});

test('a start-up failure shows an error banner instead of a broken page', async ({ page }) => {
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.addInitScript(() => {
    Object.defineProperty(History.prototype, 'scrollRestoration', {
      get: () => 'auto',
      set: () => {
        throw new Error('Start-up test failure');
      },
    });
  });
  await page.goto('/');
  await expect(page.locator('.banner[role="alert"]')).toContainText("ToDo's could not start. Reload to try again.");
  expect(errors).toEqual([]);
});

for (const [viewport, compact] of [[COMPACT, true], [WIDE, false]]) {
  test(`the ${compact ? 'compact' : 'wide'} layout places the add bars, editor, and overlay layer in shell areas`, async ({ page }) => {
    const problems = watch(page);
    await page.setViewportSize(viewport);
    await page.goto('/');
    await ready(page);
    const listId = await createList(page, 'Home');
    await page.goto(`/#/lists/${listId}`);
    const actionBar = page.locator('.app > .app__action-bar');
    await expect(actionBar.locator('.add-block').getByRole('combobox', { name: 'Search or add a task' })).toBeVisible();
    // The action bar ends the main column, under the rows and above the bottom bar when compact.
    await expect(actionBar).toBeVisible();
    await expect(page.locator('.app__main')).toBeVisible();
    await expect(page.locator('.app__bottom-nav')).toBeVisible({ visible: compact });
    // Poll the geometry: a box is null or still moving until the layout settles under load.
    const gap = async (above, below) => {
      const [first, second] = await Promise.all([above(), below()]);
      return first && second ? Math.abs(first.y + first.height - second.y) : Number.POSITIVE_INFINITY;
    };
    const barBox = () => actionBar.boundingBox();
    await expect.poll(() => gap(() => page.locator('.app__main').boundingBox(), barBox)).toBeLessThanOrEqual(1);
    if (compact) {
      await expect.poll(() => gap(barBox, () => page.locator('.app__bottom-nav').boundingBox())).toBeLessThanOrEqual(1);
    }
    else {
      await expect.poll(() => gap(barBox, async () => ({ y: viewport.height, height: 0 }))).toBeLessThanOrEqual(1);
    }
    await page.getByRole('link', { name: 'Buy paint' }).click();
    const panel = page.locator('.app > aside.app__side-panel');
    await expect(panel.locator('.editor-panel')).toBeVisible();
    const box = await panel.boundingBox();
    if (compact) {
      expect(box).toEqual({ x: 0, y: 0, width: viewport.width, height: viewport.height });
    }
    else {
      expect(box.x + box.width).toBeCloseTo(viewport.width, 0);
      expect(box.width).toBeCloseTo(400, 0);
    }
    await page.goto('/#/lists');
    await expect(page.locator('.app > .app__action-bar .lists-find .add-bar')).toBeVisible();
    await expect(page.locator('.app > .app__overlays > .fab')).toHaveCount(0);
    await expect(page.locator('.app > .app__overlays > .toast-region')).toHaveCount(1);
    await page.goto('/#/tasks');
    await expect(page.locator('.app > .app__overlays > .fab')).toHaveCount(0);
    expect(problems).toEqual([]);
  });
}

/**
 * Connect the page to a mocked service whose occurrence reads wait until the test releases them, and hold the reads of the
 * Recycle bin until the test releases those. From the start, it records every empty state or note that shows.
 * @param {import('@playwright/test').Page} page the page
 * @returns {Promise<{answer: () => Promise<void>}>} the service: `answer` replies to every held occurrence read
 */
async function slowReads(page) {
  const server = `http://127.0.0.1:${process.env.E2E_PORT ?? 8754}`;
  const held = [];
  await page.addInitScript((origin) => {
    localStorage.setItem('todos.server-url', JSON.stringify(origin));
    localStorage.setItem('todos.session', JSON.stringify({ token: 'session', expiry: '2099-01-01T00:00:00Z', name: 'Jane', email: 'jane@example.com', server: origin }));
    window.shown = [];
    new MutationObserver(() => {
      for (const element of document.querySelectorAll('.app__main :is(.empty-state, .bin__note, .bin__find, .bin__bulk)')) {
        if (element.checkVisibility({ visibilityProperty: true })) {
          window.shown.push(element.className);
        }
      }
    }).observe(document, { subtree: true, childList: true, attributes: true });
  }, server);
  await page.route(`${server}/api/**`, (route) => {
    const { pathname } = new URL(route.request().url());
    const json = (body) => route.fulfill({ contentType: 'application/json', body: JSON.stringify(body) });
    if (/^\/api\/tasks\/[^/]+\/occurrences$/.test(pathname)) {
      held.push(() => json([]));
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
  await page.route('**/js/views/recycle-bin.js', async (route) => {
    const response = await route.fetch();
    const source = await response.text();
    await route.fulfill({ response, body: source.replace('store.listBin()', '(window.binRead ?? Promise.resolve()).then(() => store.listBin())') });
  });
  return {
    async answer() {
      await expect.poll(() => held.length).toBeGreaterThan(0);
      await Promise.all(held.splice(0).map((reply) => reply()));
    },
  };
}

for (const width of [390, 1280]) {
  test(`Recycle bin and Stats show a pulsing skeleton, never empty-state text, until their data is ready, at ${width} px`, async ({ page }) => {
    const problems = watch(page);
    await page.setViewportSize({ width, height: 900 });
    const service = await slowReads(page);
    await page.goto('/#/tasks');
    await ready(page);
    await page.evaluate(async () => {
      const { openStore } = await import('/js/store/db.js');
      const store = await openStore({ broadcast: true });
      const habit = await store.createTask({ description: 'Read a page' });
      await store.updateRules(habit.id, { 'recurrence-unit': 'day', 'recurrence-interval': 1, timezone: 'UTC' });
      const gone = await store.createTask({ description: 'Old note' });
      await store.deleteTask(gone.id);
      window.binRead = new Promise((resolve) => {
        window.releaseBin = resolve;
      });
    });
    const main = page.locator('.app__main');
    const indicator = page.locator('.view-wait');
    const skeleton = page.locator('.view-skeleton');
    /**
     * Check the skeleton of a held view.
     * @param {string} view the view name
     * @returns {Promise<object>} the boxes of the first placeholder and the first placeholder row
     */
    const expectWaiting = async (view) => {
      const held = page.locator(`.app__view[data-view="${view}"]`);
      await expect(skeleton).toBeVisible();
      await expect(held.locator('.view-skeleton')).toHaveCount(1);
      await expect(held).toHaveAttribute('aria-busy', 'true');
      await expect(indicator).toHaveText('Loading…');
      await expect(indicator.locator('.spinner')).toHaveCount(0);
      // Nothing readable shows: no empty state, note, or count, and no visible "Loading…".
      expect(await shownText(main)).toBe('');
      expect(await skeleton.locator('.skeleton__line').first().evaluate((element) => getComputedStyle(element).animationName)).toBe('skeleton-pulse');
      // The utility view's Close shows for real in the top bar, above the placeholders.
      const close = page.locator('[data-view-close]');
      await expect(close).toBeVisible();
      await expectStackedBelow(close, skeleton.locator('.skeleton__row').first());
      await shoot(page, `loading-${view}-${width}`);
      return {
        first: await skeleton.locator('.skeleton__dot, .skeleton__line, .skeleton__block').first().boundingBox(),
        row: await skeleton.locator('.skeleton__row').first().boundingBox(),
      };
    };

    // All tasks showed its own empty state before the tasks arrived; record only what the two views show.
    await expect(page.locator('.task-row')).toHaveCount(1);
    await page.evaluate(() => {
      window.shown = [];
      location.hash = '#/bin';
    });
    const binBone = await expectWaiting('bin');
    await page.evaluate(() => window.releaseBin());
    await expect(page.locator('.bin-row')).toHaveCount(1);
    await expect(page.locator('.bin__note')).toBeVisible();
    await expect(indicator).toBeEmpty();
    await expect(skeleton).toHaveCount(0);
    await expect(page.locator('.app__view[data-view="bin"]')).not.toHaveAttribute('aria-busy');
    await expect(main).toBeFocused();
    const binRow = await page.locator('.bin-row').first().boundingBox();
    assertTopAligned(binBone.row, binRow, { tolerance: 1, label: 'bin placeholder and real row' });
    assertLeftAligned(binBone.row, binRow, { label: 'bin placeholder and real row' });

    await page.evaluate(() => {
      location.hash = '#/stats';
    });
    const statsBone = await expectWaiting('stats');
    await service.answer();
    await expect(page.locator('.stats-row')).toHaveCount(1);
    await expect(indicator).toBeEmpty();
    await expect(skeleton).toHaveCount(0);
    // The search placeholder lands on the search field, and the first placeholder row on the first real row.
    const find = await page.locator('.stats-view__find').boundingBox();
    assertTopAligned(statsBone.first, find, { label: 'stats search placeholder and field' });
    assertLeftAligned(statsBone.first, find, { label: 'stats search placeholder and field' });
    const statsRow = await page.locator('.stats-row').first().boundingBox();
    assertTopAligned(statsBone.row, statsRow, { tolerance: 1, label: 'stats placeholder and real row' });
    assertLeftAligned(statsBone.row, statsRow, { label: 'stats placeholder and real row' });
    // Only the Recycle bin, once read, showed its note, find field, and Select all.
    expect(await page.evaluate(() => [...new Set(window.shown)].sort())).toEqual(['bin__bulk', 'bin__find', 'bin__note']);
    expect(problems).toEqual([]);
  });
}

for (const width of [390, 1280]) {
  test(`All tasks shows task row placeholders where its rows land, and its add bar as one bar, at ${width} px`, async ({ page }) => {
    const problems = watch(page);
    await page.setViewportSize({ width, height: 900 });
    await page.route('**/js/views/all-tasks.js', async (route) => {
      const response = await route.fetch();
      const source = await response.text();
      await route.fulfill({ response, body: source.replace('idle: () => first,', 'idle: () => first.then(() => window.tasksGate),') });
    });
    await page.goto('/#/lists');
    await ready(page);
    await page.evaluate(async () => {
      const { openStore } = await import('/js/store/db.js');
      const store = await openStore({ broadcast: true });
      await store.createTask({ description: 'Buy paint' });
    });
    await page.evaluate(() => {
      window.tasksGate = new Promise((resolve) => {
        window.releaseTasks = resolve;
      });
      location.hash = '#/tasks';
    });
    const skeleton = page.locator('.app__view[data-view="tasks"] .view-skeleton');
    const bar = page.locator('.app__action-bar > .add-block');
    await expect(skeleton).toBeVisible();
    await expect(skeleton.locator('.skeleton__row')).toHaveCount(6);
    expect(await shownText(page.locator('.app__main'))).toBe('');
    expect(await bar.evaluate((element) => getComputedStyle(element).animationName)).toBe('skeleton-pulse');
    await expect(page.getByLabel('Search or add a task')).toBeHidden();
    const bones = { row: await skeleton.locator('.skeleton__row').first().boundingBox(), bar: await bar.boundingBox() };
    await shoot(page, `loading-tasks-${width}`);

    await page.evaluate(() => window.releaseTasks());
    await expect(skeleton).toHaveCount(0);
    const row = await page.locator('.task-row').first().boundingBox();
    assertTopAligned(bones.row, row, { label: 'task placeholder and real row' });
    assertLeftAligned(bones.row, row, { label: 'task placeholder and real row' });
    const shown = await bar.boundingBox();
    assertTopAligned(bones.bar, shown, { label: 'add bar placeholder and add bar' });
    expect(Math.abs(bones.bar.height - shown.height)).toBeLessThanOrEqual(1);
    expect(await bar.evaluate((element) => getComputedStyle(element).animationName)).toBe('none');
    expect(problems).toEqual([]);
  });
}

test('the view skeleton holds still under reduced motion', async ({ page }) => {
  const problems = watch(page);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await slowReads(page);
  await page.goto('/#/tasks');
  await ready(page);
  await page.evaluate(async () => {
    const { openStore } = await import('/js/store/db.js');
    const store = await openStore({ broadcast: true });
    const habit = await store.createTask({ description: 'Read a page' });
    await store.updateRules(habit.id, { 'recurrence-unit': 'day', 'recurrence-interval': 1, timezone: 'UTC' });
    location.hash = '#/stats';
  });
  const bone = page.locator('.view-skeleton .skeleton__line').first();
  await expect(bone).toBeVisible();
  expect(await bone.evaluate((element) => getComputedStyle(element).animationName)).toBe('none');
  expect(problems).toEqual([]);
});

test('another route replaces a view that is still loading, and its indicator', async ({ page }) => {
  const problems = watch(page);
  await slowReads(page);
  await page.goto('/#/tasks');
  await ready(page);
  await page.evaluate(async () => {
    const { openStore } = await import('/js/store/db.js');
    const store = await openStore({ broadcast: true });
    const habit = await store.createTask({ description: 'Read a page' });
    await store.updateRules(habit.id, { 'recurrence-unit': 'day', 'recurrence-interval': 1, timezone: 'UTC' });
    location.hash = '#/stats';
  });
  await expect(page.locator('.view-skeleton')).toBeVisible();
  await page.evaluate(() => {
    location.hash = '#/lists';
  });
  // The next view shows at once, well before the 5 second bound of the abandoned one.
  await expect(page.locator('.app__view[data-view="lists"]')).toBeVisible({ timeout: 2000 });
  await expect(page.locator('.view-wait')).toBeEmpty();
  await expect(page.locator('.view-skeleton')).toHaveCount(0);
  await expect(page.locator('.app__main')).toBeFocused();
  expect(problems).toEqual([]);
});

/**
 * Read the text that shows in an element: visible, and not drawn transparent, as a skeleton's text bars are.
 * @param {import('@playwright/test').Locator} locator the element
 * @returns {Promise<string>} the shown text, trimmed
 */
function shownText(locator) {
  return locator.evaluate((element) => {
    const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
    let text = '';
    while (walker.nextNode()) {
      const parent = walker.currentNode.parentElement;
      if (parent.checkVisibility({ visibilityProperty: true }) && getComputedStyle(parent).color !== 'rgba(0, 0, 0, 0)') {
        text += walker.currentNode.textContent;
      }
    }
    return text.trim();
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
