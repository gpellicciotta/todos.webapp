// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createEditorPanel } from '../../src/js/views/editor-panel.js';
import { resetBody } from './dom-reset.js';
import { installPopoverShim } from './popover-shim.js';
import { freshStore } from './store-helpers.js';
import { mountTaskEditor } from '../../src/js/views/task-editor.js';
import { createTaskHistory, occurrenceLabel } from '../../src/js/views/task-history.js';
import { shapeTask } from './task-shape.js';

const TASK = shapeTask({
  id: 't1', description: 'Buy paint', status: 'ready', 'due-time': null, 'overdue-handling': 'keep',
  'creation-time': '2026-11-04T09:00:00.000Z', 'last-update-time': '2026-11-04T09:00:00.000Z', 'deletion-time': null,
});

describe('editor day names', () => {
  it('uses the task timezone across midnight and includes years and full tooltips', async () => {
    const { editorDay } = await import('../../src/js/views/editor-day.js');
    const options = { locale: 'en-GB', timeZone: 'Europe/Brussels', now: new Date('2026-11-17T23:30:00Z') };
    expect(editorDay('2026-11-18T12:30:00Z', options)).toEqual({ text: 'Today', clock: '13:30', title: 'Wed 18 Nov 2026, 13:30' });
    expect(editorDay('2026-11-17T12:30:00Z', options).text).toBe('Yesterday');
    expect(editorDay('2026-11-19T12:30:00Z', options).text).toBe('Tomorrow');
    expect(editorDay('2026-11-15T12:30:00Z', options).text).toBe('15 Nov 2026');
    expect(editorDay('2026-11-19T12:30:00Z', { ...options, lower: true }).text).toBe('tomorrow');
    expect(editorDay('2026-03-29T22:30:00Z', { ...options, now: new Date('2026-03-28T23:30:00Z') }).text).toBe('Tomorrow');
  });
});


/**
 * Create a store stand-in that holds one task in no list and without notes.
 * @returns {object} the store
 */
function fakeStore() {
  const listeners = [];
  return {
    listeners,
    getTask: vi.fn(async () => ({ ...TASK })),
    listLists: vi.fn(async () => []),
    listsOfTask: vi.fn(async () => []),
    notesOfTask: vi.fn(async () => []),
    occurrencesOfTask: vi.fn(async () => []),
    editNote: vi.fn(async () => ({})),
    updateTask: vi.fn(async () => ({ ...TASK })),
    updateRules: vi.fn(async () => ({ ...TASK })),
    postEvent: vi.fn(async () => ({ task: { ...TASK } })),
    logEntry: vi.fn(async () => ({ task: { ...TASK } })),
    undoLog: vi.fn(async () => ({ task: { ...TASK } })),
    eventsOfTask: vi.fn(async () => []),
    addNote: vi.fn(async () => ({})),
    subscribe: (listener) => {
      listeners.push(listener);
      return () => {};
    },
  };
}

/**
 * Focus a control, change its value as typing would, and leave it.
 * @param {HTMLInputElement|HTMLTextAreaElement} control the control
 * @param {string} value the new value
 */
function typeAndLeave(control, value) {
  control.focus();
  change(control, value);
  control.blur();
}

/**
 * Change a control's value and fire its change event.
 * @param {HTMLInputElement|HTMLTextAreaElement} control the control
 * @param {string} value the new value
 */
function change(control, value) {
  control.value = value;
  control.dispatchEvent(new Event('change', { bubbles: true }));
}

/** Click Save on the bar of the Configuration draft (T0450). */
function saveDraft() {
  document.querySelector('[data-part="config-actions"] [data-action="save-config"]').click();
}

/**
 * Tell the error text a control's `aria-describedby` points to, if it is marked invalid.
 * @param {HTMLElement} control the control
 * @returns {string|null} the error text, or null for a valid control
 */
function errorOf(control) {
  if (control.getAttribute('aria-invalid') !== 'true') {
    return null;
  }
  const ids = control.getAttribute('aria-describedby').split(' ');
  return ids.map((id) => document.getElementById(id)).find((element) => element?.matches('.field__error') && !element.hidden)
    ?.textContent ?? null;
}

describe('createEditorPanel', () => {
  let panel;
  let opener;
  const route = (editor) => ({ name: editor ? 'task' : 'tasks', view: 'tasks', editor, params: editor ? { taskId: 't1' } : {} });

  beforeEach(() => {
    resetBody('<main tabindex="-1"><a href="#/tasks/t1">Buy paint</a></main><div data-editor-slot hidden></div>');
    opener = document.querySelector('a');
  });

  afterEach(() => {
    panel?.destroy();
  });

  it('opens an editor route in the slot, closes on Escape, and returns focus to the opener', () => {
    const close = vi.fn();
    const destroy = vi.fn();
    const slot = document.querySelector('[data-editor-slot]');
    panel = createEditorPanel({
      slot, close, fallbackFocus: () => document.querySelector('main'),
      editors: { task: (view) => {
        view.setTitle('Task');
        view.body.append(Object.assign(document.createElement('textarea'), { id: 'field' }));
        return { destroy };
      } },
    });
    opener.focus();
    panel.update(route('task'));
    expect(slot.hidden).toBe(false);
    expect(slot.querySelector('.editor-panel__title').textContent).toBe('Task');
    expect(slot.querySelector('.editor-panel__header button').getAttribute('aria-label')).toBe('Close the task editor');
    document.getElementById('field').dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(close).toHaveBeenCalledTimes(1);
    panel.update(route(null));
    expect(destroy).toHaveBeenCalledTimes(1);
    expect(slot.hidden).toBe(true);
    expect(slot.childElementCount).toBe(0);
    expect(document.activeElement).toBe(opener);
  });

  it('asks "Discard changes?" before closing an editor with changes, and closes an unchanged one at once', async () => {
    const close = vi.fn();
    let changed = true;
    const slot = document.querySelector('[data-editor-slot]');
    panel = createEditorPanel({
      slot, close, editors: { task: (view) => {
        view.body.append(Object.assign(document.createElement('button'), { id: 'tab' }));
        return { destroy: vi.fn(), hasChanges: () => changed };
      } },
    });
    panel.update(route('task'));
    const closeButton = slot.querySelector('.editor-panel__header button');
    const dialog = () => slot.querySelector('dialog');
    closeButton.focus();
    closeButton.click();
    expect(dialog().open).toBe(true);
    expect(dialog().querySelector('.dialog__title').textContent).toBe('Discard changes?');
    expect(dialog().querySelector('.dialog__body').textContent).toBe('You have unsaved changes to this task. Closing discards them.');
    const [keep, discard] = dialog().querySelectorAll('.dialog__actions button');
    expect([keep.textContent, keep.className]).toEqual(['Keep editing', 'button button--secondary']);
    expect([discard.textContent, discard.className]).toEqual(['Discard', 'button button--danger']);
    keep.click();
    await vi.waitFor(() => expect(dialog()).toBeNull());
    expect(close).not.toHaveBeenCalled();
    expect(document.activeElement).toBe(closeButton);
    document.getElementById('tab').focus();
    document.getElementById('tab').dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
    expect(dialog().open).toBe(true);
    dialog().querySelector('[data-dialog-close="discard"]').click();
    await vi.waitFor(() => expect(close).toHaveBeenCalledTimes(1));
    changed = false;
    closeButton.click();
    expect(dialog()).toBeNull();
    expect(close).toHaveBeenCalledTimes(2);
  });

  describe('Escape in a field (Rule 1)', () => {
    let close;
    let changed;
    let slot;
    const escape = (control) => {
      const event = new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true });
      control.dispatchEvent(event);
      return event;
    };

    beforeEach(() => {
      close = vi.fn();
      changed = false;
      slot = document.querySelector('[data-editor-slot]');
      panel = createEditorPanel({
        slot, close, editors: { task: (view) => {
          view.body.innerHTML = '<textarea id="text">Buy paint</textarea><input id="due" type="date" value="2026-11-08">'
            + '<input id="pick" role="combobox"><input id="done" type="checkbox"><textarea id="draft" data-escape-keeps></textarea>';
          return { destroy: vi.fn(), hasChanges: () => changed };
        } },
      });
      panel.update(route('task'));
    });

    it('restores the on-focus value of a changed field without saving or closing, and closes on the next Escape', () => {
      const text = document.getElementById('text');
      const events = [];
      for (const type of ['input', 'change']) {
        text.addEventListener(type, () => events.push(type));
      }
      text.focus();
      text.value = 'Buy blue paint';
      expect(escape(text).defaultPrevented).toBe(true);
      expect(text.value).toBe('Buy paint');
      expect(events).toEqual(['input']);
      expect(document.activeElement).toBe(text);
      expect(close).not.toHaveBeenCalled();
      escape(text);
      expect(close).toHaveBeenCalledTimes(1);
      expect(events).toEqual(['input']);
    });

    it('restores a date field whose change already saved it, firing change again so the restored value saves', () => {
      const due = document.getElementById('due');
      const changes = [];
      due.addEventListener('change', () => changes.push(due.value));
      due.focus();
      due.value = '2026-12-01';
      due.dispatchEvent(new Event('change', { bubbles: true }));
      escape(due);
      expect(due.value).toBe('2026-11-08');
      expect(changes).toEqual(['2026-12-01', '2026-11-08']);
      expect(close).not.toHaveBeenCalled();
    });

    it('restores without asking "Discard changes?", and asks on the Escape that closes a panel with changes', () => {
      changed = true;
      const text = document.getElementById('text');
      text.focus();
      text.value = 'Buy blue paint';
      escape(text);
      expect(slot.querySelector('dialog')).toBeNull();
      escape(text);
      expect(slot.querySelector('dialog').open).toBe(true);
      expect(close).not.toHaveBeenCalled();
    });

    it('closes from a combobox, a checkbox, and a field that keeps its text on Escape', () => {
      for (const [id, value] of [['pick', 'Ho'], ['draft', 'Ask about the primer']]) {
        const control = document.getElementById(id);
        control.focus();
        control.value = value;
        escape(control);
        expect(control.value).toBe(value);
      }
      const done = document.getElementById('done');
      done.focus();
      done.click();
      escape(done);
      expect(done.checked).toBe(true);
      expect(close).toHaveBeenCalledTimes(3);
    });
  });

  it('puts a heading in place of the title, which then names the panel (TSK-23)', () => {
    const slot = document.querySelector('[data-editor-slot]');
    panel = createEditorPanel({
      slot, close: vi.fn(), editors: { task: (view) => {
        const heading = Object.assign(document.createElement('div'), { innerHTML: '<h2><span id="name">Buy paint</span></h2>' });
        view.setHeading(heading, { labelId: 'name', headerClass: 'task-editor__header' });
        return { destroy: vi.fn() };
      } },
    });
    panel.update(route('task'));
    const header = slot.querySelector('.editor-panel__header');
    expect(header.querySelector('.editor-panel__title')).toBeNull();
    expect(header.classList.contains('task-editor__header')).toBe(true);
    expect(header.firstElementChild.textContent).toBe('Buy paint');
    expect(header.lastElementChild.getAttribute('aria-label')).toBe('Close the task editor');
    expect(slot.querySelector('.editor-panel').getAttribute('aria-labelledby')).toBe('name');
  });

  it('leaves the slot hidden for an editor that is not built yet', () => {
    const slot = document.querySelector('[data-editor-slot]');
    panel = createEditorPanel({ slot, close: vi.fn(), editors: {} });
    panel.update({ name: 'list-new', view: 'lists', editor: 'list', params: {} });
    expect(slot.hidden).toBe(true);
  });
});

describe('createEditorPanel reveal', () => {
  let panel;
  let slot;
  let opener;
  let editors;
  const route = (taskId) => ({ name: taskId ? 'task' : 'tasks', view: 'tasks', editor: taskId ? 'task' : null, params: taskId ? { taskId } : {} });
  const shownPanels = () => [...slot.querySelectorAll('.editor-panel')];
  const skeleton = () => slot.querySelector('.editor-panel--skeleton');
  let closeRoute;
  /** @returns {Promise<void>} resolves once the settled promises ran their callbacks */
  const settle = () => new Promise((resolve) => queueMicrotask(() => queueMicrotask(resolve)));

  beforeEach(() => {
    resetBody('<main tabindex="-1"><a href="#/tasks/t1">Buy paint</a><input name="other"></main><div data-editor-slot hidden></div>');
    slot = document.querySelector('[data-editor-slot]');
    opener = document.querySelector('a');
    editors = {};
    closeRoute = vi.fn();
    panel = createEditorPanel({
      slot, close: closeRoute, fallbackFocus: () => document.querySelector('main'),
      editors: { list: (view) => {
        view.setTitle('List');
        return { ready: new Promise(() => {}), destroy: () => {} };
      }, task: (view, { params }) => {
        let release;
        const ready = new Promise((resolve) => {
          release = resolve;
        });
        const button = Object.assign(document.createElement('button'), { id: `first-${params.taskId}` });
        view.body.append(button);
        editors[params.taskId] = { release, view, destroy: vi.fn() };
        return { ready, reveal: ({ focus }) => focus && button.focus(), destroy: editors[params.taskId].destroy };
      } },
    });
    opener.focus();
  });

  afterEach(() => {
    panel.destroy();
    vi.useRealTimers();
  });

  it('shows the panel only once ready, and then focuses it', async () => {
    panel.update(route('t1'));
    expect(slot.hidden).toBe(true);
    expect(shownPanels()).toEqual([]);
    expect(document.activeElement).toBe(opener);
    editors.t1.release();
    await settle();
    expect(slot.hidden).toBe(false);
    expect(shownPanels()).toHaveLength(1);
    expect(document.activeElement.id).toBe('first-t1');
  });

  it('keeps the previous panel inert until the next is ready, and never shows a superseded one', async () => {
    panel.update(route('t1'));
    editors.t1.release();
    await settle();
    panel.update(route('t2'));
    const [previous] = shownPanels();
    expect(shownPanels()).toHaveLength(1);
    expect(previous.inert).toBe(true);
    expect(editors.t1.destroy).not.toHaveBeenCalled();
    panel.update(route('t3'));
    expect(editors.t2.destroy).toHaveBeenCalledTimes(1);
    editors.t2.release();
    await settle();
    expect(shownPanels()).toEqual([previous]);
    editors.t3.release();
    await settle();
    expect(editors.t1.destroy).toHaveBeenCalledTimes(1);
    expect(shownPanels()).toHaveLength(1);
    expect(shownPanels()[0].querySelector('button#first-t3')).not.toBeNull();
    expect(document.activeElement.id).toBe('first-t3');
  });

  it('returns to the shown editor when its route comes back before the next is ready', async () => {
    panel.update(route('t1'));
    editors.t1.release();
    await settle();
    panel.update(route('t2'));
    panel.update(route('t1'));
    expect(editors.t2.destroy).toHaveBeenCalledTimes(1);
    expect(editors.t1.destroy).not.toHaveBeenCalled();
    expect(shownPanels()[0].inert).toBe(false);
  });

  it('discards the pending editor on close, and keeps the focus on the opener', async () => {
    panel.update(route('t1'));
    panel.update(route(null));
    expect(editors.t1.destroy).toHaveBeenCalledTimes(1);
    editors.t1.release();
    await settle();
    expect(slot.hidden).toBe(true);
    expect(document.querySelector('.editor-panel')).toBeNull();
    expect(document.activeElement).toBe(opener);
  });

  it('leaves the focus that the user moved while waiting', async () => {
    panel.update(route('t1'));
    const other = document.querySelector('input[name="other"]');
    other.focus();
    editors.t1.release();
    await settle();
    expect(slot.hidden).toBe(false);
    expect(document.activeElement).toBe(other);
  });

  it('stays closed for an editor with nothing to show', async () => {
    panel.update(route('t1'));
    editors.t1.release(false);
    await settle();
    expect(slot.hidden).toBe(true);
  });

  it('shows the panel skeleton with a hidden status after 300 ms, until the panel shows', async () => {
    vi.useFakeTimers();
    panel.update(route('t1'));
    vi.advanceTimersByTime(299);
    expect(skeleton()).toBeNull();
    expect(slot.hidden).toBe(true);
    vi.advanceTimersByTime(1);
    expect(slot.hidden).toBe(false);
    expect(document.querySelector('.editor-wait .spinner')).toBeNull();
    const status = document.querySelector('.editor-wait');
    expect(status.getAttribute('role')).toBe('status');
    expect(status.querySelector('.visually-hidden').textContent).toBe('Loading…');
    const body = skeleton().querySelector('.editor-panel__body');
    expect(body.getAttribute('aria-busy')).toBe('true');
    expect(body.textContent).toBe('');
    expect(body.querySelector('button, a, input, textarea, [tabindex]')).toBeNull();
    expect(skeleton().querySelector('.skeleton--heading').getAttribute('aria-hidden')).toBe('true');
    expect(skeleton().querySelector('.skeleton--tabs')).not.toBeNull();
    expect(document.activeElement).toBe(opener);
    editors.t1.release();
    await vi.advanceTimersByTimeAsync(0);
    expect(skeleton()).toBeNull();
    expect(status.childElementCount).toBe(0);
    expect(shownPanels()).toHaveLength(1);
    expect(document.activeElement.id).toBe('first-t1');
  });

  it('gives the skeleton a working close button and the static title of the editor', () => {
    vi.useFakeTimers();
    panel.update({ name: 'list-edit', view: 'lists', editor: 'list', params: { listId: 'l1' } });
    vi.advanceTimersByTime(300);
    expect(skeleton().querySelector('.editor-panel__title').textContent).toBe('List');
    expect(skeleton().querySelector('.skeleton--tabs')).toBeNull();
    const close = skeleton().querySelector('.editor-panel__header button');
    expect(close.getAttribute('aria-label')).toBe('Close the list editor');
    close.click();
    expect(closeRoute).toHaveBeenCalledTimes(1);
    expect(document.activeElement).toBe(opener);
  });

  it('keeps the previous panel inert for 300 ms while switching, then shows the skeleton in its place', async () => {
    vi.useFakeTimers();
    panel.update(route('t1'));
    editors.t1.release();
    await vi.advanceTimersByTimeAsync(0);
    const [previous] = shownPanels();
    panel.update(route('t2'));
    vi.advanceTimersByTime(299);
    expect(shownPanels()).toEqual([previous]);
    expect(previous.inert).toBe(true);
    vi.advanceTimersByTime(1);
    expect(skeleton()).not.toBeNull();
    expect(previous.isConnected).toBe(false);
    expect(editors.t1.destroy).not.toHaveBeenCalled();
    editors.t2.release();
    await vi.advanceTimersByTimeAsync(0);
    expect(skeleton()).toBeNull();
    expect(editors.t1.destroy).toHaveBeenCalledTimes(1);
    expect(shownPanels()[0].querySelector('button#first-t2')).not.toBeNull();
  });

  it('puts the shown panel back when its route returns while the skeleton shows', () => {
    vi.useFakeTimers();
    panel.update(route('t1'));
    editors.t1.release();
    return vi.advanceTimersByTimeAsync(0).then(() => {
      const [previous] = shownPanels();
      panel.update(route('t2'));
      vi.advanceTimersByTime(300);
      panel.update(route('t1'));
      expect(skeleton()).toBeNull();
      expect(shownPanels()).toEqual([previous]);
      expect(previous.inert).toBe(false);
    });
  });

  it('never shows the skeleton for a fast panel, and drops it with a discarded one', async () => {
    vi.useFakeTimers();
    panel.update(route('t1'));
    editors.t1.release();
    await vi.advanceTimersByTimeAsync(1000);
    expect(skeleton()).toBeNull();
    panel.update(route('t2'));
    vi.advanceTimersByTime(300);
    expect(skeleton()).not.toBeNull();
    panel.update(route(null));
    expect(skeleton()).toBeNull();
    expect(slot.hidden).toBe(true);
    expect(document.querySelector('.editor-wait').childElementCount).toBe(0);
  });

  it('hides the skeleton of an editor with nothing to show', async () => {
    vi.useFakeTimers();
    panel.update(route('t1'));
    vi.advanceTimersByTime(300);
    editors.t1.release(false);
    await vi.advanceTimersByTimeAsync(0);
    expect(skeleton()).toBeNull();
    expect(slot.hidden).toBe(true);
  });
});

describe('mountTaskEditor reveal', () => {
  let panel;
  let editor;
  let store;

  /**
   * Open the task editor of the fake store in a panel.
   * @param {object} [context] more editor context, such as a connected session
   */
  function open(context = {}, query = '') {
    panel = createEditorPanel({
      slot: document.querySelector('[data-editor-slot]'), close: vi.fn(),
      editors: { task: (view, route) => {
        editor = mountTaskEditor(view, route, { store, toaster: { show: vi.fn() }, ...context });
        return editor;
      } },
    });
    panel.update({ name: 'task', view: 'tasks', editor: 'task', params: { taskId: 't1' }, query });
  }

  beforeEach(() => {
    resetBody('<div data-editor-slot hidden></div>');
    store = fakeStore();
  });

  afterEach(() => {
    panel.destroy();
    vi.useRealTimers();
  });

  it('never shows the recycle bin banner of a live task, not even before it loaded', async () => {
    open();
    const banner = () => [...document.querySelectorAll('.banner')].find((element) => element.textContent.includes('recycle bin'));
    expect(banner().hidden).toBe(true);
    expect(document.querySelector('[data-editor-slot]').hidden).toBe(true);
    await editor.idle();
    expect(banner().hidden).toBe(true);
    expect(document.querySelector('[data-editor-slot]').hidden).toBe(false);
  });

  it('shows local data after 5 seconds of an unanswered server read, and applies a late reply in place', async () => {
    vi.useFakeTimers();
    let reply;
    const api = { send: vi.fn(() => new Promise((resolve) => {
      reply = resolve;
    })) };
    open({ api, session: { state: () => 'connected' } });
    const slot = document.querySelector('[data-editor-slot]');
    await vi.advanceTimersByTimeAsync(4999);
    expect(slot.querySelector('.editor-panel--skeleton')).not.toBeNull();
    expect(slot.querySelector('textarea[name="description"]')).toBeNull();
    await vi.advanceTimersByTimeAsync(1);
    expect(slot.querySelector('.editor-panel--skeleton')).toBeNull();
    expect(slot.querySelector('textarea[name="description"]').value).toBe('Buy paint');
    expect(slot.querySelectorAll('[data-part="entries"] li')).toHaveLength(0);
    const entry = { id: 'e1', 'task-id': 't1', occurrence: 1, 'creation-time': '2026-11-05T09:00:00.000Z', type: 'log', checked: true };
    reply({ status: 200, ok: true, headers: { get: () => null }, body: [entry] });
    await vi.advanceTimersByTimeAsync(0);
    expect(slot.querySelectorAll('[data-part="entries"] li')).toHaveLength(1);
    expect(api.send).toHaveBeenCalledTimes(1);
  });

  it('holds a panel that opens on a period only once for 5 seconds of an unanswered server', async () => {
    vi.useFakeTimers();
    const api = { send: vi.fn(() => new Promise(() => {})) };
    open({ api, session: { state: () => 'connected' } }, 'period=1');
    const slot = document.querySelector('[data-editor-slot]');
    await vi.advanceTimersByTimeAsync(4999);
    expect(slot.querySelector('.editor-panel--skeleton')).not.toBeNull();
    expect(slot.querySelector('textarea[name="description"]')).toBeNull();
    await vi.advanceTimersByTimeAsync(1);
    expect(slot.querySelector('.editor-panel--skeleton')).toBeNull();
    expect(slot.querySelector('textarea[name="description"]').value).toBe('Buy paint');
  });
});

