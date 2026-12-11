/**
 * Stats view: every recurring task with its completion rate, streak, and a strip of its last 12 periods (`STAT-5`),
 * and the stats of one task (`STAT-7`).
 *
 * A utility view that the user menu opens at `#/stats`. Rows sort weakest rate first, then rows without enough history,
 * then ended series. A search field filters them by description. A row is one link to `#/stats/{{task-id}}`, which shows
 * the range, tiles, and chart or table of task-stats.js; a period there opens the editor on Status.
 * Either screen shows once, after the server reads or `SERVER_WAIT`; a later reply updates it in place.
 * Cancelled and deleted tasks stay out. The figures derive from the occurrences the app already reads (`STAT-6`):
 * the service route while connected, the local stores in local mode and when the service cannot answer; nothing is stored.
 * See docs/specs/ui-design.md, Stats.
 */

import { fullOccurrence, isRecurring, statusOf } from '../core/occurrences.js';
import { FIND_MAX_LENGTH, foldText } from '../core/list-find.js';
import { overviewOf, sortOverview } from '../core/stats.js';
import { formatRoute } from '../ui/router.js';
import { make, within } from '../ui/dom.js';
import { renderLinks } from '../ui/markdown.js';
import { readServerOccurrences } from './task-history.js';
import { spriteIcon } from './task-list.js';
import { createTaskStats } from './task-stats.js';

/** How many tasks read their server occurrences at the same time. */
const PARALLEL_READS = 6;

