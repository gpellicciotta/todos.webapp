// @vitest-environment happy-dom
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { SyncStop } from '../../src/js/sync/api.js';
import { mountSharing } from '../../src/js/views/sharing.js';

const LIST = 'list-1';

/**
 * Create a fake API client that keeps the sharing rules of one list and records every call.
 * @param {object[]} [rules] the starting sharing rules
 * @returns {{send: Function, calls: {method: string, path: string, body: any}[], rules: object[], failNext: (reply: object) => void}} the client
 */
function fakeApi(rules = [], pending = []) {
  const state = { rules: [...rules], pending: [...pending], next: 100, failure: null };
  const calls = [];
  const reply = (status, body) => ({ status, ok: status >= 200 && status < 300, headers: { get: () => null }, body });
  return {
    calls,
    get rules() {
      return state.rules;
    },
    get pending() {
      return state.pending;
    },
    failNext(failure) {
      state.failure = failure;
    },
    async send(method, path, { body } = {}) {
      calls.push({ method, path, body });
      if (state.failure) {
        const failure = state.failure;
        state.failure = null;
        if (failure instanceof Error) {
          throw failure;
        }
        return reply(failure.status, failure.body);
      }
      if (method === 'GET' && path === `/api/lists/${LIST}/sharing`) {
        return reply(200, state.rules);
      }
      if (method === 'POST' && path === '/api/sharing-requests') {
        state.pending.unshift({ id: 5, 'target-user-email': body['target-user-email'], 'target-user-role': body['target-user-role'], 'created-at': new Date().toISOString(), 'expires-at': '2099-01-01T00:00:00Z' });
        return reply(200, { id: 5 });
      }
      if (method === 'GET' && path === `/api/lists/${LIST}/sharing-requests`) {
        return reply(200, state.pending);
      }
      if (method === 'DELETE' && path.startsWith('/api/sharing-requests/')) {
        state.pending = state.pending.filter((request) => String(request.id) !== path.split('/').pop());
        return reply(200, { result: 'ok' });
      }
      if (method === 'POST' && path === `/api/lists/${LIST}/sharing`) {
        const rule = { id: state.next += 1, 'shared-list-id': LIST, 'shared-with-email': body['target-user-email'], 'shared-role': body['target-user-role'] };
        state.rules.push(rule);
        return reply(200, rule);
      }
      if (method === 'DELETE' && path.startsWith(`/api/lists/${LIST}/sharing/`)) {
        const id = Number(path.split('/').pop());
        state.rules = state.rules.filter((rule) => rule.id !== id);
        return reply(200, { result: 'ok' });
      }
      return reply(404, null);
    },
  };
}

const RULES = [
  { id: 1, 'shared-list-id': LIST, 'shared-with-email': 'partner@example.com', 'shared-role': 'task-editor' },
  { id: 2, 'shared-list-id': LIST, 'shared-with-email': 'kid@example.com', 'shared-role': 'viewer' },
];

/**
 * Build the owner's list.
 * @param {object} [fields] overriding fields
 * @returns {object} the list
 */
function ownedList(fields = {}) {
  return {
    id: LIST, name: 'Home', role: 'owner', owner: { id: 3, email: 'jane@example.com', name: 'Jane Doe' }, sharing: RULES, ...fields,
  };
}

