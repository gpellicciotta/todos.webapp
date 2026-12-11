// @vitest-environment happy-dom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { describeDeletion, mountRecycleBin } from '../../src/js/views/recycle-bin.js';

/**
 * Return a bin entry deleted at a local time.
 * @param {Date} deleted the deletion time
 * @param {object} [fields] more fields
 * @returns {object} the entry
 */
function entry(deleted, fields = {}) {
  return {
    type: 'task', id: 't1', description: 'Buy new curtains', 'deletion-time': deleted.toISOString(),
    'purge-time': new Date(deleted.getTime() + 30 * 86_400_000).toISOString(), ...fields,
  };
}

/**
 * Create a store stand-in whose bin holds the given entries.
 * @param {object[]} entries the bin entries
 * @param {{lists?: object[], memberships?: object[]}} [more] the live lists and the memberships
 * @returns {object} the store
 */
function fakeStore(entries, { lists = [], memberships = [] } = {}) {
  let bin = [...entries];
  const listeners = new Set();
  const drop = (id) => {
    bin = bin.filter((candidate) => candidate.id !== id);
    listeners.forEach((listener) => listener({ operation: 'bin', remote: false }));
  };
  return {
    listBin: async () => bin,
    listLists: async () => lists,
    listMemberships: async () => memberships,
    restoreTask: vi.fn(async (id) => drop(id)),
    restoreList: vi.fn(async (id) => drop(id)),
    purgeForever: vi.fn(async (type, id) => drop(id)),
    restoreEntries: vi.fn(async (items) => {
      bin = bin.filter((candidate) => !items.some((item) => item.id === candidate.id));
      listeners.forEach((listener) => listener({ operation: 'restoreEntries', remote: false }));
      return { restored: items.map(({ type, id }) => ({ type, id })), skipped: [] };
    }),
    purgeEntries: vi.fn(async (items) => {
      bin = bin.filter((candidate) => !items.some((item) => item.id === candidate.id));
      listeners.forEach((listener) => listener({ operation: 'purgeEntries', remote: false }));
      return items.map(({ type, id }) => ({ type, id }));
    }),
    emptyBin: vi.fn(async () => {
      const purged = bin.map(({ type, id }) => ({ type, id }));
      bin = [];
      listeners.forEach((listener) => listener({ operation: 'emptyBin', remote: false }));
      return purged;
    }),
    subscribe: (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
}

describe('describeDeletion', () => {
  const now = new Date(2026, 10, 4, 10, 0);

  it('counts calendar days in the device timezone', () => {
    expect(describeDeletion(entry(new Date(2026, 10, 4, 8, 0)), now)).toBe('Deleted today · 30 days left');
    expect(describeDeletion(entry(new Date(2026, 10, 3, 23, 0)), now)).toBe('Deleted yesterday · 29 days left');
    expect(describeDeletion(entry(new Date(2026, 9, 30, 12, 0)), now)).toBe('Deleted 5 days ago · 25 days left');
    expect(describeDeletion(entry(new Date(2026, 9, 6, 12, 0)), now)).toBe('Deleted 29 days ago · 1 day left');
    expect(describeDeletion(entry(new Date(2026, 9, 5, 23, 0)), now)).toBe('Deleted 30 days ago · last day');
  });

  it('counts the days left to the exact purge time, which a daylight saving change moves to another date', () => {
    // 30 times 24 hours after 00:30 summer time is 23:30 winter time on the day before.
    const deleted = new Date(2026, 9, 6, 0, 30);
    const purged = new Date(2026, 10, 4, 23, 30).toISOString();
    expect(describeDeletion(entry(deleted, { 'purge-time': purged }), now)).toBe('Deleted 29 days ago · last day');
  });
});

describe('mountRecycleBin', () => {
  let screen;

  afterEach(() => {
    screen?.destroy();
  });

  /**
   * Mount the screen on a store stand-in.
   * @param {object[]} entries the bin entries
   * @returns {Promise<{store: object, toaster: {show: Function}, navigate: Function}>} the parts
   */
  async function mount(entries) {
    document.body.innerHTML = '<div data-view="bin"></div>';
    const store = fakeStore(entries);
    const toaster = { show: vi.fn() };
    const navigate = vi.fn();
    screen = mountRecycleBin(document.querySelector('[data-view]'), { store, toaster, navigate, now: () => new Date() });
    await screen.idle();
    return { store, toaster, navigate };
  }

  it('shows no note, toolbar, or empty state before it read the bin', async () => {
    vi.useFakeTimers({ toFake: ['setInterval', 'clearInterval'] });
    try {
      document.body.innerHTML = '<div data-view="bin"></div>';
      let read;
      const store = {
        ...fakeStore([]),
        listBin: () => new Promise((resolve) => {
          read = resolve;
        }),
      };
      screen = mountRecycleBin(document.querySelector('[data-view]'), { store, toaster: { show: vi.fn() }, navigate: vi.fn() });
      // Neither the first render nor a minute tick before it shows anything.
      await Promise.resolve();
      vi.advanceTimersByTime(60_000);
      const shown = () => [...document.querySelectorAll('.bin > *:not(.view-header)')].filter((part) => !part.hidden).map((part) => part.className);
      expect(shown()).toEqual([]);
      read([]);
      await screen.idle();
      expect(shown()).toEqual(['empty-state']);
    }
    finally {
      vi.useRealTimers();
    }
  });

  it('renders the rows again on the minute tick only once the local date changed', async () => {
    vi.useFakeTimers({ toFake: ['setInterval', 'clearInterval'] });
    try {
      let time = new Date(2026, 10, 4, 23, 58);
      document.body.innerHTML = '<div data-view="bin"></div>';
      screen = mountRecycleBin(document.querySelector('[data-view]'), {
        store: fakeStore([entry(new Date(2026, 10, 4, 8, 0))]), toaster: { show: vi.fn() }, navigate: vi.fn(), now: () => time,
      });
      await screen.idle();
      const row = document.querySelector('.bin-row');
      time = new Date(2026, 10, 4, 23, 59);
      vi.advanceTimersByTime(60_000);
      expect(document.querySelector('.bin-row')).toBe(row);
      time = new Date(2026, 10, 5, 0, 0);
      vi.advanceTimersByTime(60_000);
      expect(document.querySelector('.bin-row')).not.toBe(row);
      expect(document.querySelector('.bin-row__meta').textContent).toBe('Deleted yesterday · 29 days left');
    }
    finally {
      vi.useRealTimers();
    }
  });

  it('asks in the row before deleting, and Keep or Escape leave the entry', async () => {
    const { store } = await mount([entry(new Date())]);
    // Rows render again on every change, so each step looks the row up again.
    const row = () => document.querySelector('.bin-row');
    expect(row().querySelector('[data-role="purge"]').classList.contains('button--danger')).toBe(true);
    expect(row().querySelector('[data-role="restore"]').classList.contains('button--danger')).toBe(false);
    row().querySelector('[data-role="purge"]').click();
    const group = row().querySelector('.inline-confirm');
    expect(group.getAttribute('role')).toBe('group');
    expect(group.textContent).toContain('Delete forever?');
    expect(group.querySelector('[data-role="confirm"]').classList.contains('button--danger')).toBe(true);
    expect(group.querySelector('[data-role="keep"]').classList.contains('button--danger')).toBe(false);
    expect(document.activeElement.textContent).toBe('Keep');
    document.activeElement.click();
    expect(row().querySelector('.inline-confirm')).toBeNull();
    expect(document.activeElement).toBe(row().querySelector('[data-role="purge"]'));
    row().querySelector('[data-role="purge"]').click();
    row().querySelector('.inline-confirm').dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(row().querySelector('.inline-confirm')).toBeNull();
    expect(store.purgeForever).not.toHaveBeenCalled();
  });

  it('keeps the in-row question and focus when deleting for good fails', async () => {
    const { store, toaster } = await mount([entry(new Date())]);
    store.purgeForever.mockRejectedValueOnce(new Error('disk full'));
    const error = vi.spyOn(console, 'error').mockImplementation(() => {});
    document.querySelector('[data-role="purge"]').click();
    document.querySelector('[data-role="confirm"]').focus();
    document.querySelector('[data-role="confirm"]').click();
    await vi.waitFor(() => expect(toaster.show).toHaveBeenCalledWith('"Buy new curtains" could not be deleted.'));
    error.mockRestore();
    expect(document.activeElement).toBe(document.querySelector('[data-role="confirm"]'));
    document.querySelector('[data-role="keep"]').click();
    expect(document.querySelector('.inline-confirm')).toBeNull();
    expect(document.activeElement).toBe(document.querySelector('[data-role="purge"]'));
  });

  it('deletes for good after Delete, and shows the empty bin text', async () => {
    const { store } = await mount([entry(new Date())]);
    document.querySelector('[data-role="purge"]').click();
    [...document.querySelectorAll('.inline-confirm button')].find((button) => button.textContent === 'Delete').click();
    await vi.waitFor(() => expect(document.querySelector('.bin-row')).toBeNull());
    expect(store.purgeForever).toHaveBeenCalledWith('task', 't1');
    expect(document.querySelector('.empty-state').hidden).toBe(false);
    expect(document.querySelector('.empty-state').textContent).toContain('Deleted items stay here for 30 days.');
  });

  it('restores a list and shows a toast whose action opens it', async () => {
    const { store, toaster, navigate } = await mount([entry(new Date(), { type: 'list', id: 'l1', name: 'Garden', description: undefined })]);
    document.querySelector('[data-role="restore"]').click();
    await vi.waitFor(() => expect(toaster.show).toHaveBeenCalled());
    expect(store.restoreList).toHaveBeenCalledWith('l1');
    const [message, settings] = toaster.show.mock.calls[0];
    expect(message).toBe('Restored "Garden".');
    expect(settings.actionLabel).toBe('Open');
    settings.onAction();
    expect(navigate).toHaveBeenCalledWith('#/lists/l1');
  });

  describe('find and type filter (BIN-8)', () => {
    const field = () => document.querySelector('[data-role="find"]');
    const names = () => [...document.querySelectorAll('.bin-row__name')].map((node) => node.textContent);
    const info = () => document.querySelector('.bin__info-text');
    const reset = () => document.querySelector('[data-role="reset-find"]');
    const radio = (label) => [...document.querySelectorAll('.bin__type input')].find((input) => input.parentElement.textContent === label);
    const type = (text) => {
      field().value = text;
      field().dispatchEvent(new Event('input', { bubbles: true }));
    };
    const sample = () => [
      entry(new Date(), { id: 't1', description: 'Buy new curtains' }),
      entry(new Date(), { id: 't2', description: 'Café table' }),
      entry(new Date(), { type: 'list', id: 'l1', name: 'Garden', description: undefined }),
      entry(new Date(), { type: 'list', id: 'l2', name: 'CURTAIN ideas', description: undefined }),
    ];

    /**
     * Mount on a bin with its own filter state.
     * @param {object[]} entries the bin entries
     * @returns {Promise<object>} the mount parts
     */
    async function mountFresh(entries) {
      document.body.innerHTML = '<div data-view="bin"></div>';
      const store = fakeStore(entries);
      screen = mountRecycleBin(document.querySelector('[data-view]'), {
        store, toaster: { show: vi.fn() }, navigate: vi.fn(), now: () => new Date(), filter: { text: '', type: 'all' },
      });
      await screen.idle();
      return { store };
    }

    it('hides the controls while the bin is empty, and shows them with entries', async () => {
      await mountFresh([]);
      expect(document.querySelector('.bin__find').hidden).toBe(true);
      screen.destroy();
      await mountFresh(sample());
      expect(document.querySelector('.bin__find').hidden).toBe(false);
      expect(field().maxLength).toBe(100);
      expect(field().placeholder).toBe('Find in the recycle bin');
      expect(field().dataset.shortcut).toBe('search');
      expect(radio('All').checked).toBe(true);
      expect(info().textContent).toBe('4 entries');
      expect(reset().hidden).toBe(true);
    });

    it('matches names and descriptions anywhere, ignoring case and accents, in bin order', async () => {
      await mountFresh(sample());
      type('CURTAIN');
      await vi.waitFor(() => expect(names()).toEqual(['Buy new curtains', 'CURTAIN ideas']));
      expect(info().textContent).toBe('2 of 4 entries');
      type('cafe');
      await vi.waitFor(() => expect(names()).toEqual(['Café table']));
      expect(info().textContent).toBe('1 of 4 entries');
    });

    it('narrows by type at once, and combines with text', async () => {
      await mountFresh(sample());
      radio('Lists').click();
      expect(names()).toEqual(['Garden', 'CURTAIN ideas']);
      expect(info().textContent).toBe('2 of 4 entries');
      type('curtain');
      await vi.waitFor(() => expect(names()).toEqual(['CURTAIN ideas']));
      radio('Tasks').click();
      expect(names()).toEqual(['Buy new curtains']);
    });

    it('offers Reset while text or type differ, and Reset clears both', async () => {
      await mountFresh(sample());
      radio('Tasks').click();
      expect(reset().hidden).toBe(false);
      reset().click();
      expect(radio('All').checked).toBe(true);
      expect(reset().hidden).toBe(true);
      type('garden');
      await vi.waitFor(() => expect(reset().hidden).toBe(false));
      reset().click();
      expect(field().value).toBe('');
      expect(names()).toHaveLength(4);
      expect(document.activeElement).toBe(field());
    });

    it('says what is missing when nothing matches', async () => {
      await mountFresh([entry(new Date())]);
      type('zebra');
      await vi.waitFor(() => expect(document.querySelector('.bin__nomatch').textContent).toBe('Nothing in the recycle bin matches "zebra".'));
      expect(document.querySelector('.bin-row')).toBeNull();
      expect(info().textContent).toBe('0 of 1 entries');
      reset().click();
      radio('Lists').click();
      expect(document.querySelector('.bin__nomatch').textContent).toBe('No deleted lists.');
      radio('Tasks').click();
      expect(document.querySelector('.bin__nomatch').hidden).toBe(true);
      expect(document.querySelectorAll('.bin-row')).toHaveLength(1);
    });

    it('clears the text on Escape and moves into the rows on Down', async () => {
      await mountFresh(sample());
      type('garden');
      await vi.waitFor(() => expect(names()).toEqual(['Garden']));
      field().dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
      expect(document.activeElement).toBe(document.querySelector('.bin-row [data-role="select"]'));
      field().focus();
      field().dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
      expect(field().value).toBe('');
      expect(names()).toHaveLength(4);
    });

    it('announces the match count in a polite live region', async () => {
      await mountFresh(sample());
      const region = document.querySelector('.bin__info');
      expect(region.getAttribute('role')).toBe('status');
      expect(region.getAttribute('aria-live')).toBe('polite');
      expect(region.contains(info())).toBe(true);
    });

    it('keeps the filter after restoring, and moves focus to the next matching row', async () => {
      await mountFresh(sample());
      type('curtain');
      await vi.waitFor(() => expect(names()).toHaveLength(2));
      document.querySelector('.bin-row [data-role="restore"]').focus();
      document.querySelector('.bin-row [data-role="restore"]').click();
      await vi.waitFor(() => expect(names()).toEqual(['CURTAIN ideas']));
      expect(field().value).toBe('curtain');
      expect(info().textContent).toBe('1 of 3 entries');
      expect(document.activeElement).toBe(document.querySelector('.bin-row [data-role="restore"]'));
    });

    it('fills the toolbar with the match actions while filtered, and leaves it empty otherwise', async () => {
      await mountFresh(sample());
      expect(document.querySelector('.bin__toolbar').hidden).toBe(true);
      radio('Lists').click();
      expect(document.querySelector('.bin__toolbar [data-role="empty-bin"]')).toBeNull();
      expect(document.querySelector('[data-role="restore-matches"]').textContent).toBe('Restore 2');
    });
  });

  describe('Empty recycle bin', () => {
    const empty = () => document.querySelector('.menu [data-role="empty-bin"]');
    const more = () => document.querySelector('.view-header__more');
    const question = () => document.querySelector('.bin__confirm');

    it('keeps Empty recycle bin in the Recycle bin actions menu, and hides the button while the bin is empty', async () => {
      await mount([]);
      expect(more().hidden).toBe(true);
      screen.destroy();
      await mount([entry(new Date())]);
      expect(more().hidden).toBe(false);
      expect(more().getAttribute('aria-label')).toBe('Recycle bin actions');
      expect(document.querySelector('.menu').getAttribute('aria-label')).toBe('Recycle bin actions');
      expect(empty().getAttribute('role')).toBe('menuitem');
      expect(empty().textContent).toBe('Empty recycle bin');
      expect(document.querySelector('.bin__toolbar').hidden).toBe(true);
    });

    it('puts the button in the top bar slot while the bin has entries, and takes it out when the screen goes', async () => {
      document.body.innerHTML = '<div class="slot" hidden></div><div data-view="bin"></div>';
      const slot = document.querySelector('.slot');
      screen = mountRecycleBin(document.querySelector('[data-view]'), {
        store: fakeStore([entry(new Date())]), toaster: { show: vi.fn() }, navigate: vi.fn(), now: () => new Date(), actionsSlot: slot,
        filter: { text: '', type: 'all' }, selection: new Set(),
      });
      await screen.idle();
      expect(slot.hidden).toBe(false);
      expect(slot.contains(more())).toBe(true);
      screen.destroy();
      expect(slot.childElementCount).toBe(0);
      expect(slot.hidden).toBe(true);
    });

    it('asks with the count before emptying, and Keep leaves the bin as it was', async () => {
      const { store } = await mount([
        entry(new Date(), { id: 't1' }), entry(new Date(), { id: 't2' }),
        entry(new Date(), { type: 'list', id: 'l1', name: 'Garden', description: undefined }),
      ]);
      empty().click();
      expect(question().textContent).toContain('Permanently delete 1 list and 2 tasks? This cannot be undone.');
      expect(question().getAttribute('role')).toBe('group');
      expect(document.activeElement.textContent).toBe('Keep');
      document.activeElement.click();
      expect(question()).toBeNull();
      expect(document.activeElement).toBe(more());
      empty().click();
      question().dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
      expect(question()).toBeNull();
      expect(document.activeElement).toBe(more());
      expect(store.emptyBin).not.toHaveBeenCalled();
    });

    it('asks about the whole bin from the menu even while rows are selected, and Keep keeps the selection', async () => {
      await mount([entry(new Date(), { id: 't1' }), entry(new Date(), { id: 't2' })]);
      document.querySelector('.bin-row .selection__control').click();
      expect(document.querySelector('[data-role="restore-selected"]').textContent).toBe('Restore 1');
      empty().click();
      expect(question().textContent).toContain('Permanently delete 2 tasks? This cannot be undone.');
      expect(question().getAttribute('aria-label')).toBe('Empty recycle bin');
      document.activeElement.click();
      expect(document.querySelector('[data-role="restore-selected"]').textContent).toBe('Restore 1');
      expect(document.activeElement).toBe(more());
    });

    it('empties the bin after Delete all, shows the empty text, and toasts', async () => {
      const { store, toaster } = await mount([entry(new Date())]);
      empty().click();
      [...question().querySelectorAll('button')].find((button) => button.textContent === 'Delete all').click();
      await vi.waitFor(() => expect(document.querySelector('.bin-row')).toBeNull());
      expect(store.emptyBin).toHaveBeenCalledTimes(1);
      expect(toaster.show).toHaveBeenCalledWith('Recycle bin emptied.');
      expect(document.activeElement).toBe(document.querySelector('.empty-state__title'));
      expect(document.querySelector('.empty-state').hidden).toBe(false);
      expect(more().hidden).toBe(true);
      expect(question()).toBeNull();
    });

    it('describes the question by its count text, and ignores a second click while emptying', async () => {
      const { store } = await mount([entry(new Date())]);
      let release;
      store.emptyBin.mockImplementationOnce(() => new Promise((resolve) => {
        release = resolve;
      }));
      empty().click();
      expect(document.getElementById(question().getAttribute('aria-describedby')).textContent).toContain('Permanently delete 1 task');
      const confirm = question().querySelector('[data-role="confirm-all"]');
      confirm.click();
      confirm.click();
      release([]);
      await vi.waitFor(() => expect(store.emptyBin).toHaveBeenCalledTimes(1));
    });

    it('keeps the screen and the question and shows a toast when emptying fails', async () => {
      const { store, toaster } = await mount([entry(new Date())]);
      store.emptyBin.mockRejectedValueOnce(new Error('disk full'));
      const error = vi.spyOn(console, 'error').mockImplementation(() => {});
      empty().click();
      [...question().querySelectorAll('button')].find((button) => button.textContent === 'Delete all').click();
      await vi.waitFor(() => expect(toaster.show).toHaveBeenCalledWith('The recycle bin could not be emptied.'));
      error.mockRestore();
      expect(document.querySelectorAll('.bin-row')).toHaveLength(1);
      expect(question()).not.toBeNull();
    });
  });

  describe('Restore all and Delete all for the matches (BIN-9)', () => {
    const empty = () => document.querySelector('.bin__toolbar [data-role="empty-bin"]');
    const restoreAll = () => document.querySelector('[data-role="restore-matches"]');
    const deleteAll = () => document.querySelector('[data-role="delete-matches"]');
    const question = () => document.querySelector('.bin__confirm');
    const field = () => document.querySelector('[data-role="find"]');
    const names = () => [...document.querySelectorAll('.bin-row__name')].map((node) => node.textContent);
    const radio = (label) => [...document.querySelectorAll('.bin__type input')].find((input) => input.parentElement.textContent === label);
    const press = (label) => [...question().querySelectorAll('button')].find((button) => button.textContent === label);
    const sample = () => [
      entry(new Date(), { id: 't1', description: 'Buy new curtains' }),
      entry(new Date(), { id: 't2', description: 'Café table' }),
      entry(new Date(), { type: 'list', id: 'l1', name: 'Garden', description: undefined }),
    ];

    /**
     * Mount on a bin with its own filter state.
     * @param {object[]} entries the bin entries
     * @returns {Promise<{store: object, toaster: {show: Function}, navigate: Function}>} the parts
     */
    async function mountFresh(entries) {
      document.body.innerHTML = '<div data-view="bin"></div>';
      const store = fakeStore(entries);
      const toaster = { show: vi.fn() };
      const navigate = vi.fn();
      screen = mountRecycleBin(document.querySelector('[data-view]'), {
        store, toaster, navigate, now: () => new Date(), filter: { text: '', type: 'all' },
      });
      await screen.idle();
      return { store, toaster, navigate };
    }

    it('shows no toolbar unfiltered, and the two actions with the match count while filtered', async () => {
      await mountFresh(sample());
      expect(document.querySelector('.bin__toolbar').hidden).toBe(true);
      expect(restoreAll()).toBeNull();
      radio('Tasks').click();
      expect(empty()).toBeNull();
      expect(restoreAll().textContent).toBe('Restore 2');
      expect(deleteAll().textContent).toBe('Delete 2 permanently');
      field().value = 'curtain';
      field().dispatchEvent(new Event('input', { bubbles: true }));
      await vi.waitFor(() => expect(restoreAll().textContent).toBe('Restore 1'));
      expect(deleteAll().textContent).toBe('Delete 1 permanently');
    });

    it('shows neither action when nothing matches', async () => {
      await mountFresh(sample());
      field().value = 'zebra';
      field().dispatchEvent(new Event('input', { bubbles: true }));
      await vi.waitFor(() => expect(document.querySelector('.bin__nomatch').hidden).toBe(false));
      expect(restoreAll()).toBeNull();
      expect(deleteAll()).toBeNull();
      expect(empty()).toBeNull();
    });

    it('restores every match at once, keeps the filter, toasts the counts, and focuses the find field', async () => {
      const { store, toaster } = await mountFresh([...sample(), entry(new Date(), { id: 't3', description: 'Buy milk' })]);
      radio('Tasks').click();
      field().value = 'buy';
      field().dispatchEvent(new Event('input', { bubbles: true }));
      await vi.waitFor(() => expect(names()).toEqual(['Buy new curtains', 'Buy milk']));
      restoreAll().click();
      await vi.waitFor(() => expect(store.restoreEntries).toHaveBeenCalledTimes(1));
      expect(store.restoreEntries).toHaveBeenCalledWith([{ type: 'task', id: 't1' }, { type: 'task', id: 't3' }]);
      await vi.waitFor(() => expect(names()).toEqual([]));
      expect(toaster.show).toHaveBeenCalledWith('Restored 2 tasks.');
      expect(field().value).toBe('buy');
      expect(document.querySelector('.bin__info-text').textContent).toBe('0 of 2 entries');
      expect(document.activeElement).toBe(field());
    });

    it('gives one restored entry the usual toast with a link to it', async () => {
      const { toaster, navigate } = await mountFresh(sample());
      radio('Lists').click();
      restoreAll().click();
      await vi.waitFor(() => expect(toaster.show).toHaveBeenCalledTimes(1));
      expect(toaster.show.mock.calls[0][0]).toBe('Restored "Garden".');
      toaster.show.mock.calls[0][1].onAction();
      expect(navigate).toHaveBeenCalledWith('#/lists/l1');
    });

    it('reports entries that could no longer be restored', async () => {
      const { store, toaster } = await mountFresh(sample());
      store.restoreEntries.mockResolvedValueOnce({ restored: [{ type: 'task', id: 't1' }, { type: 'list', id: 'l1' }], skipped: [{ type: 'task', id: 't2' }] });
      radio('Tasks').click();
      radio('All').click();
      field().value = 'a';
      field().dispatchEvent(new Event('input', { bubbles: true }));
      await vi.waitFor(() => expect(restoreAll()).not.toBeNull());
      restoreAll().click();
      await vi.waitFor(() => expect(toaster.show).toHaveBeenCalledWith('Restored 1 list and 1 task. 1 could no longer be restored.'));
    });

    it('shows a toast when restoring fails, and keeps the rows', async () => {
      const { store, toaster } = await mountFresh(sample());
      store.restoreEntries.mockRejectedValueOnce(new Error('disk full'));
      const error = vi.spyOn(console, 'error').mockImplementation(() => {});
      radio('Tasks').click();
      restoreAll().click();
      await vi.waitFor(() => expect(toaster.show).toHaveBeenCalledWith('The matching entries could not be restored.'));
      error.mockRestore();
      expect(names()).toHaveLength(2);
    });

    it('asks in place before deleting, and Keep, Escape, or a filter change close the question without deleting', async () => {
      const { store } = await mountFresh(sample());
      radio('Tasks').click();
      deleteAll().click();
      expect(question().textContent).toContain('Permanently delete 2 tasks that match? This cannot be undone.');
      expect(question().getAttribute('role')).toBe('group');
      expect(document.activeElement.textContent).toBe('Keep');
      document.activeElement.click();
      expect(question()).toBeNull();
      expect(document.activeElement).toBe(deleteAll());
      deleteAll().click();
      question().dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
      expect(question()).toBeNull();
      deleteAll().click();
      radio('Lists').click();
      expect(question()).toBeNull();
      expect(store.purgeEntries).not.toHaveBeenCalled();
    });

    it('words the question with lists and tasks', async () => {
      await mountFresh(sample());
      field().value = 'a';
      field().dispatchEvent(new Event('input', { bubbles: true }));
      await vi.waitFor(() => expect(deleteAll()).not.toBeNull());
      deleteAll().click();
      expect(question().textContent).toContain('Permanently delete 1 list and 2 tasks that match?');
    });

    it('deletes the matches after Delete all, keeps the filter, toasts, and focuses the find field', async () => {
      const { store, toaster } = await mountFresh(sample());
      radio('Tasks').click();
      deleteAll().click();
      press('Delete all').click();
      await vi.waitFor(() => expect(store.purgeEntries).toHaveBeenCalledWith([{ type: 'task', id: 't1' }, { type: 'task', id: 't2' }]));
      await vi.waitFor(() => expect(names()).toEqual([]));
      expect(toaster.show).toHaveBeenCalledWith('Deleted 2 tasks permanently.');
      expect(question()).toBeNull();
      expect(radio('Tasks').checked).toBe(true);
      expect(document.activeElement).toBe(field());
    });

    it('keeps the question open and toasts when deleting fails, and ignores a second click while deleting', async () => {
      const { store, toaster } = await mountFresh(sample());
      const error = vi.spyOn(console, 'error').mockImplementation(() => {});
      store.purgeEntries.mockRejectedValueOnce(new Error('disk full'));
      radio('Tasks').click();
      deleteAll().click();
      press('Delete all').click();
      await vi.waitFor(() => expect(toaster.show).toHaveBeenCalledWith('The matching entries could not be deleted.'));
      error.mockRestore();
      expect(question()).not.toBeNull();
      expect(names()).toHaveLength(2);
      let release;
      store.purgeEntries.mockImplementationOnce(() => new Promise((resolve) => {
        release = resolve;
      }));
      const confirm = press('Delete all');
      confirm.click();
      confirm.click();
      release([]);
      await vi.waitFor(() => expect(store.purgeEntries).toHaveBeenCalledTimes(2));
    });
  });
});

describe('selection and bulk actions (BIN-10)', () => {
  let screen;
  const time = () => new Date();
  const sample = () => [
    entry(time(), { id: 't1', description: 'Buy new curtains' }),
    entry(time(), { id: 't2', description: 'Café table' }),
    entry(time(), { id: 't3', description: 'Paint the fence' }),
    entry(time(), { type: 'list', id: 'l1', name: 'Garden', description: undefined }),
  ];
  const rows = () => [...document.querySelectorAll('.bin-row')];
  const box = (index) => rows()[index].querySelector('.selection__control');
  const names = () => rows().map((row) => row.querySelector('.bin-row__name').textContent);
  const allBox = () => document.querySelector('.bin__select-all .selection__control');
  const selected = () => document.querySelector('.bin__selected').textContent;
  const bulk = (role) => document.querySelector(`.bin__toolbar [data-role="${role}"]`);
  const tick = (index, init = {}) => box(index).dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, ...init }));

  /**
   * Mount on a bin with its own filter and selection state.
   * @param {object[]} entries the bin entries
   * @returns {Promise<{store: object, toaster: {show: Function}}>} the parts
   */
  async function mountFresh(entries) {
    document.body.innerHTML = '<div data-view="bin"></div>';
    const store = fakeStore(entries);
    const toaster = { show: vi.fn() };
    screen = mountRecycleBin(document.querySelector('[data-view]'), {
      store, toaster, navigate: vi.fn(), now: () => new Date(), filter: { text: '', type: 'all' }, selection: new Set(),
    });
    await screen.idle();
    return { store, toaster };
  }

  afterEach(() => {
    screen?.destroy();
  });

  it('gives every row a checkbox named after it, and shows no bulk bar without a selection', async () => {
    await mountFresh(sample());
    expect(rows()).toHaveLength(4);
    expect(rows()[0].querySelector('.bin-row__select .visually-hidden').textContent).toBe('Select Buy new curtains');
    expect(box(0).checked).toBe(false);
    expect(selected()).toBe('');
    expect(document.querySelector('.bin__toolbar').hidden).toBe(true);
    expect(bulk('restore-selected')).toBeNull();
  });

  it('fills the toolbar with the bulk bar and counts the selection politely', async () => {
    await mountFresh(sample());
    tick(0);
    tick(2);
    expect(selected()).toBe('2 selected');
    expect(document.querySelector('.bin__selected').getAttribute('aria-live')).toBe('polite');
    expect(document.querySelector('.bin__toolbar').hidden).toBe(false);
    expect(bulk('restore-selected').textContent).toBe('Restore 2');
    expect(bulk('delete-selected').textContent).toBe('Delete 2 permanently');
    expect(rows()[0].querySelector('[data-role="restore"]')).toBeNull();
    expect(rows()[1].querySelector('[data-role="restore"]')).not.toBeNull();
  });

  it('selects a range with shift-click from the last clicked row', async () => {
    await mountFresh(sample());
    tick(0);
    tick(2, { shiftKey: true });
    expect([0, 1, 2, 3].map((index) => box(index).checked)).toEqual([true, true, true, false]);
    expect(selected()).toBe('3 selected');
  });

  it('selects a range with shift-click on the whole target around the box, not only on the box', async () => {
    await mountFresh(sample());
    tick(0);
    rows()[2].querySelector('.bin-row__select').dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, shiftKey: true }));
    expect([0, 1, 2, 3].map((index) => box(index).checked)).toEqual([true, true, true, false]);
    expect(selected()).toBe('3 selected');
    rows()[3].querySelector('.bin-row__select').dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
    expect(selected()).toBe('4 selected');
  });

  it('keeps the browser from selecting page text on a shift-press on the target', async () => {
    await mountFresh(sample());
    const press = new MouseEvent('mousedown', { bubbles: true, cancelable: true, shiftKey: true });
    rows()[1].querySelector('.bin-row__select').dispatchEvent(press);
    expect(press.defaultPrevented).toBe(true);
  });

  it('selects all shown rows with a tri-state checkbox', async () => {
    await mountFresh(sample());
    tick(1);
    expect(allBox().indeterminate).toBe(true);
    allBox().click();
    expect(rows().every((row, index) => box(index).checked)).toBe(true);
    expect(allBox().checked).toBe(true);
    expect(allBox().indeterminate).toBe(false);
    allBox().click();
    expect(rows().some((row, index) => box(index).checked)).toBe(false);
    expect(selected()).toBe('');
  });

  it('limits the selection to the rows the filter shows', async () => {
    await mountFresh(sample());
    allBox().click();
    expect(selected()).toBe('4 selected');
    document.querySelectorAll('.bin__type input')[1].click();
    expect(names()).toEqual(['Garden']);
    expect(selected()).toBe('1 selected');
    expect(bulk('delete-selected').textContent).toBe('Delete 1 permanently');
    document.querySelectorAll('.bin__type input')[0].click();
    expect(names()).toHaveLength(4);
    expect(selected()).toBe('1 selected');
  });

  it('restores the selection with one store call, toasts the counts, and focuses the find field', async () => {
    const { store, toaster } = await mountFresh(sample());
    tick(0);
    tick(3);
    bulk('restore-selected').click();
    await vi.waitFor(() => expect(store.restoreEntries).toHaveBeenCalledWith([{ type: 'task', id: 't1' }, { type: 'list', id: 'l1' }]));
    await vi.waitFor(() => expect(names()).toEqual(['Café table', 'Paint the fence']));
    expect(toaster.show).toHaveBeenCalledWith('Restored 1 list and 1 task.');
    expect(selected()).toBe('');
    expect(document.querySelector('.bin__toolbar').hidden).toBe(true);
    expect(document.activeElement).toBe(document.querySelector('[data-role="find"]'));
  });

  it('reports a selected entry that could no longer be restored, and drops only the restored ones', async () => {
    const { store, toaster } = await mountFresh(sample());
    store.restoreEntries.mockResolvedValueOnce({ restored: [{ type: 'task', id: 't1' }], skipped: [{ type: 'task', id: 't2' }] });
    tick(0);
    tick(1);
    bulk('restore-selected').click();
    await vi.waitFor(() => expect(toaster.show).toHaveBeenCalledWith('Restored 1 task. 1 could no longer be restored.'));
    expect(selected()).toBe('');
  });

  it('asks before deleting the selection, and Keep or Escape closes the question with focus on the bulk bar', async () => {
    const { store } = await mountFresh(sample());
    tick(0);
    tick(1);
    tick(3);
    bulk('delete-selected').click();
    const question = document.querySelector('.bin__confirm');
    expect(question.textContent).toContain('Permanently delete 1 list and 2 tasks? This cannot be undone.');
    expect(store.purgeEntries).not.toHaveBeenCalled();
    question.querySelector('[data-role="keep-all"]').click();
    expect(document.querySelector('.bin__confirm')).toBeNull();
    expect(selected()).toBe('3 selected');
    expect(document.activeElement).toBe(bulk('delete-selected'));
    bulk('delete-selected').click();
    document.querySelector('.bin__confirm').dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(document.querySelector('.bin__confirm')).toBeNull();
  });

  it('deletes the selection permanently after the question, toasts the counts, and clears the selection', async () => {
    const { store, toaster } = await mountFresh(sample());
    tick(1);
    tick(3);
    bulk('delete-selected').click();
    document.querySelector('[data-role="confirm-all"]').click();
    await vi.waitFor(() => expect(store.purgeEntries).toHaveBeenCalledWith([{ type: 'task', id: 't2' }, { type: 'list', id: 'l1' }]));
    await vi.waitFor(() => expect(names()).toEqual(['Buy new curtains', 'Paint the fence']));
    expect(toaster.show).toHaveBeenCalledWith('Deleted 1 list and 1 task permanently.');
    expect(selected()).toBe('');
    expect(document.activeElement).toBe(document.querySelector('[data-role="find"]'));
  });

  it('drops selected entries that leave the bin', async () => {
    const { store } = await mountFresh(sample());
    tick(0);
    tick(1);
    await store.purgeForever('task', 't1');
    await vi.waitFor(() => expect(selected()).toBe('1 selected'));
    expect(bulk('restore-selected').textContent).toBe('Restore 1');
  });
});

