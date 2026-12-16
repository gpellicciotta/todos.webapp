// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { parseQuickAdd, suggestTags } from '../../src/js/core/quick-add.js';
import { writeVoiceEnabled, writeVoiceLanguage } from '../../src/js/core/preferences.js';
import { createAddBar, createAddHint, newTaskInput } from '../../src/js/views/add-bar.js';

describe('createAddBar', () => {
  let onAdd;
  let onSearch;
  let bar;
  let input;

  beforeEach(() => {
    document.body.innerHTML = '';
    localStorage.clear();
    onAdd = vi.fn(async () => {});
    onSearch = vi.fn();
    bar = createAddBar({ document, onAdd, onSearch });
    document.body.append(bar.element);
    input = bar.element.querySelector('input');
  });

  it('is a labeled field of at most 500 characters with an Add button and the n shortcut hook', () => {
    expect(input.maxLength).toBe(500);
    expect(input.dataset.shortcut).toBe('add search');
    expect(bar.element.querySelector('label').textContent).toBe('Search or add a task');
    expect(bar.element.querySelector('button[type="submit"]').textContent.trim()).toBe('Add');
  });

  it('adds the trimmed description on submit, clears the field, and keeps focus (TSK-1)', async () => {
    input.focus();
    input.value = '  Buy paint  ';
    bar.element.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    await vi.waitFor(() => expect(input.value).toBe(''));
    expect(onAdd).toHaveBeenCalledWith('Buy paint', { due: null, listIds: [], recurrence: null });
    expect(document.activeElement).toBe(input);
  });

  it('takes the focus back after an add, from the Add button or wherever onAdd moved it', async () => {
    const other = document.body.appendChild(document.createElement('button'));
    onAdd.mockImplementationOnce(async () => {
      other.focus();
    });
    bar.element.querySelector('button[type="submit"]').focus();
    input.value = 'Buy paint';
    bar.element.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    await vi.waitFor(() => expect(input.value).toBe(''));
    await Promise.resolve();
    expect(document.activeElement).toBe(input);
    other.remove();
  });

  it('ignores an empty description and keeps the text when adding fails', async () => {
    input.value = '   ';
    bar.element.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    expect(onAdd).not.toHaveBeenCalled();
    onAdd.mockRejectedValueOnce(new Error('quota'));
    input.value = 'Call the plumber';
    bar.element.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    await vi.waitFor(() => expect(onAdd).toHaveBeenCalledTimes(1));
    await Promise.resolve();
    expect(input.value).toBe('Call the plumber');
  });

  it('shows a counter from 450 characters', () => {
    const counter = bar.element.querySelector('.field__counter');
    input.value = 'x'.repeat(449);
    input.dispatchEvent(new Event('input', { bubbles: true }));
    expect(counter.hidden).toBe(true);
    input.value = 'x'.repeat(450);
    input.dispatchEvent(new Event('input', { bubbles: true }));
    expect(counter.hidden).toBe(false);
    expect(counter.textContent).toBe('450 / 500');
  });

  /**
   * Type text into the field as the user does.
   * @param {string} text the new value
   */
  function type(text) {
    input.value = text;
    input.dispatchEvent(new Event('input', { bubbles: true }));
  }

  /**
   * Press a key in the field.
   * @param {string} key the key
   * @param {KeyboardEventInit} [modifiers] modifier flags, such as `shiftKey`
   * @returns {KeyboardEvent} the event, to read `defaultPrevented`
   */
  function press(key, modifiers = {}) {
    const event = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true, ...modifiers });
    input.dispatchEvent(event);
    return event;
  }

  it('offers addable lists and completes the active suggestion without adding', () => {
    bar.setLists([{ name: 'Design' }, { name: 'Dev & AI' }, { name: 'Home' }, { name: 'Shared', role: 'viewer' }]);
    input.focus();
    type('Fix [de');
    expect([...bar.element.querySelectorAll('[role="option"]')].map((item) => item.textContent)).toEqual(['Design', 'Dev & AI']);
    press('ArrowDown');
    press('Enter');
    expect(input.value).toBe('Fix [Design] ');
    expect(onAdd).not.toHaveBeenCalled();
  });

  it('filters candidates, supports Tab and Escape, and excludes viewers', () => {
    bar.setLists([{ name: 'Design' }, { name: 'Dev & AI' }, { name: 'Home' }, { name: 'Shared', role: 'viewer' }]);
    input.focus();
    type('[');
    // The three addable lists, then the keywords due:, repeat:, and list:.
    expect(bar.element.querySelectorAll('[role="option"]')).toHaveLength(6);
    type('\\[de');
    expect(input.getAttribute('aria-expanded')).toBe('false');
    type('[de');
    press('ArrowDown');
    press('Tab');
    expect(input.value).toBe('[Design] ');
    type('[de');
    press('Escape');
    expect(input.value).toBe('[de');
    press('Escape');
    expect(input.value).toBe('');
    bar.setViewer(true);
    type('[');
    expect(input.getAttribute('aria-expanded')).toBe('false');
  });

  it('escapes a closing bracket and replaces an existing closing bracket', () => {
    bar.setLists([{ name: 'A]B' }]);
    input.focus();
    type('Task [A]');
    input.setSelectionRange(7, 7);
    input.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    press('ArrowDown');
    press('Enter');
    expect(input.value).toBe('Task [A\\]B] ');
  });

  it('replaces the rest of the current list name without consuming the next group', () => {
    bar.setLists([{ name: 'Design' }, { name: 'Home' }]);
    input.focus();
    type('Paint [Design] [Home]');
    input.setSelectionRange(9, 9);
    input.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    press('ArrowDown');
    press('Tab');
    expect(input.value).toBe('Paint [Design] [Home]');
    expect(input.selectionStart).toBe(15);
  });

  it('skips escaped closing brackets and leaves an unmatched next group intact', () => {
    bar.setLists([{ name: 'Design' }]);
    input.focus();
    type('Paint [De\\]tail] next');
    input.setSelectionRange(9, 9);
    input.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    press('ArrowDown');
    press('Tab');
    expect(input.value).toBe('Paint [Design] next');
    type('Paint [De next [Other]');
    input.setSelectionRange(9, 9);
    input.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    press('ArrowDown');
    press('Tab');
    expect(input.value).toBe('Paint [Design] next [Other]');
  });

  describe('search (VO-3)', () => {
    beforeEach(() => {
      vi.useFakeTimers();
    });

    afterEach(() => {
      vi.useRealTimers();
    });

    it('is a field that the n and / shortcuts both find, with a search-or-add placeholder', () => {
      expect(input.dataset.shortcut.split(' ').sort()).toEqual(['add', 'search']);
      expect(input.placeholder).toBe('Search or add a task');
    });

    it('reports the text once typing pauses for 150 ms, one query per word (TEC-16)', () => {
      for (const text of ['p', 'pa', 'pai', 'paint']) {
        type(text);
        vi.advanceTimersByTime(100);
      }
      expect(onSearch).not.toHaveBeenCalled();
      vi.advanceTimersByTime(50);
      expect(onSearch).toHaveBeenCalledTimes(1);
      expect(onSearch).toHaveBeenLastCalledWith('paint');
    });

    it('applies the search on Enter and never adds while Make Enter add is off', () => {
      localStorage.setItem('todos.enter-adds', 'false');
      type('paint');
      const event = press('Enter');
      expect(event.defaultPrevented).toBe(true);
      expect(onSearch).toHaveBeenCalledWith('paint');
      vi.advanceTimersByTime(500);
      expect(onSearch).toHaveBeenCalledTimes(1);
      expect(onAdd).not.toHaveBeenCalled();
    });

    it('clears the field and the search on Escape in a field with text', () => {
      type('paint');
      const event = press('Escape');
      expect(event.defaultPrevented).toBe(true);
      expect(input.value).toBe('');
      expect(onSearch).toHaveBeenLastCalledWith('');
      expect(press('Escape').defaultPrevented).toBe(false);
    });

    it('shows text set from outside without reporting it, and reports text still waiting on destroy', () => {
      bar.setText('Reset text');
      expect(input.value).toBe('Reset text');
      expect(onSearch).not.toHaveBeenCalled();
      type('abc');
      bar.destroy();
      expect(onSearch).toHaveBeenCalledWith('abc');
    });
  });

  describe('Add only creation (TSK-1)', () => {
    it('removes the filter at once when Add clears the field', async () => {
      vi.useFakeTimers();
      try {
        type('Buy paint');
        bar.element.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
        await vi.waitFor(() => expect(input.value).toBe(''));
        expect(onSearch).toHaveBeenCalledTimes(1);
        expect(onSearch).toHaveBeenLastCalledWith('');
        vi.advanceTimersByTime(500);
        expect(onSearch).toHaveBeenCalledTimes(1);
      }
      finally {
        vi.useRealTimers();
      }
    });

    it('keeps the filter and the text when adding fails', async () => {
      onAdd.mockRejectedValueOnce(new Error('quota'));
      type('Call the plumber');
      bar.element.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
      await vi.waitFor(() => expect(onAdd).toHaveBeenCalledTimes(1));
      await Promise.resolve();
      expect(input.value).toBe('Call the plumber');
      expect(onSearch).not.toHaveBeenCalledWith('');
    });
  });

  describe('add shortcut', () => {
    it('names Enter, Shift+Enter, and Alt+Enter on the field and in the Add button tooltip by default', () => {
      expect(input.getAttribute('aria-keyshortcuts')).toBe('Enter Shift+Enter Alt+Enter');
      expect(bar.element.querySelector('button[type="submit"]').title).toBe('Add (Enter, Shift+Enter, or Alt+Enter)');
    });

    it('names no adding keys for a viewer, whose field only searches (VO-14)', () => {
      bar.setViewer(true);
      expect(input.hasAttribute('aria-keyshortcuts')).toBe(false);
      input.dispatchEvent(new FocusEvent('focus'));
      expect(input.hasAttribute('aria-keyshortcuts')).toBe(false);
      bar.setViewer(false);
      expect(input.getAttribute('aria-keyshortcuts')).toBe('Enter Shift+Enter Alt+Enter');
      const viewer = createAddBar({ document, onAdd, onSearch, viewer: true });
      expect(viewer.input.hasAttribute('aria-keyshortcuts')).toBe(false);
    });

    it('names only Shift+Enter and Alt+Enter once Make Enter add is off, from the next focus', () => {
      localStorage.setItem('todos.enter-adds', 'false');
      input.dispatchEvent(new FocusEvent('focus'));
      expect(input.getAttribute('aria-keyshortcuts')).toBe('Shift+Enter Alt+Enter');
      expect(bar.element.querySelector('button[type="submit"]').title).toBe('Add (Shift+Enter or Alt+Enter)');
    });

    it('adds the trimmed description on Enter by default, clears the field, and keeps focus', async () => {
      input.focus();
      type('  Buy paint  ');
      const event = press('Enter');
      expect(event.defaultPrevented).toBe(true);
      await vi.waitFor(() => expect(input.value).toBe(''));
      expect(onAdd).toHaveBeenCalledTimes(1);
      expect(onAdd).toHaveBeenCalledWith('Buy paint', { due: null, listIds: [], recurrence: null });
      expect(onSearch).toHaveBeenLastCalledWith('');
      expect(document.activeElement).toBe(input);
    });

    it('reads the stored choice on each Enter, so a change in Settings applies without a reload', async () => {
      type('Buy paint');
      localStorage.setItem('todos.enter-adds', 'false');
      press('Enter');
      expect(onAdd).not.toHaveBeenCalled();
      localStorage.setItem('todos.enter-adds', 'true');
      press('Enter');
      await vi.waitFor(() => expect(onAdd).toHaveBeenCalledTimes(1));
    });

    it('applies the search on Enter for a viewer and in a field without a description', () => {
      type('   ');
      expect(press('Enter').defaultPrevented).toBe(true);
      bar.setViewer(true);
      type('paint');
      expect(press('Enter').defaultPrevented).toBe(true);
      expect(onSearch).toHaveBeenLastCalledWith('paint');
      expect(onAdd).not.toHaveBeenCalled();
      expect(input.value).toBe('paint');
    });

    it('uses the storage it is given for the choice', async () => {
      const stored = new Map([['todos.enter-adds', 'false']]);
      const own = createAddBar({ document, onAdd, onSearch, getStorage: () => ({ getItem: (key) => stored.get(key) ?? null }) });
      document.body.append(own.element);
      own.input.value = 'Buy paint';
      own.input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }));
      expect(own.input.getAttribute('aria-keyshortcuts')).toBe('Shift+Enter Alt+Enter');
      expect(onAdd).not.toHaveBeenCalled();
    });

    it.each([['Shift+Enter', { shiftKey: true }], ['Alt+Enter', { altKey: true }]])(
      'adds the trimmed description on %s, clears the field, and keeps focus', async (_name, modifiers) => {
        input.focus();
        type('  Buy paint  ');
        const event = press('Enter', modifiers);
        expect(event.defaultPrevented).toBe(true);
        await vi.waitFor(() => expect(input.value).toBe(''));
        expect(onAdd).toHaveBeenCalledTimes(1);
        expect(onAdd).toHaveBeenCalledWith('Buy paint', { due: null, listIds: [], recurrence: null });
        expect(onSearch).toHaveBeenLastCalledWith('');
        expect(document.activeElement).toBe(input);
      });

    it('adds once when Shift+Enter repeats before the first add settles', async () => {
      let finish;
      onAdd.mockImplementationOnce(() => new Promise((resolve) => {
        finish = resolve;
      }));
      type('Buy paint');
      press('Enter', { shiftKey: true });
      press('Enter', { shiftKey: true });
      finish();
      await vi.waitFor(() => expect(input.value).toBe(''));
      expect(onAdd).toHaveBeenCalledTimes(1);
    });

    it('ignores Shift+Enter in an empty field, while composing, and for a viewer', () => {
      expect(press('Enter', { shiftKey: true }).defaultPrevented).toBe(true);
      type('Buy paint');
      input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', shiftKey: true, isComposing: true, bubbles: true, cancelable: true }));
      bar.setViewer(true);
      press('Enter', { shiftKey: true });
      expect(onAdd).not.toHaveBeenCalled();
      expect(input.value).toBe('Buy paint');
    });

    it('keeps the text when adding with Shift+Enter fails', async () => {
      onAdd.mockRejectedValueOnce(new Error('quota'));
      type('Call the plumber');
      press('Enter', { shiftKey: true });
      await vi.waitFor(() => expect(onAdd).toHaveBeenCalledTimes(1));
      await Promise.resolve();
      expect(input.value).toBe('Call the plumber');
    });
  });

  describe('Add anyway', () => {
    const label = () => bar.element.querySelector('button[type="submit"]').textContent.trim();

    it('reads Add anyway on an exact match that ignores case and surrounding spaces', () => {
      bar.setKnown(new Set(['buy paint']));
      type('paint');
      expect(label()).toBe('Add');
      type('  BUY Paint ');
      expect(label()).toBe('Add anyway');
      type('');
      expect(label()).toBe('Add');
    });

    it('checks the typed text again when the known tasks change', () => {
      type('buy paint');
      expect(label()).toBe('Add');
      bar.setKnown(new Set(['buy paint']));
      expect(label()).toBe('Add anyway');
    });

    it('still adds on an exact match', async () => {
      bar.setKnown(new Set(['buy paint']));
      type('Buy paint');
      bar.element.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
      await vi.waitFor(() => expect(onAdd).toHaveBeenCalledWith('Buy paint', { due: null, listIds: [], recurrence: null }));
    });
  });

  describe('typed syntax', () => {
    // Monday, November 16, 2026, at 10:00 local time.
    const NOW = new Date(2026, 10, 16, 10, 0);
    const HOME = { id: 'home', name: 'Home' };
    const preview = () => bar.element.querySelector('.add-bar__preview');

    beforeEach(() => {
      document.body.innerHTML = '';
      bar = createAddBar({ document, onAdd, onSearch, now: () => NOW });
      bar.setLists([HOME, { id: 'work', name: 'Work' }]);
      document.body.append(bar.element);
      input = bar.input;
    });

    it('previews the due time and lists under the field, which describes the field', () => {
      expect(preview().hidden).toBe(true);
      expect(input.getAttribute('aria-describedby').split(' ')).toContain(preview().id);
      type('Buy paint [due: tomorrow 18:00] [Home]');
      expect(preview().hidden).toBe(false);
      expect(preview().textContent).toBe('Due tomorrow 18:00 · List: Home');
      type('Buy paint');
      expect(preview().hidden).toBe(true);
      expect(preview().textContent).toBe('');
    });

    it('updates the preview when the lists change, and hides it for a viewer', () => {
      type('Dust [garage]');
      expect(preview().hidden).toBe(true);
      bar.setLists([{ id: 'garage', name: 'Garage' }]);
      expect(preview().textContent).toBe('List: Garage');
      bar.setViewer(true);
      expect(preview().hidden).toBe(true);
    });

    it('adds the parsed description, due time, and lists, while search keeps the raw text', async () => {
      vi.useFakeTimers();
      type('Buy paint [due: tomorrow 18:00] [Home]');
      vi.advanceTimersByTime(150);
      vi.useRealTimers();
      expect(onSearch).toHaveBeenLastCalledWith('Buy paint [due: tomorrow 18:00] [Home]');
      bar.element.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
      await vi.waitFor(() => expect(input.value).toBe(''));
      expect(onAdd).toHaveBeenCalledWith('Buy paint', { due: new Date(2026, 10, 17, 18, 0).toISOString(), listIds: ['home'], recurrence: null });
      expect(preview().hidden).toBe(true);
    });

    it('reads Add anyway when the parsed description is a known task', () => {
      bar.setKnown(new Set(['buy paint']));
      type('Buy paint [due: tomorrow] [Home]');
      expect(bar.element.querySelector('button[type="submit"]').textContent.trim()).toBe('Add anyway');
    });

    it('previews a repeat, with its end, beside the lists', () => {
      type('Water [repeat: every 2 weeks]');
      expect(preview().textContent).toBe('Repeats every 2 weeks');
      type('Water [repeat: weekly until 2027-03-01]');
      expect(preview().textContent).toBe('Repeats weekly until Mar 1, 2027');
      type('Water [repeat: monthly for 12 times] [Home]');
      expect(preview().textContent).toBe('Repeats monthly for 12 times · List: Home');
      type('Water [repeat: every 2 weeks from 2027-01-04 until 2027-06-30]');
      expect(preview().textContent).toBe('Repeats every 2 weeks from Jan 4, 2027 until Jun 30, 2027');
    });

    it('warns under the preview for each tag it leaves as text, and names the conflict of a due time with a repeat', () => {
      type('Pay [due: soon] [Home]');
      const lines = [...preview().querySelectorAll('.add-bar__line')].map((line) => line.textContent);
      expect(lines).toEqual(['List: Home', 'Can’t read “[due: soon]”']);
      expect(preview().hidden).toBe(false);
      type('Pay [due: soon]');
      expect(preview().textContent).toBe('Can’t read “[due: soon]”');
      type('Pay [repeat: weekly] [due: tomorrow]');
      expect([...preview().querySelectorAll('.add-bar__line')].map((line) => line.textContent))
        .toEqual(['Repeats weekly', 'Can’t read “[due: tomorrow]”: a repeating task has no due time']);
    });

    it('adds the recurrence with the tagged lists, and no due time', async () => {
      type('Water plants [repeat: every 2 weeks from 2027-01-04] [Home]');
      bar.element.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
      await vi.waitFor(() => expect(input.value).toBe(''));
      expect(onAdd).toHaveBeenCalledWith('Water plants', {
        due: null, listIds: ['home'],
        recurrence: { unit: 'week', interval: 2, startDate: '2027-01-04', endDate: null, endCount: null },
      });
    });

    it('shows one warning toast naming each tag left as text, and still adds the task', async () => {
      const toaster = { show: vi.fn() };
      bar = createAddBar({ document, onAdd, onSearch, toaster, now: () => NOW });
      bar.setLists([HOME]);
      input = bar.input;
      type('Pay [due: soon] [repeat: sometimes] [Home]');
      bar.element.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
      await vi.waitFor(() => expect(input.value).toBe(''));
      expect(onAdd).toHaveBeenCalledWith('Pay [due: soon] [repeat: sometimes]', { due: null, listIds: ['home'], recurrence: null });
      expect(toaster.show).toHaveBeenCalledTimes(1);
      expect(toaster.show).toHaveBeenCalledWith('Left as text: “[due: soon]”, “[repeat: sometimes]”');
    });

    it('shows no toast without a warning, and none when the add fails', async () => {
      const toaster = { show: vi.fn() };
      onAdd.mockRejectedValueOnce(new Error('no'));
      bar = createAddBar({ document, onAdd, onSearch, toaster, now: () => NOW });
      input = bar.input;
      type('Pay [due: soon]');
      bar.element.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
      await vi.waitFor(() => expect(onAdd).toHaveBeenCalled());
      await Promise.resolve();
      expect(toaster.show).not.toHaveBeenCalled();
      type('Pay [due: tomorrow]');
      bar.element.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
      await vi.waitFor(() => expect(input.value).toBe(''));
      expect(toaster.show).not.toHaveBeenCalled();
    });

    it('shows text set from outside in the preview', () => {
      bar.setText('Call [due: 6 pm]');
      expect(preview().textContent).toBe('Due today 18:00');
    });
  });

  describe('tag suggestions (TSK-14)', () => {
    // Monday, November 16, 2026, at 10:00 local time.
    const NOW = new Date(2026, 10, 16, 10, 0);
    const labels = () => [...bar.element.querySelectorAll('[role="option"]')].map((item) => item.textContent);
    const pick = (label) => [...bar.element.querySelectorAll('[role="option"]')].find((item) => item.textContent === label).click();
    const listbox = () => bar.element.querySelector('[role="listbox"]');

    beforeEach(() => {
      document.body.innerHTML = '';
      bar = createAddBar({ document, onAdd, onSearch, now: () => NOW });
      bar.setLists([{ id: 'home', name: 'Home' }, { id: 'work', name: 'Work' }, { id: 'shared', name: 'Shared', role: 'viewer' }]);
      document.body.append(bar.element);
      input = bar.input;
      input.focus();
    });

    it('lists the addable lists first, then the keywords, filtered by the typed text', () => {
      type('[');
      expect(labels()).toEqual(['Home', 'Work', 'due:', 'repeat:', 'list:']);
      type('[d');
      expect(labels()).toEqual(['due:']);
      type('[R');
      expect(labels()).toEqual(['Work', 'repeat:']);
      type('[rep');
      expect(labels()).toEqual(['repeat:']);
      type('[ho');
      expect(labels()).toEqual(['Home']);
      type('[x');
      expect(listbox().hidden).toBe(true);
    });

    it('writes a keyword after the bracket, keeps the caret there, and keeps the options open', () => {
      type('Pay [du');
      pick('due:');
      expect(input.value).toBe('Pay [due: ');
      expect(input.selectionStart).toBe(10);
      expect(document.activeElement).toBe(input);
      expect(labels()).toEqual(['today', 'tomorrow', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday']);
      type('[');
      pick('repeat:');
      expect(input.value).toBe('[repeat: ');
      expect(labels()).toEqual(['daily', 'weekly', 'monthly', 'yearly', 'every 2 weeks', 'every 2 weeks from', 'every month until', 'every year']);
      expect(onAdd).not.toHaveBeenCalled();
    });

    it('keeps the active suggestion when a list update leaves the suggestions as they are', () => {
      type('Pay [d');
      press('ArrowDown');
      bar.setLists([{ id: 'home', name: 'Home' }, { id: 'work', name: 'Work' }]);
      press('Enter');
      expect(input.value).toBe('Pay [due: ');
      expect(onAdd).not.toHaveBeenCalled();
    });

    it('replaces the rest of a closed tag and keeps its closing bracket when a keyword is chosen', () => {
      type('Pay [du] now');
      input.setSelectionRange(7, 7);
      input.dispatchEvent(new MouseEvent('click', { bubbles: true }));
      pick('due:');
      expect(input.value).toBe('Pay [due: ] now');
      expect(input.selectionStart).toBe(10);
      expect(labels()).toContain('tomorrow');
    });

    it('filters due and repeat values by the typed text, with or without a space after the colon', () => {
      type('[due: to');
      expect(labels()).toEqual(['today', 'tomorrow']);
      type('[DUE:fr');
      expect(labels()).toEqual(['friday']);
      type('[due: tomorrow 9am');
      expect(listbox().hidden).toBe(true);
      type('[repeat: every ');
      expect(labels()).toEqual(['every 2 weeks', 'every 2 weeks from', 'every month until', 'every year']);
      type('[repeat: every 2');
      expect(labels()).toEqual(['every 2 weeks', 'every 2 weeks from']);
      type('[repeat: weekly ');
      expect(listbox().hidden).toBe(true);
    });

    it('writes a chosen value with its closing bracket and moves on, like a chosen list', () => {
      type('Pay [due: fr');
      press('ArrowDown');
      press('Enter');
      expect(input.value).toBe('Pay [due: friday] ');
      expect(input.selectionStart).toBe(18);
      expect(listbox().hidden).toBe(true);
      expect(onAdd).not.toHaveBeenCalled();
      type('Water [repeat: ev');
      pick('every 2 weeks');
      expect(input.value).toBe('Water [repeat: every 2 weeks] ');
    });

    it('leaves a repeat rule that needs a date open for the date', () => {
      type('Water [repeat: every 2 weeks f');
      pick('every 2 weeks from');
      expect(input.value).toBe('Water [repeat: every 2 weeks from ');
      expect(input.selectionStart).toBe(input.value.length);
      expect(listbox().hidden).toBe(true);
      type(`${input.value}2027-01-04]`);
      expect(parseQuickAdd(input.value, { now: NOW }).recurrence).toMatchObject({ unit: 'week', interval: 2, startDate: '2027-01-04' });
      type('[repeat: every month u');
      pick('every month until');
      expect(input.value).toBe('[repeat: every month until ');
    });

    it('writes only text the parser reads back', () => {
      for (const [keyword, opens] of [['due: ', false], ['repeat: ', true]]) {
        type(`Task [${keyword}`);
        for (const label of labels()) {
          type(`Task [${keyword}`);
          pick(label);
          const text = /(from|until) $/.test(input.value) ? `${input.value}2027-01-04]` : input.value;
          const parsed = parseQuickAdd(text, { now: NOW });
          expect(parsed.warnings, `${keyword}${label}`).toEqual([]);
          expect(parsed.description, `${keyword}${label}`).toBe('Task');
          expect(Boolean(opens ? parsed.recurrence : parsed.due), `${keyword}${label}`).toBe(true);
        }
      }
    });

    it('chooses a list under the list keyword, and keeps the keyword suggestion for a list', () => {
      type('[l');
      expect(labels()).toEqual(['list:']);
      pick('list:');
      expect(input.value).toBe('[list: ');
      expect(labels()).toEqual(['Home', 'Work']);
      type('[list: wo');
      press('ArrowDown');
      press('Tab');
      expect(input.value).toBe('[Work] ');
      expect(parseQuickAdd(`Task ${input.value}`, { now: NOW, lists: [{ id: 'work', name: 'Work' }] }).lists).toHaveLength(1);
    });

    it('opens nothing for an escaped bracket, a viewer, or after Escape, and Escape then clears as before', () => {
      type('\\[due: ');
      expect(input.getAttribute('aria-expanded')).toBe('false');
      type('Pay [due: ');
      expect(input.getAttribute('aria-expanded')).toBe('true');
      press('Escape');
      expect(input.value).toBe('Pay [due: ');
      expect(input.getAttribute('aria-expanded')).toBe('false');
      press('Escape');
      expect(input.value).toBe('');
      bar.setViewer(true);
      type('[due: ');
      expect(input.getAttribute('aria-expanded')).toBe('false');
    });

    it('names the suggestions with the same words as the parser', () => {
      expect(suggestTags('[due: ', 6, { now: NOW }).options.map((option) => option.text)).toEqual(
        ['[due: today]', '[due: tomorrow]', '[due: wednesday]', '[due: thursday]', '[due: friday]', '[due: saturday]', '[due: sunday]']);
      expect(suggestTags('[', 1, { now: NOW }).options.map((option) => option.kind)).toEqual(['keyword', 'keyword', 'keyword']);
      expect(suggestTags('Pay [due', 5, { now: NOW }).start).toBe(4);
      expect(suggestTags('Pay \\[due', 9, { now: NOW })).toBeNull();
      expect(suggestTags('Pay', 3, { now: NOW })).toBeNull();
    });
  });

  describe('viewer mode (VO-14)', () => {
    it('shows a Search tasks field without an Add button, and ignores a submit', () => {
      bar.setViewer(true);
      expect(input.placeholder).toBe('Search tasks');
      expect(bar.element.querySelector('label').textContent).toBe('Search tasks');
      expect(bar.element.querySelector('button[type="submit"]').hidden).toBe(true);
      type('Buy paint');
      bar.element.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
      expect(onAdd).not.toHaveBeenCalled();
      bar.setViewer(false);
      expect(bar.element.querySelector('button[type="submit"]').hidden).toBe(false);
      expect(input.placeholder).toBe('Search or add a task');
    });

    it('keeps the suggestions, the active option, and the due picker while the role stays the same', () => {
      const picker = bar.element.querySelector('.due-picker');
      input.focus();
      type('Pay [due:');
      press('ArrowDown');
      const active = input.getAttribute('aria-activedescendant');
      expect(active).toBeTruthy();
      expect(picker.hidden).toBe(false);
      // A list view repeats the role on every render, also right after its search ran.
      bar.setViewer(false);
      expect(input.getAttribute('aria-expanded')).toBe('true');
      expect(input.getAttribute('aria-activedescendant')).toBe(active);
      expect(picker.hidden).toBe(false);
      bar.setViewer(true);
      expect(input.getAttribute('aria-expanded')).toBe('false');
      expect(picker.hidden).toBe(true);
    });

    it('starts in viewer mode when created for a viewer', () => {
      document.body.innerHTML = '';
      const viewer = createAddBar({ document, onAdd, onSearch, viewer: true });
      expect(viewer.input.placeholder).toBe('Search tasks');
    });
  });
});

