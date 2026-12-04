// @vitest-environment happy-dom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { readListOrder } from '../../src/js/core/list-order.js';
import { announceSettings, writeEnterAdds } from '../../src/js/core/preferences.js';
import { createListMenu } from '../../src/js/views/list-actions.js';
import { mountLists } from '../../src/js/views/lists.js';
import { freshStore, setListFields } from './store-helpers.js';

describe('mountLists', () => {
  let store;
  let screen;
  let navigate;
  let toaster;

  afterEach(() => {
    screen?.destroy();
    store?.close();
    document.body.replaceChildren();
    localStorage.clear();
  });

  /**
   * Mount the Lists overview over a store with one list.
   * @returns {Promise<HTMLElement>} the view element
   */
  async function mount() {
    ({ store } = await freshStore());
    await store.createList({ name: 'Home' });
    const view = document.body.appendChild(document.createElement('div'));
    screen = mountLists(view, { store });
    await screen.idle();
    return view;
  }

  it('offers a Search or add a list bar with Add and Sort, and no floating button, even with an overlay layer (LST-10)', async () => {
    ({ store } = await freshStore());
    const view = document.body.appendChild(document.createElement('div'));
    const overlays = document.body.appendChild(document.createElement('div'));
    screen = mountLists(view, { store, overlays });
    await screen.idle();
    const form = view.querySelector('.add-block.lists-find > form.add-bar');
    const input = form.querySelector('.add-bar__field > input.field__control');
    expect(input.placeholder).toBe('Search or add a list');
    expect(form.querySelector(`label[for="${input.id}"]`).textContent).toBe('Search or add a list');
    expect(input.maxLength).toBe(100);
    expect(input.dataset.shortcut).toBe('add search');
    const add = form.querySelector('button[type="submit"]');
    expect(add.textContent).toBe('Add');
    expect(add.querySelector('svg.icon use').getAttribute('href')).toContain('#plus');
    expect([...form.children].map((child) => child.className)).toEqual(['field add-bar__field', 'button', 'button button--quiet lists-find__sort', 'menu']);
    expect(form.nextElementSibling.classList.contains('info-line')).toBe(true);
    expect(view.querySelector('.fab')).toBeNull();
    expect(overlays.children).toHaveLength(0);
    // The shell calls update on every route change of a screen.
    expect(() => screen.update({ name: 'list-new', view: 'lists', editor: 'list', params: {} })).not.toThrow();
    expect(view.querySelector('.empty-state__text').textContent)
      .toBe('No lists yet. A list groups tasks, such as Home or Work. Type a name below and press Add.');
  });

  it('has no New list button in the view header any more', async () => {
    const view = await mount();
    expect(view.querySelector('.lists-view__new')).toBeNull();
    expect(view.querySelector('.lists-view__header')).toBeNull();
  });

  it('still lists every list as a link to its screen', async () => {
    const view = await mount();
    const rows = [...view.querySelectorAll('.list-row')];
    expect(rows.map((row) => row.querySelector('.list-row__name').textContent)).toEqual(['Home']);
  });

  /**
   * Mount the Lists overview over a store with the lists Garden, Home, and Work, after a stored order.
   * @param {(ids: string[]) => string[]|null} [order] maps the list identifiers, in name order, to a stored order
   * @returns {Promise<HTMLElement>} the view element
   */
  async function mountThree(order = () => null) {
    ({ store } = await freshStore());
    for (const name of ['Garden', 'Home', 'Work']) {
      await store.createList({ name });
    }
    const stored = order((await store.listLists()).map((list) => list.id));
    if (stored) {
      localStorage.setItem('todos.lists.order', JSON.stringify(stored));
    }
    const view = document.body.appendChild(document.createElement('div'));
    navigate = vi.fn();
    toaster = { show: vi.fn() };
    screen = mountLists(view, { store, navigate, toaster });
    await screen.idle();
    return view;
  }

  const names = (view) => [...view.querySelectorAll('.list-row__name')].map((name) => name.textContent);
  const button = (view, label) => view.querySelector(`button[aria-label="${label}"]`);

  it('shows the stored device order, with unlisted lists at the end', async () => {
    const view = await mountThree(([garden, , work]) => ['unknown', work, garden]);
    expect(names(view)).toEqual(['Work', 'Garden', 'Home']);
  });

  it('applies a downloaded sort of the Lists screen at once (SYN-13)', async () => {
    const view = await mountThree(([garden, home, work]) => [work, home, garden]);
    localStorage.setItem('todos.view.lists', JSON.stringify({ sort: 'name' }));
    announceSettings(['todos.view.lists']);
    expect(names(view)).toEqual(['Garden', 'Home', 'Work']);
  });

  it('applies a downloaded list order that arrives during a drag after the drag ends (SYN-13)', async () => {
    let ids;
    const view = await mountThree((all) => {
      ids = all;
      return null;
    });
    const row = view.querySelector('.list-item');
    row.querySelector('.list-item__handle').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true, button: 0, pointerId: 1, clientY: 5 }));
    expect(row.dataset.dragging).toBe('true');
    localStorage.setItem('todos.lists.order', JSON.stringify([...ids].reverse()));
    announceSettings(['todos.lists.order']);
    expect(names(view)).toEqual(['Garden', 'Home', 'Work']);
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    await screen.idle();
    await vi.waitFor(() => expect(names(view)).toEqual(['Work', 'Home', 'Garden']));
  });

  it('gives each row a drag handle and a More button, and no Move up or Move down buttons', async () => {
    const view = await mountThree();
    expect(view.querySelectorAll('.list-item__handle')).toHaveLength(3);
    expect(view.querySelectorAll('.list-item__more')).toHaveLength(3);
    expect(button(view, 'List actions: Garden')).not.toBeNull();
    expect(view.querySelectorAll('.list-item__move')).toHaveLength(0);
    expect(view.querySelector('button[aria-label^="Move up"], button[aria-label^="Move down"]')).toBeNull();
  });

  it('holds Edit list, Edit view options, Share list, Move to top, Move to bottom, and Delete list in the More menu of a row (VO-4, LST-13)', async () => {
    const view = await mountThree();
    button(view, 'List actions: Home').click();
    const menu = button(view, 'List actions: Home').closest('.list-item').querySelector('.menu');
    expect([...menu.querySelectorAll('.menu__item')].map((item) => item.textContent))
      .toEqual(['Edit list', 'Edit view options', 'Share list', 'Move to top', 'Move to bottom', 'Delete list']);
    expect(menu.querySelector('[data-action="delete"]').classList.contains('menu__item--danger')).toBe(true);
  });

  /**
   * Open the More menu of a row and list its entries.
   * @param {HTMLElement} view the view element
   * @param {string} name the list name
   * @returns {string[]} the entry texts
   */
  const menuOf = (view, name) => {
    button(view, `List actions: ${name}`).click();
    return [...button(view, `List actions: ${name}`).closest('.list-item').querySelectorAll('.menu__item')].map((item) => item.textContent);
  };

  it('leaves Move to top out of the first row menu and Move to bottom out of the last (LST-13)', async () => {
    const view = await mountThree();
    expect(menuOf(view, 'Garden')).toEqual(['Edit list', 'Edit view options', 'Share list', 'Move to bottom', 'Delete list']);
    expect(menuOf(view, 'Work')).toEqual(['Edit list', 'Edit view options', 'Share list', 'Move to top', 'Delete list']);
  });

  it('moves a list to the bottom and the top from its menu, announces it, and keeps focus on its row (LST-13)', async () => {
    const view = await mountThree();
    const live = () => document.body.querySelector('[aria-live="polite"]').textContent;
    button(view, 'List actions: Garden').focus();
    button(view, 'List actions: Garden').click();
    button(view, 'List actions: Garden').closest('.list-item').querySelector('[data-action="move-bottom"]').click();
    await vi.waitFor(() => expect(names(view)).toEqual(['Home', 'Work', 'Garden']));
    await vi.waitFor(() => expect(live()).toBe('Garden moved to position 3 of 3.'));
    expect(document.activeElement).toBe(button(view, 'List actions: Garden'));
    expect(readListOrder()).toHaveLength(3);
    button(view, 'List actions: Work').click();
    button(view, 'List actions: Work').closest('.list-item').querySelector('[data-action="move-top"]').click();
    await vi.waitFor(() => expect(names(view)).toEqual(['Work', 'Home', 'Garden']));
    await vi.waitFor(() => expect(live()).toBe('Work moved to position 1 of 3.'));
    expect(navigate).not.toHaveBeenCalled();
  });

  it('moves the focused row to the bottom with Alt+End and to the top with Alt+Home, without a menu (LST-13)', async () => {
    const view = await mountThree();
    const garden = view.querySelectorAll('.list-row')[0];
    garden.focus();
    const end = new KeyboardEvent('keydown', { key: 'End', altKey: true, bubbles: true, cancelable: true });
    garden.dispatchEvent(end);
    expect(end.defaultPrevented).toBe(true);
    await vi.waitFor(() => expect(names(view)).toEqual(['Home', 'Work', 'Garden']));
    await vi.waitFor(() => expect(document.body.textContent).toContain('Garden moved to position 3 of 3.'));
    expect(document.activeElement).toBe(view.querySelector('.list-item:last-child .list-row'));
    expect(view.querySelector('[aria-expanded="true"]')).toBeNull();
    expect(view.querySelectorAll('.list-item .menu')).toHaveLength(0);
    document.activeElement.dispatchEvent(new KeyboardEvent('keydown', { key: 'Home', altKey: true, bubbles: true, cancelable: true }));
    await vi.waitFor(() => expect(names(view)).toEqual(['Garden', 'Home', 'Work']));
    await vi.waitFor(() => expect(document.body.textContent).toContain('Garden moved to position 1 of 3.'));
  });

  it('keeps the move entries out of the List screen menu, which has no row to move (LST-13)', () => {
    const { menu } = createListMenu({ document, id: 'list-actions' });
    expect([...menu.querySelectorAll('.menu__item')].map((item) => item.textContent))
      .toEqual(['Edit list', 'Edit view options', 'Share list', 'Delete list']);
  });

  it('opens the list editor, the view options, and the sharing section of the row list from its More menu', async () => {
    const view = await mountThree();
    const home = (await store.listLists()).find((list) => list.name === 'Home');
    for (const [action, route] of [['edit', 'edit'], ['view-options', 'view-options'], ['share', 'share']]) {
      button(view, 'List actions: Home').click();
      button(view, 'List actions: Home').closest('.list-item').querySelector(`[data-action="${action}"]`).click();
      expect(navigate).toHaveBeenLastCalledWith(`#/lists/${home.id}/${route}`);
    }
  });

  it('asks before Delete list, and moves the list to the recycle bin once confirmed', async () => {
    const view = await mountThree();
    button(view, 'List actions: Home').click();
    button(view, 'List actions: Home').closest('.list-item').querySelector('[data-action="delete"]').click();
    const dialog = await vi.waitFor(() => {
      const found = view.querySelector('dialog');
      expect(found).not.toBeNull();
      return found;
    });
    expect(dialog.textContent).toContain('Its tasks stay in your other lists.');
    dialog.querySelector('[data-dialog-close="delete"]').click();
    await vi.waitFor(() => expect(names(view)).toEqual(['Garden', 'Work']));
    expect(navigate).toHaveBeenLastCalledWith('#/tasks');
  });

  it('does not open the list when the More button is used', async () => {
    const view = await mountThree();
    button(view, 'List actions: Home').click();
    expect(navigate).not.toHaveBeenCalled();
  });

  it('moves the focused row with Alt+ArrowUp', async () => {
    const view = await mountThree();
    view.querySelectorAll('.list-row')[1].dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowUp', altKey: true, bubbles: true }));
    await vi.waitFor(() => expect(names(view)).toEqual(['Home', 'Garden', 'Work']));
    expect(readListOrder()).toHaveLength(3);
    await vi.waitFor(() => expect(document.body.textContent).toContain('Home moved to position 1 of 3.'));
  });

  it('adds a new list at the end of the stored order', async () => {
    const view = await mountThree();
    view.querySelectorAll('.list-row')[0].dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', altKey: true, bubbles: true }));
    await vi.waitFor(() => expect(names(view)).toEqual(['Home', 'Garden', 'Work']));
    await store.createList({ name: 'Archive' });
    await vi.waitFor(() => expect(names(view)).toEqual(['Home', 'Garden', 'Work', 'Archive']));
  });

  it('offers each role only the list actions it may use, and shows the owner of lists shared with the user (SHR-3, SHR-4)', async () => {
    const view = await mount();
    const sam = { id: 9, email: 'sam@example.com', name: 'Sam Roe' };
    const ids = {};
    for (const [name, fields] of [
      ['Editing', { role: 'editor', owner: sam, sharing: [] }],
      ['Reading', { role: 'viewer', owner: sam, sharing: [] }],
      ['Mine', { role: 'owner', owner: { id: 3, name: 'Jane Doe' }, sharing: [{ id: 1 }, { id: 2 }] }],
    ]) {
      ids[name] = (await store.createList({ name })).id;
      await setListFields(store, ids[name], fields);
    }
    await vi.waitFor(() => expect(view.querySelector(`[data-list-id="${ids.Mine}"] .list-row__sharing`)).not.toBeNull());
    const actions = (name) => {
      view.querySelector(`[data-list-id="${ids[name]}"] .list-item__more`).click();
      return [...view.querySelector(`[data-list-id="${ids[name]}"]`).querySelectorAll('.menu__item')].map((item) => item.textContent);
    };
    // The order is Editing, Home, Mine, Reading; the move entries follow it, since the order is the device's own.
    expect(actions('Mine')).toEqual(['Edit list', 'Edit view options', 'Share list', 'Move to top', 'Move to bottom', 'Delete list']);
    expect(actions('Editing')).toEqual(['Edit list', 'Edit view options', 'Move to bottom']);
    expect(actions('Reading')).toEqual(['List details', 'Edit view options', 'Move to top']);
    const sharing = (name) => view.querySelector(`[data-list-id="${ids[name]}"] .list-row__sharing`)?.textContent ?? null;
    expect(sharing('Reading')).toBe('Shared by Sam Roe');
    expect(sharing('Mine')).toBe('Shared with 2 people');
    expect([...view.querySelectorAll('.list-item')].filter((item) => !item.querySelector('.list-row__sharing'))).toHaveLength(1);
  });
});

