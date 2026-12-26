// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createInbox } from '../../src/js/sync/inbox.js';
import { createSession } from '../../src/js/sync/session.js';
import { attachInbox, INBOX_HASH, INBOX_STRINGS, mountInbox } from '../../src/js/ui/inbox.js';

const SERVER = 'https://todos.example.com';
const NOW = Date.UTC(2026, 10, 7, 9, 0, 0);
const ACCOUNT = { token: 'session-1', expiry: '2099-01-01T00:00:00Z', name: 'Ada Lovelace', email: 'ada@example.com', server: SERVER };

/**
 * Create a server notification.
 * @param {number} id the identifier
 * @param {object} [overrides] fields to override
 * @returns {object} the raw notification
 */
function raw(id, overrides = {}) {
  return {
    id, title: `Title ${id}`, message: `Message ${id}`, type: 'info', source: 'admin-broadcast', banner: false,
    'action-url': null, 'creation-time': '2026-11-07T08:00:00Z', 'read-time': null, read: false, ...overrides,
  };
}

/**
 * Create an in-memory storage stand-in.
 * @returns {Storage} the storage
 */
function memoryStorage() {
  const data = new Map();
  return {
    getItem: (key) => (data.has(key) ? data.get(key) : null),
    setItem: (key, value) => data.set(key, String(value)),
    removeItem: (key) => data.delete(key),
  };
}

/**
 * Create a fake service over a notification list.
 * @param {object[]} initial the raw notifications
 * @returns {Function & {down: boolean, calls: string[]}} the fetch
 */
function fakeService(initial) {
  let items = initial;
  const fetch = async (url, init = {}) => {
    const method = init.method ?? 'GET';
    const answer = (status, body = {}) => ({ ok: status < 300, status, json: async () => body });
    if (fetch.down) {
      throw new TypeError('Failed to fetch');
    }
    const { pathname } = new URL(url);
    fetch.calls.push(`${method} ${pathname}`);
    if (pathname === '/api/notifications' && method === 'GET') {
      return answer(200, items);
    }
    if (pathname.endsWith('/clear-all')) {
      items = [];
      return answer(200);
    }
    const id = Number(pathname.split('/')[3]);
    if (pathname.endsWith('/read')) {
      items = items.map((item) => (item.id === id ? { ...item, read: true, 'read-time': '2026-11-07T09:00:00Z' } : item));
      return answer(200, items.find((item) => item.id === id));
    }
    items = items.filter((item) => item.id !== id);
    return answer(200);
  };
  fetch.down = false;
  fetch.calls = [];
  return fetch;
}

/**
 * Mount the bell, the banners, and the inbox view over a fake service.
 * @param {object} [options] the stored session record and the notifications
 * @param {object|null} [options.record] the session record, null for local mode
 * @param {object[]} [options.notifications] the raw notifications
 * @returns {Promise<object>} the parts
 */
async function mount({ record = ACCOUNT, notifications = [raw(2), raw(1)] } = {}) {
  const storage = memoryStorage();
  if (record) {
    storage.setItem('todos.session', JSON.stringify(record));
  }
  const service = fakeService(notifications);
  const session = createSession({ getStorage: () => storage, now: () => NOW, fetch: service });
  const inbox = createInbox({ session, fetch: service });
  const slot = document.body.appendChild(document.createElement('div'));
  const banners = document.body.appendChild(document.createElement('div'));
  const toaster = { show: vi.fn() };
  const announce = vi.fn();
  const navigate = vi.fn();
  const view = attachInbox(slot, { inbox, session, banners, toaster, announce, navigate });
  const screen = document.body.appendChild(document.createElement('div'));
  const page = mountInbox(screen, { inbox, toaster, session });
  await inbox.refresh();
  return { slot, banners, screen, page, inbox, session, service, toaster, announce, navigate, view };
}

/**
 * Click an element and let the pending promises settle.
 * @param {Element} target the element
 */
async function click(target) {
  target.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
  await vi.advanceTimersByTimeAsync(0);
}