describe('mountSharing', () => {
  let parent;
  let api;
  let session;
  let sync;
  let syncListeners;
  let sharing;

  it('hides pending invitations and avoids their endpoint on older servers', async () => {
    session.serverInfo = { capabilities: () => ({ pendingInvitations: false }) };
    await mount(ownedList());
    expect([...parent.querySelectorAll('[hidden]')].some((node) => node.textContent.includes('Pending invitations'))).toBe(true);
    expect(api.calls.some((call) => call.path.endsWith('/sharing-requests'))).toBe(false);
  });

  /**
   * Mount the section for a list and wait for its first fill.
   * @param {object} list the list
   * @returns {Promise<void>}
   */
  async function mount(list) {
    sharing = mountSharing(parent, { list, api, session, sync });
    await sharing.idle();
  }

  const $ = (selector) => parent.querySelector(selector);
  const $$ = (selector) => [...parent.querySelectorAll(selector)];

  /**
   * Tell what a control in the section reads, to find out what is disabled.
   * @returns {HTMLElement[]} every button, select, and input
   */
  const controls = () => $$('button, select, input');

  /**
   * Take the section offline or online.
   * @param {boolean} offline whether the connection is lost
   */
  function setOffline(offline) {
    sync.status = offline ? 'offline' : 'synced';
    syncListeners.forEach((listener) => listener());
  }

  beforeEach(() => {
    document.body.innerHTML = '';
    parent = document.createElement('div');
    document.body.append(parent);
    api = fakeApi(RULES);
    session = { state: () => 'connected' };
    syncListeners = new Set();
    sync = {
      status: 'synced',
      state() {
        return { status: this.status };
      },
      subscribe: (listener) => {
        syncListeners.add(listener);
        return () => syncListeners.delete(listener);
      },
      kick: vi.fn(),
    };
  });

  it('shows the owner Invite someone on a card, then People with access with the owner first', async () => {
    await mount(ownedList());
    const parts = $$('.sharing > .sharing__part');
    expect(parts.map((part) => part.querySelector('h4.sharing__part-title').textContent)).toEqual(['Invite someone', 'People with access', 'Pending invitations']);
    expect(parts[0].classList.contains('sharing__part--invite')).toBe(true);
    expect(parts[0].querySelector('input[name="email"]')).not.toBeNull();
    expect(parts[0].querySelector('select[name="invite-role"]').value).toBe('task-editor');
    expect(parts[0].querySelector('button[data-sharing="invite"]').textContent).toBe('Invite');
    expect(parts[0].querySelector('[data-sharing="status"]')).not.toBeNull();
    const rows = [...parts[1].querySelectorAll('.sharing__people > li')];
    expect(rows[0].dataset.sharing).toBe('owner');
    expect(rows[0].querySelector('.sharing__email').textContent).toBe('Jane Doe (you)');
    expect(rows[0].querySelector('.sharing__role').textContent).toBe('Owner');
    expect(rows[0].querySelectorAll('button, select, input')).toHaveLength(0);
    expect(rows.slice(1).map((row) => row.dataset.sharing)).toEqual(['person', 'person']);
    expect(rows.slice(1).map((row) => row.querySelector('.sharing__email').textContent)).toEqual(['partner@example.com', 'kid@example.com']);
    expect($('[data-sharing="empty"]').hidden).toBe(true);
  });

  it('gives each person a labeled role drop-down with its explanation as a tooltip, and Stop sharing', async () => {
    await mount(ownedList());
    const [partner, kid] = $$('[data-sharing="person"]');
    const select = partner.querySelector('select');
    expect(select.value).toBe('task-editor');
    expect(select.classList.contains('sharing__role-select')).toBe(true);
    expect(select.getAttribute('aria-label')).toBe('Role of partner@example.com');
    expect([...select.options].map((option) => option.textContent)).toEqual(['Viewer', 'Task editor', 'Editor']);
    expect(select.title).toBe('Can add, edit, and reorder tasks');
    expect(kid.querySelector('select').value).toBe('viewer');
    const button = partner.querySelector('button');
    expect(button.textContent).toBe('Stop sharing');
    expect(button.getAttribute('aria-label')).toBe('Stop sharing with partner@example.com');
    expect($$('button').map((control) => control.textContent)).not.toContain('Remove');
  });

  it('says "Not shared with anyone yet." when only the owner has access', async () => {
    api = fakeApi([]);
    await mount(ownedList({ sharing: [] }));
    expect($$('.sharing__people > li').map((row) => row.dataset.sharing)).toEqual(['owner']);
    const empty = $('[data-sharing="empty"]');
    expect(empty.hidden).toBe(false);
    expect(empty.textContent).toBe('Not shared with anyone yet.');
    expect(empty.closest('.sharing__part').querySelector('h4').textContent).toBe('People with access');
  });

  it('explains each role in one line', async () => {
    await mount(ownedList());
    const options = $$('select[name="invite-role"] option').map((option) => option.textContent);
    expect(options).toEqual([
      expect.stringContaining('Viewer'), expect.stringContaining('Task editor'), expect.stringContaining('Editor'),
    ]);
    expect(options[1]).toContain('Can add, edit, and reorder tasks');
  });

  it('refreshes the people from the service', async () => {
    api = fakeApi([RULES[0]]);
    await mount(ownedList());
    expect(api.calls[0]).toMatchObject({ method: 'GET', path: `/api/lists/${LIST}/sharing` });
    expect($$('[data-sharing="person"]')).toHaveLength(1);
  });

  it('invites an email with a role', async () => {
    await mount(ownedList());
    const email = $('input[name="email"]');
    email.value = ' new@example.com ';
    $('select[name="invite-role"]').value = 'viewer';
    $('button[data-sharing="invite"]').click();
    expect(api.calls.filter((call) => call.method === 'POST')).toEqual([]);
    expect($('[aria-label="Confirm invitation"]').textContent).toContain('new@example.com as Viewer');
    $('[data-sharing="confirm-invite"]').click();
    await sharing.idle();
    expect(api.calls.find((call) => call.method === 'POST')).toEqual({
      method: 'POST',
      path: '/api/sharing-requests',
      body: { 'list-id': LIST, 'target-user-email': 'new@example.com', 'target-user-role': 'viewer' },
    });
    expect(email.value).toBe('');
    expect($('.sharing__part--invite [data-sharing="status"]').textContent).toContain('new@example.com');
  });

  it('lists and cancels pending invitations', async () => {
    await mount(ownedList());
    expect(parent.textContent).toContain('No pending invitations.');
    $('input[name="email"]').value = 'friend@example.com';
    $('button[data-sharing="invite"]').click();
    $('[data-sharing="confirm-invite"]').click();
    await sharing.idle();
    expect(parent.textContent).toContain('friend@example.com');
    const cancel = $('button[aria-label="Cancel the invitation of friend@example.com"]');
    expect(cancel).not.toBeNull();
    cancel.click();
    await sharing.idle();
    expect(api.calls).toContainEqual({ method: 'DELETE', path: '/api/sharing-requests/5', body: undefined });
    expect(parent.textContent).toContain('No pending invitations.');
  });

  it('shows open invitation details and disables cancellation offline', async () => {
    api = fakeApi(RULES, [
      { id: 8, 'target-user-email': 'friend@example.com', 'target-user-role': 'viewer', 'created-at': new Date().toISOString(), 'expires-at': '2099-01-01T00:00:00Z' },
      { id: 9, 'target-user-email': 'expired@example.com', 'target-user-role': 'editor', 'created-at': '2020-01-01T00:00:00Z', 'expires-at': '2020-01-02T00:00:00Z' },
    ]);
    await mount(ownedList());
    const button = $('button[aria-label="Cancel the invitation of friend@example.com"]');
    expect(button.closest('li').textContent).toContain('Invited as Viewer · Today');
    expect(button.closest('li').querySelector('.sharing__role').title).not.toBe('');
    expect(parent.textContent).not.toContain('expired@example.com');
    setOffline(true);
    expect(button.disabled).toBe(true);
  });

  it('refreshes accepted invitations and people on the next list revision', async () => {
    api = fakeApi([], [{ id: 8, 'target-user-email': 'friend@example.com', 'target-user-role': 'viewer', 'created-at': new Date().toISOString(), 'expires-at': '2099-01-01T00:00:00Z' }]);
    await mount(ownedList({ sharing: [], revision: 1 }));
    api.pending.length = 0;
    api.rules.push({ id: 7, 'shared-with-email': 'friend@example.com', 'shared-role': 'viewer' });
    sharing.update(ownedList({ sharing: [], revision: 2 }));
    await sharing.idle();
    expect($('button[aria-label="Cancel the invitation of friend@example.com"]')).toBeNull();
    expect($('button[aria-label="Stop sharing with friend@example.com"]')).not.toBeNull();
  });

  it('keeps an invitation visible when cancellation fails', async () => {
    api = fakeApi([], [{ id: 8, 'target-user-email': 'friend@example.com', 'target-user-role': 'viewer', 'created-at': new Date().toISOString(), 'expires-at': '2099-01-01T00:00:00Z' }]);
    await mount(ownedList({ sharing: [] }));
    api.failNext({ status: 403, body: { message: 'Not allowed' } });
    $('button[aria-label="Cancel the invitation of friend@example.com"]').click();
    await sharing.idle();
    expect($('button[aria-label="Cancel the invitation of friend@example.com"]')).not.toBeNull();
    expect(parent.textContent).toContain('Not allowed');
  });

  it('removes an invitation when it expires while the editor is open', async () => {
    vi.useFakeTimers();
    try {
      const expiry = new Date(Date.now() + 1000).toISOString();
      api = fakeApi([], [{ id: 8, 'target-user-email': 'friend@example.com', 'target-user-role': 'viewer', 'created-at': new Date().toISOString(), 'expires-at': expiry }]);
      await mount(ownedList({ sharing: [] }));
      expect($('button[aria-label="Cancel the invitation of friend@example.com"]')).not.toBeNull();
      vi.advanceTimersByTime(1000);
      expect($('button[aria-label="Cancel the invitation of friend@example.com"]')).toBeNull();
      sharing.destroy();
    }
    finally {
      vi.useRealTimers();
    }
  });

  it('refuses an invalid email without a request', async () => {
    await mount(ownedList());
    const email = $('input[name="email"]');
    email.value = 'not-an-email';
    $('button[data-sharing="invite"]').click();
    await sharing.idle();
    expect(api.calls.filter((call) => call.method !== 'GET')).toEqual([]);
    expect(email.getAttribute('aria-invalid')).toBe('true');
    expect($('.field__error').textContent).toBe('Enter a valid email address.');
  });

  it('cancels both questions without writing and returns focus', async () => {
    await mount(ownedList());
    $('input[name="email"]').value = 'friend@example.com';
    const inviteButton = $('button[data-sharing="invite"]');
    inviteButton.click();
    $('[aria-label="Confirm invitation"]').dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(document.activeElement).toBe(inviteButton);
    const stop = $$('[data-sharing="person"]')[0].querySelector('button');
    stop.click();
    $('.inline-confirm button').click();
    expect(document.activeElement).toBe(stop);
    await sharing.idle();
    expect(api.calls.filter((call) => call.method !== 'GET')).toEqual([]);
  });

  it('changes a role by replacing the rule', async () => {
    await mount(ownedList());
    const select = $$('[data-sharing="person"]')[1].querySelector('select');
    select.value = 'editor';
    select.dispatchEvent(new Event('change', { bubbles: true }));
    await sharing.idle();
    const writes = api.calls.filter((call) => call.method !== 'GET');
    expect(writes).toEqual([
      { method: 'DELETE', path: `/api/lists/${LIST}/sharing/2`, body: undefined },
      { method: 'POST', path: `/api/lists/${LIST}/sharing`, body: { 'target-user-email': 'kid@example.com', 'target-user-role': 'editor' } },
    ]);
    expect($$('[data-sharing="person"]').map((row) => row.querySelector('select').value)).toEqual(['task-editor', 'editor']);
    expect($('[data-sharing="access-status"]').textContent).toBe('kid@example.com is now editor.');
    expect(sync.kick).toHaveBeenCalled();
  });

  it('puts the old role back when the new one is refused', async () => {
    await mount(ownedList());
    const select = $$('[data-sharing="person"]')[1].querySelector('select');
    select.value = 'editor';
    api.send = ((send) => async (method, path, options) => {
      if (method === 'POST' && options?.body?.['target-user-role'] === 'editor') {
        return { status: 400, ok: false, headers: { get: () => null }, body: { message: 'Not allowed' } };
      }
      return send(method, path, options);
    })(api.send.bind(api));
    select.dispatchEvent(new Event('change', { bubbles: true }));
    await sharing.idle();
    expect($$('[data-sharing="person"]').map((row) => row.querySelector('select').value)).toEqual(['task-editor', 'viewer']);
    expect($('[data-sharing="access-status"]').textContent).toContain('Not allowed');
    expect($('[data-sharing="status"]').textContent).toBe('');
  });

  it('stops sharing with a person, saying so under People with access', async () => {
    await mount(ownedList());
    $$('[data-sharing="person"]')[0].querySelector('button').click();
    expect(api.calls.filter((call) => call.method === 'DELETE')).toEqual([]);
    expect($('.inline-confirm').textContent).toContain('Stop sharing this list?');
    $('[data-sharing="confirm-stop"]').click();
    await sharing.idle();
    expect(api.calls.filter((call) => call.method === 'DELETE')).toEqual([
      { method: 'DELETE', path: `/api/lists/${LIST}/sharing/1`, body: undefined },
    ]);
    expect($$('[data-sharing="person"]')).toHaveLength(1);
    const status = $('[data-sharing="access-status"]');
    expect(status.textContent).toBe('partner@example.com no longer has access.');
    expect(status.closest('.sharing__part').querySelector('h4').textContent).toBe('People with access');
    expect($('[data-sharing="empty"]').hidden).toBe(true);
    $$('[data-sharing="person"]')[0].querySelector('button').click();
    $('[data-sharing="confirm-stop"]').click();
    await sharing.idle();
    expect($$('[data-sharing="person"]')).toHaveLength(0);
    expect($('[data-sharing="empty"]').hidden).toBe(false);
  });

  it('shows another user the owner and their own role, read-only', async () => {
    await mount(ownedList({ role: 'viewer', owner: { id: 9, email: 'sam@example.com', name: 'Sam Roe' }, sharing: [] }));
    expect($('[data-sharing="owner"]').textContent).toContain('Sam Roe');
    expect($('[data-sharing="own-role"]').textContent).toContain('Viewer');
    expect(controls().filter((control) => control.matches('select, input, button:not([data-sharing="connect"])'))).toEqual([]);
    expect(api.calls).toEqual([]);
  });

  it('disables every control and shows a banner while offline', async () => {
    await mount(ownedList());
    expect($('[data-sharing="offline"]').hidden).toBe(true);
    setOffline(true);
    expect($('[data-sharing="offline"]').hidden).toBe(false);
    expect($('[data-sharing="offline"]').textContent).toBe('Sharing needs a connection.');
    expect(controls().length).toBeGreaterThan(4);
    expect(controls().every((control) => control.disabled)).toBe(true);
    setOffline(false);
    expect($('[data-sharing="offline"]').hidden).toBe(true);
    expect(controls().some((control) => control.disabled)).toBe(false);
  });

  it('starts disabled when the browser is offline', async () => {
    const online = vi.spyOn(globalThis.navigator, 'onLine', 'get').mockReturnValue(false);
    await mount(ownedList());
    expect(controls().every((control) => control.disabled)).toBe(true);
    expect(api.calls).toEqual([]);
    online.mockRestore();
  });

  it('says when the connection fails during a change', async () => {
    await mount(ownedList());
    api.failNext(new SyncStop('retry', { offline: true }));
    $$('[data-sharing="person"]')[0].querySelector('button').click();
    $('[data-sharing="confirm-stop"]').click();
    await sharing.idle();
    expect($('[data-sharing="access-status"]').textContent).toBe('Sharing needs a connection.');
    expect($$('[data-sharing="person"]')).toHaveLength(2);
  });

  it('only links to the connect flow in local mode', async () => {
    session = { state: () => 'local' };
    await mount({ id: LIST, name: 'Home' });
    expect(parent.textContent).toBe('Connect to share this list');
    expect($('a').getAttribute('href')).toBe('#/connect');
    expect(api.calls).toEqual([]);
  });

  it('follows a list that changes role', async () => {
    await mount(ownedList());
    sharing.update(ownedList({ role: 'editor', owner: { id: 9, name: 'Sam Roe' } }));
    await sharing.idle();
    expect($('input[name="email"]')).toBeNull();
    expect($('[data-sharing="own-role"]').textContent).toContain('Editor');
  });
});
