// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createToast } from '../../src/vendor/design/js/toast.js';
import { createEntryForm } from '../../src/js/views/entry-form.js';
import { createQuickLog, formatPeriodHeading, formatPeriodHeadingParts, parseEntry } from '../../src/js/views/quick-log.js';
import { createTaskList } from '../../src/js/views/task-list.js';
import { shapeTask } from './task-shape.js';

const EMPTY = { checked: false, amount: '', hours: '', minutes: '', label: '' };

describe('parseEntry', () => {
  it('uses the active server limit', () => {
    expect(parseEntry({ ...EMPTY, minutes: '5', label: 'x'.repeat(101) }, 100).errors.label)
      .toBe('Use at most 100 characters.');
  });
  it('reads time as whole minutes in seconds, and trims the label', () => {
    expect(parseEntry({ ...EMPTY, hours: '1', minutes: '30', label: ' run ' })).toEqual({ entry: { 'time-spent-seconds': 5400, label: 'run' }, seconds: 5400 });
    expect(parseEntry({ ...EMPTY, minutes: '45' }).entry).toEqual({ 'time-spent-seconds': 2700 });
  });

  it('reads an amount with at most 3 decimals and a check', () => {
    expect(parseEntry({ ...EMPTY, amount: '79.8' }).entry).toEqual({ amount: 79.8 });
    expect(parseEntry({ ...EMPTY, amount: '1.2345' }).errors.amount).toBeTruthy();
    expect(parseEntry({ ...EMPTY, amount: '-2' }).errors.amount).toBeTruthy();
    expect(parseEntry({ ...EMPTY, checked: true, amount: '3' }).entry).toEqual({ checked: true, amount: 3 });
  });

  it('counts minutes above 59 as hours only while hours is blank', () => {
    expect(parseEntry({ ...EMPTY, minutes: '60' }).entry).toEqual({ 'time-spent-seconds': 3600 });
    expect(parseEntry({ ...EMPTY, hours: ' ', minutes: '135' }).entry).toEqual({ 'time-spent-seconds': 8100 });
    expect(parseEntry({ ...EMPTY, hours: '0', minutes: '75' }).errors.time).toBeTruthy();
    expect(parseEntry({ ...EMPTY, hours: '1', minutes: '60' }).errors.time).toBeTruthy();
  });

  it('refuses a time below a minute, fractions, and a label above 500 characters', () => {
    expect(parseEntry({ ...EMPTY, minutes: '0' }).errors.time).toBeTruthy();
    expect(parseEntry({ ...EMPTY, minutes: '1.5' }).errors.time).toBeTruthy();
    expect(parseEntry({ ...EMPTY, minutes: '5', label: 'x'.repeat(500) }).entry.label).toHaveLength(500);
    expect(parseEntry({ ...EMPTY, minutes: '5', label: 'x'.repeat(501) }).errors.label).toBeTruthy();
  });

  it('refuses an entry that holds no check, time, or amount', () => {
    expect(parseEntry(EMPTY).errors.nothing).toBeTruthy();
    expect(parseEntry({ ...EMPTY, label: 'only a label' }).errors.nothing).toBeTruthy();
  });
});