/**
 * Tick the selection checkbox of a row.
 * @param {HTMLElement} slot the inbox view
 * @param {number} id the notification identifier
 */
function select(slot, id) {
  const box = slot.querySelector(`[data-inbox-item="${id}"] [data-selection-item]`);
  box.checked = true;
  box.dispatchEvent(new Event('change', { bubbles: true }));
}

/**
 * Tick Select all.
 * @param {HTMLElement} slot the inbox view
 */
function selectAll(slot) {
  slot.querySelector('[data-selection-all]').click();
}

/**
 * Find the bell.
 * @param {HTMLElement} slot the inbox slot
 * @returns {HTMLElement} the bell button
 */
const bell = (slot) => slot.querySelector('.app__notifications-button');

/**
 * List the rendered row identifiers.
 * @param {HTMLElement} screen the inbox view
 * @returns {string[]} the identifiers, in order
 */
const rowIds = (screen) => [...screen.querySelectorAll('[data-inbox-item]')].map((row) => row.dataset.inboxItem);

beforeEach(() => {
  vi.useFakeTimers({ now: NOW });
  document.body.replaceChildren();
});

afterEach(() => {
  vi.useRealTimers();
});

describe('inbox button', () => {
  it('shows the package bell named Inbox with the unread count while connected', async () => {
    const { slot } = await mount();
    expect(bell(slot).hidden).toBe(false);
    expect(bell(slot).getAttribute('aria-label')).toBe(INBOX_STRINGS.buttonUnread(2));
    expect(bell(slot).querySelector('[data-inbox-count]').textContent).toBe('2');
    expect(bell(slot).querySelector('[data-inbox-count]').hidden).toBe(false);
  });

  it('shows no badge once everything is read', async () => {
    const { slot } = await mount({ notifications: [raw(1, { read: true, 'read-time': '2026-11-07T08:30:00Z' })] });
    expect(bell(slot).getAttribute('aria-label')).toBe(INBOX_STRINGS.button);
    expect(bell(slot).querySelector('[data-inbox-count]').hidden).toBe(true);
  });

  it('keeps no native title on the bell, whose name the shell label tooltip shows', async () => {
    const { slot } = await mount();
    expect(bell(slot).hasAttribute('title')).toBe(false);
  });

  it('caps the badge at 99+ and keeps the full count in the name', async () => {
    const many = Array.from({ length: 120 }, (_, index) => raw(index + 1));
    const { slot } = await mount({ notifications: many });
    expect(bell(slot).querySelector('[data-inbox-count]').textContent).toBe('99+');
    expect(bell(slot).getAttribute('aria-label')).toBe('Inbox, 120 unread');
  });

  it('is hidden in local mode', async () => {
    const { slot } = await mount({ record: null });
    expect(bell(slot).hidden).toBe(true);
  });

  it('hides when the session expires', async () => {
    const { slot, session } = await mount();
    session.expire();
    expect(bell(slot).hidden).toBe(true);
  });

  it('links to the inbox view, and is current only while the view shows', async () => {
    const { slot, view } = await mount();
    expect(bell(slot).tagName).toBe('A');
    expect(bell(slot).getAttribute('href')).toBe(`${location.pathname}${INBOX_HASH}`);
    expect(bell(slot).hasAttribute('aria-current')).toBe(false);
    view.setCurrent(true);
    expect(bell(slot).getAttribute('aria-current')).toBe('page');
    view.setCurrent(false);
    expect(bell(slot).hasAttribute('aria-current')).toBe(false);
  });

  it('adds no popover panel to the page', async () => {
    const { slot } = await mount();
    expect(document.querySelector('.inbox-panel, .popover')).toBeNull();
    expect(bell(slot).hasAttribute('aria-expanded')).toBe(false);
  });
});

