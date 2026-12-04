import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { isOverdue } from '../../src/js/core/overdue.js';
import { freshStore } from './store-helpers.js';
import { shapeTask } from './task-shape.js';

import {
  DEFAULT_FILTER,
  clearFilters,
  DEFAULT_ORDER,
  exactMatchIndex,
  filterTasks,
  GROUPINGS,
  groupTasks,
  hidingFilters,
  indexMemberships,
  NO_LIST,
  normalizeDescription,
  positionsOfList,
  sortByPosition,
  sortTasks,
  upcomingChanged,
} from '../../src/js/core/query.js';

// Wednesday 2026-11-04 12:00 local time.
const NOW = new Date(2026, 10, 4, 12, 0, 0);
const HOME = '019a4e00-0000-7000-8000-00000000000a';
const WORK = '019a4e00-0000-7000-8000-00000000000b';

/**
 * Build a task record with defaults for the fields a test leaves out.
 * @param {string} id the task identifier
 * @param {object} [fields] overriding fields
 * @returns {object} the task
 */
function task(id, fields = {}) {
  return shapeTask({ id, description: `Task ${id}`, ...fields });
}

/**
 * Return a local time as an ISO string.
 * @param {...number} parts year, month index, day, and optional hours and minutes
 * @returns {string} the ISO string
 */
function local(...parts) {
  return new Date(...parts).toISOString();
}

/**
 * Build an open recurring task whose current occurrence covers one period.
 * @param {string} id the task identifier
 * @param {string} unit the recurrence unit
 * @param {string} start the period start
 * @param {string} end the period end, which is exclusive
 * @returns {object} the task
 */
function recurring(id, unit, start, end) {
  const periodic = task(id);
  periodic['lifecycle-rules'] = {
    ...periodic['lifecycle-rules'], 'recurrence-unit': unit, 'recurrence-interval': 1, timezone: 'UTC', 'overdue-handling': null,
  };
  Object.assign(periodic['current-occurrence'], { 'start-time': start, 'due-time': end });
  return periodic;
}

/**
 * Return the identifiers of tasks.
 * @param {object[]} tasks the tasks
 * @returns {string[]} their identifiers
 */
function ids(tasks) {
  return tasks.map((t) => t.id);
}

const tasks = [
  task('t1', { description: 'Buy paint', status: 'ready', 'due-time': local(2026, 10, 3, 18) }),
  task('t2', { description: 'call plumber', status: 'in-progress', 'due-time': local(2026, 10, 4, 18) }),
  task('t3', { description: 'Fix door', status: 'completed', 'due-time': local(2026, 10, 2, 18) }),
  task('t4', { description: 'Pay rent', status: 'cancelled', 'due-time': local(2026, 10, 8, 23, 59) }),
  task('t5', { description: 'Read book', status: 'ready', 'due-time': local(2026, 10, 10, 9) }),
  task('t6', { description: 'Water plants', status: 'ready', 'creation-time': '2026-10-20T09:00:00.000Z' }),
];

const ctx = {
  now: NOW,
  listsByTask: new Map([['t1', [HOME]], ['t2', [WORK]], ['t3', [HOME, WORK]], ['t5', [HOME]]]),
  notesByTask: new Map([['t5', ['Borrowed from Anna']], ['t6', ['Use the RAIN barrel']]]),
  sharedListIds: new Set([WORK]),
};