describe('createAddHint', () => {
  it('names the description that Add creates, without the typed syntax', () => {
    const hint = createAddHint({ document, describe: (text) => text.replace(' tomorrow', '') });
    expect(hint.update({ text: 'Buy paint tomorrow', shown: 2, viewer: false })).toBe(false);
    expect(hint.element.textContent).toBe('Add creates a new task “Buy paint”.');
  });
});

describe('newTaskInput', () => {
  it('sets only the description for a plain add', () => {
    expect(newTaskInput('Pay', { due: null, recurrence: null })).toEqual({ description: 'Pay' });
  });

  it('sets the due time', () => {
    expect(newTaskInput('Pay', { due: '2026-11-17', recurrence: null })).toEqual({ description: 'Pay', 'due-time': '2026-11-17' });
  });

  it('sets the recurrence rules in the browser timezone, from the local midnight of the start date, with no due time', () => {
    const zone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    expect(newTaskInput('Water', { due: null, recurrence: { unit: 'week', interval: 2, startDate: '2027-01-04', endDate: '2027-06-30', endCount: null } })).toEqual({
      description: 'Water',
      'lifecycle-rules': {
        'recurrence-unit': 'week', 'recurrence-interval': 2, 'recurrence-end-date': '2027-06-30',
        timezone: zone, 'start-time': new Date(2027, 0, 4).toISOString(),
      },
    });
    expect(newTaskInput('Water', { due: null, recurrence: { unit: 'day', interval: 1, startDate: null, endDate: null, endCount: 3 } }))
      .toEqual({ description: 'Water', 'lifecycle-rules': { 'recurrence-unit': 'day', 'recurrence-interval': 1, 'recurrence-end-count': 3, timezone: zone } });
  });
});