describe('mountTaskEditor', () => {
  let store;
  let editor;
  let panel;
  let close;
  let toaster;

  beforeEach(async () => {
    resetBody('<div data-editor-slot hidden></div>');
    store = fakeStore();
    close = vi.fn();
    toaster = { show: vi.fn() };
    panel = createEditorPanel({
      slot: document.querySelector('[data-editor-slot]'), close,
      editors: { task: (view, route) => {
        editor = mountTaskEditor(view, route, { store, toaster });
        return editor;
      } },
    });
    panel.update({ name: 'task', view: 'tasks', editor: 'task', params: { taskId: 't1' } });
    await editor.idle();
  });

  afterEach(() => {
    panel.destroy();
  });

  it('heads the editor with the status icon and words outside the Status tab', () => {
    const heading = document.querySelector('[data-part="heading"]');
    expect(heading.querySelector('use').getAttribute('href')).toBe('img/icons.svg#status-ready');
    expect(heading.textContent).toContain('To do');
    expect(document.querySelector('[data-tab="status"] .task-editor__status')).toBeNull();
  });

  it('updates the heading when the occurrence status changes', async () => {
    store.getTask.mockResolvedValue(shapeTask({ ...TASK, status: 'completed', progress: 1 }));
    store.listeners.forEach((listener) => listener({ operation: 'postEvent' }));
    await vi.waitFor(() => expect(document.querySelector('[data-part="heading"] use')?.getAttribute('href'))
      .toBe('img/icons.svg#status-completed'));
    expect(document.querySelector('[data-part="heading"]').textContent).toContain('Completed');
  });

  it('focuses the Status tab once the task loaded, and shows no Save button until a Configuration edit', () => {
    const description = document.querySelector('textarea[name="description"]');
    expect(description.value).toBe('Buy paint');
    expect(document.activeElement).toBe(document.querySelector('[role="tab"][aria-selected="true"]'));
    expect(document.activeElement.textContent).toBe('Status');
    const saves = () => [...document.querySelectorAll('button')].filter((button) => /save/i.test(button.textContent) && !button.closest('[hidden]'));
    expect(saves()).toEqual([]);
    document.querySelector('[role="tab"][id$="-configuration"]').click();
    expect(saves()).toEqual([]);
    change(document.querySelector('select[name="goal-mode"]'), 'at-least');
    expect(saves().map((button) => button.closest('[data-part]').dataset.part)).toEqual(['config-actions']);
  });

  it('builds its fields from the vendored field.js skeleton, with the error icon from the look sprite', () => {
    const fields = [...document.querySelectorAll('.task-editor__fields .field')];
    expect(fields.length).toBeGreaterThan(0);
    for (const field of fields.filter((element) => element.querySelector(':scope > .field__control'))) {
      expect(field.hasAttribute('data-field')).toBe(true);
      expect(field.querySelector(':scope > .field__status')).not.toBeNull();
    }
    const combo = document.querySelector('input[name="add-to-list"]');
    expect(document.querySelector(`label[for="${combo.id}"]`).classList.contains('field__label--hidden')).toBe(false);
    const description = document.querySelector('textarea[name="description"]');
    change(description, '');
    expect(description.closest('.field').querySelector('.field__error use').getAttribute('href')).toBe('vendor/design/looks/neutral/icons.svg#icon-alert');
  });

  it('marks every visible segmented legend with the package .segmented__legend class', () => {
    const legends = [...document.querySelectorAll('.task-editor__fields .segmented > legend')];
    expect(legends.length).toBeGreaterThan(0);
    expect(legends.filter((legend) => !legend.classList.contains('segmented__legend')).map((legend) => legend.textContent)).toEqual([]);
  });

  it('shows a field error for an empty or too long description and saves nothing (TSK-1)', () => {
    const description = document.querySelector('textarea[name="description"]');
    change(description, '   ');
    expect(errorOf(description)).toBe('Enter a description.');
    change(description, 'x'.repeat(501));
    expect(errorOf(description)).toBe('A description holds at most 500 characters.');
    expect(store.updateTask).not.toHaveBeenCalled();
  });

  it('saves a valid description, trimmed, with Save, and clears the error', async () => {
    const description = document.querySelector('textarea[name="description"]');
    change(description, '');
    change(description, '  Buy blue paint ');
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(store.updateTask).not.toHaveBeenCalled();
    saveDraft();
    await vi.waitFor(() => expect(store.updateTask).toHaveBeenCalledWith('t1', { description: 'Buy blue paint' }));
    expect(errorOf(description)).toBeNull();
  });

  it('shows a field error for a due time without a date and saves nothing (TSK-5)', async () => {
    const date = document.querySelector('input[name="due-date"]');
    typeAndLeave(document.querySelector('input[name="due-clock"]'), '10:00');
    saveDraft();
    await vi.waitFor(() => expect(errorOf(date)).toBe('Enter a date to set a time.'));
    expect(store.updateRules).not.toHaveBeenCalled();
  });

  it('saves a date without a time as a date-only due time (TSK-6), and shows overdue behavior', async () => {
    const overdue = document.querySelector('[data-part="overdue"]');
    expect(overdue.hidden).toBe(true);
    typeAndLeave(document.querySelector('input[name="due-date"]'), '2026-11-08');
    expect(overdue.hidden).toBe(false);
    saveDraft();
    await vi.waitFor(() => expect(store.updateRules).toHaveBeenCalledWith('t1', { 'due-time': '2026-11-08' }));
    expect(store.updateTask).not.toHaveBeenCalled();
  });

  it('writes the due date and time only on Save, not on each change while typing or when focus leaves them', async () => {
    const date = document.querySelector('input[name="due-date"]');
    const time = document.querySelector('input[name="due-clock"]');
    date.focus();
    change(date, '0202-05-11');
    change(date, '2026-05-11');
    time.focus();
    change(time, '18:00');
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(store.updateRules).not.toHaveBeenCalled();
    time.blur();
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(store.updateRules).not.toHaveBeenCalled();
    saveDraft();
    await vi.waitFor(() => expect(store.updateRules).toHaveBeenCalledTimes(1));
    expect(store.updateRules.mock.calls[0][1]).toEqual({ 'due-time': new Date(2026, 4, 11, 18, 0).toISOString() });
  });

  describe('status actions and lifecycle rules', () => {
    /**
     * Fill the editor with another version of the task, as a store change does.
     * @param {object} fields the shortcut fields of `shapeTask`
     * @returns {Promise<void>} resolves once filled
     */
    async function refill(fields) {
      const next = shapeTask({ ...TASK, id: 't1', description: 'Buy paint', ...fields });
      store.getTask.mockImplementation(async () => next);
      const reads = store.listsOfTask.mock.calls.length;
      store.listeners.forEach((listener) => listener({ operation: 'postEvent' }));
      await vi.waitFor(() => expect(store.listsOfTask.mock.calls.length).toBeGreaterThan(reads));
      await new Promise((resolve) => setTimeout(resolve, 0));
    }

    /**
     * Click a control and wait until the posts it started settle.
     * @param {HTMLElement} control the control
     * @returns {Promise<Array<Array<unknown>>>} the postEvent calls of the click
     */
    async function clickAndCollect(control) {
      store.postEvent.mockClear();
      control.click();
      await new Promise((resolve) => setTimeout(resolve, 0));
      await new Promise((resolve) => setTimeout(resolve, 0));
      return store.postEvent.mock.calls;
    }

    /**
     * Fill the editor with a task whose rules and current occurrence differ from the defaults.
     * @param {object} [rules] the lifecycle rule fields to set
     * @param {object} [occurrence] the current occurrence fields to set
     * @returns {Promise<void>} resolves once filled
     */
    async function refillWith(rules = {}, occurrence = {}) {
      const next = shapeTask({ ...TASK, id: 't1', description: 'Buy paint' });
      next['lifecycle-rules'] = { ...next['lifecycle-rules'], ...rules };
      next['current-occurrence'] = { ...next['current-occurrence'], ...occurrence };
      store.getTask.mockImplementation(async () => next);
      const reads = store.listsOfTask.mock.calls.length;
      store.listeners.forEach((listener) => listener({ operation: 'updateRules' }));
      await vi.waitFor(() => expect(store.listsOfTask.mock.calls.length).toBeGreaterThan(reads));
      await new Promise((resolve) => setTimeout(resolve, 0));
    }

    const control = (name) => document.querySelector(`[name="${name}"]`);
    const part = (name) => document.querySelector(`[data-part="${name}"]`);
    /**
     * Choose a radio of a segmented control and fire its change event.
     * @param {string} group the radio name prefix
     * @param {string} value the radio value
     */
    function choose(group, value) {
      const select = document.querySelector(`select[name="${group}"]`);
      if (select) {
        change(select, value);
        return;
      }
      const radio = document.querySelector(`input[name^="${group}"][value="${value}"]`);
      radio.checked = true;
      radio.dispatchEvent(new Event('change', { bubbles: true }));
    }
    /**
     * Name the checked radio of a segmented control.
     * @param {string} group the radio name prefix
     * @returns {string|undefined} the value
     */
    const checked = (group) => document.querySelector(`select[name="${group}"]`)?.value ?? document.querySelector(`input[name^="${group}"]:checked`)?.value;
    const goalError = () => part('goal-error');

    /**
     * Find a button of the Save and Cancel row of a group.
     * @param {'goal'|'recurrence'} group the group
     * @param {'Save'|'Cancel'} name the button text
     * @returns {HTMLButtonElement|undefined} the button
     */
    const groupButton = (group, name) => draftButton(name);
    /**
     * Find a button of the Save and Cancel bar of the Configuration draft.
     * @param {'Save'|'Cancel'} name the button text
     * @returns {HTMLButtonElement|undefined} the button
     */
    const draftButton = (name) => [...part('config-actions').querySelectorAll('button')].find((button) => button.textContent === name);
    const bar = () => part('config-actions');
    const key = (control, name) => {
      const event = new KeyboardEvent('keydown', { key: name, bubbles: true, cancelable: true });
      control.dispatchEvent(event);
      return event;
    };
    const tabOf = (name) => [...document.querySelectorAll('[role="tab"]')].find((tab) => tab.textContent === name);
    const settle = () => new Promise((resolve) => setTimeout(resolve, 0));

    describe('one Configuration draft (T0450)', () => {
      const LISTS = [{ id: 'l1', name: 'Home' }, { id: 'l2', name: 'Work' }];

      beforeEach(async () => {
        store.listLists.mockImplementation(async () => LISTS);
        store.listsOfTask.mockImplementation(async () => ['l1']);
        store.addToList = vi.fn(async () => ({}));
        store.removeFromList = vi.fn(async () => ({}));
        store.createList = vi.fn(async ({ name }) => ({ id: 'l3', name }));
        store.deleteTask = vi.fn(async () => ({}));
        store.restoreTask = vi.fn(async () => ({}));
        await refillWith();
        tabOf('Configuration').click();
      });

      it('writes nothing while Description, a list chip, Goal, and Recurrence change, then writes them all with Save', async () => {
        const browserZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
        expect(bar().hidden).toBe(true);
        typeAndLeave(control('description'), 'Buy blue paint');
        document.querySelector('.chip__remove[aria-label="Remove from Home"]').click();
        const input = control('add-to-list');
        input.focus();
        input.value = 'Work';
        input.dispatchEvent(new Event('input', { bubbles: true }));
        key(input, 'Enter');
        expect([...document.querySelectorAll('.chip--removable')].map((chip) => chip.textContent)).toEqual(['Work']);
        choose('goal-mode', 'at-least');
        change(control('goal-target'), '3');
        choose('recurrence-unit', 'week');
        await settle();
        expect([store.updateTask, store.updateRules, store.addToList, store.removeFromList].map((spy) => spy.mock.calls.length)).toEqual([0, 0, 0, 0]);
        expect(bar().hidden).toBe(false);
        expect(editor.hasChanges()).toBe(true);
        // Cancel is secondary and comes first; Save is the primary button.
        expect([...bar().querySelectorAll('button')].map((button) => [button.textContent, button.className])).toEqual([
          ['Cancel', 'button button--secondary'], ['Save', 'button'],
        ]);
        draftButton('Save').click();
        await vi.waitFor(() => expect(store.addToList).toHaveBeenCalledWith('t1', 'l2'));
        expect(store.updateRules).toHaveBeenCalledTimes(1);
        expect(store.updateRules).toHaveBeenCalledWith('t1', {
          'goal-target': 3, 'recurrence-unit': 'week', 'recurrence-interval': 1, timezone: browserZone,
        });
        expect(store.updateTask).toHaveBeenCalledWith('t1', { description: 'Buy blue paint' });
        expect(store.removeFromList).toHaveBeenCalledWith('t1', 'l1');
        expect(bar().hidden).toBe(true);
      });

      it('holds the due date, Starts, and When overdue in the draft, writing them in one rule edit on Save', async () => {
        await refillWith({ 'due-time': new Date(2026, 10, 8, 23, 59).toISOString() });
        typeAndLeave(control('due-date'), '2026-11-09');
        typeAndLeave(control('due-clock'), '18:00');
        typeAndLeave(control('start-time'), '2026-11-05T09:30');
        choose('overdue', 'fail');
        await settle();
        expect(store.updateRules).not.toHaveBeenCalled();
        draftButton('Save').click();
        await vi.waitFor(() => expect(store.updateRules).toHaveBeenCalledTimes(1));
        expect(store.updateRules).toHaveBeenCalledWith('t1', {
          'start-time': new Date(2026, 10, 5, 9, 30).toISOString(), 'due-time': new Date(2026, 10, 9, 18, 0).toISOString(), 'overdue-handling': 'fail',
        });
      });

      it('restores every field with Cancel, and hides the bar once the fields match the stored values again', async () => {
        change(control('description'), 'Buy blue paint');
        choose('goal-mode', 'at-least');
        typeAndLeave(control('due-date'), '2026-11-09');
        document.querySelector('.chip__remove[aria-label="Remove from Home"]').click();
        expect(bar().hidden).toBe(false);
        draftButton('Cancel').click();
        expect([control('description').value, checked('goal-mode'), control('due-date').value]).toEqual(['Buy paint', 'check', '']);
        expect([...document.querySelectorAll('.chip--removable')].map((chip) => chip.textContent)).toEqual(['Home']);
        expect(bar().hidden).toBe(true);
        expect(editor.hasChanges()).toBe(false);
        expect(document.activeElement).toBe(control('description'));
        change(control('description'), 'Buy blue paint');
        expect(bar().hidden).toBe(false);
        change(control('description'), 'Buy paint');
        expect(bar().hidden).toBe(true);
        await settle();
        expect([store.updateTask, store.updateRules, store.removeFromList].map((spy) => spy.mock.calls.length)).toEqual([0, 0, 0]);
      });

      it('restores only the changed field on Escape in it, and asks "Discard changes?" on Escape elsewhere', async () => {
        const description = control('description');
        const target = control('goal-target');
        choose('goal-mode', 'at-least');
        target.focus();
        target.value = '4';
        target.dispatchEvent(new Event('input', { bubbles: true }));
        expect(key(target, 'Escape').defaultPrevented).toBe(true);
        expect([target.value, checked('goal-mode')]).toEqual(['1', 'at-least']);
        expect(document.querySelector('dialog')).toBeNull();
        expect(bar().hidden).toBe(false);
        description.focus();
        key(description, 'Escape');
        expect(document.querySelector('dialog')?.open).toBe(true);
        document.querySelector('dialog [data-dialog-close="cancel"]').click();
        await vi.waitFor(() => expect(document.querySelector('dialog')).toBeNull());
        expect(close).not.toHaveBeenCalled();
        expect(checked('goal-mode')).toBe('at-least');
      });

      it('keeps the draft across tabs, shows the bar on Configuration only, and asks before Close drops it', async () => {
        change(control('description'), 'Buy blue paint');
        tabOf('Status').click();
        expect(bar().closest('[hidden]')).not.toBeNull();
        tabOf('Notes').click();
        tabOf('Configuration').click();
        expect([control('description').value, bar().closest('[hidden]')]).toEqual(['Buy blue paint', null]);
        // The header keeps the stored description until Save.
        expect(document.querySelector('.task-editor__heading-text').textContent).toBe('Buy paint');
        document.querySelector('.editor-panel__header button[aria-label="Close the task editor"]').click();
        expect(document.querySelector('dialog')?.open).toBe(true);
        document.querySelector('dialog [data-dialog-close="cancel"]').click();
        await vi.waitFor(() => expect(document.querySelector('dialog')).toBeNull());
        expect(control('description').value).toBe('Buy blue paint');
        panel.update({ name: 'tasks', view: 'tasks', editor: null, params: {} });
        await settle();
        expect([store.updateTask, store.updateRules].map((spy) => spy.mock.calls.length)).toEqual([0, 0]);
      });

      it('saves with Enter in a single-line field, and adds a line with Enter in Description', async () => {
        const description = control('description');
        description.focus();
        change(description, 'Buy blue paint');
        expect(key(description, 'Enter').defaultPrevented).toBe(false);
        await settle();
        expect(store.updateTask).not.toHaveBeenCalled();
        const interval = control('recurrence-interval');
        choose('recurrence-unit', 'day');
        interval.focus();
        change(interval, '2');
        expect(key(interval, 'Enter').defaultPrevented).toBe(true);
        await vi.waitFor(() => expect(store.updateTask).toHaveBeenCalledWith('t1', { description: 'Buy blue paint' }));
        expect(store.updateRules.mock.calls[0][1]).toMatchObject({ 'recurrence-unit': 'day', 'recurrence-interval': 2 });
        expect(document.activeElement).toBe(interval);
      });

      it('returns the focus after Save to the control focused before it', async () => {
        const unit = control('goal-unit');
        choose('goal-mode', 'at-least');
        change(control('goal-measure'), 'amount');
        unit.focus();
        change(unit, 'kcal');
        draftButton('Save').focus();
        draftButton('Save').click();
        await vi.waitFor(() => expect(store.updateRules).toHaveBeenCalledTimes(1));
        expect(document.activeElement).toBe(unit);
      });

      it('describes the draft in the goal line and the window note', () => {
        expect(part('goal-line').textContent).toBe('The task succeeds at 1 check or more.');
        choose('goal-mode', 'at-least');
        change(control('goal-target'), '3');
        expect(part('goal-line').textContent).toBe('The task succeeds at 3 checks or more.');
        choose('recurrence-unit', 'week');
        expect(part('goal-line').textContent).toBe('Each week succeeds at 3 checks or more.');
        expect([part('window-note').hidden, part('window-note').textContent]).toEqual([false, 'Each week ends the window, so Due hides.']);
        expect(part('due').hidden).toBe(true);
      });

      it('keeps the draft and shows the error near the bar when Save fails', async () => {
        vi.spyOn(console, 'error').mockImplementation(() => {});
        store.updateTask.mockRejectedValueOnce(new Error('offline'));
        change(control('description'), 'Buy blue paint');
        draftButton('Save').click();
        await vi.waitFor(() => expect(part('config-error').textContent).toBe('That change could not be saved.'));
        expect(part('config-error').closest('[data-part="config-actions"]')).toBe(bar());
        expect([control('description').value, bar().hidden, editor.hasChanges()]).toEqual(['Buy blue paint', false, true]);
        expect(toaster.show).not.toHaveBeenCalled();
        draftButton('Save').click();
        await vi.waitFor(() => expect(store.updateTask).toHaveBeenCalledTimes(2));
        await vi.waitFor(() => expect(part('config-error').textContent).toBe(''));
      });

      it('keeps the draft over a store change, while unchanged fields follow it', async () => {
        choose('goal-mode', 'at-least');
        change(control('goal-target'), '7');
        store.getTask.mockImplementation(async () => {
          const next = shapeTask({ ...TASK, description: 'Buy white paint' });
          next['lifecycle-rules'] = { ...next['lifecycle-rules'], 'goal-target': 5 };
          return next;
        });
        store.listeners.forEach((listener) => listener({ operation: 'updateTask', remote: true }));
        await vi.waitFor(() => expect(control('description').value).toBe('Buy white paint'));
        expect(control('goal-target').value).toBe('7');
        draftButton('Cancel').click();
        expect(control('goal-target').value).toBe('5');
      });

      it('keeps Delete task immediate, with the Undo toast, while a draft is open', async () => {
        change(control('description'), 'Buy blue paint');
        [...document.querySelectorAll('.editor-panel__danger button')].find((button) => button.textContent === 'Delete task').click();
        await vi.waitFor(() => expect(store.deleteTask).toHaveBeenCalledWith('t1'));
        await vi.waitFor(() => expect(toaster.show).toHaveBeenCalledWith('Task moved to the recycle bin.', expect.objectContaining({ undo: true })));
        expect(store.updateTask).not.toHaveBeenCalled();
      });

      it('holds a new list in the draft, creating it only on Save', async () => {
        const input = control('add-to-list');
        input.focus();
        input.value = 'Garden';
        input.dispatchEvent(new Event('input', { bubbles: true }));
        key(input, 'Enter');
        expect([...document.querySelectorAll('.chip--removable')].map((chip) => chip.textContent)).toEqual(['Garden', 'Home']);
        expect(store.createList).not.toHaveBeenCalled();
        draftButton('Save').click();
        await vi.waitFor(() => expect(store.addToList).toHaveBeenCalledWith('t1', 'l3'));
        expect(store.createList).toHaveBeenCalledWith({ name: 'Garden' });
      });
    });

    describe('goal', () => {
      it('offers Check, At least, and At most, opens on Check, and hides measure, target, and unit then', () => {
        const legend = document.querySelector('[data-section="goal"] .field__label');
        expect(legend.textContent).toBe('Goal');
        expect([...document.querySelectorAll('select[name="goal-mode"] option')].map((option) => option.value)).toEqual(['check', 'at-least', 'at-most']);
        expect(checked('goal-mode')).toBe('check');
        expect(['goal-measure', 'goal-target', 'goal-unit'].map((name) => control(name).closest('[data-part]').hidden)).toEqual([true, true, true]);
        expect(part('goal-line').textContent).toBe('The task succeeds at 1 check or more.');
        expect(bar().hidden).toBe(true);
      });

      it('shows measure and target for At least without saving, and the goal fields of the rules', async () => {
        choose('goal-mode', 'at-least');
        expect(checked('goal-mode')).toBe('at-least');
        expect(control('goal-measure').closest('[data-part]').hidden).toBe(false);
        expect(store.updateRules).not.toHaveBeenCalled();
        groupButton('goal', 'Cancel').click();
        await refillWith({ 'goal-direction': 'at-most', 'goal-measure': 'amount', 'goal-target': 1600.5, 'goal-unit': 'kcal', 'recurrence-unit': 'week',
          'recurrence-interval': 1, timezone: 'Europe/Brussels' });
        expect([checked('goal-mode'), control('goal-measure').value, control('goal-target').value, control('goal-unit').value]).toEqual(['at-most', 'amount', '1600.5', 'kcal']);
        expect(part('goal-line').textContent).toBe(`Each week succeeds at ${(1600.5).toLocaleString(undefined, { maximumFractionDigits: 3 })} kcal or less.`);
        expect(control('goal-unit').closest('[data-part]').hidden).toBe(false);
      });

      it('trims a stored unit in the unit field and the goal line', async () => {
        await refillWith({ 'goal-direction': 'at-most', 'goal-measure': 'amount', 'goal-target': 1600, 'goal-unit': ' kcal ' });
        expect(control('goal-unit').value).toBe('kcal');
        expect(part('goal-line').textContent).toBe(`The task succeeds at ${(1600).toLocaleString()} kcal or less.`);
      });

      it('offers the four measures, and the unit only for Amount and Latest value', async () => {
        choose('goal-mode', 'at-least');
        expect([...control('goal-measure').options].map((option) => [option.value, option.textContent])).toEqual([
          ['checks', 'Check count'], ['time', 'Time spent'], ['amount', 'Amount (sum)'], ['reading', 'Latest value'],
        ]);
        change(control('goal-measure'), 'time');
        expect([control('goal-unit').closest('[data-part]').hidden, part('goal-time').hidden, part('target').hidden]).toEqual([true, false, true]);
        change(control('goal-measure'), 'reading');
        expect([control('goal-unit').closest('[data-part]').hidden, part('goal-time').hidden, part('target').hidden]).toEqual([false, true, false]);
        expect(store.updateRules).not.toHaveBeenCalled();
      });

      it('saves nothing until Save, then saves the changed goal fields in one rule edit (Rule 2)', async () => {
        await refillWith({ 'goal-direction': 'at-least', 'goal-measure': 'checks', 'goal-target': 3 });
        expect(bar().hidden).toBe(true);
        change(control('goal-measure'), 'amount');
        change(control('goal-target'), '1600.5');
        typeAndLeave(control('goal-unit'), ' kcal ');
        await new Promise((resolve) => setTimeout(resolve, 0));
        expect(store.updateRules).not.toHaveBeenCalled();
        expect(bar().hidden).toBe(false);
        // Cancel is secondary and comes first; Save is the primary button.
        expect([...bar().querySelectorAll('button')].map((button) => [button.textContent, button.className])).toEqual([
          ['Cancel', 'button button--secondary'], ['Save', 'button'],
        ]);
        groupButton('goal', 'Save').click();
        await vi.waitFor(() => expect(store.updateRules).toHaveBeenCalledWith('t1', { 'goal-measure': 'amount', 'goal-target': 1600.5, 'goal-unit': 'kcal' }));
        expect(store.updateRules).toHaveBeenCalledTimes(1);
        expect(store.updateTask).not.toHaveBeenCalled();
        expect(bar().hidden).toBe(true);
        expect(document.activeElement).toBe(control('goal-unit'));
        await refillWith({ 'goal-direction': 'at-least', 'goal-measure': 'amount', 'goal-target': 1600.5, 'goal-unit': 'kcal' });
        typeAndLeave(control('goal-unit'), '');
        groupButton('goal', 'Save').click();
        await vi.waitFor(() => expect(store.updateRules).toHaveBeenLastCalledWith('t1', { 'goal-unit': null }));
      });

      it('saves the goal with Enter in any of its fields', async () => {
        await refillWith({ 'goal-direction': 'at-least', 'goal-measure': 'checks', 'goal-target': 3 });
        change(control('goal-target'), '4');
        key(control('goal-target'), 'Enter');
        await vi.waitFor(() => expect(store.updateRules).toHaveBeenCalledWith('t1', { 'goal-target': 4 }));
        await refillWith({ 'goal-direction': 'at-least', 'goal-measure': 'checks', 'goal-target': 4 });
        choose('goal-mode', 'check');
        key(control('goal-mode'), 'Enter');
        await vi.waitFor(() => expect(store.updateRules).toHaveBeenLastCalledWith('t1', { 'goal-target': 1 }));
        expect(close).not.toHaveBeenCalled();
      });

      it('restores every goal field with Cancel, saving nothing and keeping the panel open', async () => {
        await refillWith({ 'goal-direction': 'at-least', 'goal-measure': 'time', 'goal-target': 12000 });
        change(control('goal-hours'), '5');
        change(control('goal-minutes'), '75');
        expect(errorOf(control('goal-minutes'))).toBe('Enter whole hours and minutes, at least 1 minute in all; beside hours, minutes go up to 59.');
        groupButton('goal', 'Cancel').click();
        expect([control('goal-hours').value, control('goal-minutes').value]).toEqual(['3', '20']);
        expect(errorOf(control('goal-minutes'))).toBeNull();
        expect(bar().hidden).toBe(true);
        expect(document.activeElement).toBe(control('description'));
        choose('goal-mode', 'at-most');
        change(control('goal-measure'), 'amount');
        draftButton('Cancel').click();
        expect([checked('goal-mode'), control('goal-measure').value]).toEqual(['at-least', 'time']);
        expect([part('goal-time').hidden, part('target').hidden]).toEqual([false, true]);
        expect(bar().hidden).toBe(true);
        expect(close).not.toHaveBeenCalled();
        await new Promise((resolve) => setTimeout(resolve, 0));
        expect(store.updateRules).not.toHaveBeenCalled();
      });

      it('keeps a goal draft over a store change and reports it to the panel until Cancel', async () => {
        await refillWith({ 'goal-direction': 'at-least', 'goal-measure': 'checks', 'goal-target': 3 });
        expect(editor.hasChanges()).toBe(false);
        change(control('goal-target'), '7');
        expect(editor.hasChanges()).toBe(true);
        await refillWith({ 'goal-direction': 'at-least', 'goal-measure': 'checks', 'goal-target': 5 });
        expect(control('goal-target').value).toBe('7');
        groupButton('goal', 'Cancel').click();
        expect(control('goal-target').value).toBe('5');
        expect(editor.hasChanges()).toBe(false);
      });

      it('resets a target that the new measure cannot hold to 1', async () => {
        await refillWith({ 'goal-measure': 'amount', 'goal-target': 0.5 });
        change(control('goal-measure'), 'checks');
        expect(control('goal-target').value).toBe('1');
        groupButton('goal', 'Save').click();
        await vi.waitFor(() => expect(store.updateRules).toHaveBeenCalledWith('t1', { 'goal-measure': 'checks', 'goal-target': 1 }));
      });

      it('takes a whole number for checks, and rejects 0, decimals, and numbers above 999,999,999,999', async () => {
        await refillWith({ 'goal-measure': 'checks', 'goal-target': 3 });
        for (const bad of ['0', '2.5', '1000000000000', '-1', 'abc']) {
          change(control('goal-target'), bad);
          expect(errorOf(control('goal-target'))).toBe('Enter a whole number from 1 to 999,999,999,999.');
          groupButton('goal', 'Save').click();
        }
        await new Promise((resolve) => setTimeout(resolve, 0));
        expect(store.updateRules).not.toHaveBeenCalled();
        change(control('goal-target'), '999999999999');
        expect(errorOf(control('goal-target'))).toBeNull();
        groupButton('goal', 'Save').click();
        await vi.waitFor(() => expect(store.updateRules).toHaveBeenCalledWith('t1', { 'goal-target': 999999999999 }));
      });

      it('takes up to 3 decimals from 0 for amounts and readings', async () => {
        await refillWith({ 'goal-measure': 'reading', 'goal-target': 80 });
        for (const bad of ['-0.5', '1.2345', '1000000000000']) {
          change(control('goal-target'), bad);
          expect(errorOf(control('goal-target'))).toBe('Enter a number from 0 to 999,999,999,999.999, with at most 3 decimals.');
          groupButton('goal', 'Save').click();
        }
        await new Promise((resolve) => setTimeout(resolve, 0));
        expect(store.updateRules).not.toHaveBeenCalled();
        change(control('goal-target'), '0');
        groupButton('goal', 'Save').click();
        await vi.waitFor(() => expect(store.updateRules).toHaveBeenCalledWith('t1', { 'goal-target': 0 }));
        change(control('goal-target'), '79.875');
        groupButton('goal', 'Save').click();
        await vi.waitFor(() => expect(store.updateRules).toHaveBeenLastCalledWith('t1', { 'goal-target': 79.875 }));
      });

      it('takes hours and minutes for time, saved as seconds, and shows them split', async () => {
        await refillWith({ 'goal-measure': 'time', 'goal-target': 12000 });
        expect([control('goal-hours').value, control('goal-minutes').value]).toEqual(['3', '20']);
        expect(control('goal-target').closest('[data-part]').hidden).toBe(true);
        expect(part('goal-line').textContent).toBe('The task succeeds at 3 h 20 min or more.');
        change(control('goal-hours'), '1');
        groupButton('goal', 'Save').click();
        await vi.waitFor(() => expect(store.updateRules).toHaveBeenLastCalledWith('t1', { 'goal-target': 4800 }));
        change(control('goal-minutes'), '60');
        expect(errorOf(control('goal-minutes'))).toBe('Enter whole hours and minutes, at least 1 minute in all; beside hours, minutes go up to 59.');
        groupButton('goal', 'Save').click();
        control('goal-hours').value = '0';
        change(control('goal-minutes'), '0');
        expect(errorOf(control('goal-minutes'))).toBe('Enter whole hours and minutes, at least 1 minute in all; beside hours, minutes go up to 59.');
        groupButton('goal', 'Save').click();
        await new Promise((resolve) => setTimeout(resolve, 0));
        expect(store.updateRules).toHaveBeenCalledTimes(1);
      });

      it.each(['', '0'])('moves each 60 minutes into hours while hours reads "%s"', async (blank) => {
        await refillWith({ 'goal-measure': 'time', 'goal-target': 1800 });
        control('goal-hours').value = blank;
        change(control('goal-minutes'), '135');
        expect([control('goal-hours').value, control('goal-minutes').value]).toEqual(['2', '15']);
        expect(errorOf(control('goal-minutes'))).toBeNull();
        expect(control('goal-minutes').hasAttribute('max')).toBe(false);
        groupButton('goal', 'Save').click();
        await vi.waitFor(() => expect(store.updateRules).toHaveBeenLastCalledWith('t1', { 'goal-target': 8100 }));
      });

      it('rejects a unit of more than 20 characters', async () => {
        await refillWith({ 'goal-measure': 'amount', 'goal-target': 5 });
        typeAndLeave(control('goal-unit'), 'k'.repeat(21));
        expect(errorOf(control('goal-unit'))).toBe('A unit holds at most 20 characters.');
        groupButton('goal', 'Save').click();
        await new Promise((resolve) => setTimeout(resolve, 0));
        expect(store.updateRules).not.toHaveBeenCalled();
      });

      it('turns back to a plain check with Check, clearing measure, target, and unit', async () => {
        await refillWith({ 'goal-direction': 'at-most', 'goal-measure': 'amount', 'goal-target': 5, 'goal-unit': 'kcal', 'recurrence-unit': 'day',
          'recurrence-interval': 1, timezone: 'UTC' });
        choose('goal-mode', 'check');
        groupButton('goal', 'Save').click();
        await vi.waitFor(() => expect(store.updateRules).toHaveBeenCalledWith('t1', {
          'goal-direction': 'at-least', 'goal-measure': 'checks', 'goal-target': 1, 'goal-unit': null,
        }));
      });

      it('keeps At least on a plain check goal after Save, without a rule edit', async () => {
        choose('goal-mode', 'at-least');
        groupButton('goal', 'Save').click();
        await new Promise((resolve) => setTimeout(resolve, 0));
        expect(store.updateRules).not.toHaveBeenCalled();
        expect(checked('goal-mode')).toBe('at-least');
        expect(bar().hidden).toBe(true);
      });

      it('saves At most only with a due time or a recurrence, and says so otherwise', async () => {
        choose('goal-mode', 'at-most');
        groupButton('goal', 'Save').click();
        expect(goalError().textContent).toBe('At most needs a due time or a recurrence.');
        expect(bar().hidden).toBe(false);
        groupButton('goal', 'Cancel').click();
        expect(goalError().textContent).toBe('');
        expect(store.updateRules).not.toHaveBeenCalled();
        await refillWith({ 'due-time': '2026-11-08T22:59:00.000Z' });
        choose('goal-mode', 'at-most');
        groupButton('goal', 'Save').click();
        await vi.waitFor(() => expect(store.updateRules).toHaveBeenCalledWith('t1', { 'goal-direction': 'at-most' }));
        expect(goalError().textContent).toBe('');
      });

      it('refuses to clear the due time or the recurrence of an At most goal', async () => {
        // 23:59 local time is a date-only due date in every timezone, so the time field stays empty.
        await refillWith({ 'goal-direction': 'at-most', 'due-time': new Date(2026, 10, 8, 23, 59).toISOString() });
        const date = control('due-date');
        typeAndLeave(date, '');
        draftButton('Save').click();
        await vi.waitFor(() => expect(errorOf(date)).toBe('At most needs a due time or a recurrence.'));
        draftButton('Cancel').click();
        await refillWith({ 'goal-direction': 'at-most', 'recurrence-unit': 'week', 'recurrence-interval': 1, timezone: 'UTC' });
        choose('recurrence-unit', '');
        groupButton('recurrence', 'Save').click();
        expect(goalError().textContent).toBe('At most needs a due time or a recurrence.');
        await new Promise((resolve) => setTimeout(resolve, 0));
        expect(store.updateRules).not.toHaveBeenCalled();
      });
    });

    describe('time window', () => {
      const START = '2026-11-04T09:00:00.000Z';

      it('shows Starts, Due, and When overdue under one heading, hiding When overdue until a due time is set', async () => {
        expect(part('start')).not.toBeNull();
        expect(document.querySelector('[data-section="window"] .editor-panel__section-title').textContent).toBe('Time window');
        expect(control('start-time').type).toBe('datetime-local');
        expect(part('overdue').hidden).toBe(true);
        await refillWith({ 'due-time': '2026-11-08T22:59:00.000Z' });
        expect(part('overdue').hidden).toBe(false);
        expect([...part('overdue').querySelectorAll('input')].map((radio) => radio.value)).toEqual(['keep', 'fail']);
        expect([...part('overdue').querySelectorAll('label')].map((label) => label.textContent.trim())).toEqual(['Keep open', 'Fail']);
      });

      it('saves When overdue as keep or fail, and reads a stored cancel as Fail', async () => {
        await refillWith({ 'due-time': '2026-11-08T22:59:00.000Z' });
        choose('overdue', 'fail');
        draftButton('Save').click();
        await vi.waitFor(() => expect(store.updateRules).toHaveBeenCalledWith('t1', { 'overdue-handling': 'fail' }));
        await refillWith({ 'due-time': '2026-11-08T22:59:00.000Z', 'overdue-handling': 'cancel' });
        expect(checked('overdue')).toBe('fail');
        expect(store.updateTask).not.toHaveBeenCalled();
      });

      it('hides When overdue for an at most goal, which always gets a verdict at its due time', async () => {
        await refillWith({ 'due-time': '2026-11-08T22:59:00.000Z', 'goal-direction': 'at-most' });
        expect(part('due').hidden).toBe(false);
        expect(part('overdue').hidden).toBe(true);
      });

      it('hides Due and When overdue of a recurring task, naming the period as its window', async () => {
        await refillWith({ 'recurrence-unit': 'week', 'recurrence-interval': 1, timezone: 'Europe/Brussels', 'due-time': null });
        expect([part('due').hidden, part('overdue').hidden]).toEqual([true, true]);
        expect(part('window-note').hidden).toBe(false);
        expect(part('window-note').textContent).toBe('Each week ends the window, so Due hides.');
      });

      it('saves Starts as a time and clears it, and keeps it before the due time and the end date', async () => {
        const start = control('start-time');
        typeAndLeave(start, '2030-05-06T09:30');
        draftButton('Save').click();
        await vi.waitFor(() => expect(store.updateRules).toHaveBeenLastCalledWith('t1', { 'start-time': new Date(2030, 4, 6, 9, 30).toISOString() }));
        await refillWith({ 'start-time': new Date(2030, 4, 6, 9, 30).toISOString() });
        typeAndLeave(control('start-time'), '');
        draftButton('Save').click();
        await vi.waitFor(() => expect(store.updateRules).toHaveBeenLastCalledWith('t1', { 'start-time': null }));
        await refillWith({ 'due-time': '2030-05-05T09:00:00.000Z' });
        typeAndLeave(control('start-time'), '2030-05-06T10:00');
        draftButton('Save').click();
        expect(errorOf(control('start-time'))).toBe('Starts must be before the due time.');
        draftButton('Cancel').click();
        await refillWith({ 'recurrence-unit': 'day', 'recurrence-interval': 1, timezone: 'UTC', 'recurrence-end-date': '2030-05-01' });
        typeAndLeave(control('start-time'), '2030-05-06T11:00');
        draftButton('Save').click();
        expect(errorOf(control('start-time'))).toBe('Starts must be before the recurrence end date.');
        expect(store.updateRules).toHaveBeenCalledTimes(2);
      });

      it('fills Starts from the rules, shown as a local date and time', async () => {
        await refillWith({ 'start-time': START });
        const start = new Date(START);
        const pad = (number) => String(number).padStart(2, '0');
        expect(control('start-time').value).toBe(`${start.getFullYear()}-${pad(start.getMonth() + 1)}-${pad(start.getDate())}T${pad(start.getHours())}:${pad(start.getMinutes())}`);
      });

      it('shows Starts as text once period 1 ended, a later period runs, or a user event happened', async () => {
        expect(control('start-time').closest('[data-part]').hidden).toBe(false);
        await refillWith({ 'start-time': START }, { occurrence: 2 });
        expect([control('start-time').closest('[data-part]').hidden, part('start-text').hidden]).toEqual([true, false]);
        expect(part('start-text').textContent).toContain('Starts ');
        await refillWith({ 'start-time': START }, { status: 'completed', progress: 1, 'close-time': '2026-11-05T09:00:00.000Z' });
        expect(part('start-text').hidden).toBe(false);
        store.eventsOfTask = vi.fn(async () => [{ id: 'e1', 'task-id': 't1', occurrence: 1, type: 'log', 'creation-time': START }]);
        await refillWith({ 'start-time': START });
        expect(part('start-text').hidden).toBe(false);
        store.eventsOfTask = vi.fn(async () => [{ id: 'e0', 'task-id': 't1', occurrence: 1, type: 'create', 'creation-time': START }]);
        await refillWith({ 'start-time': START });
        expect(part('start-text').hidden).toBe(true);
      });
    });

    describe('recurrence', () => {
      const details = () => document.querySelector('[data-section="recurrence"] .task-editor__recurrence');

      /**
       * Fill the editor with a weekly task, every two weeks, ending after 10 occurrences.
       * @returns {Promise<void>} resolves once filled
       */
      const refillWeekly = () => refillWith({ 'recurrence-unit': 'week', 'recurrence-interval': 2, 'recurrence-end-count': 10,
        timezone: 'Europe/Brussels', 'due-time': null, 'overdue-handling': null });

      it('offers Never, Day, Week, Month, and Year, and hides the recurrence details until a unit is chosen', async () => {
        expect(document.querySelector('[data-section="recurrence"] .field__label').textContent).toBe('Recurrence');
        expect([...document.querySelectorAll('select[name="recurrence-unit"] option')].map((option) => [option.value, option.textContent.trim()])).toEqual([
          ['', 'Never'], ['day', 'Day'], ['week', 'Week'], ['month', 'Month'], ['year', 'Year'],
        ]);
        expect(checked('recurrence-unit')).toBe('');
        expect(details().hidden).toBe(true);
        expect(bar().hidden).toBe(true);
      });

      it('makes a one-off task yearly in the browser timezone once saved', async () => {
        const browserZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
        choose('recurrence-unit', 'year');
        expect(details().hidden).toBe(false);
        expect([control('recurrence-interval').value, control('timezone').value]).toEqual(['1', browserZone]);
        expect(store.updateRules).not.toHaveBeenCalled();
        expect([...bar().querySelectorAll('button')].map((button) => [button.textContent, button.className])).toEqual([
          ['Cancel', 'button button--secondary'], ['Save', 'button'],
        ]);
        groupButton('recurrence', 'Save').click();
        await vi.waitFor(() => expect(store.updateRules).toHaveBeenCalledWith('t1', {
          'recurrence-unit': 'year', 'recurrence-interval': 1, timezone: browserZone,
        }));
        expect(document.activeElement).toBe(control('description'));
      });

      it('fills the details of a recurring task and saves their changes together with Save', async () => {
        await refillWeekly();
        expect(details().hidden).toBe(false);
        expect([checked('recurrence-unit'), control('recurrence-interval').value, control('recurrence-end-date').value,
          control('recurrence-end-count').value, control('timezone').value]).toEqual(['week', '2', '', '10', 'Europe/Brussels']);
        typeAndLeave(control('recurrence-interval'), '3');
        typeAndLeave(control('recurrence-end-date'), '2026-12-31');
        typeAndLeave(control('recurrence-end-count'), '');
        typeAndLeave(control('timezone'), 'Asia/Tokyo');
        await new Promise((resolve) => setTimeout(resolve, 0));
        expect(store.updateRules).not.toHaveBeenCalled();
        groupButton('recurrence', 'Save').click();
        await vi.waitFor(() => expect(store.updateRules).toHaveBeenCalledTimes(1));
        expect(store.updateRules).toHaveBeenCalledWith('t1', {
          'recurrence-interval': 3, 'recurrence-end-date': '2026-12-31', 'recurrence-end-count': null, timezone: 'Asia/Tokyo',
        });
      });

      it('saves the recurrence with Enter in any of its fields', async () => {
        await refillWeekly();
        change(control('recurrence-interval'), '4');
        key(control('recurrence-interval'), 'Enter');
        await vi.waitFor(() => expect(store.updateRules).toHaveBeenCalledWith('t1', { 'recurrence-interval': 4 }));
      });

      it('shows field errors for an interval outside 1 to 99, an end count below 1, a short year, and an unknown timezone', async () => {
        await refillWeekly();
        typeAndLeave(control('recurrence-interval'), '100');
        typeAndLeave(control('recurrence-end-count'), '0');
        typeAndLeave(control('recurrence-end-date'), '0202-05-11');
        typeAndLeave(control('timezone'), 'Mars/Olympus');
        groupButton('recurrence', 'Save').click();
        expect(errorOf(control('recurrence-interval'))).toBe('Enter a whole number from 1 to 99.');
        expect(errorOf(control('recurrence-end-count'))).toBe('Enter a whole number of at least 1, or leave it empty.');
        expect(errorOf(control('recurrence-end-date'))).toBe('Enter a four-digit year.');
        expect(errorOf(control('timezone'))).toBe('Enter a timezone such as Europe/Brussels.');
        await new Promise((resolve) => setTimeout(resolve, 0));
        expect(store.updateRules).not.toHaveBeenCalled();
      });

      it('restores every recurrence field with Cancel, saving nothing and keeping the panel open', async () => {
        await refillWeekly();
        change(control('recurrence-interval'), '5');
        choose('recurrence-unit', 'month');
        groupButton('recurrence', 'Cancel').click();
        expect([checked('recurrence-unit'), control('recurrence-interval').value]).toEqual(['week', '2']);
        expect(bar().hidden).toBe(true);
        expect(document.activeElement).toBe(control('description'));
        change(control('recurrence-end-count'), '3');
        choose('recurrence-unit', '');
        expect(details().hidden).toBe(true);
        draftButton('Cancel').click();
        expect([checked('recurrence-unit'), control('recurrence-end-count').value, details().hidden]).toEqual(['week', '10', false]);
        expect(close).not.toHaveBeenCalled();
        await new Promise((resolve) => setTimeout(resolve, 0));
        expect(store.updateRules).not.toHaveBeenCalled();
      });

      it('stops the recurrence with Never once saved', async () => {
        await refillWeekly();
        choose('recurrence-unit', '');
        expect(details().hidden).toBe(true);
        groupButton('recurrence', 'Save').click();
        await vi.waitFor(() => expect(store.updateRules).toHaveBeenCalledWith('t1', { 'recurrence-unit': null }));
      });
    });

    describe('danger zone', () => {
      const cancel = () => document.querySelector('.editor-panel__danger button[data-action="cancel-task"]');

      it('holds Cancel task and Delete task, and Cancel task posts cancel', async () => {
        expect([...document.querySelectorAll('.editor-panel__danger button')].map((button) => button.textContent)).toEqual(['Cancel task', 'Delete task']);
        expect(document.querySelector('[data-section="danger"] .editor-panel__section-title').textContent).toBe('Danger zone');
        expect(await clickAndCollect(cancel())).toEqual([['t1', 'cancel']]);
      });

      it('reads Uncancel on a cancelled task, which posts reopen', async () => {
        await refill({ status: 'cancelled' });
        expect(cancel().textContent).toBe('Uncancel');
        expect(cancel().disabled).toBe(false);
        expect(await clickAndCollect(cancel())).toEqual([['t1', 'reopen']]);
      });

      it('disables Cancel task on a finished task, with its tooltip', async () => {
        await refill({ status: 'completed' });
        expect([cancel().disabled, cancel().title]).toEqual([true, 'A finished task cannot be cancelled.']);
      });
    });

    describe('history', () => {
      const EVENTS = [
        { id: 'e2', 'task-id': 't1', occurrence: 1, 'creation-time': '2026-11-04T10:00:00.000Z', 'owner-id': null, type: 'complete', details: null },
        { id: 'e1', 'task-id': 't1', occurrence: 1, 'creation-time': '2026-11-04T09:00:00.000Z', 'owner-id': null, type: 'create', details: null },
      ];
      const OCCURRENCES = [{ 'task-id': 't1', ...TASK['current-occurrence'], progress: 1, status: 'completed' }];

      it('shows a summary of local history counts', async () => {
        store.eventsOfTask = vi.fn(async () => [...EVENTS, { ...EVENTS[0], id: 'log', type: 'log' }]);
        store.occurrencesOfTask = vi.fn(async () => OCCURRENCES);
        document.querySelector('[data-section="history"] button[data-action="history"]').click();
        await vi.waitFor(() => expect(document.querySelector('[data-history="summary"]')?.textContent).toContain('Entries1'));
        expect(document.querySelector('[data-history="summary"]').textContent).toContain('100%');
      });

      it('lists the occurrences of the local stores in local mode, without an events list', async () => {
        store.eventsOfTask = vi.fn(async () => [...EVENTS].reverse());
        store.occurrencesOfTask = vi.fn(async () => OCCURRENCES);
        document.querySelector('[data-section="history"] button[data-action="history"]').click();
        const first = () => document.querySelector('[data-history="occurrences"] [data-occurrence="1"]');
        await vi.waitFor(() => expect(first()).not.toBeNull());
        expect(first().querySelector('.task-history__item-number').textContent).toBe('#1');
        expect(first().querySelector('.task-history__fold-status').title).toBe('Completed');
        expect(document.querySelector('[data-history="events"]')).toBeNull();
      });
    });
  });

  it('shows a field error for a year with fewer than four digits and saves nothing', async () => {
    const date = document.querySelector('input[name="due-date"]');
    typeAndLeave(date, '0202-05-11');
    saveDraft();
    await vi.waitFor(() => expect(errorOf(date)).toBe('Enter a four-digit year.'));
    expect(store.updateRules).not.toHaveBeenCalled();
  });

  it('announces a field error through a live region', async () => {
    typeAndLeave(document.querySelector('textarea[name="description"]'), '');
    await vi.waitFor(() => expect(document.querySelector('[data-live-region="polite"]')?.textContent).toBe('Enter a description.'));
  });

  it('fills a focused field that was left unchanged with the newest stored value', async () => {
    const description = document.querySelector('textarea[name="description"]');
    description.focus();
    store.getTask.mockImplementation(async () => ({ ...TASK, description: 'Buy paint, changed in another tab' }));
    store.listeners.forEach((listener) => listener({ operation: 'updateTask', remote: true }));
    await vi.waitFor(() => expect(store.listsOfTask).toHaveBeenCalledTimes(2));
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(description.value).toBe('Buy paint');
    description.blur();
    expect(description.value).toBe('Buy paint, changed in another tab');
  });

  it('cancels only the note edit on Escape in its field', async () => {
    store.notesOfTask.mockImplementation(async () => [{
      id: 'n1', 'task-id': 't1', text: 'Two coats', 'owner-id': null, 'creation-time': TASK['creation-time'], 'last-update-time': TASK['creation-time'],
    }]);
    store.listeners.forEach((listener) => listener({ operation: 'addNote', remote: true }));
    await vi.waitFor(() => expect(document.querySelector('.note')).not.toBeNull());
    document.querySelector('.note [data-role="more"]').click();
    document.querySelector('.note [data-role="menu-edit"]').click();
    const edit = document.querySelector('textarea[name="edit-note"]');
    expect(document.activeElement).toBe(edit);
    edit.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
    expect(document.querySelector('textarea[name="edit-note"]')).toBeNull();
    expect(close).not.toHaveBeenCalled();
    expect(document.activeElement).toBe(document.querySelector('.note [data-role="more"]'));
  });

  describe('note links', () => {
    const OCC1 = {
      occurrence: 1, 'start-time': '2026-11-04T00:00:00.000Z', 'due-time': '2026-11-05T00:00:00.000Z', 'goal-target': 1,
      progress: 1, status: 'completed', 'close-time': '2026-11-05T00:00:00.000Z',
    };
    const OCC2 = { ...OCC1, occurrence: 2, 'start-time': '2026-11-05T00:00:00.000Z', 'due-time': '2026-11-06T00:00:00.000Z', progress: 0, status: 'ready', 'close-time': null };
    const DAILY = {
      ...TASK, 'lifecycle-rules': { ...TASK['lifecycle-rules'], 'recurrence-unit': 'day', 'recurrence-interval': 1, timezone: 'UTC', 'due-time': null, 'overdue-handling': null },
      'current-occurrence': OCC2,
    };
    const note = (id, occurrence, time) => ({ id, 'task-id': 't1', text: `Note ${id}`, 'owner-id': null, occurrence, 'creation-time': time, 'last-update-time': time });
    const NOTES = [
      note('n4', null, '2026-11-05T12:00:00.000Z'), note('n3', 1, '2026-11-05T11:00:00.000Z'),
      note('n2', 2, '2026-11-05T10:00:00.000Z'), note('n1', null, '2026-11-04T10:00:00.000Z'), note('n0', 1, '2026-11-04T09:00:00.000Z'),
    ];

    /**
     * Show the daily task with its notes and occurrences in the editor.
     * @returns {Promise<void>} resolves once the notes show
     */
    async function showDaily() {
      store.getTask.mockImplementation(async () => ({ ...DAILY }));
      store.occurrencesOfTask.mockImplementation(async () => [{ 'task-id': 't1', ...OCC1 }, { 'task-id': 't1', ...OCC2 }]);
      store.notesOfTask.mockImplementation(async () => NOTES);
      store.listeners.forEach((listener) => listener({ operation: 'addNote', remote: true }));
      await vi.waitFor(() => expect(document.querySelectorAll('.note')).toHaveLength(5));
    }

    it('names a one-day occurrence by its day once, and a longer one by its first and last day', () => {
      const day = { format: (value) => `D${new Date(value).getUTCDate()}` };
      expect(occurrenceLabel({ occurrence: 1, 'start-time': '2026-11-03T00:00:00Z', 'due-time': '2026-11-04T00:00:00Z' }, day)).toBe('#1 · D3');
      expect(occurrenceLabel({ occurrence: 2, 'start-time': '2026-11-03T00:00:00Z', 'due-time': '2026-11-10T00:00:00Z' }, day)).toBe('#2 · D3 – D9');
    });

    it('lists the global notes, then the current occurrence, then earlier ones, each earlier note marked with its occurrence', async () => {
      await showDaily();
      const shown = [...document.querySelectorAll('.note')];
      expect(shown.map((item) => item.dataset.noteId)).toEqual(['n4', 'n1', 'n2', 'n3', 'n0']);
      // Global notes and notes on the current occurrence need no mark; earlier ones name theirs.
      expect(shown.slice(0, 3).map((item) => item.querySelector('.note__occurrence'))).toEqual([null, null, null]);
      expect(shown[3].querySelector('.note__occurrence').textContent).toContain('#1');
      expect(shown[4].querySelector('.note__occurrence').textContent).toContain('#1');
    });

    it('keeps own notes of earlier occurrences editable and deletable', async () => {
      await showDaily();
      document.querySelector('[data-note-id="n3"] [data-role="more"]').click();
      document.querySelector('[data-note-id="n3"] [data-role="menu-edit"]').click();
      change(document.querySelector('[data-note-id="n3"] select[name="note-link"]'), '');
      document.querySelector('[data-note-id="n3"] [data-role="save"]').click();
      await vi.waitFor(() => expect(store.editNote).toHaveBeenCalledWith('n3', { text: 'Note n3', occurrence: null }));
      expect(document.querySelector('[data-note-id="n0"] [data-role="more"]')).not.toBeNull();
    });

    it('offers every occurrence up to the current one, even when the store holds only the current one', async () => {
      const third = { ...OCC2, occurrence: 3 };
      store.getTask.mockImplementation(async () => ({ ...DAILY, 'current-occurrence': third }));
      store.occurrencesOfTask.mockImplementation(async () => [{ 'task-id': 't1', ...third }]);
      store.notesOfTask.mockImplementation(async () => NOTES);
      store.listeners.forEach((listener) => listener({ operation: 'rollOverTask', remote: true }));
      await vi.waitFor(() => expect(document.querySelectorAll('.note')).toHaveLength(5));
      document.querySelector('[data-note-id="n4"] [data-role="more"]').click();
      document.querySelector('[data-note-id="n4"] [data-role="menu-edit"]').click();
      const link = document.querySelector('[data-note-id="n4"] select[name="note-link"]');
      expect([...link.options].map((option) => option.textContent.split(' · ')[0])).toEqual(['Whole task', '#3', '#2', '#1']);
    });

    it('shows note changes in an open history without a refresh', async () => {
      await showDaily();
      store.eventsOfTask = vi.fn(async () => []);
      document.querySelector('[data-section="history"] button[data-action="history"]').click();
      const notesOf = (number) => [...document.querySelectorAll(`[data-history="occurrences"] [data-occurrence="${number}"] [data-record="note"]`)]
        .map((item) => item.textContent);
      await vi.waitFor(() => expect(notesOf(1)).toHaveLength(2));
      store.notesOfTask.mockImplementation(async () => [note('n5', 1, '2026-11-05T13:00:00.000Z'), ...NOTES]);
      store.listeners.forEach((listener) => listener({ operation: 'addNote', remote: true }));
      await vi.waitFor(() => expect(notesOf(1)).toHaveLength(3));
      expect(notesOf(1)[0]).toContain('Note n5');
      expect(store.eventsOfTask).toHaveBeenCalledTimes(1);
    });

    it('offers Whole task and each occurrence, newest first, in the note edit form, and saves the chosen link', async () => {
      await showDaily();
      document.querySelector('[data-note-id="n2"] [data-role="more"]').click();
      document.querySelector('[data-note-id="n2"] [data-role="menu-edit"]').click();
      const link = document.querySelector('[data-note-id="n2"] select[name="note-link"]');
      expect([...link.options].map((option) => option.textContent.split(' · ')[0])).toEqual(['Whole task', '#2', '#1']);
      expect(link.selectedOptions[0].textContent).toContain('#2');
      expect(link.labels[0].textContent).toBe('Belongs to');
      change(link, '');
      document.querySelector('[data-note-id="n2"] [data-role="save"]').click();
      await vi.waitFor(() => expect(store.editNote).toHaveBeenCalledWith('n2', { text: 'Note n2', occurrence: null }));
    });

    it('offers the link choice on a one-off task too', async () => {
      store.notesOfTask.mockImplementation(async () => [note('n1', null, TASK['creation-time'])]);
      store.listeners.forEach((listener) => listener({ operation: 'addNote', remote: true }));
      await vi.waitFor(() => expect(document.querySelector('.note')).not.toBeNull());
      document.querySelector('.note [data-role="more"]').click();
      document.querySelector('.note [data-role="menu-edit"]').click();
      const link = document.querySelector('.note select[name="note-link"]');
      expect([...link.options].map((option) => option.textContent.split(' · ')[0])).toEqual(['Whole task', '#1']);
      expect(link.value).toBe('');
      change(link, '1');
      document.querySelector('.note [data-role="save"]').click();
      await vi.waitFor(() => expect(store.editNote).toHaveBeenCalledWith('n1', { text: 'Note n1', occurrence: 1 }));
    });

    it('lists the notes of each occurrence under it in the history, newest first', async () => {
      await showDaily();
      store.eventsOfTask = vi.fn(async () => []);
      document.querySelector('[data-section="history"] button[data-action="history"]').click();
      const notesOf = (number) => [...document.querySelectorAll(`[data-history="occurrences"] [data-occurrence="${number}"] [data-record="note"]`)]
        .map((item) => item.textContent);
      await vi.waitFor(() => expect(notesOf(1)).toHaveLength(2));
      expect(notesOf(1)[0]).toContain('Note n3');
      expect(notesOf(1)[1]).toContain('Note n0');
      expect(notesOf(2)).toHaveLength(1);
      expect(notesOf(2)[0]).toContain('Note n2');
      expect(document.querySelector('[data-history="occurrences"]').textContent).not.toContain('Note n4');
    });
  });

  it('styles Delete task and the note Delete controls as danger', async () => {
    const remove = [...document.querySelectorAll('.editor-panel__danger button')].find((button) => button.textContent === 'Delete task');
    expect(remove.classList.contains('button--danger')).toBe(true);
    expect(remove.classList.contains('button--secondary')).toBe(false);
    store.notesOfTask.mockImplementation(async () => [{
      id: 'n1', 'task-id': 't1', text: 'Two coats', 'owner-id': null, 'creation-time': TASK['creation-time'], 'last-update-time': TASK['creation-time'],
    }]);
    store.listeners.forEach((listener) => listener({ operation: 'addNote', remote: true }));
    await vi.waitFor(() => expect(document.querySelector('.note')).not.toBeNull());
    document.querySelector('.note [data-role="more"]').click();
    expect(document.querySelector('.note [data-role="menu-delete"]').classList.contains('menu__item--danger')).toBe(true);
    expect(document.querySelector('.note [data-role="menu-edit"]').classList.contains('menu__item--danger')).toBe(false);
    document.querySelector('.note [data-role="menu-delete"]').click();
    expect(document.querySelector('.inline-confirm [data-role="delete"]').classList.contains('button--danger')).toBe(true);
    expect(document.querySelector('.inline-confirm [data-role="keep"]').classList.contains('button--danger')).toBe(false);
  });

  it('keeps a typed note draft when the editor closes, and shows it again on reopening', async () => {
    const note = document.querySelector('textarea[name="new-note"]');
    const label = document.querySelector(`label[for="${note.id}"]`);
    expect(label.textContent).toBe('Add or search notes');
    expect(label.classList.contains('field__label--hidden')).toBe(true);
    // Escape keeps the typed draft and closes the panel instead of restoring the empty field.
    note.focus();
    note.value = 'Ask about the primer';
    note.dispatchEvent(new Event('input', { bubbles: true }));
    note.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
    expect(note.value).toBe('Ask about the primer');
    expect(close).toHaveBeenCalledTimes(1);
    panel.update({ name: 'tasks', view: 'tasks', editor: null, params: {} });
    panel.update({ name: 'task', view: 'tasks', editor: 'task', params: { taskId: 't1' } });
    await editor.idle();
    const reopened = document.querySelector('textarea[name="new-note"]');
    expect(reopened.value).toBe('Ask about the primer');
    // The draft also searches the notes, so clear it for the later tests of this task.
    reopened.value = '';
    reopened.dispatchEvent(new Event('input', { bubbles: true }));
  });

  it('neither fills nor closes the panel when a read finishes after the editor was destroyed', async () => {
    let finish;
    store.getTask.mockImplementation(() => new Promise((resolve) => {
      finish = resolve;
    }));
    store.listeners.forEach((listener) => listener({ operation: 'deleteTask', remote: true }));
    await vi.waitFor(() => expect(finish).toBeTypeOf('function'));
    panel.update({ name: 'tasks', view: 'tasks', editor: null, params: {} });
    finish(undefined);
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(close).not.toHaveBeenCalled();
    expect(toaster.show).not.toHaveBeenCalled();
  });

  it('asks "Discard changes?" before Close drops the Configuration draft, and writes nothing on close (Rule 2)', async () => {
    const closeButton = document.querySelector('.editor-panel__header button[aria-label="Close the task editor"]');
    const dialog = () => document.querySelector('dialog');
    for (const [name, value] of [['goal-mode', 'at-least'], ['recurrence-unit', 'week']]) {
      const select = document.querySelector(`select[name="${name}"]`);
      change(select, value);
      expect(editor.hasChanges()).toBe(true);
      closeButton.click();
      expect(dialog()?.open).toBe(true);
      dialog().querySelector('[data-dialog-close="cancel"]').click();
      await vi.waitFor(() => expect(dialog()).toBeNull());
      expect(close).not.toHaveBeenCalled();
      expect(select.value).toBe(value);
      // Cancel drops the draft, so the next Close does not ask.
      document.querySelector('[data-part="config-actions"] [data-action="cancel-config"]').click();
      expect(editor.hasChanges()).toBe(false);
    }
    document.querySelector('input[name="goal-target"]').value = '9';
    change(document.querySelector('select[name="goal-mode"]'), 'at-least');
    panel.update({ name: 'tasks', view: 'tasks', editor: null, params: {} });
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(store.updateRules).not.toHaveBeenCalled();
  });

  it('writes neither a typed due date nor a description when the editor closes before Save', async () => {
    const date = document.querySelector('input[name="due-date"]');
    change(document.querySelector('textarea[name="description"]'), 'Buy blue paint');
    date.focus();
    date.value = '2026-11-08';
    panel.update({ name: 'tasks', view: 'tasks', editor: null, params: {} });
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(store.updateTask).not.toHaveBeenCalled();
    expect(store.updateRules).not.toHaveBeenCalled();
  });

  it('restores the on-focus description and due time on Escape without saving or closing (Rule 1)', async () => {
    const description = document.querySelector('textarea[name="description"]');
    const time = document.querySelector('input[name="due-clock"]');
    const escape = (control) => control.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
    description.focus();
    description.value = 'Buy blue paint';
    escape(description);
    expect(description.value).toBe('Buy paint');
    time.focus();
    time.value = '10:30';
    escape(time);
    expect(time.value).toBe('');
    time.blur();
    description.focus();
    description.blur();
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(close).not.toHaveBeenCalled();
    panel.update({ name: 'tasks', view: 'tasks', editor: null, params: {} });
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(store.updateTask).not.toHaveBeenCalled();
    expect(store.updateRules).not.toHaveBeenCalled();
  });

  it('shows a field error for an empty note and adds nothing (NOT-1)', () => {
    const note = document.querySelector('textarea[name="new-note"]');
    note.value = '  ';
    document.querySelector('.note-thread__actions button').click();
    expect(errorOf(note)).toBe('Enter a note.');
    expect(store.addNote).not.toHaveBeenCalled();
  });

  it('returns focus to the note field after adding a note', async () => {
    const note = document.querySelector('textarea[name="new-note"]');
    note.value = 'A note';
    const add = document.querySelector('.note-thread__actions button');
    add.focus();
    add.click();
    await vi.waitFor(() => expect(store.addNote).toHaveBeenCalled());
    await vi.waitFor(() => expect(document.activeElement).toBe(note));
  });

  describe('tabs', () => {
    /** @returns {HTMLElement[]} the tabs, in order */
    const tabs = () => [...document.querySelectorAll('.task-editor__tabs [role="tablist"] > [role="tab"]')];
    /**
     * Find a tab by its name.
     * @param {string} name the tab name
     * @returns {HTMLElement} the tab
     */
    const tab = (name) => tabs().find((item) => item.textContent === name);
    /**
     * Find the panel of a tab.
     * @param {string} name the tab name
     * @returns {HTMLElement} the panel
     */
    const panelOf = (name) => document.getElementById(tab(name).getAttribute('aria-controls'));
    /** @returns {string} the name of the selected tab */
    const selected = () => tabs().find((item) => item.getAttribute('aria-selected') === 'true').textContent;
    /**
     * Name the parts of a panel in order: its sections and its rules.
     * @param {string} name the tab name
     * @returns {string[]} the parts
     */
    const parts = (name) => [...panelOf(name).querySelectorAll('[data-section], hr')]
      .map((part) => part.dataset.section ?? 'rule');
    /**
     * Press a key on a control.
     * @param {HTMLElement} control the control
     * @param {string} key the key
     */
    const press = (control, key) => control.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }));

    it('shows Status, Notes, Configuration, and History tabs under the header, each linked to its panel, opening on Status (TSK-18)', () => {
      const list = document.querySelector('.task-editor__tabs [role="tablist"]');
      expect(list.getAttribute('aria-label')).toBe('Task sections');
      expect(tabs().map((item) => item.textContent)).toEqual(['Status', 'Notes', 'Configuration', 'History']);
      for (const item of tabs()) {
        const tabPanel = panelOf(item.textContent);
        expect([tabPanel.getAttribute('role'), tabPanel.getAttribute('aria-labelledby')]).toEqual(['tabpanel', item.id]);
      }
      expect(selected()).toBe('Status');
      expect(tabs().map((item) => item.tabIndex)).toEqual([0, -1, -1, -1]);
      expect(['Status', 'Notes', 'Configuration', 'History'].map((name) => panelOf(name).hidden)).toEqual([false, true, true, true]);
      expect(document.querySelector('.editor-panel__body').contains(list)).toBe(true);
      expect(document.querySelector('.editor-panel__header button[aria-label*="More"]')).toBeNull();
      expect(document.querySelector('.task-editor__tabs [role="tablist"] button:not([role="tab"])')).toBeNull();
    });

    it('opens a new task on Configuration when its route asks for it with tab=configuration', async () => {
      panel.update({ name: 'task', view: 'tasks', editor: 'task', params: { taskId: 't2' }, query: 'tab=configuration' });
      await editor.idle();
      expect(selected()).toBe('Configuration');
      expect(tabs().map((item) => item.tabIndex)).toEqual([-1, -1, 0, -1]);
      expect(['Status', 'Notes', 'Configuration', 'History'].map((name) => panelOf(name).hidden)).toEqual([true, true, false, true]);
      expect(document.activeElement).toBe(tab('Configuration'));
    });

    /**
     * Show a daily task in the editor, as a rule edit does.
     * @param {boolean} recurring whether the task repeats
     */
    async function showRecurring(recurring) {
      const next = shapeTask({ ...TASK, id: 't1', description: 'Buy paint' });
      next['lifecycle-rules'] = { ...next['lifecycle-rules'], ...(recurring ? { 'recurrence-unit': 'day', 'recurrence-interval': 1, timezone: 'UTC' } : { 'recurrence-unit': null }) };
      store.getTask.mockImplementation(async () => next);
      const reads = store.listsOfTask.mock.calls.length;
      store.listeners.forEach((listener) => listener({ operation: 'updateRules' }));
      await vi.waitFor(() => expect(store.listsOfTask.mock.calls.length).toBeGreaterThan(reads));
      await editor.idle();
    }

    it('keeps four tabs on a recurring task, at the tab strip font, and opens Status for an old tab=stats route (STAT-1)', async () => {
      await showRecurring(true);
      expect(tabs().map((item) => item.textContent)).toEqual(['Status', 'Notes', 'Configuration', 'History']);
      expect(tabs().filter((item) => item.hidden || item.disabled)).toEqual([]);
      expect(document.querySelectorAll('.task-editor__tabs [role="tabpanel"]')).toHaveLength(4);
      expect(document.querySelector('[data-tab="stats"]')).toBeNull();
      panel.update({ name: 'task', view: 'tasks', editor: 'task', params: { taskId: 't2' }, query: 'tab=stats' });
      await editor.idle();
      expect(tabs().map((item) => item.textContent)).toEqual(['Status', 'Notes', 'Configuration', 'History']);
      expect(selected()).toBe('Status');
      expect(document.activeElement).toBe(tab('Status'));
    });

    it('puts a Stats button beside Refresh on History of a recurring task, opening its stats with the editor as the way back (STAT-1)', async () => {
      /** @returns {HTMLAnchorElement|null} the Stats button of History */
      const stats = () => panelOf('History').querySelector('[data-action="stats"]');
      expect(stats()?.hidden ?? true).toBe(true);
      await showRecurring(true);
      expect(stats().hidden).toBe(false);
      expect(stats().tagName).toBe('A');
      expect(stats().textContent).toBe('Stats');
      expect(stats().className).toBe('button button--secondary');
      expect(stats().getAttribute('href')).toBe(`#/stats/t1?back=${encodeURIComponent('#/tasks/t1')}`);
      // It shares the row of Refresh, which stays last.
      expect(stats().nextElementSibling).toBe(panelOf('History').querySelector('button[data-action="history"]'));
      expect(panelOf('History').querySelector('nav, [role="tablist"] a')).toBeNull();
      // A one-off task, such as one whose Recurrence became Never, shows no Stats button.
      await showRecurring(false);
      expect(stats().hidden).toBe(true);
    });

    it('opens on History with focus on its Stats button when Stats closes back to the editor', async () => {
      await showRecurring(true);
      panel.update({ name: 'task', view: 'tasks', editor: 'task', params: { taskId: 't2' }, query: 'tab=history&focus=stats' });
      await editor.idle();
      expect(selected()).toBe('History');
      expect(panelOf('History').hidden).toBe(false);
      expect(document.activeElement).toBe(panelOf('History').querySelector('[data-action="stats"]'));
      expect(document.activeElement.getAttribute('href')).toBe(`#/stats/t2?back=${encodeURIComponent('#/tasks/t2')}`);
    });

    it('holds the status on Status, the notes on Notes, and Details then History on History', () => {
      expect(parts('Status')).toEqual(['status', 'rule']);
      expect(parts('Notes')).toEqual(['notes']);
      expect(parts('History')).toEqual(['history']);
    });

    it('names the panel with the description in its header, beside Close, on every tab, and follows a change of it (TSK-23)', async () => {
      const heading = () => document.querySelector('.editor-panel__header > [data-part="heading"]');
      const name = () => document.getElementById(document.querySelector('.editor-panel').getAttribute('aria-labelledby'))?.textContent;
      expect(heading().querySelector('.task-editor__heading-text').textContent).toBe('Buy paint');
      expect(heading().querySelector('h2 > .task-editor__heading-text')).not.toBeNull();
      expect(heading().title).toBe('Buy paint');
      expect(name()).toBe('Buy paint');
      expect(document.querySelector('.editor-panel__title')).toBeNull();
      expect(heading().parentElement.classList.contains('task-editor__header')).toBe(true);
      expect(heading().nextElementSibling.getAttribute('aria-label')).toBe('Close the task editor');
      expect(heading().parentElement.nextElementSibling.querySelector('.task-editor__tabs')).not.toBeNull();
      for (const name of ['Notes', 'Configuration', 'History', 'Status']) {
        tab(name).click();
        expect(heading().closest('[hidden]'), name).toBeNull();
      }
      store.getTask.mockImplementation(async () => ({ ...TASK, description: 'Buy blue paint' }));
      store.listeners.forEach((listener) => listener({ operation: 'updateTask', remote: true }));
      await vi.waitFor(() => expect(heading().querySelector('.task-editor__heading-text').textContent).toBe('Buy blue paint'));
      expect(heading().title).toBe('Buy blue paint');
      expect(name()).toBe('Buy blue paint');
    });

    it('holds Description, Lists, Goal, Recurrence, Time window, and the Danger zone on Configuration, with a rule between each', () => {
      expect(parts('Configuration')).toEqual(['description', 'lists', 'goal', 'recurrence', 'window', 'rule', 'danger']);
      expect(panelOf('Configuration').querySelector('.editor-panel__section + hr')).toBeNull();
      for (const [name, title] of [['lists', 'Lists'], ['goal', 'Goal'], ['recurrence', 'Recurrence'], ['window', 'Time window'], ['danger', 'Danger zone']]) {
        const heading = panelOf('Configuration').querySelector(`[data-section="${name}"] .editor-panel__section-title`);
        expect([heading.tagName, heading.textContent]).toEqual([['goal', 'recurrence'].includes(name) ? 'LABEL' : 'H3', title]);
      }
      // The draft bar ends the tab, after the Danger zone (T0450).
      expect(panelOf('Configuration').lastElementChild.dataset.part).toBe('config-actions');
      expect(panelOf('Configuration').lastElementChild.previousElementSibling.dataset.section).toBe('danger');
      expect(panelOf('Configuration').querySelector('[data-part="due"] label').textContent).toBe('Due date');
    });

    it('moves between the tabs with the arrow keys, Home, and End, following the WAI-ARIA tabs pattern', () => {
      tab('Status').focus();
      press(tab('Status'), 'ArrowRight');
      expect([selected(), document.activeElement]).toEqual(['Notes', tab('Notes')]);
      expect(panelOf('Notes').hidden).toBe(false);
      expect(panelOf('Status').hidden).toBe(true);
      press(tab('Notes'), 'End');
      expect([selected(), document.activeElement]).toEqual(['History', tab('History')]);
      press(tab('History'), 'ArrowRight');
      expect(selected()).toBe('Status');
      press(tab('Status'), 'ArrowLeft');
      expect(selected()).toBe('History');
      press(tab('History'), 'Home');
      expect([selected(), document.activeElement]).toEqual(['Status', tab('Status')]);
      expect(tabs().map((item) => item.tabIndex)).toEqual([0, -1, -1, -1]);
    });

    it('opens on Status again for each task, focusing the selected tab', async () => {
      tab('Configuration').click();
      expect(selected()).toBe('Configuration');
      panel.update({ name: 'task', view: 'tasks', editor: 'task', params: { taskId: 't2' } });
      await editor.idle();
      expect(selected()).toBe('Status');
      expect(document.activeElement).toBe(tab('Status'));
      tab('History').click();
      panel.update({ name: 'tasks', view: 'tasks', editor: null, params: {} });
      panel.update({ name: 'task', view: 'tasks', editor: 'task', params: { taskId: 't1' } });
      await editor.idle();
      expect(selected()).toBe('Status');
    });

    it('selects the hidden tab of a field error and focuses that field', async () => {
      let reject;
      store.updateRules.mockImplementation(() => new Promise((_, fail) => {
        reject = fail;
      }));
      tab('Configuration').click();
      change(document.querySelector('select[name="goal-mode"]'), 'at-least');
      const target = document.querySelector('input[name="goal-target"]');
      change(target, '5');
      document.querySelector('[data-part="config-actions"] button:last-child').click();
      await vi.waitFor(() => expect(reject).toBeTypeOf('function'));
      tab('Status').click();
      reject(Object.assign(new Error('The target is too high.'), { name: 'ValidationError' }));
      await vi.waitFor(() => expect(selected()).toBe('Configuration'));
      expect(document.activeElement).toBe(target);
      expect(errorOf(target)).toBe('The target is too high.');
      // A refused Save keeps the draft, with its Save and Cancel.
      expect(target.value).toBe('5');
      expect(document.querySelector('[data-part="config-actions"]').hidden).toBe(false);
      expect(editor.hasChanges()).toBe(true);
    });

    it('loads the history once its tab first shows', async () => {
      store.eventsOfTask = vi.fn(async () => []);
      expect(store.eventsOfTask).not.toHaveBeenCalled();
      tab('History').click();
      await vi.waitFor(() => expect(store.eventsOfTask).toHaveBeenCalledTimes(1));
      await vi.waitFor(() => expect(document.querySelector('[data-section="history"] button[data-action="history"]').textContent).toBe('Refresh'));
      tab('Status').click();
      tab('History').click();
      await new Promise((resolve) => setTimeout(resolve, 0));
      expect(store.eventsOfTask).toHaveBeenCalledTimes(1);
    });

    it('closes on Escape from any tab', () => {
      for (const name of ['Status', 'History']) {
        tab(name).click();
        tab(name).focus();
        press(tab(name), 'Escape');
      }
      expect(close).toHaveBeenCalledTimes(2);
    });

    it('deletes from the Danger zone of Configuration, closing with the Undo toast, and hides the zone with its rule on a deleted task', async () => {
      const zone = panelOf('Configuration').querySelector('[data-section="danger"]');
      const rule = zone.previousElementSibling;
      const remove = () => [...zone.querySelectorAll('button')].find((button) => button.textContent === 'Delete task');
      expect([rule.tagName, zone.hidden, rule.hidden]).toEqual(['HR', false, false]);
      expect(panelOf('Configuration').lastElementChild.previousElementSibling).toBe(zone);
      store.getTask.mockImplementation(async () => ({ ...TASK, 'deletion-time': '2026-11-05T09:00:00.000Z' }));
      store.listeners.forEach((listener) => listener({ operation: 'deleteTask', remote: true }));
      await vi.waitFor(() => expect(zone.hidden).toBe(true));
      expect(rule.hidden).toBe(true);
      store.getTask.mockImplementation(async () => ({ ...TASK }));
      store.listeners.forEach((listener) => listener({ operation: 'restoreTask', remote: true }));
      await vi.waitFor(() => expect(zone.hidden).toBe(false));
      store.deleteTask = vi.fn(async () => {});
      tab('Configuration').click();
      remove().click();
      await vi.waitFor(() => expect(close).toHaveBeenCalledTimes(1));
      expect(toaster.show).toHaveBeenCalledWith('Task moved to the recycle bin.', expect.objectContaining({ undo: true }));
    });

    it('filters the note thread to the notes matching the add field', async () => {
      const note = (id, text) => ({ id, 'task-id': 't1', text, 'owner-id': null, occurrence: null, 'creation-time': TASK['creation-time'], 'last-update-time': TASK['creation-time'] });
      store.notesOfTask.mockImplementation(async () => [note('n2', 'Get the matte white'), note('n1', 'Two coats of PAINT')]);
      store.listeners.forEach((listener) => listener({ operation: 'addNote', remote: true }));
      await vi.waitFor(() => expect(document.querySelectorAll('.note')).toHaveLength(2));
      const field = document.querySelector('textarea[name="new-note"]');
      expect(field.placeholder).toBe('Add or search notes');
      const type = (value) => {
        field.value = value;
        field.dispatchEvent(new Event('input', { bubbles: true }));
      };
      const shown = () => [...document.querySelectorAll('.note')].map((item) => item.dataset.noteId);
      const empty = () => document.querySelector('.note-thread__empty');
      type('paint');
      expect(shown()).toEqual(['n1']);
      expect(empty().hidden).toBe(true);
      type('gloss');
      expect(shown()).toEqual([]);
      expect([empty().hidden, empty().textContent]).toEqual([false, 'No notes match.']);
      type('');
      expect(shown()).toEqual(['n2', 'n1']);
      expect(empty().hidden).toBe(true);
      // A store change keeps the filter of the typed text.
      type(' MATTE ');
      store.listeners.forEach((listener) => listener({ operation: 'addNote', remote: true }));
      await vi.waitFor(() => expect(store.notesOfTask.mock.calls.length).toBeGreaterThan(2));
      await new Promise((resolve) => setTimeout(resolve, 0));
      expect(shown()).toEqual(['n2']);
      type('');
    });
  });
});

