// @vitest-environment happy-dom
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { parseQuickAdd, pickerAt, writePick } from '../../src/js/core/quick-add.js';
import { createAddBar } from '../../src/js/views/add-bar.js';
import { createDuePicker } from '../../src/js/views/due-picker.js';

// Tuesday 8 December 2026, 10:00 local time.
const NOW = new Date(2026, 11, 8, 10, 0);

/** Find the picker at the end of the text, or at a marked caret `|`. */
function find(text) {
  const caret = text.includes('|') ? text.indexOf('|') : text.length;
  const plain = text.replace('|', '');
  return { plain, caret, found: pickerAt(plain, caret, { now: NOW }) };
}

describe('pickerAt', () => {
  it('finds the due picker for an empty, a partly typed, and a complete due tag', () => {
    expect(find('Pay [due: ').found).toMatchObject({ kind: 'due', date: '', time: '' });
    expect(find('Pay [due: tomorrow 9').found).toMatchObject({ kind: 'due', date: '2026-12-09', time: '' });
    expect(find('Pay [due: tom').found).toMatchObject({ kind: 'due', date: '', time: '' });
    expect(find('Pay [due: tomorrow 9am]').found).toBeNull();
    expect(find('Pay [due: tomorrow 9a|m]').found).toMatchObject({ kind: 'due', date: '2026-12-09', time: '09:00' });
    expect(find('Pay [due: |2027-01-04]').found).toMatchObject({ kind: 'due', date: '2027-01-04', time: '' });
    expect(find('Pay [due: 18:30|]').found).toMatchObject({ kind: 'due', date: '', time: '18:30' });
    expect(find('Pay [due: 2027-01-04 07:05|]').found).toMatchObject({ kind: 'due', date: '2027-01-04', time: '07:05' });
  });

  it('reads a weekday as the next one still to come', () => {
    expect(find('Pay [due: friday|]').found.date).toBe('2026-12-11');
    expect(find('Pay [due: tuesday 9am|]').found.date).toBe('2026-12-15');
    expect(find('Pay [due: tuesday 11am|]').found.date).toBe('2026-12-08');
  });

  it('finds no picker outside a due or repeat tag, in the keyword, or after the tag', () => {
    expect(find('Pay [').found).toBeNull();
    expect(find('Pay [Home').found).toBeNull();
    expect(find('Pay [list: due: ').found).toBeNull();
    expect(find('Pay [repeat: ').found).toBeNull();
    expect(find('Pay [repeat: every 2 weeks').found).toBeNull();
    expect(find('Pay [du|e: tomorrow]').found).toBeNull();
    expect(find('Pay \\[due: ').found).toBeNull();
  });

  it('finds the date picker for the date after from, starting, and until, empty, partly typed, or complete', () => {
    expect(find('Water [repeat: every 2 weeks from ').found).toMatchObject({ kind: 'date', date: '' });
    expect(find('Water [repeat: every month until ').found).toMatchObject({ kind: 'date', date: '' });
    expect(find('Water [repeat: weekly starting ').found).toMatchObject({ kind: 'date', date: '' });
    expect(find('Water [repeat: weekly from 2027-0').found).toMatchObject({ kind: 'date', date: '' });
    expect(find('Water [repeat: weekly from 2027-01-04|] later').found).toMatchObject({ kind: 'date', date: '2027-01-04' });
    expect(find('Water [repeat: weekly from 20|27-01-04 until 2027-06-01]').found).toMatchObject({ kind: 'date', date: '2027-01-04' });
    expect(find('Water [repeat: weekly from 2027-01-04 until 2027-06|-01]').found).toMatchObject({ kind: 'date', date: '2027-06-01' });
  });

  it('finds no date picker on the keyword itself, the rule, or a count', () => {
    expect(find('Water [repeat: weekly fro').found).toBeNull();
    expect(find('Water [repeat: weekly from|]').found).toBeNull();
    expect(find('Water [repeat: weekl|y from 2027-01-04]').found).toBeNull();
    expect(find('Water [repeat: weekly for 3 times|]').found).toBeNull();
  });
});

