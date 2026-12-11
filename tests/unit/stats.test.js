// @vitest-environment happy-dom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { goalWords, overviewOf, SORT_KEYS, sortOverview, statsOf } from '../../src/js/core/stats.js';
import { mountStats } from '../../src/js/views/stats.js';

const DAY = 86_400_000;
const START = Date.parse('2026-01-01T00:00:00Z');
const NOW = new Date(START + 100 * DAY + 3600_000);

/** Build a daily occurrence number n, closed unless `open`, with a status and progress. */
function occurrence(n, status, progress, extra = {}) {
  const start = START + (n - 1) * DAY;
  return {
    occurrence: n,
    status,
    progress,
    'goal-target': 3,
    'goal-direction': 'at-least',
    'goal-measure': 'checks',
    'start-time': new Date(start).toISOString(),
    'due-time': new Date(start + DAY).toISOString(),
    'close-time': new Date(start + DAY).toISOString(),
    ...extra,
  };
}

/** Build a series from a string: C completed, F failed, M missed, X cancelled, O open. */
function series(pattern) {
  return [...pattern].map((letter, index) => {
    const n = index + 1;
    switch (letter) {
      case 'C': return occurrence(n, 'completed', 3);
      case 'F': return occurrence(n, 'failed', 1);
      case 'M': return occurrence(n, 'ready', 0);
      case 'X': return occurrence(n, 'cancelled', 0);
      default: return occurrence(n, 'in-progress', 1, { 'close-time': null, 'due-time': new Date(NOW.getTime() + DAY).toISOString() });
    }
  });
}

const stats = (pattern, options = {}) => statsOf(series(pattern), { now: NOW, ...options });

describe('statsOf outcomes', () => {
  it('counts completed and failed periods and reports a missed period as failed', () => {
    const result = stats('CFMC');
    expect(result.periods.map((p) => p.outcome)).toEqual(['completed', 'failed', 'failed', 'completed']);
    expect(result.finished).toBe(4);
    expect(result.completed).toBe(2);
    expect(result.rate).toBe(0.5);
  });

  it('skips cancelled periods', () => {
    const result = stats('CXCF');
    expect(result.periods.map((p) => p.occurrence)).toEqual([1, 3, 4]);
    expect(result.finished).toBe(3);
    expect(result.rate).toBeCloseTo(2 / 3);
  });

  it('reports the open period without counting it', () => {
    const result = stats('CCO');
    expect(result.open?.occurrence).toBe(3);
    expect(result.periods.map((p) => p.outcome)).toEqual(['completed', 'completed', 'open']);
    expect(result.finished).toBe(2);
    expect(result.rate).toBe(1);
  });

  it('keeps an overdue period that was not closed open', () => {
    const late = occurrence(2, 'ready', 0, { 'close-time': null });
    const result = statsOf([occurrence(1, 'completed', 3), late], { now: NOW });
    expect(result.finished).toBe(1);
    expect(result.open?.occurrence).toBe(2);
  });

  it('treats a completed period whose end has not come as open', () => {
    const early = occurrence(3, 'completed', 3, { 'close-time': new Date(NOW.getTime() - 1000).toISOString(), 'due-time': new Date(NOW.getTime() + DAY).toISOString() });
    const result = statsOf([occurrence(1, 'completed', 3), occurrence(2, 'failed', 0), early], { now: NOW });
    expect(result.finished).toBe(2);
    expect(result.open?.occurrence).toBe(3);
    expect(result.periods.at(-1).outcome).toBe('open');
  });

  it('has no rate without a finished period', () => {
    const result = stats('O');
    expect(result.finished).toBe(0);
    expect(result.rate).toBeNull();
    expect(result.enough).toBe(false);
  });

  it('needs two finished periods for enough history', () => {
    expect(stats('CO').enough).toBe(false);
    expect(stats('CCO').enough).toBe(true);
  });

  it('sorts unordered input by occurrence number', () => {
    const result = statsOf(series('CF').reverse(), { now: NOW });
    expect(result.periods.map((p) => p.occurrence)).toEqual([1, 2]);
  });
});

