import { spawn } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { expect, test } from '@playwright/test';

// The review instance: serve.mjs --review-data loads the review dataset at every server start (devops.py review).
// Each test starts its own review server on a free port, so its origin, and with it its storage, is its own.

const SERVE = fileURLToPath(new URL('../../scripts/serve.mjs', import.meta.url));
const DATASET = fileURLToPath(new URL('../fixtures/review-dataset.json', import.meta.url));
const DATA = JSON.parse(readFileSync(DATASET, 'utf8'));
const WIDTHS = [390, 1280];

/** Names of dataset records that each view must show. */
const name = (records, id) => records.find((record) => record.id === id);
const LIVE_LISTS = DATA.lists.filter((list) => list['deletion-time'] === null).map((list) => list.name);
const BINNED_LIST = DATA.lists.find((list) => list['deletion-time'] !== null).name;
const BINNED_TASK = DATA.tasks.find((task) => task['deletion-time'] !== null).description;
const FOODS = Object.entries(DATA.settings).filter(([key]) => key.startsWith('todos.food.')).map(([, food]) => food.name);
const RECURRING = DATA['lifecycle-rules'].filter((rules) => rules['recurrence-unit'] !== null)
  .map((rules) => name(DATA.tasks, rules['task-id']).description);

/**
 * Start serve.mjs in review mode and wait until it listens.
 * @param {number} [port] the port, 0 for a free one
 * @returns {Promise<{base: string, port: number, stop: () => Promise<void>}>} the running server
 */
async function startReview(port = 0) {
  const dir = mkdtempSync(join(tmpdir(), 'review-instance-'));
  const stopFile = join(dir, 'review.stop');
  const child = spawn(process.execPath, [SERVE, '--port', String(port), '--review-data', DATASET, '--stop-file', stopFile], {
    stdio: ['ignore', 'pipe', 'inherit'],
  });
  const exited = new Promise((resolve) => child.once('exit', resolve));
  const actual = await new Promise((resolve, reject) => {
    let output = '';
    child.stdout.on('data', (chunk) => {
      output += chunk;
      const match = output.match(/at http:\/\/127\.0\.0\.1:(\d+)\//);
      if (match) {
        resolve(Number(match[1]));
      }
    });
    child.once('exit', (code) => reject(new Error(`serve.mjs exited with ${code}: ${output}`)));
  });
  return {
    base: `http://127.0.0.1:${actual}`,
    port: actual,
    stop: async () => {
      writeFileSync(stopFile, 'stop');
      await exited;
      rmSync(dir, { recursive: true, force: true });
    },
  };
}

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
 * Open a route and wait until the shell has rendered.
 * @param {import('@playwright/test').Page} page the page
 * @param {string} url the URL
 */
async function open(page, url) {
  await page.goto(url);
  await expect(page.locator('html[data-shell="ready"]')).toHaveCount(1);
}

/**
 * Save a screenshot when T0452_SCREENSHOTS names a folder.
 * @param {import('@playwright/test').Page} page the page
 * @param {string} file the file name
 */
async function capture(page, file) {
  if (process.env.T0452_SCREENSHOTS) {
    await page.screenshot({ path: join(process.env.T0452_SCREENSHOTS, file) });
  }
}

for (const width of WIDTHS) {
  test(`at ${width} px, All tasks, Lists, Foods, Stats, and the recycle bin show dataset items`, async ({ browser }) => {
    const server = await startReview();
    const context = await browser.newContext({ viewport: { width, height: 844 } });
    const page = await context.newPage();
    const problems = watch(page);
    try {
      await open(page, `${server.base}/#/tasks`);
      await expect(page.locator('.task-row').first()).toBeVisible();
      expect(await page.locator('.task-row').count()).toBeGreaterThanOrEqual(10);
      await expect(page.locator('.task-row__description', { hasText: RECURRING[0] })).toHaveCount(1);
      await capture(page, `tasks-${width}.png`);

      await open(page, `${server.base}/#/lists`);
      for (const list of LIVE_LISTS) {
        await expect(page.locator('.list-row__name', { hasText: list })).toHaveCount(1);
      }
      await capture(page, `lists-${width}.png`);

      await open(page, `${server.base}/#/foods`);
      await expect(page.locator('.food-row__name')).toHaveCount(FOODS.length);
      await capture(page, `foods-${width}.png`);

      await open(page, `${server.base}/#/stats`);
      await expect(page.locator('.stats-row')).toHaveCount(RECURRING.length);
      await capture(page, `stats-${width}.png`);

      await open(page, `${server.base}/#/bin`);
      await expect(page.locator('.bin-row__name', { hasText: BINNED_LIST })).toHaveCount(1);
      await expect(page.locator('.bin-row__name', { hasText: BINNED_TASK })).toHaveCount(1);
      await capture(page, `bin-${width}.png`);

      expect(problems).toEqual([]);
    }
    finally {
      await context.close();
      await server.stop();
    }
  });
}

test('a reload keeps a change, and a server restart restores the dataset', async ({ browser }) => {
  let server = await startReview();
  const context = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  const page = await context.newPage();
  const problems = watch(page);
  try {
    await open(page, `${server.base}/#/tasks`);
    const count = await page.locator('.task-row').count();
    const field = page.locator('[data-shortcut~="add"]');
    await field.fill('Reviewer change');
    await field.press('Enter');
    await expect(page.locator('.task-row__description', { hasText: 'Reviewer change' })).toHaveCount(1);

    await page.reload();
    await expect(page.locator('html[data-shell="ready"]')).toHaveCount(1);
    await expect(page.locator('.task-row__description', { hasText: 'Reviewer change' })).toHaveCount(1);

    const { port } = server;
    await server.stop();
    server = await startReview(port);
    // The same URL with a hash would not load the page again, so reload it.
    await page.reload();
    await expect(page.locator('html[data-shell="ready"]')).toHaveCount(1);
    await expect(page.locator('.task-row__description', { hasText: 'Reviewer change' })).toHaveCount(0);
    await expect(page.locator('.task-row')).toHaveCount(count);
    expect(problems).toEqual([]);
  }
  finally {
    await context.close();
    await server.stop();
  }
});

test('the dev server without the flag shows an empty store and never asks for the review paths', async ({ page, request }) => {
  const problems = watch(page);
  const asked = [];
  page.on('request', (sent) => {
    if (sent.url().includes('/__review/')) {
      asked.push(sent.url());
    }
  });
  await open(page, '/#/tasks');
  await expect(page.locator('.task-row')).toHaveCount(0);
  expect((await request.get('/__review/dataset.json')).status()).toBe(404);
  expect(asked).toEqual([]);
  expect(problems).toEqual([]);
});
