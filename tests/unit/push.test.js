import { describe, expect, it, vi } from 'vitest';
import { createPush } from '../../src/js/sync/push.js';
import { freshStore } from './store-helpers.js';
import { fakeService, fakeSession } from './sync-fake-service.js';

let channelCount = 0;

/**
 * Create a lock manager stand-in with the exclusive semantics of Web Locks, including `ifAvailable`.
 * @returns {{request: Function}} the manager
 */
function fakeLocks() {
  const held = new Set();
  const waiting = [];
  const grant = async (name, callback) => {
    held.add(name);
    try {
      return await callback();
    }
    finally {
      held.delete(name);
      waiting.shift()?.();
    }
  };
  return {
    async request(name, options, callback) {
      if (typeof options === 'function') {
        return this.request(name, {}, options);
      }
      if (options.ifAvailable && held.has(name)) {
        return callback(null);
      }
      while (held.has(name)) {
        await new Promise((resolve) => waiting.push(resolve));
      }
      return grant(name, () => callback({ name }));
    },
  };
}

/**
 * Set up a connected, adopted store with a push engine in front of a fake service.
 * @param {object} [options] service and engine options
 * @returns {Promise<object>} the pieces
 */
async function setup({ service = fakeService(), ...options } = {}) {
  const { store, clock } = await freshStore({ tracking: () => true });
  await store.queue.setState('account', { email: 'ada@example.com', server: 'https://todos.example.com' });
  await store.queue.setState('adoption', { status: 'done' });
  const session = fakeSession();
  const rejected = [];
  const push = createPush({
    store,
    session,
    fetch: service.fetch,
    channelName: `test-sync-${channelCount++}`,
    onRejected: (info) => rejected.push(info),
    ...options,
  });
  return { store, clock, service, session, push, rejected };
}

