import { describe, expect, it } from 'vitest';
import { exportBackup, importBackup } from '../../src/js/core/backup.js';
import { DEFAULT_RULES, makeEvent, replayEvents, RULE_FIELDS } from '../../src/js/core/occurrences.js';
import { adopt } from '../../src/js/sync/adopt.js';
import { createApi } from '../../src/js/sync/api.js';
import { planPage } from '../../src/js/sync/merge.js';
import { createPush } from '../../src/js/sync/push.js';
import { freshStore } from './store-helpers.js';
import { fakeService, fakeSession } from './sync-fake-service.js';

const TRACKED = { tracking: () => true };
const DUE = '2026-11-20T18:00:00.000Z';
const START = '2026-11-10T08:00:00.000Z';
const ACCOUNT = { email: 'ada@example.com', server: 'https://todos.example.com' };
const DAILY = Object.freeze({ 'recurrence-unit': 'day', 'recurrence-interval': 1, timezone: 'UTC' });

/** One edit of every rule field: the rules the task starts with, and the edit. */
const EDITS = Object.freeze({
  'start-time': [{}, { 'start-time': START }],
  'goal-direction': [DAILY, { 'goal-direction': 'at-most' }],
  'goal-measure': [{ ...DAILY, 'goal-target': 3600 }, { 'goal-measure': 'time' }],
  'goal-target': [{}, { 'goal-target': 3 }],
  'goal-unit': [{ 'goal-measure': 'amount' }, { 'goal-unit': 'km' }],
  'due-time': [{}, { 'due-time': DUE }],
  'overdue-handling': [{ 'due-time': DUE }, { 'overdue-handling': 'fail' }],
  'recurrence-unit': [DAILY, { 'recurrence-unit': 'week' }],
  'recurrence-interval': [DAILY, { 'recurrence-interval': 2 }],
  'recurrence-end-date': [DAILY, { 'recurrence-end-date': '2026-12-31' }],
  'recurrence-end-count': [DAILY, { 'recurrence-end-count': 5 }],
  timezone: [DAILY, { timezone: 'Europe/Brussels' }],
});

/** The rules of a task whose goal and start time differ from every default. */
const FULL = Object.freeze({
  ...DAILY, 'start-time': START, 'goal-direction': 'at-most', 'goal-measure': 'amount', 'goal-target': 5, 'goal-unit': 'km',
});

/** The request bodies of the rules that a fake service received, from creates and rule edits. */
const sentRules = (service) => service.calls
  .filter((call) => (call.method === 'POST' && call.path === '/api/tasks') || call.path.endsWith('/lifecycle-rules'))
  .map((call) => call.body['lifecycle-rules'] ?? call.body);