describe('writePick', () => {
  it('replaces the whole due tag with the chosen date and time, keeping the text around it', () => {
    const { plain, found } = find('Pay [due: tom|orrow 9am] later');
    expect(writePick(plain, found, { date: '2026-12-09', time: '14:30' })).toEqual({
      value: 'Pay [due: 2026-12-09 14:30] later', caret: 'Pay [due: 2026-12-09 14:30] '.length,
    });
  });

  it('writes only the part chosen, and adds the space after an open tag', () => {
    const { plain, found } = find('Pay [due: ');
    expect(writePick(plain, found, { date: '2026-12-09', time: '' }).value).toBe('Pay [due: 2026-12-09] ');
    expect(writePick(plain, found, { date: '', time: '07:05' }).value).toBe('Pay [due: 07:05] ');
  });

  it('writes nothing for empty or malformed values', () => {
    const { plain, found } = find('Pay [due: ');
    expect(writePick(plain, found, { date: '', time: '' })).toBeNull();
    expect(writePick(plain, found, { date: '12/09/2026', time: '2pm' })).toBeNull();
    expect(writePick(plain, found, { date: '2026-02-31', time: '' })).toBeNull();
  });

  it('parses back to the chosen local time, and to the plain day for a date alone', () => {
    const { plain, found } = find('Pay [due: ');
    const timed = parseQuickAdd(writePick(plain, found, { date: '2026-12-09', time: '14:30' }).value, { now: NOW });
    expect(new Date(timed.due)).toEqual(new Date(2026, 11, 9, 14, 30));
    const dated = parseQuickAdd(writePick(plain, found, { date: '2026-12-09', time: '' }).value, { now: NOW });
    expect(dated.due).toBe('2026-12-09');
  });

  it('writes the date of a repeat clause, closes an open tag, and keeps the rest of a closed one', () => {
    let { plain, found } = find('Water [repeat: every 2 weeks from ');
    expect(writePick(plain, found, { date: '2027-01-04' }).value).toBe('Water [repeat: every 2 weeks from 2027-01-04] ');
    ({ plain, found } = find('Water [repeat: weekly from 2027-01-04| until 2027-06-01] [Home]'));
    expect(writePick(plain, found, { date: '2027-02-01' }).value).toBe('Water [repeat: weekly from 2027-02-01 until 2027-06-01] [Home]');
    ({ plain, found } = find('Water [repeat: weekly until |] later'));
    expect(writePick(plain, found, { date: '2027-06-01' }).value).toBe('Water [repeat: weekly until 2027-06-01] later');
    ({ plain, found } = find('Water [repeat: weekly from |until 2027-06-01]'));
    expect(writePick(plain, found, { date: '2027-01-04' }).value).toBe('Water [repeat: weekly from 2027-01-04 until 2027-06-01] ');
    ({ plain, found } = find('Water [repeat: weekly starting 2027-01-0|]'));
    expect(writePick(plain, found, { date: '2027-01-04' }).value).toBe('Water [repeat: weekly starting 2027-01-04] ');
    expect(writePick(plain, found, { date: '' })).toBeNull();
    const { recurrence } = parseQuickAdd(writePick(plain, found, { date: '2027-01-04' }).value, { now: NOW });
    expect(recurrence).toMatchObject({ unit: 'week', startDate: '2027-01-04' });
  });
});