describe('uploading the queue', () => {
  it('shortens a queued long comment once and identifies the task in the sync log', async () => {
    const serverInfo = { refresh: async () => {}, capabilities: () => ({ labelMax: 100 }) };
    const { store, service, push } = await setup({ serverInfo });
    const task = await store.createTask({ description: 'Paint' });
    await store.logEntry(task.id, { checked: true, label: 'x'.repeat(300) });
    await push.drainOnce();
    const sent = service.calls.find((call) => call.path.endsWith('/events') && call.body.label);
    expect(sent.body.label).toBe(`${'x'.repeat(99)}…`);
    const log = await store.queue.log();
    expect(log.filter((entry) => entry.message?.includes('shortened'))).toHaveLength(1);
    expect(log.find((entry) => entry.message?.includes('shortened')).message).toContain('Paint');
  });

  it('sends food values on a queued log only when the server supports them', async () => {
    const food = { name: 'Potatoes', unit: '100g baked', 'unit-kcal': 122, quantity: 1.5 };
    const supported = await setup({ serverInfo: { refresh: async () => {}, capabilities: () => ({ labelMax: 500, foodValues: true }) } });
    const task1 = await supported.store.createTask({ description: 'Calories' });
    await supported.store.logEntry(task1.id, { amount: 183, label: 'Potatoes · 1.5 × 100g baked', food });
    await supported.push.drainOnce();
    const sentWith = supported.service.calls.find((call) => call.path.endsWith('/events'));
    expect(sentWith.body).toMatchObject({ amount: 183, label: 'Potatoes · 1.5 × 100g baked', food });

    const unsupported = await setup({ serverInfo: { refresh: async () => {}, capabilities: () => ({ labelMax: 500, foodValues: false }) } });
    const task2 = await unsupported.store.createTask({ description: 'Calories' });
    await unsupported.store.logEntry(task2.id, { amount: 183, label: 'Potatoes · 1.5 × 100g baked', food });
    await unsupported.push.drainOnce();
    const sentWithout = unsupported.service.calls.find((call) => call.path.endsWith('/events'));
    expect(sentWithout.body).toMatchObject({ amount: 183, label: 'Potatoes · 1.5 × 100g baked' });
    expect(sentWithout.body).not.toHaveProperty('food');
  });
  it('uploads the changes in their original order and empties the queue', async () => {
    const { store, service, push } = await setup();
    const list = await store.createList({ name: 'Home' });
    const task = await store.createTask({ description: 'Paint' }, { lists: [list.id] });
    await store.updateTask(task.id, { status: 'completed' });
    await store.addNote(task.id, { text: 'Blue' });
    expect(await push.drainOnce()).toBe('synced');
    expect(service.calls.map((call) => `${call.method} ${call.path}`)).toEqual([
      'POST /api/lists', 'POST /api/tasks', `POST /api/tasks/${task.id}/events`, `POST /api/tasks/${task.id}/notes`,
    ]);
    expect(service.calls[1].body.lists).toEqual([list.id]);
    expect(await store.queue.count()).toBe(0);
  });

  it('creates no duplicate list, task, or note when a reply is lost and the entry is retried', async () => {
    const { store, service, push } = await setup();
    const lost = new Set();
    service.fail = (call) => {
      if (call.method === 'POST' && !lost.has(call.path)) {
        lost.add(call.path);
        return 'lost-reply';
      }
      return null;
    };
    const list = await store.createList({ name: 'Home' });
    const task = await store.createTask({ description: 'Paint' }, { lists: [list.id] });
    await store.addNote(task.id, { text: 'Blue' });
    const results = [];
    for (let attempt = 0; attempt < 6 && results.at(-1) !== 'synced'; attempt++) {
      results.push(await push.drainOnce());
    }
    expect(results).toEqual(['retry', 'retry', 'retry', 'synced']);
    expect([service.lists.size, service.tasks.size, service.notes.size]).toEqual([1, 1, 1]);
    expect(service.created).toBe(3);
    expect(await store.queue.count()).toBe(0);
  });

  it('sends only the changed fields of an update, each with its own edit time', async () => {
    const { store, clock, service, push } = await setup();
    const task = await store.createTask({ description: 'Paint' });
    await push.drainOnce();
    clock.tick(60_000);
    const updated = await store.updateTask(task.id, { description: 'Paint it', status: 'ready' });
    await push.drainOnce();
    const update = service.calls.at(-1);
    expect(update.body).toEqual({ description: 'Paint it', 'edit-times': { description: updated['last-update-time'] } });
    expect(Object.keys(update.headers).map((name) => name.toLowerCase())).not.toContain('if-match');
  });

  it('sends the changed note fields of an edit with their edit times', async () => {
    const { store, clock, service, push } = await setup();
    const task = await store.createTask({ description: 'Paint' });
    const note = await store.addNote(task.id, { text: 'Hi' });
    await push.drainOnce();
    clock.tick(60_000);
    const edited = await store.editNote(note.id, { text: 'Hello', occurrence: 1 });
    await push.drainOnce();
    const edit = service.calls.at(-1);
    expect([edit.method, edit.path]).toEqual(['PUT', `/api/tasks/${task.id}/notes/${note.id}`]);
    const time = edited['last-update-time'];
    expect(edit.body).toEqual({ text: 'Hello', occurrence: 1, 'edit-times': { text: time, occurrence: time } });
  });

  it('creates a task with its rules, posts its events in order, and patches its rules', async () => {
    const { store, clock, service, push } = await setup();
    const task = await store.createTask({ description: 'Exercises', 'lifecycle-rules': { 'goal-target': 3 } });
    for (let tick = 0; tick < 3; tick++) {
      clock.tick();
      await store.postEvent(task.id, 'complete');
    }
    clock.tick();
    await store.updateRules(task.id, { 'due-time': '2026-11-09T10:00:00Z' });
    expect(await push.drainOnce()).toBe('synced');
    expect(service.calls[0].body['lifecycle-rules']).toMatchObject({ 'goal-target': 3, 'due-time': null });
    expect(service.calls[0].body['lifecycle-rules']).not.toHaveProperty('target-count');
    const events = service.calls.filter((call) => call.path === `/api/tasks/${task.id}/events`);
    expect(events.every((call) => call.body.checked === true)).toBe(true);
    expect(events.map((call) => [call.method, call.body.type, call.body['creation-time'], call.body.occurrence])).toEqual([
      ['POST', 'log', '2026-11-04T09:00:01.000Z', 1],
      ['POST', 'log', '2026-11-04T09:00:02.000Z', 1],
      ['POST', 'log', '2026-11-04T09:00:03.000Z', 1],
    ]);
    expect(events.map((call) => call.body.id)).toEqual((await store.eventsOfTask(task.id)).filter((event) => event.type === 'log').map((event) => event.id));
    const rules = service.calls.at(-1);
    expect([rules.method, rules.path]).toEqual(['PATCH', `/api/tasks/${task.id}/lifecycle-rules`]);
    expect(rules.body).toEqual({ 'due-time': '2026-11-09T10:00:00.000Z', 'edit-times': { 'due-time': '2026-11-04T09:00:04.000Z' } });
    expect(await store.queue.count()).toBe(0);
  });
});

