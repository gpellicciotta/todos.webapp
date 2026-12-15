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

/** Open the quick add field at a width, with the page errors collected. */
async function openAddField(browser, width) {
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
  return { context, page, errors, input: page.getByRole('combobox', { name: 'Search or add a task' }) };
}

/**
 * Assert that the picker is left-aligned with the field, inside the viewport and the field, and no wider than its inputs
 * and Set button need: on one row its right edge follows Set, and it is far narrower than the field on a wide screen.
 */
async function expectPickerFits(page, input, picker, width) {
  const [fieldBox, box, setBox] = await Promise.all([
    input.boundingBox(), picker.boundingBox(), picker.getByRole('button', { name: 'Set' }).boundingBox(),
  ]);
  await expectLeftAligned(input, picker);
  expect(box.x).toBeGreaterThanOrEqual(0);
  expect(box.x + box.width).toBeLessThanOrEqual(width);
  expect(box.width).toBeLessThanOrEqual(fieldBox.width + 1);
  if (width >= 1280) {
    expect(box.width).toBeLessThan(fieldBox.width * 0.6);
    expect(box.x + box.width - (setBox.x + setBox.width)).toBeLessThanOrEqual(20);
  }
}

for (const width of [390, 1280]) {
  test(`opens a date and time picker in a due tag and writes the tag at ${width}px`, async ({ browser }) => {
    const { context, page, errors, input } = await openAddField(browser, width);
    const picker = page.getByRole('group', { name: 'Due date and time' });
    const list = page.getByRole('listbox');
    const submit = page.locator('.add-bar button[type="submit"]');

    // The keyword suggestion writes `[due: `, which opens the picker above the suggestions, both above the field.
    await input.fill('Pay [d');
    await input.press('ArrowDown');
    await input.press('Enter');
    await expect(input).toHaveValue('Pay [due: ');
    await expect(picker).toBeVisible();
    await expect(input).toBeFocused();
    await expectPickerFits(page, input, picker, width);
    await expectStackedBelow(picker, list);
    await expectStackedBelow(list, input);

    // Escape in the picker writes nothing and returns to the field.
    await input.press('Tab');
    await expect(picker.getByLabel('Date')).toBeFocused();
    await picker.getByLabel('Date').press('Escape');
    await expect(picker).toBeHidden();
    await expect(input).toHaveValue('Pay [due: ');
    await expect(input).toBeFocused();

    await input.fill('Pay [due: ');
    await expect(picker).toBeVisible();
    await input.press('Tab');
    await picker.getByLabel('Date').fill('2027-03-04');
    await picker.getByLabel('Time').fill('14:30');
    await picker.getByLabel('Time').press('Enter');
    await expect(input).toHaveValue('Pay [due: 2027-03-04 14:30] ');
    await expect(picker).toBeHidden();
    await expect(input).toBeFocused();
    await expect(page.locator('.add-bar__preview')).toContainText('14:30');
    await submit.click();
    await expect(input).toHaveValue('');

    const stored = await page.evaluate(async () => {
      const { openStore } = await import('/js/store/db.js');
      const store = await openStore();
      const tasks = await store.listTasks();
      const pay = tasks.find((task) => task.description === 'Pay');
      store.close();
      return new Date(pay['lifecycle-rules']['due-time']).getTime();
    });
    expect(stored).toBe(await page.evaluate(() => new Date(2027, 2, 4, 14, 30).getTime()));
    expect(errors).toEqual([]);
    await context.close();
  });

  test(`offers the picker for a partly typed and a complete due tag at ${width}px`, async ({ browser }) => {
    const { context, page, errors, input } = await openAddField(browser, width);
    const picker = page.getByRole('group', { name: 'Due date and time' });

    await input.fill('Pay [due: 2027-01-04 9');
    await expect(picker).toBeVisible();
    await expect(picker.getByLabel('Date')).toHaveValue('2027-01-04');
    await expect(picker.getByLabel('Time')).toHaveValue('');
    await expectPickerFits(page, input, picker, width);

    // A complete tag opens it again when the caret enters the tag; Set replaces the whole tag text.
    await input.fill('Pay [due: 2027-01-04 9am] later');
    await expect(picker).toBeHidden();
    await input.press('Home');
    for (let step = 0; step < 'Pay [due: 2027-01-04 9am] later'.indexOf(']') - 1; step += 1) {
      await input.press('ArrowRight');
    }
    await expect(picker).toBeVisible();
    await expect(picker.getByLabel('Date')).toHaveValue('2027-01-04');
    await expect(picker.getByLabel('Time')).toHaveValue('09:00');
    await input.press('Tab');
    await picker.getByLabel('Time').fill('17:45');
    await picker.getByRole('button', { name: 'Set' }).click();
    await expect(input).toHaveValue('Pay [due: 2027-01-04 17:45] later');
    await expect(picker).toBeHidden();
    await expect(input).toBeFocused();

    // Escape in the field closes the picker and keeps the text.
    await input.press('ArrowLeft');
    await input.press('ArrowLeft');
    await expect(picker).toBeVisible();
    await input.press('Escape');
    await expect(picker).toBeHidden();
    await expect(input).toHaveValue('Pay [due: 2027-01-04 17:45] later');
    expect(errors).toEqual([]);
    await context.close();
  });

  test(`opens a date picker for the date of a repeat rule at ${width}px`, async ({ browser }) => {
    const { context, page, errors, input } = await openAddField(browser, width);
    const picker = page.getByRole('group', { name: 'Repeat date' });
    const list = page.getByRole('listbox');
    const submit = page.locator('.add-bar button[type="submit"]');

    // A suggested rule that ends in `until ` opens the date picker at once, with no time input.
    await input.fill('Water [repeat: every month u');
    await expect(list.getByRole('option')).toHaveText(['every month until']);
    await input.press('ArrowDown');
    await input.press('Enter');
    await expect(input).toHaveValue('Water [repeat: every month until ');
    await expect(picker).toBeVisible();
    await expect(picker.getByLabel('Time')).toBeHidden();
    await expect(input).toBeFocused();
    await expectPickerFits(page, input, picker, width);
    await input.press('Tab');
    await picker.getByLabel('Date').fill('2027-06-01');
    await picker.getByLabel('Date').press('Enter');
    await expect(input).toHaveValue('Water [repeat: every month until 2027-06-01] ');
    await expect(picker).toBeHidden();
    await expect(input).toBeFocused();
    await expect(page.locator('.add-bar__preview')).toHaveText('Repeats monthly until Jun 1, 2027');

    // The same for `from`, typed by hand, and for a filled date inside a closed tag, which keeps the rest of the tag.
    await input.fill('Water [repeat: weekly from ');
    await expect(picker).toBeVisible();
    await expect(picker.getByLabel('Date')).toHaveValue('');
    await input.fill('Water [repeat: weekly from 2027-01-04 until 2027-06-01] ');
    await expect(picker).toBeHidden();
    await input.press('Home');
    for (let step = 0; step < 'Water [repeat: weekly from 2027-01-04'.length; step += 1) {
      await input.press('ArrowRight');
    }
    await expect(picker).toBeVisible();
    await expect(picker.getByLabel('Date')).toHaveValue('2027-01-04');
    await expectPickerFits(page, input, picker, width);
    await input.press('Tab');
    await picker.getByLabel('Date').fill('2027-02-01');
    await picker.getByRole('button', { name: 'Set' }).click();
    await expect(input).toHaveValue('Water [repeat: weekly from 2027-02-01 until 2027-06-01] ');
    await submit.click();
    await expect(input).toHaveValue('');
    const stored = await page.evaluate(async () => {
      const { openStore } = await import('/js/store/db.js');
      const store = await openStore();
      const water = (await store.listTasks()).find((task) => task.description === 'Water');
      store.close();
      const rules = water['lifecycle-rules'];
      return { start: new Date(rules['start-time']).getTime(), end: rules['recurrence-end-date'] };
    });
    expect(stored).toEqual({ start: await page.evaluate(() => new Date(2027, 1, 1).getTime()), end: '2027-06-01' });

    // Escape writes nothing.
    await input.fill('Water [repeat: weekly until ');
    await expect(picker).toBeVisible();
    await input.press('Tab');
    await picker.getByLabel('Date').fill('2027-09-09');
    await picker.getByLabel('Date').press('Escape');
    await expect(picker).toBeHidden();
    await expect(input).toHaveValue('Water [repeat: weekly until ');
    expect(errors).toEqual([]);
    await context.close();
  });
}

