import { expect, test } from '@playwright/test';
import { expectCenterAligned, expectNoBorderOverlap } from './geometry.js';

// The add bar microphone (VOI-9 to VOI-12): a fake recognition says what the test tells it to, since real speech cannot be played back.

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
 * Give every page of the test a recognition that the test drives through `window.recognitions`, and turn voice input on.
 * @param {import('@playwright/test').Page} page the page
 * @param {{enabled?: boolean}} [options] `enabled` false leaves voice input off
 */
async function fakeRecognition(page, { enabled = true } = {}) {
  await page.addInitScript((on) => {
    window.recognitions = [];
    window.Recognition = class {
      constructor() {
        window.recognitions.push(this);
        this.stopCalls = 0;
      }

      start() {}

      stop() {
        this.stopCalls += 1;
        this.onend?.();
      }

      abort() {
        this.onend?.();
      }

      say(transcript, isFinal) {
        this.onresult?.({ resultIndex: 0, results: [Object.assign([{ transcript }], { isFinal })] });
      }

      fail(error) {
        this.onerror?.({ error });
      }
    };
    window.SpeechRecognition = window.Recognition;
    window.webkitSpeechRecognition = window.Recognition;
    if (on && !sessionStorage.getItem('voice-seeded')) {
      sessionStorage.setItem('voice-seeded', 'true');
      localStorage.setItem('todos.voice.enabled', 'true');
    }
  }, enabled);
}

/**
 * Open All tasks with a few tasks stored.
 * @param {import('@playwright/test').Page} page the page
 * @returns {Promise<import('@playwright/test').Locator>} the add field
 */
async function openTasks(page) {
  await page.goto('/#/tasks');
  await expect(page.locator('html[data-shell="ready"]')).toHaveCount(1);
  await page.evaluate(async () => {
    const { openStore } = await import('/js/store/db.js');
    const store = await openStore({ broadcast: true });
    for (const description of ['Buy paint', 'Walk the dog', 'Pay rent']) {
      await store.createTask({ description });
    }
    store.close();
  });
  await expect(page.locator('.task-row')).toHaveCount(3);
  return page.getByRole('combobox', { name: 'Search or add a task' });
}

/** Say something through the latest fake recognition. */
const say = (page, transcript, isFinal) => page.evaluate(([text, final]) => window.recognitions.at(-1).say(text, final), [transcript, isFinal]);

test('dictate, see the filter and the preview, then add by hand', async ({ page }) => {
  const problems = watch(page);
  await fakeRecognition(page);
  const field = await openTasks(page);
  const mic = page.getByRole('button', { name: 'Start voice input' });
  await expect(mic).toHaveAttribute('aria-pressed', 'false');
  await mic.click();
  await expect(page.getByRole('button', { name: 'Stop voice input' })).toHaveAttribute('aria-pressed', 'true');
  await say(page, 'buy pai', false);
  await expect(field).toHaveValue('buy pai');
  await expect(page.locator('.task-row')).toHaveCount(1);
  await say(page, 'Buy paint.', true);
  await page.evaluate(() => window.recognitions.at(-1).stop());
  await expect(field).toHaveValue('Buy paint');
  await expect(field).toBeFocused();
  await expect(page.getByRole('button', { name: 'Start voice input' })).toHaveAttribute('aria-pressed', 'false');
  await expect(page.locator('.task-row')).toHaveCount(1);
  await expect(page.locator('.add-hint')).toHaveText('Add creates a new task “Buy paint”.');
  // Speech never adds: the stored tasks stay three until Add is pressed.
  expect(await page.evaluate(async () => {
    const { openStore } = await import('/js/store/db.js');
    const store = await openStore();
    const count = (await store.listTasks()).length;
    store.close();
    return count;
  })).toBe(3);
  await page.locator('.add-bar button[type="submit"]').click();
  await expect(field).toHaveValue('');
  await expect(page.locator('.task-row').filter({ hasText: 'Buy paint' })).toHaveCount(2);
  expect(problems).toEqual([]);
});