describe('rule edits on the wire', () => {
  it('sends a goal change as goal-target, with its edit time', async () => {
    const { store, clock, service, push } = await setup();
    const task = await store.createTask({ description: 'Exercises' });
    await push.drainOnce();
    clock.tick();
    await store.updateRules(task.id, { 'goal-target': 5 });
    service.calls.length = 0;
    expect(await push.drainOnce()).toBe('synced');
    expect(service.calls[0].body).toEqual({ 'goal-target': 5, 'edit-times': { 'goal-target': expect.any(String) } });
  });

  it('replays a change queued before the upgrade through the goal-target key', async () => {
    const { store, service, push } = await setup();
    const task = await store.createTask({ description: 'Exercises' });
    await push.drainOnce();
    await store.queue.add([{
      target: { type: 'rules', id: task.id }, operation: 'update-rules', fields: { 'target-count': 4 },
      'edit-times': { 'target-count': '2026-11-04T09:00:09.000Z' }, created: '2026-11-04T09:00:09.000Z', undo: { kind: 'rules', id: task.id, fields: {} },
    }]);
    service.calls.length = 0;
    await push.drainOnce();
    expect(service.calls[0].body).toEqual({ 'goal-target': 4, 'edit-times': { 'goal-target': '2026-11-04T09:00:09.000Z' } });
  });

  it('applies a kept goal-target of a conflict to the local target count', async () => {
    const { store, service, push } = await setup();
    const task = await store.createTask({ description: 'Exercises', 'lifecycle-rules': { 'goal-target': 2 } });
    await push.drainOnce();
    await store.updateRules(task.id, { 'goal-target': 5 });
    const conflict = { field: 'goal-target', sent: 5, kept: 4, 'kept-edit-time': '2036-11-04T10:00:00.000Z' };
    service.fail = (call) => (call.method === 'PATCH' ? { status: 200, body: { conflicts: [conflict] } } : null);
    await push.drainOnce();
    expect((await store.getTask(task.id))['lifecycle-rules']['goal-target']).toBe(4);
  });
});