for (const width of [390, 1280]) {
  test(`keeps the suggestions and the picker open in a list view after the search ran at ${width}px`, async ({ browser }) => {
    const { context, page, errors, input } = await openAddField(browser, width);
    const listId = await page.evaluate(async () => {
      const { openStore } = await import('/js/store/db.js');
      const store = await openStore({ broadcast: true });
      const home = await store.createList({ name: 'Home' });
      await store.createList({ name: 'Garden' });
      await store.createTask({ description: 'Paint the hallway' }, { lists: [home.id] });
      store.close();
      return home.id;
    });
    await page.goto(`/#/lists/${listId}`);
    const row = page.getByText('Paint the hallway', { exact: true });
    const list = page.getByRole('listbox');
    const picker = page.getByRole('group', { name: 'Due date and time' });
    const cases = [
      { typed: 'Pay [due:', option: 'tomorrow', written: 'Pay [due: tomorrow] ', opensPicker: true },
      { typed: 'Pay [repeat:', option: 'weekly', written: 'Pay [repeat: weekly] ' },
      { typed: 'Pay [gar', option: 'Garden', written: 'Pay [Garden] ' },
    ];
    for (const { typed, option, written, opensPicker = false } of cases) {
      await expect(row).toBeVisible();
      await input.click();
      await input.pressSequentially(typed);
      // The search ran once the row that does not match is gone; its render must leave the popup alone.
      await expect(row).toBeHidden();
      expect(await list.isVisible()).toBe(true);
      expect(await picker.isVisible()).toBe(opensPicker);
      await expectLeftAligned(input, list);
      await expectStackedBelow(list, input);
      const choice = list.getByRole('option', { name: option, exact: true });
      if (width === 390) {
        await choice.tap();
      }
      else {
        await choice.click();
      }
      await expect(input).toHaveValue(written);
      await expect(input).toBeFocused();
      await expect(list).toBeHidden();
      await expect(picker).toBeHidden();
      await input.press('Escape');
      await expect(input).toHaveValue('');
    }
    expect(errors).toEqual([]);
    await context.close();
  });
}