test('dictate English spoken clauses into quick-add tags and add a task with those values', async ({ page }) => {
  const problems = watch(page);
  await fakeRecognition(page);
  await page.addInitScript(() => {
    localStorage.setItem('todos.voice.language', 'en-US');
  });
  const field = await openTasks(page);
  const homeId = await page.evaluate(async () => {
    const { openStore } = await import('/js/store/db.js');
    const store = await openStore({ broadcast: true });
    const home = await store.createList({ name: 'Home' });
    store.close();
    return home.id;
  });
  await expect(page.locator('nav').getByText('Home')).toBeVisible();
  await page.getByRole('button', { name: 'Start voice input' }).click();
  await say(page, 'Water plants list home due tomorrow at 9 a.m.', false);
  await expect(field).toHaveValue('Water plants list home due tomorrow at 9 a.m.');
  await say(page, 'Water plants list home due tomorrow at 9 a.m.', true);
  await page.evaluate(() => window.recognitions.at(-1).stop());
  await expect(field).toHaveValue('Water plants [Home] [due: tomorrow 9am]');
  await expect(field).toBeFocused();
  await expect(page.locator('.add-bar__preview')).toContainText('Due tomorrow 09:00');
  await expect(page.locator('.add-bar__preview')).toContainText('List: Home');
  await page.locator('.add-bar button[type="submit"]').click();
  await expect(field).toHaveValue('');
  const stored = await page.evaluate(async () => {
    const { openStore } = await import('/js/store/db.js');
    const store = await openStore();
    const task = (await store.listTasks()).find((item) => item.description === 'Water plants');
    const lists = task ? await store.listsOfTask(task.id) : [];
    store.close();
    return { task, lists };
  });
  expect(stored.task).toBeTruthy();
  expect(stored.lists).toEqual([homeId]);
  const due = new Date(stored.task['lifecycle-rules']['due-time']);
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  expect(due.getFullYear()).toBe(tomorrow.getFullYear());
  expect(due.getMonth()).toBe(tomorrow.getMonth());
  expect(due.getDate()).toBe(tomorrow.getDate());
  expect(due.getHours()).toBe(9);
  expect(due.getMinutes()).toBe(0);
  expect(problems).toEqual([]);
});

test('Escape stops listening and keeps the text; a second Escape clears it', async ({ page }) => {
  await fakeRecognition(page);
  const field = await openTasks(page);
  await page.getByRole('button', { name: 'Start voice input' }).click();
  await say(page, 'walk', false);
  await field.focus();
  await page.keyboard.press('Escape');
  await expect(field).toHaveValue('walk');
  await expect(page.getByRole('button', { name: 'Start voice input' })).toBeVisible();
  expect(await page.evaluate(() => window.recognitions.at(-1).stopCalls)).toBe(1);
  await page.keyboard.press('Escape');
  await expect(field).toHaveValue('');
});

test('a denied microphone shows a toast and hides the button', async ({ page }) => {
  await fakeRecognition(page);
  await page.addInitScript(() => {
    const status = Object.assign(new EventTarget(), { state: 'prompt' });
    window.microphone = status;
    navigator.permissions.query = async () => status;
  });
  await openTasks(page);
  await page.getByRole('button', { name: 'Start voice input' }).click();
  await page.evaluate(() => {
    window.microphone.state = 'denied';
    window.recognitions.at(-1).fail('not-allowed');
    window.recognitions.at(-1).stop();
  });
  await expect(page.getByText(/microphone/i).first()).toBeVisible();
  await expect(page.getByRole('button', { name: /voice input/i })).toHaveCount(0);
});

test('turning voice input off in Settings hides the button, and turning it on shows it', async ({ page }) => {
  const problems = watch(page);
  await fakeRecognition(page);
  await openTasks(page);
  await expect(page.getByRole('button', { name: 'Start voice input' })).toBeVisible();
  await page.goto('/#/settings?section=voice');
  const toggle = page.locator('section[aria-labelledby="settings-voice"]').getByRole('switch', { name: 'Voice input' });
  await expect(toggle).toBeChecked();
  await toggle.click();
  await page.goto('/#/tasks');
  await expect(page.getByRole('combobox', { name: 'Search or add a task' })).toBeVisible();
  await expect(page.getByRole('button', { name: /voice input/i })).toHaveCount(0);
  await page.goto('/#/settings?section=voice');
  await toggle.click();
  await page.goto('/#/tasks');
  await expect(page.getByRole('button', { name: 'Start voice input' })).toBeVisible();
  expect(problems).toEqual([]);
});

test('without voice input on, the add field has no button', async ({ page }) => {
  await fakeRecognition(page, { enabled: false });
  await openTasks(page);
  await expect(page.locator('.add-bar__mic')).toHaveCount(0);
  await expect(page.locator('.add-bar button[type="submit"]')).toBeVisible();
});