describe('filterTasks', () => {
  it('hides ended recurring series unless Show ended is on', () => {
    const series = ['completed', 'failed', 'cancelled', 'ready'].map((status) => {
      const item = recurring(status, 'day', local(2026, 10, 3), local(2026, 10, 5));
      Object.assign(item['current-occurrence'], { status, 'close-time': status === 'ready' ? null : local(2026, 10, 4) });
      return item;
    });
    expect(ids(filterTasks(series, {}, ctx))).toEqual(['cancelled', 'ready']);
    expect(ids(filterTasks(series, { showEnded: true }, ctx))).toEqual(['completed', 'failed', 'cancelled', 'ready']);
  });
  it('returns every task for an empty filter, in the input order', () => {
    expect(ids(filterTasks(tasks, {}, ctx))).toEqual(['t1', 't2', 't3', 't4', 't5', 't6']);
  });

  it('filters by any of several statuses', () => {
    expect(ids(filterTasks(tasks, { statuses: ['completed', 'cancelled'] }, ctx))).toEqual(['t3', 't4']);
  });

  it('defaults to every status', () => {
    expect(DEFAULT_FILTER).toEqual({ statuses: ['ready', 'in-progress', 'completed', 'failed', 'cancelled'] });
    expect(ids(filterTasks(tasks, DEFAULT_FILTER, ctx))).toEqual(['t1', 't2', 't3', 't4', 't5', 't6']);
  });

  it('filters by any of several lists', () => {
    expect(ids(filterTasks(tasks, { lists: [WORK] }, ctx))).toEqual(['t2', 't3']);
    expect(ids(filterTasks(tasks, { lists: [HOME, WORK] }, ctx))).toEqual(['t1', 't2', 't3', 't5']);
  });

  it('filters tasks in no list, alone or with lists', () => {
    expect(ids(filterTasks(tasks, { lists: [NO_LIST] }, ctx))).toEqual(['t4', 't6']);
    expect(ids(filterTasks(tasks, { lists: [NO_LIST, WORK] }, ctx))).toEqual(['t2', 't3', 't4', 't6']);
  });

  it('combines filters with AND', () => {
    expect(ids(filterTasks(tasks, { lists: [HOME], statuses: ['ready'] }, ctx))).toEqual(['t1', 't5']);
    expect(ids(filterTasks(tasks, { lists: [HOME], statuses: ['ready'], text: 'anna' }, ctx))).toEqual(['t5']);
    expect(filterTasks(tasks, { lists: [WORK], statuses: ['cancelled'] }, ctx)).toEqual([]);
  });

  it('treats a task as overdue only when its due time passed and it is open', () => {
    expect(ids(filterTasks(tasks, { due: ['overdue'] }, ctx))).toEqual(['t1']);
  });

  it('filters by due today and due this week, weeks starting on Monday', () => {
    expect(ids(filterTasks(tasks, { due: ['today'] }, ctx))).toEqual(['t2']);
    expect(ids(filterTasks(tasks, { due: ['this-week'] }, ctx))).toEqual(['t1', 't2', 't3', 't4']);
    expect(ids(filterTasks(tasks, { due: ['this-week'] }, { ...ctx, weekStart: 0 }))).toEqual(['t1', 't2', 't3']);
  });

  it('filters tasks without a due time', () => {
    expect(ids(filterTasks(tasks, { due: ['none'] }, ctx))).toEqual(['t6']);
  });

  it('filters by a due range with inclusive date-only bounds', () => {
    expect(ids(filterTasks(tasks, { due: [{ from: '2026-11-04', to: '2026-11-08' }] }, ctx))).toEqual(['t2', 't4']);
    expect(ids(filterTasks(tasks, { due: [{ from: '2026-11-09' }] }, ctx))).toEqual(['t5']);
    expect(ids(filterTasks(tasks, { due: [{ to: local(2026, 10, 3, 18) }] }, ctx))).toEqual(['t1', 't3']);
  });

  it('matches any of several due options', () => {
    expect(ids(filterTasks(tasks, { due: ['overdue', 'none'] }, ctx))).toEqual(['t1', 't6']);
  });

  it('filters by a creation range', () => {
    const created = { from: new Date(2026, 9, 19), to: new Date(2026, 9, 21) };
    expect(ids(filterTasks(tasks, { created }, ctx))).toEqual(['t6']);
    expect(ids(filterTasks(tasks, { created: { from: '2026-10-25' } }, ctx))).toEqual(['t1', 't2', 't3', 't4', 't5']);
  });

  it('searches description and notes, ignoring case and surrounding spaces', () => {
    expect(ids(filterTasks(tasks, { text: '  CALL ' }, ctx))).toEqual(['t2']);
    expect(ids(filterTasks(tasks, { text: 'rain' }, ctx))).toEqual(['t6']);
    expect(ids(filterTasks(tasks, { text: 'p' }, ctx))).toEqual(['t1', 't2', 't4', 't6']);
    expect(ids(filterTasks(tasks, { text: '   ' }, ctx))).toHaveLength(6);
  });

  it('filters shared and not shared tasks', () => {
    expect(ids(filterTasks(tasks, { shared: true }, ctx))).toEqual(['t2', 't3']);
    expect(ids(filterTasks(tasks, { shared: false }, ctx))).toEqual(['t1', 't4', 't5', 't6']);
  });

  it('works without memberships, notes, or shared lists in the context', () => {
    expect(ids(filterTasks(tasks, { lists: [NO_LIST], shared: false, text: 'rent' }, { now: NOW }))).toEqual(['t4']);
  });

  it('agrees with isOverdue, including a due time equal to now', () => {
    const edge = [
      task('e1', { 'due-time': NOW.toISOString() }),
      task('e2', { 'due-time': new Date(NOW.getTime() - 1).toISOString(), status: 'in-progress' }),
      task('e3', { 'due-time': new Date(NOW.getTime() - 1).toISOString(), status: 'cancelled' }),
    ];
    const expected = [...tasks, ...edge].filter((t) => isOverdue(t, NOW)).map((t) => t.id);
    expect(ids(filterTasks([...tasks, ...edge], { due: ['overdue'] }, ctx))).toEqual(expected);
    expect(expected).toEqual(['t1', 'e2']);
  });

  it('bounds today by local midnight on both sides', () => {
    const edge = [
      task('d1', { 'due-time': local(2026, 10, 4, 0, 0) }),
      task('d2', { 'due-time': new Date(new Date(2026, 10, 5).getTime() - 1).toISOString() }),
      task('d3', { 'due-time': local(2026, 10, 5, 0, 0) }),
      task('d4', { 'due-time': new Date(new Date(2026, 10, 4).getTime() - 1).toISOString() }),
    ];
    expect(ids(filterTasks(edge, { due: ['today'] }, ctx))).toEqual(['d1', 'd2']);
  });

  it('bounds this week from Monday midnight to the next Monday midnight', () => {
    const edge = [
      task('w1', { 'due-time': local(2026, 10, 2, 0, 0) }),
      task('w2', { 'due-time': new Date(new Date(2026, 10, 9).getTime() - 1).toISOString() }),
      task('w3', { 'due-time': local(2026, 10, 9, 0, 0) }),
      task('w4', { 'due-time': new Date(new Date(2026, 10, 2).getTime() - 1).toISOString() }),
    ];
    expect(ids(filterTasks(edge, { due: ['this-week'] }, ctx))).toEqual(['w1', 'w2']);
  });

  it('rejects an unknown due option and an invalid range bound', () => {
    expect(() => filterTasks(tasks, { due: ['soon'] }, ctx)).toThrow(RangeError);
    expect(() => filterTasks(tasks, { due: [{ from: 'tomorrow' }] }, ctx)).toThrow(RangeError);
  });

  it('searches every note of a task, given as a list or as one string, ignoring case', () => {
    const notesByTask = new Map([['t1', ['First note', 'Ask about PRIMER']], ['t3', 'Hinge is LOOSE']]);
    expect(ids(filterTasks(tasks, { text: 'primer' }, { ...ctx, notesByTask }))).toEqual(['t1']);
    expect(ids(filterTasks(tasks, { text: 'Loose' }, { ...ctx, notesByTask }))).toEqual(['t3']);
    expect(ids(filterTasks(tasks, { text: 'BUY' }, { ...ctx, notesByTask }))).toEqual(['t1']);
  });
});