describe('createQuickLog', () => {
  const sport = { id: 't1', description: 'Sport', measure: 'time', unit: null };
  let submit;
  let close;

  /**
   * Create a quick log for a goal and add it to the page.
   * @param {object} [goal] the goal fields
   * @returns {object} the quick log
   */
  function open(goal = {}, foods = []) {
    const quick = createQuickLog({ document, description: 'Sport', goal: { ...sport, ...goal }, foods, submit, close });
    document.body.append(quick.element);
    return quick;
  }

  const field = (quick, name) => quick.element.querySelector(`[name="${name}"]`);
  const click = (quick, action) => quick.element.querySelector(`[data-action="${action}"]`).click();

  /** Type a value into a field and commit it, as leaving the field does. */
  const commit = (quick, name, value) => {
    field(quick, name).value = value;
    field(quick, name).dispatchEvent(new Event('input', { bubbles: true }));
    field(quick, name).dispatchEvent(new Event('change', { bubbles: true }));
  };

  it('moves each 60 committed minutes into a blank hours field', () => {
    const quick = open();
    commit(quick, 'minutes', '135');
    expect([field(quick, 'hours').value, field(quick, 'minutes').value]).toEqual(['2', '15']);
    expect(field(quick, 'minutes').hasAttribute('max')).toBe(false);
  });

  it('keeps committed minutes above 59 beside filled hours', () => {
    const quick = open();
    commit(quick, 'hours', '1');
    commit(quick, 'minutes', '90');
    expect([field(quick, 'hours').value, field(quick, 'minutes').value]).toEqual(['1', '90']);
  });

  beforeEach(() => {
    document.body.innerHTML = '';
    submit = vi.fn(async () => undefined);
    close = vi.fn();
  });

  const foods = [{ id: 'potato', food: { name: 'Aardappelen', units: [{ name: '100g gekookt', kcal: 93 }] }, errors: null }];

  it.each(['time', 'amount', 'reading'])('shows close, comment, no Check & Log, and disabled Log while empty for %s goals', (measure) => {
    const quick = open({ measure });
    expect(quick.element.querySelector('[aria-label="Close quick entry"]')).not.toBeNull();
    expect(field(quick, 'label').closest('[hidden]')).toBeNull();
    expect(quick.element.textContent).not.toMatch(/Cancel|\+ More|Check & Log|Count it|When/);
    expect(quick.element.querySelector('[data-action="log"]').disabled).toBe(true);
  });

  it('uses the shared duration control with labeled units', () => {
    const quick = open();
    const duration = quick.element.querySelector('.duration-field__parts');
    expect(duration?.getAttribute('role')).toBe('group');
    expect([...duration.querySelectorAll('.duration-field__unit')].map((node) => node.textContent)).toEqual(['h', 'min']);
  });

  it('enables Log once a value is filled and keeps close available during confirmation', async () => {
    const quick = open();
    const log = quick.element.querySelector('[data-action="log"]');
    expect(log.disabled).toBe(true);
    field(quick, 'hours').value = '14';
    field(quick, 'hours').dispatchEvent(new Event('input', { bubbles: true }));
    expect(log.disabled).toBe(false);
    click(quick, 'log');
    expect(quick.element.querySelector('[aria-label="Close quick entry"]').closest('[hidden]')).toBeNull();
    click(quick, 'anyway');
    await vi.waitFor(() => expect(submit).toHaveBeenCalledWith({ 'time-spent-seconds': 50400 }));
  });

  it('prefills and selects the latest value for Latest value goals, labeled Value, enabling Log', () => {
    const quick = createQuickLog({
      document,
      description: 'Weight',
      goal: { measure: 'reading', unit: 'kg' },
      latestReading: 76.5,
      submit,
      close,
    });
    document.body.append(quick.element);
    expect(quick.element.querySelector('.entry-form__label').textContent).toBe('Value');
    const input = field(quick, 'amount');
    expect(input.value).toBe('76.5');
    expect(quick.element.querySelector('[data-action="log"]').disabled).toBe(false);
    quick.focus();
    expect(document.activeElement).toBe(input);
    expect(input.selectionStart).toBe(0);
    expect(input.selectionEnd).toBe('76.5'.length);
  });

  it('logs on Enter in Comment and keeps Shift+Enter for a newline', async () => {
    const quick = open();
    field(quick, 'minutes').value = '30';
    field(quick, 'minutes').dispatchEvent(new Event('input', { bubbles: true }));
    const comment = field(quick, 'label');
    comment.value = 'Hill';
    const shiftEnter = new KeyboardEvent('keydown', { key: 'Enter', shiftKey: true, bubbles: true, cancelable: true });
    comment.dispatchEvent(shiftEnter);
    expect(shiftEnter.defaultPrevented).toBe(false);
    expect(submit).not.toHaveBeenCalled();
    const enter = new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true });
    comment.dispatchEvent(enter);
    expect(enter.defaultPrevented).toBe(true);
    await vi.waitFor(() => expect(submit).toHaveBeenCalledWith({ 'time-spent-seconds': 1800, label: 'Hill' }));
    expect(close).toHaveBeenCalledWith('logged');
  });

  it('lists the current period entries newest first with Edit and Remove, opens inline edit, and removes an entry', async () => {
    const onRemove = vi.fn(async () => undefined);
    const entries = [
      { id: 'e1', 'creation-time': '2026-11-02T07:15:00Z', 'time-spent-seconds': 4200, label: 'Run' },
      { id: 'e2', 'creation-time': '2026-11-03T19:10:00Z', 'time-spent-seconds': 6000, label: 'Swim' },
    ];
    const quick = createQuickLog({
      document,
      description: 'Sport',
      goal: { measure: 'time', unit: null },
      entries,
      periodTitle: 'This week · 2 h 50 min of 3 h 20 min',
      timeStyle: 'weekday',
      dayOptions: { timeZone: 'UTC', locale: 'en-GB' },
      onRemove,
      submit,
      close,
    });
    document.body.append(quick.element);
    expect(quick.element.querySelector('.qe-entries__title').textContent).toBe('This week · 2 h 50 min of 3 h 20 min');
    const items = [...quick.element.querySelectorAll('.entries > .entry')];
    expect(items.map((node) => node.dataset.entry)).toEqual(['e2', 'e1']);
    expect(items[0].querySelector('.entry__value').textContent).toBe('1 h 40 min');
    expect(items[0].querySelector('.entry__comment').textContent).toBe('Swim');
    expect(items[0].querySelector('.entry__edit')).not.toBeNull();
    expect(items[0].querySelector('.entry__remove')).not.toBeNull();

    // Edit opens the shared form in place with Cancel and disabled Save (T0382 enables Save).
    items[0].querySelector('.entry__edit').click();
    const edit = quick.element.querySelector('.entry--editing .entry-edit');
    expect(edit).not.toBeNull();
    expect(edit.querySelector('[name="hours"]').value).toBe('1');
    expect(edit.querySelector('[name="minutes"]').value).toBe('40');
    expect(edit.querySelector('[name="label"]').value).toBe('Swim');
    expect(edit.querySelector('[data-action="log"]').textContent).toBe('Save');
    expect(edit.querySelector('[data-action="log"]').disabled).toBe(true);
    expect(edit.textContent).toContain('Date and Counts as one: in Status');
    edit.querySelector('[data-action="cancel"]').click();
    expect(quick.element.querySelector('.entry--editing')).toBeNull();

    // Remove calls onRemove for the clicked entry.
    quick.element.querySelector('.entry[data-entry="e2"] .entry__remove').click();
    await vi.waitFor(() => expect(onRemove).toHaveBeenCalledWith(entries[1]));
  });

  it('shows entry authors after the time on shared tasks and omits them on unshared tasks', () => {
    const entries = [
      { id: 'e1', 'creation-time': '2026-11-16T09:00:00Z', 'time-spent-seconds': 1800, 'owner-id': 3, revision: 2 },
      { id: 'e2', 'creation-time': '2026-11-16T19:10:00Z', 'time-spent-seconds': 3600, 'owner-id': 9, revision: 3 },
      { id: 'e3', 'creation-time': '2026-11-16T20:00:00Z', 'time-spent-seconds': 900, 'owner-id': null, revision: 4 },
    ];
    const quick = createQuickLog({
      document,
      description: 'Sport',
      goal: { measure: 'time', unit: null },
      entries,
      periodTitle: 'This week · 1 h 45 min of 3 h 20 min',
      timeStyle: 'weekday',
      dayOptions: { timeZone: 'UTC', locale: 'en-GB' },
      shared: false,
      userId: 3,
      submit,
      close,
    });
    document.body.append(quick.element);
    const times = () => [...quick.element.querySelectorAll('.entries > .entry .entry__time')].map((node) => node.textContent);
    expect(times()).toEqual(['Mon, 20:00', 'Mon, 19:10', 'Mon, 09:00']);
    expect(quick.element.querySelector('.entry__who')).toBeNull();

    quick.update({ shared: true, userId: 3 });
    expect(times()).toEqual([
      'Mon, 20:00 · Former member',
      'Mon, 19:10 · Collaborator',
      'Mon, 09:00 · You',
    ]);
    expect([...quick.element.querySelectorAll('.entry__who')].map((node) => node.textContent)).toEqual([
      ' · Former member',
      ' · Collaborator',
      ' · You',
    ]);

    quick.update({ timeStyle: 'clock' });
    expect(times()).toEqual([
      '20:00 · Former member',
      '19:10 · Collaborator',
      '09:00 · You',
    ]);
  });

  it('only offers food parts for kcal amount goals with foods', () => {
    for (const [goal, entries, visible] of [
      [{ measure: 'amount', unit: 'kcal' }, foods, true],
      [{ measure: 'amount', unit: ' KCAL ' }, foods, true],
      [{ measure: 'amount', unit: 'kg' }, foods, false],
      [{ measure: 'time', unit: 'kcal' }, foods, false],
      [{ measure: 'amount', unit: 'kcal' }, [], false],
    ]) {
      const quick = open(goal, entries);
      expect(Boolean(quick.element.querySelector('[name="food"]'))).toBe(visible);
      expect(Boolean(quick.element.querySelector('[name="amount"]'))).toBe(!visible && goal.measure !== 'time');
      expect(Boolean(quick.element.querySelector('[name="label"]'))).toBe(!visible);
    }
  });

  it('logs one food with its kcal, comment, and food snapshot, then closes', async () => {
    const quick = open({ measure: 'amount', unit: 'kcal' }, foods);
    const log = quick.element.querySelector('[data-action="log"]');
    expect(log.disabled).toBe(true);
    expect(quick.element.textContent).not.toContain('From food catalogue');
    expect(quick.element.querySelector('select')).toBeNull();
    expect(quick.element.querySelector('[name="amount"]')).toBeNull();
    expect(quick.element.querySelector('[name="label"]')).toBeNull();
    field(quick, 'food').value = 'aard';
    field(quick, 'food').dispatchEvent(new Event('input', { bubbles: true }));
    expect(log.disabled).toBe(true);
    quick.element.querySelector('[role="option"]').click();
    expect(log.disabled).toBe(false);
    field(quick, 'quantity').value = '2.5';
    field(quick, 'quantity').dispatchEvent(new Event('input', { bubbles: true }));
    expect(quick.element.querySelector('[aria-live]').textContent).toBe('2.5 × 93 kcal = 232.5 kcal');
    click(quick, 'log');
    await vi.waitFor(() => expect(submit).toHaveBeenCalledWith({
      amount: 232.5,
      label: 'Aardappelen · 2.5 × 100g gekookt',
      food: { name: 'Aardappelen', unit: '100g gekookt', 'unit-kcal': 93, quantity: 2.5 },
    }));
    expect(close).toHaveBeenCalledWith('logged');
  });

  it.each(['0', '-1', '1.2345'])('disables Log for invalid quantity %s', (value) => {
    const quick = open({ measure: 'amount', unit: 'kcal' }, foods);
    field(quick, 'food').dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
    quick.element.querySelector('[role="option"]').click();
    field(quick, 'quantity').value = value;
    field(quick, 'quantity').dispatchEvent(new Event('input', { bubbles: true }));
    expect(quick.element.querySelector('[data-action="log"]').disabled).toBe(true);
  });

  it('filters accents, selects food using the keyboard, and logs on the next Enter', async () => {
    const entries = [{ id: 'one', food: { name: 'Café', units: [{ name: 'cup', kcal: 4 }] }, errors: null }];
    const quick = open({ measure: 'amount', unit: 'kcal' }, entries);
    const food = field(quick, 'food');
    food.value = 'cafe';
    food.dispatchEvent(new Event('input', { bubbles: true }));
    for (const key of ['ArrowDown', 'Enter']) {
      food.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }));
    }
    expect(food.value).toBe('Café, cup');
    expect(submit).not.toHaveBeenCalled();
    expect(quick.element.querySelector('[data-action="log"]').disabled).toBe(false);
    food.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }));
    await vi.waitFor(() => expect(submit).toHaveBeenCalledWith({
      amount: 4,
      label: 'Café · 1 × cup',
      food: { name: 'Café', unit: 'cup', 'unit-kcal': 4, quantity: 1 },
    }));
    expect(close).toHaveBeenCalledWith('logged');
  });

  it('logs a plain kcal number with Quantity disabled and closes', async () => {
    const quick = open({ measure: 'amount', unit: 'kcal' }, foods);
    const food = field(quick, 'food');
    const quantity = field(quick, 'quantity');
    const log = quick.element.querySelector('[data-action="log"]');
    food.value = '250';
    food.dispatchEvent(new Event('input', { bubbles: true }));
    expect(quick.element.querySelector('[role="option"]').textContent).toContain('250 kcal as a plain amount');
    expect(quantity.disabled).toBe(true);
    expect(quick.element.querySelector('[aria-live]').textContent).toBe('= 250 kcal');
    expect(log.disabled).toBe(false);
    click(quick, 'log');
    await vi.waitFor(() => expect(submit).toHaveBeenCalledWith({ amount: 250 }));
    expect(close).toHaveBeenCalledWith('logged');
  });

  it('is titled after the task and shows the goal field and comment', () => {
    const quick = open();
    expect(quick.element.getAttribute('aria-label')).toBe('Log for Sport');
    expect(quick.element.querySelector('.quick-log__title').textContent).toBe('Log for Sport');
    expect(field(quick, 'hours')).not.toBeNull();
    expect(field(quick, 'amount')).toBeNull();
    for (const name of ['hours', 'label']) {
      expect(field(quick, name).closest('[hidden]'), name).toBeNull();
    }
  });

  it('shows the amount field with the unit for an amount or reading goal', () => {
    const quick = open({ measure: 'reading', unit: 'kg' });
    expect(field(quick, 'amount').closest('[hidden]')).toBeNull();
    expect(field(quick, 'hours')).toBeNull();
    expect(quick.element.textContent).toContain('kg');
  });

  it('posts one entry on Log and closes', async () => {
    const quick = open();
    field(quick, 'minutes').value = '45';
    field(quick, 'minutes').dispatchEvent(new Event('input', { bubbles: true }));
    click(quick, 'log');
    await vi.waitFor(() => expect(close).toHaveBeenCalledWith('logged'));
    expect(submit).toHaveBeenCalledWith({ 'time-spent-seconds': 2700 });
  });

  it('shows an error and posts nothing for an invalid entry', () => {
    const quick = open();
    field(quick, 'hours').value = '1';
    field(quick, 'minutes').value = '75';
    field(quick, 'minutes').dispatchEvent(new Event('input', { bubbles: true }));
    click(quick, 'log');
    expect(submit).not.toHaveBeenCalled();
    expect(quick.element.querySelector('[data-part="error"]').textContent).not.toBe('');
    expect(close).not.toHaveBeenCalled();
  });

  it('asks in place before logging more than 12 hours, with Change and Log anyway', async () => {
    const quick = open();
    field(quick, 'hours').value = '14';
    field(quick, 'hours').dispatchEvent(new Event('input', { bubbles: true }));
    click(quick, 'log');
    const confirm = quick.element.querySelector('[data-part="confirm"]');
    expect(confirm.hidden).toBe(false);
    expect(confirm.textContent).toContain('Log 14 h 0 min? That is more than 12 hours.');
    expect(submit).not.toHaveBeenCalled();
    click(quick, 'change');
    expect(confirm.hidden).toBe(true);
    click(quick, 'log');
    click(quick, 'anyway');
    await vi.waitFor(() => expect(submit).toHaveBeenCalledWith({ 'time-spent-seconds': 50_400 }));
  });

  it('shows only the buttons of its question while it asks, with the focus on Log anyway', () => {
    const quick = open();
    const actions = quick.element.querySelector('.entry-form__submit');
    field(quick, 'hours').value = '14';
    field(quick, 'hours').dispatchEvent(new Event('input', { bubbles: true }));
    click(quick, 'log');
    expect(actions.hidden).toBe(true);
    expect(document.activeElement.dataset.action).toBe('anyway');
    click(quick, 'change');
    expect(actions.hidden).toBe(false);
    expect(document.activeElement).toBe(field(quick, 'hours'));
  });

  it('drops the question when Enter logs a corrected value, even one it refuses', async () => {
    const quick = open();
    const confirm = quick.element.querySelector('[data-part="confirm"]');
    const actions = quick.element.querySelector('.entry-form__submit');
    const enter = () => field(quick, 'hours').dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }));
    field(quick, 'hours').value = '14';
    field(quick, 'hours').dispatchEvent(new Event('input', { bubbles: true }));
    click(quick, 'log');
    field(quick, 'hours').value = '';
    field(quick, 'hours').dispatchEvent(new Event('input', { bubbles: true }));
    enter();
    expect([confirm.hidden, actions.hidden]).toEqual([true, false]);
    click(quick, 'anyway');
    expect(submit).not.toHaveBeenCalled();
    field(quick, 'hours').value = '2';
    field(quick, 'hours').dispatchEvent(new Event('input', { bubbles: true }));
    enter();
    await vi.waitFor(() => expect(submit).toHaveBeenCalledWith({ 'time-spent-seconds': 7_200 }));
  });

  it('styles only Log and Log anyway as main actions, and the other buttons as secondary ones', () => {
    const quick = open();
    const kinds = Object.fromEntries([...quick.element.querySelectorAll('button')]
      .map((button) => [button.dataset.action, [...button.classList].filter((name) => name.startsWith('button--'))]));
    expect(kinds).toEqual({
      close: [], change: ['button--secondary'], anyway: ['button--primary'], log: ['button--primary'],
    });
  });

  it('posts one entry while a request is pending, whatever the repeated Enter or Log anyway presses', async () => {
    let finish;
    submit = vi.fn(() => new Promise((done) => {
      finish = done;
    }));
    const quick = open();
    field(quick, 'minutes').value = '5';
    field(quick, 'minutes').dispatchEvent(new Event('input', { bubbles: true }));
    const enter = () => field(quick, 'minutes').dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }));
    enter();
    enter();
    click(quick, 'log');
    expect(submit).toHaveBeenCalledTimes(1);
    finish();
    await vi.waitFor(() => expect(close).toHaveBeenCalledWith('logged'));
    expect(submit).toHaveBeenCalledTimes(1);
  });

  it('posts a duration above 12 hours once while the confirmed request is pending', () => {
    submit = vi.fn(() => new Promise(() => {}));
    const quick = open();
    field(quick, 'hours').value = '14';
    field(quick, 'hours').dispatchEvent(new Event('input', { bubbles: true }));
    click(quick, 'log');
    click(quick, 'anyway');
    click(quick, 'anyway');
    field(quick, 'hours').dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }));
    expect(submit).toHaveBeenCalledTimes(1);
  });

  it('closes without a change on close and on Escape', () => {
    const quick = open();
    click(quick, 'close');
    expect(close).toHaveBeenLastCalledWith('cancel');
    quick.element.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(close).toHaveBeenCalledTimes(2);
    expect(submit).not.toHaveBeenCalled();
  });

  it('keeps the form open with the store error when the entry is rejected', async () => {
    submit = vi.fn(async () => {
      throw Object.assign(new Error('Too much time.'), { name: 'ValidationError' });
    });
    const quick = open();
    field(quick, 'minutes').value = '5';
    field(quick, 'minutes').dispatchEvent(new Event('input', { bubbles: true }));
    click(quick, 'log');
    await vi.waitFor(() => expect(quick.element.querySelector('[data-part="error"]').textContent).toBe('Too much time.'));
    expect(close).not.toHaveBeenCalled();
  });

  it('shows Time spent and Comment for a Times goal, with Log always enabled, and logs checked even when empty', async () => {
    const quick = open({ measure: 'checks', unit: null });
    expect(field(quick, 'hours').closest('[hidden]')).toBeNull();
    expect(field(quick, 'amount')).toBeNull();
    expect(quick.element.querySelector('[data-action="check-log"]')).toBeNull();
    expect(quick.element.querySelector('[data-action="log"]').disabled).toBe(false);
    click(quick, 'log');
    await vi.waitFor(() => expect(submit).toHaveBeenCalledWith({ checked: true }));
    expect(close).toHaveBeenCalledWith('logged');
  });

  it('prefills an existing entry for Details editing with Cancel and Save buttons', async () => {
    const quick = createQuickLog({
      document,
      description: 'Run',
      goal: { measure: 'checks', unit: null },
      entry: { id: 'e-run', checked: true, 'time-spent-seconds': 4200, label: '10 km' },
      submit,
      close,
    });
    document.body.append(quick.element);
    expect(quick.element.dataset.entryId).toBe('e-run');
    expect(field(quick, 'hours').value).toBe('1');
    expect(field(quick, 'minutes').value).toBe('10');
    expect(field(quick, 'label').value).toBe('10 km');
    expect(quick.element.querySelector('[data-action="log"]').textContent).toBe('Save');
    expect(quick.element.querySelector('[data-action="cancel"]').textContent).toBe('Cancel');
    expect(quick.element.querySelector('[data-action="check-log"]')).toBeNull();
    field(quick, 'minutes').value = '15';
    field(quick, 'minutes').dispatchEvent(new Event('input', { bubbles: true }));
    click(quick, 'log');
    await vi.waitFor(() => expect(submit).toHaveBeenCalledWith({ checked: true, 'time-spent-seconds': 4500, label: '10 km' }));
    expect(close).toHaveBeenCalledWith('logged');
  });
  it.each([['its Close button'], ['Escape on that button']])('cancels only the inline entry edit with %s and returns focus to Edit', (way) => {
    const quick = createQuickLog({
      document,
      description: 'Sport',
      goal: { measure: 'time', unit: null },
      entries: [{ id: 'e1', 'creation-time': '2026-11-02T07:15:00Z', 'time-spent-seconds': 4200, label: 'Run' }],
      onEditSave: vi.fn(),
      submit,
      close,
    });
    document.body.append(quick.element);
    quick.element.querySelector('.entry__edit').click();
    const edit = quick.element.querySelector('.entry--editing .entry-edit');
    expect(edit.querySelector('.quick-log__title').textContent).toBe('Edit entry');
    expect(edit.getAttribute('role')).toBe('group');
    expect(document.getElementById(edit.getAttribute('aria-labelledby')).textContent).toBe('Edit entry');
    const closeEdit = edit.querySelector('[aria-label="Close entry editor"]');
    if (way === 'its Close button') {
      closeEdit.click();
    }
    else {
      closeEdit.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
    }
    expect(quick.element.querySelector('.entry--editing')).toBeNull();
    expect(close).not.toHaveBeenCalled();
    expect(document.activeElement).toBe(quick.element.querySelector('.entry__edit'));
  });
});