describe('createDuePicker', () => {
  it('opens with the values it is given, hides the time for a date picker, and hands over what is chosen', () => {
    const onChoose = vi.fn();
    const onCancel = vi.fn();
    const picker = createDuePicker({ document, onChoose, onCancel });
    document.body.append(picker.element);
    const [date, time] = picker.element.querySelectorAll('input');
    const [, timeField] = picker.element.querySelectorAll('label');
    expect([date.type, time.type]).toEqual(['date', 'time']);
    picker.open({ kind: 'due', date: '2026-12-09', time: '07:05' });
    expect([date.value, time.value, timeField.hidden]).toEqual(['2026-12-09', '07:05', false]);
    expect(picker.element.getAttribute('aria-label')).toBe('Due date and time');
    picker.element.querySelector('button').click();
    expect(onChoose).toHaveBeenLastCalledWith({ date: '2026-12-09', time: '07:05' });
    const enter = new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true });
    time.dispatchEvent(enter);
    expect(enter.defaultPrevented).toBe(true);
    expect(onChoose).toHaveBeenCalledTimes(2);
    picker.open({ kind: 'date', date: '', time: '' });
    expect([date.value, time.value, timeField.hidden]).toEqual(['', '', true]);
    expect(picker.element.getAttribute('aria-label')).toBe('Repeat date');
    picker.element.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
    expect(onCancel).toHaveBeenCalledTimes(1);
    expect(onChoose).toHaveBeenCalledTimes(2);
  });
});

