/**
 * Stats overview: every recurring task with its completion rate, streak, and a strip of its last 12 periods (`STAT-5`).
 *
 * A utility view that the user menu opens at `#/stats`. Rows sort weakest rate first, then rows without enough history,
 * then ended series. A row is one link to its task on the Stats tab, `#/tasks/{{task-id}}?tab=stats`.
 * Cancelled and deleted tasks stay out. The figures derive from the occurrences the app already reads (`STAT-6`):
 * the service route while connected, the local stores in local mode and when the service cannot answer; nothing is stored.
 * See docs/specs/ui-design.md, Stats.
 */

import { fullOccurrence, isRecurring, statusOf } from '../core/occurrences.js';
import { overviewOf, sortOverview } from '../core/stats.js';
import { formatRoute } from '../ui/router.js';
import { make } from '../ui/dom.js';
import { readServerOccurrences } from './task-history.js';
import { spriteIcon } from './task-list.js';

/** How many tasks read their server occurrences at the same time. */
const PARALLEL_READS = 6;

/** Screen strings, for the strings module of TEC-13 to absorb. */
const STRINGS = Object.freeze({
  label: 'Recurring tasks',
  key: 'Key',
  emptyTitle: 'No recurring tasks.',
  emptyText: 'Stats appear here once a task repeats. Set its Recurrence in the task\'s Configuration.',
  openAll: 'Open All tasks',
  completed: ' completed',
  noRate: '–',
  noHistory: 'Not enough history yet.',
  noStreak: 'No streak',
  info: (count) => `${count} recurring ${count === 1 ? 'task' : 'tasks'}, weakest first · the share completed over each one's last 12 periods`,
  names: Object.freeze({ completed: 'Completed', failed: 'Failed', 'in-progress': 'In progress' }),
  ended: (date) => `Ended ${date}`,
  streak: (count, unit) => `${count}-${unit} streak`,
  strip: (count, unit, counts) => `Last ${count} ${count === 1 ? unit : `${unit}s`}: ${counts.completed} completed`
    + `${counts.failed ? `, ${counts.failed} failed` : ''}${counts.open ? `, ${counts.open} open` : ''}`,
});

const endedFormat = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short' });

/**
 * Create a status dot: the status icon of the period outcome.
 * @param {Document} doc the document
 * @param {string} status `completed`, `failed`, or `in-progress`
 * @returns {SVGSVGElement} the dot
 */
function dot(doc, status) {
  const icon = spriteIcon(doc, `status-${status}`, 'icon stats-dot');
  icon.dataset.status = status;
  return icon;
}

/**
 * Create the row of a task.
 * @param {Document} doc the document
 * @param {object} row the overview row
 * @returns {HTMLLIElement} the row
 */
function rowOf(doc, row) {
  const item = make(doc, 'li', 'stats-row');
  const link = make(doc, 'a', 'stats-row__open');
  link.href = `${formatRoute('task', { taskId: row.id })}?tab=stats`;
  const name = make(doc, 'span', 'stats-row__name', row.name);
  const rate = make(doc, 'span', 'stats-row__rate', row.rate === null ? STRINGS.noRate : `${Math.round(row.rate * 100)}%`);
  if (row.rate !== null) {
    rate.append(make(doc, 'span', 'visually-hidden', STRINGS.completed));
  }
  const unit = row.interval === 1 ? row.unit : 'period';
  const meta = make(doc, 'span', 'stats-row__meta');
  const repeat = make(doc, 'span', 'task-row__repeat');
  repeat.append(spriteIcon(doc, 'repeat', 'icon icon--sm'), doc.createTextNode(row.label));
  const rest = [row.goal, row.endedAt ? STRINGS.ended(endedFormat.format(new Date(row.endedAt))) : null].filter(Boolean);
  // The repeat group and the goal text are flex items of one row that start at the same top, so their first lines align;
  // the space between them is not drawn but keeps the text readable.
  meta.append(repeat, ...(rest.length ? [doc.createTextNode(' '), make(doc, 'span', 'stats-row__goal', rest.map((part) => `· ${part}`).join(' '))] : []));
  let streakText = STRINGS.noStreak;
  if (!row.enough) {
    streakText = STRINGS.noHistory;
  }
  else if (row.streak > 0) {
    streakText = STRINGS.streak(row.streak, unit);
  }
  const streak = make(doc, 'span', 'stats-row__streak', streakText);
  const dots = make(doc, 'span', 'stats-dots');
  dots.setAttribute('role', 'img');
  dots.setAttribute('aria-label', STRINGS.strip(row.dots.length, unit, row.counts));
  dots.append(...row.dots.map((status) => dot(doc, status)));
  link.append(name, rate, meta, streak, dots);
  item.append(link);
  return item;
}