describe('the Finished today only choice (TV-14)', () => {
  // The finish time of a completed or cancelled task is the close time of its current occurrence.
  const finished = [
    task('f1', { status: 'ready', 'last-update-time': local(2026, 9, 1, 9) }),
    task('f2', { status: 'in-progress', 'last-update-time': local(2026, 9, 1, 9) }),
    task('f3', { status: 'completed', 'last-update-time': local(2026, 10, 4, 8) }),
    task('f4', { status: 'completed', 'last-update-time': local(2026, 10, 3, 20) }),
    task('f5', { status: 'cancelled', 'last-update-time': local(2026, 10, 4, 11, 30) }),
    task('f6', { status: 'cancelled', 'last-update-time': local(2026, 9, 28, 10) }),
  ];

  it('keeps open tasks and the tasks finished today, and drops the tasks finished earlier', () => {
    const statuses = ['ready', 'in-progress', 'completed', 'failed', 'cancelled'];
    expect(ids(filterTasks(finished, { statuses, finishedToday: true }, ctx))).toEqual(['f1', 'f2', 'f3', 'f5']);
    expect(ids(filterTasks(finished, { statuses }, ctx))).toHaveLength(6);
  });

  it('narrows the checked finished statuses, and applies to an empty status filter too', () => {
    expect(ids(filterTasks(finished, { statuses: ['completed'], finishedToday: true }, ctx))).toEqual(['f3']);
    expect(ids(filterTasks(finished, { statuses: [], finishedToday: true }, ctx))).toEqual(['f1', 'f2', 'f3', 'f5']);
    expect(ids(filterTasks(finished, { finishedToday: true }, ctx))).toEqual(['f1', 'f2', 'f3', 'f5']);
  });

  it('changes nothing when only open statuses are checked, or when the choice is off', () => {
    expect(ids(filterTasks(finished, { statuses: ['ready', 'in-progress'], finishedToday: true }, ctx))).toEqual(['f1', 'f2']);
    expect(ids(filterTasks(finished, { finishedToday: false }, ctx))).toHaveLength(6);
  });

  it('bounds today by local midnight on both sides', () => {
    const edge = [
      task('m1', { status: 'completed', 'last-update-time': new Date(new Date(2026, 10, 4).getTime() - 1).toISOString() }),
      task('m2', { status: 'completed', 'last-update-time': local(2026, 10, 4, 0, 0) }),
      task('m3', { status: 'cancelled', 'last-update-time': new Date(new Date(2026, 10, 5).getTime() - 1).toISOString() }),
      task('m4', { status: 'cancelled', 'last-update-time': local(2026, 10, 5, 0, 0) }),
    ];
    expect(ids(filterTasks(edge, { finishedToday: true }, ctx))).toEqual(['m2', 'm3']);
  });

  it('reads the close time of the current occurrence, not a later update such as a note', () => {
    const closed = task('c1', { status: 'completed', 'last-update-time': local(2026, 10, 4, 10) });
    closed['current-occurrence']['close-time'] = local(2026, 10, 3, 18);
    const reopened = task('c2', { status: 'cancelled', 'last-update-time': local(2026, 10, 3, 10) });
    reopened['current-occurrence']['close-time'] = local(2026, 10, 4, 9);
    expect(ids(filterTasks([closed, reopened], { statuses: ['completed', 'cancelled'], finishedToday: true }, ctx))).toEqual(['c2']);
  });

  it('falls back to the last update time for a completed recurring occurrence that stays open until its period ends', () => {
    const weekly = task('r1', { status: 'completed', 'last-update-time': local(2026, 10, 4, 8) });
    weekly['lifecycle-rules'] = { ...weekly['lifecycle-rules'], 'recurrence-unit': 'week', 'recurrence-interval': 1, timezone: 'UTC', 'overdue-handling': null };
    weekly['current-occurrence']['close-time'] = null;
    const old = task('r2', { status: 'completed', 'last-update-time': local(2026, 10, 2, 8) });
    old['current-occurrence']['close-time'] = null;
    expect(ids(filterTasks([weekly, old], { statuses: ['completed'], finishedToday: true }, ctx))).toEqual(['r1']);
  });

  it('filters a recurring task by the last day of its period, since its due time is the exclusive period end', () => {
    const daily = recurring('daily', 'day', local(2026, 10, 4), local(2026, 10, 5));
    const weekly = recurring('weekly', 'week', local(2026, 10, 2), local(2026, 10, 9));
    expect(ids(filterTasks([daily, weekly], { due: ['today'] }, ctx))).toEqual(['daily']);
    expect(ids(filterTasks([daily, weekly], { due: ['this-week'] }, ctx))).toEqual(['daily', 'weekly']);
    expect(ids(filterTasks([daily, weekly], { due: [{ from: '2026-11-04', to: '2026-11-04' }] }, ctx))).toEqual(['daily']);
  });

  it('never hides a new task, and Show clears it with the statuses', () => {
    const fresh = task('n', { 'creation-time': '2026-11-04T12:00:00.000Z' });
    expect(hidingFilters(fresh, { statuses: [], finishedToday: true }, { now: NOW })).toEqual([]);
    const filter = { statuses: ['completed'], finishedToday: true, due: ['today'] };
    expect(clearFilters(filter, ['statuses'])).toEqual({ statuses: ['ready', 'in-progress', 'completed', 'failed', 'cancelled'], due: ['today'] });
    expect(clearFilters(filter, ['due'])).toEqual({ statuses: ['completed'], finishedToday: true });
  });
});