describe('Times quick entry and Details toast', () => {
  let store;
  let toaster;
  let list;
  const NOW = new Date(2026, 10, 4, 12, 0);
  const runTask = () => shapeTask({ id: 'r1', description: 'Run', status: 'in-progress', 'goal-target': 3, progress: 1 });
  const todoTask = () => shapeTask({ id: 't1', description: 'Buy paint', status: 'ready' });
  const cancelledTask = () => shapeTask({ id: 'c1', description: 'Old', status: 'cancelled' });

  beforeEach(() => {
    document.body.innerHTML = '';
    let seq = 0;
    store = {
      logEntry: vi.fn(async (id, input) => ({ event: { id: `e-${id}-${seq += 1}`, type: 'log', ...input }, task: {} })),
      undoLog: vi.fn(async () => ({})),
      postEvent: vi.fn(async () => ({})),
    };
    toaster = createToast({ document, undoShortcut: true });
    list = createTaskList({ document, store, toaster, label: 'All tasks', hrefOf: (task) => `#/tasks/${task.id}` });
    document.body.append(list.element);
    list.render([runTask(), todoTask(), cancelledTask()], { now: NOW });
  });

  afterEach(() => {
    list.destroy();
    toaster.destroy();
  });

  const rowOf = (id) => document.querySelector(`.task-row[data-task-id="${id}"]`);
  const statusOf = (id) => rowOf(id).querySelector('.status-button');

  it('opens quick entry on long-press, right-click, and e without logging', () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
    try {
      const button = statusOf('t1');
      button.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, pointerType: 'touch', button: 0, pointerId: 1, clientX: 10, clientY: 10 }));
      vi.advanceTimersByTime(450);
      expect(rowOf('t1').querySelector('.quick-log')).not.toBeNull();
      // Subsequent touch contextmenu and synthetic click after release must not close or log.
      const cm = new MouseEvent('contextmenu', { bubbles: true, cancelable: true });
      button.dispatchEvent(cm);
      expect(cm.defaultPrevented).toBe(true);
      button.dispatchEvent(new PointerEvent('pointerup', { bubbles: true, pointerType: 'touch', pointerId: 1 }));
      button.click();
      expect(rowOf('t1').querySelector('.quick-log')).not.toBeNull();
      expect(store.logEntry).not.toHaveBeenCalled();

      // Close via Escape, then open via right-click without logging.
      rowOf('t1').querySelector('.quick-log').dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
      expect(rowOf('t1').querySelector('.quick-log')).toBeNull();
      vi.advanceTimersByTime(400);
      const rightClick = new MouseEvent('contextmenu', { bubbles: true, cancelable: true });
      button.dispatchEvent(rightClick);
      expect(rightClick.defaultPrevented).toBe(true);
      expect(rowOf('t1').querySelector('.quick-log')).not.toBeNull();
      expect(store.logEntry).not.toHaveBeenCalled();

      // Close via Escape, then open via e on the focused row without logging.
      rowOf('t1').querySelector('.quick-log').dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
      expect(rowOf('t1').querySelector('.quick-log')).toBeNull();
      const openLink = rowOf('t1').querySelector('.task-row__open');
      openLink.focus();
      const key = new KeyboardEvent('keydown', { key: 'e', bubbles: true, cancelable: true });
      openLink.dispatchEvent(key);
      expect(key.defaultPrevented).toBe(true);
      expect(rowOf('t1').querySelector('.quick-log')).not.toBeNull();
      expect(store.logEntry).not.toHaveBeenCalled();

      // Inert rows stay untouched by right-click and e.
      const inertClick = new MouseEvent('contextmenu', { bubbles: true, cancelable: true });
      statusOf('c1').dispatchEvent(inertClick);
      expect(inertClick.defaultPrevented).toBe(false);
      expect(rowOf('c1').querySelector('.quick-log')).toBeNull();

      // Keyboard ContextMenu and Shift+F10 keep their browser defaults instead of opening quick entry.
      rowOf('t1').querySelector('.quick-log')?.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
      button.focus();
      button.dispatchEvent(new KeyboardEvent('keydown', { key: 'ContextMenu', bubbles: true, cancelable: true }));
      const keyMenu = new MouseEvent('contextmenu', { bubbles: true, cancelable: true });
      button.dispatchEvent(keyMenu);
      expect(keyMenu.defaultPrevented).toBe(false);
      expect(rowOf('t1').querySelector('.quick-log')).toBeNull();
    }
    finally {
      vi.useRealTimers();
    }
  });

  it('opens quick entry on the logged entry from the toast Details button and saves without double counting', async () => {
    statusOf('r1').click();
    await vi.waitFor(() => expect(document.querySelector('.toast')).not.toBeNull());
    expect(store.logEntry).toHaveBeenCalledWith('r1', { checked: true });
    const toast = document.querySelector('.toast');
    const buttons = [...toast.querySelectorAll('button')].map((button) => button.textContent);
    expect(buttons).toEqual(['Details', 'Undo']);
    toast.querySelector('button').click();
    expect(document.querySelector('.toast')).toBeNull();
    const quick = rowOf('r1').querySelector('.quick-log');
    expect(quick).not.toBeNull();
    expect(quick.dataset.entryId).toBe('e-r1-1');
    expect(document.activeElement).toBe(quick.querySelector('[name="hours"]'));
    quick.querySelector('[name="minutes"]').value = '45';
    quick.querySelector('[name="label"]').value = '10 km';
    quick.querySelector('[data-action="log"]').click();
    await vi.waitFor(() => expect(store.undoLog).toHaveBeenCalledWith('r1', 'e-r1-1'));
    expect(store.logEntry).toHaveBeenNthCalledWith(2, 'r1', { checked: true, 'time-spent-seconds': 2700, label: '10 km' });
    expect(rowOf('r1').querySelector('.quick-log')).toBeNull();
    expect(document.activeElement).toBe(statusOf('r1'));
  });

  it('lists the current period entries in quick entry and removes one with Undo', async () => {
    const base = shapeTask({ id: 's1', description: 'Sport', status: 'in-progress', 'goal-target': 12000, progress: 4200, 'due-time': '2026-11-08T00:00:00Z' });
    const task = {
      ...base,
      'lifecycle-rules': { ...base['lifecycle-rules'], 'goal-measure': 'time', 'recurrence-unit': 'week', 'recurrence-interval': 1, timezone: 'UTC' },
      'current-occurrence': {
        ...base['current-occurrence'],
        'goal-measure': 'time',
        'time-spent-seconds': 4200,
        entries: [
          { id: 'e-s1', type: 'log', 'creation-time': '2026-11-03T07:15:00Z', 'time-spent-seconds': 4200, label: 'Morning run' },
        ],
      },
    };
    list.render([task], { now: NOW });
    statusOf('s1').click();
    const quick = rowOf('s1').querySelector('.quick-log');
    expect(quick).not.toBeNull();
    expect(quick.querySelector('.qe-entries__title').textContent).toBe('This week · 1 h 10 min of 3 h 20 min');
    const remove = quick.querySelector('.entry[data-entry="e-s1"] .entry__remove');
    expect(remove).not.toBeNull();
    remove.click();
    await vi.waitFor(() => expect(store.undoLog).toHaveBeenCalledWith('s1', 'e-s1'));
    const toast = document.querySelector('.toast');
    expect(toast?.textContent).toContain('Removed 1 h 10 min.');
    toast.querySelector('button').click();
    await vi.waitFor(() => expect(store.logEntry).toHaveBeenCalledWith('s1', { 'time-spent-seconds': 4200, label: 'Morning run' }));
  });

  it('passes shared-task authors into quick entry when any list holding the task is shared, and keeps time alone otherwise', () => {
    const makeTask = (id, entries) => {
      const base = shapeTask({ id, description: `Task ${id}`, status: 'in-progress', 'goal-target': 12000, progress: 4200, 'start-time': '2026-11-16T00:00:00Z', 'due-time': '2026-11-23T00:00:00Z' });
      return {
        ...base,
        'lifecycle-rules': { ...base['lifecycle-rules'], 'goal-measure': 'time', 'recurrence-unit': 'week', 'recurrence-interval': 1, timezone: 'UTC' },
        'current-occurrence': { ...base['current-occurrence'], 'goal-measure': 'time', 'time-spent-seconds': 4200, entries, 'start-time': '2026-11-16T00:00:00Z', 'due-time': '2026-11-23T00:00:00Z' },
      };
    };
    const entries = [
      { id: 'e-you', type: 'log', 'creation-time': '2026-11-16T09:00:00Z', 'time-spent-seconds': 1800, 'owner-id': 3, revision: 2 },
      { id: 'e-collab', type: 'log', 'creation-time': '2026-11-16T19:10:00Z', 'time-spent-seconds': 2400, 'owner-id': 9, revision: 3 },
    ];
    const sharedTask = makeTask('shared-1', entries);
    const soloTask = makeTask('solo-1', entries);
    const lists = new Map([
      ['l-own', { id: 'l-own', name: 'Home', role: 'owner', sharing: [] }],
      ['l-shared', { id: 'l-shared', name: 'Family', role: 'task-editor', owner: { id: 9, name: 'Sam Roe' } }],
    ]);
    const listsByTask = new Map([
      ['shared-1', ['l-own', 'l-shared']],
      ['solo-1', ['l-own']],
    ]);
    list.render([sharedTask, soloTask], { now: new Date('2026-11-17T12:00:00Z'), lists, listsByTask, userId: 3, locale: 'en-GB' });

    statusOf('shared-1').click();
    const sharedTimes = [...rowOf('shared-1').querySelectorAll('.quick-log .entry__time')].map((node) => node.textContent);
    expect(sharedTimes).toEqual(['Mon, 19:10 · Collaborator', 'Mon, 09:00 · You']);

    statusOf('solo-1').click();
    const soloTimes = [...rowOf('solo-1').querySelectorAll('.quick-log .entry__time')].map((node) => node.textContent);
    expect(soloTimes).toEqual(['Mon, 19:10', 'Mon, 09:00']);
    expect(rowOf('solo-1').querySelector('.quick-log .entry__who')).toBeNull();
  });

  it('edits a run comment in quick entry, posts a new log at the original time then undo-log, leaves one entry, and supports Undo', async () => {
    const originalTime = '2026-11-02T07:10:00.000Z';
    const base = shapeTask({ id: 'run-1', description: 'Run', status: 'in-progress', 'goal-target': 3, progress: 1, 'due-time': '2026-11-08T00:00:00Z' });
    let live = [
      { id: 'e-run-1', type: 'log', occurrence: 1, 'creation-time': originalTime, checked: true, 'time-spent-seconds': 4200, label: '12 km' },
    ];
    const renderRun = () => {
      const task = {
        ...base,
        'lifecycle-rules': { ...base['lifecycle-rules'], 'goal-measure': 'checks', 'recurrence-unit': 'week', 'recurrence-interval': 1, timezone: 'UTC' },
        'current-occurrence': {
          ...base['current-occurrence'],
          'goal-measure': 'checks',
          progress: live.filter((item) => item.checked).length,
          'time-spent-seconds': live.reduce((sum, item) => sum + (item['time-spent-seconds'] ?? 0), 0),
          entries: [...live],
        },
      };
      list.render([task], { now: NOW });
    };
    let seq = 1;
    const calls = [];
    store.logEntry = vi.fn(async (id, input, opts) => {
      calls.push(['logEntry', id, input, opts]);
      const created = { id: `e-run-${seq += 1}`, type: 'log', occurrence: 1, 'creation-time': opts?.time ?? NOW.toISOString(), ...input };
      live = [...live, created];
      renderRun();
      return { event: created, task: {} };
    });
    store.undoLog = vi.fn(async (id, targetId) => {
      calls.push(['undoLog', id, targetId]);
      live = live.filter((item) => item.id !== targetId);
      renderRun();
      return { event: { id: `u-${targetId}`, type: 'undo-log', 'target-event-id': targetId }, task: {} };
    });

    renderRun();
    const openLink = rowOf('run-1').querySelector('.task-row__open');
    openLink.focus();
    openLink.dispatchEvent(new KeyboardEvent('keydown', { key: 'e', bubbles: true, cancelable: true }));
    const quick = rowOf('run-1').querySelector('.quick-log');
    expect(quick).not.toBeNull();
    quick.querySelector('.entry[data-entry="e-run-1"] .entry__edit').click();
    const edit = quick.querySelector('.entry--editing .entry-edit');
    expect(edit).not.toBeNull();
    const saveBtn = edit.querySelector('[data-action="log"]');
    expect(saveBtn.textContent).toBe('Save');
    expect(saveBtn.disabled).toBe(false);

    const comment = edit.querySelector('[name="label"]');
    comment.value = '9 km';
    comment.dispatchEvent(new Event('input', { bubbles: true }));
    saveBtn.click();

    await vi.waitFor(() => expect(store.undoLog).toHaveBeenCalledWith('run-1', 'e-run-1'));
    expect(calls.map(([op]) => op)).toEqual(['logEntry', 'undoLog']);
    expect(store.logEntry).toHaveBeenCalledWith(
      'run-1',
      { checked: true, 'time-spent-seconds': 4200, label: '9 km' },
      { time: originalTime },
    );
    expect(live).toHaveLength(1);
    const rowsAfter = [...quick.querySelectorAll('.entries > .entry')];
    expect(rowsAfter).toHaveLength(1);
    expect(rowsAfter[0].querySelector('.entry__comment').textContent).toBe('9 km');
    expect(quick.querySelector('.entry--editing')).toBeNull();
    expect(document.activeElement).toBe(rowsAfter[0].querySelector('.entry__edit'));

    // Undo toast restores the original comment at the original time and undoes the replacement.
    const toast = document.querySelector('.toast');
    expect(toast).not.toBeNull();
    toast.querySelector('button').click();
    await vi.waitFor(() => expect(live).toHaveLength(1));
    await vi.waitFor(() => expect(live[0].label).toBe('12 km'));
    expect(live[0]['creation-time']).toBe(originalTime);
  });

  it('prefills and saves an inline food entry edit in quick entry', async () => {
    const onEditSave = vi.fn(async () => ({ id: 'e-food-2' }));
    const foodItems = [{ id: 'salad', food: { name: 'Pasta salad', units: [{ name: 'bowl', kcal: 640 }] }, errors: null }];
    const quick = createQuickLog({
      document,
      description: 'Calories',
      goal: { measure: 'amount', unit: 'kcal', target: 1600, direction: 'at-most' },
      foods: foodItems,
      entries: [
        { id: 'e-food-1', type: 'log', 'creation-time': '2026-11-17T12:30:00Z', amount: 640, label: 'Pasta salad · 1 × bowl' },
      ],
      periodTitle: 'Today · 640 of max 1,600 kcal',
      timeStyle: 'clock',
      dayOptions: { timeZone: 'UTC', locale: 'en-GB' },
      onEditSave,
      submit: vi.fn(async () => undefined),
      close: vi.fn(),
    });
    document.body.append(quick.element);
    quick.element.querySelector('.entry[data-entry="e-food-1"] .entry__edit').click();
    const edit = quick.element.querySelector('.entry--editing .entry-edit');
    expect(edit).not.toBeNull();
    expect(document.activeElement).toBe(edit.querySelector('[name="quantity"]'));
    expect(edit.querySelector('[name="food"]').value).toBe('Pasta salad, bowl');
    expect(edit.querySelector('[name="quantity"]').value).toBe('1');
    expect(edit.querySelector('.entry-form__sum').textContent).toBe('1 × 640 kcal = 640 kcal');
    const qty = edit.querySelector('[name="quantity"]');
    qty.value = '1.5';
    qty.dispatchEvent(new Event('input', { bubbles: true }));
    expect(edit.querySelector('.entry-form__sum').textContent).toBe('1.5 × 640 kcal = 960 kcal');
    edit.querySelector('[data-action="log"]').click();
    await vi.waitFor(() => expect(onEditSave).toHaveBeenCalledWith(
      expect.objectContaining({ id: 'e-food-1' }),
      { amount: 960, label: 'Pasta salad · 1.5 × bowl', food: { name: 'Pasta salad', unit: 'bowl', 'unit-kcal': 640, quantity: 1.5 } },
    ));
  });
});