describe('inbox view', () => {
  it('fills its view with the summary, a toolbar, and the rows, without a heading of its own', async () => {
    const { screen } = await mount();
    expect(screen.querySelector('.inbox.inbox-view')).not.toBeNull();
    expect(screen.querySelector('.view-header')).toBeNull();
    expect(screen.querySelector('[data-inbox-summary]').textContent).toBe('2 unread · 2 total');
    expect(screen.querySelector('.inbox__footer')).toBeNull();
  });

  it('heads the rows with a toolbar of Select all, the selected count, and the bulk Mark read and Discard', async () => {
    const { screen } = await mount();
    const toolbar = screen.querySelector('[data-inbox-selection] > .inbox-view__toolbar');
    expect(toolbar.nextElementSibling.matches('[data-inbox-list]')).toBe(true);
    expect([...toolbar.children].map((child) => (child.matches('label') ? 'select-all' : child.dataset.selectionCount !== undefined ? 'count'
      : child.dataset.selectionBar !== undefined ? 'bar' : child.className))).toEqual(['select-all', 'count', 'bar']);
    expect(toolbar.querySelector('[data-selection-count]').textContent).toBe('0 selected');
    expect([...toolbar.querySelectorAll('[data-selection-bar] button')].map((button) => button.textContent)).toEqual([INBOX_STRINGS.markRead, INBOX_STRINGS.discard]);
  });

  it('shows no Discard all, no Clear selection, and no per-row Mark read or Discard', async () => {
    const { screen } = await mount();
    expect(screen.querySelector('[data-inbox-discard-all]')).toBeNull();
    expect(screen.querySelector('[data-selection-clear]')).toBeNull();
    expect(screen.querySelector('[data-inbox-action="mark-read"], [data-inbox-action="discard"]')).toBeNull();
  });

  it('shows the bulk actions only while rows are checked', async () => {
    const { screen } = await mount();
    const bar = screen.querySelector('[data-selection-bar]');
    expect(bar.hidden).toBe(true);
    select(screen, 2);
    expect(bar.hidden).toBe(false);
  });

  it('lists the notifications most recent first, unread ones marked', async () => {
    const { screen } = await mount({ notifications: [raw(2), raw(1, { read: true, 'read-time': '2026-11-07T08:30:00Z' })] });
    expect(rowIds(screen)).toEqual(['2', '1']);
    const rows = screen.querySelectorAll('[data-inbox-item]');
    expect(rows[0].textContent).toContain('Title 2');
    expect(rows[0].textContent).toContain('Message 2');
    expect(rows[0].dataset.inboxUnread).toBe('true');
    expect(rows[1].hasAttribute('data-inbox-unread')).toBe(false);
  });

  it('says so when the inbox is empty, with the toolbar hidden', async () => {
    const { screen } = await mount({ notifications: [] });
    const empty = screen.querySelector('[data-inbox-empty]');
    expect(empty.hidden).toBe(false);
    expect(empty.textContent).toContain(INBOX_STRINGS.empty);
    expect(screen.querySelector('.inbox-view__toolbar').closest('[hidden]')).not.toBeNull();
  });

  it('marks a checked notification read, and updates the bell', async () => {
    const { screen, slot, inbox } = await mount();
    select(screen, 2);
    await click(screen.querySelector('[data-selection-action="mark-read"]'));
    expect(inbox.unreadCount()).toBe(1);
    expect(screen.querySelector('[data-inbox-item="2"]').hasAttribute('data-inbox-unread')).toBe(false);
    expect(bell(slot).querySelector('[data-inbox-count]').textContent).toBe('1');
  });

  it('sends Mark read only for the checked notifications still unread', async () => {
    const { screen, service } = await mount({ notifications: [raw(2), raw(1, { read: true, 'read-time': '2026-11-07T08:30:00Z' })] });
    selectAll(screen);
    await click(screen.querySelector('[data-selection-action="mark-read"]'));
    expect(service.calls.filter((call) => call.startsWith('POST'))).toEqual(['POST /api/notifications/2/read']);
  });

  it('discards everything in one request after Select all', async () => {
    const { screen, service } = await mount();
    selectAll(screen);
    await click(screen.querySelector('[data-selection-action="discard"]'));
    expect(rowIds(screen)).toEqual([]);
    expect(screen.querySelector('[data-inbox-empty]').hidden).toBe(false);
    expect(service.calls.filter((call) => !call.startsWith('GET'))).toEqual(['POST /api/notifications/clear-all']);
  });

  it('marks the selected notifications read, one request each, and clears the selection', async () => {
    const { screen, inbox, service } = await mount({ notifications: [raw(3), raw(2), raw(1)] });
    select(screen, 3);
    select(screen, 1);
    await click(screen.querySelector('[data-selection-action="mark-read"]'));
    expect(inbox.list().filter((item) => item.read).map((item) => item.id)).toEqual([3, 1]);
    expect(service.calls.filter((call) => call.startsWith('POST'))).toEqual(['POST /api/notifications/3/read', 'POST /api/notifications/1/read']);
    expect(screen.querySelectorAll('[data-selection-item]:checked')).toHaveLength(0);
  });

  it('discards the selected notifications', async () => {
    const { screen } = await mount({ notifications: [raw(3), raw(2), raw(1)] });
    select(screen, 3);
    select(screen, 2);
    await click(screen.querySelector('[data-selection-action="discard"]'));
    expect(rowIds(screen)).toEqual(['1']);
  });

  it('shows a toast and keeps the row when an action fails', async () => {
    const { screen, service, toaster } = await mount();
    select(screen, 1);
    service.down = true;
    await click(screen.querySelector('[data-selection-action="discard"]'));
    expect(toaster.show).toHaveBeenCalledWith(INBOX_STRINGS.failed);
    expect(rowIds(screen)).toEqual(['2', '1']);
  });

  it('shows one toast when a bulk action fails', async () => {
    const { screen, service, toaster } = await mount();
    select(screen, 2);
    select(screen, 1);
    service.down = true;
    await click(screen.querySelector('[data-selection-action="discard"]'));
    expect(toaster.show).toHaveBeenCalledTimes(1);
    expect(rowIds(screen)).toEqual(['2', '1']);
  });

  it('notes that it shows the last inbox while the service is unreachable', async () => {
    const { screen, service, inbox } = await mount();
    expect(screen.querySelector('.inbox-view__note').hidden).toBe(true);
    service.down = true;
    await inbox.refresh();
    const note = screen.querySelector('.inbox-view__note');
    expect(note.hidden).toBe(false);
    expect(note.textContent).toBe(INBOX_STRINGS.offline);
    expect(note.previousElementSibling.matches('[data-inbox-summary]')).toBe(true);
  });

  it('opens a safe action link in a new tab, and shows no link for an unsafe one', async () => {
    const { screen } = await mount({ notifications: [
      raw(2, { 'action-url': '/index.html#about' }), raw(1, { 'action-url': 'javascript:alert(1)' }),
    ] });
    const link = screen.querySelector('[data-inbox-item="2"] [data-inbox-action="open"]');
    expect(link.href).toBe(`${SERVER}/index.html#about`);
    expect(link.target).toBe('_blank');
    expect(link.rel).toBe('noopener noreferrer');
    expect(screen.querySelector('[data-inbox-item="1"] a')).toBeNull();
  });

  it('opens a link to a view of this app in the same tab, and any other address in a new one', async () => {
    const { origin, pathname } = window.location;
    const { screen } = await mount({ notifications: [
      raw(4, { 'action-url': `${origin}${pathname}#/invitations/318?otp=a%2Bb` }), raw(3, { 'action-url': `${origin}/admin/#/users` }),
      raw(2, { 'action-url': `${origin}${pathname}#about` }), raw(1, { 'action-url': 'https://other.example.com/#/tasks' }),
    ] });
    const link = (id) => screen.querySelector(`[data-inbox-item="${id}"] [data-inbox-action="open"]`);
    expect(link(4).getAttribute('href')).toBe('#/invitations/318?otp=a%2Bb');
    expect(link(4).hasAttribute('target')).toBe(false);
    expect([3, 2, 1].map((id) => link(id).target)).toEqual(['_blank', '_blank', '_blank']);
  });

  it('renders service text as text, never as markup', async () => {
    const { screen } = await mount({ notifications: [raw(1, { title: '<img src=x onerror=alert(1)>', message: '<b>bold</b>' })] });
    expect(screen.querySelector('[data-inbox-item] img, [data-inbox-item] b')).toBeNull();
    expect(screen.querySelector('[data-inbox-item]').textContent).toContain('<b>bold</b>');
  });

  it('keeps focus in the view when the focused row goes away', async () => {
    const { screen } = await mount();
    select(screen, 2);
    const discard = screen.querySelector('[data-selection-action="discard"]');
    discard.focus();
    await click(discard);
    expect(screen.contains(document.activeElement)).toBe(true);
    expect(document.activeElement.closest('[data-inbox-item]')?.dataset.inboxItem).toBe('1');
    expect(document.activeElement.matches('[data-selection-item]')).toBe(true);
  });
});

