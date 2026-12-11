/**
 * Stats of a recurring task: the figures of one task's stats and of the overview, computed from its occurrences (`STAT-1` to `STAT-6`).
 *
 * The functions are pure; they read no store, no browser, and no clock but the `now` they are given, and keep nothing.
 * Only finished periods count (`STAT-2`): a completed period whose window has ended is Completed, a failed one is Failed,
 * and a period closed while still ready or in progress was missed, which counts as Failed.
 * A cancelled period is skipped and breaks nothing. The open period is reported but never counted in rates and averages;
 * it adds to the streak once it is Completed, and a still unfinished one neither adds nor breaks it.
 * Streaks span every finished period; the range limits the rate, the average, the entries, and the periods drawn.
 * See docs/specs/ui-design.md, Stats and Task Stats.
 */

import { recurrenceLabel } from './occurrences.js';
import { formatMeasure, progressOf } from './progress.js';

/** The ranges a user can choose: the last 12 or 30 finished periods, or all of them. */
export const RANGES = Object.freeze([12, 30, 'all']);

/** The range that applies without a choice. */
export const DEFAULT_RANGE = 12;

/** The most periods drawn for the range `all`. */
export const MAX_DRAWN = 90;

/** The finished periods needed before the figures mean anything. */
export const MIN_FINISHED = 2;

/**
 * Sort the occurrences of a task by number and tell the outcome of each period.
 * @param {object[]} occurrences the occurrences
 * @param {Date} now the moment that tells whether a period has ended
 * @returns {{finished: object[], open: object|null}} the finished periods oldest first, and the open period
 */
function classify(occurrences, now) {
  const finished = [];
  let open = null;
  for (const item of [...occurrences].sort((a, b) => a.occurrence - b.occurrence)) {
    if (item.status === 'cancelled') {
      continue;
    }
    const closed = item['close-time'] !== null && item['close-time'] !== undefined;
    const ends = item['due-time'] ? Date.parse(item['due-time']) : null;
    let outcome;
    if (item.status === 'completed') {
      outcome = closed && (ends === null || ends <= now.getTime()) ? 'completed' : 'open';
    }
    else if (item.status === 'failed' || closed) {
      outcome = 'failed';
    }
    else {
      outcome = 'open';
    }
    const period = {
      occurrence: item.occurrence,
      outcome,
      status: item.status,
      progress: progressOf(item).value,
      'start-time': item['start-time'] ?? null,
      'due-time': item['due-time'] ?? null,
      item,
    };
    if (outcome === 'open') {
      open = { ...period, completed: item.status === 'completed' };
    }
    else {
      finished.push(period);
    }
  }
  return { finished, open };
}

/**
 * Measure the current and the best streak of Completed periods.
 * @param {object[]} finished the finished periods, oldest first
 * @param {object|null} open the open period, which adds to the streak once it is Completed
 * @returns {{current: number, best: number}} the streaks
 */
function streaksOf(finished, open) {
  let current = 0;
  let best = 0;
  for (const period of finished) {
    current = period.outcome === 'completed' ? current + 1 : 0;
    best = Math.max(best, current);
  }
  if (open?.completed) {
    current += 1;
    best = Math.max(best, current);
  }
  return { current, best };
}

/**
 * Count the live entries of the given occurrences: `log` events that no `undo-log` event undid.
 * @param {object[]} events the events of the task
 * @param {Set<number>} numbers the occurrence numbers
 * @returns {number} the count
 */
function liveEntries(events, numbers) {
  const undone = new Set(events.filter((event) => event.type === 'undo-log').map((event) => event['target-event-id']));
  return events.filter((event) => event.type === 'log' && numbers.has(event.occurrence) && !undone.has(event.id)).length;
}

/**
 * Compute the stats of a recurring task.
 * @param {object[]} occurrences the occurrences of the task, in any order
 * @param {object} [options] the options
 * @param {Date} [options.now] the moment, the present by default
 * @param {12|30|'all'} [options.range] how many finished periods the rate, average, and entries cover, 12 by default
 * @param {object[]} [options.events] the events of the task, from which the entries are counted
 * @returns {{
 *   range: (12|30|'all'),
 *   periods: object[],
 *   truncated: boolean,
 *   open: object|null,
 *   finished: number,
 *   completed: number,
 *   rate: number|null,
 *   streak: {current: number, best: number},
 *   goal: {direction: string, measure: string, target: number, unit: string|null}|null,
 *   average: number|null,
 *   latest: number|null,
 *   entries: {count: number, perPeriod: number},
 *   enough: boolean
 * }} the stats; `periods` lists the periods of the range oldest first, each with its outcome `completed`, `failed`, or `open`,
 *   and ends with the open period; `rate` is a share from 0 to 1; `latest` holds the value at the latest period end of a latest value goal
 * @throws {RangeError} when the range is not 12, 30, or `all`
 */