describe('statsOf streaks', () => {
  it('measures the current and best streak', () => {
    const result = stats('CCCFCC');
    expect(result.streak).toEqual({ current: 2, best: 3 });
  });

  it('ends the current streak at a failed or missed period', () => {
    expect(stats('CCM').streak).toEqual({ current: 0, best: 2 });
  });

  it('does not let a cancelled period break a streak', () => {
    expect(stats('CCXC').streak).toEqual({ current: 3, best: 3 });
  });

  it('adds a completed open period to the streak', () => {
    const open = occurrence(3, 'completed', 3, { 'close-time': null, 'due-time': new Date(NOW.getTime() + DAY).toISOString() });
    const result = statsOf([occurrence(1, 'completed', 3), occurrence(2, 'completed', 3), open], { now: NOW });
    expect(result.streak).toEqual({ current: 3, best: 3 });
    expect(result.finished).toBe(2);
  });

  it('lets an open period short of its goal neither add nor break the streak', () => {
    expect(stats('CCO').streak).toEqual({ current: 2, best: 2 });
  });

  it('spans every finished period, not only the range', () => {
    const result = stats('C'.repeat(20), { range: 12 });
    expect(result.finished).toBe(12);
    expect(result.streak).toEqual({ current: 20, best: 20 });
  });
});

describe('statsOf ranges', () => {
  it('defaults to the last 12 finished periods', () => {
    const result = stats('F'.repeat(5) + 'C'.repeat(12));
    expect(result.range).toBe(12);
    expect(result.finished).toBe(12);
    expect(result.rate).toBe(1);
    expect(result.periods).toHaveLength(12);
  });

  it('accepts 30 and all', () => {
    const pattern = 'F'.repeat(10) + 'C'.repeat(40);
    expect(stats(pattern, { range: 30 }).finished).toBe(30);
    expect(stats(pattern, { range: 'all' }).finished).toBe(50);
    expect(stats(pattern, { range: 'all' }).rate).toBeCloseTo(0.8);
  });

  it('draws at most the latest 90 periods of all', () => {
    const result = stats('C'.repeat(99), { range: 'all' });
    expect(result.finished).toBe(99);
    expect(result.periods).toHaveLength(90);
    expect(result.truncated).toBe(true);
  });

  it('keeps the open period in a ranged series', () => {
    const result = stats('C'.repeat(14) + 'O', { range: 12 });
    expect(result.periods).toHaveLength(13);
    expect(result.periods.at(-1).outcome).toBe('open');
  });

  it('rejects an unknown range', () => {
    expect(() => stats('C', { range: 7 })).toThrow(RangeError);
  });
});

describe('statsOf averages', () => {
  it('averages progress over the finished periods in range', () => {
    const items = [occurrence(1, 'completed', 3), occurrence(2, 'failed', 1), occurrence(3, 'completed', 5)];
    const result = statsOf(items, { now: NOW });
    expect(result.average).toBeCloseTo(3);
    expect(result.goal).toMatchObject({ target: 3, direction: 'at-least', measure: 'checks' });
  });

  it('leaves the open period out of the average', () => {
    const items = [occurrence(1, 'completed', 4), ...series('CO').slice(1).map((item) => ({ ...item, occurrence: 2, progress: 100 }))];
    expect(statsOf(items, { now: NOW }).average).toBe(4);
  });

  it('has no average without a finished period', () => {
    expect(stats('O').average).toBeNull();
  });

  it('reports the latest value for a latest value goal', () => {
    const reading = (n, status, progress) => occurrence(n, status, progress, { 'goal-measure': 'reading' });
    const result = statsOf([reading(1, 'completed', 70), reading(2, 'failed', 75), reading(3, 'completed', 72)], { now: NOW });
    expect(result.latest).toBe(72);
  });

  it('ignores missing progress of a latest value goal when averaging', () => {
    const reading = (n, progress) => occurrence(n, 'failed', progress, { 'goal-measure': 'reading' });
    const result = statsOf([reading(1, 70), reading(2, null), reading(3, 74)], { now: NOW });
    expect(result.average).toBe(72);
  });
});