describe('broadcast banners', () => {
  it('shows the unread banner notification above the views with its title and message', async () => {
    const { banners } = await mount({ notifications: [
      raw(3, { banner: true }), raw(2, { banner: true, read: true, 'read-time': '2026-11-07T08:30:00Z' }), raw(1),
    ] });
    const shown = banners.querySelectorAll('[data-notices-banner]');
    expect(shown).toHaveLength(1);
    expect(shown[0].dataset.noticesId).toBe('3');
    expect(shown[0].textContent).toContain('Title 3');
    expect(shown[0].textContent).toContain('Message 3');
    expect(banners.querySelector('[data-notices-all]')).toBeNull();
  });

  it('shows the most severe banner first, with a link that opens the inbox view for the rest', async () => {
    const { banners, navigate } = await mount({ notifications: [raw(3, { banner: true }), raw(2, { banner: true, type: 'warning' })] });
    expect(banners.querySelector('[data-notices-banner]').dataset.noticesId).toBe('2');
    expect(banners.querySelector('[data-notices-banner]').classList.contains('banner--warning')).toBe(true);
    const all = banners.querySelector('[data-notices-all]');
    expect(all.textContent).toBe(INBOX_STRINGS.viewAll(2));
    expect(all.getAttribute('href')).toBe(`${location.pathname}${INBOX_HASH}`);
    await click(all);
    expect(navigate).toHaveBeenCalledWith(INBOX_HASH);
  });

  it('announces a new banner once', async () => {
    const { announce, inbox } = await mount({ notifications: [raw(3, { banner: true })] });
    expect(announce).toHaveBeenCalledTimes(1);
    expect(announce).toHaveBeenCalledWith(expect.stringContaining('Title 3'));
    await inbox.refresh();
    expect(announce).toHaveBeenCalledTimes(1);
  });

  it('marks the notification read when the banner is dismissed', async () => {
    const { banners, inbox } = await mount({ notifications: [raw(3, { banner: true })] });
    await click(banners.querySelector('[data-notices-dismiss]'));
    expect(banners.querySelectorAll('[data-notices-banner]')).toHaveLength(0);
    expect(inbox.list()[0].read).toBe(true);
  });

  it('keeps the banner and shows a toast when the dismissal fails', async () => {
    const { banners, service, toaster } = await mount({ notifications: [raw(3, { banner: true })] });
    service.down = true;
    await click(banners.querySelector('[data-notices-dismiss]'));
    expect(banners.querySelectorAll('[data-notices-banner]')).toHaveLength(1);
    expect(toaster.show).toHaveBeenCalledWith(INBOX_STRINGS.failed);
  });

  it('names the Dismiss button', async () => {
    const { banners } = await mount({ notifications: [raw(3, { banner: true })] });
    expect(banners.querySelector('[data-notices-dismiss]').getAttribute('aria-label')).toBe(INBOX_STRINGS.dismiss);
  });

  it('opens a safe banner link in a new tab', async () => {
    const { banners } = await mount({ notifications: [raw(3, { banner: true, 'action-url': '/status' })] });
    const link = banners.querySelector('[data-notices-action]');
    expect(link.href).toBe(`${SERVER}/status`);
    expect(link.target).toBe('_blank');
    expect(link.rel).toBe('noopener noreferrer');
  });

  it('opens a banner link to a view of this app in the same tab', async () => {
    const { origin, pathname } = window.location;
    const { banners } = await mount({ notifications: [raw(3, { banner: true, 'action-url': `${origin}${pathname}#/lists` })] });
    const link = banners.querySelector('[data-notices-action]');
    expect(link.getAttribute('href')).toBe('#/lists');
    expect(link.hasAttribute('target')).toBe(false);
  });

  it('removes the banners when the session expires', async () => {
    const { banners, session } = await mount({ notifications: [raw(3, { banner: true })] });
    session.expire();
    expect(banners.querySelectorAll('[data-notices-banner]')).toHaveLength(0);
  });
});