describe('the current occurrence as the source of status and due time', () => {
  /**
   * Build a task whose current occurrence disagrees with stray top-level fields of the former shape.
   * @param {string} id the task identifier
   * @param {object} occurrence the current occurrence fields
   * @returns {object} the task
   */
  function drifted(id, occurrence) {
    const base = task(id);
    return { ...base, status: 'completed', 'due-time': null, 'current-occurrence': { ...base['current-occurrence'], ...occurrence } };
  }

  it('filters, groups, and sorts on the status and due time of the current occurrence', () => {
    const due = local(2026, 10, 4, 18);
    const a = drifted('a', { status: 'in-progress', 'due-time': due });
    const b = drifted('b', { status: 'ready' });
    expect(ids(filterTasks([a, b], { statuses: ['in-progress'] }, ctx))).toEqual(['a']);
    expect(ids(filterTasks([a, b], { due: ['today'] }, ctx))).toEqual(['a']);
    expect(groupTasks([a, b], 'status', ctx).map((group) => [group.key, ids(group.tasks)])).toEqual([['ready', ['b']], ['in-progress', ['a']]]);
    expect(ids(sortTasks([b, a], { field: 'due-time', direction: 'asc' }))).toEqual(['a', 'b']);
    expect(ids(sortTasks([a, b], { field: 'status', direction: 'asc' }))).toEqual(['b', 'a']);
  });

  it('sorts by the last update time, which every change of the task or its parts moves', () => {
    const older = task('o', { 'creation-time': local(2026, 10, 1, 9), 'last-update-time': local(2026, 10, 4, 11) });
    const newer = task('n', { 'creation-time': local(2026, 10, 3, 9), 'last-update-time': local(2026, 10, 3, 10) });
    expect(ids(sortTasks([newer, older], { field: 'last-update-time', direction: 'desc' }))).toEqual(['o', 'n']);
    expect(ids(sortTasks([newer, older], { field: 'last-update-time', direction: 'asc' }))).toEqual(['n', 'o']);
    expect(() => sortTasks([older], { field: 'last-activity-time', direction: 'desc' })).toThrow(RangeError);
  });
});