describe('mountTaskEditor history while connected', () => {
  let panel;
  let editor;

  afterEach(() => {
    panel.destroy();
  });

  it('reads the events and occurrences from the server routes', async () => {
    resetBody('<div data-editor-slot hidden></div>');
    const store = fakeStore();
    store.eventsOfTask = vi.fn(async () => []);
    store.occurrencesOfTask = vi.fn(async () => []);
    const api = {
      send: vi.fn(async (method, path) => {
        const elements = path.includes('/events')
          ? [{ id: 'e1', 'task-id': 't1', occurrence: 2, 'creation-time': '2026-11-09T00:00:00.000Z', 'owner-id': null, type: 'roll-over', details: null }]
          : [{ 'task-id': 't1', occurrence: 2, 'start-time': '2026-11-08T23:00:00.000Z', 'due-time': '2026-11-15T23:00:00.000Z', 'goal-target': 3,
            progress: 0, status: 'ready', 'close-time': null }];
        return { status: 200, ok: true, headers: { get: () => null }, body: path.includes('page=') ? { elements, 'page-size': 20, 'end-bookmark': null } : elements };
      }),
    };
    const session = { state: () => 'connected' };
    panel = createEditorPanel({
      slot: document.querySelector('[data-editor-slot]'), close: vi.fn(),
      editors: { task: (view, route) => {
        editor = mountTaskEditor(view, route, { store, toaster: { show: vi.fn() }, api, session });
        return editor;
      } },
    });
    panel.update({ name: 'task', view: 'tasks', editor: 'task', params: { taskId: 't1' } });
    await editor.idle();
    document.querySelector('[data-section="history"] button[data-action="history"]').click();
    const second = () => document.querySelector('[data-history="occurrences"] [data-occurrence="2"]');
    await vi.waitFor(() => expect(document.querySelector('[name="history-from"]')).not.toBeNull());
    change(document.querySelector('[name="history-from"]'), '2026-11-01');
    await vi.waitFor(() => expect(second()).not.toBeNull());
    const calls = api.send.mock.calls.map(([method, path]) => [method, path]);
    expect(calls).toContainEqual(['GET', '/api/tasks/t1/events?page=first&page-size=20']);
    expect(calls).toContainEqual(['GET', '/api/tasks/t1/occurrences?page=first&page-size=20']);
    expect(document.querySelector('[data-history="summary"]').textContent).toContain('Entries0');
    expect(second().querySelector('.task-history__item-number').textContent).toBe('#2');
    expect(second().querySelector('.task-history__item-detail').textContent).toBe('0 of 3 done');
  });

  it('shows Starts as text once the server holds a user event of the first period, and as a field before', async () => {
    resetBody('<div data-editor-slot hidden></div>');
    const store = fakeStore();
    store.eventsOfTask = vi.fn(async () => []);
    let events = [{ id: 'e0', 'task-id': 't1', occurrence: 1, 'creation-time': '2026-11-04T09:00:00.000Z', type: 'create' }];
    const api = { send: vi.fn(async () => ({ status: 200, ok: true, headers: { get: () => null }, body: events })) };
    panel = createEditorPanel({
      slot: document.querySelector('[data-editor-slot]'), close: vi.fn(),
      editors: { task: (view, route) => {
        editor = mountTaskEditor(view, route, { store, toaster: { show: vi.fn() }, api, session: { state: () => 'connected' } });
        return editor;
      } },
    });
    panel.update({ name: 'task', view: 'tasks', editor: 'task', params: { taskId: 't1' } });
    await editor.idle();
    const text = () => document.querySelector('[data-part="start-text"]');
    expect(text().hidden).toBe(true);
    events = [...events, { id: 'e1', 'task-id': 't1', occurrence: 1, 'creation-time': '2026-11-05T09:00:00.000Z', type: 'start' }];
    const reads = api.send.mock.calls.length;
    store.listeners.forEach((listener) => listener({ operation: 'postEvent', remote: true }));
    await vi.waitFor(() => expect(api.send.mock.calls.length).toBeGreaterThan(reads));
    await vi.waitFor(() => expect(text().hidden).toBe(false));
    expect(document.querySelector('input[name="start-time"]').closest('[data-part]').hidden).toBe(true);
  });

  it('adds a locally queued user event to an empty server history, so Starts reads as text', async () => {
    resetBody('<div data-editor-slot hidden></div>');
    const store = fakeStore();
    store.eventsOfTask = vi.fn(async () => [{ id: 'q1', 'task-id': 't1', occurrence: 1, 'creation-time': '2026-11-05T09:00:00.000Z', type: 'start' }]);
    const api = { send: vi.fn(async () => ({ status: 200, ok: true, headers: { get: () => null }, body: [] })) };
    panel = createEditorPanel({
      slot: document.querySelector('[data-editor-slot]'), close: vi.fn(),
      editors: { task: (view, route) => {
        editor = mountTaskEditor(view, route, { store, toaster: { show: vi.fn() }, api, session: { state: () => 'connected' } });
        return editor;
      } },
    });
    panel.update({ name: 'task', view: 'tasks', editor: 'task', params: { taskId: 't1' } });
    await editor.idle();
    expect(api.send).toHaveBeenCalledWith('GET', '/api/tasks/t1/events');
    expect(document.querySelector('[data-part="start-text"]').hidden).toBe(false);
  });

  it('falls back to the local events when the server cannot answer', async () => {
    resetBody('<div data-editor-slot hidden></div>');
    const store = fakeStore();
    store.eventsOfTask = vi.fn(async () => [{ id: 'e1', 'task-id': 't1', occurrence: 1, 'creation-time': '2026-11-05T09:00:00.000Z', type: 'log' }]);
    const api = { send: vi.fn(async () => {
      throw new Error('offline');
    }) };
    panel = createEditorPanel({
      slot: document.querySelector('[data-editor-slot]'), close: vi.fn(),
      editors: { task: (view, route) => {
        editor = mountTaskEditor(view, route, { store, toaster: { show: vi.fn() }, api, session: { state: () => 'connected' } });
        return editor;
      } },
    });
    panel.update({ name: 'task', view: 'tasks', editor: 'task', params: { taskId: 't1' } });
    await editor.idle();
    expect(document.querySelector('[data-part="start-text"]').hidden).toBe(false);
  });
});