describe('handling replies', () => {
  it('logs the fields a merge overwrote and applies the value the service kept', async () => {
    const { store, service, push, rejected } = await setup();
    const task = await store.createTask({ description: 'Paint' });
    await push.drainOnce();
    await store.updateTask(task.id, { description: 'Paint it' });
    const conflict = { field: 'description', sent: 'Paint it', kept: 'Repaint', 'kept-edit-time': '2026-11-04T10:00:00.000Z' };
    service.fail = (call) => (call.method === 'PUT' ? { status: 200, body: { id: task.id, conflicts: [conflict] } } : null);
    expect(await push.drainOnce()).toBe('synced');
    expect((await store.getTask(task.id)).description).toBe('Repaint');
    expect(rejected).toEqual([]);
    const log = await store.queue.log();
    expect(log).toHaveLength(1);
    expect(log[0]).toMatchObject({ kind: 'overwritten', target: { type: 'task', id: task.id }, field: 'description', sent: 'Paint it', kept: 'Repaint' });
  });

  it.each([400, 403, 409, 412])('reverts a change answered %i and logs it', async (status) => {
    const { store, service, push, rejected } = await setup();
    const task = await store.createTask({ description: 'Paint' });
    await push.drainOnce();
    await store.updateTask(task.id, { description: 'Paint it' });
    service.fail = (call) => (call.method === 'PUT' ? status : null);
    expect(await push.drainOnce()).toBe('synced');
    expect((await store.getTask(task.id)).description).toBe('Paint');
    expect(await store.queue.count()).toBe(0);
    expect(rejected).toHaveLength(1);
    expect((await store.queue.log())[0]).toMatchObject({ kind: 'rejected', status, operation: 'update-task' });
  });

  it('reverts an event answered 409 and logs it like other rejected changes', async () => {
    const { store, service, push, rejected } = await setup();
    const task = await store.createTask({ description: 'Paint' });
    await push.drainOnce();
    await store.updateTask(task.id, { status: 'completed' });
    service.fail = (call) => (call.path.endsWith('/events') ? 409 : null);
    expect(await push.drainOnce()).toBe('synced');
    expect((await store.getTask(task.id))['current-occurrence']).toMatchObject({ status: 'ready', progress: 0, 'close-time': null });
    expect((await store.eventsOfTask(task.id)).map((event) => event.type)).toEqual(['create']);
    expect(rejected).toHaveLength(1);
    expect((await store.queue.log())[0]).toMatchObject({ kind: 'rejected', status: 409, operation: 'post-event', message: 'The service refused a status change, so it was undone.' });
  });

  it('restores the occurrence when the service refuses every queued tick', async () => {
    const { store, clock, service, push, rejected } = await setup();
    const task = await store.createTask({ description: 'Count', 'lifecycle-rules': { 'goal-target': 3 } });
    await push.drainOnce();
    for (let tick = 0; tick < 3; tick++) {
      clock.tick();
      await store.postEvent(task.id, 'complete');
    }
    service.fail = (call) => (call.path.endsWith('/events') ? 403 : null);
    expect(await push.drainOnce()).toBe('synced');
    expect(rejected).toHaveLength(3);
    expect((await store.getTask(task.id))['current-occurrence']).toMatchObject({ progress: 0, status: 'ready', 'close-time': null });
    expect((await store.eventsOfTask(task.id)).map((event) => event.type)).toEqual(['create']);
  });

  it('removes a rejected create and drops the queued changes that depend on it', async () => {
    const { store, service, push } = await setup();
    const task = await store.createTask({ description: 'Paint' });
    await store.updateTask(task.id, { status: 'completed' });
    await store.addNote(task.id, { text: 'Blue' });
    service.fail = (call) => (call.method === 'POST' ? 403 : null);
    await push.drainOnce();
    expect(await store.getTask(task.id)).toBeUndefined();
    expect(await store.queue.count()).toBe(0);
  });

  it('counts a 404 on a delete as done', async () => {
    const { store, service, push, rejected } = await setup();
    const task = await store.createTask({ description: 'Paint' });
    await push.drainOnce();
    await store.deleteTask(task.id);
    service.fail = (call) => (call.method === 'DELETE' ? 404 : null);
    expect(await push.drainOnce()).toBe('synced');
    expect((await store.getTask(task.id))['deletion-time']).not.toBeNull();
    expect(rejected).toEqual([]);
    expect(await store.queue.log()).toEqual([]);
  });

  it('pauses on 401, expires the session, and keeps the queue', async () => {
    const { store, service, session, push } = await setup();
    await store.createList({ name: 'Home' });
    service.fail = () => 401;
    expect(await push.drainOnce()).toBe('paused');
    expect(session.expired).toBe(1);
    expect(push.state()).toMatchObject({ status: 'sign-in-needed', pending: 1 });
    expect(await store.queue.count()).toBe(1);
  });

  it('stops all syncing on 426 and reports the minimum version', async () => {
    const { store, service, push } = await setup();
    await store.createList({ name: 'Home' });
    service.fail = () => ({ status: 426, headers: { upgrade: 'todos.webapp/1.0.0' } });
    expect(await push.drainOnce()).toBe('stopped');
    expect(push.state()).toMatchObject({ status: 'update-required', minimum: '1.0.0', pending: 1 });
    service.fail = () => null;
    const calls = service.calls.length;
    expect(await push.drainOnce()).toBe('stopped');
    expect(service.calls).toHaveLength(calls);
  });

  it('reports the time of the last sync and the detail of an error for the sync indicator', async () => {
    const { store, service, push } = await setup();
    await store.createList({ name: 'Home' });
    service.fail = () => 503;
    await push.drainOnce();
    expect(push.state()).toMatchObject({ status: 'error', lastSync: null, error: 'The service is unavailable.' });
    service.fail = () => null;
    expect(await push.drainOnce()).toBe('synced');
    expect(push.state()).toMatchObject({ status: 'synced', error: null });
    expect(new Date(push.state().lastSync).getTime()).toBeGreaterThan(0);
  });

  it('retries a failing entry first, keeping the order', async () => {
    const { store, service, push } = await setup();
    await store.createList({ name: 'Home' });
    await store.createList({ name: 'Work' });
    service.fail = () => 503;
    expect(await push.drainOnce()).toBe('retry');
    expect(push.state().status).toBe('error');
    expect(service.calls).toHaveLength(1);
    service.fail = () => 'network';
    expect(await push.drainOnce()).toBe('retry');
    expect(push.state().status).toBe('offline');
    service.fail = () => null;
    expect(await push.drainOnce()).toBe('synced');
    expect(service.calls.slice(-2).map((call) => call.body.name)).toEqual(['Home', 'Work']);
  });
});

