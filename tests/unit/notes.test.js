// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createNoteThread } from '../../src/js/views/notes.js';
import { resetBody } from './dom-reset.js';

const TIME = '2026-11-04T09:00:00.000Z';
const NOTE = { id: 'n1', 'task-id': 't1', text: 'Two coats', 'owner-id': null, occurrence: 2, 'creation-time': TIME, 'last-update-time': TIME };

/**
 * Press a key on an element.
 * @param {HTMLElement} target the element
 * @param {string} key the key
 * @param {object} [extra] more event fields, such as `ctrlKey`
 * @returns {KeyboardEvent} the event
 */
function press(target, key, extra = {}) {
  const event = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true, ...extra });
  target.dispatchEvent(event);
  return event;
}

/**
 * Set a control's value and fire its input and change events.
 * @param {HTMLInputElement|HTMLTextAreaElement|HTMLSelectElement} control the control
 * @param {string} value the value
 */
function type(control, value) {
  control.value = value;
  control.dispatchEvent(new Event('input', { bubbles: true }));
  control.dispatchEvent(new Event('change', { bubbles: true }));
}

describe('note edit commit controls (Rule 2)', () => {
  let store;
  let thread;
  const part = (role) => document.querySelector(`[data-note-id="n1"] [data-role="${role}"]`);

  /** Open the edit form of the note. */
  function openEdit() {
    part('more').click();
    part('menu-edit').click();
  }

  beforeEach(() => {
    resetBody('<main></main>');
    store = { addNote: vi.fn(async () => {}), editNote: vi.fn(async () => {}), deleteNote: vi.fn(async () => {}) };
    thread = createNoteThread({ document, store, taskId: 't1', onError: vi.fn(), locale: 'en-GB' });
    document.querySelector('main').append(thread.element);
    thread.render([NOTE], false, null, { occurrences: [], current: 2 });
  });

  afterEach(() => {
    thread.destroy();
  });

  it('offers a secondary Cancel, then a primary Save', () => {
    openEdit();
    const buttons = [...document.querySelectorAll('[data-note-id="n1"] .note-thread__actions button')];
    expect(buttons.map((button) => button.textContent)).toEqual(['Cancel', 'Save']);
    expect(buttons[0].className).toBe('button button--secondary');
    expect(buttons[1].className).toBe('button');
  });

  it('cancels on Escape from Belongs to and from the buttons, as from the text', () => {
    for (const role of ['edit', 'link', 'cancel', 'save']) {
      openEdit();
      const event = press(part(role), 'Escape');
      expect(event.defaultPrevented).toBe(true);
      expect(part('edit')).toBeNull();
      expect(document.activeElement).toBe(part('more'));
    }
    expect(store.editNote).not.toHaveBeenCalled();
  });

  it('restores the text and Belongs to on Cancel', () => {
    openEdit();
    type(part('edit'), 'Three coats');
    type(part('link'), '');
    part('cancel').click();
    openEdit();
    expect(part('edit').value).toBe('Two coats');
    expect(part('link').value).toBe('2');
  });

  it('saves on Enter in Belongs to and on Ctrl+Enter or Cmd+Enter in the text', async () => {
    openEdit();
    type(part('link'), '');
    press(part('link'), 'Enter');
    await vi.waitFor(() => expect(store.editNote).toHaveBeenCalledWith('n1', { text: 'Two coats', occurrence: null }));
    for (const modifier of ['ctrlKey', 'metaKey']) {
      thread.render([NOTE], false, null, { occurrences: [], current: 2 });
      openEdit();
      type(part('edit'), `Three coats ${modifier}`);
      press(part('edit'), 'Enter', { [modifier]: true });
      await vi.waitFor(() => expect(store.editNote).toHaveBeenLastCalledWith('n1', { text: `Three coats ${modifier}`, occurrence: 2 }));
    }
  });

  it('keeps a plain Enter in the text as a new line', () => {
    openEdit();
    const event = press(part('edit'), 'Enter');
    expect(event.defaultPrevented).toBe(false);
    expect(store.editNote).not.toHaveBeenCalled();
  });

  it('reports changes of the open edit to the panel guard', () => {
    expect(thread.hasChanges()).toBe(false);
    openEdit();
    expect(thread.hasChanges()).toBe(false);
    type(part('edit'), 'Three coats');
    expect(thread.hasChanges()).toBe(true);
    type(part('edit'), 'Two coats');
    expect(thread.hasChanges()).toBe(false);
    type(part('link'), '1');
    expect(thread.hasChanges()).toBe(true);
    part('cancel').click();
    expect(thread.hasChanges()).toBe(false);
  });

  it('drops the edit of a note that a later render no longer holds, such as one deleted elsewhere', () => {
    openEdit();
    type(part('edit'), 'Three coats');
    thread.render([], false, null, { occurrences: [], current: 2 });
    expect(thread.hasChanges()).toBe(false);
    thread.render([NOTE], false, null, { occurrences: [], current: 2 });
    expect(part('edit')).toBeNull();
  });
});