for (const width of [390, 1280]) {
  test(`the microphone lines up with the field and the Add button at ${width}px`, async ({ page }) => {
    const problems = watch(page);
    await page.setViewportSize({ width, height: 900 });
    await fakeRecognition(page);
    const field = await openTasks(page);
    for (const listening of [false, true]) {
      if (listening) {
        await page.getByRole('button', { name: 'Start voice input' }).click();
      }
      const mic = page.getByRole('button', { name: listening ? 'Stop voice input' : 'Start voice input' });
      const add = page.locator('.add-bar > .button');
      const tag = `${width}px ${listening ? 'listening' : 'idle'}`;
      const [fieldBox, micBox, glyphBox, addBox, insets] = await Promise.all([
        field.boundingBox(), mic.boundingBox(), mic.locator('svg').boundingBox(), add.boundingBox(),
        field.evaluate((node) => {
          const style = getComputedStyle(node);
          return { textInset: parseFloat(style.paddingLeft) + parseFloat(style.borderLeftWidth), padEnd: parseFloat(style.paddingRight) + parseFloat(style.borderRightWidth) };
        }),
      ]);
      expect(micBox.width, `${tag}: touch width`).toBeGreaterThanOrEqual(43.5);
      expect(micBox.height, `${tag}: touch height`).toBeGreaterThanOrEqual(43.5);
      expect(micBox.x, `${tag}: inside the field, start`).toBeGreaterThanOrEqual(fieldBox.x);
      expect(micBox.x + micBox.width, `${tag}: inside the field, end`).toBeLessThanOrEqual(fieldBox.x + fieldBox.width + 0.5);
      // The glyph, not its touch target, sits as far from the trailing edge as the text starts from the leading one.
      const glyphInset = (fieldBox.x + fieldBox.width) - (glyphBox.x + glyphBox.width);
      expect(Math.abs(glyphInset - insets.textInset), `${tag}: glyph inset ${glyphInset} vs text inset ${insets.textInset}`).toBeLessThanOrEqual(2);
      expect(insets.padEnd, `${tag}: text stops before the button`).toBeGreaterThanOrEqual(micBox.width - 0.5);
      await expectCenterAligned(mic, field, { label: `${tag}: mic and field share a center line` });
      await expectCenterAligned(add, field, { label: `${tag}: Add and field share a center line` });
      // Proximity: the microphone belongs to the field, so it is nearer the field's edge than the Add button.
      expect(addBox.x - (micBox.x + micBox.width), `${tag}: mic closer to the field edge than to Add`).toBeGreaterThan(fieldBox.x + fieldBox.width - (micBox.x + micBox.width) - 0.5);
      await expectNoBorderOverlap(page, { label: `voice ${tag}` });
      if (listening) {
        // Move the pointer off the button so base reflects aria-pressed alone, then verify hover and active fills on ::before.
        await page.mouse.move(0, 0);
        await expect.poll(() => mic.evaluate((node) => node.matches(':hover')), `${tag}: the pointer left the button`).toBe(false);
        const fills = await mic.evaluate((node) => {
          const freeze = document.createElement('style');
          freeze.textContent = '.add-bar__mic::before { transition-duration: 0s !important; }';
          document.head.append(freeze);
          // A fade that already runs keeps its own duration, so end it: otherwise base still reads as the hover fill.
          for (const fade of node.getAnimations({ subtree: true })) {
            fade.finish();
          }
          try {
            const bg = () => getComputedStyle(node, '::before').backgroundColor;
            const base = bg();
            node.classList.add('is-hover');
            const hover = bg();
            node.classList.remove('is-hover');
            node.classList.add('is-active');
            const active = bg();
            node.classList.remove('is-active');
            return { base, hover, active };
          }
          finally {
            freeze.remove();
          }
        });
        expect(fills.hover, `${tag}: pressed hover distinct from pressed base`).not.toBe(fills.base);
        expect(fills.active, `${tag}: pressed active distinct from pressed hover`).not.toBe(fills.hover);
      }
    }
    // A long dictation keeps its counter clear of the button.
    await say(page, 'a'.repeat(460), false);
    const counter = page.locator('.add-bar__counter');
    await expect(counter).toBeVisible();
    const [counterBox, micBox] = await Promise.all([counter.boundingBox(), page.getByRole('button', { name: 'Stop voice input' }).boundingBox()]);
    expect(counterBox.x + counterBox.width, 'counter ends before the button').toBeLessThanOrEqual(micBox.x + 0.5);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow).toBeLessThanOrEqual(0);
    expect(problems).toEqual([]);
  });
}