describe('sortTasks', () => {
  it('defaults to creation time descending, so a new task comes first', () => {
    expect(DEFAULT_ORDER).toEqual({ field: 'creation-time', direction: 'desc' });
    const created = [
      task('a', { 'creation-time': '2026-11-01T09:00:00.000Z' }),
      task('c', { 'creation-time': '2026-11-03T09:00:00.000Z' }),
      task('b', { 'creation-time': '2026-11-02T09:00:00.000Z' }),
    ];
    expect(ids(sortTasks(created))).toEqual(['c', 'b', 'a']);
  });

  it('sorts by due time ascending when asked', () => {
    expect(ids(sortTasks(tasks, { field: 'due-time', direction: 'asc' }))).toEqual(['t3', 't1', 't2', 't4', 't5', 't6']);
  });

  it('puts tasks without a due time last in both directions', () => {
    const mixed = [task('a'), ...tasks, task('0')];
    expect(ids(sortTasks(mixed, { field: 'due-time', direction: 'asc' })))
      .toEqual(['t3', 't1', 't2', 't4', 't5', '0', 'a', 't6']);
    expect(ids(sortTasks(mixed, { field: 'due-time', direction: 'desc' })))
      .toEqual(['t5', 't4', 't2', 't1', 't3', 't6', 'a', '0']);
  });

  it('sorts by creation and last activity time', () => {
    const list = [
      task('x', { 'creation-time': '2026-11-02T00:00:00.000Z', 'last-update-time': '2026-11-03T00:00:00.000Z' }),
      task('y', { 'creation-time': '2026-11-01T00:00:00.000Z', 'last-update-time': '2026-11-05T00:00:00.000Z' }),
      task('z', { 'creation-time': '2026-11-03T00:00:00.000Z', 'last-update-time': '2026-11-04T00:00:00.000Z' }),
    ];
    expect(ids(sortTasks(list, { field: 'creation-time', direction: 'asc' }))).toEqual(['y', 'x', 'z']);
    expect(ids(sortTasks(list, { field: 'creation-time', direction: 'desc' }))).toEqual(['z', 'x', 'y']);
    expect(ids(sortTasks(list, { field: 'last-update-time', direction: 'desc' }))).toEqual(['y', 'z', 'x']);
  });

  it('sorts by status in lifecycle order', () => {
    expect(ids(sortTasks(tasks, { field: 'status', direction: 'asc' }))).toEqual(['t1', 't5', 't6', 't2', 't3', 't4']);
    expect(ids(sortTasks(tasks, { field: 'status', direction: 'desc' }))).toEqual(['t4', 't3', 't2', 't6', 't5', 't1']);
  });

  it('sorts by description, ignoring case', () => {
    expect(ids(sortTasks(tasks, { field: 'description', direction: 'asc' }))).toEqual(['t1', 't2', 't3', 't4', 't5', 't6']);
    expect(ids(sortTasks(tasks, { field: 'description', direction: 'desc' }))).toEqual(['t6', 't5', 't4', 't3', 't2', 't1']);
  });

  it('breaks ties on the task identifier', () => {
    const same = [task('c'), task('a'), task('b')];
    expect(ids(sortTasks(same, { field: 'creation-time', direction: 'asc' }))).toEqual(['a', 'b', 'c']);
    expect(ids(sortTasks(same, { field: 'creation-time', direction: 'desc' }))).toEqual(['c', 'b', 'a']);
  });

  it('leaves the input array unchanged', () => {
    const input = [...tasks];
    sortTasks(input, { field: 'description', direction: 'desc' });
    expect(input).toEqual(tasks);
  });

  it('rejects an unknown field or direction', () => {
    expect(() => sortTasks(tasks, { field: 'owner', direction: 'asc' })).toThrow(RangeError);
    expect(() => sortTasks(tasks, { field: 'status', direction: 'up' })).toThrow(RangeError);
  });
});

describe('manual order', () => {
  const memberships = [
    { 'list-id': HOME, 'task-id': 't1', position: 'a1' },
    { 'list-id': HOME, 'task-id': 't3', position: 'a0V' },
    { 'list-id': HOME, 'task-id': 't5', position: 'Zz' },
    { 'list-id': WORK, 'task-id': 't3', position: 'a0' },
    { 'list-id': WORK, 'task-id': 't2', position: 'a1' },
  ];

  it('indexes list identifiers by task', () => {
    const index = indexMemberships(memberships);
    expect(index.get('t3')).toEqual([HOME, WORK]);
    expect(index.get('t4')).toBeUndefined();
  });

  it('sorts the tasks of a list by position, unplaced tasks last by identifier', () => {
    const positions = positionsOfList(memberships, HOME);
    expect(positions.size).toBe(3);
    expect(positions.get('t3')).toBe('a0V');
    expect(ids(sortByPosition(tasks, positions))).toEqual(['t5', 't3', 't1', 't2', 't4', 't6']);
    expect(ids(sortByPosition(tasks, positionsOfList(memberships, WORK))).slice(0, 2)).toEqual(['t3', 't2']);
  });

  it('skips memberships of lists outside the given live lists', () => {
    const index = indexMemberships(memberships, [HOME]);
    expect(index.get('t3')).toEqual([HOME]);
    expect(index.get('t2')).toBeUndefined();
    const listsByTask = indexMemberships(memberships, new Set([HOME]));
    expect(ids(filterTasks(tasks, { lists: [NO_LIST] }, { ...ctx, listsByTask }))).toEqual(['t2', 't4', 't6']);
  });
});

describe('queries over the local store', () => {
  let store;
  let clock;

  beforeEach(async () => {
    ({ store, clock } = await freshStore());
  });

  afterEach(() => {
    store.close();
  });

  /**
   * Build the query context from the store, the way a view does.
   * @returns {Promise<object>} the tasks and the context
   */
  async function load() {
    const live = await store.listLists();
    const memberships = await store.listMemberships();
    const all = await store.listTasks();
    const notesByTask = new Map();
    for (const t of all) {
      notesByTask.set(t.id, (await store.notesOfTask(t.id)).map((note) => note.text));
    }
    const listsByTask = indexMemberships(memberships, live.map((list) => list.id));
    return { all, memberships, ctx: { now: new Date(clock.now), listsByTask, notesByTask } };
  }

  it('matches the store manual order and leaves out deleted tasks and lists', async () => {
    const home = await store.createList({ name: 'Home' });
    const attic = await store.createList({ name: 'Attic' });
    const a = await store.createTask({ description: 'Sand the door' }, { lists: [home.id] });
    const b = await store.createTask({ description: 'Buy paint' }, { lists: [home.id, attic.id] });
    const c = await store.createTask({ description: 'Sort boxes' }, { lists: [attic.id] });
    const gone = await store.createTask({ description: 'Paint the fence' }, { lists: [home.id] });
    await store.addNote(c.id, { text: 'Mostly PAINT cans' });
    await store.moveInList(b.id, home.id, { before: a.id });
    await store.deleteTask(gone.id);
    await store.deleteList(attic.id);

    const { all, memberships, ctx } = await load();
    const inHome = filterTasks(all, { lists: [home.id] }, ctx);
    expect(ids(sortByPosition(inHome, positionsOfList(memberships, home.id)))).toEqual([b.id, a.id]);
    expect(ids(await store.tasksOfList(home.id))).toEqual([b.id, a.id]);
    expect(ids(filterTasks(all, { lists: [NO_LIST] }, ctx))).toEqual([c.id]);
    expect(ids(filterTasks(all, { text: 'paint' }, ctx))).toEqual([b.id, c.id]);
  });
});

