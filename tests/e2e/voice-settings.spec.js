import { expect, test } from '@playwright/test';
import { expectCloserThan, expectLeftAligned, expectStackedBelow } from './geometry.js';

// Settings, Voice input: off by default, a language choice that persists, and the reason when this device cannot use it.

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
 * Make speech recognition present or absent in every page of the test, whatever the test browser offers.
 * @param {import('@playwright/test').Page} page the page
 * @param {boolean} recognition true to define the recognition constructors, false to remove them
 */
async function stubRecognition(page, recognition) {
  await page.addInitScript((present) => {
    for (const name of ['SpeechRecognition', 'webkitSpeechRecognition']) {
      if (present) {
        window[name] = function Recognition() {};
      }
      else {
        delete window[name];
        Object.defineProperty(window, name, { value: undefined, configurable: true });
      }
    }
  }, recognition);
}

/**
 * Open Settings at the Voice input section and wait until the shell has rendered it.
 * @param {import('@playwright/test').Page} page the page
 * @returns {import('@playwright/test').Locator} the Voice input section
 */
async function openVoice(page) {
  await page.goto('/#/settings?section=voice');
  await expect(page.locator('html[data-shell="ready"]')).toHaveCount(1);
  const section = page.locator('section[aria-labelledby="settings-voice"]');
  await expect(section).toBeVisible();
  return section;
}

test('Voice input is off by default, with the language disabled and no status line', async ({ page }) => {
  const problems = watch(page);
  await stubRecognition(page, true);
  const section = await openVoice(page);
  await expect(section.getByRole('heading', { name: 'Voice input' })).toBeVisible();
  const toggle = section.getByRole('switch', { name: 'Voice input' });
  await expect(toggle).not.toBeChecked();
  await expect(toggle).toBeEnabled();
  await expect(section).toContainText('Your browser may send what you say to its speech service.');
  await expect(section.getByLabel('Language')).toBeDisabled();
  await expect(section.getByLabel('Language')).toHaveValue('');
  await expect(section.locator('[data-voice="status"]')).toBeHidden();
  expect(await page.evaluate(() => Object.keys(localStorage).filter((key) => key.startsWith('todos.voice')))).toEqual([]);
  expect(problems).toEqual([]);
});

test('the switch and the language persist after a reload, and stay on this device', async ({ page }) => {
  const problems = watch(page);
  await stubRecognition(page, true);
  const section = await openVoice(page);
  await section.getByRole('switch', { name: 'Voice input' }).click();
  await expect(section.getByLabel('Language')).toBeEnabled();
  await section.getByLabel('Language').selectOption('nl-BE');
  await page.reload();
  await expect(page.locator('html[data-shell="ready"]')).toHaveCount(1);
  const again = await openVoice(page);
  await expect(again.getByRole('switch', { name: 'Voice input' })).toBeChecked();
  await expect(again.getByLabel('Language')).toHaveValue('nl-BE');
  await expect(again.getByLabel('Language')).toBeEnabled();
  expect(await page.evaluate(() => [localStorage.getItem('todos.voice.enabled'), localStorage.getItem('todos.voice.language')])).toEqual(['true', '"nl-BE"']);
  expect(await page.evaluate(() => localStorage.getItem('settings.pending'))).toBeNull();
  await again.getByRole('switch', { name: 'Voice input' }).click();
  await expect(again.getByLabel('Language')).toBeDisabled();
  expect(problems).toEqual([]);
});

test('a browser without speech recognition shows the section, the reason, and a disabled switch', async ({ page }) => {
  const problems = watch(page);
  await stubRecognition(page, false);
  const section = await openVoice(page);
  await expect(section.getByRole('switch', { name: 'Voice input' })).toBeDisabled();
  await expect(section.getByLabel('Language')).toBeDisabled();
  await expect(section.locator('[data-voice="status"]')).toContainText('This browser does not support voice input.');
  expect(problems).toEqual([]);
});

test('going offline names the reason, and coming back online clears it', async ({ page, context }) => {
  await stubRecognition(page, true);
  const section = await openVoice(page);
  const status = section.locator('[data-voice="status"]');
  await expect(status).toBeHidden();
  await context.setOffline(true);
  await expect(status).toContainText('offline');
  await expect(section.getByRole('switch', { name: 'Voice input' })).toBeEnabled();
  await context.setOffline(false);
  await expect(status).toBeHidden();
});

for (const width of [390, 1280]) {
  test(`Voice input lines up its switch, hint, status, and language at ${width}px`, async ({ page }) => {
    const problems = watch(page);
    await page.setViewportSize({ width, height: 900 });
    await stubRecognition(page, false);
    const section = await openVoice(page);
    const hint = section.locator('.settings__hint').first();
    const status = section.locator('[data-voice="status"]');
    const field = section.locator('.field');
    await expect(status).toBeVisible();
    await expectStackedBelow(section.locator('.switch'), hint, { label: 'hint below the switch' });
    await expectLeftAligned(section.locator('.switch'), hint, { label: 'hint and switch share the left edge' });
    await expectStackedBelow(hint, field, { label: 'language below the hint' });
    await expectLeftAligned(hint, field, { label: 'language and hint share the left edge' });
    await expectStackedBelow(field, status, { label: 'status below the language' });
    await expectLeftAligned(hint, status, { label: 'status and hint share the left edge' });
    await expectStackedBelow(field.locator('label'), field.locator('select'), { label: 'select below its label' });
    await expectLeftAligned(field.locator('label'), field.locator('select'), { label: 'label and select share the left edge' });
    await expectCloserThan(section.locator('.switch'), hint, page.locator('section[aria-labelledby="settings-daily-digest"]'), { label: 'hint closer to its switch than the next section' });
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow).toBeLessThanOrEqual(0);
    expect(problems).toEqual([]);
  });
}