describe('every lifecycle rule field syncs', () => {
  it('covers each field of the rules, so a new field cannot skip sync', () => {
    expect([...RULE_FIELDS].sort()).toEqual(Object.keys(DEFAULT_RULES).sort());
    expect(Object.keys(EDITS).sort()).toEqual(Object.keys(DEFAULT_RULES).sort());
  });

  it.each(Object.entries(EDITS))('queues an edit of %s, and a pull keeps it while queued', async (field, [initial, edit]) => {
    const { store, clock } = await freshStore(TRACKED);
    const task = await store.createTask({ description: 'Italiano: TV', 'lifecycle-rules': initial });
    await store.queue.clear();
    clock.tick(5000);
    await store.updateRules(task.id, edit);
    const pending = await store.queue.all();
    expect(pending.map((entry) => entry.operation)).toEqual(['update-rules']);
    expect(pending[0].fields).toMatchObject(edit);

    const data = await store.snapshot();
    const { changes } = planPage(data, { tasks: [{ ...task, revision: 11 }] }, { pending, now: new Date(clock.now) });
    expect(changes.put.tasks[0]['lifecycle-rules'][field]).toBe(edit[field]);
  });

  it('creates a task with its goal and start time', async () => {
    const { store } = await freshStore(TRACKED);
    await store.createTask({ description: 'Run', 'lifecycle-rules': FULL });
    const [create] = await store.queue.all();
    expect(create.fields['lifecycle-rules']).toMatchObject(FULL);
  });

  it('adopts a local task with its goal and start time', async () => {
    const { store } = await freshStore(TRACKED);
    const service = fakeService();
    await store.createTask({ description: 'Run', 'lifecycle-rules': FULL });
    await adopt({ store, api: createApi({ session: fakeSession(), fetch: service.fetch }), account: ACCOUNT });
    expect(sentRules(service)[0]).toMatchObject(FULL);
  });

  it('uploads an imported backup with its goal and start time', async () => {
    const source = await freshStore();
    await source.store.createTask({ description: 'Run', 'lifecycle-rules': FULL });
    source.clock.tick(5000);
    const [task] = await source.store.listTasks();
    await source.store.updateRules(task.id, { 'goal-target': 8 });
    const backup = await exportBackup(source.store, { appVersion: '1' });
    const { store } = await freshStore(TRACKED);
    await importBackup(store, backup, 'merge', { connected: true });
    const entries = await store.queue.all();
    const created = entries.find((entry) => entry.operation === 'create-task');
    expect(created.fields['lifecycle-rules']).toMatchObject(FULL);
    expect(entries.find((entry) => entry.operation === 'update-rules').fields).toMatchObject({ 'goal-target': 8 });
  });

  it('sends fail for the former overdue handling cancel', async () => {
    const { store, clock } = await freshStore(TRACKED);
    const service = fakeService();
    const task = await store.createTask({ description: 'Pay', 'due-time': DUE, 'overdue-handling': 'cancel' });
    clock.tick(5000);
    await store.updateRules(task.id, { 'overdue-handling': 'keep' });
    clock.tick(5000);
    await store.updateRules(task.id, { 'overdue-handling': 'cancel' });
    await store.queue.setState('account', ACCOUNT);
    await store.queue.setState('adoption', { status: 'done', account: ACCOUNT });
    const push = createPush({ store, session: fakeSession(), fetch: service.fetch, locks: null });
    await push.drainOnce();
    const handlings = sentRules(service).map((rules) => rules['overdue-handling']);
    expect(handlings).toEqual(['fail', 'keep', 'fail']);
  });

  it('restores occurrence 1 when a start time edit rolls back', async () => {
    const { store, clock } = await freshStore(TRACKED);
    const task = await store.createTask({ description: 'Later' });
    clock.tick(5000);
    const moved = await store.updateRules(task.id, { 'start-time': START });
    expect(moved['current-occurrence']['start-time']).toBe(START);
    const entry = (await store.queue.all()).at(-1);
    await store.queue.undo(store, entry);
    const restored = await store.getTask(task.id);
    expect(restored['lifecycle-rules']['start-time']).toBeNull();
    expect(restored['current-occurrence']['start-time']).toBe(task['current-occurrence']['start-time']);
  });

  it('restores occurrence 1 when a start time edit rolls back before a queued event', async () => {
    const { store, clock } = await freshStore(TRACKED);
    const task = await store.createTask({ description: 'Earlier' });
    await store.queue.clear();
    clock.tick(5000);
    await store.updateRules(task.id, { 'start-time': '2026-11-01T08:00:00.000Z' });
    clock.tick(5000);
    await store.postEvent(task.id, 'start');
    const [edit] = await store.queue.all();
    await store.queue.undo(store, edit);
    const restored = await store.getTask(task.id);
    expect(restored['current-occurrence']['start-time']).toBe(task['current-occurrence']['start-time']);
    expect(restored['current-occurrence'].status).toBe('in-progress');
  });

  it.each([
    ['one-off', {}],
    ['recurring', DAILY],
  ])('returns a %s task to its default start when a replay clears the start time', (_, shape) => {
    const task = { id: 'task-1', 'creation-time': '2026-11-04T09:00:00.000Z' };
    const rules = { ...DEFAULT_RULES, ...shape };
    const change = (id, time, from, to) => ({
      ...makeEvent({ id, 'task-id': task.id, type: 'edit-lifecycle-rules', 'creation-time': time }),
      details: { 'start-time': { old: from, new: to } },
    });
    const events = [change('e1', '2026-11-04T09:01:00.000Z', null, START), change('e2', '2026-11-04T09:02:00.000Z', START, null)];
    const unedited = replayEvents(task, rules, [], () => 'new').current;
    const replayed = replayEvents(task, rules, events, () => 'new').current;
    expect([replayed['start-time'], replayed['due-time']]).toEqual([unedited['start-time'], unedited['due-time']]);
  });

  it('refuses an end count above the one the service holds, which it would undo', async () => {
    const { store } = await freshStore(TRACKED);
    const task = await store.createTask({ description: 'Often', 'lifecycle-rules': DAILY });
    await expect(store.updateRules(task.id, { 'recurrence-end-count': 32_768 })).rejects.toMatchObject({ field: 'recurrence-end-count' });
    expect((await store.updateRules(task.id, { 'recurrence-end-count': 32_767 }))['lifecycle-rules']['recurrence-end-count']).toBe(32_767);
  });
});