describe('one tab syncs', () => {
  it('lets only the lock holder drain the queue while the other tab reads the state', async () => {
    const locks = fakeLocks();
    const service = fakeService();
    const first = await setup({ service, locks, channelName: 'test-sync-shared' });
    const second = createPush({ store: first.store, session: first.session, fetch: service.fetch, locks, channelName: 'test-sync-shared' });
    first.push.start();
    await vi.waitFor(() => expect(first.push.isLeader()).toBe(true));
    second.start();
    await first.store.createList({ name: 'Home' });
    second.kick();
    first.push.kick();
    await vi.waitFor(() => expect(service.calls).toHaveLength(1));
    await vi.waitFor(() => expect(second.state().status).toBe('synced'));
    expect(second.isLeader()).toBe(false);
    expect(service.calls).toHaveLength(1);
    first.push.stop();
    await vi.waitFor(() => expect(second.isLeader()).toBe(true));
    second.stop();
  });

  /**
   * Open a leader and a follower on one channel; neither runs again unless woken.
   * @param {string} channelName the channel name
   * @param {object} [options] the visibility of each tab: `first` and `second`
   * @returns {Promise<object>} the pieces, with `runs` counting the leader's finished drains
   */
  async function twoTabs(channelName, { first: firstVisible = false, second: secondVisible = true } = {}) {
    const locks = fakeLocks();
    const service = fakeService();
    const idle = () => new Promise(() => {});
    const runs = { count: 0 };
    const first = await setup({
      service, locks, channelName, wait: idle, tabId: 'first', visible: () => firstVisible,
      afterDrain: async () => {
        runs.count += 1;
      },
    });
    const second = createPush({
      store: first.store, session: first.session, fetch: service.fetch, locks, channelName, wait: idle, tabId: 'second', visible: () => secondVisible,
    });
    return { ...first, first: first.push, second, runs };
  }

  it('wakes the leader within one run when a follower asks', async () => {
    const { first, second, runs } = await twoTabs('test-sync-wake', { second: false });
    first.start();
    await vi.waitFor(() => expect(runs.count).toBe(1));
    second.start();
    await new Promise((resolve) => setTimeout(resolve, 20));
    expect(runs.count).toBe(1);
    second.wakeLeader();
    await vi.waitFor(() => expect(runs.count).toBe(2));
    expect(second.isLeader()).toBe(false);
    first.stop();
    second.stop();
  });

  it('wakes the leader when a visible follower starts', async () => {
    const { first, second, runs } = await twoTabs('test-sync-wake-on-start');
    first.start();
    await vi.waitFor(() => expect(runs.count).toBe(1));
    second.start();
    await vi.waitFor(() => expect(runs.count).toBe(2));
    first.stop();
    second.stop();
  });

  it('runs a follower sync now in the leader and returns its result', async () => {
    const { first, second, service, runs } = await twoTabs('test-sync-relay', { second: false });
    first.start();
    await vi.waitFor(() => expect(runs.count).toBe(1));
    second.start();
    expect(await second.syncNow()).toBe('synced');
    expect(runs.count).toBe(2);
    expect(second.isLeader()).toBe(false);
    expect(service.calls).toEqual([]);
    first.stop();
    second.stop();
  });

  it('asks every tab for its visibility when it leads, and the followers answer each run', async () => {
    const { first, second, runs } = await twoTabs('test-sync-visibility', { second: false });
    const seen = [];
    const observer = new BroadcastChannel('test-sync-visibility');
    observer.onmessage = ({ data }) => data?.type !== 'state' && seen.push(data);
    first.start();
    await vi.waitFor(() => expect(seen).toContainEqual({ type: 'ask-visibility' }));
    await vi.waitFor(() => expect(runs.count).toBe(1));
    second.start();
    await vi.waitFor(() => expect(seen).toContainEqual({ type: 'visibility', tab: 'second', visible: false }));
    seen.length = 0;
    first.kick();
    await vi.waitFor(() => expect(seen).toEqual([{ type: 'ask-visibility' }, { type: 'visibility', tab: 'second', visible: false }]));
    first.stop();
    second.stop();
    observer.close();
  });

  it('never drains outside the lock in a follower without a BroadcastChannel', async () => {
    vi.stubGlobal('BroadcastChannel', undefined);
    try {
      const locks = fakeLocks();
      const service = fakeService();
      const idle = () => new Promise(() => {});
      const runs = { first: 0, second: 0 };
      const first = await setup({
        service, locks, wait: idle, afterDrain: async () => {
          runs.first += 1;
        },
      });
      const second = createPush({
        store: first.store, session: first.session, fetch: service.fetch, locks, wait: idle, afterDrain: async () => {
          runs.second += 1;
        },
      });
      first.push.start();
      await vi.waitFor(() => expect(runs.first).toBe(1));
      second.start();
      expect(await second.syncNow()).toBe('retry');
      expect(runs.second).toBe(0);
      expect(second.isLeader()).toBe(false);
      first.push.stop();
      await vi.waitFor(() => expect(second.isLeader()).toBe(true));
      expect(await second.syncNow()).toBe('synced');
      second.stop();
    }
    finally {
      vi.unstubAllGlobals();
    }
  });

  it('tells the leader which followers are visible, until they leave', async () => {
    const { first, second, runs } = await twoTabs('test-sync-others');
    first.start();
    await vi.waitFor(() => expect(runs.count).toBe(1));
    expect(first.othersVisible()).toBe(false);
    second.start();
    await vi.waitFor(() => expect(first.othersVisible()).toBe(true));
    second.announce(false);
    await vi.waitFor(() => expect(first.othersVisible()).toBe(false));
    second.announce();
    await vi.waitFor(() => expect(first.othersVisible()).toBe(true));
    second.stop();
    await vi.waitFor(() => expect(first.othersVisible()).toBe(false));
    first.stop();
  });
});