describe('mountTaskEditor note links while connected', () => {
  let panel;

  afterEach(() => {
    panel.destroy();
  });

  it('labels the earlier occurrences of the link choice from the server occurrences', async () => {
    resetBody('<div data-editor-slot hidden></div>');
    const store = fakeStore();
    const current = { occurrence: 2, 'start-time': '2026-11-05T00:00:00.000Z', 'due-time': '2026-11-06T00:00:00.000Z', 'goal-target': 1,
      progress: 0, status: 'ready', 'close-time': null };
    const first = { ...current, occurrence: 1, 'start-time': '2026-11-04T00:00:00.000Z', 'due-time': '2026-11-05T00:00:00.000Z', 'close-time': '2026-11-05T00:00:00.000Z' };
    store.getTask.mockImplementation(async () => ({
      ...TASK, 'lifecycle-rules': { ...TASK['lifecycle-rules'], 'recurrence-unit': 'day', 'recurrence-interval': 1, timezone: 'UTC' }, 'current-occurrence': current,
    }));
    store.occurrencesOfTask.mockImplementation(async () => [{ 'task-id': 't1', ...current }]);
    store.notesOfTask.mockImplementation(async () => [{
      id: 'n1', 'task-id': 't1', text: 'Hi', 'owner-id': null, occurrence: 2, 'creation-time': current['start-time'], 'last-update-time': current['start-time'],
    }]);
    const api = { send: vi.fn(async () => ({ status: 200, ok: true, headers: { get: () => null }, body: [{ 'task-id': 't1', ...first }, { 'task-id': 't1', ...current }] })) };
    let editor;
    panel = createEditorPanel({
      slot: document.querySelector('[data-editor-slot]'), close: vi.fn(),
      editors: { task: (view, route) => {
        editor = mountTaskEditor(view, route, { store, toaster: { show: vi.fn() }, api, session: { state: () => 'connected' } });
        return editor;
      } },
    });
    panel.update({ name: 'task', view: 'tasks', editor: 'task', params: { taskId: 't1' } });
    await editor.idle();
    await vi.waitFor(() => expect(document.querySelector('.note')).not.toBeNull());
    expect(api.send).not.toHaveBeenCalled();
    document.querySelector('.note [data-role="more"]').click();
    document.querySelector('.note [data-role="menu-edit"]').click();
    const option = () => [...document.querySelector('.note select[name="note-link"]').options].find((candidate) => candidate.value === '1');
    await vi.waitFor(() => expect(option().textContent).toMatch(/^#1 · /));
    expect(api.send.mock.calls.map(([method, path]) => [method, path])).toEqual([['GET', '/api/tasks/t1/occurrences']]);
  });
});

describe('mountTaskEditor first focus after an add', () => {
  let editor;
  let panel;
  let field;
  let link;

  /**
   * Open the task editor of t1 with the focus on an element, in a compact or wide layout.
   * @param {HTMLElement} focused the element that has focus when the editor opens
   * @param {boolean} compact whether the layout is below 64rem
   */
  async function open(focused, compact) {
    vi.spyOn(window, 'matchMedia').mockImplementation((query) => ({ matches: query === '(width < 64rem)' && compact, media: query }));
    focused.focus();
    panel = createEditorPanel({
      slot: document.querySelector('[data-editor-slot]'), close: vi.fn(),
      editors: { task: (view, route) => {
        editor = mountTaskEditor(view, route, { store: fakeStore(), toaster: { show: vi.fn() } });
        return editor;
      } },
    });
    panel.update({ name: 'task', view: 'tasks', editor: 'task', params: { taskId: 't1' } });
    await editor.idle();
  }

  beforeEach(() => {
    resetBody(`<main><a href="#/tasks/t1">Buy paint</a>
      <input data-shortcut="add search" aria-label="Search or add a task"></main><div data-editor-slot hidden></div>`);
    field = document.querySelector('input');
    link = document.querySelector('a');
  });

  afterEach(() => {
    panel.destroy();
    vi.restoreAllMocks();
  });

  it('leaves the focus in the add field in the wide layout, so the next task can be typed', async () => {
    await open(field, false);
    expect(document.querySelector('textarea[name="description"]').value).toBe('Buy paint');
    expect(document.activeElement).toBe(field);
  });

  it('takes the focus from the add field in the compact layout, where the editor covers it', async () => {
    await open(field, true);
    expect(document.activeElement).toBe(document.querySelector('[role="tab"][aria-selected="true"]'));
  });

  it('takes the focus in the wide layout when opened from anything but the add field, such as a row', async () => {
    await open(link, false);
    expect(document.activeElement).toBe(document.querySelector('[role="tab"][aria-selected="true"]'));
  });
});

describe('mountTaskEditor by role (SHR-4, SHR-5)', () => {
  let editor;
  let panel;

  /**
   * Open the editor of a task of someone else that sits in a list the user holds with a role.
   * @param {string} role the user's role on the list
   * @param {object} [extra] fields of the task
   * @returns {Promise<void>}
   */
  async function open(role, extra = {}) {
    resetBody('<div data-editor-slot hidden></div>');
    const store = fakeStore();
    store.getTask = vi.fn(async () => ({ ...TASK, 'owner-id': 9, ...extra }));
    store.listLists = vi.fn(async () => [
      { id: 'l1', name: 'Home', role, owner: { id: 9, name: 'Sam Roe' } },
      { id: 'l2', name: 'Mine', role: 'owner', owner: { id: 3, name: 'Jane Doe' } },
    ]);
    store.listsOfTask = vi.fn(async () => ['l1']);
    store.queue = { getState: vi.fn(async () => 3) };
    panel = createEditorPanel({
      slot: document.querySelector('[data-editor-slot]'), close: vi.fn(),
      editors: { task: (view, route) => {
        editor = mountTaskEditor(view, route, { store, toaster: { show: vi.fn() } });
        return editor;
      } },
    });
    panel.update({ name: 'task', view: 'tasks', editor: 'task', params: { taskId: 't1' } });
    await editor.idle();
  }

  const banner = () => document.querySelector('.banner[data-banner="read-only"]');
  const deleteButton = () => [...document.querySelectorAll('.editor-panel__danger button')].find((button) => button.textContent === 'Delete task');

  afterEach(() => {
    panel.destroy();
  });

  it('offers Edit and Delete on synced own notes only, and names the authors of other notes (NOT-2, NOT-4)', async () => {
    const note = (id, owner, revision) => ({
      id, 'task-id': 't1', text: id, 'owner-id': owner, occurrence: null, revision,
      'creation-time': TASK['creation-time'], 'last-update-time': TASK['creation-time'],
    });
    resetBody('<div data-editor-slot hidden></div>');
    const store = fakeStore();
    store.listLists = vi.fn(async () => [{ id: 'l1', name: 'Home', role: 'editor', owner: { id: 9, name: 'Sam Roe' } }]);
    store.listsOfTask = vi.fn(async () => ['l1']);
    store.notesOfTask = vi.fn(async () => [note('mine', 3, 5), note('theirs', 9, 6), note('orphan', null, 7), note('draft', null, undefined)]);
    store.queue = { getState: vi.fn(async () => 3) };
    panel = createEditorPanel({
      slot: document.querySelector('[data-editor-slot]'), close: vi.fn(),
      editors: { task: (view, route) => {
        editor = mountTaskEditor(view, route, { store, toaster: { show: vi.fn() } });
        return editor;
      } },
    });
    panel.update({ name: 'task', view: 'tasks', editor: 'task', params: { taskId: 't1' } });
    await editor.idle();
    await vi.waitFor(() => expect(document.querySelectorAll('.note')).toHaveLength(4));
    const shown = [...document.querySelectorAll('.note')].map((item) => [
      item.dataset.noteId, item.querySelector('.note__author').textContent, Boolean(item.querySelector('[data-role="more"]')),
    ]);
    expect(shown).toEqual([['mine', 'You', true], ['theirs', 'Collaborator', false], ['orphan', 'Former member', false], ['draft', 'You', true]]);
    // Each note line starts with its date and time, then its author.
    const meta = document.querySelector('.note .note__meta');
    expect(meta.firstElementChild.tagName).toBe('TIME');
    expect(meta.firstElementChild.textContent).toMatch(/, \d{2}:\d{2}$/);
    expect(meta.textContent.startsWith(`${meta.firstElementChild.textContent} · You`)).toBe(true);
  });

  it('builds each list chip from the package skeleton, with a .chip__remove button', async () => {
    await open('editor');
    const button = document.querySelector('.chip--removable > button');
    expect(button.classList.contains('chip__remove')).toBe(true);
    expect(button.classList.contains('icon-button')).toBe(false);
    expect(button.getAttribute('aria-label')).toBe('Remove from Home');
    const input = document.querySelector('input[name="add-to-list"]');
    expect(input.compareDocumentPosition(button) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(button.closest('.field')).toBe(input.closest('.field'));
  });

  it('shows a viewer every field read-only under a banner naming the list owner', async () => {
    await open('viewer');
    expect(banner().hidden).toBe(false);
    expect(banner().textContent).toContain('Sam Roe');
    expect(document.querySelector('.task-editor__fields').disabled).toBe(true);
    expect(document.querySelector('[data-section="danger"]').hidden).toBe(true);
    expect(document.querySelector('.note-thread__add').hidden).toBe(true);
  });

  it('shows a viewer the status and progress, without actions, the Log form, or Undo', async () => {
    const counted = shapeTask({ status: 'in-progress', 'goal-target': 3, progress: 1 });
    await open('viewer', { 'lifecycle-rules': counted['lifecycle-rules'], 'current-occurrence': counted['current-occurrence'] });
    const status = document.querySelector('[data-section="status"]');
    expect(document.querySelector('.task-editor__heading-status').textContent).toContain('In progress');
    expect(status.querySelector('[data-part="progress"]').textContent).toContain('1');
    const hidden = (selector) => [...status.querySelectorAll(selector)].every((element) => element.closest('[hidden]') !== null);
    expect(hidden('[data-action], [data-step], form')).toBe(true);
  });

  it('lets a task editor change the task but not delete it', async () => {
    await open('task-editor');
    expect(banner().hidden).toBe(true);
    expect(document.querySelector('.task-editor__fields').disabled).toBe(false);
    expect(document.querySelector('[data-section="danger"]').hidden).toBe(true);
  });

  it('offers only the lists the user may add the task to', async () => {
    await open('task-editor');
    const input = document.querySelector('input[name="add-to-list"]');
    input.value = '';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    expect([...document.querySelectorAll('[role="option"]')].map((item) => item.textContent)).toEqual(['Mine']);
  });

  it('offers the owner of the list Delete task', async () => {
    await open('owner');
    expect(document.querySelector('[data-section="danger"]').hidden).toBe(false);
    expect(deleteButton().textContent).toBe('Delete task');
  });

  it('gives the task owner full control whatever the list role', async () => {
    await open('viewer', { 'owner-id': 3 });
    expect(banner().hidden).toBe(true);
    expect(document.querySelector('.task-editor__fields').disabled).toBe(false);
    expect(document.querySelector('[data-section="danger"]').hidden).toBe(false);
  });
});



describe('mountTaskEditor status tab (TSK-21, TSK-22)', () => {
  const NOW = '2026-11-26T12:00:00.000Z';
  let panel;
  let store;

  /**
   * Build a task with a goal and a current occurrence of a week that ends at Mon 30 Nov.
   * @param {{direction?: string, measure?: string, target?: number, unit?: string}} goalFields the goal
   * @param {object} [occurrence] the occurrence fields to set
   * @param {object} [rules] the rule fields to set
   * @returns {object} the task
   */
  function goalTask({ direction = 'at-least', measure = 'checks', target = 1, unit = null } = {}, occurrence = {}, rules = {}) {
    const base = shapeTask({ ...TASK, id: 't1', description: 'Eat well' });
    const goal = { 'goal-direction': direction, 'goal-measure': measure, 'goal-target': target, 'goal-unit': unit };
    return {
      ...base,
      'lifecycle-rules': { ...base['lifecycle-rules'], ...goal, 'due-time': '2026-11-30T00:00:00.000Z', ...rules },
      'current-occurrence': {
        occurrence: 1, 'start-time': '2026-11-23T00:00:00.000Z', 'due-time': '2026-11-30T00:00:00.000Z', 'close-time': null, status: 'ready',
        ...goal, progress: 0, 'time-spent-seconds': 0, entries: [], ...occurrence,
      },
    };
  }

  /**
   * Build a `log` event of the task.
   * @param {string} id the event identifier
   * @param {object} fields the entry fields
   * @param {string} time the creation time
   * @param {number} [occurrence] the occurrence
   * @returns {object} the event
   */
  const logged = (id, fields, time, occurrence = 1) => ({ id, 'task-id': 't1', type: 'log', occurrence, 'creation-time': time, ...fields });

  /**
   * Open the editor of a task at a moment.
   * @param {object} task the task
   * @param {{now?: string, events?: object[]}} [options] the moment and the stored events
   * @returns {Promise<void>} resolves once loaded
   */
  async function open(task, { now = NOW, events = [], occurrences = [], api = null, toaster = { show: vi.fn() }, close = vi.fn(), lists = [], members = [], userId = null } = {}) {
    resetBody('<div data-editor-slot hidden></div>');
    store = fakeStore();
    store.getTask = vi.fn(async () => task);
    store.eventsOfTask = vi.fn(async () => events);
    store.occurrencesOfTask = vi.fn(async () => occurrences);
    store.listLists = vi.fn(async () => lists);
    store.listsOfTask = vi.fn(async () => members);
    if (userId !== null) {
      store.queue = { getState: vi.fn(async (key) => (key === 'user-id' ? userId : null)) };
    }
    const session = api ? { state: () => 'connected' } : null;
    let editor;
    panel = createEditorPanel({
      slot: document.querySelector('[data-editor-slot]'), close,
      editors: { task: (view, route) => {
        editor = mountTaskEditor(view, route, { store, toaster, api, session, locale: 'en', now: () => new Date(now) });
        return editor;
      } },
    });
    panel.update({ name: 'task', view: 'tasks', editor: 'task', params: { taskId: 't1' } });
    await editor.idle();
  }

  const q = (selector) => document.querySelector(`[data-section="status"] ${selector}`);
  const action = (name) => q(`button[data-action="${name}"]`);
  const visible = (element) => Boolean(element) && element.closest('[hidden]') === null;
  const tick = () => new Promise((resolve) => setTimeout(resolve, 0));
  /**
   * Click a control and let the store calls it starts settle.
   * @param {HTMLElement} control the control
   * @returns {Promise<void>} resolves once settled
   */
  async function click(control) {
    control.click();
    await tick();
    await tick();
  }

  afterEach(() => {
    panel.destroy();
  });

  it('shows the status line, naming a task that is behind pace as not on track', async () => {
    await open(goalTask({ target: 3 }, { status: 'in-progress', progress: 0 }));
    expect(document.querySelector('.task-editor__heading-status').textContent).toBe('In progress, not on track');
    expect(document.querySelector('.task-editor__status').dataset.track).toBe('behind-pace');
    await panel.destroy();
    await open(goalTask({ target: 3 }, { status: 'in-progress', progress: 2 }));
    expect(document.querySelector('.task-editor__heading-status').textContent).toBe('In progress');
  });

  it('heads an upcoming task with the same icon as its row and a dated start', async () => {
    await open(goalTask({}, { 'start-time': '2026-11-27T09:00:00.000Z' }), { now: '2026-11-26T12:00:00.000Z' });
    expect(document.querySelector('.task-editor__heading use').getAttribute('href')).toBe('img/icons.svg#status-upcoming');
    expect(document.querySelector('.task-editor__heading-status').textContent).toBe('Upcoming');
    expect(q('[data-part="window-line"]').textContent).toBe('Starts tomorrow');
    expect(q('[data-part="window-line"]').title).toContain('2026');
  });

  it('names the window in period navigation for recurring tasks and under the status line for one-offs', async () => {
    await open(goalTask({ target: 3 }, {}, { 'recurrence-unit': 'week', 'recurrence-interval': 1, timezone: 'UTC' }));
    expect(q('[data-part="period-title"]').textContent).toBe('This week, 23 – 29 Nov');
    expect(visible(q('[data-part="window-line"]'))).toBe(false);
    await panel.destroy();
    await open(goalTask({}, {}));
    expect(q('[data-part="window-line"]').textContent).toBe('Due 30 Nov 2026');
  });

  it('shows the progress and target in large text, with a meter colored by progress', async () => {
    await open(goalTask({ measure: 'time', target: 12_000 }, { status: 'in-progress', progress: 10_200, 'time-spent-seconds': 10_200 }));
    expect(q('[data-part="progress"]').textContent).toContain('2 h 50 min / 3 h 20 min');
    const meter = q('[data-part="meter"]');
    expect([meter.dataset.color, meter.getAttribute('role'), meter.getAttribute('aria-valuenow'), meter.getAttribute('aria-valuemax')]).toEqual(['yellow', 'meter', '10200', '12000']);
    expect(q('[data-part="progress-box"]').dataset.state).toBe('normal');
  });

  it('turns the progress box orange above an at-most limit, naming the overage and the failure', async () => {
    await open(goalTask({ direction: 'at-most', measure: 'amount', target: 1600, unit: 'kcal' }, { status: 'in-progress', progress: 1720 }));
    expect(q('[data-part="progress"]').textContent).toContain('1,720 / max 1,600 kcal');
    expect(q('[data-part="progress-box"]').dataset.state).toBe('over');
    expect(q('[data-part="next"]').textContent).toContain('120 kcal over the limit');
    expect(q('[data-part="next"]').textContent).toContain('fails if the progress stays above the limit at its end');
    expect(document.querySelector('.task-editor__heading-status').textContent).toBe('In progress, not on track');
    expect(q('[data-part="meter"]').dataset.color).toBe('orange');
    await panel.destroy();
    await open(goalTask({ direction: 'at-most', measure: 'amount', target: 1600, unit: 'kcal' }, { status: 'in-progress', progress: 1600 }));
    expect(q('[data-part="progress-box"]').dataset.state).toBe('normal');
    expect(q('[data-part="meter"]').dataset.color).toBe('orange');
  });

  it('uses value wording for Latest value progress, past verdict, and Add entry field', async () => {
    await open(goalTask({ direction: 'at-most', measure: 'reading', target: 78, unit: 'kg' }, { progress: null }));
    expect(q('[data-part="next"]').textContent).toBe('No value yet.');
    await click(q('[data-action="open-add-entry"]'));
    expect(q('[data-part="add-entry"] .entry-form__label').textContent).toBe('Value');
    expect(q('[data-part="add-entry"] .quick-log__unit').textContent).toBe('kg');
    await panel.destroy();

    const past = {
      occurrence: 1, 'start-time': '2026-11-16T00:00:00.000Z', 'due-time': '2026-11-23T00:00:00.000Z',
      'close-time': '2026-11-23T00:00:00.000Z', status: 'failed', 'goal-direction': 'at-most', 'goal-measure': 'reading',
      'goal-target': 78, 'goal-unit': 'kg', progress: null, 'time-spent-seconds': 0, entries: [],
    };
    const current = {
      occurrence: 2, 'start-time': '2026-11-23T00:00:00.000Z', 'due-time': '2026-11-30T00:00:00.000Z',
      'close-time': null, status: 'ready', 'goal-direction': 'at-most', 'goal-measure': 'reading',
      'goal-target': 78, 'goal-unit': 'kg', progress: 79.8, 'time-spent-seconds': 0, entries: [],
    };
    await open(
      goalTask({ direction: 'at-most', measure: 'reading', target: 78, unit: 'kg' }, current, { 'recurrence-unit': 'week', 'recurrence-interval': 1, timezone: 'UTC' }),
      { occurrences: [past, current] },
    );
    expect(q('[data-part="progress"]').textContent).toBe('79.8 (carried) / max 78 kg');
    await click(q('[data-action="prev-period"]'));
    expect(q('[data-part="next"]').textContent).toBe('Failed: no value logged.');
  });

  it('marks the pace now of a checks goal on its meter, and says when it is behind pace', async () => {
    const weekly = { 'recurrence-unit': 'week', 'recurrence-interval': 1, timezone: 'UTC' };
    await open(goalTask({ target: 3 }, { status: 'in-progress', progress: 0 }, weekly));
    expect(q('[data-part="pace"]').textContent).toBe('pace now: 1');
    expect(q('[data-part="next"]').textContent).toContain('Behind pace: half the week is gone, 0 of 3 done.');
  });

  it('makes Check off the main action of a Check goal, logging a check', async () => {
    await open(goalTask({}));
    expect(visible(action('check-off'))).toBe(true);
    expect(visible(action('mark-not-done'))).toBe(false);
    expect(visible(action('log-one'))).toBe(false);
    expect(q('.task-editor__stepper')).toBeNull();
    const buttons = [...document.querySelectorAll('.task-editor__actions:not([hidden]) > button:not([hidden])')];
    expect(buttons.map((button) => button.dataset.action)).toEqual(['mark-started', 'check-off']);
    await click(action('check-off'));
    expect(store.logEntry).toHaveBeenCalledWith('t1', { checked: true });
    expect(store.postEvent).not.toHaveBeenCalled();
  });

  it('shows Mark not done on a done "at least 1" task, undoing its check with an Undo toast', async () => {
    const toaster = { show: vi.fn() };
    const entry = logged('c1', { checked: true, label: 'Balcony' }, '2026-11-24T09:00:00.000Z');
    await open(goalTask({}, { status: 'completed', progress: 1, 'close-time': '2026-11-24T09:00:00.000Z', entries: ['c1'] }), { events: [entry], toaster });
    expect(visible(action('check-off'))).toBe(false);
    expect(visible(action('mark-not-done'))).toBe(true);
    expect(action('mark-not-done').textContent).toBe('Mark not done');
    await click(action('mark-not-done'));
    expect(store.undoLog).toHaveBeenCalledWith('t1', 'c1');
    expect(toaster.show).toHaveBeenCalledTimes(1);
    const [message, options] = toaster.show.mock.lastCall;
    expect(message).toBe('Marked Eat well not done.');
    expect(options.undo).toBe(true);
    await options.onAction();
    expect(store.logEntry).toHaveBeenCalledWith('t1', { checked: true, label: 'Balcony' });
  });

  it('shows Mark not done on a done recurring "at least 1" period and falls back to uncomplete without a live entry', async () => {
    const weekly = { 'recurrence-unit': 'week', 'recurrence-interval': 1, timezone: 'UTC', 'due-time': null, 'overdue-handling': null };
    await open(goalTask({}, { status: 'completed', progress: 1, 'close-time': null }, weekly));
    expect(visible(action('check-off'))).toBe(false);
    expect(visible(action('mark-not-done'))).toBe(true);
    await click(action('mark-not-done'));
    expect(store.postEvent).toHaveBeenCalledWith('t1', 'uncomplete');
  });

  it('hides Check off, Mark not done, and Log one on cancelled or upcoming tasks', async () => {
    await open(goalTask({}, { status: 'cancelled', 'close-time': '2026-11-24T00:00:00.000Z' }));
    expect([visible(action('check-off')), visible(action('mark-not-done')), visible(action('log-one'))]).toEqual([false, false, false]);
    await panel.destroy();
    await open(goalTask({}, { 'start-time': '2026-11-27T09:00:00.000Z' }), { now: '2026-11-26T12:00:00.000Z' });
    expect([visible(action('check-off')), visible(action('mark-started')), visible(action('mark-not-done'))]).toEqual([false, false, false]);
  });

  it('shows Log one and no stepper on an "at least N" Times task, logging one check on click', async () => {
    const weekly = { 'recurrence-unit': 'week', 'recurrence-interval': 1, timezone: 'UTC', 'due-time': null, 'overdue-handling': null };
    const events = [logged('c1', { checked: true }, '2026-11-24T09:00:00.000Z')];
    await open(goalTask({ target: 3 }, { status: 'in-progress', progress: 1, entries: ['c1'] }, weekly), { events });
    expect(q('.task-editor__stepper')).toBeNull();
    expect(visible(action('check-off'))).toBe(false);
    expect(visible(action('mark-not-done'))).toBe(false);
    expect(visible(action('log-one'))).toBe(true);
    expect(action('log-one').textContent).toBe('Log one');
    expect(action('log-one').classList.contains('button--primary')).toBe(true);
    await click(action('log-one'));
    expect(store.logEntry).toHaveBeenCalledWith('t1', { checked: true });
  });

  it('keeps Log one available above target on a recurring "at least N" task, and hides it when cancelled or failed', async () => {
    const weekly = { 'recurrence-unit': 'week', 'recurrence-interval': 1, timezone: 'UTC', 'due-time': null, 'overdue-handling': null };
    await open(goalTask({ target: 3 }, { status: 'completed', progress: 3, 'close-time': null }, weekly));
    expect(visible(action('log-one'))).toBe(true);
    await panel.destroy();
    await open(goalTask({ target: 3 }, { status: 'cancelled', progress: 1, 'close-time': '2026-11-24T00:00:00.000Z' }));
    expect(visible(action('log-one'))).toBe(false);
    await panel.destroy();
    await open(goalTask({ target: 3 }, { status: 'failed', progress: 1, 'close-time': '2026-11-24T00:00:00.000Z' }));
    expect(visible(action('log-one'))).toBe(false);
  });

  it('offers Mark started while To do, posting start, then Unmark started while nothing was logged', async () => {
    await open(goalTask({ target: 3 }));
    expect(action('mark-started').textContent).toBe('Mark started');
    await click(action('mark-started'));
    expect(store.postEvent).toHaveBeenCalledWith('t1', 'start');
    await panel.destroy();
    await open(goalTask({ target: 3 }, { status: 'in-progress', progress: 0 }));
    expect(action('mark-started').textContent).toBe('Unmark started');
    store.postEvent.mockClear();
    await click(action('mark-started'));
    expect(store.postEvent).toHaveBeenCalledWith('t1', 'unstart');
  });

  it('hides Unmark started once an entry or a carried reading counts as progress', async () => {
    await open(goalTask({ target: 3 }, { status: 'in-progress', progress: 1, entries: ['c1'] }), { events: [logged('c1', { checked: true }, '2026-11-24T09:00:00.000Z')] });
    expect(visible(action('mark-started'))).toBe(false);
    await panel.destroy();
    await open(goalTask({ direction: 'at-most', measure: 'reading', target: 80, unit: 'kg' }, { status: 'in-progress', progress: 79.8 }));
    expect(visible(action('mark-started'))).toBe(false);
  });

  it('offers Reopen on an at-least one-off task that failed, and never on a failed at-most task', async () => {
    const failed = { status: 'failed', 'close-time': '2026-11-30T00:00:00.000Z' };
    await open(goalTask({ target: 3 }, { ...failed, progress: 1 }), { now: '2026-12-01T12:00:00.000Z' });
    expect(document.querySelector('.task-editor__heading-status').textContent).toBe('Failed');
    await click(action('reopen'));
    expect(store.postEvent).toHaveBeenCalledWith('t1', 'reopen');
    await panel.destroy();
    await open(goalTask({ direction: 'at-most', measure: 'amount', target: 1600, unit: 'kcal' }, { ...failed, progress: 1910 }), { now: '2026-12-01T12:00:00.000Z' });
    expect(visible(action('reopen'))).toBe(false);
    await panel.destroy();
    await open(goalTask({}, { status: 'in-progress' }));
    expect(visible(action('reopen'))).toBe(false);
  });

  it('offers Reopen on a closed recurring series, which opens a fresh period', async () => {
    const rules = { 'recurrence-unit': 'day', 'recurrence-interval': 1, 'recurrence-end-count': 1, timezone: 'UTC' };
    await open(goalTask({}, { status: 'completed', progress: 1, 'close-time': '2026-11-24T00:00:00.000Z', 'start-time': '2026-11-23T00:00:00.000Z', 'due-time': '2026-11-24T00:00:00.000Z' }, rules));
    expect(visible(action('check-off'))).toBe(false);
    expect(visible(action('mark-not-done'))).toBe(false);
    expect(visible(action('reopen'))).toBe(true);
    await click(action('reopen'));
    expect(store.postEvent).toHaveBeenCalledWith('t1', 'reopen');
  });

  it('finds no Check off previous period button in a new period (TSK-16, TSK-25)', async () => {
    const daily = { 'recurrence-unit': 'day', 'recurrence-interval': 1, timezone: 'UTC', 'due-time': null, 'overdue-handling': null };
    const second = { occurrence: 2, 'start-time': '2026-11-05T00:00:00.000Z', 'due-time': '2026-11-06T00:00:00.000Z' };
    const first = { 'task-id': 't1', occurrence: 1, 'start-time': '2026-11-04T00:00:00.000Z', 'due-time': '2026-11-05T00:00:00.000Z', status: 'failed' };
    const api = { send: vi.fn(async () => ({ status: 200, ok: true, headers: { get: () => null }, body: [first] })) };
    await open(goalTask({}, second, daily), { now: '2026-11-05T10:00:00.000Z', occurrences: [first], api });
    expect(action('previous-period')).toBeNull();
    expect(document.body.textContent).not.toContain('Check off previous period');
    expect(api.send).not.toHaveBeenCalledWith('GET', '/api/tasks/t1/occurrences');
  });

  it('shows the status, with Uncancel in Configuration, on a cancelled task whose time and amounts still log', async () => {
    await open(goalTask({ measure: 'amount', target: 100, unit: 'g' }, { status: 'cancelled', 'close-time': '2026-11-24T00:00:00.000Z' }));
    expect(document.querySelector('.task-editor__heading-status').textContent).toBe('Cancelled');
    expect(q('[data-part="uncancel-hint"]').textContent).toBe('Uncancel in Configuration.');
    expect(action('open-add-entry').disabled).toBe(false);
    await click(action('open-add-entry'));
    expect(q('[data-part="add-entry"] [name="amount"]').disabled).toBe(false);
  });

  describe('Add entry box', () => {
    beforeEach(() => {
      installPopoverShim();
    });

    const addButton = () => action('open-add-entry');
    const addBox = () => q('[data-part="add-entry"]');
    const typeInput = (name, value) => {
      const control = addBox().querySelector(`[name="${name}"]`);
      control.value = value;
      control.dispatchEvent(new Event('input', { bubbles: true }));
      control.dispatchEvent(new Event('change', { bubbles: true }));
    };

    it('replaces the old Log form with a right-aligned Add entry button that opens and focuses its first field', async () => {
      await open(goalTask({ direction: 'at-most', measure: 'amount', target: 1600, unit: 'kcal' }));
      expect(q('form[data-part="log-form"]')).toBeNull();
      expect(action('check-log')).toBeNull();
      expect(visible(addButton())).toBe(true);
      expect(addButton().textContent.trim()).toBe('Add entry');
      await click(addButton());
      expect(visible(addButton())).toBe(false);
      expect(visible(addBox())).toBe(true);
      expect(addBox().querySelector('.quick-log__title').textContent).toBe('Add entry');
      expect(document.activeElement).toBe(addBox().querySelector('[name="amount"]'));
      expect(addBox().querySelector('[data-part="when-chip"]').textContent.trim()).toBe('Now');
      expect(addBox().querySelector('[name="hours"]')).not.toBeNull();
      expect(addBox().querySelector('[data-action="log"]').disabled).toBe(true);
    });

    it('adds an entry on a past day and sees it in that period (TSK-25, TSK-26)', async () => {
      const DAILY = { 'recurrence-unit': 'day', 'recurrence-interval': 1, timezone: 'UTC', 'due-time': null, 'overdue-handling': null };
      const KCAL = { direction: 'at-most', measure: 'amount', target: 1600, unit: 'kcal' };
      const MON = {
        'task-id': 't1', occurrence: 2, 'start-time': '2026-11-16T00:00:00.000Z', 'due-time': '2026-11-17T00:00:00.000Z',
        'goal-direction': 'at-most', 'goal-measure': 'amount', 'goal-target': 1600, 'goal-unit': 'kcal',
        progress: 580, 'time-spent-seconds': 0, status: 'completed', 'close-time': '2026-11-17T00:00:00.000Z', entries: ['m1'],
      };
      const TUE = {
        'task-id': 't1', occurrence: 3, 'start-time': '2026-11-17T00:00:00.000Z', 'due-time': '2026-11-18T00:00:00.000Z',
        'goal-direction': 'at-most', 'goal-measure': 'amount', 'goal-target': 1600, 'goal-unit': 'kcal',
        progress: 0, 'time-spent-seconds': 0, status: 'ready', 'close-time': null, entries: [],
      };
      const events = [logged('m1', { amount: 580, label: 'Bread' }, '2026-11-16T08:00:00.000Z', 2)];
      const occurrences = [MON, TUE];
      const task = goalTask(KCAL, TUE, DAILY);
      await open(task, { now: '2026-11-17T10:00:00.000Z', occurrences, events });
      store.logEntry.mockImplementation(async (taskId, entry, opts = {}) => {
        const added = logged('m2', entry, opts.time ?? '2026-11-16T12:00:00.000Z', opts.occurrence ?? 3);
        events.push(added);
        if (opts.occurrence === 2) {
          MON.progress += entry.amount ?? 0;
        }
        store.listeners.forEach((listener) => listener({ operation: 'logEntry' }));
        return { event: added, task };
      });

      await click(action('prev-period'));
      expect(q('[data-part="period-title"]').textContent).toBe('Mon 16 Nov');
      expect(addButton().textContent.trim()).toBe('Add entry on Mon 16 Nov');
      await click(addButton());
      expect(addBox().querySelector('.quick-log__title').textContent).toBe('Add entry on Mon 16 Nov');
      expect(addBox().querySelector('[data-part="when-chip"]').textContent.trim()).toBe('Mon 16 Nov, 12:00');
      typeInput('amount', '200');
      typeInput('label', 'Dessert');
      await click(addBox().querySelector('[data-action="log"]'));
      expect(store.logEntry).toHaveBeenCalledWith('t1', { amount: 200, label: 'Dessert' }, { occurrence: 2, time: '2026-11-16T12:00:00.000Z' });
      await vi.waitFor(() => expect(q('[data-part="entries"]').textContent).toContain('Dessert'));
      expect(q('[data-part="progress"]').textContent).toBe('780 / max 1,600 kcal');
    });

    it('logs 2 h with "Counts as done" off and keeps the to-do open', async () => {
      await open(goalTask({ measure: 'checks', target: 1 }));
      await click(addButton());
      const box = addBox().querySelector('[name="checked"]');
      expect(box.checked).toBe(true);
      expect(box.closest('label').textContent.trim()).toBe('Counts as done');
      expect(document.activeElement).toBe(addBox().querySelector('[name="hours"]'));
      box.checked = false;
      box.dispatchEvent(new Event('change', { bubbles: true }));
      expect(addBox().querySelector('[data-action="log"]').disabled).toBe(true);
      typeInput('hours', '2');
      typeInput('label', 'Draft of chapter 2');
      expect(addBox().querySelector('[data-action="log"]').disabled).toBe(false);
      await click(addBox().querySelector('[data-action="log"]'));
      expect(store.logEntry).toHaveBeenCalledWith('t1', { 'time-spent-seconds': 7200, label: 'Draft of chapter 2' });
      expect(document.querySelector('.task-editor__heading-status').textContent).toBe('To do');
    });

    it('labels the Times checkbox "Counts as one" above target 1 or on at-most tasks', async () => {
      await open(goalTask({ measure: 'checks', target: 3 }));
      await click(addButton());
      expect(addBox().querySelector('[name="checked"]').closest('label').textContent.trim()).toBe('Counts as one');
      await panel.destroy();
      await open(goalTask({ direction: 'at-most', measure: 'checks', target: 1 }));
      await click(addButton());
      expect(addBox().querySelector('[name="checked"]').closest('label').textContent.trim()).toBe('Counts as one');
    });

    it('keeps Log disabled for comment-only entries across every measure and enables it once the measure value is given', async () => {
      await open(goalTask({ measure: 'checks', target: 1 }));
      await click(addButton());
      const box = addBox().querySelector('[name="checked"]');
      box.checked = false;
      box.dispatchEvent(new Event('change', { bubbles: true }));
      typeInput('label', 'Only a note');
      expect(addBox().querySelector('[data-action="log"]').disabled).toBe(true);
      typeInput('minutes', '15');
      expect(addBox().querySelector('[data-action="log"]').disabled).toBe(false);

      await panel.destroy();
      await open(goalTask({ measure: 'time', target: 3600 }));
      await click(addButton());
      typeInput('label', 'Only a note');
      expect(addBox().querySelector('[data-action="log"]').disabled).toBe(true);
      typeInput('hours', '1');
      expect(addBox().querySelector('[data-action="log"]').disabled).toBe(false);

      await panel.destroy();
      await open(goalTask({ direction: 'at-most', measure: 'amount', target: 1600, unit: 'kcal' }));
      await click(addButton());
      typeInput('label', 'Fasting day');
      expect(addBox().querySelector('[data-action="log"]').disabled).toBe(true);
      typeInput('hours', '1');
      expect(addBox().querySelector('[data-action="log"]').disabled).toBe(true);
      typeInput('amount', '0');
      expect(addBox().querySelector('[data-action="log"]').disabled).toBe(false);

      await panel.destroy();
      await open(goalTask({ direction: 'at-most', measure: 'reading', target: 78, unit: 'kg' }, { progress: null }));
      await click(addButton());
      typeInput('label', 'Scale battery dead');
      expect(addBox().querySelector('[data-action="log"]').disabled).toBe(true);
      typeInput('hours', '1');
      expect(addBox().querySelector('[data-action="log"]').disabled).toBe(true);
      typeInput('amount', '0');
      expect(addBox().querySelector('[data-action="log"]').disabled).toBe(false);
    });

    it('persists every entry kind the Add entry form enables through the real store.logEntry', async () => {
      const { store: realStore, clock } = await freshStore();
      const mountReal = async (taskId) => {
        panel?.destroy();
        resetBody('<div data-editor-slot></div>');
        const realToaster = { show: vi.fn(), clear: vi.fn() };
        let editor;
        panel = createEditorPanel({
          slot: document.querySelector('[data-editor-slot]'),
          close: vi.fn(),
          editors: {
            task: (view, route) => {
              editor = mountTaskEditor(view, route, {
                store: realStore, toaster: realToaster, locale: 'en', now: () => new Date(clock.now),
              });
              return editor;
            },
          },
        });
        panel.update({ name: 'task', view: 'tasks', editor: 'task', params: { taskId } });
        await editor.idle();
        return editor;
      };
      try {
        // 1. Times checked (Counts as done)
        const checkedTask = await realStore.createTask({ description: 'Take pill' });
        clock.tick();
        await mountReal(checkedTask.id);
        await click(addButton());
        typeInput('label', 'With water');
        await click(addBox().querySelector('[data-action="log"]'));
        await vi.waitFor(async () => expect((await realStore.getTask(checkedTask.id))['current-occurrence'].status).toBe('completed'));
        const checkedEvents = (await realStore.eventsOfTask(checkedTask.id)).filter((e) => e.type === 'log');
        expect(checkedEvents).toHaveLength(1);
        expect(checkedEvents[0]).toMatchObject({ checked: true, label: 'With water' });

        // 2. Times unchecked with Time spent
        const uncountedTask = await realStore.createTask({ description: 'Write chapter' });
        clock.tick();
        await mountReal(uncountedTask.id);
        await click(addButton());
        const check = addBox().querySelector('[name="checked"]');
        check.checked = false;
        check.dispatchEvent(new Event('change', { bubbles: true }));
        typeInput('hours', '1');
        typeInput('minutes', '30');
        typeInput('label', 'Draft');
        await click(addBox().querySelector('[data-action="log"]'));
        await vi.waitFor(async () => expect((await realStore.getTask(uncountedTask.id))['current-occurrence']['time-spent-seconds']).toBe(5400));
        const uncountedAfter = (await realStore.getTask(uncountedTask.id))['current-occurrence'];
        expect(uncountedAfter.progress).toBe(0);
        expect(uncountedAfter.status).not.toBe('completed');

        // 3. Time spent goal
        const timeTask = await realStore.createTask({
          description: 'Study', 'lifecycle-rules': { 'goal-measure': 'time', 'goal-target': 3600 },
        });
        clock.tick();
        await mountReal(timeTask.id);
        await click(addButton());
        typeInput('minutes', '45');
        typeInput('label', 'Notes');
        await click(addBox().querySelector('[data-action="log"]'));
        await vi.waitFor(async () => expect((await realStore.getTask(timeTask.id))['current-occurrence'].progress).toBe(2700));

        // 4. Amount goal (0 and positive with optional Time spent)
        const amountTask = await realStore.createTask({
          description: 'Calories',
          'lifecycle-rules': { 'goal-direction': 'at-most', 'goal-measure': 'amount', 'goal-target': 1600, 'goal-unit': 'kcal', 'due-time': '2026-11-10T23:59:00.000Z' },
        });
        clock.tick();
        await mountReal(amountTask.id);
        await click(addButton());
        typeInput('amount', '0');
        typeInput('label', 'Water only');
        await click(addBox().querySelector('[data-action="log"]'));
        await vi.waitFor(async () => expect((await realStore.eventsOfTask(amountTask.id)).filter((e) => e.type === 'log')).toHaveLength(1));
        clock.tick();
        await click(addButton());
        typeInput('amount', '250');
        typeInput('minutes', '15');
        typeInput('label', 'Snack');
        await click(addBox().querySelector('[data-action="log"]'));
        await vi.waitFor(async () => expect((await realStore.getTask(amountTask.id))['current-occurrence'].progress).toBe(250));
        expect((await realStore.getTask(amountTask.id))['current-occurrence']['time-spent-seconds']).toBe(900);

        // 5. Reading goal (0 and decimal with optional Time spent)
        const readingTask = await realStore.createTask({
          description: 'Weight',
          'lifecycle-rules': { 'goal-direction': 'at-most', 'goal-measure': 'reading', 'goal-target': 78, 'goal-unit': 'kg', 'due-time': '2026-11-10T23:59:00.000Z' },
        });
        clock.tick();
        await mountReal(readingTask.id);
        await click(addButton());
        typeInput('amount', '0');
        typeInput('label', 'Calibration');
        await click(addBox().querySelector('[data-action="log"]'));
        await vi.waitFor(async () => expect((await realStore.getTask(readingTask.id))['current-occurrence'].progress).toBe(0));
        clock.tick();
        await click(addButton());
        typeInput('amount', '76.5');
        typeInput('minutes', '5');
        await click(addBox().querySelector('[data-action="log"]'));
        await vi.waitFor(async () => expect((await realStore.getTask(readingTask.id))['current-occurrence'].progress).toBe(76.5));
        expect((await realStore.getTask(readingTask.id))['current-occurrence']['time-spent-seconds']).toBe(300);
      }
      finally {
        realStore.close();
      }
    });

    it('closes the When popover then the Add entry box on Escape without closing the editor', async () => {
      const closeEditor = vi.fn();
      await open(goalTask({ measure: 'time', target: 3600 }), { now: NOW, close: closeEditor });
      await click(addButton());
      const chip = addBox().querySelector('[data-part="when-chip"]');
      await click(chip);
      expect(chip.getAttribute('aria-expanded')).toBe('true');
      const popover = addBox().querySelector('.when-popover');
      popover.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
      expect(chip.getAttribute('aria-expanded')).toBe('false');
      expect(visible(addBox())).toBe(true);
      expect(closeEditor).not.toHaveBeenCalled();

      addBox().querySelector('[name="hours"]').dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
      expect(q('[data-part="add-entry"]')).toBeNull();
      expect(visible(addButton())).toBe(true);
      expect(document.activeElement).toBe(addButton());
      expect(closeEditor).not.toHaveBeenCalled();
    });

    it('disables the Times checkbox on a cancelled task while still logging time and amounts', async () => {
      await open(goalTask({ measure: 'checks', target: 1 }, { status: 'cancelled', 'close-time': '2026-11-24T00:00:00.000Z' }));
      await click(addButton());
      const box = addBox().querySelector('[name="checked"]');
      expect(box.checked).toBe(false);
      expect(box.disabled).toBe(true);
      typeInput('minutes', '30');
      await click(addBox().querySelector('[data-action="log"]'));
      expect(store.logEntry).toHaveBeenCalledWith('t1', { 'time-spent-seconds': 1800 });
    });

    it('counts and enforces the active comment length limit and asks above 12 hours', async () => {
      await open(goalTask({ measure: 'time', target: 12_000 }));
      store.labelMax = () => 100;
      await click(addButton());
      typeInput('hours', '1');
      typeInput('label', 'x'.repeat(101));
      expect(addBox().textContent).toContain('101 / 100');
      await click(addBox().querySelector('[data-action="log"]'));
      expect(addBox().textContent).toContain('Use at most 100 characters.');
      expect(store.logEntry).not.toHaveBeenCalled();

      typeInput('label', 'Long session');
      typeInput('hours', '14');
      await click(addBox().querySelector('[data-action="log"]'));
      const confirm = addBox().querySelector('[data-part="confirm"]');
      expect(visible(confirm)).toBe(true);
      expect(confirm.textContent).toContain('Log 14 h 0 min? That is more than 12 hours.');
      await click(addBox().querySelector('[data-action="change"]'));
      expect(visible(confirm)).toBe(false);
      expect(document.activeElement).toBe(addBox().querySelector('[name="hours"]'));
      await click(addBox().querySelector('[data-action="log"]'));
      await click(addBox().querySelector('[data-action="anyway"]'));
      expect(store.logEntry).toHaveBeenCalledWith('t1', { 'time-spent-seconds': 50_400, label: 'Long session' });
    });

    it('hides Add entry while Select mode is active and keeps typed values on ValidationError', async () => {
      const event = logged('e1', { amount: 50, label: 'First' }, '2026-11-26T08:00:00.000Z');
      await open(goalTask({ measure: 'amount', target: 100, unit: 'g' }, { status: 'in-progress', progress: 50, entries: ['e1'] }), { events: [event] });
      await click(action('select-entries'));
      expect(visible(addButton())).toBe(false);
      await click(action('done-select'));
      expect(visible(addButton())).toBe(true);
      await click(addButton());
      store.logEntry.mockRejectedValueOnce(Object.assign(new Error('Not a valid amount.'), { name: 'ValidationError' }));
      typeInput('amount', '5');
      await click(addBox().querySelector('[data-action="log"]'));
      expect(addBox().querySelector('[name="amount"]').value).toBe('5');
      expect(addBox().textContent).toContain('Not a valid amount.');
    });

    it('does not ask for exactly 12 hours and rejects an amount with more than 3 decimals', async () => {
      await open(goalTask({ measure: 'time', target: 12_000 }));
      await click(addButton());
      typeInput('hours', '12');
      typeInput('minutes', '0');
      await click(addBox().querySelector('[data-action="log"]'));
      expect(store.logEntry).toHaveBeenCalledWith('t1', { 'time-spent-seconds': 43_200 });

      await panel.destroy();
      await open(goalTask({ measure: 'amount', target: 100, unit: 'g' }));
      await click(addButton());
      typeInput('amount', '1.2345');
      await click(addBox().querySelector('[data-action="log"]'));
      expect(addBox().textContent).toContain('Enter a number with at most 3 decimals.');
      expect(store.logEntry).not.toHaveBeenCalled();
    });

    it('switches to Today when choosing Now from a past recurring period, and keeps the viewed period on failure', async () => {
      const DAILY = { 'recurrence-unit': 'day', 'recurrence-interval': 1, timezone: 'UTC', 'due-time': null, 'overdue-handling': null };
      const KCAL = { direction: 'at-most', measure: 'amount', target: 1600, unit: 'kcal' };
      const MON = {
        'task-id': 't1', occurrence: 2, 'start-time': '2026-11-16T00:00:00.000Z', 'due-time': '2026-11-17T00:00:00.000Z',
        'goal-direction': 'at-most', 'goal-measure': 'amount', 'goal-target': 1600, 'goal-unit': 'kcal',
        progress: 580, 'time-spent-seconds': 0, status: 'completed', 'close-time': '2026-11-17T00:00:00.000Z', entries: ['m1'],
      };
      const TUE = {
        'task-id': 't1', occurrence: 3, 'start-time': '2026-11-17T00:00:00.000Z', 'due-time': '2026-11-18T00:00:00.000Z',
        'goal-direction': 'at-most', 'goal-measure': 'amount', 'goal-target': 1600, 'goal-unit': 'kcal',
        progress: 0, 'time-spent-seconds': 0, status: 'ready', 'close-time': null, entries: [],
      };
      const events = [logged('m1', { amount: 580, label: 'Bread' }, '2026-11-16T08:00:00.000Z', 2)];
      const task = goalTask(KCAL, TUE, DAILY);
      await open(task, { now: '2026-11-17T10:00:00.000Z', occurrences: [MON, TUE], events });

      await click(action('prev-period'));
      expect(q('[data-part="period-title"]').textContent).toBe('Mon 16 Nov');
      await click(addButton());
      await click(addBox().querySelector('[data-part="when-chip"]'));
      await click(addBox().querySelector('.when-popover [data-when="now"]'));
      expect(addBox().querySelector('[data-part="when-chip"]').textContent.trim()).toBe('Now');
      typeInput('amount', '300');

      // Failure must keep Status on the past period instead of switching prematurely.
      store.logEntry.mockRejectedValueOnce(Object.assign(new Error('Could not log.'), { name: 'ValidationError' }));
      await click(addBox().querySelector('[data-action="log"]'));
      store.listeners.forEach((listener) => listener({ operation: 'refresh' }));
      await new Promise((resolve) => setTimeout(resolve, 0));
      expect(q('[data-part="period-title"]').textContent).toBe('Mon 16 Nov');
      expect(addBox().textContent).toContain('Could not log.');

      // Success logs into the current period without an occurrence override and switches Status to Today.
      store.logEntry.mockImplementationOnce(async (taskId, entry) => {
        const added = logged('t2', entry, '2026-11-17T10:00:00.000Z', 3);
        events.push(added);
        TUE.progress += entry.amount ?? 0;
        store.listeners.forEach((listener) => listener({ operation: 'logEntry' }));
        return { event: added, task };
      });
      await click(addBox().querySelector('[data-action="log"]'));
      expect(store.logEntry).toHaveBeenLastCalledWith('t1', { amount: 300 });
      await vi.waitFor(() => expect(q('[data-part="period-title"]').textContent).toBe('Today, Tue 17 Nov'));
      expect(addButton().textContent.trim()).toBe('Add entry');
    });

    it('switches from Today to Yesterday when choosing Yesterday in When, and rejects a one-off time before start-time', async () => {
      const DAILY = { 'recurrence-unit': 'day', 'recurrence-interval': 1, timezone: 'UTC', 'due-time': null, 'overdue-handling': null };
      const KCAL = { direction: 'at-most', measure: 'amount', target: 1600, unit: 'kcal' };
      const MON = {
        'task-id': 't1', occurrence: 2, 'start-time': '2026-11-16T00:00:00.000Z', 'due-time': '2026-11-17T00:00:00.000Z',
        'goal-direction': 'at-most', 'goal-measure': 'amount', 'goal-target': 1600, 'goal-unit': 'kcal',
        progress: 580, 'time-spent-seconds': 0, status: 'completed', 'close-time': '2026-11-17T00:00:00.000Z', entries: ['m1'],
      };
      const TUE = {
        'task-id': 't1', occurrence: 3, 'start-time': '2026-11-17T00:00:00.000Z', 'due-time': '2026-11-18T00:00:00.000Z',
        'goal-direction': 'at-most', 'goal-measure': 'amount', 'goal-target': 1600, 'goal-unit': 'kcal',
        progress: 0, 'time-spent-seconds': 0, status: 'ready', 'close-time': null, entries: [],
      };
      const events = [logged('m1', { amount: 580, label: 'Bread' }, '2026-11-16T08:00:00.000Z', 2)];
      const task = goalTask(KCAL, TUE, DAILY);
      await open(task, { now: '2026-11-17T10:00:00.000Z', occurrences: [MON, TUE], events });

      await click(addButton());
      await click(addBox().querySelector('[data-part="when-chip"]'));
      await click(addBox().querySelector('.when-popover [data-when="yesterday"]'));
      typeInput('amount', '150');
      store.logEntry.mockRejectedValueOnce(Object.assign(new Error('Rejected.'), { name: 'ValidationError' }));
      await click(addBox().querySelector('[data-action="log"]'));
      store.listeners.forEach((listener) => listener({ operation: 'refresh' }));
      await new Promise((resolve) => setTimeout(resolve, 0));
      expect(q('[data-part="period-title"]').textContent).toBe('Today, Tue 17 Nov');

      store.logEntry.mockImplementationOnce(async (taskId, entry, opts) => {
        const added = logged('m3', entry, opts.time, opts.occurrence);
        events.push(added);
        MON.progress += entry.amount ?? 0;
        store.listeners.forEach((listener) => listener({ operation: 'logEntry' }));
        return { event: added, task };
      });
      await click(addBox().querySelector('[data-action="log"]'));
      expect(store.logEntry).toHaveBeenLastCalledWith('t1', { amount: 150 }, { occurrence: 2, time: '2026-11-16T12:00:00.000Z' });
      await vi.waitFor(() => expect(q('[data-part="period-title"]').textContent).toBe('Mon 16 Nov'));

      await panel.destroy();
      await open(goalTask({ measure: 'amount', target: 100, unit: 'g' }, { 'start-time': '2026-11-26T00:00:00.000Z' }), { now: NOW });
      await click(addButton());
      await click(addBox().querySelector('[data-part="when-chip"]'));
      await click(addBox().querySelector('.when-popover [data-when="yesterday"]'));
      typeInput('amount', '10');
      const callsBefore = store.logEntry.mock.calls.length;
      await click(addBox().querySelector('[data-action="log"]'));
      expect(store.logEntry).toHaveBeenCalledTimes(callsBefore);
      expect(addBox().textContent).toContain('Enter a time on or after the task starts.');
    });
  });

  describe('entries', () => {
    const EVENTS = [
      logged('e1', { amount: 320, label: 'Croissant' }, '2026-11-26T08:00:00.000Z'),
      logged('e2', { amount: 300, label: 'Cake' }, '2026-11-26T10:00:00.000Z'),
      logged('e3', { amount: 50 }, '2026-11-25T10:00:00.000Z'),
      logged('e4', { amount: 999, label: 'Earlier period' }, '2026-11-20T10:00:00.000Z', 0),
      { id: 'u1', 'task-id': 't1', type: 'undo-log', occurrence: 1, 'creation-time': '2026-11-26T11:00:00.000Z', 'target-event-id': 'e3' },
    ];
    // The week of the task starts at midnight UTC, so a fixed timezone keeps the entry times independent of the host timezone.
    const cake = () => goalTask({ direction: 'at-most', measure: 'amount', target: 1600, unit: 'kcal' }, { status: 'in-progress', progress: 620, entries: ['e1', 'e2'] }, { timezone: 'Europe/Brussels' });
    const items = () => [...document.querySelectorAll('[data-section="status"] [data-part="entries"] > li')];

    it('draws each entry as the shared quick-entry row: time column, value and comment body, and edit and remove buttons', async () => {
      await open(cake(), { events: EVENTS });
      const list = document.querySelector('[data-section="status"] [data-part="entries"]');
      expect(list.classList.contains('entries')).toBe(true);
      const [first] = items();
      expect(first.classList.contains('entry')).toBe(true);
      expect([...first.children].map((child) => child.className)).toEqual(['entry__time', 'entry__body', 'icon-button entry__edit', 'icon-button entry__remove']);
      expect(first.querySelector('.entry__time').textContent).toMatch(/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}$/);
      expect(first.querySelector('.entry__who')).toBeNull();
      expect(first.querySelector('time').title).not.toContain(' · ');
      expect(first.querySelector('.entry__value').textContent).toBe('300 kcal');
      expect(first.querySelector('.entry__comment').textContent).toBe('Cake');
      expect(first.querySelector('[data-action="remove-entry"]').getAttribute('aria-label')).toBe('Remove 300 kcal');
    });

    it('shows You, Collaborator, and Former member after the time on shared tasks, and keeps time alone on unshared tasks', async () => {
      const daily = goalTask(
        { direction: 'at-most', measure: 'amount', target: 1600, unit: 'kcal' },
        { 'start-time': '2026-11-26T00:00:00.000Z', 'due-time': '2026-11-27T00:00:00.000Z', status: 'in-progress', progress: 900, entries: ['s1', 's2', 's3'] },
        { 'recurrence-unit': 'day', 'recurrence-interval': 1, timezone: 'UTC' },
      );
      const sharedEvents = [
        logged('s1', { amount: 200, 'owner-id': 3, revision: 2 }, '2026-11-26T09:00:00.000Z'),
        logged('s2', { amount: 300, 'owner-id': 9, revision: 3 }, '2026-11-26T10:15:00.000Z'),
        logged('s3', { amount: 400, 'owner-id': null, revision: 4 }, '2026-11-26T11:30:00.000Z'),
      ];
      const ownList = { id: 'l-own', name: 'Home', role: 'owner', sharing: [] };
      const sharedList = { id: 'l-shared', name: 'Family', role: 'owner', sharing: [{ id: 1, 'shared-with-email': 'sam@example.com', 'shared-role': 'task-editor' }] };

      // Unshared task (only in an unshared own list): keeps the time alone.
      await open(daily, { events: sharedEvents, lists: [ownList], members: ['l-own'], userId: 3 });
      expect(items().map((item) => item.querySelector('.entry__time').textContent)).toEqual(['11:30', '10:15', '09:00']);
      expect(items().every((item) => item.querySelector('.entry__who') === null)).toBe(true);

      // Shared task (in an unshared list AND a shared list): shows author after time.
      await panel.destroy();
      await open(daily, { events: sharedEvents, lists: [ownList, sharedList], members: ['l-own', 'l-shared'], userId: 3 });
      expect(items().map((item) => item.querySelector('.entry__time').textContent)).toEqual([
        '11:30 · Former member',
        '10:15 · Collaborator',
        '09:00 · You',
      ]);
      expect(items().map((item) => item.querySelector('.entry__who')?.textContent)).toEqual([
        ' · Former member',
        ' · Collaborator',
        ' · You',
      ]);

      // List shared with the user (role !== 'owner') on a multi-day period also counts as shared.
      await panel.destroy();
      const collabList = { id: 'l-collab', name: 'Team', role: 'task-editor', owner: { id: 9, name: 'Sam Roe' } };
      const weekly = goalTask(
        { measure: 'time', target: 12000 },
        { 'start-time': '2026-11-16T00:00:00.000Z', 'due-time': '2026-11-23T00:00:00.000Z', status: 'in-progress', progress: 3600, entries: ['w1'] },
        { 'recurrence-unit': 'week', 'recurrence-interval': 1, timezone: 'UTC' },
      );
      await open(weekly, {
        now: '2026-11-17T12:00:00.000Z',
        events: [logged('w1', { 'time-spent-seconds': 3600, 'owner-id': 9, revision: 5 }, '2026-11-16T19:10:00.000Z')],
        lists: [collabList],
        members: ['l-collab'],
        userId: 3,
      });
      expect(items()[0].querySelector('.entry__time').textContent).toBe('Mon, 19:10 · Collaborator');
    });

    it('reopens a completed one-off when its completing entry is pending removal', async () => {
      const event = logged('done', { amount: 0.3 }, '2026-11-26T08:00:00.000Z');
      await open(goalTask({ measure: 'amount', target: 0.3, unit: 'g' }, { status: 'completed', progress: 0.3, 'close-time': event['creation-time'], entries: ['done'] }), { events: [event] });
      await click(items()[0].querySelector('[data-action="remove-entry"]'));
      expect(q('[data-part="progress"]').textContent).toContain('0');
      expect(action('open-add-entry').disabled).toBe(false);
      expect(document.querySelector('.task-editor__heading-status').textContent).not.toContain('Completed');
    });

    it('folds amounts in thousandths while a removal is pending', async () => {
      const events = [logged('a', { amount: 0.1 }, '2026-11-26T08:00:00.000Z'), logged('b', { amount: 0.2 }, '2026-11-26T09:00:00.000Z')];
      await open(goalTask({ direction: 'at-most', measure: 'amount', target: 1, unit: 'g' }, { progress: 0.3, entries: ['a', 'b'] }), { events });
      await click(items()[0].querySelector('[data-action="remove-entry"]'));
      expect(q('[data-part="meter"]').getAttribute('aria-valuenow')).toBe('0.1');
    });

    it('defers removal until toast dismissal and restores on Undo', async () => {
      const toaster = { show: vi.fn() };
      await open(cake(), { events: EVENTS, toaster });
      const originalTime = items()[0].querySelector('time').textContent;
      expect(items()[0].querySelector('.entry__comment')?.textContent).toBe('Cake');
      await click(items()[0].querySelector('[data-action="remove-entry"]'));
      expect(items()).toHaveLength(1);
      expect(q('[data-part="progress"]').textContent).toContain('320 / max 1,600 kcal');
      expect(store.undoLog).not.toHaveBeenCalled();
      const options = toaster.show.mock.calls.at(-1)[1];
      options.onDismiss('action');
      options.onAction();
      expect(items()).toHaveLength(2);
      expect(items()[0].querySelector('time').textContent).toBe(originalTime);
      await click(items()[0].querySelector('[data-action="remove-entry"]'));
      toaster.show.mock.calls.at(-1)[1].onDismiss('timeout');
      await tick();
      expect(store.undoLog).toHaveBeenCalledTimes(1);
      expect(store.undoLog).toHaveBeenCalledWith('t1', 'e2');
    });

    it('posts pending removal once when the editor closes', async () => {
      const toaster = { show: vi.fn() };
      await open(cake(), { events: EVENTS, toaster });
      await click(items()[0].querySelector('[data-action="remove-entry"]'));
      panel.destroy();
      toaster.show.mock.calls.at(-1)[1].onDismiss('timeout');
      await tick();
      expect(store.undoLog).toHaveBeenCalledTimes(1);
      expect(store.undoLog).toHaveBeenCalledWith('t1', 'e2');
    });

    it('shows the previous carried reading while the latest reading is removed', async () => {
      const events = [logged('old', { amount: 70 }, '2026-11-20T08:00:00.000Z', 0), logged('new', { amount: 80 }, '2026-11-26T08:00:00.000Z')];
      await open(goalTask({ measure: 'reading', target: 100, unit: 'kg' }, { progress: 80, entries: ['new'] }), { events });
      await click(items()[0].querySelector('[data-action="remove-entry"]'));
      expect(q('[data-part="progress"]').textContent).toContain('70');
    });

    it('lists the live entries of the current period, newest first, without a Total line', async () => {
      await open(cake(), { events: EVENTS });
      expect(items().map((item) => item.dataset.entry)).toEqual(['e2', 'e1']);
      expect(items()[0].textContent).toContain('Cake');
      expect(items()[0].textContent).toContain('300 kcal');
      expect(items()[1].textContent).toContain('Croissant');
      expect(q('[data-part="entries-total"]')).toBeNull();
    });

    it('removes an entry with an undo-log when the toast closes', async () => {
      const toaster = { show: vi.fn() };
      await open(cake(), { events: EVENTS, toaster });
      await click(items()[0].querySelector('button[data-action="remove-entry"]'));
      toaster.show.mock.calls.at(-1)[1].onDismiss('timeout');
      await tick();
      expect(store.undoLog).toHaveBeenCalledWith('t1', 'e2');
    });

    it('shows nothing before the first entry', async () => {
      await open(cake(), { events: [] });
      expect(items()).toHaveLength(0);
      expect(visible(q('[data-part="entries-empty"]'))).toBe(true);
    });

    it('lets any editor undo an entry of a collaborator, and shows its author while connected', async () => {
      await open(cake(), { events: [{ ...EVENTS[0], 'owner-id': 7 }, EVENTS[1]] });
      expect(items().every((item) => item.querySelector('button[data-action="remove-entry"]') !== null)).toBe(true);
    });

    it('shows a viewer the entries without Undo', async () => {
      const task = { ...cake(), 'owner-id': 9 };
      resetBody('<div data-editor-slot hidden></div>');
      panel?.destroy();
      store = fakeStore();
      store.getTask = vi.fn(async () => task);
      store.eventsOfTask = vi.fn(async () => EVENTS);
      store.listLists = vi.fn(async () => [{ id: 'l1', name: 'Home', role: 'viewer', owner: { id: 9, name: 'Sam Roe' } }]);
      store.listsOfTask = vi.fn(async () => ['l1']);
      store.queue = { getState: vi.fn(async () => 3) };
      let editor;
      panel = createEditorPanel({
        slot: document.querySelector('[data-editor-slot]'), close: vi.fn(),
        editors: { task: (view, route) => {
          editor = mountTaskEditor(view, route, { store, toaster: { show: vi.fn() }, locale: 'en', now: () => new Date(NOW) });
          return editor;
        } },
      });
      panel.update({ name: 'task', view: 'tasks', editor: 'task', params: { taskId: 't1' } });
      await editor.idle();
      expect(items()).toHaveLength(2);
      expect(items().every((item) => !visible(item.querySelector('button[data-action="remove-entry"]')))).toBe(true);
    });
  });

  describe('period navigation and Select (TSK-25)', () => {
    const DAILY = { 'recurrence-unit': 'day', 'recurrence-interval': 1, timezone: 'UTC', 'due-time': null, 'overdue-handling': null };
    const WEEKLY = { 'recurrence-unit': 'week', 'recurrence-interval': 1, timezone: 'UTC', 'due-time': null, 'overdue-handling': null };
    const KCAL = { direction: 'at-most', measure: 'amount', target: 1600, unit: 'kcal' };
    const DAY_NOW = '2026-11-17T12:00:00.000Z';
    const occ = (number, start, due, fields = {}) => ({
      'task-id': 't1', occurrence: number, 'start-time': start, 'due-time': due,
      'goal-direction': 'at-most', 'goal-measure': 'amount', 'goal-target': 1600, 'goal-unit': 'kcal',
      progress: 0, 'time-spent-seconds': 0, status: 'completed', 'close-time': due, entries: [], ...fields,
    });
    const SUN = occ(1, '2026-11-15T00:00:00.000Z', '2026-11-16T00:00:00.000Z', { progress: 1400, status: 'completed', entries: ['s1'] });
    const MON = occ(2, '2026-11-16T00:00:00.000Z', '2026-11-17T00:00:00.000Z', { progress: 1720, status: 'failed', entries: ['m1', 'm2', 'm3'] });
    const TUE = occ(3, '2026-11-17T00:00:00.000Z', '2026-11-18T00:00:00.000Z', { progress: 640, status: 'in-progress', 'close-time': null, entries: ['t1'] });
    const DAILY_EVENTS = [
      logged('s1', { amount: 1400, label: 'Sunday meals' }, '2026-11-15T18:00:00.000Z', 1),
      logged('m1', { amount: 580, label: 'Bread' }, '2026-11-16T08:00:00.000Z', 2),
      logged('m2', { amount: 640, label: 'Pasta salad' }, '2026-11-16T12:30:00.000Z', 2),
      logged('m3', { amount: 500, label: 'Pizza' }, '2026-11-16T19:00:00.000Z', 2),
      logged('t1', { amount: 640, label: 'Lunch' }, '2026-11-17T11:30:00.000Z', 3),
    ];
    const items = () => [...document.querySelectorAll('[data-section="status"] [data-part="entries"] > li')];

    it('moves back two periods and forward again, showing Today only away from the current one', async () => {
      await open(goalTask(KCAL, TUE, DAILY), { now: DAY_NOW, occurrences: [SUN, MON, TUE], events: DAILY_EVENTS });
      expect(visible(q('[data-part="period-nav"]'))).toBe(true);
      expect(q('[data-part="period-title"]').textContent).toBe('Today, Tue 17 Nov');
      expect(action('prev-period').disabled).toBe(false);
      expect(action('next-period').disabled).toBe(true);
      expect(visible(action('today-period'))).toBe(false);

      await click(action('prev-period'));
      expect(q('[data-part="period-title"]').textContent).toBe('Mon 16 Nov');
      expect(action('prev-period').disabled).toBe(false);
      expect(action('next-period').disabled).toBe(false);
      expect(visible(action('today-period'))).toBe(true);

      await click(action('prev-period'));
      expect(q('[data-part="period-title"]').textContent).toBe('Sun 15 Nov');
      expect(action('prev-period').disabled).toBe(true);
      expect(action('next-period').disabled).toBe(false);
      expect(visible(action('today-period'))).toBe(true);

      await click(action('next-period'));
      expect(q('[data-part="period-title"]').textContent).toBe('Mon 16 Nov');
      await click(action('today-period'));
      expect(q('[data-part="period-title"]').textContent).toBe('Today, Tue 17 Nov');
      expect(action('next-period').disabled).toBe(true);
      expect(visible(action('today-period'))).toBe(false);

      // One-off tasks show no period navigation.
      await panel.destroy();
      await open(goalTask({}), { now: DAY_NOW });
      expect(visible(q('[data-part="period-nav"]'))).toBe(false);
    });

    it('reads past periods from the service while connected and keeps initial open free of server calls', async () => {
      const api = {
        send: vi.fn(async (method, path) => ({
          status: 200, ok: true, headers: { get: () => null },
          body: path.endsWith('/occurrences') ? [SUN, MON, TUE] : DAILY_EVENTS,
        })),
      };
      await open(goalTask(KCAL, { ...TUE, entries: [] }, DAILY), { now: DAY_NOW, occurrences: [TUE], events: [], api });
      expect(api.send).not.toHaveBeenCalled();
      await click(action('prev-period'));
      await vi.waitFor(() => expect(q('[data-part="period-title"]').textContent).toBe('Mon 16 Nov'));
      expect(api.send).toHaveBeenCalledWith('GET', '/api/tasks/t1/occurrences');
      expect(api.send).toHaveBeenCalledWith('GET', '/api/tasks/t1/events');
      expect(q('[data-part="progress"]').textContent).toBe('1,720 / max 1,600 kcal · Failed');
      expect(items().map((item) => item.dataset.entry)).toEqual(['m3', 'm2', 'm1']);
    });

    it('shows a past period verdict and entries without a Total line, and updates verdict on Remove with Undo', async () => {
      const toaster = { show: vi.fn() };
      await open(goalTask(KCAL, TUE, DAILY), { now: DAY_NOW, occurrences: [SUN, MON, TUE], events: DAILY_EVENTS, toaster });
      expect(q('[data-part="entries-total"]')).toBeNull();
      await click(action('prev-period'));
      expect(q('[data-part="progress"]').textContent).toBe('1,720 / max 1,600 kcal · Failed');
      expect(q('[data-part="progress-box"]').dataset.state).toBe('over');
      expect(q('[data-part="next"]').textContent).toBe('Ended 120 kcal over the limit.');
      expect(items().map((item) => item.dataset.entry)).toEqual(['m3', 'm2', 'm1']);

      await click(items()[0].querySelector('button[data-action="remove-entry"]'));
      expect(q('[data-part="progress"]').textContent).toBe('1,220 / max 1,600 kcal');
      expect(q('[data-part="progress-box"]').dataset.state).toBe('normal');
      expect(q('[data-part="next"]').textContent).toBe('Completed: stayed within the limit.');
      expect(items().map((item) => item.dataset.entry)).toEqual(['m2', 'm1']);

      const toastOpts = toaster.show.mock.calls.at(-1)[1];
      toastOpts.onDismiss('action');
      toastOpts.onAction();
      expect(q('[data-part="progress"]').textContent).toBe('1,720 / max 1,600 kcal · Failed');
      expect(items()).toHaveLength(3);

      await click(items()[0].querySelector('button[data-action="remove-entry"]'));
      toaster.show.mock.calls.at(-1)[1].onDismiss('timeout');
      await tick();
      expect(store.undoLog).toHaveBeenCalledWith('t1', 'm3');
    });

    it('shows a past completed at-least period verdict with the day it reached target', async () => {
      const lastWeek = {
        'task-id': 't1', occurrence: 1, 'start-time': '2026-11-09T00:00:00.000Z', 'due-time': '2026-11-16T00:00:00.000Z',
        'goal-direction': 'at-least', 'goal-measure': 'time', 'goal-target': 12_000, 'goal-unit': null,
        progress: 12_600, 'time-spent-seconds': 12_600, status: 'completed', 'close-time': '2026-11-16T00:00:00.000Z', entries: ['w1', 'w2'],
      };
      const thisWeek = {
        'task-id': 't1', occurrence: 2, 'start-time': '2026-11-16T00:00:00.000Z', 'due-time': '2026-11-23T00:00:00.000Z',
        'goal-direction': 'at-least', 'goal-measure': 'time', 'goal-target': 12_000, 'goal-unit': null,
        progress: 0, 'time-spent-seconds': 0, status: 'ready', 'close-time': null, entries: [],
      };
      const events = [
        logged('w1', { 'time-spent-seconds': 7200, label: 'Swim' }, '2026-11-12T18:30:00.000Z', 1),
        logged('w2', { 'time-spent-seconds': 5400, label: 'Run' }, '2026-11-14T09:00:00.000Z', 1),
      ];
      await open(goalTask({ measure: 'time', target: 12_000 }, thisWeek, WEEKLY), { now: DAY_NOW, occurrences: [lastWeek, thisWeek], events });
      expect(q('[data-part="period-title"]').textContent).toBe('This week, 16 – 22 Nov');
      await click(action('prev-period'));
      expect(q('[data-part="period-title"]').textContent).toBe('9 – 15 Nov');
      expect(q('[data-part="progress"]').textContent).toBe('3 h 30 min / 3 h 20 min');
      expect(q('[data-part="next"]').textContent).toBe('Completed: reached on Sat 14 Nov.');
    });

    it('removes two selected entries at once with Undo through Select', async () => {
      const toaster = { show: vi.fn() };
      await open(goalTask(KCAL, TUE, DAILY), { now: DAY_NOW, occurrences: [SUN, MON, TUE], events: DAILY_EVENTS, toaster });
      await click(action('prev-period'));
      expect(visible(action('select-entries'))).toBe(true);
      expect(visible(action('remove-selected'))).toBe(false);
      expect(visible(action('done-select'))).toBe(false);

      await click(action('select-entries'));
      expect(visible(action('select-entries'))).toBe(false);
      expect(visible(action('remove-selected'))).toBe(true);
      expect(visible(action('done-select'))).toBe(true);
      expect(action('remove-selected').disabled).toBe(true);

      const picks = () => [...document.querySelectorAll('[data-section="status"] .entry__pick')];
      const checkPick = (index) => {
        picks()[index].checked = true;
        picks()[index].dispatchEvent(new Event('change', { bubbles: true }));
      };
      expect(picks()).toHaveLength(3);
      expect([...items()[0].children].map((child) => child.className)).toEqual(['checkbox__control entry__pick', 'entry__time', 'entry__body']);
      checkPick(0);
      checkPick(1);
      expect(action('remove-selected').disabled).toBe(false);
      expect(action('remove-selected').textContent).toBe('Remove 2 entries');

      await click(action('remove-selected'));
      expect(visible(action('select-entries'))).toBe(true);
      expect(items().map((item) => item.dataset.entry)).toEqual(['m1']);
      expect(q('[data-part="progress"]').textContent).toBe('580 / max 1,600 kcal');
      expect(q('[data-part="next"]').textContent).toBe('Completed: stayed within the limit.');
      expect(toaster.show).toHaveBeenCalledWith('Removed 2 entries.', expect.objectContaining({ undo: true }));
      expect(store.undoLog).not.toHaveBeenCalled();

      // Undo restores both entries and the Failed verdict.
      const opts = toaster.show.mock.calls.at(-1)[1];
      opts.onDismiss('action');
      opts.onAction();
      expect(items().map((item) => item.dataset.entry)).toEqual(['m3', 'm2', 'm1']);
      expect(q('[data-part="progress"]').textContent).toBe('1,720 / max 1,600 kcal · Failed');

      // Removing again and dismissing commits undo-log for both entries.
      await click(action('select-entries'));
      checkPick(0);
      checkPick(1);
      await click(action('remove-selected'));
      toaster.show.mock.calls.at(-1)[1].onDismiss('timeout');
      await tick();
      await tick();
      expect(store.undoLog).toHaveBeenCalledTimes(2);
      expect(store.undoLog).toHaveBeenNthCalledWith(1, 't1', 'm3');
      expect(store.undoLog).toHaveBeenNthCalledWith(2, 't1', 'm2');
    });

    it('lets a viewer navigate past periods while hiding Select and Remove', async () => {
      const task = { ...goalTask(KCAL, TUE, DAILY), 'owner-id': 9 };
      resetBody('<div data-editor-slot hidden></div>');
      panel?.destroy();
      store = fakeStore();
      store.getTask = vi.fn(async () => task);
      store.occurrencesOfTask = vi.fn(async () => [SUN, MON, TUE]);
      store.eventsOfTask = vi.fn(async () => DAILY_EVENTS);
      store.listLists = vi.fn(async () => [{ id: 'l1', name: 'Home', role: 'viewer', owner: { id: 9, name: 'Sam Roe' } }]);
      store.listsOfTask = vi.fn(async () => ['l1']);
      store.queue = { getState: vi.fn(async () => 3) };
      let editor;
      panel = createEditorPanel({
        slot: document.querySelector('[data-editor-slot]'), close: vi.fn(),
        editors: { task: (view, route) => {
          editor = mountTaskEditor(view, route, { store, toaster: { show: vi.fn() }, locale: 'en', now: () => new Date(DAY_NOW) });
          return editor;
        } },
      });
      panel.update({ name: 'task', view: 'tasks', editor: 'task', params: { taskId: 't1' } });
      await editor.idle();
      expect(action('prev-period').disabled).toBe(false);
      expect(visible(action('select-entries'))).toBe(false);
      await click(action('prev-period'));
      expect(q('[data-part="period-title"]').textContent).toBe('Mon 16 Nov');
      expect(items()).toHaveLength(3);
      expect(visible(action('select-entries'))).toBe(false);
      expect(items().every((item) => !visible(item.querySelector('button[data-action="remove-entry"]')))).toBe(true);
    });

    it('opens Status at occurrence #2\'s period from History Edit entries and focuses the period title (TSK-17, TSK-25)', async () => {
      await open(goalTask(KCAL, TUE, DAILY), { now: DAY_NOW, occurrences: [SUN, MON, TUE], events: DAILY_EVENTS });
      const tabByName = (name) => [...document.querySelectorAll('[role="tab"]')].find((el) => el.textContent === name);
      tabByName('History').click();
      await vi.waitFor(() => expect(document.querySelector('[data-history="occurrences"] [data-occurrence="2"]')).not.toBeNull());

      const occ2 = document.querySelector('[data-history="occurrences"] [data-occurrence="2"]');
      const editBtn = occ2.querySelector('button[data-action="edit-entries"]');
      expect(editBtn).not.toBeNull();
      expect(editBtn.textContent).toBe('Edit entries');
      expect(editBtn.classList.contains('button--quiet')).toBe(true);
      expect(editBtn.getAttribute('aria-label')).toContain('Edit entries');
      expect(editBtn.closest('.task-history__group-head')).not.toBeNull();

      await click(editBtn);
      await vi.waitFor(() => expect(tabByName('Status').getAttribute('aria-selected')).toBe('true'));
      expect(document.querySelector('[data-tab="status"]').hidden).toBe(false);
      expect(q('[data-part="period-title"]').textContent).toBe('Mon 16 Nov');
      expect(document.activeElement).toBe(q('[data-part="period-title"]'));
      expect(q('[data-part="progress"]').textContent).toBe('1,720 / max 1,600 kcal · Failed');
      expect(items().map((item) => item.dataset.entry)).toEqual(['m3', 'm2', 'm1']);

      // Opening the current occurrence (#3) from History returns Status to Today and focuses the period title.
      tabByName('History').click();
      const occ3Edit = document.querySelector('[data-history="occurrences"] [data-occurrence="3"] button[data-action="edit-entries"]');
      await click(occ3Edit);
      await vi.waitFor(() => expect(tabByName('Status').getAttribute('aria-selected')).toBe('true'));
      expect(q('[data-part="period-title"]').textContent).toBe('Today, Tue 17 Nov');
      expect(document.activeElement).toBe(q('[data-part="period-title"]'));
    });

    it('opens Status from History Edit entries while connected when the past occurrence came from the server', async () => {
      const paged = (list) => ({ elements: list, 'end-bookmark': null });
      const api = {
        send: vi.fn(async (method, path) => {
          const isPaged = path.includes('page=');
          const list = path.includes('/occurrences') ? [TUE, MON, SUN] : [...DAILY_EVENTS].reverse();
          return { status: 200, ok: true, headers: { get: () => null }, body: isPaged ? paged(list) : list };
        }),
      };
      await open(goalTask(KCAL, { ...TUE, entries: [] }, DAILY), { now: DAY_NOW, occurrences: [TUE], events: [], api });
      const tabByName = (name) => [...document.querySelectorAll('[role="tab"]')].find((el) => el.textContent === name);
      tabByName('History').click();
      await vi.waitFor(() => expect(document.querySelector('[data-history="occurrences"] [data-occurrence="2"] button[data-action="edit-entries"]')).not.toBeNull());

      await click(document.querySelector('[data-history="occurrences"] [data-occurrence="2"] button[data-action="edit-entries"]'));
      await vi.waitFor(() => expect(tabByName('Status').getAttribute('aria-selected')).toBe('true'));
      await vi.waitFor(() => expect(q('[data-part="period-title"]').textContent).toBe('Mon 16 Nov'));
      expect(document.activeElement).toBe(q('[data-part="period-title"]'));
      expect(q('[data-part="progress"]').textContent).toBe('1,720 / max 1,600 kcal · Failed');
      expect(items().map((item) => item.dataset.entry)).toEqual(['m3', 'm2', 'm1']);
    });

    it('hides History Edit entries for viewers and deleted tasks', async () => {
      const tabByName = (name) => [...document.querySelectorAll('[role="tab"]')].find((el) => el.textContent === name);
      // Deleted task.
      await open({ ...goalTask(KCAL, TUE, DAILY), 'deletion-time': '2026-11-17T10:00:00.000Z' },
        { now: DAY_NOW, occurrences: [SUN, MON, TUE], events: DAILY_EVENTS });
      tabByName('History').click();
      await vi.waitFor(() => expect(document.querySelector('[data-history="occurrences"] [data-occurrence="2"]')).not.toBeNull());
      expect(document.querySelectorAll('[data-history="occurrences"] button[data-action="edit-entries"]')).toHaveLength(0);

      // Viewer role.
      const viewerTask = { ...goalTask(KCAL, TUE, DAILY), 'owner-id': 9 };
      resetBody('<div data-editor-slot hidden></div>');
      panel?.destroy();
      store = fakeStore();
      store.getTask = vi.fn(async () => viewerTask);
      store.occurrencesOfTask = vi.fn(async () => [SUN, MON, TUE]);
      store.eventsOfTask = vi.fn(async () => DAILY_EVENTS);
      store.listLists = vi.fn(async () => [{ id: 'l1', name: 'Home', role: 'viewer', owner: { id: 9, name: 'Sam Roe' } }]);
      store.listsOfTask = vi.fn(async () => ['l1']);
      store.queue = { getState: vi.fn(async () => 3) };
      let editor;
      panel = createEditorPanel({
        slot: document.querySelector('[data-editor-slot]'), close: vi.fn(),
        editors: { task: (view, route) => {
          editor = mountTaskEditor(view, route, { store, toaster: { show: vi.fn() }, locale: 'en', now: () => new Date(DAY_NOW) });
          return editor;
        } },
      });
      panel.update({ name: 'task', view: 'tasks', editor: 'task', params: { taskId: 't1' } });
      await editor.idle();
      tabByName('History').click();
      await vi.waitFor(() => expect(document.querySelector('[data-history="occurrences"] [data-occurrence="2"]')).not.toBeNull());
      expect(document.querySelectorAll('[data-history="occurrences"] button[data-action="edit-entries"]')).toHaveLength(0);
    });
  });

  describe('entry editing in Status (TSK-24, TSK-26)', () => {
    const items = () => [...document.querySelectorAll('[data-section="status"] [data-part="entries"] > li')];
    beforeEach(() => {
      localStorage.clear();
    });

    it('edits yesterday food quantity, shows the verdict warning, saves at original time with undo-log, and restores on Undo', async () => {
      const { createFood } = await import('../../src/js/core/foods.js');
      const { writeFoodCatalogue } = await import('../../src/js/core/preferences.js');
      writeFoodCatalogue(true);
      createFood({ name: 'Bread', units: [{ name: 'slice', kcal: 145 }] });
      createFood({ name: 'Pasta salad', units: [{ name: 'bowl', kcal: 640 }, { name: 'small bowl', kcal: 460 }] });
      createFood({ name: 'Pizza', units: [{ name: 'slice', kcal: 500 }] });

      const { store: realStore, clock } = await freshStore();
      clock.now = Date.parse('2026-11-16T08:00:00.000Z');
      const toastShows = [];
      const realToaster = { show: vi.fn((message, opts) => toastShows.push({ message, opts })), clear: vi.fn() };
      try {
        const created = await realStore.createTask({ description: 'Calories' });
        await realStore.updateRules(created.id, {
          'goal-direction': 'at-most', 'goal-measure': 'amount', 'goal-target': 1600, 'goal-unit': 'kcal',
          'recurrence-unit': 'day', 'recurrence-interval': 1, timezone: 'UTC',
        });
        await realStore.logEntry(created.id, {
          amount: 580, label: 'Bread · 4 × slice',
          food: { name: 'Bread', unit: 'slice', 'unit-kcal': 145, quantity: 4 },
        });
        clock.now = Date.parse('2026-11-16T19:00:00.000Z');
        const pastaLog = await realStore.logEntry(created.id, {
          amount: 640, label: 'Pasta salad · 1 × bowl',
          food: { name: 'Pasta salad', unit: 'bowl', 'unit-kcal': 640, quantity: 1 },
        });
        clock.now = Date.parse('2026-11-16T21:00:00.000Z');
        await realStore.logEntry(created.id, {
          amount: 500, label: 'Pizza · 1 × slice',
          food: { name: 'Pizza', unit: 'slice', 'unit-kcal': 500, quantity: 1 },
        });
        clock.now = Date.parse('2026-11-17T12:00:00.000Z');
        await realStore.rollOverTask(created.id);
        await realStore.logEntry(created.id, {
          amount: 640, label: 'Pasta salad · 1 × bowl',
          food: { name: 'Pasta salad', unit: 'bowl', 'unit-kcal': 640, quantity: 1 },
        });

        panel?.destroy();
        resetBody('<div data-editor-slot></div>');
        let editor;
        panel = createEditorPanel({
          slot: document.querySelector('[data-editor-slot]'),
          close: vi.fn(),
          editors: {
            task: (view, route) => {
              editor = mountTaskEditor(view, route, {
                store: realStore, toaster: realToaster, locale: 'en', now: () => new Date(clock.now),
              });
              return editor;
            },
          },
        });
        panel.update({ name: 'task', view: 'tasks', editor: 'task', params: { taskId: created.id } });
        await editor.idle();

        // Navigate back to Mon 16 Nov (Failed: 1,720 / max 1,600 kcal).
        await click(q('[data-action="prev-period"]'));
        await vi.waitFor(() => expect(q('[data-part="period-title"]').textContent).toBe('Mon 16 Nov'));
        expect(q('[data-part="progress"]').textContent).toBe('1,720 / max 1,600 kcal · Failed');

        // Open inline edit on Pasta salad · 1 × bowl.
        const pastaRow = document.querySelector(`[data-part="entries"] > li[data-entry="${pastaLog.event.id}"]`);
        expect(pastaRow).not.toBeNull();
        pastaRow.querySelector('[data-action="edit-entry"]').click();
        const edit = document.querySelector('.entry--editing .entry-edit');
        expect(edit).not.toBeNull();
        expect(edit.querySelector('[name="food"]').value).toBe('Pasta salad, bowl');
        expect(edit.querySelector('[name="quantity"]').value).toBe('1');
        expect(document.activeElement).toBe(edit.querySelector('[name="quantity"]'));
        expect(edit.querySelector('[data-part="when-chip"]').textContent).toBe('Mon 16 Nov, 19:00');
        expect(edit.querySelector('[data-part="verdict-warning"]').hidden).toBe(true);

        // Lower quantity from 1 to 0.5 (320 kcal -> 1,400 of max 1,600 kcal): verdict warning appears.
        const qty = edit.querySelector('[name="quantity"]');
        qty.value = '0.5';
        qty.dispatchEvent(new Event('input', { bubbles: true }));
        const warning = edit.querySelector('[data-part="verdict-warning"]');
        expect(warning.hidden).toBe(false);
        expect(warning.textContent).toBe('Saving changes Mon 16 Nov from Failed to Completed: 1,400 of max 1,600 kcal.');

        // Save posts new log at original time and undo-log of old entry, focusing the replacement entry's Edit button.
        edit.querySelector('[data-action="log"]').click();
        await vi.waitFor(() => expect(q('[data-part="progress"]').textContent).toBe('1,400 / max 1,600 kcal'));
        expect(q('[data-part="next"]').textContent).toBe('Completed: stayed within the limit.');
        expect(items()).toHaveLength(3);
        const eventsAfterSave = await realStore.eventsOfTask(created.id);
        const replaced = eventsAfterSave.find((e) => e.type === 'log' && e.occurrence === 1 && e.amount === 320);
        expect(replaced).toBeTruthy();
        expect(replaced['creation-time']).toBe('2026-11-16T19:00:00.000Z');
        expect(eventsAfterSave.some((e) => e.type === 'undo-log' && e['target-event-id'] === pastaLog.event.id)).toBe(true);
        await vi.waitFor(() => expect(document.activeElement).toBe(
          document.querySelector(`[data-part="entries"] > li[data-entry="${replaced.id}"] .entry__edit`),
        ));

        // Undo restores the original 640 kcal entry and Failed verdict.
        expect(toastShows.at(-1)?.opts?.undo).toBe(true);
        await toastShows.at(-1).opts.onAction();
        await vi.waitFor(() => expect(q('[data-part="progress"]').textContent).toBe('1,720 / max 1,600 kcal · Failed'));
        expect(items()).toHaveLength(3);
        expect(items().some((li) => li.textContent.includes('640 kcal') && li.textContent.includes('Pasta salad · 1 × bowl'))).toBe(true);
      }
      finally {
        realStore.close();
      }
    });

    it('edits a food missing from the catalogue and an old multi-food entry as plain kcal and comment', async () => {
      const { createFood } = await import('../../src/js/core/foods.js');
      const { writeFoodCatalogue } = await import('../../src/js/core/preferences.js');
      writeFoodCatalogue(true);
      createFood({ name: 'Pasta salad', units: [{ name: 'bowl', kcal: 640 }] });

      const { store: realStore, clock } = await freshStore();
      clock.now = Date.parse('2026-11-15T09:00:00.000Z');
      const realToaster = { show: vi.fn(), clear: vi.fn() };
      const multiLabel = '1 × Banana, 1 large · 8 × Bread, 1 slice · 2 × Cheese, 1 slice · 1 × Yogurt, 1 bowl';
      try {
        const created = await realStore.createTask({ description: 'Calories' });
        await realStore.updateRules(created.id, {
          'goal-direction': 'at-most', 'goal-measure': 'amount', 'goal-target': 1600, 'goal-unit': 'kcal',
          'recurrence-unit': 'day', 'recurrence-interval': 1, timezone: 'UTC',
        });
        const goneLog = await realStore.logEntry(created.id, { amount: 460, label: 'Croissant · 2 × 1 piece' });
        clock.now = Date.parse('2026-11-15T22:46:00.000Z');
        const oldLog = await realStore.logEntry(created.id, { amount: 2282, label: multiLabel });
        clock.now = Date.parse('2026-11-16T10:00:00.000Z');
        await realStore.rollOverTask(created.id);

        panel?.destroy();
        resetBody('<div data-editor-slot></div>');
        let editor;
        panel = createEditorPanel({
          slot: document.querySelector('[data-editor-slot]'),
          close: vi.fn(),
          editors: {
            task: (view, route) => {
              editor = mountTaskEditor(view, route, {
                store: realStore, toaster: realToaster, locale: 'en', now: () => new Date(clock.now),
              });
              return editor;
            },
          },
        });
        panel.update({ name: 'task', view: 'tasks', editor: 'task', params: { taskId: created.id } });
        await editor.idle();
        await click(q('[data-action="prev-period"]'));
        await vi.waitFor(() => expect(q('[data-part="period-title"]').textContent).toBe('Sun 15 Nov'));

        // 1. Missing catalogue food keeps quantity editable from derived 230 kcal/piece with an alert note.
        document.querySelector(`[data-part="entries"] > li[data-entry="${goneLog.event.id}"] [data-action="edit-entry"]`).click();
        let edit = document.querySelector('.entry--editing .entry-edit');
        expect(edit.querySelector('[name="food"]').value).toBe('Croissant, 1 piece');
        expect(edit.querySelector('[name="quantity"]').value).toBe('2');
        expect(edit.querySelector('[name="quantity"]').disabled).toBe(false);
        expect(edit.querySelector('.entry-form__sum').textContent).toBe('2 × 230 kcal = 460 kcal');
        const note = edit.querySelector('[data-part="missing-food-note"]');
        expect(note.hidden).toBe(false);
        expect(note.textContent).toBe('No longer in the catalogue: the quantity uses the stored 230 kcal per piece.');
        const qty = edit.querySelector('[name="quantity"]');
        qty.value = '1';
        qty.dispatchEvent(new Event('input', { bubbles: true }));
        expect(edit.querySelector('.entry-form__sum').textContent).toBe('1 × 230 kcal = 230 kcal');
        edit.querySelector('[data-action="log"]').click();
        await vi.waitFor(() => expect(items().some((li) => li.textContent.includes('230 kcal') && li.textContent.includes('Croissant · 1 × 1 piece'))).toBe(true));

        // 2. Old multi-food entry edits as plain kcal and comment.
        document.querySelector(`[data-part="entries"] > li[data-entry="${oldLog.event.id}"] [data-action="edit-entry"]`).click();
        edit = document.querySelector('.entry--editing .entry-edit');
        expect(edit.querySelector('[name="food"]').value).toBe('2282');
        expect(edit.querySelector('[name="quantity"]').disabled).toBe(true);
        expect(edit.querySelector('[name="quantity"]').value).toBe('');
        expect(edit.querySelector('[name="label"]').value).toBe(multiLabel);
        expect(edit.querySelector('[data-part="missing-food-note"]').hidden).toBe(true);
        const foodInput = edit.querySelector('[name="food"]');
        foodInput.value = '2000';
        foodInput.dispatchEvent(new Event('input', { bubbles: true }));
        const commentInput = edit.querySelector('[name="label"]');
        commentInput.value = 'Updated meal';
        commentInput.dispatchEvent(new Event('input', { bubbles: true }));
        edit.querySelector('[data-action="log"]').click();
        await vi.waitFor(() => expect(items().some((li) => li.textContent.includes('2,000 kcal') && li.textContent.includes('Updated meal'))).toBe(true));
        expect(items()).toHaveLength(2);
      }
      finally {
        realStore.close();
      }
    });

    it('edits a run entry in Status with Times checkbox, Time spent, Comment, and When, and cancels on Escape without closing the editor', async () => {
      const { store: realStore, clock } = await freshStore();
      clock.now = Date.parse('2026-11-16T07:10:00.000Z');
      const closePanel = vi.fn();
      const realToaster = { show: vi.fn(), clear: vi.fn() };
      try {
        const created = await realStore.createTask({ description: 'Run' });
        await realStore.updateRules(created.id, {
          'goal-direction': 'at-least', 'goal-measure': 'checks', 'goal-target': 3,
          'recurrence-unit': 'week', 'recurrence-interval': 1, timezone: 'UTC',
        });
        const loggedRun = await realStore.logEntry(created.id, { checked: true, 'time-spent-seconds': 4200, label: '12 km' });
        clock.now = Date.parse('2026-11-17T10:00:00.000Z');

        panel?.destroy();
        resetBody('<div data-editor-slot></div>');
        let editor;
        panel = createEditorPanel({
          slot: document.querySelector('[data-editor-slot]'),
          close: closePanel,
          editors: {
            task: (view, route) => {
              editor = mountTaskEditor(view, route, {
                store: realStore, toaster: realToaster, locale: 'en', now: () => new Date(clock.now),
              });
              return editor;
            },
          },
        });
        panel.update({ name: 'task', view: 'tasks', editor: 'task', params: { taskId: created.id } });
        await editor.idle();

        const row = document.querySelector(`[data-part="entries"] > li[data-entry="${loggedRun.event.id}"]`);
        row.querySelector('[data-action="edit-entry"]').click();
        const edit = document.querySelector('.entry--editing .entry-edit');
        expect(edit.querySelector('[name="checked"]').checked).toBe(true);
        expect(edit.querySelector('[name="hours"]').value).toBe('1');
        expect(edit.querySelector('[name="minutes"]').value).toBe('10');
        expect(edit.querySelector('[name="label"]').value).toBe('12 km');

        // Escape cancels inline edit without closing the editor panel.
        edit.querySelector('[name="label"]').dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
        expect(document.querySelector('.entry--editing')).toBeNull();
        expect(closePanel).not.toHaveBeenCalled();

        // The Close button cancels the inline edit the same way.
        document.querySelector(`[data-part="entries"] > li[data-entry="${loggedRun.event.id}"] [data-action="edit-entry"]`).click();
        document.querySelector('.entry--editing [aria-label="Close entry editor"]').click();
        expect(document.querySelector('.entry--editing')).toBeNull();
        expect(closePanel).not.toHaveBeenCalled();
        expect(document.activeElement).toBe(document.querySelector(`[data-part="entries"] > li[data-entry="${loggedRun.event.id}"] .entry__edit`));

        // Escape on the Close button cancels the edit only, never the editor panel.
        document.querySelector(`[data-part="entries"] > li[data-entry="${loggedRun.event.id}"] [data-action="edit-entry"]`).click();
        document.querySelector('.entry--editing [aria-label="Close entry editor"]')
          .dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
        expect(document.querySelector('.entry--editing')).toBeNull();
        expect(closePanel).not.toHaveBeenCalled();

        // Re-open, edit comment and uncheck Counts as one, then save.
        document.querySelector(`[data-part="entries"] > li[data-entry="${loggedRun.event.id}"] [data-action="edit-entry"]`).click();
        const editAgain = document.querySelector('.entry--editing .entry-edit');
        const check = editAgain.querySelector('[name="checked"]');
        check.checked = false;
        check.dispatchEvent(new Event('change', { bubbles: true }));
        const label = editAgain.querySelector('[name="label"]');
        label.value = '9 km';
        label.dispatchEvent(new Event('input', { bubbles: true }));
        editAgain.querySelector('[data-action="log"]').click();
        await vi.waitFor(() => expect(q('[data-part="progress"]').textContent).toBe('0 / 3'));
        expect(items()).toHaveLength(1);
        expect(items()[0].textContent).toContain('9 km');
      }
      finally {
        realStore.close();
      }
    });
  });

  describe('focus', () => {
    it('passes the focus of a control that hides to the status line', async () => {
      const task = goalTask({}, {});
      await open(task);
      action('check-off').focus();
      task['current-occurrence'] = { ...task['current-occurrence'], status: 'completed', progress: 1, 'close-time': '2026-11-26T00:00:00.000Z' };
      store.listeners.forEach((listener) => listener({ operation: 'logEntry' }));
      await vi.waitFor(() => expect(visible(action('check-off'))).toBe(false));
      await tick();
      expect(visible(action('mark-not-done'))).toBe(true);
      expect(document.activeElement).toBe(document.querySelector('.task-editor__status'));
    });
  });
});

describe('task history of occurrences (TSK-17)', () => {
  const now = new Date('2026-11-27T12:00:00Z');
  const RULES = { 'goal-direction': 'at-most', 'goal-measure': 'amount', 'goal-target': 1600, 'goal-unit': 'kcal', 'recurrence-unit': 'day', 'recurrence-interval': 1, timezone: 'UTC' };
  /** @returns {object} a daily kcal occurrence on a day of November 2026 */
  const day = (number, date, extra = {}) => ({
    occurrence: number, 'start-time': new Date(Date.UTC(2026, 10, date)).toISOString(), 'due-time': new Date(Date.UTC(2026, 10, date + 1)).toISOString(),
    'close-time': new Date(Date.UTC(2026, 10, date + 1)).toISOString(), status: 'completed',
    'goal-direction': 'at-most', 'goal-measure': 'amount', 'goal-target': 1600, progress: 1500, ...extra,
  });
  const CURRENT = day(5, 27, { 'close-time': null, status: 'in-progress', progress: 1700 });
  const DAYS = [CURRENT, day(4, 26, { status: 'failed', progress: 1910 }), day(3, 25), day(2, 24), day(1, 23)];
  const at = (date, hour, minute = 0) => new Date(Date.UTC(2026, 10, date, hour, minute)).toISOString();
  const EVENTS = [
    { id: 'e5', 'task-id': 't1', type: 'log', occurrence: 5, 'creation-time': at(27, 8), amount: 1700, label: 'Breakfast\nand coffee', 'owner-id': null },
    { id: 'u2', 'task-id': 't1', type: 'undo-log', occurrence: 4, 'creation-time': at(26, 11), 'target-event-id': 'e2', 'owner-id': 4 },
    { id: 'r1', 'task-id': 't1', type: 'edit-lifecycle-rules', occurrence: 4, 'creation-time': at(26, 10, 30), 'owner-id': 4,
      details: { 'goal-target': { old: 1500, new: 1600 } } },
    { id: 'e2', 'task-id': 't1', type: 'log', occurrence: 4, 'creation-time': at(26, 10), amount: 300, label: 'Cake', 'owner-id': 4 },
    { id: 'e1', 'task-id': 't1', type: 'log', occurrence: 4, 'creation-time': at(26, 8), amount: 1910, label: 'Lunch', 'owner-id': 4 },
    { id: 'c1', 'task-id': 't1', type: 'cancel', occurrence: 3, 'creation-time': at(25, 9), 'owner-id': null },
    { id: 'o1', 'task-id': 't1', type: 'reopen', occurrence: 3, 'creation-time': at(25, 10), 'owner-id': null },
  ];
  const items = () => [...document.querySelectorAll('[data-history="occurrences"] > li')];
  const item = (number) => document.querySelector(`[data-history="occurrences"] [data-occurrence="${number}"]`);
  const records = (number, kind) => [...item(number).querySelectorAll(`[data-record="${kind}"]`)];
  const field = (name) => document.querySelector(`[name="${name}"]`);

  /**
   * Show the history of a task with these occurrences and events.
   * @param {object} [options] the occurrences, events, notes, task, and a connected session
   * @returns {Promise<object>} the history
   */
  async function show({ occurrences = DAYS, events = EVENTS, notes = [], task = null, session = null, api = null, onEditEntries = null, readOnly = () => false } = {}) {
    resetBody('<div></div>');
    const store = { eventsOfTask: async () => events, occurrencesOfTask: async () => occurrences, notesOfTask: async () => notes };
    const shown = task ?? { ...TASK, 'lifecycle-rules': { ...TASK['lifecycle-rules'], ...RULES }, 'current-occurrence': occurrences[0] ?? CURRENT };
    const history = createTaskHistory({ document, store, taskId: 't1', locale: 'en', api, session, userId: () => 3, task: () => shown,
      dayOptions: () => ({ timeZone: 'UTC', now }), onEditEntries, readOnly });
    document.body.append(history.element);
    await history.load();
    return history;
  }

  it('shows each occurrence folded under its status icon, number, period, progress, and counts, the newest open', async () => {
    await show();
    expect(items().map((li) => li.querySelector('.task-history__item-number').textContent)).toEqual(['#5', '#4', '#3', '#2', '#1']);
    const status = (number) => item(number).querySelector('.task-history__fold-status');
    expect([status(5).dataset.status, status(5).dataset.track, status(5).title]).toEqual(['in-progress', 'over-limit', 'In progress, not on track']);
    expect([status(4).dataset.status, status(4).title, status(4).textContent]).toEqual(['failed', 'Failed', 'Failed']);
    expect(item(4).querySelector('.task-history__fold-period').textContent).toBe('Yesterday');
    expect(item(4).querySelector('.task-history__item-detail').textContent).toBe('1,910 / max 1,600 kcal');
    expect(item(4).querySelector('.task-history__fold-counts').textContent).toBe('1 entry · 1 change');
    expect(item(3).querySelector('.task-history__fold-counts').textContent).toBe('0 entries · 2 changes');
    expect(items().map((li) => li.querySelector('details').open)).toEqual([true, false, false, false, false]);
    expect(document.querySelector('[data-history="events"]')).toBeNull();
  });

  it('names a missed and a partly done period', async () => {
    await show({ occurrences: [CURRENT, day(4, 26, { status: 'ready', progress: 0, 'goal-direction': 'at-least' }),
      day(3, 25, { status: 'in-progress', progress: 10, 'goal-direction': 'at-least' }), day(2, 24, { status: 'failed', progress: 1700 })] });
    expect(item(4).querySelector('.task-history__fold-status').title).toBe('Missed');
    expect(item(4).querySelector('.task-history__fold-status').dataset.status).toBe('ready');
    expect(item(3).querySelector('.task-history__fold-status').title).toBe('Partly done');
    expect(item(2).querySelector('.task-history__fold-status').title).toBe('Failed');
  });

  it('lists the changes, then the live entries, then the notes of an occurrence, each a time line above its contents', async () => {
    const note = { id: 'n1', 'task-id': 't1', occurrence: 4, text: 'Office party', 'owner-id': null, 'creation-time': at(26, 21, 30), 'last-update-time': at(26, 21, 30) };
    await show({ notes: [note] });
    const titles = [...item(4).querySelectorAll('.task-history__group-title')].map((title) => title.textContent);
    expect(titles).toEqual(['Changes', 'Entries', 'Notes']);
    const [change] = records(4, 'change');
    expect(change.querySelector('.record__time time').textContent).toBe('10:30');
    expect(change.querySelector('.record__text').textContent).toBe('Goal: max 1,500 kcal → max 1,600 kcal');
    expect(records(4, 'entry').map((entry) => entry.dataset.event)).toEqual(['e1']);
    const [entry] = records(4, 'entry');
    expect(entry.querySelector('time').title).toBe('Thu 26 Nov 2026, 08:00');
    expect(entry.querySelector('.record__text').textContent).toBe('1,910 kcal');
    expect(entry.querySelector('.record__comment').textContent).toBe('Lunch');
    expect(records(4, 'note').map((record) => record.querySelector('.record__text').textContent)).toEqual(['Office party']);
    expect(records(3, 'change').map((record) => record.querySelector('.record__text').textContent)).toEqual(['Reopened', 'Cancelled']);
    expect(records(5, 'entry')[0].querySelector('.record__comment').textContent).toBe('Breakfast\nand coffee');
  });

  it('always shows the author after the time, also in local mode', async () => {
    await show();
    expect(records(4, 'entry')[0].querySelector('.record__who').textContent).toBe(' · Collaborator');
    expect(records(5, 'entry')[0].querySelector('.record__who').textContent).toBe(' · You');
    expect([...item(4).querySelectorAll('[data-record]')].every((record) => record.querySelector('.record__who'))).toBe(true);
    vi.spyOn(console, 'error').mockImplementation(() => {});
    await show({ session: { state: () => 'connected' }, api: { send: async () => ({ ok: false, status: 503, body: null }) } });
    expect(records(4, 'entry')[0].querySelector('.record__who').textContent).toBe(' · Collaborator');
    expect(records(5, 'entry')[0].querySelector('.record__who').textContent).toBe(' · You');
    expect(records(4, 'entry')[0].querySelector('.visually-hidden')).toBeNull();
    vi.restoreAllMocks();
  });

  it('names the days of a weekly period and of its records', async () => {
    const week = { ...day(2, 23), 'due-time': new Date(Date.UTC(2026, 10, 30)).toISOString(), 'close-time': null, status: 'in-progress', progress: 600 };
    const task = { ...TASK, 'lifecycle-rules': { ...TASK['lifecycle-rules'], ...RULES, 'recurrence-unit': 'week' }, 'current-occurrence': week };
    await show({ occurrences: [week], events: [{ ...EVENTS[0], occurrence: 2, 'creation-time': at(26, 8) }], task });
    expect(item(2).querySelector('.task-history__fold-period').textContent).toBe('23 – 29 Nov 2026');
    expect(item(2).querySelector('.task-history__fold-period time').title).toBe('Mon 23 Nov 2026 – Sun 29 Nov 2026');
    expect(records(2, 'entry')[0].querySelector('.record__time time').textContent).toBe('Thu, 08:00');
  });

  it('filters by date, by default from the first day of the fifth newest period through today in the task timezone', async () => {
    const many = Array.from({ length: 8 }, (_, index) => day(8 - index, 27 - index, index === 0 ? { 'close-time': null, status: 'in-progress' } : {}));
    await show({ occurrences: many, events: [] });
    expect([field('history-from').value, field('history-to').value]).toEqual(['2026-11-23', '2026-11-27']);
    expect(items().map((li) => li.dataset.occurrence)).toEqual(['8', '7', '6', '5', '4']);
    change(field('history-from'), '2026-11-20');
    change(field('history-to'), '2026-11-21');
    await vi.waitFor(() => expect(items().map((li) => li.dataset.occurrence)).toEqual(['2', '1']));
  });

  it('counts the live entries and the occurrence shares in the summary', async () => {
    await show();
    const summary = document.querySelector('[data-history="summary"]');
    expect(summary.textContent).toContain('Entries2');
    expect(summary.querySelector('[data-status="completed"]').textContent).toContain('3 (60%)');
    expect(summary.querySelector('[data-status="failed"]').textContent).toContain('1 (20%)');
  });

  it('keeps an occurrence open or closed across redraws', async () => {
    const history = await show();
    item(4).querySelector('details').open = true;
    item(4).querySelector('details').dispatchEvent(new Event('toggle'));
    item(5).querySelector('details').open = false;
    item(5).querySelector('details').dispatchEvent(new Event('toggle'));
    history.showNotes([]);
    expect([item(5).querySelector('details').open, item(4).querySelector('details').open]).toEqual([false, true]);
  });

  it('places Edit entries beside the first group title, or alone when an occurrence has no groups, and hides it when read-only', async () => {
    const onEditEntries = vi.fn();
    await show({ onEditEntries });
    // #4 has Changes and Entries: Edit entries sits in the group head beside Changes only.
    const heads4 = [...item(4).querySelectorAll('.task-history__group-head')];
    expect(heads4).toHaveLength(1);
    expect(heads4[0].querySelector('.task-history__group-title').textContent).toBe('Changes');
    expect(heads4[0].querySelector('button[data-action="edit-entries"]').textContent).toBe('Edit entries');

    // #5 has Entries only: Edit entries sits beside Entries.
    const heads5 = [...item(5).querySelectorAll('.task-history__group-head')];
    expect(heads5).toHaveLength(1);
    expect(heads5[0].querySelector('.task-history__group-title').textContent).toBe('Entries');

    // #2 has no changes, entries, or notes: Edit entries sits alone in --only.
    const only2 = item(2).querySelector('.task-history__group-head--only');
    expect(only2).not.toBeNull();
    expect(only2.querySelector('button[data-action="edit-entries"]').textContent).toBe('Edit entries');

    heads4[0].querySelector('button[data-action="edit-entries"]').click();
    expect(onEditEntries).toHaveBeenCalledWith(expect.objectContaining({ occurrence: 4 }), expect.any(Array));

    // Read-only hides Edit entries across every occurrence.
    await show({ onEditEntries, readOnly: () => true });
    expect(document.querySelectorAll('button[data-action="edit-entries"]')).toHaveLength(0);
    expect(item(2).querySelector('.task-history__group-head--only')).toBeNull();
  });
});

describe('task history paging (TSK-17)', () => {
  /** @returns {object} a daily check occurrence of October 2026 */
  const period = (number) => ({
    occurrence: number, 'start-time': new Date(Date.UTC(2026, 9, number)).toISOString(), 'due-time': new Date(Date.UTC(2026, 9, number + 1)).toISOString(),
    'close-time': new Date(Date.UTC(2026, 9, number + 1)).toISOString(), status: 'completed', 'goal-target': 1, progress: 1,
  });
  const logged = (number, occurrence) => ({
    id: `e${number}`, 'task-id': 't1', type: 'log', occurrence, 'creation-time': new Date(Date.UTC(2026, 9, occurrence, 12, number % 60)).toISOString(),
    checked: true, label: `Entry ${number}`, 'owner-id': null,
  });
  const range = (count) => Array.from({ length: count }, (_, index) => index + 1);
  const rows = () => [...document.querySelectorAll('[data-history="occurrences"] > li')];
  const more = () => document.querySelector('button[data-action="more-occurrences"]');

  /**
   * Show the history of a month of daily occurrences, filtered to all of October.
   * @param {object} options the contents, and an API with a session while connected
   * @returns {Promise<object>} the history
   */
  async function show({ events = [], occurrences = [], api = null, session = null }) {
    resetBody('<div></div>');
    const store = { eventsOfTask: async () => events, occurrencesOfTask: async () => occurrences, notesOfTask: async () => [] };
    const history = createTaskHistory({ document, store, taskId: 't1', locale: 'en', api, session, userId: () => null,
      dayOptions: () => ({ timeZone: 'UTC', now: new Date('2026-10-31T12:00:00Z') }) });
    document.body.append(history.element);
    await history.load();
    change(document.querySelector('[name="history-from"]'), '2026-10-01');
    await new Promise((resolve) => setTimeout(resolve, 0));
    return history;
  }

  /**
   * Serve the history routes in pages, newest first, as the service does.
   * @param {{events: object[], occurrences: object[]}} contents the records, newest first
   * @returns {{send: import('vitest').Mock}} the API
   */
  function pagedApi(contents) {
    return {
      send: vi.fn(async (method, path) => {
        const url = new URL(path, 'https://todos.example.com');
        const records = contents[url.pathname.split('/').pop()];
        const size = Number(url.searchParams.get('page-size'));
        const start = Number(url.searchParams.get('page-bookmark') ?? 0);
        const elements = records.slice(start, start + size);
        const next = start + size < records.length ? String(start + size) : null;
        return { status: 200, ok: true, body: { elements, 'page-size': size, 'end-bookmark': next } };
      }),
    };
  }

  it('shows the newest 20 occurrences, and Load more adds 20 until all show', async () => {
    await show({ occurrences: range(30).map(period).reverse() });
    expect(rows()).toHaveLength(20);
    expect(rows()[0].querySelector('.task-history__item-number').textContent).toBe('#30');
    expect(more().textContent).toBe('Load more occurrences');
    more().click();
    await vi.waitFor(() => expect(rows()).toHaveLength(30));
    expect(more()).toBeNull();
  });

  it('moves the focus to the first occurrence Load more added, not back to Refresh once no more remain', async () => {
    await show({ occurrences: range(30).map(period).reverse() });
    more().click();
    await vi.waitFor(() => expect(rows()).toHaveLength(30));
    expect(more()).toBeNull();
    expect(document.activeElement).toBe(rows()[20].querySelector('summary'));
    expect(document.activeElement.textContent).toContain('#10');
  });

  it('shows no Load more for 20 or fewer, and says Nothing yet for none', async () => {
    await show({ occurrences: [] });
    expect(more()).toBeNull();
    expect(document.querySelector('[data-history="occurrences"]').nextElementSibling.textContent).toContain('Nothing yet.');
  });

  it('keeps the number shown across Refresh, and resets it when a filter changes', async () => {
    await show({ occurrences: range(30).map(period).reverse() });
    more().click();
    await vi.waitFor(() => expect(rows()).toHaveLength(30));
    const refresh = document.querySelector('button[data-action="history"]');
    await vi.waitFor(() => expect(refresh.disabled).toBe(false));
    refresh.click();
    await vi.waitFor(() => expect(refresh.disabled).toBe(false));
    expect(rows()).toHaveLength(30);
    change(document.querySelector('[name="history-to"]'), '2026-10-30');
    await vi.waitFor(() => expect(rows()).toHaveLength(20));
  });

  it('reads one page of occurrences, and events until they reach back to the oldest one shown', async () => {
    const occurrences = range(30).map(period).reverse();
    const events = range(30).flatMap((number) => [logged(number * 2, number), logged(number * 2 + 1, number)]).reverse();
    const api = pagedApi({ events, occurrences });
    await show({ api, session: { state: () => 'connected' } });
    const paths = api.send.mock.calls.map(([, path]) => path);
    expect(paths.filter((path) => path.includes('/occurrences'))).toEqual(['/api/tasks/t1/occurrences?page=first&page-size=20']);
    expect(rows()).toHaveLength(20);
    const oldest = rows().at(-1);
    expect(oldest.dataset.occurrence).toBe('11');
    expect(oldest.querySelectorAll('[data-record="entry"]')).toHaveLength(2);
    expect(paths.filter((path) => path.includes('/events'))).toHaveLength(3);
  });

  it('says that more could not load, and keeps Load more for another try', async () => {
    const api = pagedApi({ events: [], occurrences: range(30).map(period).reverse() });
    await show({ api, session: { state: () => 'connected' } });
    const serve = api.send.getMockImplementation();
    api.send.mockImplementation(async () => ({ status: 500, ok: false, body: null }));
    vi.spyOn(console, 'error').mockImplementation(() => {});
    more().click();
    const status = () => document.querySelector('.task-history__status').textContent;
    await vi.waitFor(() => expect(status()).toBe('The history could not be loaded.'));
    expect(rows()).toHaveLength(20);
    api.send.mockImplementation(serve);
    expect(more().disabled).toBe(false);
    more().click();
    await vi.waitFor(() => expect(rows()).toHaveLength(30));
    expect(status()).toBe('');
    vi.restoreAllMocks();
  });
});
