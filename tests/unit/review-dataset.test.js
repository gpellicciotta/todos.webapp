// @vitest-environment happy-dom
import { readFileSync } from 'node:fs';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { importBackup, validateBackup } from '../../src/js/core/backup.js';
import { validateFood } from '../../src/js/core/foods.js';
import { REVIEW_START_KEY, loadReviewData, shiftBackup, shiftDays } from '../../scripts/review-data.mjs';
import { freshStore } from './store-helpers.js';

// Vitest runs from the repository root; happy-dom's URL cannot name a file.
const TEXT = readFileSync('tests/fixtures/review-dataset.json', 'utf8');
const DAY = 86_400_000;

/**
 * Return a fresh copy of the review dataset.
 * @returns {object} the parsed dataset
 */
function dataset() {
  return JSON.parse(TEXT);
}

/**
 * Collect every time and date string of a backup outside its settings, with its path.
 * @param {object} backup the backup
 * @returns {Array<{path: string, value: string}>} the values in document order
 */
function timesOf(backup) {
  const found = [];
  const walk = (value, path) => {
    if (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}(T\d{2}:\d{2}:\d{2}(\.\d+)?Z)?$/.test(value)) {
      found.push({ path, value });
    }
    else if (value && typeof value === 'object') {
      for (const [key, part] of Object.entries(value)) {
        walk(part, `${path}.${key}`);
      }
    }
  };
  for (const [key, part] of Object.entries(backup)) {
    if (key !== 'settings') {
      walk(part, key);
    }
  }
  return found;
}