export function statsOf(occurrences, { now = new Date(), range = DEFAULT_RANGE, events = [] } = {}) {
  if (!RANGES.includes(range)) {
    throw new RangeError(`Unknown stats range: ${range}`);
  }
  const { finished: every, open } = classify(occurrences, now);
  const finished = range === 'all' ? every : every.slice(-range);
  const completed = finished.filter((period) => period.outcome === 'completed').length;
  const shown = [...finished, ...(open ? [open] : [])];
  const drawn = range === 'all' ? shown.slice(-MAX_DRAWN) : shown;
  const latestPeriod = shown.at(-1) ?? null;
  const goal = latestPeriod ? (({ direction, measure, target, unit }) => ({ direction, measure, target, unit }))(progressOf(latestPeriod.item)) : null;
  const reading = goal?.measure === 'reading';
  const values = finished
    .map((period) => period.progress)
    .filter((value) => (reading ? value !== null : true))
    .map((value) => value ?? 0);
  const count = liveEntries(events, new Set(shown.map((period) => period.occurrence)));
  const strip = (period) => Object.fromEntries(Object.entries(period).filter(([key]) => key !== 'item'));
  return {
    range,
    periods: drawn.map(strip),
    truncated: drawn.length < shown.length,
    open: open ? strip(open) : null,
    finished: finished.length,
    completed,
    rate: finished.length ? completed / finished.length : null,
    streak: streaksOf(every, open),
    goal,
    average: values.length ? values.reduce((sum, value) => sum + value, 0) / values.length : null,
    latest: reading ? finished.at(-1)?.progress ?? null : null,
    entries: { count, perPeriod: shown.length ? count / shown.length : 0 },
    enough: every.length >= MIN_FINISHED,
  };
}

/** The periods of an overview row: the last 12, the open one included, so a strip holds at most 12 dots. */
export const OVERVIEW_PERIODS = 12;

/**
 * Describe a goal in words, such as `at most 1,600 kcal`, `at least 3 h 20 min`, or `check off`.
 * @param {{direction: string, measure: string, target: number, unit: string|null}} goal the goal of a period
 * @param {string} [locale] the locale of the numbers, the user's by default
 * @returns {string} the words
 */
export function goalWords({ direction, measure, target, unit }, locale = undefined) {
  const side = direction === 'at-most' ? 'at most' : 'at least';
  if (measure === 'checks') {
    return target === 1 && direction !== 'at-most' ? 'check off' : `${side} ${target} ${target === 1 ? 'check' : 'checks'}`;
  }
  const value = formatMeasure(measure, target, unit, locale);
  return measure === 'reading' ? `latest value ${side} ${value}` : `${side} ${value}`;
}

/**
 * Compute the overview row of a recurring task: its rate, streak, and strip of the last 12 periods (`STAT-5`).
 * The rate counts the finished periods of the strip, as the dots show them; the streak spans every finished period.
 * A task needs two finished periods before its rate means anything (`enough`).
 * @param {object} task the task, with its rules and current occurrence
 * @param {object[]} occurrences the occurrences of the task, in any order
 * @param {{now?: Date}} [options] the moment, the present by default
 * @returns {{id: string, name: string, rate: number|null, enough: boolean, streak: number, label: string, unit: string, interval: number,
 *   dots: string[], counts: {completed: number, failed: number, open: number}, goal: string|null, endedAt: string|null}} the row;
 *   `dots` lists `completed`, `failed`, and `in-progress`, oldest first; `endedAt` holds the close time of an ended series
 */
export function overviewOf(task, occurrences, { now = new Date() } = {}) {
  const rules = task['lifecycle-rules'];
  const stats = statsOf(occurrences, { now, range: 'all' });
  const strip = stats.periods.slice(-OVERVIEW_PERIODS);
  const finished = strip.filter((period) => period.outcome !== 'open');
  const completed = finished.filter((period) => period.outcome === 'completed').length;
  const open = strip.length - finished.length;
  const current = task['current-occurrence'];
  return {
    id: task.id,
    name: task.description,
    rate: stats.enough && finished.length ? completed / finished.length : null,
    enough: stats.enough,
    streak: stats.streak.current,
    label: recurrenceLabel(rules),
    unit: rules['recurrence-unit'],
    interval: rules['recurrence-interval'] ?? 1,
    dots: strip.map((period) => (period.outcome === 'open' ? 'in-progress' : period.outcome)),
    counts: { completed, failed: finished.length - completed, open },
    goal: stats.goal ? goalWords(stats.goal) : null,
    endedAt: current['close-time'] ?? null,
  };
}

/** The sort keys of the overview, one per column: the description, the completed dots, the rate, and the current streak. */
export const SORT_KEYS = Object.freeze(['name', 'last', 'rate', 'streak']);

/** The value each key sorts by; null marks a row without enough history, which follows the valued rows. */
const SORT_VALUES = Object.freeze({
  name: (row) => row.name,
  last: (row) => row.counts.completed,
  rate: (row) => row.rate,
  streak: (row) => (row.rate === null ? null : row.streak),
});

/**
 * Sort overview rows by a column, in either direction (`STAT-8`); the weakest rate first by default.
 * Ended series stay last under every sort. Under rate and streak, rows without enough history follow the valued rows.
 * Ties go by name, A to Z.
 * @param {object[]} rows the rows of `overviewOf`
 * @param {{key?: string, direction?: string}} [order] a key of `SORT_KEYS` and `asc` or `desc`; unknown values sort by rate, ascending
 * @returns {object[]} the rows in order, as a new array
 */
export function sortOverview(rows, { key = 'rate', direction = 'asc' } = {}) {
  const known = SORT_KEYS.includes(key);
  const value = SORT_VALUES[known ? key : 'rate'];
  const sign = known && direction === 'desc' ? -1 : 1;
  const rank = (row) => (row.endedAt ? 2 : 0) + (value(row) === null ? 1 : 0);
  const compare = (a, b) => (typeof a === 'string' ? a.localeCompare(b) : a - b);
  return [...rows].sort((a, b) => rank(a) - rank(b)
    || (value(a) === null || value(b) === null ? 0 : sign * compare(value(a), value(b)))
    || a.name.localeCompare(b.name));
}