/**
 * Mount the Stats overview into a view element.
 * @param {HTMLElement} view the view element
 * @param {object} options the options
 * @param {object} options.store the store facade
 * @param {object} [options.session] the session; connected sessions read occurrences from the service
 * @param {{send: Function}} [options.api] the API client
 * @param {() => Date} [options.now] the clock
 * @returns {{update: () => void, idle: () => Promise<void>, destroy: () => void}} the controller
 */
export function mountStats(view, { store, session = null, api = null, now = () => new Date() }) {
  const doc = view.ownerDocument;
  const root = make(doc, 'div', 'stats-view');
  view.append(root);
  const recorded = new Map();
  let pending = null;
  let reading = 0;

  /**
   * Read the occurrences of a task from the service while connected, or from the local stores.
   * @param {object} task the task
   * @returns {Promise<object[]>} the occurrences
   */
  async function occurrencesOf(task) {
    if (api && session?.state?.() === 'connected') {
      const current = task['current-occurrence'];
      const key = JSON.stringify([task['last-update-time'], current.occurrence, current.status, current.progress]);
      if (recorded.get(task.id)?.key !== key) {
        const items = await readServerOccurrences(api, task.id);
        recorded.set(task.id, { key, items: items?.map(fullOccurrence) ?? null });
      }
      const kept = recorded.get(task.id).items;
      if (kept) {
        return kept;
      }
    }
    return store.occurrencesOfTask(task.id);
  }

  /**
   * Draw the rows, or the empty state.
   * @param {object[]} rows the sorted overview rows
   */
  function draw(rows) {
    if (rows.length === 0) {
      const empty = make(doc, 'div', 'empty-state');
      const actions = make(doc, 'div', 'empty-state__actions');
      const open = make(doc, 'a', 'button button--quiet', STRINGS.openAll);
      open.href = formatRoute('tasks');
      actions.append(open);
      empty.append(spriteIcon(doc, 'stats', 'icon empty-state__icon'), make(doc, 'p', 'empty-state__title', STRINGS.emptyTitle),
        make(doc, 'p', 'empty-state__text', STRINGS.emptyText), actions);
      root.replaceChildren(empty);
      return;
    }
    const info = make(doc, 'div', 'info-line');
    info.append(make(doc, 'p', 'info-line__text', STRINGS.info(rows.length)));
    const key = make(doc, 'ul', 'stats-legend__items');
    key.setAttribute('aria-label', STRINGS.key);
    for (const status of ['completed', 'failed', 'in-progress']) {
      const item = make(doc, 'li', 'stats-legend__item');
      item.append(dot(doc, status), doc.createTextNode(STRINGS.names[status]));
      key.append(item);
    }
    const list = make(doc, 'ul', 'stats-rows');
    list.setAttribute('aria-label', STRINGS.label);
    list.append(...rows.map((row) => rowOf(doc, row)));
    root.replaceChildren(info, key, list);
  }

  /**
   * Read the recurring tasks and their occurrences, then draw; a newer read replaces an older one.
   * @returns {Promise<void>} resolves once drawn
   */
  async function load() {
    const mine = ++reading;
    const tasks = (await store.listTasks()).filter((task) => isRecurring(task['lifecycle-rules']) && statusOf(task) !== 'cancelled');
    // Forget the server reads of tasks that left the overview, such as deleted ones.
    const shown = new Set(tasks.map((task) => task.id));
    [...recorded.keys()].filter((id) => !shown.has(id)).forEach((id) => recorded.delete(id));
    const rows = [];
    for (let at = 0; at < tasks.length; at += PARALLEL_READS) {
      const batch = tasks.slice(at, at + PARALLEL_READS);
      const found = await Promise.all(batch.map((task) => occurrencesOf(task)));
      batch.forEach((task, index) => rows.push(overviewOf(task, found[index], { now: now() })));
    }
    if (mine === reading) {
      draw(sortOverview(rows));
    }
  }

  /**
   * Read and draw once per burst of changes.
   * @returns {Promise<void>} resolves once drawn
   */
  function refresh() {
    pending ??= Promise.resolve().then(() => {
      pending = null;
      return load();
    }).catch((error) => {
      (error?.name === 'InvalidStateError' ? console.warn : console.error)('Stats failed to render:', error);
    });
    return pending;
  }

  const unsubscribe = store.subscribe(refresh);
  const first = refresh();

  return {
    /** Follow a route of this view; Stats has no sub-routes. */
    update() {},

    /**
     * Wait for the first render.
     * @returns {Promise<void>} resolves once the first data rendered
     */
    idle: () => first,

    /** Stop following the store. */
    destroy() {
      unsubscribe();
      reading += 1;
    },
  };
}