describe('performance', () => {
  it('filters and sorts 5000 tasks in under 50 ms', () => {
    const statuses = ['ready', 'in-progress', 'completed', 'failed', 'cancelled'];
    const words = ['paint', 'plumber', 'door', 'rent', 'book', 'plants', 'garden', 'report'];
    const many = [];
    const listsByTask = new Map();
    const notesByTask = new Map();
    for (let i = 0; i < 5000; i++) {
      const id = `019a4e00-0000-7000-8000-${String(i).padStart(12, '0')}`;
      many.push(task(id, {
        description: `${words[i % words.length]} task number ${i}`,
        status: statuses[i % 4],
        'due-time': i % 5 === 0 ? null : new Date(NOW.getTime() + (i - 2500) * 3_600_000).toISOString(),
        'creation-time': new Date(NOW.getTime() - i * 60_000).toISOString(),
      }));
      if (i % 3 !== 0) {
        listsByTask.set(id, i % 2 === 0 ? [HOME] : [HOME, WORK]);
      }
      if (i % 4 === 0) {
        notesByTask.set(id, [`Note about ${words[(i + 3) % words.length]}`, 'Second note']);
      }
    }
    const perfCtx = { now: NOW, listsByTask, notesByTask, sharedListIds: new Set([WORK]) };
    const filter = { lists: [HOME, NO_LIST], statuses: ['ready', 'in-progress'], due: ['overdue', 'this-week', 'none'], text: 'p' };
    const run = () => sortTasks(filterTasks(many, filter, perfCtx), DEFAULT_ORDER);

    run();
    const start = performance.now();
    const result = run();
    const elapsed = performance.now() - start;

    expect(result.length).toBeGreaterThan(0);
    expect(elapsed, `took ${elapsed.toFixed(1)} ms`).toBeLessThan(50);
    console.log(`filter+sort of 5000 tasks: ${elapsed.toFixed(1)} ms, ${result.length} results`);
  });
});

describe('exact match and hidden task helpers', () => {
  it('normalizes a description by case and surrounding spaces', () => {
    expect(normalizeDescription('  Buy PAINT ')).toBe('buy paint');
  });

  it('indexes the normalized descriptions of tasks', () => {
    const index = exactMatchIndex([task('a', { description: 'Buy paint' }), task('b', { description: ' Call Dana ' })]);
    expect(index.has(normalizeDescription('  BUY paint '))).toBe(true);
    expect(index.has(normalizeDescription('paint'))).toBe(false);
  });

  it('names the filters that hide a task, each tested alone', () => {
    const fresh = task('n', { 'creation-time': '2026-11-04T12:00:00.000Z' });
    const filter = { statuses: ['completed'], due: ['today'], created: { from: '2026-11-01' }, text: 'x' };
    expect(hidingFilters(fresh, filter, { now: NOW })).toEqual(['statuses', 'due']);
    expect(hidingFilters(fresh, DEFAULT_FILTER, { now: NOW })).toEqual([]);
  });

  it('names the Shared filter when a task outside shared lists falls outside it', () => {
    const fresh = task('n', { 'creation-time': '2026-11-04T12:00:00.000Z' });
    const ctx = { now: NOW, listsByTask: new Map([['n', ['own']]]), sharedListIds: new Set(['team']) };
    expect(hidingFilters(fresh, { shared: true }, ctx)).toEqual(['shared']);
    expect(hidingFilters(fresh, { shared: false }, ctx)).toEqual([]);
    expect(hidingFilters(fresh, { lists: ['team'], shared: true }, ctx)).toEqual(['lists', 'shared']);
    expect(hidingFilters(fresh, { statuses: ['completed'], shared: true }, ctx)).toEqual(['statuses', 'shared']);
  });

  it('clears only the Shared filter when it is named', () => {
    expect(clearFilters({ shared: true, due: ['today'] }, ['shared'])).toEqual({ due: ['today'] });
  });

  it('clears the named filters, restoring the default statuses', () => {
    const filter = { statuses: ['completed'], due: ['today'], lists: [HOME] };
    expect(clearFilters(filter, ['statuses', 'due'])).toEqual({ statuses: ['ready', 'in-progress', 'completed', 'failed', 'cancelled'], lists: [HOME] });
    expect(filter.due).toEqual(['today']);
  });
});