describe('statsOf entries', () => {
  const log = (id, n) => ({ id, type: 'log', occurrence: n, checked: true });

  it('counts live entries in range, the open period included, and their mean per period', () => {
    const events = [log('a', 1), log('b', 1), log('c', 2), log('d', 3), { id: 'u', type: 'undo-log', occurrence: 1, 'target-event-id': 'a' }, { id: 'x', type: 'complete', occurrence: 2 }];
    const result = stats('CCO', { events });
    expect(result.entries.count).toBe(3);
    expect(result.entries.perPeriod).toBe(1);
  });

  it('leaves out entries of periods outside the range', () => {
    const events = [log('a', 1), log('b', 20)];
    const result = stats('C'.repeat(20), { events, range: 12 });
    expect(result.entries.count).toBe(1);
  });

  it('counts none without events', () => {
    expect(stats('CC').entries).toEqual({ count: 0, perPeriod: 0 });
  });
});

describe('statsOf empty input', () => {
  it('returns empty stats', () => {
    const result = statsOf([], { now: NOW });
    expect(result).toMatchObject({ finished: 0, rate: null, average: null, enough: false, open: null, streak: { current: 0, best: 0 } });
    expect(result.periods).toEqual([]);
  });
});

const TASK = { id: 't1', description: 'Calories', 'lifecycle-rules': { 'recurrence-unit': 'day', 'recurrence-interval': 1 }, 'current-occurrence': { 'close-time': null } };

describe('overviewOf', () => {
  it('counts the finished periods of the strip and keeps the open one as a dot', () => {
    const row = overviewOf(TASK, series('CFCCCFCFFCCO'), { now: NOW });
    expect(row.dots).toHaveLength(12);
    expect(row.dots.at(-1)).toBe('in-progress');
    expect(row.counts).toEqual({ completed: 7, failed: 4, open: 1 });
    expect(row.rate).toBeCloseTo(7 / 11);
    expect(row.streak).toBe(2);
    expect(row.label).toBe('Daily');
    expect(row.endedAt).toBeNull();
  });

  it('keeps only the last 12 periods, with a streak across all of them', () => {
    const row = overviewOf(TASK, series(`F${'C'.repeat(20)}O`), { now: NOW });
    expect(row.dots).toHaveLength(12);
    expect(row.rate).toBe(1);
    expect(row.streak).toBe(20);
  });

  it('shows fewer dots for a young task, and no rate before two finished periods', () => {
    const row = overviewOf(TASK, series('CO'), { now: NOW });
    expect(row.dots).toEqual(['completed', 'in-progress']);
    expect(row.enough).toBe(false);
    expect(row.rate).toBeNull();
  });

  it('reports the close time of an ended series', () => {
    const ended = { ...TASK, 'current-occurrence': { 'close-time': '2026-11-08T00:00:00.000Z' } };
    expect(overviewOf(ended, series('CCF'), { now: NOW }).endedAt).toBe('2026-11-08T00:00:00.000Z');
  });
});