describe('erasing the account data', () => {
  /**
   * Queue an erase on a store holding synced rows.
   * @returns {Promise<object>} the pieces
   */
  async function erased() {
    const parts = await setup();
    const list = await parts.store.createList({ name: 'Home' });
    await parts.store.createTask({ description: 'Paint' }, { lists: [list.id] });
    await parts.push.drainOnce();
    parts.clock.tick(5000);
    await parts.store.deleteAllData();
    parts.service.calls.length = 0;
    return parts;
  }

  it('sends the erase route with before, then logs the counts as one record', async () => {
    const { store, clock, service, push } = await erased();
    expect(await push.drainOnce()).toBe('synced');
    expect(service.calls.map((call) => `${call.method} ${call.path}`)).toEqual(['GET /api/users/me', 'DELETE /api/users/7/data']);
    expect(service.calls.at(-1).query).toEqual({ before: new Date(clock.now).toISOString() });
    expect([service.lists.size, service.tasks.size]).toEqual([0, 0]);
    expect(await store.queue.count()).toBe(0);
    expect(await store.queue.log()).toMatchObject([{ kind: 'erased', lists: 1, tasks: 1, notes: 0 }]);
  });

  it('keeps the entry and pauses on 401', async () => {
    const { store, service, push, session } = await erased();
    service.fail = () => 401;
    expect(await push.drainOnce()).toBe('paused');
    expect(session.expired).toBe(1);
    expect(await store.queue.count()).toBe(1);
  });

  it('keeps the entry while offline', async () => {
    const { store, service, push } = await erased();
    service.fail = () => 'network';
    expect(await push.drainOnce()).toBe('retry');
    expect(await store.queue.count()).toBe(1);
  });

  it('drops the entry, logs an error, and reports the refusal on another 4xx', async () => {
    const { store, service, push, rejected } = await erased();
    service.fail = (call) => (call.method === 'DELETE' ? 400 : null);
    expect(await push.drainOnce()).toBe('synced');
    expect(await store.queue.count()).toBe(0);
    expect(await store.queue.log()).toMatchObject([{ kind: 'error', detail: 'HTTP 400' }]);
    expect(rejected).toMatchObject([{ status: 400, entry: { operation: 'erase' } }]);
  });
});

