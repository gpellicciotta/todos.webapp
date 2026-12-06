import { describe, expect, it } from 'vitest';
import { createServerInfo } from '../../src/js/sync/server-info.js';

describe('server capabilities', () => {
  it.each([['0.21.0', 100, false], ['0.23.0', 500, true], ['0.24.1', 500, true], ['invalid', 100, false]])('reads schema %s', async (version, labelMax, pendingInvitations) => {
    const session = { state: () => 'connected', serverUrl: () => 'https://example.test' };
    const info = createServerInfo({ session, fetch: async () => ({ ok: true, json: async () => ({ 'repository-version': version }) }) });
    await info.refresh();
    expect(info.capabilities()).toEqual({ labelMax, pendingInvitations, foodValues: false });
  });

  it.each([
    ['5.1.1', false], ['5.1.1-pre', false], ['3.0.0', false], ['invalid', false],
    ['5.1.2-pre', true], ['5.1.2', true], ['5.1.2-pre+abc1234', true], ['5.2.0', true], ['6.0.0', true],
  ])('reads foodValues capability from server release %s', async (release, foodValues) => {
    const session = { state: () => 'connected', serverUrl: () => 'https://example.test' };
    const info = createServerInfo({
      session,
      fetch: async () => ({ ok: true, json: async () => ({ version: release, 'repository-version': '0.24.0' }) }),
    });
    await info.refresh();
    expect(info.capabilities()).toEqual({ labelMax: 500, pendingInvitations: true, foodValues });
  });

  it('keeps cached limits after a failed read and gives local sessions the larger limit', async () => {
    const values = new Map();
    const getStorage = () => ({ getItem: (key) => values.get(key) ?? null, setItem: (key, value) => values.set(key, value) });
    let state = 'connected';
    let time = 0;
    const session = { state: () => state, serverUrl: () => 'https://example.test' };
    const info = createServerInfo({ session, getStorage, now: () => time, fetch: async () => ({ ok: true, json: async () => ({ version: '5.1.2-pre', 'repository-version': '0.23.0' }) }) });
    expect(info.capabilities()).toEqual({ labelMax: 100, pendingInvitations: false, foodValues: false });
    await info.refresh();
    time += 60_000;
    const offline = createServerInfo({ session, getStorage, now: () => time, fetch: async () => {
      throw new Error('offline');
    } });
    await offline.refresh();
    expect(offline.capabilities()).toEqual({ labelMax: 500, pendingInvitations: true, foodValues: true });
    state = 'local';
    expect(offline.capabilities()).toEqual({ labelMax: 500, pendingInvitations: false, foodValues: true });
  });

  it('sends no status request while the session needs a sign-in', async () => {
    let calls = 0;
    const session = { state: () => 'sign-in-needed', serverUrl: () => 'https://example.test' };
    const info = createServerInfo({ session, fetch: async () => {
      calls += 1;
      return { ok: true, json: async () => ({ version: '5.1.2', 'repository-version': '0.23.0' }) };
    } });
    await info.refresh();
    expect(calls).toBe(0);
    expect(info.capabilities()).toEqual({ labelMax: 100, pendingInvitations: false, foodValues: false });
  });

  it('throttles across reloads and does not reuse another server’s capabilities', async () => {
    const values = new Map();
    const getStorage = () => ({ getItem: (key) => values.get(key) ?? null, setItem: (key, value) => values.set(key, value) });
    let server = 'https://one.test';
    let calls = 0;
    const session = { state: () => 'connected', serverUrl: () => server };
    const options = { session, getStorage, now: () => 10_000, fetch: async () => {
      calls += 1;
      return { ok: true, json: async () => ({ 'repository-version': '0.23.0' }) };
    } };
    await createServerInfo(options).refresh();
    const reloaded = createServerInfo(options);
    await reloaded.refresh();
    expect(calls).toBe(1);
    server = 'https://two.test';
    expect(reloaded.capabilities().labelMax).toBe(100);
    await reloaded.refresh();
    expect(calls).toBe(2);
  });
});