describe('sortOverview', () => {
  it('puts the weakest rate first, then rows without history, then ended series, with ties by name', () => {
    const row = (name, rate, endedAt = null) => ({ name, rate, endedAt });
    const sorted = sortOverview([row('Z ended', 0.1, 'x'), row('B young', null), row('Pay', 1), row('Beta', 0.5), row('Alpha', 0.5), row('A young', null)]);
    expect(sorted.map((item) => item.name)).toEqual(['Alpha', 'Beta', 'Pay', 'A young', 'B young', 'Z ended']);
  });

  // Ties on rate and on the last 12 between Ant and Bee; Young lacks history; two ended series.
  const row = (name, rate, streak, completed, endedAt = null) => ({ name, rate, streak, counts: { completed }, endedAt });
  const ROWS = [
    row('Old ended', 0.2, 0, 2, 'x'), row('Young', null, 1, 1), row('Cat', 0.9, 0, 10),
    row('Bee', 0.5, 5, 6), row('E ended', 0.8, 3, 9, 'y'), row('Ant', 0.5, 2, 6),
  ];
  const names = (order) => sortOverview(ROWS, order).map((item) => item.name);

  it.each([
    ['rate', 'asc', ['Ant', 'Bee', 'Cat', 'Young', 'Old ended', 'E ended']],
    ['rate', 'desc', ['Cat', 'Ant', 'Bee', 'Young', 'E ended', 'Old ended']],
    ['name', 'asc', ['Ant', 'Bee', 'Cat', 'Young', 'E ended', 'Old ended']],
    ['name', 'desc', ['Young', 'Cat', 'Bee', 'Ant', 'Old ended', 'E ended']],
    ['last', 'asc', ['Young', 'Ant', 'Bee', 'Cat', 'Old ended', 'E ended']],
    ['last', 'desc', ['Cat', 'Ant', 'Bee', 'Young', 'E ended', 'Old ended']],
    ['streak', 'asc', ['Cat', 'Ant', 'Bee', 'Young', 'Old ended', 'E ended']],
    ['streak', 'desc', ['Bee', 'Ant', 'Cat', 'Young', 'E ended', 'Old ended']],
  ])('sorts by %s %s, keeping ended series last and ties by name', (key, direction, expected) => {
    expect(names({ key, direction })).toEqual(expected);
  });

  it('sorts weakest first without an order or with an unknown key, and leaves its input alone', () => {
    const before = ROWS.map((item) => item.name);
    expect(names()).toEqual(names({ key: 'rate', direction: 'asc' }));
    expect(names({ key: 'color', direction: 'sideways' })).toEqual(names({ key: 'rate', direction: 'asc' }));
    expect(ROWS.map((item) => item.name)).toEqual(before);
  });

  it('names its sort keys in column order', () => {
    expect(SORT_KEYS).toEqual(['name', 'last', 'rate', 'streak']);
  });
});

describe('goalWords', () => {
  it('names each measure', () => {
    expect(goalWords({ direction: 'at-least', measure: 'checks', target: 1, unit: null })).toBe('check off');
    expect(goalWords({ direction: 'at-least', measure: 'checks', target: 8, unit: null })).toBe('at least 8 checks');
    expect(goalWords({ direction: 'at-most', measure: 'checks', target: 1, unit: null })).toBe('at most 1 check');
    expect(goalWords({ direction: 'at-least', measure: 'time', target: 12_000, unit: null })).toBe('at least 3 h 20 min');
    expect(goalWords({ direction: 'at-most', measure: 'amount', target: 1600, unit: 'kcal' }, 'en-US')).toBe('at most 1,600 kcal');
    expect(goalWords({ direction: 'at-least', measure: 'reading', target: 70, unit: 'kg' })).toBe('latest value at least 70 kg');
  });
});