describe('groupTasks (VO-9 to VO-12)', () => {
  const summary = (groups) => groups.map((group) => [group.key, ids(group.tasks)]);

  it('hides list groups without open tasks using the unfiltered tasks', () => {
    const lists = [{ id: WORK, name: 'Work' }, { id: HOME, name: 'Home' }];
    const finished = filterTasks(tasks, { statuses: ['completed', 'cancelled'] }, ctx);
    const options = { ...ctx, lists, hideListsWithoutOpen: true };
    expect(summary(groupTasks(finished, 'list', options, tasks))).toEqual([[WORK, ['t3']], [HOME, ['t3']], [NO_LIST, ['t4']]]);
    expect(summary(groupTasks(finished, 'list', options, finished))).toEqual([]);
    expect(summary(groupTasks(finished, 'status', options, finished))).not.toEqual([]);
  });

  it('groups by status in lifecycle order and hides empty groups', () => {
    const groups = groupTasks(tasks, 'status', ctx);
    expect(summary(groups)).toEqual([['ready', ['t1', 't5', 't6']], ['in-progress', ['t2']], ['completed', ['t3']], ['cancelled', ['t4']]]);
    expect(groups.map((group) => group.label)).toEqual(['To do', 'In progress', 'Completed', 'Cancelled']);
    expect(summary(groupTasks(filterTasks(tasks, { statuses: ['ready', 'in-progress'] }, ctx), 'status', ctx))).toEqual([['ready', ['t1', 't5', 't6']], ['in-progress', ['t2']]]);
  });

  it('groups by due date from a fixed clock: Overdue, Today, Tomorrow, This week, Later, No due date', () => {
    const dated = [
      task('late', { 'due-time': local(2026, 10, 3, 18) }),
      task('now', { 'due-time': local(2026, 10, 4, 18) }),
      task('next', { 'due-time': local(2026, 10, 5, 9) }),
      task('sunday', { 'due-time': local(2026, 10, 8, 23, 59) }),
      task('week', { 'due-time': local(2026, 10, 6, 9) }),
      task('far', { 'due-time': local(2026, 10, 9, 9) }),
      task('open'),
    ];
    const groups = groupTasks(dated, 'due', { now: NOW });
    expect(summary(groups)).toEqual([
      ['overdue', ['late']], ['today', ['now']], ['tomorrow', ['next']], ['this-week', ['sunday', 'week']],
      ['later', ['far']], ['no-due', ['open']],
    ]);
    expect(groups.map((group) => group.label)).toEqual(['Overdue', 'Today', 'Tomorrow', 'This week', 'Later', 'No due date']);
  });

  it('keeps an overdue task in Overdue only while it is open, and a finished past task in Earlier', () => {
    const past = [
      task('open', { 'due-time': local(2026, 10, 4, 9) }),
      task('done', { status: 'completed', 'due-time': local(2026, 10, 4, 9) }),
      task('old', { status: 'completed', 'due-time': local(2026, 10, 1, 9) }),
    ];
    expect(summary(groupTasks(past, 'due', { now: NOW }))).toEqual([['overdue', ['open']], ['earlier', ['old']], ['today', ['done']]]);
  });

  it('groups a recurring task by the last day of its period, since its due time is the exclusive period end', () => {
    const periodic = [
      recurring('daily', 'day', local(2026, 10, 4), local(2026, 10, 5)),
      recurring('weekly', 'week', local(2026, 10, 2), local(2026, 10, 9)),
      recurring('monthly', 'month', local(2026, 10, 1), local(2026, 11, 1)),
    ];
    expect(summary(groupTasks(periodic, 'due', { now: NOW }))).toEqual([
      ['today', ['daily']], ['this-week', ['weekly']], ['later', ['monthly']],
    ]);
  });

  it('follows the first day of the week for This week', () => {
    const friday = task('fri', { 'due-time': local(2026, 10, 6, 9) });
    expect(summary(groupTasks([friday], 'due', { now: NOW, weekStart: 4 }))).toEqual([['later', ['fri']]]);
    expect(summary(groupTasks([friday], 'due', { now: NOW, weekStart: 1 }))).toEqual([['this-week', ['fri']]]);
  });

  it('groups by list in the given list order, repeating a multi-list task and putting list-less tasks last', () => {
    const lists = [{ id: WORK, name: 'Work' }, { id: HOME, name: 'Home' }];
    const groups = groupTasks(tasks, 'list', { ...ctx, lists });
    expect(summary(groups)).toEqual([[WORK, ['t2', 't3']], [HOME, ['t1', 't3', 't5']], [NO_LIST, ['t4', 't6']]]);
    expect(groups.map((group) => group.label)).toEqual(['Work', 'Home', 'No list']);
  });

  it('accepts the lists as a map and leaves out lists without tasks', () => {
    const lists = new Map([[WORK, { id: WORK, name: 'Work' }], [HOME, { id: HOME, name: 'Home' }]]);
    expect(summary(groupTasks([tasks[0]], 'list', { ...ctx, lists }))).toEqual([[HOME, ['t1']]]);
  });

  it('keeps the input order inside each group, so sort applies per group', () => {
    const sorted = sortTasks(tasks, { field: 'description', direction: 'desc' });
    expect(summary(groupTasks(sorted, 'status', ctx))[0]).toEqual(['ready', ['t6', 't5', 't1']]);
  });

  it('counts each group among all tasks as its total, or among its own tasks without them', () => {
    const open = filterTasks(tasks, { statuses: ['ready', 'in-progress'] }, ctx);
    const lists = [{ id: WORK, name: 'Work' }, { id: HOME, name: 'Home' }];
    const totals = (groups) => groups.map((group) => [group.key, group.tasks.length, group.total]);
    expect(totals(groupTasks(open, 'list', { ...ctx, lists }, tasks))).toEqual([[WORK, 1, 2], [HOME, 2, 3], [NO_LIST, 1, 2]]);
    expect(totals(groupTasks(open, 'list', { ...ctx, lists }))).toEqual([[WORK, 1, 1], [HOME, 2, 2], [NO_LIST, 1, 1]]);
  });

  it('never changes its input and rejects an unknown grouping', () => {
    const copy = structuredClone(tasks);
    groupTasks(tasks, 'status', ctx);
    expect(tasks).toEqual(copy);
    expect(() => groupTasks(tasks, 'color', ctx)).toThrow(RangeError);
    expect(GROUPINGS).toEqual(['none', 'list', 'due', 'status']);
  });

  it('groups 5000 tasks by list quickly', () => {
    const many = Array.from({ length: 5000 }, (_, index) => task(`m${index}`));
    const lists = [{ id: HOME, name: 'Home' }, { id: WORK, name: 'Work' }];
    const listsByTask = new Map(many.map((item, index) => [item.id, index % 3 === 0 ? [] : [lists[index % 2].id]]));
    const start = performance.now();
    const groups = groupTasks(many, 'list', { now: NOW, lists, listsByTask });
    const elapsed = performance.now() - start;
    expect(groups.reduce((sum, group) => sum + group.tasks.length, 0)).toBe(5000);
    expect(elapsed, `took ${elapsed.toFixed(1)} ms`).toBeLessThan(50);
  });
});