describe('destroy', () => {
  it('removes the button and the banners', async () => {
    const { slot, banners, view } = await mount({ notifications: [raw(3, { banner: true })] });
    view.destroy();
    expect(slot.querySelector('.app__notifications-button')).toBeNull();
    expect(banners.querySelector('[data-notices-banner]')).toBeNull();
  });

  it('empties the inbox view and stops following the inbox', async () => {
    const { screen, page, inbox } = await mount();
    page.destroy();
    expect(screen.childElementCount).toBe(0);
    await inbox.refresh();
    expect(screen.childElementCount).toBe(0);
  });
});

describe('the inbox view before its first fetch settled', () => {
  afterEach(() => {
    vi.useRealTimers();
    document.body.replaceChildren();
  });

  /**
   * Mount the view while the first fetch waits for the test.
   * @returns {{screen: HTMLElement, page: object, answer: (items: object[]) => void}} the parts
   */
  function mountWaiting() {
    const storage = memoryStorage();
    storage.setItem('todos.session', JSON.stringify(ACCOUNT));
    let reply;
    const fetch = () => new Promise((resolve) => {
      reply = resolve;
    });
    const session = createSession({ getStorage: () => storage, now: () => NOW, fetch });
    const inbox = createInbox({ session, fetch });
    inbox.refresh();
    const screen = document.body.appendChild(document.createElement('div'));
    const page = mountInbox(screen, { inbox, toaster: { show: vi.fn() }, session });
    return { screen, page, answer: (items) => reply({ ok: true, status: 200, json: async () => items }) };
  }

  const visible = (screen, selector) => {
    const element = screen.querySelector(selector);
    return Boolean(element) && !element.closest('[hidden]');
  };

  it('shows the empty state only once the fetch settled, and is ready then', async () => {
    vi.useFakeTimers();
    const { screen, page, answer } = mountWaiting();
    let ready = false;
    page.idle().then(() => {
      ready = true;
    });
    await vi.advanceTimersByTimeAsync(1000);
    expect(ready).toBe(false);
    expect(visible(screen, '[data-inbox-empty]')).toBe(false);
    answer([]);
    await vi.advanceTimersByTimeAsync(0);
    expect(ready).toBe(true);
    expect(visible(screen, '[data-inbox-empty]')).toBe(true);
  });

  it('is ready after 5 seconds with the loading status instead of the empty state, and a late reply fills it', async () => {
    vi.useFakeTimers();
    const { screen, page, answer } = mountWaiting();
    let ready = false;
    page.idle().then(() => {
      ready = true;
    });
    await vi.advanceTimersByTimeAsync(5000);
    expect(ready).toBe(true);
    expect(visible(screen, '[data-inbox-empty]')).toBe(false);
    expect(visible(screen, '[data-inbox-loading]')).toBe(true);
    answer([raw(1)]);
    await vi.advanceTimersByTimeAsync(0);
    expect(visible(screen, '[data-inbox-loading]')).toBe(false);
    expect(screen.querySelectorAll('[data-inbox-item]')).toHaveLength(1);
  });
});
