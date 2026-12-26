// @vitest-environment happy-dom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { SyncStop } from '../../src/js/sync/api.js';
import { AuthError } from '../../src/js/sync/auth.js';
import { mountInvitation } from '../../src/js/views/invitation.js';

const LIST = '0192f1a2-0000-7000-8000-000000000001';
const HASH = '#/invitations/318?otp=abc';
const ROUTE = { name: 'invitation', params: { invitationId: '318' }, query: 'otp=abc', hash: HASH };
const DETAILS = {
  id: 318, 'list-name': 'Groceries', 'target-user-email': 'Jane@Example.com', 'target-user-role': 'task-editor',
  'requester-name': 'Alice', 'requester-email': 'alice@example.com',
};
const JANE = { name: 'Jane Doe', email: 'jane@example.com', server: 'https://todos.example' };
const reply = (status, body = {}) => ({ status, ok: status < 300, headers: new Map(), body });

/**
 * Mount the invitation view over stand-ins of the session, the service, and the store.
 * @param {object} [options] the parts to change
 * @returns {Promise<object>} the parts
 */
async function mount({ account = JANE, state = account ? 'connected' : 'local', finish = null, answers = {}, lists = [LIST], idle = true } = {}) {
  const view = document.body.appendChild(document.createElement('div'));
  const calls = [];
  const current = { account, state };
  const listeners = new Set();
  const session = {
    state: () => current.state,
    account: () => current.account,
    start: vi.fn(() => 'https://auth.example/sign-in'),
    finish: () => finish,
    expire: vi.fn(() => {
      current.state = 'sign-in-needed';
    }),
    subscribe: () => () => {},
  };
  const api = {
    send: vi.fn(async (method, path, options = {}) => {
      calls.push([method, path, options]);
      const key = method === 'PUT' ? 'accept' : path.includes('accept=false') ? 'deny' : 'details';
      const answer = answers[key] ?? { details: reply(200, DETAILS), accept: reply(200, { 'list-id': LIST }), deny: reply(200) }[key];
      if (answer instanceof Error) {
        throw answer;
      }
      return answer;
    }),
  };
  const held = new Set(lists);
  const store = {
    getList: async (id) => (held.has(id) ? { id, name: 'Groceries' } : null),
    subscribe: (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
  const sync = { syncNow: vi.fn(async () => 'synced') };
  const inbox = { refresh: vi.fn(async () => {}) };
  const navigate = vi.fn();
  const assign = vi.fn();
  const screen = mountInvitation(view, { session, api, store, sync, inbox, navigate, assign });
  screen.update(ROUTE);
  if (idle) {
    await screen.idle();
  }
  const button = (name) => [...view.querySelectorAll('button, a')].find((control) => control.textContent === name);
  const arrive = (id) => {
    held.add(id);
    listeners.forEach((listener) => listener());
  };
  return { view, screen, session, current, api, calls, sync, inbox, navigate, assign, button, arrive };
}

afterEach(() => {
  vi.useRealTimers();
  document.body.replaceChildren();
});

describe('the invitation view', () => {
  it('shows who shares which list in which role, read without a token', async () => {
    const { view, calls, button } = await mount();
    expect(calls).toEqual([['GET', '/api/sharing-requests/318?otp=abc', { anonymous: true }]]);
    expect(view.textContent).toContain('Alice (alice@example.com)');
    expect(view.textContent).toContain('Groceries');
    expect(view.textContent).toContain('Task editor');
    expect(button('Accept')).toBeTruthy();
    expect(button('Deny')).toBeTruthy();
  });

  it('renders names as text only', async () => {
    const { view } = await mount({ answers: { details: reply(200, { ...DETAILS, 'list-name': '<img src=x>' }) } });
    expect(view.querySelector('img')).toBeNull();
    expect(view.textContent).toContain('<img src=x>');
  });

  it('accepts once, syncs, and opens the list', async () => {
    const { button, calls, sync, navigate } = await mount();
    button('Accept').click();
    button('Accept')?.click();
    await vi.waitFor(() => expect(navigate).toHaveBeenCalledWith(`#/lists/${LIST}`, { replace: true }));
    expect(calls.filter(([method]) => method === 'PUT')).toEqual([['PUT', '/api/sharing-requests/318', { body: { accept: true } }]]);
    expect(sync.syncNow).toHaveBeenCalled();
  });

  it.each([['Accept', {}], ['Deny', {}], ['Accept', { accept: reply(404) }]])('refreshes the inbox after %s with the replies %o', async (name, answers) => {
    const { button, inbox } = await mount({ answers });
    expect(inbox.refresh).not.toHaveBeenCalled();
    button(name).click();
    await vi.waitFor(() => expect(inbox.refresh).toHaveBeenCalledTimes(1));
  });

  it('refreshes the inbox when the invitation is closed already, and not after a failed answer', async () => {
    const closed = await mount({ answers: { details: reply(404) } });
    expect(closed.inbox.refresh).toHaveBeenCalledTimes(1);
    const failing = await mount({ answers: { accept: new SyncStop('offline') } });
    failing.button('Accept').click();
    await vi.waitFor(() => expect(failing.view.querySelector('.invitation__message--error')).toBeTruthy());
    expect(failing.inbox.refresh).not.toHaveBeenCalled();
  });

  it('waits for a list that syncs later, and says so', async () => {
    vi.useFakeTimers();
    const { view, button, navigate, arrive } = await mount({ lists: [] });
    button('Accept').click();
    await vi.advanceTimersByTimeAsync(5000);
    expect(view.textContent).toContain('You now have access to Groceries');
    expect(button('Open Lists').getAttribute('href')).toBe('#/lists');
    expect(navigate).not.toHaveBeenCalled();
    arrive(LIST);
    await vi.advanceTimersByTimeAsync(0);
    expect(navigate).toHaveBeenCalledWith(`#/lists/${LIST}`, { replace: true });
  });

  it('denies with the code alone', async () => {
    const { view, button, calls } = await mount({ account: null });
    button('Deny').click();
    await vi.waitFor(() => expect(view.textContent).toContain('Invitation denied'));
    expect(calls.at(-1)).toEqual(['GET', '/api/sharing-requests/318?accept=false&otp=abc', { anonymous: true }]);
    expect(button('Accept')).toBeUndefined();
  });

  it('signs in on the way and returns to this invitation', async () => {
    const { view, button, session, assign } = await mount({ account: null });
    expect(button('Accept')).toBeUndefined();
    expect(view.textContent).toContain('Jane@Example.com');
    button('Sign in to accept').click();
    expect(session.start).toHaveBeenCalledWith(expect.objectContaining({ next: HASH }));
    expect(assign).toHaveBeenCalledWith('https://auth.example/sign-in');
  });

  it('finishes a returned sign-in, then offers Accept', async () => {
    let settle;
    const { view, button, current } = await mount({ account: null, finish: new Promise((resolve) => {
      settle = resolve;
    }) });
    expect(view.textContent).toContain('Signing in…');
    expect(button('Sign in to accept')).toBeUndefined();
    Object.assign(current, { account: JANE, state: 'connected' });
    settle(JANE);
    await vi.waitFor(() => expect(button('Accept')).toBeTruthy());
  });

  it.each([
    ['not-invited', 'by invitation only'],
    ['network', 'could not be reached'],
  ])('shows a failed sign-in (%s) and offers it again', async (reason, text) => {
    const { view, button } = await mount({ account: null, finish: Promise.reject(new AuthError(reason)) });
    await vi.waitFor(() => expect(view.textContent).toContain(text));
    expect(button('Sign in to accept')).toBeTruthy();
  });

  it('sends another account to Settings instead of letting it answer', async () => {
    const { view, button } = await mount({ account: { ...JANE, email: 'bob@example.com' } });
    expect(view.textContent).toContain('bob@example.com');
    expect(button('Accept')).toBeUndefined();
    expect(button('Deny')).toBeUndefined();
    expect(button('Open Settings').getAttribute('href')).toBe('#/settings?section=connection');
  });

  it.each([404, 401])('explains an invitation that is no longer open (%i)', async (status) => {
    const { view, button } = await mount({ answers: { details: reply(status) } });
    expect(view.textContent).toContain('no longer open');
    expect(button('Accept')).toBeUndefined();
  });

  it('explains an invitation that closed before the answer', async () => {
    const { view, button } = await mount({ answers: { accept: reply(404) } });
    button('Accept').click();
    await vi.waitFor(() => expect(view.textContent).toContain('no longer open'));
  });

  it('offers another try when the service cannot be reached', async () => {
    const answers = { details: new SyncStop('retry', { offline: true }) };
    const { view, button } = await mount({ answers });
    expect(view.textContent).toContain('could not be reached');
    delete answers.details;
    button('Try again').click();
    await vi.waitFor(() => expect(button('Accept')).toBeTruthy());
  });

  it('keeps the invitation when accepting fails, and asks to sign in after an expired session', async () => {
    const answers = { accept: reply(500) };
    const { view, button, session } = await mount({ answers });
    button('Accept').click();
    await vi.waitFor(() => expect(view.textContent).toContain('could not be reached'));
    answers.accept = reply(401);
    button('Accept').click();
    await vi.waitFor(() => expect(button('Sign in to accept')).toBeTruthy());
    expect(session.expire).toHaveBeenCalled();
  });

  it('loads another invitation when only the address changes', async () => {
    const { screen, calls } = await mount();
    screen.update({ ...ROUTE, params: { invitationId: '319' }, query: 'otp=def', hash: '#/invitations/319?otp=def' });
    await screen.idle();
    expect(calls.at(-1)[1]).toBe('/api/sharing-requests/319?otp=def');
  });
});