/** A recognition that a test drives by hand: it records its settings and calls, and says only what the test makes it say. */
class FakeRecognition {
  static instances = [];

  static startError = null;

  /** Whether `stop` and `abort` leave the end to the test, as a real engine does, which finalizes what it heard first. */
  static deferEnd = false;

  constructor() {
    this.stopCalls = 0;
    this.abortCalls = 0;
    this.startCalls = 0;
    FakeRecognition.instances.push(this);
  }

  start() {
    if (FakeRecognition.startError) {
      throw FakeRecognition.startError;
    }
    this.startCalls += 1;
  }

  stop() {
    this.stopCalls += 1;
    if (!FakeRecognition.deferEnd) {
      this.end();
    }
  }

  abort() {
    this.abortCalls += 1;
    if (!FakeRecognition.deferEnd) {
      this.end();
    }
  }

  /** Report what is heard so far: one `{transcript, isFinal}` per result. */
  say(...heard) {
    const results = heard.map(({ transcript, isFinal }) => Object.assign([{ transcript }], { isFinal }));
    this.onresult?.({ resultIndex: 0, results });
  }

  fail(error) {
    this.onerror?.({ error });
  }

  end() {
    this.onend?.();
  }
}

describe('createAddBar voice input (VOI-9 to VOI-12)', () => {
  let onAdd;
  let onSearch;
  let toaster;
  let env;
  let permission;
  let queries;
  let bar;

  /** A window-like target with speech recognition, a connection, and a microphone permission the test can change. */
  function makeEnv({ recognition = FakeRecognition, secure = true, online = true, language = 'en-GB' } = {}) {
    const target = new EventTarget();
    permission = Object.assign(new EventTarget(), { state: 'prompt' });
    queries = 0;
    return Object.assign(target, {
      SpeechRecognition: recognition,
      isSecureContext: secure,
      navigator: {
        onLine: online,
        language,
        permissions: {
          query: async () => {
            queries += 1;
            return permission;
          },
        },
      },
    });
  }

  function make(options = {}) {
    document.body.innerHTML = '';
    bar = createAddBar({ document, onAdd, onSearch, toaster, voiceEnv: env, ...options });
    document.body.append(bar.element);
    return bar;
  }

  const mic = () => bar.element.querySelector('.add-bar__mic');
  const recognition = () => FakeRecognition.instances.at(-1);
  const polite = () => document.querySelector('[data-live-region="polite"]')?.textContent;
  const flush = () => new Promise((resolve) => setTimeout(resolve, 0));

  beforeEach(() => {
    localStorage.clear();
    FakeRecognition.instances = [];
    FakeRecognition.startError = null;
    FakeRecognition.deferEnd = false;
    onAdd = vi.fn(async () => {});
    onSearch = vi.fn();
    toaster = { show: vi.fn() };
    env = makeEnv();
    writeVoiceEnabled(true);
  });

  afterEach(() => {
    bar?.destroy();
    document.body.innerHTML = '';
  });

  describe('visibility', () => {
    it('shows no microphone while voice input is off, whatever the browser offers', () => {
      localStorage.clear();
      make();
      expect(mic()).toBeNull();
      expect(bar.element.querySelector('.add-bar__field--voice')).toBeNull();
      expect(queries).toBe(0);
    });

    it('shows a toggle at the trailing edge of the field while voice input is on and available', () => {
      make();
      const button = mic();
      expect(button).not.toBeNull();
      expect(button.closest('.add-bar__field')).toBe(bar.element.querySelector('.add-bar__field'));
      expect(button.closest('.add-bar__field').classList.contains('add-bar__field--voice')).toBe(true);
      expect(button.type).toBe('button');
      expect(button.classList.contains('icon-button')).toBe(true);
      expect(button.getAttribute('aria-label')).toBe('Start voice input');
      expect(button.getAttribute('aria-pressed')).toBe('false');
      expect(button.querySelector('svg use').getAttribute('href')).toMatch(/icons\.svg#mic$/);
    });

    it('keeps the Add button the submit button of the form', () => {
      make();
      expect(bar.element.querySelector('button[type="submit"]').textContent.trim()).toBe('Add');
      expect(bar.element.querySelector('button[type="submit"]')).not.toBe(mic());
    });

    it.each([
      ['no speech recognition', () => makeEnv({ recognition: null })],
      ['an insecure page', () => makeEnv({ secure: false })],
      ['no connection', () => makeEnv({ online: false })],
    ])('shows no microphone with %s', (_name, build) => {
      env = build();
      make();
      expect(mic()).toBeNull();
    });

    it('hides the microphone at once when the connection drops, and shows it again when it returns', () => {
      make();
      expect(mic()).not.toBeNull();
      env.navigator.onLine = false;
      env.dispatchEvent(new Event('offline'));
      expect(mic()).toBeNull();
      expect(bar.element.querySelector('.add-bar__field--voice')).toBeNull();
      env.navigator.onLine = true;
      env.dispatchEvent(new Event('online'));
      expect(mic()).not.toBeNull();
    });

    it('hides the microphone when the permission is denied, and shows it when it is allowed again', async () => {
      make();
      await flush();
      permission.state = 'denied';
      permission.dispatchEvent(new Event('change'));
      expect(mic()).toBeNull();
      permission.state = 'granted';
      permission.dispatchEvent(new Event('change'));
      expect(mic()).not.toBeNull();
    });

    it('follows the setting at once when another tab changes it', () => {
      localStorage.clear();
      make();
      expect(mic()).toBeNull();
      writeVoiceEnabled(true);
      env.dispatchEvent(Object.assign(new Event('storage'), { key: 'todos.voice.enabled' }));
      expect(mic()).not.toBeNull();
      writeVoiceEnabled(false);
      env.dispatchEvent(Object.assign(new Event('storage'), { key: 'todos.voice.enabled' }));
      expect(mic()).toBeNull();
    });

    it('reads the setting again when the field takes the focus', () => {
      localStorage.clear();
      make();
      writeVoiceEnabled(true);
      bar.input.dispatchEvent(new Event('focus'));
      expect(mic()).not.toBeNull();
    });

    it('shows the microphone to a viewer, who can search by voice (VO-14)', () => {
      make({ viewer: true });
      expect(mic()).not.toBeNull();
      bar.setViewer(false);
      expect(mic()).not.toBeNull();
    });
  });

  describe('listening', () => {
    it('starts one utterance with interim results in the voice language', () => {
      writeVoiceLanguage('nl-BE');
      make();
      mic().click();
      const heard = recognition();
      expect(FakeRecognition.instances).toHaveLength(1);
      expect(heard.startCalls).toBe(1);
      expect(heard.continuous).toBe(false);
      expect(heard.interimResults).toBe(true);
      expect(heard.lang).toBe('nl-BE');
    });

    it('falls back to the browser language', () => {
      make();
      mic().click();
      expect(recognition().lang).toBe('en-GB');
    });

    it('shows a pressed toggle named Stop voice input, and announces the start politely', async () => {
      make();
      mic().click();
      expect(mic().getAttribute('aria-pressed')).toBe('true');
      expect(mic().getAttribute('aria-label')).toBe('Stop voice input');
      await vi.waitFor(() => expect(polite()).toBe('Listening.'));
      expect(document.querySelector('[data-live-region="polite"]').getAttribute('aria-live')).toBe('polite');
    });

    it('stops with a second click, and announces the end politely', async () => {
      make();
      mic().click();
      mic().click();
      expect(recognition().stopCalls).toBe(1);
      expect(mic().getAttribute('aria-pressed')).toBe('false');
      expect(mic().getAttribute('aria-label')).toBe('Start voice input');
      await vi.waitFor(() => expect(polite()).toBe('Stopped listening.'));
    });

    it('stops with Escape, keeps the dictated text, and does not clear the field', () => {
      make();
      bar.input.focus();
      mic().click();
      recognition().say({ transcript: 'buy paint', isFinal: false });
      const escape = new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true });
      bar.input.dispatchEvent(escape);
      expect(recognition().stopCalls).toBe(1);
      expect(escape.defaultPrevented).toBe(true);
      expect(bar.input.value).toBe('buy paint');
      expect(mic().getAttribute('aria-pressed')).toBe('false');
      bar.input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
      expect(bar.input.value).toBe('');
    });

    it('stops with Escape from the microphone button too', () => {
      make();
      mic().focus();
      mic().click();
      mic().dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
      expect(recognition().stopCalls).toBe(1);
    });

    it('returns the focus to the field when listening ends, with the caret at the end', () => {
      make();
      mic().focus();
      mic().click();
      recognition().say({ transcript: 'buy paint', isFinal: true });
      recognition().end();
      expect(document.activeElement).toBe(bar.input);
      expect(bar.input.selectionStart).toBe('buy paint'.length);
    });

    it('aborts when the user types while listening, so a trailing result never overwrites the typing or moves the caret', () => {
      FakeRecognition.deferEnd = true;
      make();
      bar.input.focus();
      mic().click();
      recognition().say({ transcript: 'buy pa', isFinal: false });
      bar.input.value = 'typed';
      bar.input.setSelectionRange(2, 2);
      bar.input.dispatchEvent(new Event('input', { bubbles: true }));
      expect(recognition().abortCalls).toBe(1);
      expect(mic().getAttribute('aria-pressed')).toBe('false');
      recognition().say({ transcript: 'buy paint', isFinal: true });
      recognition().end();
      expect(bar.input.value).toBe('typed');
      expect(bar.input.selectionStart).toBe(2);
    });

    it('aborts when Add is pressed while listening, so a trailing result never refills the cleared field', async () => {
      FakeRecognition.deferEnd = true;
      make();
      mic().click();
      recognition().say({ transcript: 'buy paint', isFinal: false });
      bar.element.querySelector('button[type="submit"]').click();
      await vi.waitFor(() => expect(onAdd).toHaveBeenCalledTimes(1));
      await vi.waitFor(() => expect(bar.input.value).toBe(''));
      expect(recognition().abortCalls).toBe(1);
      expect(mic().getAttribute('aria-pressed')).toBe('false');
      recognition().say({ transcript: 'buy paint', isFinal: true });
      recognition().end();
      expect(bar.input.value).toBe('');
      expect(mic().getAttribute('aria-pressed')).toBe('false');
    });

    it('aborts when Enter adds while listening', async () => {
      FakeRecognition.deferEnd = true;
      make();
      mic().click();
      recognition().say({ transcript: 'buy paint', isFinal: false });
      bar.input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }));
      await vi.waitFor(() => expect(bar.input.value).toBe(''));
      expect(recognition().abortCalls).toBe(1);
      recognition().say({ transcript: 'buy paint', isFinal: true });
      expect(bar.input.value).toBe('');
    });

    it('keeps listening when Add is pressed with nothing to add', () => {
      make();
      mic().click();
      bar.element.querySelector('button[type="submit"]').click();
      expect(recognition().abortCalls).toBe(0);
      expect(mic().getAttribute('aria-pressed')).toBe('true');
    });

    it('aborts when the text is set from outside while listening, so a trailing result never overwrites a Reset', () => {
      FakeRecognition.deferEnd = true;
      make();
      mic().click();
      recognition().say({ transcript: 'buy', isFinal: false });
      bar.setText('other');
      expect(recognition().abortCalls).toBe(1);
      expect(mic().getAttribute('aria-pressed')).toBe('false');
      recognition().say({ transcript: 'buy paint', isFinal: true });
      recognition().end();
      expect(bar.input.value).toBe('other');
    });

    it('keeps listening when the view sets the text it already shows', () => {
      make();
      mic().click();
      recognition().say({ transcript: 'buy', isFinal: false });
      bar.setText('buy');
      expect(recognition().abortCalls).toBe(0);
      expect(mic().getAttribute('aria-pressed')).toBe('true');
    });

    it('stops when the view closes, without taking the focus', () => {
      make();
      const other = document.body.appendChild(document.createElement('button'));
      mic().click();
      other.focus();
      const heard = recognition();
      bar.destroy();
      expect(heard.abortCalls + heard.stopCalls).toBe(1);
      expect(document.activeElement).toBe(other);
    });

    it('stops when the page is hidden', () => {
      make();
      mic().click();
      Object.defineProperty(document, 'hidden', { configurable: true, get: () => true });
      try {
        document.dispatchEvent(new Event('visibilitychange'));
        expect(recognition().stopCalls).toBe(1);
      }
      finally {
        delete document.hidden;
      }
    });

    it('stops when voice input turns off or becomes unavailable, and removes the microphone', () => {
      make();
      mic().click();
      env.navigator.onLine = false;
      env.dispatchEvent(new Event('offline'));
      expect(recognition().abortCalls + recognition().stopCalls).toBe(1);
      expect(mic()).toBeNull();
    });

    it('stays idle when the browser refuses to start', () => {
      FakeRecognition.startError = new DOMException('already started', 'InvalidStateError');
      make();
      mic().click();
      expect(mic().getAttribute('aria-pressed')).toBe('false');
      expect(toaster.show).not.toHaveBeenCalled();
    });
  });

  describe('dictated text', () => {
    it('streams interim text into an empty field', () => {
      make();
      mic().click();
      recognition().say({ transcript: 'buy pai', isFinal: false });
      expect(bar.input.value).toBe('buy pai');
      recognition().say({ transcript: 'buy paint', isFinal: false });
      expect(bar.input.value).toBe('buy paint');
    });

    it('puts the speech after the existing text, separated by one space, and replaces it as it grows', () => {
      make({ text: 'Call Sam ' });
      mic().click();
      recognition().say({ transcript: ' tomorrow', isFinal: false });
      expect(bar.input.value).toBe('Call Sam tomorrow');
      recognition().say({ transcript: ' tomorrow at noon', isFinal: false });
      expect(bar.input.value).toBe('Call Sam tomorrow at noon');
    });

    it('joins several results of one utterance', () => {
      make();
      mic().click();
      recognition().say({ transcript: 'buy paint', isFinal: true }, { transcript: ' and brushes', isFinal: false });
      expect(bar.input.value).toBe('buy paint and brushes');
    });

    it('drops one trailing period from the final text only', () => {
      make();
      mic().click();
      recognition().say({ transcript: 'buy paint.', isFinal: false });
      expect(bar.input.value).toBe('buy paint.');
      recognition().say({ transcript: 'buy paint.', isFinal: true });
      expect(bar.input.value).toBe('buy paint');
      recognition().end();
      mic().click();
      recognition().say({ transcript: 'wait...', isFinal: true });
      expect(bar.input.value).toBe('buy paint wait..');
    });

    it('stops at 500 characters', () => {
      make({ text: 'a'.repeat(495) });
      mic().click();
      recognition().say({ transcript: 'bbbbbbbbbb', isFinal: true });
      expect(bar.input.value).toHaveLength(500);
      expect(bar.input.value.endsWith(' bbbb')).toBe(true);
      expect(bar.element.querySelector('.add-bar__counter').textContent).toBe('500 / 500');
    });

    it('searches and previews like typed text, once the speech pauses', async () => {
      make({ text: 'Pay [due: tomorrow]' });
      expect(bar.element.querySelector('.add-bar__preview').textContent).toContain('Due');
      mic().click();
      recognition().say({ transcript: 'rent', isFinal: false });
      expect(bar.input.value).toBe('Pay [due: tomorrow] rent');
      expect(bar.element.querySelector('.add-bar__preview').textContent).toContain('Due');
      expect(onSearch).not.toHaveBeenCalled();
      await vi.waitFor(() => expect(onSearch).toHaveBeenCalledWith('Pay [due: tomorrow] rent'));
      expect(onSearch).toHaveBeenCalledTimes(1);
    });

    it('never adds a task, not even for a final result or when listening ends', async () => {
      make();
      mic().click();
      recognition().say({ transcript: 'buy paint', isFinal: true });
      recognition().end();
      await flush();
      expect(onAdd).not.toHaveBeenCalled();
      expect(bar.input.value).toBe('buy paint');
    });

    it('adds the dictated task only when Add is pressed, as for typed text', async () => {
      make();
      mic().click();
      recognition().say({ transcript: 'buy paint.', isFinal: true });
      recognition().end();
      bar.element.querySelector('button[type="submit"]').click();
      await vi.waitFor(() => expect(onAdd).toHaveBeenCalledTimes(1));
      expect(onAdd).toHaveBeenCalledWith('buy paint', { due: null, listIds: [], recurrence: null });
    });

    it('keeps interim text raw and converts final English clauses into editable tags with preview', () => {
      const now = new Date(2026, 10, 16, 10, 0);
      make({ now: () => now });
      bar.setLists([{ id: 'home', name: 'Home' }]);
      mic().click();
      recognition().say({ transcript: 'Water plants list home due tomorrow at 9 a.m.', isFinal: false });
      expect(bar.input.value).toBe('Water plants list home due tomorrow at 9 a.m.');
      recognition().say({ transcript: 'Water plants list home due tomorrow at 9 a.m.', isFinal: true });
      recognition().end();
      expect(bar.input.value).toBe('Water plants [Home] [due: tomorrow 9am]');
      expect(bar.element.querySelector('.add-bar__preview').textContent).toBe('Due tomorrow 09:00 · List: Home');
    });

    it('keeps final dictation raw for non-English languages and for a viewer', () => {
      writeVoiceLanguage('nl-BE');
      make();
      bar.setLists([{ id: 'home', name: 'Home' }]);
      mic().click();
      recognition().say({ transcript: 'Water plants list home due tomorrow at 9 a.m.', isFinal: true });
      recognition().end();
      expect(bar.input.value).toBe('Water plants list home due tomorrow at 9 a.m');

      writeVoiceLanguage('en-US');
      make({ viewer: true });
      bar.setLists([{ id: 'home', name: 'Home' }]);
      mic().click();
      recognition().say({ transcript: 'Water plants list home due tomorrow.', isFinal: true });
      recognition().end();
      expect(bar.input.value).toBe('Water plants list home due tomorrow');
    });

    it('converts only the new final utterance after existing field text', () => {
      make({ text: 'Water plants list home' });
      bar.setLists([{ id: 'home', name: 'Home' }]);
      mic().click();
      recognition().say({ transcript: 'due tomorrow at 9 a.m.', isFinal: true });
      recognition().end();
      expect(bar.input.value).toBe('Water plants list home [due: tomorrow 9am]');
    });
  });

  describe('errors', () => {
    it.each(['not-allowed', 'service-not-allowed'])('shows a toast for %s and checks the availability again', async (error) => {
      make();
      await flush();
      const before = queries;
      mic().click();
      permission.state = 'denied';
      recognition().fail(error);
      recognition().end();
      await vi.waitFor(() => expect(queries).toBeGreaterThan(before));
      expect(toaster.show).toHaveBeenCalledTimes(1);
      expect(toaster.show.mock.calls[0][0]).toMatch(/microphone/i);
      await vi.waitFor(() => expect(mic()).toBeNull());
    });

    it('shows a toast for a network error', () => {
      make();
      mic().click();
      recognition().fail('network');
      recognition().end();
      expect(toaster.show).toHaveBeenCalledTimes(1);
      expect(toaster.show.mock.calls[0][0]).toMatch(/connection/i);
      expect(mic()).not.toBeNull();
      expect(mic().getAttribute('aria-pressed')).toBe('false');
    });

    it.each(['no-speech', 'aborted'])('stays silent for %s', (error) => {
      make();
      mic().click();
      recognition().fail(error);
      recognition().end();
      expect(toaster.show).not.toHaveBeenCalled();
      expect(mic().getAttribute('aria-pressed')).toBe('false');
    });

    it('shows a general toast for any other error, so a failure is never silent', () => {
      make();
      mic().click();
      recognition().fail('audio-capture');
      recognition().end();
      expect(toaster.show).toHaveBeenCalledTimes(1);
    });

    it('keeps the text that was dictated before an error', () => {
      make();
      mic().click();
      recognition().say({ transcript: 'buy paint', isFinal: false });
      recognition().fail('network');
      recognition().end();
      expect(bar.input.value).toBe('buy paint');
    });
  });
});
