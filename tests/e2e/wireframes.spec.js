import { readdirSync, readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';
import { assertCenterAligned, assertTopAligned, expectCenterAligned, expectCloserThan, expectHorizontallyCentered, expectLeftAligned, expectNoBorderOverlap, expectRightAligned, expectStackedBelow, expectTopAligned } from './geometry.js';

// The wireframe page as a viewer opens it, from the checkout as a file: every screen and state, on a phone and a desktop,
// in light and dark, draws with the app's stylesheet and classes, without errors, network requests, or sideways scrolling.

const root = new URL('../../', import.meta.url);
const PAGE = new URL('docs/design/ui-wireframes.html', root);
const SCREENS = [...readFileSync(PAGE, 'utf8').matchAll(/<li id="([a-z0-9-]+)">/g)].map((match) => match[1]);

/**
 * Assert that every locator in `items` shares one horizontal center line with `anchor` within 1 px.
 * @param {import('@playwright/test').Locator} anchor reference element
 * @param {import('@playwright/test').Locator[]} items sibling elements on the same line
 * @param {string} label context label for error messages
 */
async function expectSharedCenterLine(anchor, items, label) {
  const [anchorBox, ...boxes] = await Promise.all([anchor.boundingBox(), ...items.map((item) => item.boundingBox())]);
  for (const [index, box] of boxes.entries()) {
    assertCenterAligned(anchorBox, box, { tolerance: 1, label: `${label} item ${index + 1}` });
  }
}

/**
 * Assert that a label keeps a single line of text without wrapping.
 * @param {import('@playwright/test').Locator} label locator for the label
 * @param {string} name context label
 */
async function expectSingleLineLabel(label, name) {
  const { height, lineHeight } = await label.evaluate((node) => ({
    height: node.getBoundingClientRect().height,
    lineHeight: parseFloat(getComputedStyle(node).lineHeight),
  }));
  expect(height, `${name}: label stays on one line`).toBeLessThan(lineHeight * 1.6);
}

/**
 * Assert that a measure row keeps its label unbroken, aligns all inputs, units, and Log on one center line
 * within 1 px, and wraps the group below the label when the row is narrow.
 * @param {import('@playwright/test').Locator} form the quick-entry form
 * @param {boolean} narrow whether the form is in its narrow layout
 * @param {string} tag context label for failures
 */
async function assertValueRowAlignment(form, narrow, tag) {
  const row = form.locator('> .qe-fields .qe-value-row').first();
  const label = row.locator('> .qe-label');
  const group = row.locator('> .qe-value-row__group');
  const log = form.getByRole('button', { name: 'Log', exact: true });
  const inputs = row.locator('input');
  const units = row.locator('.duration-field__unit, .quick-log__unit');
  const [inputCount, unitCount] = await Promise.all([inputs.count(), units.count()]);
  const peers = [
    ...Array.from({ length: inputCount }, (_, i) => inputs.nth(i)),
    ...Array.from({ length: unitCount }, (_, i) => units.nth(i)),
  ];
  await Promise.all([
    expectSingleLineLabel(label, tag),
    expectRightAligned(form.locator('.qe-entries'), log, { label: `${tag}: Log right edge` }),
    expectSharedCenterLine(log, peers, `${tag} value group`),
  ]);
  if (narrow) {
    const [labelBox, groupBox, logBox] = await Promise.all([label.boundingBox(), group.boundingBox(), log.boundingBox()]);
    if (groupBox.y >= labelBox.y + labelBox.height - 1) {
      await expectStackedBelow(label, group, { label: `${tag}: wrapped group below label` });
    }
    else {
      assertCenterAligned(labelBox, logBox, { tolerance: 1, label: `${tag}: label and Log` });
    }
  }
}

// One test per state and theme, and per width below: a test that walks them all exceeds its timeout under parallel load.
for (const theme of ['light', 'dark']) {
  for (const state of ['times', 'time', 'shared', 'time-empty', 'amount', 'food', 'food-search', 'food-amount', 'reading', 'edit-inline']) {
    test(`quick entry presents measure-specific fields and right-aligned Log (${state}, ${theme})`, async ({ page }) => {
      await page.setViewportSize({ width: 1700, height: 1100 });
      const problems = await open(page);
      await show(page, 'quick-entry', state, theme);
      for (const title of ['Phone preview', 'Desktop preview']) {
        const form = page.frameLocator(`iframe[title="${title}"]`).locator('form.qe-form');
        const narrow = title === 'Phone preview';
        const log = form.getByRole('button', { name: 'Log', exact: true });
        await expect(form).toBeVisible();
        await expect(form.getByText('When', { exact: true })).toHaveCount(0);
        await expect(form.getByText('Count it', { exact: true })).toHaveCount(0);
        if (['time-empty', 'food-search'].includes(state)) {
          await expect(log).toBeDisabled();
        }
        await assertValueRowAlignment(form, narrow, `${state} ${title}`);
        if (state === 'food') {
          await expect(form.getByRole('combobox', { name: 'Food' })).toHaveCount(1);
          await expect(form.getByLabel('Quantity')).toBeVisible();
          await expect(form.getByText('183 kcal')).toBeVisible();
          await expect(form.getByLabel('Comment')).toHaveCount(0);
        }
        if (['times', 'time', 'shared', 'time-empty', 'amount', 'reading'].includes(state)) {
          if (narrow) {
            await expectStackedBelow(log, form.getByLabel('Comment').first(), { label: `${state} narrow: Comment below value line` });
          }
          else {
            await expectCenterAligned(log, form.getByLabel('Comment').first(), { tolerance: 1, label: `${state} wide: Comment and Log` });
            await expectCenterAligned(
              form.locator('> .qe-fields .qe-value-row > .qe-label').first(),
              form.locator('> .qe-fields .qe-comment > .qe-label'),
              { tolerance: 1, label: `${state} wide: labels` },
            );
          }
        }
        if (['food', 'food-search', 'food-amount'].includes(state)) {
          const quantity = form.getByLabel('Quantity');
          const [quantityBox, logBox] = await Promise.all([quantity.boundingBox(), log.boundingBox()]);
          const gap = logBox.x - (quantityBox.x + quantityBox.width);
          expect(gap, `${state} ${title}: Log directly right of Quantity`).toBeGreaterThan(0);
          expect(gap, `${state} ${title}: nothing between Quantity and Log`).toBeLessThan(logBox.width);
          if (!narrow) {
            await expectCenterAligned(form.getByRole('combobox', { name: 'Food' }), log, { tolerance: 1, label: `${state} wide: Food and Log` });
          }
          if (state !== 'food-search') {
            const sum = form.locator('.qe-sum');
            await expectStackedBelow(log, sum, { label: `${state} ${title}: sum below Log` });
            await expectRightAligned(form.locator('.qe-entries'), sum, { label: `${state} ${title}: sum right-aligned` });
          }
        }
        if (state === 'edit-inline') {
          const edit = form.locator('.qe-edit');
          const editRow = edit.locator('.qe-value-row');
          const cancel = edit.getByRole('button', { name: 'Cancel', exact: true });
          const save = edit.getByRole('button', { name: 'Save', exact: true });
          const editInputs = editRow.locator('input');
          const editUnits = editRow.locator('.duration-field__unit');
          const editAnchor = editInputs.first();
          await Promise.all([
            expectRightAligned(form.locator('.qe-entries'), save),
            expectCenterAligned(cancel, save, { tolerance: 1, label: `edit-inline ${title}: Cancel and Save` }),
            expectSharedCenterLine(editAnchor, [editInputs.nth(1), editUnits.nth(0), editUnits.nth(1)], `edit-inline ${title} duration`),
          ]);
          if (narrow) {
            await expectCenterAligned(editRow.locator('> .qe-label'), editAnchor, { tolerance: 1, label: 'edit-inline narrow: label and duration' });
            await expectStackedBelow(edit.getByLabel('Comment'), save, { label: 'edit-inline narrow: Save below Comment' });
          }
          else {
            await expectSharedCenterLine(editAnchor, [edit.getByLabel('Comment'), save], 'edit-inline wide');
          }
        }
        if (['time', 'shared', 'amount', 'food'].includes(state)) {
          const entries = form.locator('.entry');
          await Promise.all([
            narrow
              ? expectStackedBelow(entries.first().locator('.entry__time'), entries.first().locator('.entry__body'))
              : expectTopAligned(entries.first().locator('.entry__time'), entries.first().locator('.entry__body')),
            expectSingleLineLabel(entries.first().locator('.entry__time'), `${state} ${title}: entry time`),
            expectSingleLineLabel(entries.first().locator('.entry__value'), `${state} ${title}: entry value`),
            expectRightAligned(form.locator('.qe-entries'), entries.first().locator('.entry__remove svg')),
            expectCloserThan(entries.first().locator('.entry__value'), entries.first().locator('.entry__comment'), entries.nth(1)),
          ]);
          if (state === 'shared') {
            await expect(entries.locator('.entry__time')).toHaveText([
              'Tue, 07:15 · You',
              'Mon, 19:10 · Collaborator',
              'Mon, 07:30 · Former member',
            ]);
          }
        }
      }
      expect(problems).toEqual([]);
    });
  }
}

for (const width of [340, 360, 375, 390]) {
  test(`entry form keeps labels unbroken and wraps duration parts with Log on a ${width}px phone`, async ({ page }) => {
    await page.setViewportSize({ width: 1700, height: 1100 });
    const problems = await open(page);
    const phoneFrame = page.locator('iframe[title="Phone preview"]');
    const frame = page.frameLocator('iframe[title="Phone preview"]');
    await phoneFrame.evaluate((node, w) => {
      node.dataset.width = String(w);
      node.width = w;
      node.style.transform = 'none';
      node.parentElement.style.width = `${w}px`;
    }, width);
    for (const state of ['times', 'time', 'amount', 'reading', 'food', 'edit-inline']) {
      await show(page, 'quick-entry', state, 'light');
      const overflow = await frame.locator('html').evaluate((root) => root.scrollWidth - root.clientWidth);
      expect(overflow, `${state} at ${width}px: no horizontal scroll`).toBeLessThanOrEqual(0);
      await assertValueRowAlignment(frame.locator('form.qe-form'), true, `${state} at ${width}px`);
    }
    await show(page, 'task-editor', 'week', 'light');
    const statusOverflow = await frame.locator('html').evaluate((root) => root.scrollWidth - root.clientWidth);
    expect(statusOverflow, `task-editor/week at ${width}px: no horizontal scroll`).toBeLessThanOrEqual(0);
    const whenRow = frame.locator('form.qe-add .qe-value-row', { hasText: 'When' });
    const whenLabel = whenRow.locator('> .qe-label');
    const whenGroup = whenRow.locator('> .qe-value-row__group');
    const whenChip = whenRow.locator('.filter-chip');
    const logBtn = whenRow.getByRole('button', { name: 'Log', exact: true });
    await expectSingleLineLabel(whenLabel, `task-editor/week at ${width}px`);
    await expectSharedCenterLine(logBtn, [whenChip], `task-editor/week at ${width}px When group`);
    const [labelBox, groupBox, logBox] = await Promise.all([whenLabel.boundingBox(), whenGroup.boundingBox(), logBtn.boundingBox()]);
    if (groupBox.y >= labelBox.y + labelBox.height - 1) {
      await expectStackedBelow(whenLabel, whenGroup, { label: `task-editor/week at ${width}px: wrapped When group` });
    }
    else {
      assertCenterAligned(labelBox, logBox, { tolerance: 1, label: `task-editor/week at ${width}px: When label and Log` });
    }
    expect(problems).toEqual([]);
  });
}

test('entry form holds alignment at 200% text zoom and on narrow wireframe page widths', async ({ page }) => {
  await page.setViewportSize({ width: 1700, height: 1100 });
  const problems = await open(page);
  const phoneFrame = page.locator('iframe[title="Phone preview"]');
  const frame = page.frameLocator('iframe[title="Phone preview"]');
  await phoneFrame.evaluate((node) => {
    node.dataset.width = '360';
    node.width = 360;
    node.style.transform = 'none';
    node.parentElement.style.width = '360px';
  });
  await show(page, 'quick-entry', 'time', 'light');
  await frame.locator('html').evaluate((root) => {
    root.style.fontSize = '200%';
  });
  const form360 = frame.locator('form.qe-form');
  const row360 = form360.locator('> .qe-fields .qe-value-row').first();
  await expectSingleLineLabel(row360.locator('> .qe-label'), 'time at 360px 200% zoom');
  await expectSharedCenterLine(form360.getByRole('button', { name: 'Log', exact: true }), [
    row360.getByLabel('Hours'),
    row360.locator('.duration-field__unit').nth(0),
    row360.getByLabel('Minutes'),
    row360.locator('.duration-field__unit').nth(1),
  ], 'time at 360px 200% zoom');

  await phoneFrame.evaluate((node) => {
    node.dataset.width = '390';
  });
  for (const pageWidth of [340, 360, 375, 390]) {
    await page.setViewportSize({ width: pageWidth, height: 800 });
    await show(page, 'quick-entry', 'time', 'light');
    const pageOverflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(pageOverflow, `wireframe page at ${pageWidth}px: no horizontal scroll`).toBeLessThanOrEqual(0);
    await expectSingleLineLabel(frame.locator('form.qe-form > .qe-fields .qe-value-row > .qe-label').first(), `wireframe page ${pageWidth}px`);
  }
  expect(problems).toEqual([]);
});

test('row click examples explain logging and unchecking', async ({ page }) => {
  const problems = await open(page);
  for (const [state, message] of [['logged', 'Logged Run, 2 of 3.'], ['unchecked', 'Marked Water the plants not done.']]) {
    for (const theme of ['light', 'dark']) {
      await show(page, 'row-clicks', state, theme);
      for (const title of ['Phone preview', 'Desktop preview']) {
        const frame = page.frameLocator(`iframe[title="${title}"]`);
        await expect(frame.getByText(message)).toBeVisible();
        await expect(frame.getByRole('button', { name: 'Undo' })).toBeVisible();
        if (state === 'logged') {
          await expect(frame.getByRole('button', { name: 'Details' })).toBeVisible();
        }
      }
    }
  }
  expect(problems).toEqual([]);
});

for (const theme of ['light', 'dark']) {
  test(`Status tab wireframes specify period navigation, Select, and Add entry (${theme})`, async ({ page }) => {
    await page.setViewportSize({ width: 1700, height: 1100 });
    const problems = await open(page);
    for (const state of ['today', 'adding', 'yesterday', 'select', 'week', 'time-only']) {
      await show(page, 'task-editor', state, theme);
      for (const title of ['Phone preview', 'Desktop preview']) {
        const tag = `task-editor/${state} ${title} ${theme}`;
        const frame = page.frameLocator(`iframe[title="${title}"]`);
        const panel = frame.locator('.task-editor__panel');
        const checks = [
          expect(panel, tag).toBeVisible(),
          expect(panel.getByText(/^Total:/), `${tag}: no Total line`).toHaveCount(0),
          expect(panel.locator('.task-editor__stepper'), `${tag}: no checks stepper`).toHaveCount(0),
          expect(panel.getByRole('button', { name: 'Mark completed' }), `${tag}: Mark completed is planned, not live`).toHaveCount(0),
        ];

        const nav = panel.locator('.period-nav');
        const progressBox = panel.locator('.progress-box');
        if (state !== 'time-only') {
          const prev = nav.getByRole('button', { name: 'Previous period' });
          const next = nav.getByRole('button', { name: 'Next period' });
          const navTitle = nav.locator('.period-nav__title');
          checks.push(
            expect(nav, `${tag}: period navigation`).toBeVisible(),
            expectSingleLineLabel(navTitle, `${tag} period title`),
            expectLeftAligned(progressBox, prev.locator('svg'), { label: `${tag}: previous chevron left edge` }),
          );
          if (['today', 'adding'].includes(state)) {
            checks.push(
              expect(next, `${tag}: next disabled on current period`).toBeDisabled(),
              expect(nav.getByRole('button', { name: 'Today' }), `${tag}: no Today on current period`).toHaveCount(0),
              expectCenterAligned(navTitle, prev, { tolerance: 1, label: `${tag}: title and prev` }),
              expectCenterAligned(navTitle, next, { tolerance: 1, label: `${tag}: title and next` }),
              expectRightAligned(progressBox, next.locator('svg'), { label: `${tag}: next chevron right edge` }),
            );
          }
          else {
            const todayBtn = nav.getByRole('button', { name: 'Today', exact: true });
            checks.push(
              expect(next, `${tag}: next enabled on past period`).toBeEnabled(),
              expect(todayBtn, `${tag}: Today shown on past period`).toBeVisible(),
              expectSharedCenterLine(todayBtn, [prev, navTitle, next], `${tag} period nav`),
              expectRightAligned(progressBox, todayBtn, { label: `${tag}: Today right edge` }),
            );
          }
        }

        const head = panel.locator('.entries-head');
        const entriesHeading = head.getByRole('heading', { name: 'Entries' });
        if (state === 'select') {
          const removeBtn = head.getByRole('button', { name: 'Remove 2 entries' });
          const doneBtn = head.getByRole('button', { name: 'Done', exact: true });
          checks.push(
            expect(removeBtn, tag).toBeVisible(),
            expect(doneBtn, tag).toBeVisible(),
            expectCenterAligned(removeBtn, doneBtn, { tolerance: 1, label: `${tag}: Remove and Done` }),
            expect(panel.getByRole('button', { name: /Add entry/ }), `${tag}: no Add entry while selecting`).toHaveCount(0),
            expect(panel.locator('.entry__pick:checked'), `${tag}: 2 selected`).toHaveCount(2),
          );
        }
        else {
          const selectBtn = head.getByRole('button', { name: 'Select', exact: true });
          checks.push(
            expect(selectBtn, tag).toBeVisible(),
            expectCenterAligned(entriesHeading, selectBtn, { tolerance: 1, label: `${tag}: Entries and Select` }),
          );
        }

        if (state === 'today') {
          const entries = panel.locator('.entry');
          const entriesBox = await panel.locator('.entries').boundingBox();
          checks.push(
            entriesBox.width < 576
              ? expectStackedBelow(entries.first().locator('.entry__time'), entries.first().locator('.entry__body'), { label: `${tag}: body below time` })
              : expectTopAligned(entries.first().locator('.entry__time'), entries.first().locator('.entry__body'), { label: `${tag}: time and body` }),
            expectSingleLineLabel(entries.first().locator('.entry__value'), `${tag}: entry value`),
            expectRightAligned(progressBox, entries.first().locator('.entry__remove svg'), { label: `${tag}: remove icon right edge` }),
            expectCloserThan(entries.first().locator('.entry__value'), entries.first().locator('.entry__comment'), entries.nth(1), { label: `${tag}: entry proximity` }),
            expectRightAligned(progressBox, panel.getByRole('button', { name: 'Add entry' }), { label: `${tag}: Add entry right edge` }),
          );
        }

        if (['adding', 'week', 'time-only'].includes(state)) {
          const addForm = panel.locator('form.qe-add');
          const logBtn = addForm.getByRole('button', { name: 'Log', exact: true });
          const whenRow = addForm.locator('.qe-value-row', { hasText: 'When' });
          const whenLabel = whenRow.locator('> .qe-label');
          const whenChip = whenRow.locator('.filter-chip');
          const whenGroup = whenRow.locator('> .qe-value-row__group');
          const measureRows = addForm.locator('.qe-value-row:not(:has(.filter-chip))');
          checks.push(
            expect(addForm, tag).toBeVisible(),
            expect(addForm.getByRole('button', { name: 'Close Add entry' }), tag).toBeVisible(),
            expect(whenRow.getByRole('button', { name: 'Log', exact: true }), `${tag}: Log sits on When row`).toHaveCount(1),
            expect(measureRows.locator('.qe-submit'), `${tag}: no Log on measure rows`).toHaveCount(0),
            expectSingleLineLabel(whenLabel, `${tag} When label`),
            expectRightAligned(addForm.locator('> .qe-fields'), logBtn, { label: `${tag}: Log right edge` }),
            expectSharedCenterLine(logBtn, [whenChip], `${tag} When chip and Log`),
          );
          const [labelBox, groupBox, logBox] = await Promise.all([whenLabel.boundingBox(), whenGroup.boundingBox(), logBtn.boundingBox()]);
          if (groupBox.y >= labelBox.y + labelBox.height - 1) {
            checks.push(expectStackedBelow(whenLabel, whenGroup, { label: `${tag}: wrapped When group below label` }));
          }
          else {
            assertCenterAligned(labelBox, logBox, { tolerance: 1, label: `${tag}: When label and Log` });
          }
          const firstMeasure = measureRows.first();
          const measureInputs = firstMeasure.locator('input');
          const measureUnits = firstMeasure.locator('.duration-field__unit, .quick-log__unit');
          const [inputCount, unitCount] = await Promise.all([measureInputs.count(), measureUnits.count()]);
          const measurePeers = [
            ...Array.from({ length: inputCount }, (_, i) => measureInputs.nth(i)),
            ...Array.from({ length: unitCount }, (_, i) => measureUnits.nth(i)),
          ];
          checks.push(
            expectSingleLineLabel(firstMeasure.locator('> .qe-label'), `${tag} measure label`),
            expectSharedCenterLine(firstMeasure.locator('> .qe-label'), measurePeers, `${tag} measure row`),
          );
          if (state === 'week') {
            checks.push(
              expect(addForm.getByText('Add entry on 9 – 15 Nov'), tag).toBeVisible(),
              expect(logBtn, `${tag}: Log disabled when Time spent is empty`).toBeDisabled(),
            );
          }
          if (state === 'time-only') {
            checks.push(
              expect(addForm.getByRole('checkbox', { name: 'Counts as done' }), tag).not.toBeChecked(),
              expect(panel.getByRole('button', { name: 'Mark started' }), tag).toBeVisible(),
              expect(panel.getByRole('button', { name: 'Check off' }), tag).toBeVisible(),
            );
          }
        }
        await Promise.all(checks);
      }
    }
    expect(problems).toEqual([]);
  });

  test(`Status tab wireframes specify inline edits, verdict warning, food edge cases, and actions (${theme})`, async ({ page }) => {
    await page.setViewportSize({ width: 1700, height: 1100 });
    const problems = await open(page);
    for (const state of ['editing', 'verdict', 'edit-run', 'edit-gone', 'edit-legacy', 'actions']) {
      await show(page, 'task-editor', state, theme);
      for (const title of ['Phone preview', 'Desktop preview']) {
        const tag = `task-editor/${state} ${title} ${theme}`;
        const frame = page.frameLocator(`iframe[title="${title}"]`);
        const panel = frame.locator('.task-editor__panel');
        const progressBox = panel.locator('.progress-box');
        const checks = [
          expect(panel, tag).toBeVisible(),
          expect(panel.getByText(/^Total:/), `${tag}: no Total line`).toHaveCount(0),
          expect(panel.locator('.task-editor__stepper'), `${tag}: no checks stepper`).toHaveCount(0),
          expect(panel.getByRole('button', { name: 'Mark completed' }), `${tag}: Mark completed is planned, not live`).toHaveCount(0),
        ];
        if (state === 'actions') {
          const markNotDone = panel.getByRole('button', { name: 'Mark not done' });
          checks.push(
            expect(markNotDone, tag).toBeVisible(),
            expectRightAligned(progressBox, markNotDone, { label: `${tag}: action right-aligned` }),
          );
        }
        else {
          const edit = panel.locator('.entry-edit');
          const cancel = edit.getByRole('button', { name: 'Cancel', exact: true });
          const save = edit.getByRole('button', { name: 'Save', exact: true });
          checks.push(
            expect(edit, tag).toBeVisible(),
            expectCenterAligned(cancel, save, { tolerance: 1, label: `${tag}: Cancel and Save` }),
          );
          if (state === 'verdict') {
            const warning = edit.locator('.entry-edit__verdict');
            checks.push(
              expect(warning, tag).toContainText('Saving changes Mon 16 Nov from Failed to Completed: 1,540 of max 1,600 kcal.'),
              expectStackedBelow(warning, save, { label: `${tag}: Save below verdict warning` }),
            );
          }
          if (state === 'edit-run') {
            checks.push(
              expect(edit.getByRole('checkbox', { name: 'Counts as one' }), tag).toBeChecked(),
              expect(panel.getByRole('button', { name: 'Log one' }), tag).toBeVisible(),
            );
          }
          if (state === 'edit-gone') {
            checks.push(expect(edit.getByText('No longer in the catalogue: the quantity uses the stored 230 kcal per piece.'), tag).toBeVisible());
          }
          if (state === 'edit-legacy') {
            checks.push(
              expect(edit.getByLabel('Quantity'), tag).toBeDisabled(),
              expect(edit.getByText('2,282 kcal'), tag).toBeVisible(),
            );
          }
        }
        await Promise.all(checks);
      }
    }
    expect(problems).toEqual([]);
  });

  test(`History tab offers Edit entries beside the fold first group title and opens Status (${theme})`, async ({ page }) => {
    await page.setViewportSize({ width: 1700, height: 1100 });
    const problems = await open(page);
    for (const state of ['daily', 'weekly']) {
      await show(page, 'task-editor-history', state, theme);
      for (const title of ['Phone preview', 'Desktop preview']) {
        const tag = `task-editor-history/${state} ${title} ${theme}`;
        const frame = page.frameLocator(`iframe[title="${title}"]`);
        const firstOpen = frame.locator('.task-history__fold[open]').first();
        const groupHead = firstOpen.locator('.task-history__group-head').first();
        const groupTitle = groupHead.locator('.task-history__group-title');
        const editBtn = groupHead.getByRole('button', { name: 'Edit entries', exact: true });
        await expect(editBtn, tag).toBeVisible();
        await expectCenterAligned(groupTitle, editBtn, { tolerance: 1, label: `${tag}: group title and Edit entries` });
        await expectRightAligned(firstOpen.locator('.task-history__fold-body'), editBtn, { label: `${tag}: Edit entries right edge` });
        // Four tabs fit without scrolling, and the summary ends with Stats beside Refresh (STAT-1).
        await expect(frame.getByRole('tab'), tag).toHaveText(['Status', 'Notes', 'Configuration', 'History']);
        expect(await frame.locator('.task-editor__tabs .tabs__list').evaluate((node) => node.scrollWidth - node.clientWidth), `${tag} tabs fit`).toBeLessThanOrEqual(0);
        await expect(frame.getByRole('navigation', { name: 'History and stats' }), tag).toHaveCount(0);
        const summary = frame.locator('.task-history__summary');
        const [stats, refresh] = [summary.getByRole('link', { name: 'Stats', exact: true }), summary.getByRole('button', { name: 'Refresh' })];
        await expectCenterAligned(stats, refresh, { label: `${tag}: Stats and Refresh` });
        await expectRightAligned(refresh, summary, { label: `${tag}: Refresh at the summary end` });
        const [statsBox, refreshBox] = await Promise.all([stats.evaluate((node) => node.getBoundingClientRect().toJSON()), refresh.evaluate((node) => node.getBoundingClientRect().toJSON())]);
        expect(refreshBox.x - (statsBox.x + statsBox.width), `${tag}: Stats just before Refresh`).toBeGreaterThan(0);
        expect(refreshBox.x - (statsBox.x + statsBox.width), `${tag}: Stats just before Refresh`).toBeLessThanOrEqual(16);
      }
    }
    const phone = page.frameLocator('iframe[title="Phone preview"]');
    await phone.locator('.task-history__summary').getByRole('link', { name: 'Stats', exact: true }).click();
    await expect(page).toHaveURL(/#stats\/task$/);
    await expect(page.locator('html')).toHaveAttribute('data-wf-ready', /^stats\/task/);
    await show(page, 'task-editor-history', 'daily', theme);
    const desktop = page.frameLocator('iframe[title="Desktop preview"]');
    await desktop.locator('.task-history__fold[open]').first().getByRole('button', { name: 'Edit entries', exact: true }).click();
    await expect(page).toHaveURL(/#task-editor/);
    expect(problems).toEqual([]);
  });
}

test('Lists Sort wireframe opens the menu and previews each order', async ({ page }) => {
  const problems = await open(page);
  for (const title of ['Phone preview', 'Desktop preview']) {
    await show(page, 'lists-many', 'many', 'light');
    const frame = page.frameLocator(`iframe[title="${title}"]`);
    const sort = frame.getByRole('button', { name: /^Sort:/ });
    const menu = frame.locator('#list-sort-preview');
    const rows = frame.locator('.list-row__name');
    let active = 'Manual order';
    for (const [choice, first] of [
      ['Name (A to Z)', 'Errands'],
      ['Open tasks (most first)', 'Home'],
      ['Last update (newest first)', 'Travel'],
      ['Manual order', 'Work'],
    ]) {
      await sort.click();
      await expect(sort).toHaveAttribute('aria-expanded', 'true');
      await expect(menu.getByRole('menuitemradio', { checked: true })).toHaveText(active);
      await expectLeftAligned(menu.getByRole('menuitemradio').first().locator('.icon'),
        menu.getByRole('menuitemradio').last().locator('.icon'));
      await menu.getByRole('menuitemradio', { name: choice, exact: true }).click();
      await expect(rows.first()).toHaveText(first);
      await expect(frame.locator('#list-sort-preview:popover-open')).toHaveCount(0);
      active = choice;
    }
    const bar = frame.locator('.lists-find .add-bar');
    await expectTopAligned(bar.getByRole('textbox'), sort);
    await sort.click();
    await expect(sort).toHaveAttribute('aria-expanded', 'true');
    await menu.getByRole('menuitemradio', { name: 'Name (A to Z)' }).click();
    await frame.getByRole('button', { name: 'Reset' }).click();
    await expect(rows.first()).toHaveText('Work');
  }
  expect(problems).toEqual([]);
});

test('Lists wireframes show a search and add bar with Add and Sort on the field line', async ({ page }) => {
  const problems = await open(page);
  for (const [screen, state] of [['lists', 'rows'], ['lists-many', 'many'], ['lists-find', 'none'], ['lists-find', 'taken']]) {
    await show(page, screen, state, 'light');
    for (const title of ['Phone preview', 'Desktop preview']) {
      const frame = page.frameLocator(`iframe[title="${title}"]`);
      const field = frame.getByRole('textbox', { name: 'Search or add a list' });
      const add = frame.locator('.add-bar').getByRole('button', { name: 'Add' });
      const sort = frame.locator('.add-bar').getByRole('button', { name: /^Sort:/ });
      await expect(field).toBeVisible();
      await expectTopAligned(field, add, { label: `${screen}/${state} ${title}: field and Add` });
      await expectTopAligned(field, sort, { label: `${screen}/${state} ${title}: field and Sort` });
      await expect(frame.locator('.fab')).toHaveCount(0);
    }
  }
  // Lists has no View options panel, so even a phone keeps the info line that says why Add is disabled.
  for (const title of ['Phone preview', 'Desktop preview']) {
    const frame = page.frameLocator(`iframe[title="${title}"]`);
    await expect(frame.locator('.add-bar').getByRole('button', { name: 'Add' })).toBeDisabled();
    await expect(frame.locator('.lists-find .info-line__text')).toHaveText('A list named "Home" exists.');
    await expect(frame.locator('.lists-find .info-line__text')).toBeVisible();
    await expectStackedBelow(frame.locator('.lists-find .add-bar'), frame.locator('.lists-find .info-line'), { label: `${title}: info line under the bar` });
  }
  expect(problems).toEqual([]);
});

/**
 * Collect the files of a directory tree.
 * @param {URL} directory the directory, ending in a slash
 * @param {RegExp} pattern the names to keep
 * @returns {URL[]} the files
 */
function files(directory, pattern) {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    if (entry.isDirectory()) {
      return files(new URL(`${entry.name}/`, directory), pattern);
    }
    return pattern.test(entry.name) ? [new URL(entry.name, directory)] : [];
  });
}

const SCRIPTS = [...files(new URL('src/js/', root), /\.js$/), ...files(new URL('src/vendor/design/js/', root), /\.js$/)]
  .map((file) => readFileSync(file, 'utf8')).join('\n');
/** The class names the app knows: those its stylesheets select, and those its scripts write. */
const KNOWN = new Set([
  ...files(new URL('src/', root), /\.css$/).flatMap((file) => [...readFileSync(file, 'utf8').matchAll(/\.([a-zA-Z][\w-]*)/g)].map((m) => m[1])),
  ...[...SCRIPTS.matchAll(/[a-zA-Z][\w-]*/g)].map((m) => m[0]),
]);
/** The starts of the modifier classes that scripts complete at run time, such as `task-history__table--${kind}`. */
const BUILT = [...SCRIPTS.matchAll(/([a-zA-Z][\w-]*--)\$\{/g)].map((m) => m[1]);
const isKnown = (name) => KNOWN.has(name) || BUILT.some((start) => name.startsWith(start));

/**
 * Open the page and record everything that goes wrong while it draws.
 * @param {import('@playwright/test').Page} page the page
 * @returns {Promise<string[]>} the problems, which grow while the test runs
 */
async function open(page) {
  const problems = [];
  page.on('pageerror', (error) => problems.push(`page error: ${error.message}`));
  page.on('console', (message) => ['error', 'warning'].includes(message.type()) && problems.push(`console: ${message.text()}`));
  page.on('requestfailed', (request) => problems.push(`failed: ${request.url()}`));
  page.on('request', (request) => !/^(file|data|about|blob):/.test(request.url()) && problems.push(`network: ${request.url()}`));
  await page.goto(PAGE.href);
  return problems;
}

/**
 * Show a screen state in one theme, and wait until both previews have drawn it.
 * @param {import('@playwright/test').Page} page the page
 * @param {string} screen the screen identifier
 * @param {string} state the state identifier
 * @param {'light'|'dark'} theme the theme
 */
async function show(page, screen, state, theme) {
  await page.locator(`[data-wf-theme="${theme}"]`).click();
  await page.evaluate((hash) => {
    location.hash = hash;
  }, `#${screen}/${state}`);
  await expect(page.locator('html')).toHaveAttribute('data-wf-ready', `${screen}/${state}/${theme}`);
}

/**
 * Read what one preview shows.
 * @param {import('@playwright/test').Frame} frame the preview frame
 */
const inspect = (frame) => frame.evaluate(() => {
  const root = document.documentElement;
  return {
    width: window.innerWidth,
    theme: root.dataset.theme,
    overflow: root.scrollWidth - root.clientWidth,
    sheets: [...document.querySelectorAll('link[rel="stylesheet"], style')].map((node) => node.getAttribute('href') ?? '<style>'),
    styled: getComputedStyle(document.querySelector('.app')).display,
    background: getComputedStyle(document.body).backgroundColor,
    classes: [...new Set([...document.querySelectorAll('[class]')].flatMap((node) => [...node.classList]))],
    brokenIcons: [...document.querySelectorAll('use')]
      .filter((use) => !document.getElementById(use.getAttribute('href').slice(1))
        || (use.closest('svg').getBoundingClientRect().width > 0 && use.getBBox().width === 0))
      .map((use) => use.getAttribute('href')),
    unopened: [...document.querySelectorAll('[data-wf-open]')].filter((node) => !node.matches(':popover-open, [open]')).length,
    text: document.querySelector('.app').innerText.trim().length,
  };
});

test('utility views close from the top bar, right before the account button', async ({ page }) => {
  const problems = await open(page);
  for (const [screen, name] of [['settings', 'Close Settings'], ['connect', 'Close Settings'], ['help', 'Close Help'],
    ['recycle-bin', 'Close the recycle bin'], ['inbox', 'Close the inbox'], ['sync-log', 'Close the sync log'], ['invitation', 'Close the invitation']]) {
    const state = await page.evaluate((id) => window.wireframes.screens.find((entry) => entry.id === id).states[0].id, screen);
    await show(page, screen, state, 'light');
    for (const title of ['Phone preview', 'Desktop preview']) {
      const frame = page.frameLocator(`iframe[title="${title}"]`);
      const close = frame.locator('.app__top-actions').getByRole('button', { name });
      await expect(close).toBeVisible();
      await expect(close).toHaveClass(/\bicon-button\b/);
      await expect(close).not.toHaveAttribute('title');
      expect(await close.evaluate((element) => element.nextElementSibling?.classList.contains('account-menu'))).toBe(true);
      await expectCenterAligned(close, frame.locator('.account-menu__button'));
      await expect(frame.locator('.utility-close')).toHaveCount(0);
    }
  }
  for (const screen of ['all-tasks', 'lists', 'list', 'foods']) {
    const state = await page.evaluate((id) => window.wireframes.screens.find((entry) => entry.id === id).states[0].id, screen);
    await show(page, screen, state, 'light');
    await expect(page.frameLocator('iframe[title="Phone preview"]').locator('.app__top-actions .icon-button[aria-label^="Close"]')).toHaveCount(0);
  }
  expect(problems).toEqual([]);
});

test('the view options wireframe draws a curly brace from Completed, Failed, and Cancelled to Finished today only (TV-14)', async ({ page }) => {
  const problems = await open(page);
  for (const state of ['status', 'list-status']) {
    await show(page, 'view-options', state, 'light');
    for (const title of ['Phone preview', 'Desktop preview']) {
      const tag = `${state} ${title}`;
      const frame = page.frameLocator(`iframe[title="${title}"]`);
      const group = frame.locator('.choice-brace');
      const items = group.locator('.choice-brace__items');
      const mark = group.locator('.choice-brace__mark');
      const finished = group.getByLabel('Finished today only');
      await expect(items.locator('.choice'), tag).toHaveText(['Completed', 'Failed', 'Cancelled'].map((name) => new RegExp(`^\\s*${name}$`)));
      await expect(frame.getByLabel('To do', { exact: true }), tag).toBeVisible();
      await expect(frame.getByLabel('In progress', { exact: true }), tag).toBeVisible();
      await expect(finished, tag).not.toBeChecked();
      const [markBox, checkBox, completedBox, cancelledBox] = await Promise.all([
        mark.boundingBox(), finished.boundingBox(), items.locator('.choice').first().boundingBox(), items.locator('.choice').last().boundingBox(),
      ]);
      assertTopAligned(markBox, completedBox, { label: `${tag}: brace top at Completed` });
      expect(Math.abs((markBox.y + markBox.height) - (cancelledBox.y + cancelledBox.height)), `${tag}: brace bottom at Cancelled`).toBeLessThanOrEqual(2);
      expect(Math.abs((checkBox.y + checkBox.height / 2) - (markBox.y + markBox.height / 2)), `${tag}: checkbox middle level with the brace tip`).toBeLessThanOrEqual(1);
      expect(checkBox.x, `${tag}: checkbox right of the brace`).toBeGreaterThanOrEqual(markBox.x + markBox.width);
    }
  }
  expect(problems).toEqual([]);
});

for (const [state, theme] of [['local', 'light'], ['voice-on', 'light'], ['voice-unsupported', 'dark'], ['voice-offline', 'light']]) {
  test(`Settings draws the Voice input section after Reminders, aligned and in proximity (${state}, ${theme}, VOI-1 to VOI-4)`, async ({ page }) => {
    const problems = await open(page);
    await show(page, 'settings', state, theme);
    const on = ['voice-on', 'voice-offline'].includes(state);
    for (const title of ['Phone preview', 'Desktop preview']) {
      const frame = page.frameLocator(`iframe[title="${title}"]`);
      const section = frame.locator('#settings-voice').locator('..');
      const switchControl = section.getByRole('switch', { name: 'Voice input' });
      const language = section.getByLabel('Language');
      const status = section.locator('[data-voice="status"]');
      const hint = section.locator('.settings__hint').first();
      const order = await frame.locator('.settings__section > h2').allTextContents();
      expect(order.indexOf('Voice input'), `${title}: after Reminders`).toBe(order.indexOf('Reminders') + 1);
      expect(order.indexOf('Daily email digest'), `${title}: before Daily email digest`).toBe(order.indexOf('Voice input') + 1);
      await expect(section).toContainText('Your browser may send what you say to its speech service.');
      await expect(switchControl).toBeVisible();
      await expect(switchControl).toBeChecked({ checked: on });
      await expect(switchControl).toBeEnabled({ enabled: state !== 'voice-unsupported' });
      await expect(language).toBeEnabled({ enabled: on });
      await expect(status).toHaveCount(['voice-unsupported', 'voice-offline'].includes(state) ? 1 : 0);
      await expectStackedBelow(section.locator('.switch'), hint, { label: `${title} ${state}: hint below the switch` });
      await expectLeftAligned(section.locator('.switch'), hint, { label: `${title} ${state}: hint and switch left edges` });
      await expectStackedBelow(hint, language, { label: `${title} ${state}: language below the hint` });
      await expectLeftAligned(hint, language, { label: `${title} ${state}: language and hint left edges` });
      await expectCloserThan(section.locator('.switch'), hint, frame.locator('#settings-daily-digest'), { label: `${title} ${state}: hint nearer its switch` });
      if (state === 'voice-on') {
        await expect(language).toHaveValue('Dutch (Belgium)');
      }
      if (state === 'voice-unsupported') {
        await expect(status).toContainText('This browser does not support voice input.');
      }
      if (state === 'voice-offline') {
        await expect(status).toContainText('You are offline');
      }
      if (await status.count()) {
        await expectStackedBelow(language, status, { label: `${title} ${state}: status below the language` });
        await expectLeftAligned(hint, status, { label: `${title} ${state}: status and hint left edges` });
      }
    }
    expect(problems).toEqual([]);
  });
}

/**
 * Measure the microphone button of the add bar inside one preview.
 * @param {import('@playwright/test').Page} page the page
 * @param {string} title the title of the preview iframe
 * @returns {Promise<{field: object, mic: object, glyph: object, add: object, textInset: number, padEnd: number}>} the boxes and insets, in CSS pixels of the preview, whatever its scale
 */
async function measureMic(page, title) {
  const frame = page.frameLocator(`iframe[title="${title}"]`);
  const holder = page.locator(`iframe[title="${title}"]`);
  const [shown, natural] = await Promise.all([holder.boundingBox(), holder.evaluate((node) => Number(node.dataset.width))]);
  const scale = shown.width / natural;
  const control = frame.locator('.add-bar__field .field__control');
  const mic = frame.locator('.add-bar__mic');
  const [field, micBox, glyph, add, insets] = await Promise.all([
    control.boundingBox(), mic.boundingBox(), mic.locator('svg').boundingBox(), frame.locator('.add-bar > .button').boundingBox(),
    control.evaluate((node) => {
      const style = getComputedStyle(node);
      return { textInset: parseFloat(style.paddingLeft) + parseFloat(style.borderLeftWidth), padEnd: parseFloat(style.paddingRight) + parseFloat(style.borderRightWidth) };
    }),
  ]);
  const unscale = (box) => ({ x: box.x / scale, y: box.y / scale, width: box.width / scale, height: box.height / scale });
  return { field: unscale(field), mic: unscale(micBox), glyph: unscale(glyph), add: unscale(add), ...insets };
}

for (const [state, theme, pressed] of [['mic-idle', 'light', false], ['mic-listening', 'light', true], ['mic-listening', 'dark', true], ['mic-result', 'dark', false]]) {
  test(`All tasks draws the add bar microphone, aligned and in proximity (${state}, ${theme}, VOI-9 to VOI-12)`, async ({ page }) => {
    const problems = await open(page);
    await show(page, 'all-tasks', state, theme);
    for (const title of ['Phone preview', 'Desktop preview']) {
      const frame = page.frameLocator(`iframe[title="${title}"]`);
      const tag = `${title} ${state}`;
      const field = frame.getByRole('textbox', { name: 'Search or add a task' });
      const mic = frame.getByRole('button', { name: pressed ? 'Stop voice input' : 'Start voice input' });
      await expect(mic, `${tag}: one toggle button`).toHaveCount(1);
      await expect(mic).toHaveAttribute('aria-pressed', String(pressed));
      await expect(mic).toHaveAttribute('type', 'button');
      await expect(field).toBeVisible();
      await expect(frame.getByRole('button', { name: 'Add', exact: true }), `${tag}: Add stays`).toBeVisible();
      if (state === 'mic-listening') {
        await expect(field).toHaveValue('Buy pai');
        await expect(frame.locator('.task-row'), `${tag}: the list follows the interim text`).toHaveCount(1);
      }
      if (state === 'mic-result') {
        await expect(field).toHaveValue('Buy paint');
        await expect(frame.locator('.task-row'), `${tag}: the list follows the dictated text`).toHaveCount(1);
      }
      const measured = await measureMic(page, title);
      expect(measured.mic.width, `${tag}: touch width`).toBeGreaterThanOrEqual(43.5);
      expect(measured.mic.height, `${tag}: touch height`).toBeGreaterThanOrEqual(43.5);
      expect(measured.mic.x, `${tag}: inside the field, start`).toBeGreaterThanOrEqual(measured.field.x);
      expect(measured.mic.x + measured.mic.width, `${tag}: inside the field, end`).toBeLessThanOrEqual(measured.field.x + measured.field.width + 0.5);
      // The glyph, not its touch target, sits as far from the trailing edge as the text starts from the leading one (optical edge).
      const glyphInset = (measured.field.x + measured.field.width) - (measured.glyph.x + measured.glyph.width);
      expect(Math.abs(glyphInset - measured.textInset), `${tag}: glyph inset ${glyphInset} vs text inset ${measured.textInset}`).toBeLessThanOrEqual(2);
      expect(measured.padEnd, `${tag}: text stops before the button`).toBeGreaterThanOrEqual(measured.mic.width - 0.5);
      await expectCenterAligned(mic, frame.locator('.add-bar__field .field__control'), { tolerance: 1, label: `${tag}: mic and field share a center line` });
      await expectCenterAligned(frame.locator('.add-bar > .button'), frame.locator('.add-bar__field .field__control'), { tolerance: 1, label: `${tag}: Add and field share a center line` });
      expect(measured.add.x, `${tag}: Add right of the field`).toBeGreaterThanOrEqual(measured.field.x + measured.field.width);
    }
    expect(problems).toEqual([]);
  });
}

test('All tasks draws no microphone while voice input is off', async ({ page }) => {
  const problems = await open(page);
  await show(page, 'all-tasks', 'rows', 'light');
  for (const title of ['Phone preview', 'Desktop preview']) {
    const frame = page.frameLocator(`iframe[title="${title}"]`);
    await expect(frame.locator('.add-bar__mic')).toHaveCount(0);
    await expect(frame.getByRole('textbox', { name: 'Search or add a task' })).toBeVisible();
  }
  expect(problems).toEqual([]);
});

test('shows ended and empty-list choices in their review states', async ({ page }) => {
  const problems = await open(page);
  await show(page, 'view-options', 'grouped', 'light');
  for (const title of ['Phone preview', 'Desktop preview']) {
    const frame = page.frameLocator(`iframe[title="${title}"]`);
    await expect(frame.getByLabel('Show ended')).not.toBeChecked();
    await expect(frame.getByLabel('Hide lists without open tasks')).not.toBeChecked();
  }
  await show(page, 'settings', 'sidebar-hidden', 'light');
  for (const title of ['Phone preview', 'Desktop preview']) {
    const frame = page.frameLocator(`iframe[title="${title}"]`);
    const section = frame.locator('#settings-sidebar').locator('..');
    await expectLeftAligned(section.locator('h2'), section.locator('.settings__hint'));
    await expectCloserThan(section.locator('.switch'), section.locator('.settings__hint'), frame.locator('#settings-reminders'));
  }
  const desktop = page.frameLocator('iframe[title="Desktop preview"]');
  await expect(desktop.getByRole('switch', { name: 'Hide lists without open tasks' })).toBeChecked();
  await expect(desktop.getByText('1 list hidden')).toBeVisible();
  expect(problems).toEqual([]);
});

for (const screen of SCREENS) {
  test(`${screen} draws every state on a phone and a desktop, in light and dark`, async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    const problems = await open(page);
    const states = await page.evaluate((id) => window.wireframes.screens.find((entry) => entry.id === id).states.map((s) => s.id), screen);
    expect(states.length).toBeGreaterThan(0);
    const backgrounds = new Set();
    for (const state of states) {
      for (const theme of ['light', 'dark']) {
        await show(page, screen, state, theme);
        const frames = await Promise.all((await page.locator('iframe').elementHandles()).map((handle) => handle.contentFrame()));
        const seen = await Promise.all(frames.map(inspect));
        expect(seen.map((preview) => preview.width), 'phone and desktop').toEqual([390, 1280]);
        for (const preview of seen) {
          const tag = `${screen}/${state} ${theme} ${preview.width}`;
          const proposalScreens = ['loading-skeletons', 'row-clicks', 'quick-entry', 'task-editor', 'task-editor-notes', 'task-editor-configuration', 'task-editor-history', 'task-editor-header', 'stats', 'list-editor'];
          expect(preview.sheets, tag).toEqual(['../../src/css/style.css', ...(proposalScreens.includes(screen) || state.startsWith('calendar') || (screen === 'all-tasks' && state.startsWith('mic')) ? ['<style>'] : [])]);
          expect(preview.styled, `${tag} the app shell`).toBe('grid');
          expect(preview.theme, tag).toBe(theme);
          expect(preview.overflow, `${tag} sideways scrolling`).toBeLessThanOrEqual(0);
          expect(preview.brokenIcons, tag).toEqual([]);
          expect(preview.unopened, `${tag} closed menus`).toBe(0);
          expect(preview.text, tag).toBeGreaterThan(10);
          const proposed = proposalScreens.includes(screen)
            ? /^(?:qe(?:[-_].+)?|entry(?:[-_].+)?|entries(?:[-_].+)?|period-nav(?:[-_].+)?|add-entry|history-edit|task-history__group-head(?:--only)?|wf-note|wf-block|stats(?:[-_].+)?|stat-tiles?(?:[-_].+)?|sharing__(?:group|confirm|tip)(?:--.+)?|sharing__person--owner|skeleton(?:[-_].+)?)$/
            : screen === 'all-tasks' && state.startsWith('mic') ? /^add-bar__(?:mic|field--voice)$/ : /$a/;
          expect(preview.classes.filter((name) => !isKnown(name) && !proposed.test(name)), `${tag} classes the app does not know`).toEqual([]);
          backgrounds.add(`${theme} ${preview.background}`);
        }
      }
    }
    expect(backgrounds.size, 'light and dark differ').toBe(2);
    expect(problems).toEqual([]);
  });
}

test('the page itself fits a phone and a desktop, and its size switch shows one preview', async ({ page }) => {
  const problems = await open(page);
  for (const width of [360, 1440]) {
    await page.setViewportSize({ width, height: 800 });
    await page.evaluate(() => {
      location.hash = '#all-tasks';
    });
    await expect(page.locator('html')).toHaveAttribute('data-wf-ready', /^all-tasks\//);
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
  }
  await page.locator('[data-wf-size="phone"]').click();
  await expect(page.locator('iframe:visible')).toHaveCount(1);
  await page.locator('[data-wf-size="both"]').click();
  await expect(page.locator('iframe:visible')).toHaveCount(2);
  expect(problems).toEqual([]);
});

test('a link to a screen shows the top of the page on a desktop, and the screen itself on a phone', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 600 });
  await open(page);
  await page.goto(`${PAGE.href}#nav-rail`);
  await expect(page.locator('html')).toHaveAttribute('data-wf-ready', /^nav-rail\//);
  await expect(page.locator('.wf-bar')).toBeInViewport({ ratio: 1 });
  await page.locator('.wf-nav a[href="#help"]').click();
  await expect(page.locator('html')).toHaveAttribute('data-wf-ready', /^help\//);
  await expect(page.locator('.wf-bar')).toBeInViewport({ ratio: 1 });
  await page.setViewportSize({ width: 390, height: 700 });
  await page.locator('.wf-nav a[href="#settings"]').click();
  await expect(page.locator('html')).toHaveAttribute('data-wf-ready', /^settings\//);
  // The screen starts at the top of the window. How much of the preview fits below depends on the system font.
  await expect.poll(() => page.locator('.wf-main').evaluate((node) => Math.abs(node.getBoundingClientRect().top))).toBeLessThanOrEqual(1);
  await expect(page.locator('#wf-title')).toBeInViewport({ ratio: 1 });
  await expect(page.locator('iframe[title="Phone preview"]')).toBeInViewport({ ratio: 0.25 });
});

test('links and tabs inside a preview move between the screens, like the app', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  const problems = await open(page);
  await expect(page.locator('html')).toHaveAttribute('data-wf-ready', /^first-launch\//);
  await page.goto(`${PAGE.href}#all-tasks`);
  await expect(page.locator('html')).toHaveAttribute('data-wf-ready', /^all-tasks\//);
  const desktop = page.frameLocator('iframe[title="Desktop preview"]');
  await desktop.locator('.app__sidebar a[href="#/lists"]').click();
  await expect(page).toHaveURL(/#lists$/);
  await expect(page.locator('#wf-title')).toHaveText('Lists');
  await expect(page.locator('html')).toHaveAttribute('data-wf-ready', /^lists\//);
  await page.goto(`${PAGE.href}#task-editor`);
  await expect(page.locator('html')).toHaveAttribute('data-wf-ready', /^task-editor\//);
  await desktop.getByRole('tab', { name: 'History' }).click();
  await expect(page).toHaveURL(/#task-editor-history$/);
  await expect(page.locator('html')).toHaveAttribute('data-wf-ready', /^task-editor-history\//);
  await desktop.getByRole('button', { name: 'Close the task editor' }).click();
  await expect(page).toHaveURL(/#all-tasks$/);
  expect(problems).toEqual([]);
});

test('the task editor header names the task beside Close in one line over its status, on every tab', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  const problems = await open(page);
  const heights = {};
  const shown = [['task-editor-header', 'short'], ['task-editor-header', 'long'], ['task-editor', 'today'], ['task-editor-notes', 'thread'],
    ['task-editor-configuration', 'repeating'], ['task-editor-history', 'daily']];
  for (const [screen, state] of shown) {
    await show(page, screen, state, 'light');
    for (const title of ['Phone preview', 'Desktop preview']) {
      const tag = `${screen}/${state} ${title}`;
      const frame = page.frameLocator(`iframe[title="${title}"]`);
      const header = frame.locator('.editor-panel__header');
      const close = header.getByRole('button', { name: 'Close the task editor' });
      const tabs = frame.locator('.task-editor__tabs');
      const text = header.locator('.task-editor__heading-text');
      const status = header.locator('.task-editor__heading-status');
      await expect(header.locator('.editor-panel__title'), `${tag} no Task title`).toHaveCount(0);
      await expect(frame.locator('.task-editor__heading'), `${tag} one heading, in the header`).toHaveCount(1);
      await expect(frame.locator('.editor-panel'), tag).toHaveAccessibleName(await text.textContent());
      await expectStackedBelow(text, status, { label: `${tag} status under the description` });
      await expectStackedBelow(status, tabs, { label: `${tag} tabs under the status words` });
      await expectStackedBelow(header, tabs, { label: `${tag} tabs under the header` });
      await expectLeftAligned(header.locator('.task-editor__heading-line > .icon'), frame.locator('.tabs__tab').first(), { tolerance: 17, label: `${tag} icon over the first tab` });
      const [lines, button, height] = await Promise.all([
        text.evaluate((node) => {
          const range = node.ownerDocument.createRange();
          range.selectNodeContents(node);
          const rects = [...range.getClientRects()];
          return { count: new Set(rects.map((rect) => Math.round(rect.y))).size, y: rects[0].y, height: rects[0].height };
        }),
        close.evaluate((node) => node.getBoundingClientRect().toJSON()),
        header.evaluate((node) => node.getBoundingClientRect().height),
      ]);
      expect(lines.count, `${tag} one line`).toBe(1);
      expect(Math.abs(lines.y + lines.height / 2 - (button.y + button.height / 2)), `${tag} line centered on Close`).toBeLessThanOrEqual(2);
      heights[tag] = height;
    }
  }
  const overflows = async () => Promise.all(['Phone preview', 'Desktop preview'].map((title) => page.frameLocator(`iframe[title="${title}"]`)
    .locator('.editor-panel__header .task-editor__heading-text').evaluate((node) => node.scrollWidth > node.clientWidth)));
  expect(await overflows(), 'a short description fits').toEqual([false, false]);
  await show(page, 'task-editor-header', 'long', 'light');
  expect(await overflows(), 'a long description ends in an ellipsis').toEqual([true, true]);
  for (const title of ['Phone preview', 'Desktop preview']) {
    await expect(page.frameLocator(`iframe[title="${title}"]`).locator('.task-editor__heading'), title).toHaveAttribute('title', /right after eating$/);
    expect(heights[`task-editor-header/long ${title}`], `${title} a long description keeps the header height`).toBe(heights[`task-editor-header/short ${title}`]);
    expect(heights[`task-editor-header/short ${title}`], `${title} header height`).toBeLessThanOrEqual(80);
  }
  expect(problems).toEqual([]);
});

test('the inbox fills the main column as a view of its own, which the bell opens', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  const problems = await open(page);
  for (const state of ['unread', 'selected', 'empty', 'offline']) {
    await show(page, 'inbox', state, 'light');
    for (const title of ['Phone preview', 'Desktop preview']) {
      const tag = `${state} ${title}`;
      const frame = page.frameLocator(`iframe[title="${title}"]`);
      await expect(frame.locator('.app__title'), tag).toHaveText('Inbox');
      await expect(frame.locator('.app__notifications-button'), tag).toHaveAttribute('aria-current', 'page');
      await expect(frame.locator('.popover.inbox-panel'), `${tag} no popover`).toHaveCount(0);
      const inbox = frame.locator('.app__main .inbox');
      const [box, main] = await Promise.all([inbox.evaluate((node) => node.getBoundingClientRect().width),
        frame.locator('.app__view').evaluate((node) => node.clientWidth - parseFloat(getComputedStyle(node).paddingLeft) - parseFloat(getComputedStyle(node).paddingRight))]);
      expect(Math.abs(box - main), `${tag} fills the view`).toBeLessThanOrEqual(1);
      if (title === 'Desktop preview') {
        expect(box, `${tag} wider than the old panel`).toBeGreaterThan(420);
      }
      await expect(inbox.locator('.inbox-view__toolbar [data-selection-count]'), tag).toBeVisible({ visible: state !== 'empty' });
      await expect(inbox.locator('[data-inbox-discard-all], [data-selection-clear], .inbox__item button'), `${tag} bulk actions only`).toHaveCount(0);
    }
  }
  const desktop = page.frameLocator('iframe[title="Desktop preview"]');
  await show(page, 'inbox', 'unread', 'light');
  await expect(desktop.locator('.inbox__item')).toHaveCount(5);
  await expect(desktop.locator('.inbox__item--unread')).toHaveCount(3);
  await expect(desktop.locator('.inbox__item').first()).toContainText('invites you to this list as task editor.');
  await expect(desktop.locator('.inbox__item .badge--danger')).toHaveText('Error');
  await show(page, 'inbox', 'selected', 'light');
  await expect(desktop.locator('[data-selection-bar]')).toBeVisible();
  await expect(desktop.locator('[data-selection-count]')).toHaveText('2 selected');
  await expect(desktop.locator('[data-selection-bar] button')).toHaveText(['Mark read', 'Discard']);
  await expectTopAligned(desktop.locator('.inbox-view__toolbar > label'), desktop.locator('[data-selection-bar]'), { label: 'one toolbar line when wide' });
  await show(page, 'inbox', 'empty', 'light');
  await expect(desktop.locator('.inbox__empty')).toBeVisible();
  await expect(desktop.locator('.inbox-view__toolbar').locator('xpath=ancestor::fieldset')).toBeHidden();
  await show(page, 'inbox', 'unread', 'light');
  const cards = await desktop.locator('.inbox__item').evaluateAll((items) => items.slice(0, 2).map((item) => item.getBoundingClientRect().toJSON()));
  expect(cards[1].y - cards[0].bottom, 'a card per notification when wide').toBeGreaterThan(4);
  await expectStackedBelow(desktop.locator('.inbox-view__toolbar'), desktop.locator('.inbox__item').first(), { label: 'toolbar above the cards' });
  expect(await desktop.locator('.inbox-view__toolbar').evaluate((node) => getComputedStyle(node).position)).toBe('sticky');
  await show(page, 'inbox', 'offline', 'light');
  await expect(desktop.locator('.inbox-view__note')).toHaveText('Offline. Showing the last inbox.');
  await show(page, 'broadcast-banners', 'error', 'light');
  await desktop.locator('.app__notifications-button').click();
  await expect(page).toHaveURL(/#inbox$/);
  await desktop.getByRole('link', { name: 'Open: Invitation to “Groceries”' }).click();
  await expect(page).toHaveURL(/#invitation$/);
  await expect(desktop.locator('.invitation__title')).toBeVisible();
  expect(problems).toEqual([]);
});

test('the broadcast bar spans the screen under the top bar, with the most severe broadcast and View all for several', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  const problems = await open(page);
  const expected = { error: ['banner--danger', 'alert'], warning: ['banner--warning', 'status'], info: [null, 'status'], several: ['banner--danger', 'alert'] };
  for (const [state, [variant, role]] of Object.entries(expected)) {
    await show(page, 'broadcast-banners', state, 'light');
    for (const title of ['Phone preview', 'Desktop preview']) {
      const tag = `${state} ${title}`;
      const frame = page.frameLocator(`iframe[title="${title}"]`);
      await expect(frame.locator('.app__banners'), `${tag} no banner in the main column`).toHaveCount(0);
      const banner = frame.locator('.app > .app__broadcast-bar > [data-notices-banner]');
      await expect(banner, tag).toHaveCount(1);
      await expect(banner, tag).toHaveAttribute('role', role);
      for (const other of ['banner--danger', 'banner--warning']) {
        await expect(banner, `${tag} ${other}`).toHaveClass(other === variant ? new RegExp(other) : new RegExp(`^(?!.*${other})`));
      }
      await expect(banner.locator('.banner__text strong'), tag).not.toBeEmpty();
      await expect(banner.getByRole('button', { name: 'Dismiss' }), tag).toBeVisible();
      await expect(banner.locator('[data-notices-all]'), tag).toHaveCount(state === 'several' ? 1 : 0);
      const box = (locator) => locator.evaluate((node) => node.getBoundingClientRect().toJSON());
      const barLocator = frame.locator('.app > .app__broadcast-bar');
      const [bar, edge, top, width] = await Promise.all([box(barLocator), box(banner), box(frame.locator('.app__top-bar')),
        banner.evaluate((node) => node.ownerDocument.documentElement.clientWidth)]);
      expect(bar.x, `${tag} bar starts at the screen edge`).toBe(0);
      expect(Math.abs(bar.right - width), `${tag} bar ends at the screen edge`).toBeLessThanOrEqual(1);
      expect(Math.abs(bar.y - top.bottom), `${tag} bar right under the top bar`).toBeLessThanOrEqual(1);
      expect(Math.abs(edge.x - (width - edge.right)), `${tag} banner inset alike at both ends`).toBeLessThanOrEqual(1);
      await expectStackedBelow(barLocator, frame.locator('.app__main'), { label: `${tag} above the main column` });
      if (title === 'Desktop preview') {
        await expectStackedBelow(barLocator, frame.locator('.app__sidebar'), { label: `${tag} above the sidebar` });
        // The banner's colored edge lines up with the current nav item's edge bar.
        await expectLeftAligned(frame.locator('.app__sidebar .nav-item[aria-current="page"]'), banner, { tolerance: 1, label: `${tag} edge over the current nav item's bar` });
        await expectLeftAligned(frame.locator('.app__nav-toggle .icon'), banner.locator(':scope > .icon'), { label: `${tag} icon under the nav glyph` });
      }
      else {
        // The phone has no sidebar: the banner lines up with the top bar's app icon and the task list.
        await expectLeftAligned(frame.locator('.app__top-bar > .app__brand-logo'), banner, { tolerance: 1, label: `${tag} edge under the app icon` });
        await expectLeftAligned(frame.locator('.task-list-frame'), banner, { tolerance: 1, label: `${tag} edge over the task list` });
      }
    }
  }
  const desktop = page.frameLocator('iframe[title="Desktop preview"]');
  await expect(desktop.locator('[data-notices-all]')).toHaveText('View all 3 alerts');
  await desktop.locator('[data-notices-all]').click();
  await expect(page).toHaveURL(/#inbox$/);
  expect(problems).toEqual([]);
});

test('Stats tiles, chart, table, and rows align at a phone and a desktop width', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  const problems = await open(page);
  for (const [screen, state] of [['stats', 'task'], ['stats', 'daily']]) {
    await show(page, screen, state, 'light');
    for (const title of ['Phone preview', 'Desktop preview']) {
      const tag = `${screen}/${state} ${title}`;
      const frame = page.frameLocator(`iframe[title="${title}"]`);
      const tiles = frame.locator('.stat-tile');
      await expect(tiles, `${tag} four tiles`).toHaveCount(4);
      // Two across on a phone, four across in the wide Stats view.
      if (title === 'Phone preview') {
        await expectTopAligned(tiles.nth(0), tiles.nth(1), { label: `${tag} first tile row` });
        await expectTopAligned(tiles.nth(2), tiles.nth(3), { label: `${tag} second tile row` });
        await expectLeftAligned(tiles.nth(0), tiles.nth(2), { label: `${tag} tile columns` });
      }
      else {
        await expectTopAligned(tiles.nth(0), tiles.nth(3), { label: `${tag} four tiles on one row` });
      }
      await expectLeftAligned(frame.locator('.stats-chart__plot'), frame.locator('.stats-chart__marks'), { label: `${tag} date marks under the plot` });
      await expectRightAligned(frame.locator('.stats-chart__plot'), frame.locator('.stats-chart__marks'), { label: `${tag} date marks under the plot` });
      await expectHorizontallyCentered(frame.locator('.stats-chart__plot'), frame.locator('.stats'), { label: `${tag} plot centered in the stats column` });
      await expectHorizontallyCentered(frame.locator('.stats-legend__item'), frame.locator('.stats'), { label: `${tag} key centered in the stats column` });
      await expectCenterAligned(frame.locator('.stats-chart__tick').nth(1), frame.locator('.stats-chart__line--target'), { label: `${tag} target tick on its line` });
      const bottoms = await frame.locator('.stats-bar__fill').evaluateAll((nodes) => nodes.map((node) => Math.round(node.getBoundingClientRect().bottom)));
      expect(new Set(bottoms).size, `${tag} columns share one baseline`).toBe(1);
    }
  }
  await show(page, 'stats', 'table', 'light');
  for (const title of ['Phone preview', 'Desktop preview']) {
    const frame = page.frameLocator(`iframe[title="${title}"]`);
    // The desktop preview is scaled down on the page, so the target size is read inside the preview.
    const heights = await frame.locator('.stats-table__period').evaluateAll((nodes) => nodes.map((node) => node.getBoundingClientRect().height));
    expect(heights.length, `${title} one link per period`).toBe(12);
    expect(Math.min(...heights), `${title} period links are 44 px targets`).toBeGreaterThanOrEqual(43.5);
    const row = frame.locator('.stats-table tbody tr').first();
    await expectCenterAligned(row.locator('.stats-outcome > .icon'), row.locator('.stats-outcome'), { label: `${title} outcome icon centered on its words` });
  }
  await show(page, 'stats', 'rows', 'light');
  for (const title of ['Phone preview', 'Desktop preview']) {
    const narrow = title === 'Phone preview';
    const frame = page.frameLocator(`iframe[title="${title}"]`);
    const [first, second] = [frame.locator('.stats-row').nth(0), frame.locator('.stats-row').nth(1)];
    const [name, rate, meta, streak, dots] = ['.stats-row__name', '.stats-row__rate', '.stats-row__meta', '.stats-row__streak', '.stats-dots'].map((selector) => first.locator(selector));
    await expectCloserThan(name, meta, second.locator('.stats-row__name'), { label: `${title} name, its meta line, then the next row` });
    await expectLeftAligned(name, meta, { label: `${title} name over its meta line` });
    if (narrow) {
      await expectTopAligned(name, rate, { label: `${title} name and rate` });
      await expectRightAligned(rate, streak, { label: `${title} rate over streak` });
      await expectLeftAligned(name, dots, { label: `${title} dots under the name` });
      await expectStackedBelow(meta, dots, { label: `${title} dots under the meta line` });
      // A narrow list sorts through the Stats actions menu in the top bar, before the account button.
      await expect(frame.locator('.stats-head'), `${title} no column headers`).toBeHidden();
      const more = frame.getByRole('button', { name: 'Stats actions' });
      await expect(more, `${title} Stats actions button`).toBeVisible();
      await expectCenterAligned(more, frame.locator('.account-menu__button'), { label: `${title} Stats actions beside the account button` });
    }
    else {
      await expectCenterAligned(dots, rate, { label: `${title} dots and rate` });
      await expectCenterAligned(dots, streak, { label: `${title} dots and streak` });
      await expectStackedBelow(first, second, { label: `${title} rows stack` });
      // A wide list names its columns; each header is a sort button over its column, and the active one shows an arrow.
      await expect(frame.getByRole('button', { name: 'Stats actions' }), `${title} no Stats actions button`).toHaveCount(0);
      await expect(frame.locator('.stats-head__button[data-direction] use'), `${title} arrow on the active header`).toHaveAttribute('href', /#app-arrow-down$/);
      const heads = frame.locator('.stats-head__button');
      await expect(heads).toHaveText(['Task', 'Last 12', 'Completion rate', 'Streak']);
      await expectLeftAligned(heads.nth(0), name, { label: `${title} Task over the names` });
      await expectLeftAligned(heads.nth(1), dots.locator('.stats-dot').first(), { label: `${title} Last 12 over the dots` });
      await expectRightAligned(heads.nth(2), rate, { label: `${title} Completion rate over the rates` });
      await expectRightAligned(heads.nth(3), streak, { label: `${title} Streak over the streaks` });
      await expectTopAligned(heads.nth(0), heads.nth(3), { label: `${title} one header line` });
    }
    const height = await first.locator('.stats-row__open').evaluate((node) => node.getBoundingClientRect().height);
    expect(height, `${title} a row is a 44 px target`).toBeGreaterThanOrEqual(44);
  }
  await show(page, 'stats', 'menu', 'light');
  {
    // The open Stats actions menu on a phone: two radio groups, the current order checked.
    const frame = page.frameLocator('iframe[title="Phone preview"]');
    const menu = frame.getByRole('menu', { name: 'Stats actions' });
    await expect(menu, 'Stats actions menu open').toBeVisible();
    await expect(menu.getByRole('group', { name: 'Sort by' }).getByRole('menuitemradio')).toHaveText(['Task', 'Last 12', 'Completion rate', 'Streak']);
    await expect(menu.getByRole('group', { name: 'Order' }).getByRole('menuitemradio')).toHaveText(['Weakest first', 'Strongest first']);
    await expect(menu.locator('[aria-checked="true"]')).toHaveText(['Completion rate', 'Weakest first']);
    const box = await menu.boundingBox();
    const frameBox = await page.locator('iframe[title="Phone preview"]').boundingBox();
    expect(box.x + box.width, 'Stats actions menu inside the phone').toBeLessThanOrEqual(frameBox.x + frameBox.width + 1);
  }
  await show(page, 'stats', 'task', 'light');
  for (const title of ['Phone preview', 'Desktop preview']) {
    const frame = page.frameLocator(`iframe[title="${title}"]`);
    const view = frame.locator('.stats-view--task');
    await expectLeftAligned(view.locator('.stats-view__title'), view.locator('.stat-tile').first(), { label: `${title} heading over the tiles` });
    // The close button is the one way out, named for the overview it returns to.
    await expect(view.getByRole('link'), `${title} no back link or Open task`).toHaveCount(0);
    await expect(frame.getByRole('button', { name: 'Back to Stats' }), title).toHaveCount(1);
  }
  expect(problems).toEqual([]);
});

// One test per width: a test that walks both previews exceeds its timeout under parallel load.
for (const [width, title] of [['phone', 'Phone preview'], ['desktop', 'Desktop preview']]) {
  test(`People with access rows are one compact row, aligned and in proximity, at a ${width} width (SHR-9)`, async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    const problems = await open(page);
    for (const theme of ['light', 'dark']) {
      for (const state of ['shared', 'editing', 'confirming', 'long-email']) {
        await show(page, 'list-editor', state, theme);
        const tag = `list-editor/${state}/${theme} ${title}`;
        const frame = page.frameLocator(`iframe[title="${title}"]`);
        const people = frame.locator('.sharing__people').first();
        const rows = people.locator('.sharing__person');
        await expect(rows.first().locator('.sharing__email'), `${tag} owner first`).toContainText('(you)');
        await expect(rows.first().locator('button'), `${tag} owner has no actions`).toHaveCount(0);
        for (const [index, role] of ['Owner', 'Task editor', 'Viewer'].entries()) {
          const text = await rows.nth(index).locator('.sharing__role, .sharing__role-select').first().evaluate((node) => (node.tagName === 'SELECT' ? node.selectedOptions[0].textContent : node.textContent));
          if (!(state === 'editing' && index === 1)) {
            expect(text, `${tag} row ${index + 1} role`).toBe(role);
          }
        }
        for (let index = 1; index < 3; index += 1) {
          const row = rows.nth(index);
          const iconCount = await row.locator('.sharing__group .icon-button').count();
          const [email, group] = [row.locator('.sharing__email'), row.locator('.sharing__group')];
          const [emailBox, groupBox] = await Promise.all([email.boundingBox(), group.boundingBox()]);
          if (groupBox.y >= emailBox.y + emailBox.height - 1) {
            await expectStackedBelow(email, group, { label: `${tag} row ${index + 1}: wrapped group under the email` });
            await expectRightAligned(people, group, { label: `${tag} row ${index + 1}: group right-aligned` });
            // Rows read as separate items: an email sits closer to its role and actions than to the next row.
            if (index === 1) {
              await expectCloserThan(email, group, rows.nth(2).locator('.sharing__email'), { label: `${tag} row, then the next row` });
            }
          }
          else {
            await expectTopAligned(email, group, { label: `${tag} row ${index + 1}: email and group` });
            expect(emailBox.height, `${tag} row ${index + 1}: one line is one 44 px row`).toBeLessThan(60);
          }
          expect(iconCount, `${tag} row ${index + 1}: two icon buttons, or the question`).toBe(state === 'confirming' && index === 2 ? 0 : 2);
          for (const button of await row.locator('.sharing__group .icon-button').all()) {
            const target = await button.evaluate((node) => node.getBoundingClientRect().height);
            expect(target, `${tag} row ${index + 1}: icon buttons are 44 px targets`).toBeGreaterThanOrEqual(43.5);
          }
        }
        // The glyph of the last icon button, not its hit box, reaches the list's right edge.
        const glyph = rows.nth(1).locator('.sharing__group .icon-button').last().locator('svg');
        await expectRightAligned(people, glyph, { label: `${tag} last glyph at the right edge`, tolerance: 2 });
        const small = await rows.nth(1).locator('.sharing__group .icon-button').evaluateAll((nodes) => nodes.map((node) => node.getAttribute('aria-label')));
        if (state === 'editing') {
          expect(small, `${tag} labels`).toEqual([expect.stringMatching(/^Save the role of /), expect.stringMatching(/^Cancel the change of /)]);
          await expect(rows.nth(1).locator('.sharing__role-select'), `${tag} role select`).toBeVisible();
        }
        else {
          expect(small, `${tag} labels`).toEqual([expect.stringMatching(/^Edit role of /), expect.stringMatching(/^Stop sharing with /)]);
        }
        if (state === 'confirming') {
          const question = rows.nth(2).locator('.inline-confirm');
          await expect(question, `${tag} question`).toContainText('Stop sharing this list?');
          await expect(question.locator('button'), `${tag} question buttons`).toHaveText(['Keep', 'Stop sharing']);
          await expect(rows.nth(2).locator('.sharing__group .icon-button'), `${tag} the question replaces the icons`).toHaveCount(0);
          await expectStackedBelow(rows.nth(2).locator('.sharing__email'), question, { label: `${tag} question under its row` });
          await expectRightAligned(people, question, { label: `${tag} question spans the row` });
        }
        const overflow = await frame.locator('html').evaluate((node) => node.scrollWidth - node.clientWidth);
        expect(overflow, `${tag} no sideways scrolling`).toBeLessThanOrEqual(0);
      }
    }
    // The pending invitation uses the same row shape, with one action.
    await show(page, 'list-editor', 'shared', 'light');
    {
      const frame = page.frameLocator(`iframe[title="${title}"]`);
      const pending = frame.locator('.sharing__people').nth(1).locator('.sharing__person');
      await expect(pending, `${title} one pending invitation`).toHaveCount(1);
      await expect(pending.locator('.sharing__group .icon-button'), `${title} one action`).toHaveAttribute('aria-label', 'Cancel the invitation of carol@example.com');
      await expect(pending.locator('.sharing__role'), `${title} pending role`).toHaveText('Invited as Viewer · Today');
    }
    // A long address wraps inside its row and never truncates; its label tooltip keeps words whole and ends in an ellipsis.
    await show(page, 'list-editor', 'long-email', 'light');
    {
      const frame = page.frameLocator(`iframe[title="${title}"]`);
      const long = frame.locator('.sharing__person', { hasText: 'montgomery' });
      const [email, group] = [long.locator('.sharing__email'), long.locator('.sharing__group')];
      await expectStackedBelow(email, group, { label: `${title} long address, then its group` });
      const wrap = await email.evaluate((node) => ({ overflow: node.scrollWidth - node.clientWidth, wrap: getComputedStyle(node).overflowWrap }));
      expect(wrap.overflow, `${title} the address is not clipped`).toBeLessThanOrEqual(0);
      expect(wrap.wrap, `${title} the address may wrap anywhere`).toBe('anywhere');
      const tip = frame.locator('.tooltip--label');
      await expect(tip, `${title} the tooltip is drawn`).toHaveCount(1);
      const style = await tip.evaluate((node) => ({ ...(({ textOverflow, whiteSpace, overflowWrap }) => ({ textOverflow, whiteSpace, overflowWrap }))(getComputedStyle(node)), clipped: node.scrollWidth > node.clientWidth }));
      expect(style, `${title} tooltip never breaks inside a word`).toMatchObject({ textOverflow: 'ellipsis', whiteSpace: 'nowrap', overflowWrap: 'normal', clipped: true });
    }
    expect(problems).toEqual([]);
  });
}

const CALENDAR_DAYS = ['Overdue', 'Earlier', 'Today', 'Tomorrow', 'Fri 20 Nov', 'Sun 22 Nov', 'Mon 4 Jan 2027', 'No due date'];
const CALENDAR_STATES = {
  'calendar-day': CALENDAR_DAYS,
  'calendar-collapsed': CALENDAR_DAYS,
  'calendar-past': ['Fri 13 Nov', 'Yesterday', 'Today', 'Tomorrow', 'Fri 20 Nov', 'Sun 22 Nov', 'Mon 4 Jan 2027', 'No due date'],
  'calendar-empty': ['No due date'],
};

/** The group header of a day, by its name. */
const dayHeader = (frame, name) => frame.locator('.group-header', { has: frame.locator('.group-header__name', { hasText: new RegExp(`^${name}$`) }) });

// One test per theme and state: together they take about 25 s, close to the time limit of a single test.
for (const theme of ['light', 'dark']) {
  for (const [state, names] of Object.entries(CALENDAR_STATES)) {
    test(`the Calendar day grouping draws one card per day in date order, aligned and in proximity, at a phone and a desktop width (VO-17, ${state}, ${theme})`, async ({ page }) => {
      await page.setViewportSize({ width: 1440, height: 900 });
      const problems = await open(page);
      await show(page, 'all-tasks', state, theme);
      for (const title of ['Phone preview', 'Desktop preview']) {
        const tag = `all-tasks/${state}/${theme} ${title}`;
        const frame = page.frameLocator(`iframe[title="${title}"]`);
        const headers = frame.locator('.task-list .group-header');
        await expect(headers.locator('.group-header__name'), `${tag} group order`).toHaveText(names);
        const rows = await frame.locator('.task-list .task-row').count();
        const collapsed = await frame.locator('.group-header__toggle[aria-expanded="false"]').count();
        expect(collapsed, `${tag} collapsed groups`).toBe(state === 'calendar-collapsed' ? 1 : 0);
        expect(rows, `${tag} rows`).toBe({ 'calendar-day': 11, 'calendar-collapsed': 10, 'calendar-past': 12, 'calendar-empty': 3 }[state]);
        // Today carries the quiet marker, and no other header does.
        await expect(frame.locator('.group-header[data-today] .group-header__name'), `${tag} Today marker`).toHaveText(names.includes('Today') ? ['Today'] : []);
        for (const header of await headers.all()) {
          const name = (await header.locator('.group-header__name').textContent()).trim();
          const label = `${tag} ${name}`;
          await expectTopAligned(header.locator('.group-header__name'), header.locator('.group-header__count'), { label: `${label}: name and count` });
          // The preview may be scaled, so measure in the frame's own pixels: the text sits 12 px clear of the card edges, inside the 1 px border.
          const edges = await header.evaluate((node) => {
            const box = (selector) => node.querySelector(selector).getBoundingClientRect();
            const [heading, chevron, count] = ['.group-header__heading', '.group-header__icon', '.group-header__count'].map(box);
            return { left: chevron.left - heading.left, right: heading.right - count.right, height: heading.height };
          });
          expect(edges.left, `${label}: chevron 12 px from the left edge`).toBeGreaterThanOrEqual(12);
          expect(edges.left, `${label}: chevron 12 px from the left edge`).toBeLessThanOrEqual(14);
          expect(edges.right, `${label}: count 12 px from the right edge`).toBeGreaterThanOrEqual(12);
          expect(edges.right, `${label}: count 12 px from the right edge`).toBeLessThanOrEqual(14);
          expect(Math.abs(edges.height - 32), `${label}: 32 px header`).toBeLessThanOrEqual(1);
        }
      }
      expect(problems).toEqual([]);
    });
  }
}

test('the Calendar day groups show due times, put tasks without a time last, and keep a gap between cards (VO-17)', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  const problems = await open(page);
  await show(page, 'all-tasks', 'calendar-day', 'light');
  for (const title of ['Phone preview', 'Desktop preview']) {
    const frame = page.frameLocator(`iframe[title="${title}"]`);
    const times = (name) => dayHeader(frame, name).evaluate((node) => {
      const out = [];
      for (let next = node.nextElementSibling; next?.classList.contains('task-row'); next = next.nextElementSibling) {
        out.push(next.querySelector('.task-row__due')?.textContent.trim() ?? '');
      }
      return out;
    });
    expect(await times('Today'), `${title} Today: due times ascending, then none`).toEqual(['09:00', '18:00', '']);
    expect(await times('Tomorrow'), `${title} Tomorrow`).toEqual(['16:00']);
    expect(await times('Overdue'), `${title} Overdue keeps the day`).toEqual(['Yesterday 16:00']);
    expect(await times('Mon 4 Jan 2027'), `${title} next year`).toEqual(['12:00']);
    // A card of one row reads as one item: its row sits closer to its header than the next header does.
    const tomorrow = dayHeader(frame, 'Tomorrow').locator('.group-header__heading');
    const next = dayHeader(frame, 'Fri 20 Nov').locator('.group-header__heading');
    const row = frame.locator('.task-row', { hasText: 'Prepare slides' });
    await expectStackedBelow(tomorrow, row, { label: `${title} row under its header` });
    await expectCloserThan(tomorrow, row, next, { label: `${title} header, its row, then the next header` });
    await expectLeftAligned(tomorrow, next, { label: `${title} cards share the left edge` });
  }
  expect(problems).toEqual([]);
});

test('the view options offer Calendar day after Due date, keep Sort by on, and name the grouping on the info line (VO-9, VO-17)', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  const problems = await open(page);
  for (const [state, expected] of [['calendar-day', ['None', 'List', 'Due date', 'Calendar day', 'Status']], ['list', ['None', 'Due date', 'Calendar day', 'Status']]]) {
    await show(page, 'view-options', state, 'light');
    for (const title of ['Phone preview', 'Desktop preview']) {
      const tag = `${state} ${title}`;
      const frame = page.frameLocator(`iframe[title="${title}"]`);
      const group = frame.getByLabel('Group by');
      await expect(group.locator('option'), `${tag} choices`).toHaveText(expected);
      if (state === 'calendar-day') {
        await expect(group, `${tag} value`).toHaveValue('Calendar day');
        await expect(frame.getByLabel('Sort by'), `${tag} Sort by stays on`).toBeEnabled();
        await expect(frame.getByLabel('Sort by'), `${tag} Sort by value`).toHaveValue('Due time');
        expect(await frame.locator('.info-line__text').textContent(), `${tag} info line`).toBe('11 tasks · Grouped by Calendar day · Sorted by Due time, earliest');
        await expect(frame.locator('.task-list .group-header__name').nth(2), `${tag} Today group behind the panel`).toHaveText('Today');
      }
    }
  }
  expect(problems).toEqual([]);
});

const SKELETON_VIEWS = ['tasks', 'list', 'lists', 'settings', 'stats', 'bin'];
const SKELETON_PANELS = ['task-editor', 'list-editor', 'switching'];

test('loading skeletons show the frame and pulsing placeholder rows, with a hidden status and no empty state (T0433)', async ({ page }) => {
  test.setTimeout(120_000);
  await page.setViewportSize({ width: 1440, height: 900 });
  const problems = await open(page);
  for (const state of [...SKELETON_VIEWS, ...SKELETON_PANELS]) {
    await show(page, 'loading-skeletons', state, 'light');
    for (const title of ['Phone preview', 'Desktop preview']) {
      const tag = `${state} ${title}`;
      const frame = page.frameLocator(`iframe[title="${title}"]`);
      const busy = frame.locator('[aria-busy="true"]');
      await expect(busy, `${tag} one busy region`).toHaveCount(1);
      // The status sits beside the busy region, so its announcement is not held back until loading ends.
      const status = frame.locator('[role="status"]').filter({ hasText: 'Loading…' });
      await expect(status, `${tag} one hidden status`).toHaveCount(1);
      await expect(status, `${tag} status is visually hidden`).toHaveClass(/\bvisually-hidden\b/);
      expect(await status.evaluate((node) => Boolean(node.closest('[aria-busy]'))), `${tag} status outside the busy region`).toBe(false);
      const skeleton = busy.locator('.skeleton');
      await expect(skeleton.first(), `${tag} placeholders hide from assistive technology`).toHaveAttribute('aria-hidden', 'true');
      expect(await busy.locator('.skeleton__line').count(), `${tag} placeholder lines`).toBeGreaterThanOrEqual(3);
      // A placeholder whose part a width hides, such as the wide Stats column headers on a phone, does not count.
      const collapsed = await frame.locator('.skeleton__line, .skeleton__dot, .skeleton__block').evaluateAll((nodes) => nodes.filter((node) => {
        if (!node.checkVisibility()) {
          return false;
        }
        const box = node.getBoundingClientRect();
        return box.width <= 0 || box.height <= 0;
      }).length);
      expect(collapsed, `${tag} every placeholder has visible size`).toBe(0);
      await expect(skeleton.locator('a, button, input, select, textarea, [tabindex]'), `${tag} nothing to focus in the placeholders`).toHaveCount(0);
      await expect(frame.locator('.empty-state, .spinner, .view-wait, .editor-wait'), `${tag} no empty state or spinner`).toHaveCount(0);
      const motion = await busy.locator('.skeleton__line').first().evaluate((node) => getComputedStyle(node).animationName);
      expect(motion, `${tag} placeholders pulse`).toBe('skeleton-pulse');
      if (SKELETON_PANELS.includes(state)) {
        const panel = frame.locator('.editor-panel');
        await expect(panel.locator('.editor-panel__body'), `${tag} the busy region is the panel body`).toHaveAttribute('aria-busy', 'true');
        await expect(panel.locator('[role="status"]'), `${tag} the status belongs to the panel`).toHaveCount(1);
        const close = panel.locator('.editor-panel__header .icon-button');
        await expect(close, `${tag} Close works while loading`).toBeEnabled();
        await expectCenterAligned(panel.locator('.editor-panel__header > :first-child'), close, { label: `${tag} heading or its placeholder beside Close` });
      }
    }
  }
  expect(problems).toEqual([]);
});

test('loading skeleton rows align and keep their lines together, where the real rows start, at a phone and a desktop width (T0433)', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  const problems = await open(page);
  // Read inside each preview, since the previews themselves move when the caption above them wraps.
  const top = (node) => node.getBoundingClientRect().top;
  const tops = {};
  await show(page, 'all-tasks', 'rows', 'light');
  for (const title of ['Phone preview', 'Desktop preview']) {
    tops[title] = await page.frameLocator(`iframe[title="${title}"]`).locator('.task-row').first().evaluate(top);
  }
  await show(page, 'loading-skeletons', 'tasks', 'light');
  for (const title of ['Phone preview', 'Desktop preview']) {
    const frame = page.frameLocator(`iframe[title="${title}"]`);
    const rows = frame.locator('.skeleton__row');
    const [first, second] = [rows.nth(0), rows.nth(1)];
    expect(Math.abs((await first.evaluate(top)) - tops[title]), `${title} the first placeholder row starts where the first task row does`).toBeLessThanOrEqual(1);
    await expectTopAligned(first.locator('.skeleton__dot'), first.locator('.skeleton__line').first(), { label: `${title} status placeholder and first line` });
    await expectLeftAligned(first.locator('.skeleton__line').nth(0), first.locator('.skeleton__line').nth(1), { label: `${title} lines of a row` });
    await expectLeftAligned(first.locator('.skeleton__dot'), second.locator('.skeleton__dot'), { label: `${title} status placeholders in a column` });
    await expectCloserThan(first.locator('.skeleton__line').nth(0), first.locator('.skeleton__line').nth(1), second.locator('.skeleton__line').nth(0), { label: `${title} a row's lines, then the next row` });
    await expectStackedBelow(first, second, { label: `${title} rows stack` });
  }
  await show(page, 'loading-skeletons', 'task-editor', 'light');
  for (const title of ['Phone preview', 'Desktop preview']) {
    const panel = page.frameLocator(`iframe[title="${title}"]`).locator('.editor-panel');
    const sections = panel.locator('.editor-panel__section');
    const [label, control] = [sections.first().locator('.skeleton__line').first(), sections.first().locator('.skeleton__block').first()];
    await expectLeftAligned(label, control, { label: `${title} label over its field` });
    await expectCloserThan(label, control, sections.nth(1).locator('.skeleton__line').first(), { label: `${title} a field's label, then the next section` });
  }
  expect(problems).toEqual([]);
});

test('loading skeletons hold still under reduced motion (T0433)', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.setViewportSize({ width: 1440, height: 900 });
  const problems = await open(page);
  for (const state of ['tasks', 'task-editor']) {
    await show(page, 'loading-skeletons', state, 'light');
    for (const title of ['Phone preview', 'Desktop preview']) {
      const names = await page.frameLocator(`iframe[title="${title}"]`).locator('.skeleton__line, .skeleton__dot, .skeleton__block')
        .evaluateAll((nodes) => [...new Set(nodes.map((node) => getComputedStyle(node).animationName))]);
      expect(names, `${state} ${title} still placeholders`).toEqual(['none']);
    }
  }
  expect(problems).toEqual([]);
});

test('inset controls keep hover, active, pressed, and focus states clear of container borders on key screens', async ({ page }) => {
  await page.setViewportSize({ width: 1700, height: 1100 });
  const problems = await open(page);
  const cases = [
    ['all-tasks', 'mic-idle'],
    ['all-tasks', 'mic-listening'],
    ['task-editor', 'today'],
    ['quick-entry', 'time'],
    ['lists-many', 'name'],
  ];
  const failures = [];
  for (const [screen, state] of cases) {
    await show(page, screen, state, 'light');
    for (const title of ['Phone preview', 'Desktop preview']) {
      const frame = page.frameLocator(`iframe[title="${title}"]`);
      try {
        await expectNoBorderOverlap(frame, { label: `${screen}/${state} ${title}` });
      }
      catch (error) {
        failures.push(error.message);
      }
    }
  }
  expect(failures).toEqual([]);
  expect(problems).toEqual([]);
});