describe('createEntryForm shared extensions', () => {
  it('supports Status When, Times count checkbox, and extra Time spent for reuse', async () => {
    document.body.innerHTML = '';
    const submit = vi.fn(async () => undefined);
    const form = createEntryForm({
      document,
      goal: { measure: 'checks', unit: null },
      showWhen: true,
      showCount: true,
      countLabel: 'Counts as one',
      submit,
    });
    document.body.append(form.element);
    expect(form.element.querySelector('[name="when"]')).not.toBeNull();
    const box = form.element.querySelector('[name="checked"]');
    expect(box.checked).toBe(true);
    expect(form.element.textContent).toContain('Counts as one');
    // Unchecking disables submit when no time or comment is entered, and enables once time is added.
    box.checked = false;
    box.dispatchEvent(new Event('change', { bubbles: true }));
    expect(form.element.querySelector('[data-action="log"]').disabled).toBe(true);
    form.element.querySelector('[name="minutes"]').value = '20';
    form.element.querySelector('[name="minutes"]').dispatchEvent(new Event('input', { bubbles: true }));
    expect(form.element.querySelector('[data-action="log"]').disabled).toBe(false);
    form.element.querySelector('[data-action="log"]').click();
    await vi.waitFor(() => expect(submit).toHaveBeenCalledWith({ 'time-spent-seconds': 1200 }));
  });

  it('keeps value and unit groups unbroken in period headings for Amount, Reading, and Time', () => {
    const weekly = { 'recurrence-unit': 'week', 'recurrence-interval': 1 };
    const amountParts = formatPeriodHeadingParts(
      { 'goal-direction': 'at-least', 'goal-measure': 'amount', 'goal-target': 150, progress: 1250.125 },
      { ...weekly, 'goal-unit': 'repetitions per side' },
      'en-US',
    );
    expect(amountParts.filter((part) => part.nowrap).map((part) => part.text)).toEqual(['This week', '1,250.125', '150 repetitions per side']);
    expect(formatPeriodHeading(
      { 'goal-direction': 'at-most', 'goal-measure': 'reading', 'goal-target': 78, progress: 76.5 },
      { ...weekly, 'goal-unit': 'kg' },
      'en-US',
    )).toBe('This week · latest 76.5 kg, max 78');
    expect(formatPeriodHeading(
      { 'goal-direction': 'at-most', 'goal-measure': 'reading', 'goal-target': 78, progress: null },
      { ...weekly, 'goal-unit': 'kg' },
      'en-US',
    )).toBe('This week · no value yet, max 78 kg');
    const readingParts = formatPeriodHeadingParts(
      { 'goal-direction': 'at-most', 'goal-measure': 'reading', 'goal-target': 78, progress: 76.5 },
      { ...weekly, 'goal-unit': 'kg' },
      'en-US',
    );
    expect(readingParts.filter((part) => part.nowrap).map((part) => part.text)).toEqual(['This week', '76.5 kg', 'max 78']);
  });
});