describe('mountLists find, sort, and the reorder lock (LST-10, LST-11, LST-12)', () => {
  let store;
  let screen;
  let navigate;

  afterEach(() => {
    screen?.destroy();
    store?.close();
    document.body.replaceChildren();
    localStorage.clear();
  });

  /**
   * Mount the screen over lists named "List 1" to "List n", with an action bar and the router memory.
   * @param {number} total how many lists
   * @param {object} [extra] more mount options
   * @returns {Promise<{view: HTMLElement, bar: HTMLElement, memory: object}>} the parts
   */
  async function mountMany(total, extra = {}) {
    ({ store } = await freshStore());
    for (let index = 1; index <= total; index += 1) {
      await store.createList({ name: `List ${index}`, description: index === 3 ? 'Ürgent garden work' : '' });
    }
    const view = document.body.appendChild(document.createElement('div'));
    const bar = document.body.appendChild(document.createElement('div'));
    const memory = {};
    navigate = vi.fn();
    screen = mountLists(view, { store, navigate, actionBar: bar, memory, ...extra });
    await screen.idle();
    return { view, bar, memory };
  }

  const field = (bar) => bar.querySelector('.lists-find .add-bar__field input');
  const addButton = (bar) => bar.querySelector('.lists-find .add-bar button[type="submit"]');
  const rowNames = (view) => [...view.querySelectorAll('.list-row__name')].map((name) => name.textContent);
  const infoText = (bar) => bar.querySelector('.info-line__text').textContent;
  const live = () => document.body.querySelector('[aria-live="polite"]').textContent;
  const type = async (input, text) => {
    input.value = text;
    input.dispatchEvent(new Event('input', { bubbles: true }));
  };
  const press = (input, key, init = {}) => input.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true, ...init }));

  it('shows the bar in the action bar at every list count, also with no lists (LST-10)', async () => {
    for (const [total, info] of [[0, '0 lists'], [1, '1 list'], [12, '12 lists']]) {
      const { bar } = await mountMany(total);
      expect(bar.querySelector('.lists-find').hidden).toBe(false);
      expect(field(bar).placeholder).toBe('Search or add a list');
      expect(infoText(bar)).toBe(info);
      expect(bar.querySelector('.info-line__reset').hidden).toBe(true);
      expect(addButton(bar).disabled).toBe(true);
      screen.destroy();
      store.close();
      document.body.replaceChildren();
    }
    screen = null;
    store = null;
  });

  it('filters names and descriptions after a 150 ms pause and shows the count', async () => {
    const { view, bar, memory } = await mountMany(13);
    await type(field(bar), 'st 1');
    expect(rowNames(view)).toHaveLength(13);
    await vi.waitFor(() => expect(rowNames(view)).toEqual(['List 1', 'List 10', 'List 11', 'List 12', 'List 13']));
    expect(infoText(bar)).toBe('5 of 13 lists');
    expect(memory.text).toBe('st 1');
    await type(field(bar), 'urgent');
    await vi.waitFor(() => expect(rowNames(view)).toEqual(['List 3']));
  });

  it('announces the matches politely', async () => {
    const { bar } = await mountMany(13);
    await type(field(bar), 'list 1');
    await vi.waitFor(() => expect(document.body.querySelector('[aria-live="polite"]').textContent).toBe('5 of 13 lists'));
  });

  it('applies the search at once on Enter while Make Enter add is off, clears on Escape, and enters the rows on Down', async () => {
    writeEnterAdds(false);
    const { view, bar } = await mountMany(13);
    await type(field(bar), 'list 1');
    const enter = press(field(bar), 'Enter');
    expect(enter).toBe(false);
    expect(rowNames(view)).toEqual(['List 1', 'List 10', 'List 11', 'List 12', 'List 13']);
    await new Promise((resolve) => setTimeout(resolve, 50));
    expect(await store.listLists()).toHaveLength(13);
    expect(navigate).not.toHaveBeenCalled();
    press(field(bar), 'ArrowDown');
    expect(document.activeElement).toBe(view.querySelector('.list-row'));
    press(field(bar), 'Escape');
    expect(field(bar).value).toBe('');
    await vi.waitFor(() => expect(rowNames(view)).toHaveLength(13));
  });

  it('adds the typed list on Enter while Make Enter add is on, its default, and opens its editor with the field and filter cleared (LST-11)', async () => {
    const { view, bar, memory } = await mountMany(13);
    await type(field(bar), '  Orchard ');
    press(field(bar), 'Enter');
    await vi.waitFor(() => expect(navigate).toHaveBeenCalled());
    const made = (await store.listLists()).find((list) => list.name === 'Orchard');
    expect(made).toBeDefined();
    expect(navigate).toHaveBeenCalledWith(`#/lists/${made.id}/edit`);
    expect(field(bar).value).toBe('');
    expect(memory.text).toBe('');
    await vi.waitFor(() => expect(rowNames(view)).toHaveLength(14));
    expect(infoText(bar)).toBe('14 lists');
  });

  it('adds on the Add button, Shift+Enter, and Alt+Enter while Make Enter add is off (LST-11)', async () => {
    writeEnterAdds(false);
    const { bar } = await mountMany(2);
    const ways = [
      ['Orchard', () => press(field(bar), 'Enter', { shiftKey: true })],
      ['Pond', () => press(field(bar), 'Enter', { altKey: true })],
      ['Quarry', async () => {
        await vi.waitFor(() => expect(addButton(bar).disabled).toBe(false));
        addButton(bar).click();
      }],
    ];
    for (const [name, add] of ways) {
      navigate.mockClear();
      await type(field(bar), name);
      await add();
      await vi.waitFor(() => expect(navigate).toHaveBeenCalled());
      const made = (await store.listLists()).find((list) => list.name === name);
      expect(navigate).toHaveBeenCalledWith(`#/lists/${made.id}/edit`);
      expect(field(bar).value).toBe('');
    }
    expect((await store.listLists()).map((list) => list.name).sort()).toEqual(['List 1', 'List 2', 'Orchard', 'Pond', 'Quarry']);
  });

  it('disables Add for a blank or taken name, ignoring case, accents, and repeated spaces, and says why (LST-11)', async () => {
    const { view, bar } = await mountMany(13);
    expect(addButton(bar).disabled).toBe(true);
    await type(field(bar), 'Orchard');
    await vi.waitFor(() => expect(addButton(bar).disabled).toBe(false));
    expect(infoText(bar)).toBe('0 of 13 lists');
    expect(view.querySelector('.empty-state__text').textContent).toBe('No list matches. Add creates it.');
    for (const text of ['list 2', ' LÏST   2 ']) {
      await type(field(bar), text);
      await vi.waitFor(() => expect(infoText(bar)).toBe('A list named "List 2" exists.'));
      expect(addButton(bar).disabled).toBe(true);
      expect(bar.querySelector('.info-line__reset').hidden).toBe(false);
    }
    await type(field(bar), '   ');
    await vi.waitFor(() => expect(infoText(bar)).toBe('13 lists'));
    expect(addButton(bar).disabled).toBe(true);
  });

  it('enables Add and restores the count on the info line once a taken name is freed, such as by a rename (LST-11)', async () => {
    const { view, bar } = await mountMany(13);
    await type(field(bar), 'list 2');
    await vi.waitFor(() => expect(infoText(bar)).toBe('A list named "List 2" exists.'));
    const taken = (await store.listLists()).find((list) => list.name === 'List 2');
    await store.updateList(taken.id, { name: 'Second' });
    await vi.waitFor(() => expect(addButton(bar).disabled).toBe(false));
    expect(infoText(bar)).toBe('0 of 13 lists');
    expect(view.querySelector('.empty-state__text').textContent).toBe('No list matches. Add creates it.');
  });

  it('disables Add for the name of a list in the recycle bin, with the store reason (LST-11)', async () => {
    const { view, bar } = await mountMany(13);
    const banked = await store.createList({ name: 'Banked', description: '' });
    await vi.waitFor(() => expect(rowNames(view)).toHaveLength(14));
    await store.deleteList(banked.id);
    await vi.waitFor(() => expect(rowNames(view)).toHaveLength(13));
    await type(field(bar), 'banked');
    await vi.waitFor(() => expect(rowNames(view)).toHaveLength(0));
    await vi.waitFor(() => expect(infoText(bar)).toBe('A list named "Banked" already exists in the recycle bin.'));
    expect(addButton(bar).disabled).toBe(true);
    expect(view.querySelector('.empty-state__text').textContent).toBe('No list matches.');
  });

  it('keeps the text and announces the reason when an add is refused', async () => {
    writeEnterAdds(false);
    const { bar } = await mountMany(3);
    await type(field(bar), 'list 2');
    press(field(bar), 'Enter', { shiftKey: true });
    await vi.waitFor(() => expect(live()).toBe('A list named "List 2" exists.'));
    expect(field(bar).value).toBe('list 2');
    vi.spyOn(store, 'createList').mockRejectedValueOnce(new Error('The disk is full.'));
    await type(field(bar), 'Orchard');
    press(field(bar), 'Enter', { shiftKey: true });
    await vi.waitFor(() => expect(live()).toBe('The disk is full.'));
    expect(field(bar).value).toBe('Orchard');
    expect(navigate).not.toHaveBeenCalled();
    expect(await store.listLists()).toHaveLength(3);
  });

  it('restores the text of the session memory', async () => {
    const { view, bar } = await mountMany(3, { memory: { text: 'list 2' } });
    expect(field(bar).value).toBe('list 2');
    expect(rowNames(view)).toEqual(['List 2']);
  });

  it('sorts from the menu, names the sort on the button and info line, and persists it', async () => {
    const { view, bar } = await mountMany(13);
    const sort = bar.querySelector('.lists-find__sort');
    expect(sort.textContent).toContain('Sort: Manual order');
    sort.click();
    const items = [...bar.querySelectorAll('.menu [role="menuitemradio"]')];
    expect(items.map((item) => item.textContent)).toEqual(['Manual order', 'Name (A to Z)', 'Open tasks (most first)', 'Last update (newest first)']);
    items[1].click();
    await vi.waitFor(() => expect(rowNames(view)[1]).toBe('List 10'));
    expect(JSON.parse(localStorage.getItem('todos.view.lists'))).toEqual({ sort: 'name' });
    expect(sort.textContent).toContain('Sort: Name');
    expect(infoText(bar)).toBe('13 lists · Sorted by Name');
    await vi.waitFor(() => expect(document.body.querySelector('[aria-live="polite"]').textContent).toBe('Sorted by Name'));
    expect(await store.listLists()).toHaveLength(13);
    expect(localStorage.getItem('todos.lists.order')).toBeNull();
  });

  it('starts with the stored sort, and Reset clears the sort and the text', async () => {
    localStorage.setItem('todos.view.lists', JSON.stringify({ sort: 'name' }));
    const { view, bar } = await mountMany(13);
    await type(field(bar), 'st 1');
    await vi.waitFor(() => expect(infoText(bar)).toBe('5 of 13 lists · Sorted by Name'));
    bar.querySelector('.info-line__reset').click();
    expect(field(bar).value).toBe('');
    await vi.waitFor(() => expect(rowNames(view)).toHaveLength(13));
    expect(bar.querySelector('.lists-find__sort').textContent).toContain('Sort: Manual order');
    expect(localStorage.getItem('todos.view.lists')).toBeNull();
    expect(infoText(bar)).toBe('13 lists');
    expect(bar.querySelector('.info-line__reset').hidden).toBe(true);
  });

  it('hides reordering while sorted or searching, and announces why on Alt+Up', async () => {
    const { view, bar } = await mountMany(13);
    expect(view.querySelector('.list-item__handle').hidden).toBe(false);
    await type(field(bar), 'list 1');
    await vi.waitFor(() => expect(rowNames(view)).toHaveLength(5));
    expect(view.querySelector('.list-item__handle').hidden).toBe(true);
    view.querySelectorAll('.list-row')[1].dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowUp', altKey: true, bubbles: true }));
    await vi.waitFor(() => expect(document.body.querySelector('[aria-live="polite"]').textContent).toBe('Reordering needs Manual order and no search.'));
    expect(localStorage.getItem('todos.lists.order')).toBeNull();
    expect(rowNames(view)[1]).toBe('List 10');
    field(bar).value = '';
    field(bar).dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    await vi.waitFor(() => expect(view.querySelector('.list-item__handle').hidden).toBe(false));
  });

  it('drops Move to top and Move to bottom while searching or sorted, and announces why on Alt+Home and Alt+End (LST-13)', async () => {
    const { view, bar } = await mountMany(13);
    const live = () => document.body.querySelector('[aria-live="polite"]').textContent;
    const entries = (index) => {
      const more = view.querySelectorAll('.list-item__more')[index];
      more.click();
      return [...more.closest('.list-item').querySelectorAll('.menu__item')].map((item) => item.dataset.action);
    };
    expect(entries(1)).toEqual(expect.arrayContaining(['move-top', 'move-bottom']));
    await type(field(bar), 'list 1');
    await vi.waitFor(() => expect(rowNames(view)).toHaveLength(5));
    expect(entries(1)).not.toEqual(expect.arrayContaining(['move-top']));
    expect(entries(1)).not.toEqual(expect.arrayContaining(['move-bottom']));
    for (const key of ['Home', 'End']) {
      const event = new KeyboardEvent('keydown', { key, altKey: true, bubbles: true, cancelable: true });
      view.querySelectorAll('.list-row')[1].dispatchEvent(event);
      expect(event.defaultPrevented).toBe(true);
      // The announcement clears the region at once and sets the message a moment later.
      expect(live()).toBe('');
      await vi.waitFor(() => expect(live()).toBe('Reordering needs Manual order and no search.'));
    }
    expect(localStorage.getItem('todos.lists.order')).toBeNull();
    expect(rowNames(view)[1]).toBe('List 10');
    bar.querySelector('.info-line__reset').click();
    bar.querySelector('.lists-find__sort').click();
    bar.querySelector('.menu [data-sort="name"]').click();
    await vi.waitFor(() => expect(view.querySelector('.list-item__handle').hidden).toBe(true));
    expect(entries(1)).not.toEqual(expect.arrayContaining(['move-top']));
  });

  it('keeps the handles hidden under another sort', async () => {
    localStorage.setItem('todos.view.lists', JSON.stringify({ sort: 'open' }));
    const { view } = await mountMany(13);
    expect(view.querySelector('.list-item__handle').hidden).toBe(true);
  });

  describe('the Shared only filter (LST-16)', () => {
    const SAM = { id: 9, email: 'sam@example.com', name: 'Sam Roe' };
    const checkbox = (bar) => bar.querySelector('.menu [role="menuitemcheckbox"]');

    /**
     * Mount over `total` lists, the first `shared` of them shared.
     * @param {number} total how many lists
     * @param {number} shared how many of them are shared
     * @param {object} [extra] more mount options
     * @returns {Promise<{view: HTMLElement, bar: HTMLElement}>} the parts
     */
    async function mountShared(total, shared, extra = {}) {
      ({ store } = await freshStore());
      for (let index = 1; index <= total; index += 1) {
        const list = await store.createList({ name: `List ${index}` });
        if (index <= shared) {
          await setListFields(store, list.id, { role: 'editor', owner: SAM, sharing: [] });
        }
      }
      const view = document.body.appendChild(document.createElement('div'));
      const bar = document.body.appendChild(document.createElement('div'));
      navigate = vi.fn();
      screen = mountLists(view, { store, navigate, actionBar: bar, memory: {}, ...extra });
      await screen.idle();
      return { view, bar };
    }

    const connected = { state: () => 'connected' };

    it('has no checkbox in local mode or with no shared list, and one when connected with a shared list', async () => {
      const local = await mountShared(13, 2, { session: { state: () => 'local' } });
      expect(checkbox(local.bar)).toBeNull();
      screen.destroy();
      store.close();
      document.body.replaceChildren();
      const none = await mountShared(13, 0, { session: connected });
      expect(checkbox(none.bar)).toBeNull();
      screen.destroy();
      store.close();
      document.body.replaceChildren();
      const some = await mountShared(13, 1, { session: connected });
      expect(checkbox(some.bar).textContent).toBe('Shared only');
      expect(checkbox(some.bar).getAttribute('aria-checked')).toBe('false');
      expect(some.bar.querySelector('.menu').lastElementChild).toBe(checkbox(some.bar));
    });

    it('keeps only shared lists, names the filter on the info line, persists it, and Reset clears it', async () => {
      const { view, bar } = await mountShared(13, 2, { session: connected });
      checkbox(bar).click();
      await vi.waitFor(() => expect(rowNames(view)).toEqual(['List 1', 'List 2']));
      expect(infoText(bar)).toBe('2 of 13 lists · Shared only');
      expect(checkbox(bar).getAttribute('aria-checked')).toBe('true');
      expect(JSON.parse(localStorage.getItem('todos.view.lists'))).toEqual({ shared: true });
      await vi.waitFor(() => expect(document.body.querySelector('[aria-live="polite"]').textContent).toBe('Shared only'));
      bar.querySelector('.info-line__reset').click();
      await vi.waitFor(() => expect(rowNames(view)).toHaveLength(13));
      expect(localStorage.getItem('todos.view.lists')).toBeNull();
      expect(infoText(bar)).toBe('13 lists');
    });

    it('keeps the sort next to the filter in the stored choice', async () => {
      const { bar } = await mountShared(13, 2, { session: connected });
      checkbox(bar).click();
      bar.querySelector('.lists-find__sort').click();
      bar.querySelector('[data-sort="name"]').click();
      expect(JSON.parse(localStorage.getItem('todos.view.lists'))).toEqual({ sort: 'name', shared: true });
      expect(infoText(bar)).toBe('2 of 13 lists · Sorted by Name · Shared only');
    });

    it('locks reordering while the filter is on', async () => {
      localStorage.setItem('todos.view.lists', JSON.stringify({ shared: true }));
      const { view } = await mountShared(13, 2, { session: connected });
      expect(view.querySelectorAll('.list-item')).toHaveLength(2);
      expect(view.querySelector('.list-item__handle').hidden).toBe(true);
      view.querySelectorAll('.list-row')[1].dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowUp', altKey: true, bubbles: true }));
      await vi.waitFor(() => expect(document.body.querySelector('[aria-live="polite"]').textContent).toBe('Reordering needs Manual order and no search.'));
      expect(localStorage.getItem('todos.lists.order')).toBeNull();
    });

    it('ignores a stored filter while local, and keeps the entry', async () => {
      localStorage.setItem('todos.view.lists', JSON.stringify({ shared: true }));
      const { view, bar } = await mountShared(13, 2, { session: { state: () => 'local' } });
      expect(view.querySelectorAll('.list-item')).toHaveLength(13);
      expect(infoText(bar)).toBe('13 lists');
      expect(JSON.parse(localStorage.getItem('todos.view.lists'))).toEqual({ shared: true });
    });
  });
});