describe('failed and upcoming tasks (TV-3, TV-14, TV-15)', () => {
  const HOUR = 3_600_000;
  const upcoming = (id, hours) => {
    const created = task(id);
    created['current-occurrence']['start-time'] = new Date(NOW.getTime() + hours * HOUR).toISOString();
    return created;
  };
  const closedAt = (id, status, closeTime) => {
    const closed = task(id, { status });
    closed['current-occurrence']['close-time'] = closeTime;
    return closed;
  };

  it('filters on the failed status', () => {
    const failed = closedAt('f1', 'failed', local(2026, 10, 3, 9));
    expect(ids(filterTasks([failed, ...tasks], { statuses: ['failed'] }, ctx))).toEqual(['f1']);
  });

  it('narrows failed tasks to those finished today, like completed and cancelled ones', () => {
    const list = [closedAt('today', 'failed', local(2026, 10, 4, 8)), closedAt('old', 'failed', local(2026, 10, 3, 8)), task('open')];
    expect(ids(filterTasks(list, { finishedToday: true }, ctx))).toEqual(['today', 'open']);
  });

  it('includes failed in the default filter', () => {
    expect(DEFAULT_FILTER.statuses).toContain('failed');
  });

  it('shows a task that starts within 24 hours, and hides one that starts later', () => {
    const list = [upcoming('soon', 23), upcoming('edge', 24), upcoming('later', 24.5), task('open')];
    expect(ids(filterTasks(list, DEFAULT_FILTER, ctx))).toEqual(['soon', 'edge', 'open']);
  });

  it('hides every upcoming task while Show upcoming is off', () => {
    const list = [upcoming('soon', 2), task('open')];
    expect(ids(filterTasks(list, { showUpcoming: false }, ctx))).toEqual(['open']);
    expect(ids(filterTasks(list, { showUpcoming: true }, ctx))).toEqual(['soon', 'open']);
  });

  it('stops hiding a task once its start time has passed', () => {
    const list = [upcoming('later', 30)];
    expect(filterTasks(list, {}, ctx)).toEqual([]);
    expect(ids(filterTasks(list, {}, { ...ctx, now: new Date(NOW.getTime() + 7 * HOUR) }))).toEqual(['later']);
  });
});


describe('upcomingChanged (TV-15)', () => {
  const starting = (start) => shapeTask({ 'creation-time': start });
  const at = (iso) => new Date(iso);

  it('is true when a task starts, or comes within 24 hours of its start, between two times', () => {
    const tasks = [starting('2026-11-05T10:00:00.000Z')];
    expect(upcomingChanged(tasks, at('2026-11-05T09:00:00.000Z'), at('2026-11-05T10:01:00.000Z'))).toBe(true);
    expect(upcomingChanged(tasks, at('2026-11-04T09:59:00.000Z'), at('2026-11-04T10:01:00.000Z'))).toBe(true);
  });

  it('is false when no task crosses its start or its 24 hour mark', () => {
    const tasks = [starting('2026-11-05T10:00:00.000Z'), starting('2026-11-01T10:00:00.000Z'), starting('2026-12-01T10:00:00.000Z')];
    expect(upcomingChanged(tasks, at('2026-11-04T10:10:00.000Z'), at('2026-11-04T10:20:00.000Z'))).toBe(false);
  });
});