describe('status and lists of deleted tasks (BIN-11)', () => {
  let screen;

  afterEach(() => {
    screen?.destroy();
  });

  const task = (id, description, status) => entry(new Date(), { id, description, status });
  const member = (taskId, listId) => ({ 'task-id': taskId, 'list-id': listId });
  const lists = ['Home', 'Errands', 'Work', 'Garden', 'A list name that is far too long to fit on one line of the narrow row'].map((name, index) => ({ id: `L${index}`, name }));

  /**
   * Mount on a bin and read the details line of every row.
   * @param {object[]} entries the bin entries
   * @param {object[]} memberships the memberships
   * @returns {Promise<string[]>} the details lines, empty for a row without one
   */
  async function details(entries, memberships) {
    document.body.innerHTML = '<div data-view="bin"></div>';
    screen = mountRecycleBin(document.querySelector('[data-view]'), {
      store: fakeStore(entries, { lists, memberships }), toaster: { show: vi.fn() }, navigate: vi.fn(), now: () => new Date(),
      filter: { text: '', type: 'all' }, selection: new Set(),
    });
    await screen.idle();
    return [...document.querySelectorAll('.bin-row')].map((row) => row.querySelector('.bin-row__details')?.textContent ?? '');
  }

  it('shows the status and the lists of a task', async () => {
    expect(await details([task('t1', 'A', 'in-progress')], [member('t1', 'L0'), member('t1', 'L1')])).toEqual(['In progress · In: Errands, Home']);
  });

  it('says "In no list" for a task without memberships', async () => {
    expect(await details([task('t1', 'A', 'completed')], [member('t2', 'L0')])).toEqual(['Completed · In no list']);
  });

  it('shows up to three lists, then how many more', async () => {
    const result = await details([task('t1', 'A', 'ready')], ['L0', 'L1', 'L2', 'L3'].map((id) => member('t1', id)));
    expect(result).toEqual(['To do · In: Errands, Garden, Home, +1 more']);
  });

  it('puts a bin icon with a tooltip on lists that are themselves in the recycle bin', async () => {
    const binned = entry(new Date(), { type: 'list', id: 'LB', name: 'Old plans', description: undefined });
    const result = await details([task('t1', 'A', 'failed'), binned], [member('t1', 'L0'), member('t1', 'LB')]);
    expect(result[0]).toBe('Failed · In: Home, Old plans');
    const mark = document.querySelector('.bin-row__binned');
    expect(mark.title).toBe('In the recycle bin');
    expect(mark.closest('.bin-row__list').textContent).toContain('Old plans');
    expect(result[1]).toBe('');
  });

  it('gives each list name its full text as the tooltip, for names the row truncates', async () => {
    await details([task('t1', 'A', 'ready')], [member('t1', 'L4')]);
    expect(document.querySelector('.bin-row__list').title).toBe(lists[4].name);
  });

  it('leaves list rows without a details line', async () => {
    expect(await details([entry(new Date(), { type: 'list', id: 'L0', name: 'Home', description: undefined })], [])).toEqual(['']);
  });
});