/** Screen strings, for the strings module of TEC-13 to absorb. */
const STRINGS = Object.freeze({
  label: 'Recurring tasks',
  key: 'Key',
  emptyTitle: 'No recurring tasks.',
  emptyText: 'Stats appear here once a task repeats. Set its Recurrence in the task\'s Configuration.',
  openAll: 'Open All tasks',
  find: 'Search recurring tasks',
  noMatch: 'No matching tasks.',
  back: 'All recurring tasks',
  openTask: 'Open task',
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
 * Tell whether a task has stats in this view.
 * @param {object|null|undefined} task the task
 * @returns {boolean} true for a recurring task that is neither cancelled nor deleted
 */
function hasStats(task) {
  return Boolean(task) && !task['deletion-time'] && isRecurring(task['lifecycle-rules']) && statusOf(task) !== 'cancelled';
}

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
  link.href = formatRoute('stats-task', { taskId: row.id });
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
 * Mount the Stats view into a view element: the overview, or the stats of the task that the route names.
 * @param {HTMLElement} view the view element
 * @param {object} options the options
 * @param {object} options.store the store facade
 * @param {object} [options.session] the session; connected sessions read occurrences from the service
 * @param {{send: Function}} [options.api] the API client
 * @param {() => Date} [options.now] the clock
 * @param {{find?: string}} [options.memory] keeps the search text of the overview for the session
 * @param {(hash: string, settings?: {replace?: boolean}) => void} [options.navigate] opens a route
 * @returns {{update: (route: object) => void, idle: () => Promise<void>, destroy: () => void}} the controller
 */
export function mountStats(view, { store, session = null, api = null, now = () => new Date(), memory = {}, navigate = () => {} }) {
  const doc = view.ownerDocument;
  const root = make(doc, 'div', 'stats-view');
  view.append(root);
  const recorded = new Map();
  let pending = null;
  let reading = 0;
  let drawn = false;
  let destroyed = false;
  let settleFirst;
  const first = new Promise((resolve) => {
    settleFirst = resolve;
  });
  /** The task of a `#/stats/{{task-id}}` route, or null on the overview. */
  let taskId = null;
  let task = null;
  let taskStats = null;
  /** The rows of the overview, each with its folded description. */
  let entries = [];

  // The search field outlives the redraws, so it keeps its focus and text while the rows follow the store.
  const find = make(doc, 'input', 'field__control stats-view__find');
  Object.assign(find, { type: 'search', placeholder: STRINGS.find, maxLength: FIND_MAX_LENGTH, autocomplete: 'off', spellcheck: false, value: memory.find ?? '' });
  find.setAttribute('aria-label', STRINGS.find);
  find.dataset.shortcut = 'search';
  const body = make(doc, 'div', 'stats-view__body');
  const list = make(doc, 'ul', 'stats-rows');
  list.setAttribute('aria-label', STRINGS.label);
  const noMatch = make(doc, 'p', 'stats-view__nomatch', STRINGS.noMatch);
  noMatch.setAttribute('role', 'status');

  /** Show the rows whose description contains the typed text, or the line that none does. */
  function showMatches() {
    const needle = foldText(find.value.trim());
    const matching = entries.filter((entry) => entry.text.includes(needle));
    list.replaceChildren(...matching.map((entry) => entry.item));
    list.hidden = matching.length === 0;
    noMatch.hidden = matching.length > 0;
  }
  find.addEventListener('input', () => {
    memory.find = find.value;
    showMatches();
  });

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
    if (!body.isConnected) {
      root.replaceChildren(find, body);
    }
    find.hidden = rows.length === 0;
    if (rows.length === 0) {
      const empty = make(doc, 'div', 'empty-state');
      const actions = make(doc, 'div', 'empty-state__actions');
      const open = make(doc, 'a', 'button button--quiet', STRINGS.openAll);
      open.href = formatRoute('tasks');
      actions.append(open);
      empty.append(spriteIcon(doc, 'stats', 'icon empty-state__icon'), make(doc, 'p', 'empty-state__title', STRINGS.emptyTitle),
        make(doc, 'p', 'empty-state__text', STRINGS.emptyText), actions);
      body.replaceChildren(empty);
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
    entries = rows.map((row) => ({ text: foldText(row.name), item: rowOf(doc, row) }));
    showMatches();
    body.replaceChildren(info, key, list, noMatch);
  }

  /**
   * Build the screen of one task: the way back, the description with Open task, and its stats.
   * @returns {{title: HTMLElement, stats: ReturnType<typeof createTaskStats>}} the parts that change
   */
  function buildTask() {
    const back = make(doc, 'a', 'stats-view__back');
    back.href = formatRoute('stats');
    back.append(spriteIcon(doc, 'back', 'icon icon--sm'), STRINGS.back);
    const head = make(doc, 'div', 'stats-view__head');
    const title = make(doc, 'h2', 'stats-view__title');
    const open = make(doc, 'a', 'stats-view__open', STRINGS.openTask);
    open.href = formatRoute('task', { taskId });
    head.append(title, open);
    const stats = createTaskStats({
      document: doc, store, taskId, api, session,
      dayOptions: () => ({ timeZone: task?.['lifecycle-rules']?.timezone, now: now() }),
      task: () => task,
      onOpenPeriod: (occurrence) => navigate(`${formatRoute('task', { taskId })}?period=${occurrence.occurrence}`),
    });
    root.classList.add('stats-view--task');
    root.replaceChildren(back, head, stats.element);
    return { title, stats };
  }

  /**
   * Read the task of the route and show its stats; a task without stats leads to the overview.
   * @returns {Promise<void>} resolves once drawn
   */
  async function loadTask() {
    const mine = ++reading;
    const next = await store.getTask(taskId);
    if (mine !== reading) {
      return;
    }
    if (!hasStats(next)) {
      navigate(formatRoute('stats'), { replace: true });
      settleFirst();
      return;
    }
    task = next;
    const shown = Boolean(taskStats);
    taskStats ??= buildTask();
    taskStats.title.replaceChildren(...renderLinks(task.description, doc));
    await (shown ? taskStats.stats.refresh() : taskStats.stats.load());
    settleFirst();
  }

  /**
   * Read the occurrences of the tasks, `PARALLEL_READS` at a time.
   * @param {object[]} tasks the tasks
   * @param {(task: object) => Promise<object[]>} read reads the occurrences of one task
   * @returns {Promise<object[][]>} the occurrences by task
   */
  async function readAll(tasks, read) {
    const found = [];
    for (let at = 0; at < tasks.length; at += PARALLEL_READS) {
      found.push(...await Promise.all(tasks.slice(at, at + PARALLEL_READS).map(read)));
    }
    return found;
  }

  /**
   * Draw the rows of the tasks and their occurrences, keeping the focus on the same row.
   * @param {object[]} tasks the tasks
   * @param {object[][]} found the occurrences by task
   */
  function show(tasks, found) {
    const focused = root.contains(doc.activeElement) ? doc.activeElement.getAttribute('href') : null;
    draw(sortOverview(tasks.map((task, index) => overviewOf(task, found[index], { now: now() }))));
    if (focused) {
      [...root.querySelectorAll('a')].find((link) => link.getAttribute('href') === focused)?.focus();
    }
    drawn = true;
    settleFirst();
  }

  /**
   * Read the recurring tasks and their occurrences, then draw; a newer read replaces an older one.
   * @returns {Promise<void>} resolves once drawn
   */
  async function loadOverview() {
    const mine = ++reading;
    const tasks = (await store.listTasks()).filter(hasStats);
    // Forget the server reads of tasks that left the overview, such as deleted ones.
    const shown = new Set(tasks.map((task) => task.id));
    [...recorded.keys()].filter((id) => !shown.has(id)).forEach((id) => recorded.delete(id));
    // Until the first draw, a replaced read still draws, so repeated store changes cannot keep the view blank.
    const wanted = () => !destroyed && (mine === reading || !drawn);
    let answered = false;
    let found = await within(readAll(tasks, occurrencesOf), (late) => {
      if (wanted()) {
        answered = true;
        show(tasks, late);
      }
    });
    if (!found) {
      // The server is slow: show the local data; the callback above updates it once the reply arrives.
      found = await readAll(tasks, (task) => store.occurrencesOfTask(task.id));
    }
    if (!answered && wanted()) {
      show(tasks, found);
    }
  }

  /**
   * Read and draw once per burst of changes.
   * @returns {Promise<void>} resolves once drawn
   */
  function refresh() {
    pending ??= Promise.resolve().then(() => {
      pending = null;
      return taskId ? loadTask() : loadOverview();
    }).catch((error) => {
      (error?.name === 'InvalidStateError' ? console.warn : console.error)('Stats failed to render:', error);
      settleFirst();
    });
    return pending;
  }

  const unsubscribe = store.subscribe(refresh);
  // The read starts a microtask later, after the router's first `update` has named the task.
  refresh();

  return {
    /**
     * Follow the route that mounted the view; each screen of Stats mounts its own.
     * @param {object} route the route, from the router
     */
    update(route) {
      taskId = route.params.taskId ?? null;
    },

    /**
     * Wait for the first render.
     * @returns {Promise<void>} resolves once the first data rendered
     */
    idle: () => first,

    /** Stop following the store. */
    destroy() {
      unsubscribe();
      destroyed = true;
    },
  };
}
