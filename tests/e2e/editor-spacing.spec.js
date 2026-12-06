import { expect, test } from '@playwright/test';
import { expectRightAligned, expectStackedBelow } from './geometry.js';

// The starting tab of a new task's editor, the list editor's Create button, and the room around the action bar and History.

const VIEWPORTS = [{ width: 390, height: 844 }, { width: 1280, height: 900 }];

/**
 * Open All tasks and store the task "Buy paint".
 * @param {import('@playwright/test').Page} page the page
 */
async function seed(page) {
  await page.goto('/#/tasks');
  await expect(page.locator('html[data-shell="ready"]')).toHaveCount(1);
  await page.evaluate(async () => {
    const { openStore } = await import('/js/store/db.js');
    const store = await openStore({ broadcast: true });
    await store.createTask({ description: 'Buy paint' });
    store.close();
  });
  await expect(page.locator('.task-row')).toHaveCount(1);
}

/**
 * Read computed pixel values of an element.
 * @param {import('@playwright/test').Locator} locator the element
 * @param {string[]} properties the CSS properties
 * @returns {Promise<number[]>} the values in CSS pixels
 */
function pixels(locator, properties) {
  return locator.evaluate((element, names) => names.map((name) => parseFloat(getComputedStyle(element).getPropertyValue(name))), properties);
}

test('a task added through the add field opens its editor on Configuration, and a row click opens Status, at 1280 px', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await seed(page);
  const field = page.locator('[data-shortcut~="add"]');
  await field.fill('Paint the door');
  await field.press('Enter');
  const panel = page.locator('[data-editor-slot] .editor-panel');
  await expect(panel.getByLabel('Description')).toHaveValue('Paint the door');
  const tabs = panel.getByRole('tablist', { name: 'Task sections' });
  await expect(tabs.getByRole('tab', { name: 'Configuration' })).toHaveAttribute('aria-selected', 'true');
  await expect(panel.locator('[data-tab="configuration"]')).toBeVisible();
  await expect(field).toBeFocused();

  await page.locator('.task-row', { hasText: 'Buy paint' }).locator('.task-row__open').click();
  await expect(panel.getByLabel('Description')).toHaveValue('Buy paint');
  await expect(tabs.getByRole('tab', { name: 'Status' })).toHaveAttribute('aria-selected', 'true');
});

for (const viewport of VIEWPORTS) {
  test(`the list editor puts Create at the right, below the fields with room, at ${viewport.width} px`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await page.goto('/#/lists/new');
    const panel = page.locator('[data-editor-slot] .editor-panel');
    const fields = panel.locator('[data-section="fields"]');
    const create = panel.getByRole('button', { name: 'Create', exact: true });
    await expect(create).toBeVisible();
    await expectRightAligned(fields, create, { label: 'Create and the fields' });
    await expectStackedBelow(fields, create, { minGap: 16, label: 'Create below the fields rule' });
  });

  test(`the action bar and the History sections have room above and below at ${viewport.width} px`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await seed(page);
    const [barTop, barBottom] = await pixels(page.locator('.app__action-bar'), ['padding-top', 'padding-bottom']);
    expect(barTop).toBeGreaterThanOrEqual(12);
    expect(barBottom).toBeGreaterThanOrEqual(12);

    await page.locator('.task-row', { hasText: 'Buy paint' }).locator('.task-row__open').click();
    const panel = page.locator('[data-editor-slot] .editor-panel');
    await panel.getByRole('tablist', { name: 'Task sections' }).getByRole('tab', { name: 'History' }).click();
    const sections = panel.locator('.task-history__section');
    await expect(sections).toHaveCount(2);
    const [sectionTop, sectionBottom] = await pixels(sections.first(), ['padding-top', 'padding-bottom']);
    expect(sectionTop).toBeGreaterThanOrEqual(12);
    expect(sectionBottom).toBeGreaterThanOrEqual(12);
    const [gap] = await pixels(panel.locator('.task-history__body'), ['row-gap']);
    expect(gap).toBeGreaterThanOrEqual(16);
    await expectStackedBelow(sections.nth(0), sections.nth(1), { minGap: 16, label: 'Summary and Occurrences' });

    // The occurrence total and its status counts share one text line in the Summary.
    const value = panel.locator('.task-history__facts tr', { hasText: 'Occurrences' }).locator('td');
    const tops = await value.evaluate((cell) => {
      const top = (node) => {
        const range = document.createRange();
        range.selectNodeContents(node);
        return range.getBoundingClientRect().top;
      };
      const texts = [cell.firstChild, ...[...cell.querySelectorAll('.task-history__count')].map((count) => [...count.childNodes].find((node) => node.nodeType === Node.TEXT_NODE))];
      return texts.map(top);
    });
    expect(tops).toHaveLength(3);
    for (const top of tops.slice(1)) {
      expect(Math.abs(top - tops[0]), 'Occurrences total and counts on one text line').toBeLessThanOrEqual(0.5);
    }
  });
}
