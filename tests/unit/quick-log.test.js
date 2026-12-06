// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createToast } from '../../src/vendor/design/js/toast.js';
import { createQuickLog, parseEntry } from '../../src/js/views/quick-log.js';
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

  it('refuses a time below a minute, minutes above 59, fractions, and a label above 500 characters', () => {
    expect(parseEntry({ ...EMPTY, minutes: '0' }).errors.time).toBeTruthy();
    expect(parseEntry({ ...EMPTY, minutes: '75' }).errors.time).toBeTruthy();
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

  beforeEach(() => {
    document.body.innerHTML = '';
    submit = vi.fn(async () => undefined);
    close = vi.fn();
  });

  const foods = [{ id: 'potato', food: { name: 'Aardappelen', units: [{ name: '100g gekookt', kcal: 93 }] }, errors: null }];

  it.each(['time', 'amount', 'reading'])('shows close and comment for %s goals', (measure) => {
    const quick = open({ measure });
    expect(quick.element.querySelector('[aria-label="Close the quick log"]')).not.toBeNull();
    expect(field(quick, 'label').closest('[hidden]')).toBeNull();
    expect(quick.element.textContent).not.toMatch(/Cancel|\+ More/);
  });

  it('uses the shared duration control with labeled units', () => {
    const quick = open();
    const duration = quick.element.querySelector('.duration-field');
    expect(duration?.getAttribute('role')).toBe('group');
    expect([...duration.querySelectorAll('.duration-field__unit')].map((node) => node.textContent)).toEqual(['h', 'min']);
  });

  it('checks with values or alone, and keeps close available during confirmation', async () => {
    const quick = open();
    field(quick, 'hours').value = '14';
    click(quick, 'check-log');
    expect(quick.element.querySelector('[aria-label="Close the quick log"]').closest('[hidden]')).toBeNull();
    click(quick, 'anyway');
    await vi.waitFor(() => expect(submit).toHaveBeenCalledWith({ checked: true, 'time-spent-seconds': 50400 }));
    const empty = open();
    click(empty, 'check-log');
    await vi.waitFor(() => expect(submit).toHaveBeenCalledWith({ checked: true }));
  });

  it('only offers food for kcal amount goals with foods', () => {
    for (const [goal, entries, visible] of [
      [{ measure: 'amount', unit: 'kcal' }, foods, true], [{ measure: 'amount', unit: 'KCAL' }, foods, true],
      [{ measure: 'amount', unit: 'kg' }, foods, false], [{ measure: 'time', unit: 'kcal' }, foods, false],
      [{ measure: 'amount', unit: 'kcal' }, [], false],
    ]) {
      expect(Boolean(open(goal, entries).element.querySelector('[name="food"]'))).toBe(visible);
    }
  });

  it('calculates a snapshot, preserves a typed label, and submits only the entry', async () => {
    const quick = open({ measure: 'amount', unit: 'kcal' }, foods);
    field(quick, 'food').value = 'aard';
    field(quick, 'food').dispatchEvent(new Event('input', { bubbles: true }));
    quick.element.querySelector('[role="option"]').click();
    field(quick, 'quantity').value = '2.5';
    field(quick, 'quantity').dispatchEvent(new Event('input', { bubbles: true }));
    expect(field(quick, 'amount').value).toBe('');
    field(quick, 'label').value = 'Lunch';
    quick.element.querySelector('.food-picker__apply').click();
    expect(field(quick, 'amount').value).toBe('232.5');
    click(quick, 'log');
    await vi.waitFor(() => expect(submit).toHaveBeenCalledWith({ amount: 232.5, label: 'Lunch\n2.5 × Aardappelen (100g gekookt)' }));
  });

  it.each(['0', '-1', '1.2345'])('rejects invalid quantity %s', (value) => {
    const quick = open({ measure: 'amount', unit: 'kcal' }, foods);
    field(quick, 'food').dispatchEvent(new Event('focus', { bubbles: true }));
    quick.element.querySelector('[role="option"]').click();
    field(quick, 'quantity').value = value;
    field(quick, 'quantity').dispatchEvent(new Event('input', { bubbles: true }));
    expect(field(quick, 'amount').value).toBe('');
    expect(quick.element.querySelector('.food-picker__apply').disabled).toBe(true);
  });

  it('filters accents and selects food using the keyboard', () => {
    const entries = [{ id: 'one', food: { name: 'Café', units: [{ name: 'cup', kcal: 4 }] }, errors: null }];
    const quick = open({ measure: 'amount', unit: 'kcal' }, entries);
    const food = field(quick, 'food');
    food.value = 'cafe';
    food.dispatchEvent(new Event('input', { bubbles: true }));
    for (const key of ['ArrowDown', 'Enter']) {
      food.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }));
    }
    expect(field(quick, 'amount').value).toBe('');
    quick.element.querySelector('.food-picker__apply').click();
    expect(field(quick, 'amount').value).toBe('4');
    expect(submit).not.toHaveBeenCalled();
  });

  it('is titled after the task and shows the goal field and comment', () => {
    const quick = open();
    expect(quick.element.getAttribute('aria-label')).toBe('Log for Sport');
    expect(quick.element.querySelector('.quick-log__title').textContent).toBe('Log for Sport');
    expect(field(quick, 'hours')).not.toBeNull();
    expect(field(quick, 'amount').closest('[hidden]')).not.toBeNull();
    for (const name of ['hours', 'label']) {
      expect(field(quick, name).closest('[hidden]'), name).toBeNull();
    }
  });

  it('shows the amount field with the unit for an amount or reading goal', () => {
    const quick = open({ measure: 'reading', unit: 'kg' });
    expect(field(quick, 'amount').closest('[hidden]')).toBeNull();
    expect(field(quick, 'hours').closest('[hidden]')).not.toBeNull();
    expect(quick.element.textContent).toContain('kg');
  });

  it('posts one entry on Log and closes', async () => {
    const quick = open();
    field(quick, 'minutes').value = '45';
    click(quick, 'log');
    await vi.waitFor(() => expect(close).toHaveBeenCalledWith('logged'));
    expect(submit).toHaveBeenCalledWith({ 'time-spent-seconds': 2700 });
  });

  it('shows an error and posts nothing for an invalid entry', () => {
    const quick = open();
    click(quick, 'log');
    expect(submit).not.toHaveBeenCalled();
    expect(quick.element.querySelector('[data-part="error"]').textContent).not.toBe('');
    expect(close).not.toHaveBeenCalled();
  });

  it('asks in place before logging more than 12 hours, with Change and Log anyway', async () => {
    const quick = open();
    field(quick, 'hours').value = '14';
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
    const actions = quick.element.querySelector('.quick-log__actions');
    field(quick, 'hours').value = '14';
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
    const actions = quick.element.querySelector('.quick-log__actions');
    const enter = () => field(quick, 'hours').dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }));
    field(quick, 'hours').value = '14';
    click(quick, 'log');
    field(quick, 'hours').value = '';
    enter();
    expect([confirm.hidden, actions.hidden]).toEqual([true, false]);
    click(quick, 'anyway');
    expect(submit).not.toHaveBeenCalled();
    field(quick, 'hours').value = '2';
    enter();
    await vi.waitFor(() => expect(submit).toHaveBeenCalledWith({ 'time-spent-seconds': 7_200 }));
  });

  it('styles only Log and Log anyway as main actions, and the other buttons as secondary ones', () => {
    const quick = open();
    const kinds = Object.fromEntries([...quick.element.querySelectorAll('button')]
      .map((button) => [button.dataset.action, [...button.classList].filter((name) => name.startsWith('button--'))]));
    expect(kinds).toEqual({
      close: [], change: ['button--secondary'], anyway: ['button--primary'], 'check-log': ['button--secondary'], log: ['button--primary'],
    });
  });

  it('posts one entry while a request is pending, whatever the repeated Enter or Log anyway presses', async () => {
    let finish;
    submit = vi.fn(() => new Promise((done) => {
      finish = done;
    }));
    const quick = open();
    field(quick, 'minutes').value = '5';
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
    click(quick, 'log');
    await vi.waitFor(() => expect(quick.element.querySelector('[data-part="error"]').textContent).toBe('Too much time.'));
    expect(close).not.toHaveBeenCalled();
  });

  it('shows Time spent and Comment for a Times goal, hides Check & Log, and logs checked even when empty', async () => {
    const quick = open({ measure: 'checks', unit: null });
    expect(field(quick, 'hours').closest('[hidden]')).toBeNull();
    expect(field(quick, 'amount').closest('[hidden]')).not.toBeNull();
    expect(quick.element.querySelector('[data-action="check-log"]').hidden).toBe(true);
    click(quick, 'log');
    await vi.waitFor(() => expect(submit).toHaveBeenCalledWith({ checked: true }));
    expect(close).toHaveBeenCalledWith('logged');
  });

  it('prefills an existing entry for Details editing with a Save button', async () => {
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
    expect(quick.element.querySelector('[data-action="check-log"]').hidden).toBe(true);
    field(quick, 'minutes').value = '15';
    click(quick, 'log');
    await vi.waitFor(() => expect(submit).toHaveBeenCalledWith({ checked: true, 'time-spent-seconds': 4500, label: '10 km' }));
    expect(close).toHaveBeenCalledWith('logged');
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
});