describe('mountStats before its first data', () => {
  let screen;

  afterEach(() => {
    screen?.destroy();
    vi.useRealTimers();
    document.body.replaceChildren();
  });

  const task = {
    id: 't1', description: 'Read a page', 'lifecycle-rules': { 'recurrence-unit': 'day', 'recurrence-interval': 1, timezone: 'UTC' },
    'current-occurrence': { occurrence: 3, status: 'in-progress', progress: 1 }, 'last-update-time': '2026-04-01T00:00:00Z',
  };

  /**
   * Mount Stats for a connected session whose occurrence reads answer when the test says so.
   * @param {object} [options] the tasks of the store
   * @returns {{view: HTMLElement, answer: (body: object[]) => void, change: () => void, ready: () => boolean}} the parts
   */
  function mount({ tasks = [task], taskId = null } = {}) {
    const view = document.body.appendChild(document.createElement('div'));
    const replies = [];
    const listeners = new Set();
    const api = { send: () => new Promise((resolve) => replies.push(resolve)) };
    const store = {
      listTasks: async () => tasks,
      getTask: async (id) => tasks.find((item) => item.id === id),
      eventsOfTask: async () => [],
      occurrencesOfTask: async () => series('CF'),
      subscribe: (listener) => {
        listeners.add(listener);
        return () => listeners.delete(listener);
      },
    };
    screen = mountStats(view, { store, session: { state: () => 'connected' }, api, now: () => NOW });
    // The router's first update names the task of a `#/stats/{{task-id}}` route.
    screen.update({ params: taskId ? { taskId } : {} });
    let done = false;
    screen.idle().then(() => {
      done = true;
    });
    return {
      view,
      answer: (body) => replies.splice(0).forEach((resolve) => resolve({ ok: true, body })),
      change: () => listeners.forEach((listener) => listener()),
      ready: () => done,
    };
  }

  const rate = (view) => view.querySelector('.stats-row__rate')?.firstChild.textContent;

  it('draws the rows once the server answered, with no empty state before', async () => {
    vi.useFakeTimers();
    const { view, answer, ready } = mount();
    await vi.advanceTimersByTimeAsync(1000);
    expect(view.querySelector('.empty-state, .stats-row')).toBeNull();
    expect(ready()).toBe(false);
    answer(series('CCCC'));
    await vi.advanceTimersByTimeAsync(0);
    expect(rate(view)).toBe('100%');
    expect(ready()).toBe(true);
  });

  it('draws the local rows after 5 seconds without an answer, and the late reply updates them in place', async () => {
    vi.useFakeTimers();
    const { view, answer, ready } = mount();
    await vi.advanceTimersByTimeAsync(4999);
    expect(ready()).toBe(false);
    await vi.advanceTimersByTimeAsync(1);
    expect(rate(view)).toBe('50%');
    expect(ready()).toBe(true);
    view.querySelector('.stats-row__open').focus();
    answer(series('CCCC'));
    await vi.advanceTimersByTimeAsync(0);
    expect(rate(view)).toBe('100%');
    expect(document.activeElement).toBe(view.querySelector('.stats-row__open'));
  });

  it('is ready within the bound although store changes keep replacing the first read', async () => {
    vi.useFakeTimers();
    const { view, change, ready } = mount();
    await vi.advanceTimersByTimeAsync(3000);
    change();
    await vi.advanceTimersByTimeAsync(2000);
    expect(ready()).toBe(true);
    expect(rate(view)).toBe('50%');
  });

  it('is ready once the empty state shows, when no task repeats', async () => {
    const { view, ready } = mount({ tasks: [] });
    await screen.idle();
    expect(ready()).toBe(true);
    expect(view.querySelector('.empty-state__title').textContent).toBe('No recurring tasks.');
  });

  /** The task with the current occurrence that its own stats screen dates. */
  const started = { ...task, 'current-occurrence': series('CCP')[2] };

  it('is ready once one task\'s stats are drawn, after the server answered', async () => {
    vi.useFakeTimers();
    const { view, answer, ready } = mount({ taskId: 't1', tasks: [started] });
    await vi.advanceTimersByTimeAsync(1000);
    expect(ready()).toBe(false);
    answer([]);
    await vi.advanceTimersByTimeAsync(0);
    expect(ready()).toBe(true);
    expect(view.querySelector('.stats-view__title').textContent).toBe('Read a page');
  });

  it('shows one task within the bound although store changes keep replacing the first read', async () => {
    vi.useFakeTimers();
    const { view, change, ready } = mount({ taskId: 't1', tasks: [started] });
    await vi.advanceTimersByTimeAsync(3000);
    change();
    await vi.advanceTimersByTimeAsync(2000);
    expect(ready()).toBe(true);
    expect(view.querySelector('.stats-view__title').textContent).toBe('Read a page');
  });
});