describe('review dataset', () => {
  const data = dataset();
  const exportTime = Date.parse(data['export-time']);
  const live = (records) => records.filter((record) => record['deletion-time'] === null);
  const rulesOf = (taskId) => data['lifecycle-rules'].find((rules) => rules['task-id'] === taskId);
  const eventsOf = (taskId) => data.events.filter((event) => event['task-id'] === taskId);

  it('is a valid backup in the current format with the food catalogue on', () => {
    expect(() => validateBackup(dataset())).not.toThrow();
    expect(data['format-version']).toBe(4);
    expect(data.settings['todos.food-catalogue']).toBe(true);
    expect(data.settings['todos.theme']).toBeUndefined();
  });

  it('holds no email address and no URL outside invented example domains', () => {
    expect(TEXT).not.toMatch(/[\w.+-]+@[\w-]+\.[\w.-]+/);
    const urls = TEXT.match(/https?:\/\/[^\s"')]+/g) ?? [];
    for (const url of urls) {
      expect(new URL(url).hostname).toMatch(/(^|\.)example\.(com|org|net)$/);
    }
  });

  it('has at least three live lists, one with a description, and a list and a task in the recycle bin', () => {
    expect(live(data.lists).length).toBeGreaterThanOrEqual(3);
    expect(live(data.lists).some((list) => list.description)).toBe(true);
    expect(data.lists.filter((list) => list['deletion-time'] !== null)).toHaveLength(1);
    expect(data.tasks.filter((task) => task['deletion-time'] !== null)).toHaveLength(1);
  });

  it('puts live tasks in several lists and in none', () => {
    const liveLists = new Set(live(data.lists).map((list) => list.id));
    const used = new Set(data.memberships.filter((membership) => liveLists.has(membership['list-id'])).map((membership) => membership['list-id']));
    expect(used.size).toBeGreaterThanOrEqual(3);
    const member = new Set(data.memberships.map((membership) => membership['task-id']));
    expect(live(data.tasks).some((task) => !member.has(task.id))).toBe(true);
  });

  it('holds open, done, and cancelled to-do tasks', () => {
    const todos = live(data.tasks).filter((task) => rulesOf(task.id)['recurrence-unit'] === null);
    const done = todos.filter((task) => eventsOf(task.id).some((event) => event.type === 'log' && event.checked));
    const cancelled = todos.filter((task) => eventsOf(task.id).some((event) => event.type === 'cancel'));
    const open = todos.filter((task) => !done.includes(task) && !cancelled.includes(task));
    expect(done.length).toBeGreaterThanOrEqual(1);
    expect(cancelled.length).toBeGreaterThanOrEqual(1);
    expect(open.length).toBeGreaterThanOrEqual(3);
  });

  it('holds recurring tasks by day, week, and month, with check, time, and kcal goals', () => {
    const recurring = data['lifecycle-rules'].filter((rules) => rules['recurrence-unit'] !== null);
    expect(new Set(recurring.map((rules) => rules['recurrence-unit']))).toEqual(new Set(['day', 'week', 'month']));
    const measures = new Set(recurring.map((rules) => rules['goal-measure']));
    expect([...measures]).toEqual(expect.arrayContaining(['checks', 'time', 'amount']));
    expect(recurring.some((rules) => rules['goal-measure'] === 'amount' && rules['goal-unit'] === 'kcal')).toBe(true);
  });

  it('holds due dates in the past, today, and the future, a start time, and an overdue task', () => {
    const today = data['export-time'].slice(0, 10);
    const dues = data['lifecycle-rules'].map((rules) => rules['due-time']).filter(Boolean);
    expect(dues.some((due) => due.slice(0, 10) === today && Date.parse(due) > exportTime)).toBe(true);
    expect(dues.some((due) => due.slice(0, 10) > today)).toBe(true);
    const overdue = data['lifecycle-rules'].filter((rules) => rules['due-time'] && Date.parse(rules['due-time']) < exportTime
      && !eventsOf(rules['task-id']).some((event) => ['log', 'cancel'].includes(event.type)));
    expect(overdue.length).toBeGreaterThanOrEqual(1);
    expect(data['lifecycle-rules'].some((rules) => rules['start-time'] !== null)).toBe(true);
  });

  it('holds notes on several tasks, one long with Markdown', () => {
    expect(new Set(data.notes.map((note) => note['task-id'])).size).toBeGreaterThanOrEqual(3);
    expect(data.notes.some((note) => note.text.length >= 300 && /^#{1,3} |\*\*|^- /m.test(note.text))).toBe(true);
  });

  it('holds at least eight valid foods with units, and kcal entries that use them', () => {
    const foods = Object.entries(data.settings).filter(([name]) => name.startsWith('todos.food.')).map(([, value]) => value);
    expect(foods.length).toBeGreaterThanOrEqual(8);
    for (const food of foods) {
      expect(validateFood(food).errors).toBeUndefined();
      expect(food.units.length).toBeGreaterThanOrEqual(1);
    }
    const foodEntries = data.events.filter((event) => event.food);
    expect(foodEntries.length).toBeGreaterThanOrEqual(4);
    for (const { food } of foodEntries) {
      const match = foods.find((candidate) => candidate.name === food.name);
      expect(match, food.name).toBeDefined();
      expect(match.units.find((unit) => unit.name === food.unit)?.kcal).toBe(food['unit-kcal']);
    }
  });

  it('imports with entries over at least six closed past periods, some met and some missed', async () => {
    const { store, clock } = await freshStore();
    clock.now = exportTime;
    await importBackup(store, dataset(), 'overwrite');
    const recurring = data['lifecycle-rules'].filter((rules) => rules['recurrence-unit'] !== null);
    let best = [];
    for (const rules of recurring) {
      const closed = (await store.occurrencesOfTask(rules['task-id'])).filter((occurrence) => occurrence['close-time'] !== null);
      if (closed.length > best.length) {
        best = closed;
      }
    }
    expect(best.length).toBeGreaterThanOrEqual(6);
    expect(best.some((occurrence) => occurrence.status === 'completed')).toBe(true);
    // A missed period closes without reaching its goal: `failed`, or still `ready` or `in-progress`.
    expect(best.some((occurrence) => !['completed', 'cancelled'].includes(occurrence.status))).toBe(true);
    store.close();
  });
});

describe('date shifting', () => {
  it('counts whole calendar days from the export time to now', () => {
    expect(shiftDays('2026-11-04T09:00:00.000Z', new Date('2026-11-04T23:59:00Z'))).toBe(0);
    expect(shiftDays('2026-11-04T09:00:00.000Z', new Date('2026-11-05T00:01:00Z'))).toBe(1);
    expect(shiftDays('2026-11-04T09:00:00.000Z', new Date('2026-12-14T08:00:00Z'))).toBe(40);
    expect(shiftDays('2026-11-04T09:00:00.000Z', new Date('2026-11-01T12:00:00Z'))).toBe(-3);
  });

  it('moves every time and date by whole days and keeps their order', () => {
    const original = dataset();
    const now = new Date(Date.parse(original['export-time']) + 37 * DAY + 5 * 3_600_000);
    const shifted = shiftBackup(original, now);
    const before = timesOf(original);
    const after = timesOf(shifted);
    expect(after.map(({ path }) => path)).toEqual(before.map(({ path }) => path));
    expect(before.length).toBeGreaterThan(50);
    before.forEach(({ value }, i) => {
      const moved = after[i].value;
      if (value.length === 10) {
        expect(Date.parse(`${moved}T00:00:00Z`) - Date.parse(`${value}T00:00:00Z`)).toBe(37 * DAY);
      }
      else {
        expect(Date.parse(moved) - Date.parse(value)).toBe(37 * DAY);
      }
    });
    const order = (values) => values.map(({ value }) => Date.parse(value.length === 10 ? `${value}T00:00:00Z` : value));
    const pairs = (values) => values.slice(1).map((value, i) => Math.sign(value - values[i]));
    expect(pairs(order(after))).toEqual(pairs(order(before)));
    expect(shifted['export-time'].slice(0, 10)).toBe(now.toISOString().slice(0, 10));
    expect(() => validateBackup(shifted)).not.toThrow();
    expect(original).toEqual(dataset());
  });

  it('leaves a fresh dataset unchanged', () => {
    const original = dataset();
    expect(shiftBackup(original, new Date(original['export-time']))).toEqual(original);
  });
});

describe('review loader', () => {
  afterEach(() => {
    document.head.innerHTML = '';
    localStorage.clear();
  });

  /**
   * Mark the page as served by a review server, as serve.mjs --review-data does.
   */
  function markReview() {
    const meta = document.createElement('meta');
    meta.name = 'todos-review';
    meta.content = '__review/';
    document.head.append(meta);
  }

  /**
   * Return a fetch stub that answers the review paths with the given start identifier.
   * @param {{startId: string}} state the current start identifier, read at each call
   * @returns {import('vitest').Mock} the stub
   */
  function reviewFetch(state) {
    return vi.fn(async (url, options) => {
      expect(options?.cache).toBe('no-store');
      if (String(url).endsWith('__review/start.json')) {
        return new Response(JSON.stringify({ 'start-id': state.startId }), { status: 200 });
      }
      if (String(url).endsWith('__review/dataset.json')) {
        return new Response(TEXT, { status: 200 });
      }
      return new Response('404\n', { status: 404 });
    });
  }

  it('does nothing and fetches nothing without the review marker', async () => {
    const { store } = await freshStore();
    const fetchStub = vi.fn();
    expect(await loadReviewData({ store, importBackup, doc: document, fetch: fetchStub })).toBe(false);
    expect(fetchStub).not.toHaveBeenCalled();
    expect(await store.listTasks()).toEqual([]);
    store.close();
  });

  it('overwrites the store once per start identifier', async () => {
    markReview();
    const { store, clock } = await freshStore();
    clock.now = Date.now();
    const state = { startId: 'start-1' };
    const fetchStub = reviewFetch(state);
    expect(await loadReviewData({ store, importBackup, doc: document, fetch: fetchStub })).toBe(true);
    const loaded = await store.listTasks();
    expect(loaded.length).toBe(dataset().tasks.filter((task) => task['deletion-time'] === null).length);
    expect(localStorage.getItem(REVIEW_START_KEY)).toBe('start-1');
    expect(localStorage.getItem('todos.food-catalogue')).toBe('true');

    // A reload during the same server run keeps the reviewer's change.
    const added = await store.createTask({ description: 'Reviewer change' });
    expect(await loadReviewData({ store, importBackup, doc: document, fetch: fetchStub })).toBe(false);
    expect(await store.getTask(added.id)).toMatchObject({ 'deletion-time': null });

    // A new server start restores the dataset: the reviewer's task moves to the recycle bin.
    state.startId = 'start-2';
    expect(await loadReviewData({ store, importBackup, doc: document, fetch: fetchStub })).toBe(true);
    expect((await store.getTask(added.id))['deletion-time']).not.toBeNull();
    expect(localStorage.getItem(REVIEW_START_KEY)).toBe('start-2');
    store.close();
  });

  it('loads nothing when the review paths do not answer', async () => {
    markReview();
    const { store } = await freshStore();
    const fetchStub = vi.fn(async () => new Response('404\n', { status: 404 }));
    expect(await loadReviewData({ store, importBackup, doc: document, fetch: fetchStub })).toBe(false);
    expect(await store.listTasks()).toEqual([]);
    expect(localStorage.getItem(REVIEW_START_KEY)).toBeNull();
    store.close();
  });

  it('keeps the review start out of the synced settings', async () => {
    const { isSyncedSetting } = await import('../../src/js/core/preferences.js');
    expect(isSyncedSetting(REVIEW_START_KEY)).toBe(false);
  });
});
