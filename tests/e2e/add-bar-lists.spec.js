import { expect, test } from '@playwright/test';
import { expectLeftAligned, expectStackedBelow } from './geometry.js';

for (const width of [390, 1280]) {
  test(`completes list names at ${width}px`, async ({ browser }) => {
    const context = await browser.newContext({ viewport: { width, height: 900 }, hasTouch: width === 390 });
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    page.on('console', (message) => {
      if (message.type() === 'error') {
        errors.push(message.text());
      }
    });
    await page.goto('/#/tasks');
    await expect(page.locator('html[data-shell="ready"]')).toHaveCount(1);
    await page.evaluate(async () => {
      const { openStore } = await import('/js/store/db.js');
      const store = await openStore({ broadcast: true });
      await store.createList({ name: 'Dev & AI' });
      await store.createList({ name: 'Home' });
      store.close();
    });
    const input = page.getByRole('combobox', { name: 'Search or add a task' });
    await input.fill('Fix bug [dev');
    const list = page.getByRole('listbox');
    const option = list.getByRole('option', { name: 'Dev & AI' });
    await expect(option).toBeVisible();
    await expectLeftAligned(input, list);
    await expectStackedBelow(list, input);
    const [inputBox, listBox] = await Promise.all([input.boundingBox(), list.boundingBox()]);
    expect(Math.abs(listBox.y + listBox.height - inputBox.y)).toBeLessThanOrEqual(2);
    expect(listBox.y).toBeGreaterThanOrEqual(0);
    expect(listBox.y + listBox.height).toBeLessThanOrEqual(900);
    const textEdges = await option.evaluate((element) => {
      const range = document.createRange();
      range.selectNodeContents(element);
      return range.getBoundingClientRect().left;
    });
    const inputPadding = await input.evaluate((element) => Number.parseFloat(getComputedStyle(element).paddingLeft));
    expect(Math.abs(textEdges - (inputBox.x + inputPadding + 1))).toBeLessThanOrEqual(2);
    if (width === 390) {
      await option.tap();
    }
    else {
      await option.click();
    }
    await expect(input).toHaveValue('Fix bug [Dev & AI] ');
    await expect(input).toBeFocused();
    await expect(list).toBeHidden();
    await expect(page.locator('.add-bar__preview')).toHaveText('List: Dev & AI');
    await page.locator('.add-bar button[type="submit"]').click();
    await expect(page.getByText('Fix bug', { exact: true }).first()).toBeVisible();
    const membership = await page.evaluate(async () => {
      const { openStore } = await import('/js/store/db.js');
      const store = await openStore();
      const task = (await store.listTasks()).find((item) => item.description === 'Fix bug');
      const ids = await store.listsOfTask(task.id);
      const names = await Promise.all(ids.map(async (id) => (await store.getList(id)).name));
      store.close();
      return names;
    });
    expect(membership).toEqual(['Dev & AI']);
    await expect(input).toBeFocused();
    await expect(input).toHaveValue('');
    await input.fill('Another [home');
    await input.press('ArrowDown');
    await input.press('Enter');
    await expect(input).toHaveValue('Another [Home] ');
    await input.fill('Another [home');
    await input.press('Escape');
    await expect(input).toHaveValue('Another [home');
    await input.fill('Paint [Home] [Dev & AI]');
    await input.evaluate((element) => element.setSelectionRange(9, 9));
    await input.press('ArrowLeft');
    await input.press('ArrowRight');
    await input.press('ArrowDown');
    await input.press('Tab');
    await expect(input).toHaveValue('Paint [Home] [Dev & AI]');
    expect(errors).toEqual([]);
    await context.close();
  });
}