describe('the due picker in the add bar', () => {
  let bar;
  let input;
  let onAdd;
  const picker = () => bar.element.querySelector('.due-picker');
  const inputs = () => picker().querySelectorAll('input');

  /** Type text with the caret at the end, or at a marked `|`. */
  function type(text) {
    input.focus();
    input.value = text.replace('|', '');
    const caret = text.includes('|') ? text.indexOf('|') : input.value.length;
    input.setSelectionRange(caret, caret);
    input.dispatchEvent(new Event('input', { bubbles: true }));
  }

  beforeEach(() => {
    document.body.innerHTML = '';
    localStorage.clear();
    onAdd = vi.fn(async () => {});
    bar = createAddBar({ document, onAdd, now: () => NOW });
    document.body.append(bar.element);
    input = bar.element.querySelector('input');
  });

  it('opens in a due tag, empty or filled, and closes outside it or in the keyword', () => {
    type('Pay [');
    expect(picker().hidden).toBe(true);
    type('Pay [due: ');
    expect(picker().hidden).toBe(false);
    type('Pay [due: t');
    expect(picker().hidden).toBe(false);
    type('Pay [repeat: ');
    expect(picker().hidden).toBe(true);
    type('Pay [due: tomorrow 9am]');
    expect(picker().hidden).toBe(true);
    type('Pay [due: tomorrow 9|am]');
    expect(picker().hidden).toBe(false);
    type('Pay [du|e: tomorrow 9am]');
    expect(picker().hidden).toBe(true);
  });

  it('offers the date and time that a partly typed or complete tag holds', () => {
    type('Pay [due: tomorrow 9am|]');
    expect([...inputs()].map((field) => field.value)).toEqual(['2026-12-09', '09:00']);
    type('Pay [due: 2027-01-04|]');
    expect([...inputs()].map((field) => field.value)).toEqual(['2027-01-04', '']);
    type('Pay [due: 18:30');
    expect([...inputs()].map((field) => field.value)).toEqual(['', '18:30']);
    type('Pay [due: ');
    expect([...inputs()].map((field) => field.value)).toEqual(['', '']);
  });

  it('keeps the suggestions of the due values beside the picker', () => {
    type('Pay [due: ');
    const labels = [...bar.element.querySelectorAll('[role="option"]')].map((option) => option.textContent);
    expect(labels.slice(0, 2)).toEqual(['today', 'tomorrow']);
  });

  it('writes the chosen date and time into an empty tag, closes, and returns the focus to the field', () => {
    type('Pay [due: ');
    const [date, time] = inputs();
    date.focus();
    date.value = '2026-12-09';
    time.value = '14:30';
    picker().querySelector('button').click();
    expect(input.value).toBe('Pay [due: 2026-12-09 14:30] ');
    expect(picker().hidden).toBe(true);
    expect(document.activeElement).toBe(input);
    expect(bar.element.querySelector('.add-bar__preview').textContent).toBe('Due tomorrow 14:30');
  });

  it('replaces a complete tag whole and keeps the text after the caret', () => {
    type('Pay [due: tomorrow 9|am] later');
    const [date, time] = inputs();
    date.focus();
    date.value = '2027-01-04';
    time.value = '';
    picker().querySelector('button').click();
    expect(input.value).toBe('Pay [due: 2027-01-04] later');
  });

  it('writes nothing on Escape, keeps the typed text, and returns the focus to the field', () => {
    type('Pay [due: tomorrow 9|am]');
    const [date] = inputs();
    date.focus();
    date.value = '2026-12-31';
    date.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
    expect(input.value).toBe('Pay [due: tomorrow 9am]');
    expect(picker().hidden).toBe(true);
    expect(document.activeElement).toBe(input);
  });

  it('closes on Escape in the field without clearing the text', () => {
    type('Pay [due: ');
    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
    expect(picker().hidden).toBe(true);
    expect(input.value).toBe('Pay [due: ');
  });

  it('keeps the picker closed after Escape when a list update arrives, until the caret moves', () => {
    type('Pay [due: ');
    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
    bar.setLists([]);
    expect(picker().hidden).toBe(true);
    input.dispatchEvent(new KeyboardEvent('keyup', { key: 'ArrowLeft', bubbles: true }));
    expect(picker().hidden).toBe(false);
  });

  it('does not add the task when Enter chooses in the picker', () => {
    type('Pay [due: ');
    const [date] = inputs();
    date.focus();
    date.value = '2026-12-09';
    date.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }));
    expect(input.value).toBe('Pay [due: 2026-12-09] ');
    expect(onAdd).not.toHaveBeenCalled();
  });

  it('keeps the picker open when nothing valid is chosen', () => {
    type('Pay [due: ');
    picker().querySelector('button').click();
    expect(input.value).toBe('Pay [due: ');
    expect(picker().hidden).toBe(false);
  });

  it('closes when the focus leaves the add bar, but not while it moves inside', () => {
    type('Pay [due: ');
    const [date] = inputs();
    date.focus();
    expect(picker().hidden).toBe(false);
    date.dispatchEvent(new FocusEvent('focusout', { bubbles: true, relatedTarget: null }));
    expect(picker().hidden).toBe(true);
  });

  it('does not open for a viewer', () => {
    bar.setViewer(true);
    type('Pay [due: ');
    expect(picker().hidden).toBe(true);
  });

  it('opens a date picker without a time for the date of a repeat rule, and writes the date', () => {
    type('Water [repeat: every 2 weeks from ');
    expect(picker().hidden).toBe(false);
    expect(picker().getAttribute('aria-label')).toBe('Repeat date');
    expect(picker().querySelectorAll('label')[1].hidden).toBe(true);
    const [date] = inputs();
    date.focus();
    date.value = '2027-01-04';
    picker().querySelector('button').click();
    expect(input.value).toBe('Water [repeat: every 2 weeks from 2027-01-04] ');
    expect(picker().hidden).toBe(true);
    expect(document.activeElement).toBe(input);
    expect(bar.element.querySelector('.add-bar__preview').textContent).toBe('Repeats every 2 weeks from Jan 4, 2027');
  });

  it('opens the date picker at once when a suggested rule ends in from or until', () => {
    type('Water [repeat: every month u');
    const option = [...bar.element.querySelectorAll('[role="option"]')].find((entry) => entry.textContent === 'every month until');
    option.click();
    expect(input.value).toBe('Water [repeat: every month until ');
    expect(picker().hidden).toBe(false);
    expect(picker().getAttribute('aria-label')).toBe('Repeat date');
  });

  it('offers and changes the date of a complete clause and keeps the rest of the tag', () => {
    type('Water [repeat: weekly from 2027-01-04| until 2027-06-01]');
    expect(inputs()[0].value).toBe('2027-01-04');
    inputs()[0].value = '2027-02-01';
    picker().querySelector('button').click();
    expect(input.value).toBe('Water [repeat: weekly from 2027-02-01 until 2027-06-01] ');
  });
});
