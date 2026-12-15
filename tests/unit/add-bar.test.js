// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { parseQuickAdd, suggestTags } from '../../src/js/core/quick-add.js';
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