describe('purging from the recycle bin', () => {
  it('sends the purge routes and the empty route without a time, in order', async () => {
    const { store, clock, service, push } = await setup();
    const list = await store.createList({ name: 'Home' });
    const one = await store.createTask({ description: 'One' });
    const two = await store.createTask({ description: 'Two' });
    await push.drainOnce();
    await store.deleteList(list.id);
    await store.deleteTask(one.id);
    await store.deleteTask(two.id);
    await store.purgeForever('list', list.id);
    await store.purgeForever('task', one.id);
    clock.tick(5000);
    await store.emptyBin();
    service.calls.length = 0;
    expect(await push.drainOnce()).toBe('synced');
    expect(service.calls.map((call) => `${call.method} ${call.path}`)).toEqual([
      `PUT /api/lists/${list.id}`, `DELETE /api/tasks/${one.id}`, `DELETE /api/tasks/${two.id}`,
      `DELETE /api/recycle-bin/lists/${list.id}`, `DELETE /api/recycle-bin/tasks/${one.id}`, 'DELETE /api/recycle-bin',
    ]);
    expect(service.calls.at(-1).query).toEqual({});
    expect([service.lists.size, service.tasks.size]).toEqual([0, 0]);
    expect(await store.queue.count()).toBe(0);
    expect(await store.queue.log()).toEqual([]);
  });

  it('counts a 404 on a purge as done', async () => {
    const { store, service, push, rejected } = await setup();
    const task = await store.createTask({ description: 'Paint' });
    await push.drainOnce();
    await store.deleteTask(task.id);
    await store.purgeForever('task', task.id);
    service.fail = (call) => (call.path.startsWith('/api/recycle-bin') ? 404 : null);
    expect(await push.drainOnce()).toBe('synced');
    expect(rejected).toEqual([]);
    expect(await store.queue.log()).toEqual([]);
  });

  it('reads a task back, stores it, and logs it when the purge answers 409', async () => {
    const { store, service, push, rejected } = await setup();
    const task = await store.createTask({ description: 'Paint' });
    await push.drainOnce();
    await store.deleteTask(task.id);
    await push.drainOnce();
    await store.purgeForever('task', task.id);
    expect(await store.getTask(task.id)).toBeUndefined();
    const row = service.tasks.get(task.id);
    row['deletion-time'] = null;
    row['current-occurrence'] = task['current-occurrence'];
    expect(await push.drainOnce()).toBe('synced');
    expect(service.calls.map((call) => `${call.method} ${call.path}`).slice(-2)).toEqual([
      `DELETE /api/recycle-bin/tasks/${task.id}`, `GET /api/tasks/${task.id}`,
    ]);
    expect(await store.getTask(task.id)).toMatchObject({ id: task.id, description: 'Paint', 'deletion-time': null });
    expect(await store.queue.count()).toBe(0);
    expect(rejected).toEqual([]);
    expect((await store.queue.log()).map((record) => [record.kind, record.message])).toEqual([
      ['error', 'Not deleted: it was restored on another device.'],
    ]);
  });

  it('reads a list back, stores it, and logs it when the purge answers 409', async () => {
    const { store, service, push } = await setup();
    const list = await store.createList({ name: 'Home' });
    await push.drainOnce();
    await store.deleteList(list.id);
    await push.drainOnce();
    await store.purgeForever('list', list.id);
    service.lists.get(list.id)['deletion-time'] = null;
    expect(await push.drainOnce()).toBe('synced');
    expect(await store.getList(list.id)).toMatchObject({ id: list.id, name: 'Home', 'deletion-time': null });
    expect((await store.queue.log()).map((record) => record.kind)).toEqual(['error']);
  });

  it('drops a purge refused with another 4xx and logs a sync error', async () => {
    const { store, service, push } = await setup();
    const task = await store.createTask({ description: 'Paint' });
    await push.drainOnce();
    await store.deleteTask(task.id);
    await store.purgeForever('task', task.id);
    service.fail = (call) => (call.path.startsWith('/api/recycle-bin') ? 403 : null);
    expect(await push.drainOnce()).toBe('synced');
    expect(await store.queue.count()).toBe(0);
    expect((await store.queue.log()).map((record) => record.kind)).toEqual(['error']);
    expect(await store.getTask(task.id)).toBeUndefined();
  });

  it('keeps the purge while offline and pauses on 401', async () => {
    const { store, service, push } = await setup();
    const task = await store.createTask({ description: 'Paint' });
    await push.drainOnce();
    await store.deleteTask(task.id);
    await store.purgeForever('task', task.id);
    service.fail = () => 'network';
    expect(await push.drainOnce()).toBe('retry');
    expect(await store.queue.count()).toBe(2);
    service.fail = () => 401;
    expect(await push.drainOnce()).toBe('paused');
    expect(await store.queue.count()).toBe(2);
  });
});

