import { expect, test } from '@playwright/test';
import { expectCloserThan, expectLeftAligned, expectStackedBelow } from './geometry.js';

for (const width of [390, 1280]) {
  for (const colorScheme of ['light', 'dark']) {
    test(`sidebar setting geometry at ${width}px in ${colorScheme}`, async ({ page }) => {
      const problems = [];
      page.on('console', (message) => {
        if (message.type() === 'error') {
          problems.push(message.text());
        }
      });
      page.on('pageerror', (error) => problems.push(error.message));
      page.on('requestfailed', (request) => problems.push(request.url()));
      page.on('response', (response) => {
        if (response.status() >= 400) {
          problems.push(`${response.status()} ${response.url()}`);
        }
      });
      await page.setViewportSize({ width, height: 900 });
      await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
      const response = await page.goto('/#/settings');
      expect(response.status()).toBe(200);
      await expect(page.locator('html[data-shell="ready"]')).toHaveCount(1);
      const currentList = await page.evaluate(async () => {
        const { openStore } = await import('/js/store/db.js');
        const store = await openStore({ broadcast: true });
        const first = await store.createList({ name: 'Garden' });
        await store.createList({ name: 'Reading' });
        store.close();
        return first.id;
      });
      const control = page.getByRole('switch', { name: 'Hide lists without open tasks' });
      const heading = page.getByRole('heading', { name: 'Sidebar', exact: true });
      const reminders = page.getByRole('heading', { name: 'Reminders', exact: true });
      const label = control.locator('..');
      await expect(control).not.toBeChecked();
      await control.scrollIntoViewIfNeeded();
      await expectLeftAligned(heading, label);
      await expectStackedBelow(heading, label);
      await expectCloserThan(heading, label, reminders);
      const capture = (state) => page.screenshot({
        path: `../../tasks/T0366-add-a-settings-switch-that-hides-sidebar-lists/${width}-${colorScheme}-${state}.png`,
      });
      await capture('off');
      await control.check();
      await expect(control).toBeChecked();
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
      if (width === 1280) {
        const hidden = page.locator('[data-hidden-lists]');
        await expect(hidden).toHaveText('2 lists hidden');
        await capture('on');
        await page.goto(`/#/lists/${currentList}`);
        const row = page.locator('[data-nav-lists] li:not([hidden])');
        await expect(row).toHaveCount(1);
        await expect(hidden).toHaveText('1 list hidden');
        await expectStackedBelow(row, hidden);
      }
      else {
        await capture('on');
        await page.goto('/#/lists');
        await expect(page.getByRole('link', { name: /Garden/ }).last()).toBeVisible();
        await expect(page.getByRole('link', { name: /Reading/ }).last()).toBeVisible();
      }
      expect(problems).toEqual([]);
    });
  }
}