for (const width of [390, 1280]) {
  test(`adds recurring and due tasks from bracket tags at ${width}px`, async ({ browser }) => {
    const context = await browser.newContext({ viewport: { width, height: 900 }, hasTouch: width === 390 });
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    page.on('console', (message) => {
      if (message.type() === 'error') {
        errors.push(message.text());
      }
    });
    await page.goto('/#/tasks');
    await expect(page.locator('html[data-shell="ready"]')).toHaveCount(1);
    await page.evaluate(async () => {
      const { openStore } = await import('/js/store/db.js');
      const store = await openStore({ broadcast: true });
      await store.createList({ name: 'Home' });
      store.close();
    });
    const input = page.getByRole('combobox', { name: 'Search or add a task' });
    const preview = page.locator('.add-bar__preview');
    const submit = page.locator('.add-bar button[type="submit"]');

    await input.fill('Water plants [repeat: every 2 weeks] [Home]');
    await expect(preview).toHaveText('Repeats every 2 weeks · List: Home');
    await expectLeftAligned(input, preview, { tolerance: 14 });
    await expectStackedBelow(input, preview);
    await expect(input).toHaveAttribute('aria-describedby', new RegExp(await preview.getAttribute('id')));
    await submit.click();
    await expect(input).toHaveValue('');
    await expect(page.locator('.task-row, [data-task-id]').filter({ hasText: 'Water plants' }).first()).toBeVisible();
    await expect(page.locator('.task-row, [data-task-id]').filter({ hasText: 'Water plants' }).first()).toContainText(/Every 2 weeks/i);

    await input.fill('Pay [due: tomorrow 9am]');
    await expect(preview).toHaveText('Due tomorrow 09:00');
    await submit.click();
    await expect(input).toHaveValue('');

    await input.fill('Call [due: soon]');
    await expect(preview).toHaveText('Can’t read “[due: soon]”');
    await submit.click();
    // The polite live region repeats the toast text, so the locator names the toast itself.
    await expect(page.locator('.toast__text', { hasText: 'Left as text: “[due: soon]”' })).toBeVisible();
    await expect(input).toBeFocused();

    const stored = await page.evaluate(async () => {
      const { openStore } = await import('/js/store/db.js');
      const store = await openStore();
      const tasks = await store.listTasks();
      const zone = Intl.DateTimeFormat().resolvedOptions().timeZone;
      const water = tasks.find((task) => task.description === 'Water plants');
      const pay = tasks.find((task) => task.description === 'Pay');
      const call = tasks.find((task) => task.description === 'Call [due: soon]');
      store.close();
      const rules = water['lifecycle-rules'];
      return {
        zone,
        unit: rules['recurrence-unit'], interval: rules['recurrence-interval'], timezone: rules.timezone, due: rules['due-time'],
        payDue: Boolean(pay['lifecycle-rules']['due-time']), callExists: Boolean(call),
      };
    });
    expect(stored).toMatchObject({ unit: 'week', interval: 2, timezone: stored.zone, due: null, payDue: true, callExists: true });
    expect(errors).toEqual([]);
    await context.close();
  });
}

for (const width of [390, 1280]) {
  test(`suggests the due and repeat keywords and values at ${width}px`, async ({ browser }) => {
    const context = await browser.newContext({ viewport: { width, height: 900 }, hasTouch: width === 390 });
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    page.on('console', (message) => {
      if (message.type() === 'error') {
        errors.push(message.text());
      }
    });
    await page.goto('/#/tasks');
    await expect(page.locator('html[data-shell="ready"]')).toHaveCount(1);
    await page.evaluate(async () => {
      const { openStore } = await import('/js/store/db.js');
      const store = await openStore({ broadcast: true });
      await store.createList({ name: 'Home' });
      store.close();
    });
    const input = page.getByRole('combobox', { name: 'Search or add a task' });
    const list = page.getByRole('listbox');
    const preview = page.locator('.add-bar__preview');
    const submit = page.locator('.add-bar button[type="submit"]');

    // The new list reaches the add bar after the store broadcast; later list updates would reset the active option.
    await input.fill('[');
    await expect(list.getByRole('option', { name: 'Home' })).toBeVisible();
    await input.fill('Water plants [');
    await expect(list.getByRole('option')).toHaveText(['Home', 'due:', 'repeat:', 'list:']);
    await expectLeftAligned(input, list);
    await expectStackedBelow(list, input);
    await input.fill('Water plants [re');
    await expect(list.getByRole('option')).toHaveText(['repeat:']);
    await input.press('ArrowDown');
    await input.press('Enter');
    await expect(input).toHaveValue('Water plants [repeat: ');
    await expect(input).toBeFocused();
    await expect(list.getByRole('option')).toHaveText(
      ['daily', 'weekly', 'monthly', 'yearly', 'every 2 weeks', 'every 2 weeks from', 'every month until', 'every year']);
    await input.pressSequentially('every 2');
    await expect(list.getByRole('option')).toHaveText(['every 2 weeks', 'every 2 weeks from']);
    await input.press('ArrowDown');
    await input.press('Tab');
    await expect(input).toHaveValue('Water plants [repeat: every 2 weeks] ');
    await expect(list).toBeHidden();
    await expect(preview).toHaveText('Repeats every 2 weeks');
    await submit.click();
    await expect(input).toHaveValue('');

    await input.fill('Pay [d');
    await input.press('ArrowDown');
    await input.press('Enter');
    await expect(input).toHaveValue('Pay [due: ');
    const today = list.getByRole('option', { name: 'tomorrow' });
    await expect(today).toBeVisible();
    if (width === 390) {
      await today.tap();
    }
    else {
      await today.click();
    }
    await expect(input).toHaveValue('Pay [due: tomorrow] ');
    await expect(preview).toHaveText('Due tomorrow');
    await input.fill('Call \\[due: ');
    await expect(list).toBeHidden();
    await input.fill('Pay [due: tomorrow] ');
    await submit.click();
    await expect(input).toHaveValue('');

    const stored = await page.evaluate(async () => {
      const { openStore } = await import('/js/store/db.js');
      const store = await openStore();
      const tasks = await store.listTasks();
      const water = tasks.find((task) => task.description === 'Water plants');
      const pay = tasks.find((task) => task.description === 'Pay');
      store.close();
      const rules = water['lifecycle-rules'];
      return { unit: rules['recurrence-unit'], interval: rules['recurrence-interval'], payDue: Boolean(pay['lifecycle-rules']['due-time']) };
    });
    expect(stored).toEqual({ unit: 'week', interval: 2, payDue: true });
    expect(errors).toEqual([]);
    await context.close();
  });
}