describe('purging rows whose creation may have reached the service', () => {
  it.each([['task'], ['list']])('purges a %s whose create reply was lost, so the service keeps no row', async (type) => {
    const { store, service, push } = await setup();
    const row = type === 'task' ? await store.createTask({ description: 'Paint' }) : await store.createList({ name: 'Home' });
    service.fail = (call) => (call.method === 'POST' ? 'lost-reply' : null);
    expect(await push.drainOnce()).toBe('retry');
    expect((type === 'task' ? service.tasks : service.lists).has(row.id)).toBe(true);
    await (type === 'task' ? store.deleteTask(row.id) : store.deleteList(row.id));
    await store.purgeForever(type, row.id);
    service.fail = () => null;
    expect(await push.drainOnce()).toBe('synced');
    expect((type === 'task' ? service.tasks : service.lists).has(row.id)).toBe(false);
    expect(await store.queue.count()).toBe(0);
  });

  it.each([['task'], ['list']])('purges a %s whose create is in flight when it is purged locally', async (type) => {
    const { store, service, push } = await setup();
    const row = type === 'task' ? await store.createTask({ description: 'Paint' }) : await store.createList({ name: 'Home' });
    const rows = type === 'task' ? service.tasks : service.lists;
    let release;
    const gate = new Promise((resolve) => {
      release = resolve;
    });
    const fetchOriginal = service.fetch;
    service.fetch = async (url, init) => {
      if (init?.method === 'POST' && !release.done) {
        release.done = true;
        release.reached = true;
        await gate;
      }
      return fetchOriginal(url, init);
    };
    const drain = createPush({ store, session: fakeSession(), fetch: service.fetch, channelName: `test-sync-${channelCount++}` }).drainOnce();
    await vi.waitFor(() => expect(release.reached).toBe(true));
    await (type === 'task' ? store.deleteTask(row.id) : store.deleteList(row.id));
    await store.purgeForever(type, row.id);
    release();
    await drain;
    expect(await push.drainOnce()).toBe('synced');
    expect(rows.has(row.id)).toBe(false);
    expect(await store.queue.count()).toBe(0);
  });
});

describe('recovering from a refused purge', () => {
  /**
   * Prepare a task that was purged locally while another device restored it, with the recovery read failing once.
   * @param {(call: object) => any} failure how the first read fails
   * @returns {Promise<object>} the pieces and the task
   */
  async function conflicted(failure) {
    const pieces = await setup();
    const { store, service, push } = pieces;
    const task = await store.createTask({ description: 'Paint' });
    await push.drainOnce();
    await store.deleteTask(task.id);
    await push.drainOnce();
    await store.purgeForever('task', task.id);
    Object.assign(service.tasks.get(task.id), { 'deletion-time': null, 'current-occurrence': task['current-occurrence'] });
    let failed = false;
    service.fail = (call) => {
      if (call.method === 'GET' && !failed) {
        failed = true;
        return failure;
      }
      return null;
    };
    return { ...pieces, task };
  }

  it.each([
    ['a network failure', 'network', 'retry'],
    ['a 503', 503, 'retry'],
    ['a 401', 401, 'paused'],
  ])('keeps the purge queued through %s on the read, then recovers the row on the retry', async (_name, failure, outcome) => {
    const { store, service, session, push, task } = await conflicted(failure);
    expect(await push.drainOnce()).toBe(outcome);
    expect(await store.queue.count()).toBe(1);
    expect(await store.queue.log()).toEqual([]);
    expect(await store.getTask(task.id)).toBeUndefined();
    session.status = 'connected';
    expect(await push.drainOnce()).toBe('synced');
    expect(await store.getTask(task.id)).toMatchObject({ description: 'Paint', 'deletion-time': null });
    expect(await store.queue.count()).toBe(0);
    expect((await store.queue.log()).map((record) => record.message)).toEqual(['Not deleted: it was restored on another device.']);
    expect(service.tasks.has(task.id)).toBe(true);
  });
});
