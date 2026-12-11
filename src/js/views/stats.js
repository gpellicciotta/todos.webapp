/**
 * Stats view: every recurring task with its completion rate, streak, and a strip of its last 12 periods (`STAT-5`),
 * and the stats of one task (`STAT-7`).
 *
 * A utility view that the user menu opens at `#/stats`. Rows sort weakest rate first by default, and by any column in
 * either direction (`STAT-8`): column headers from 40rem of list width, and the Stats actions menu of the top bar below it.
 * Ended series stay last. A search field filters the rows by description. A row is one link to `#/stats/{{task-id}}`, which shows
 * the range, tiles, and chart or table of task-stats.js; a period there opens the editor on Status.
 * The close button and Escape are the one way out of a task's stats: back to the editor that opened them, named by the
 * `back` query, or else to the overview. The overview closes by the utility view exit.
 * Either screen shows once, after the server reads or `SERVER_WAIT`; a later reply updates it in place.
 * Cancelled and deleted tasks stay out. The figures derive from the occurrences the app already reads (`STAT-6`):
 * the service route while connected, the local stores in local mode and when the service cannot answer; nothing is stored.
 * See docs/specs/ui-design.md, Stats.
 */

import { fullOccurrence, isRecurring, statusOf } from '../core/occurrences.js';
import { attachMenu } from '../../vendor/design/js/menu.js';
import { FIND_MAX_LENGTH, foldText } from '../core/list-find.js';
import { overviewOf, SORT_KEYS, sortOverview } from '../core/stats.js';
import { formatRoute, parseRoute } from '../ui/router.js';
import { make, within } from '../ui/dom.js';
import { bone, textBone } from '../ui/skeleton.js';
import { attachViewActions } from '../ui/view-actions.js';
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
  close: 'Close Stats',
  backToStats: 'Back to Stats',
  backToTask: 'Back to the task',
  completed: ' completed',
  noRate: '–',
  noHistory: 'Not enough history yet.',
  noStreak: 'No streak',
  info: (count, order) => `${count} recurring ${count === 1 ? 'task' : 'tasks'}, ${order} · the share completed over each one's last 12 periods`,
  sortBy: 'Sort by',
  columns: Object.freeze({ name: 'Task', last: 'Last 12', rate: 'Completion rate', streak: 'Streak' }),
  sorted: Object.freeze({ asc: ', sorted ascending', desc: ', sorted descending' }),
  actions: 'Stats actions',
  order: 'Order',
  orders: Object.freeze({
    name: { asc: 'by name, A to Z', desc: 'by name, Z to A' },
    last: { asc: 'fewest completed first', desc: 'most completed first' },
    rate: { asc: 'weakest first', desc: 'strongest first' },
    streak: { asc: 'shortest streak first', desc: 'longest streak first' },
  }),
  names: Object.freeze({ completed: 'Completed', failed: 'Failed', 'in-progress': 'In progress' }),
  ended: (date) => `Ended ${date}`,
  streak: (count, unit) => `${count}-${unit} streak`,
  strip: (count, unit, counts) => `Last ${count} ${count === 1 ? unit : `${unit}s`}: ${counts.completed} completed`
    + `${counts.failed ? `, ${counts.failed} failed` : ''}${counts.open ? `, ${counts.open} open` : ''}`,
});

const endedFormat = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short' });

/** The default order of the overview: the weakest rate first. */
const DEFAULT_ORDER = Object.freeze({ key: 'rate', direction: 'asc' });

/** The columns whose values end at their column's end, so the arrow of their header goes before the words. */
const END_COLUMNS = new Set(['rate', 'streak']);

/**
 * Read a kept order, or the default one.
 * @param {unknown} order the order kept for the session
 * @returns {{key: string, direction: string}} a valid order
 */
function validOrder(order) {
  return SORT_KEYS.includes(order?.key) && ['asc', 'desc'].includes(order?.direction) ? { key: order.key, direction: order.direction } : { ...DEFAULT_ORDER };
}

/**
 * Create the arrow of the active header; it points down, and CSS turns it up for ascending.
 * @param {Document} doc the document
 * @returns {SVGSVGElement} the arrow
 */
function arrow(doc) {
  return spriteIcon(doc, 'arrow-down', 'icon icon--sm stats-head__arrow');
}

/**
 * Write an order in words that open a menu item, such as `Weakest first`.
 * @param {string} words the words of the info line, such as `weakest first`
 * @returns {string} the words with a capital first letter
 */
function capitalized(words) {
  return `${words[0].toUpperCase()}${words.slice(1)}`;
}

/**
 * Tell whether a task has stats in this view.
 * @param {object|null|undefined} task the task
 * @returns {boolean} true for a recurring task that is neither cancelled nor deleted
 */
function hasStats(task) {
  return Boolean(task) && !task['deletion-time'] && isRecurring(task['lifecycle-rules']) && statusOf(task) !== 'cancelled';
}

/**
 * Read the task editor that opened a task's stats, from the `back` query of `#/stats/{{task-id}}`.
 * @param {object|null} route the route, from the router
 * @returns {object|null} the editor route of the same task, or null when the stats opened another way
 */
function opener(route) {
  if (route?.name !== 'stats-task') {
    return null;
  }
  const back = new URLSearchParams(route.query ?? '').get('back');
  const editor = back ? parseRoute(back) : null;
  return editor?.editor === 'task' && editor.params.taskId === route.params.taskId ? editor : null;
}

/**
 * Tell where the close button and Escape lead from a screen of Stats.
 * @param {object|null} route the route, from the router
 * @returns {string|null} the editor that opened a task's stats, on History with focus on Stats, or the overview;
 *   null on the overview and outside Stats, which leave by the utility view exit
 */
export function statsExit(route) {
  if (route?.name !== 'stats-task') {
    return null;
  }
  const editor = opener(route);
  return editor ? `${formatRoute(editor.name, editor.params)}?tab=history&focus=stats` : formatRoute('stats');
}

/**
 * Name the close button of a screen of Stats for where it leads.
 * @param {object|null} route the route, from the router
 * @returns {string} `Close Stats` on the overview, `Back to the task` or `Back to Stats` on a task's stats
 */
export function statsCloseName(route) {
  if (route?.name !== 'stats-task') {
    return STRINGS.close;
  }
  return opener(route) ? STRINGS.backToTask : STRINGS.backToStats;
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
 * @param {{find?: string, order?: {key: string, direction: string}}} [options.memory] keeps the search text and the order of the overview
 *   for the session
 * @param {(hash: string, settings?: {replace?: boolean}) => void} [options.navigate] opens a route
 * @param {HTMLElement|null} [options.actionsSlot] the top bar slot of the Stats actions button, which sorts a narrow list
 * @returns {{update: (route: object) => void, idle: () => Promise<void>, destroy: () => void}} the controller
 */
/**
 * Build the frame of the Stats loading skeleton: the search field, the info line, the key, and the column headers.
 * Each placeholder takes the room of the part it stands for, so the first placeholder row lands on the first real row.
 * The info line assumes one task in the default order; another count or order may wrap it differently.
 * @param {Document} doc the document
 * @returns {{root: HTMLElement, rows: HTMLElement}} the frame, and the element that takes the placeholder rows
 */
export function statsSkeleton(doc) {
  const root = bone(doc, 'div', 'stats-view', ['skeleton__block']);
  const info = bone(doc, 'div', 'info-line');
  const text = bone(doc, 'p', 'info-line__text');
  text.append(textBone(doc, STRINGS.info(1, STRINGS.orders[DEFAULT_ORDER.key][DEFAULT_ORDER.direction])));
  info.append(text);
  const key = bone(doc, 'ul', 'stats-legend__items');
  for (const status of ['completed', 'failed', 'in-progress']) {
    const item = bone(doc, 'li', 'stats-legend__item', ['skeleton__dot skeleton__dot--key']);
    item.append(textBone(doc, STRINGS.names[status]));
    key.append(item);
  }
  // The column headers show on wide screens only, as the real ones do.
  const rows = bone(doc, 'div', 'stats-view__rows');
  const head = bone(doc, 'div', 'stats-head');
  head.append(bone(doc, 'span', 'skeleton__cell', ['skeleton__line']));
  rows.append(head);
  root.append(info, key, rows);
  return { root, rows };
}

export function mountStats(view, { store, session = null, api = null, now = () => new Date(), memory = {}, navigate = () => {}, actionsSlot = null }) {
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
  /** The overview rows as read, before sorting. */
  let rows = [];
  let order = validOrder(memory.order);

  // The search field outlives the redraws, so it keeps its focus and text while the rows follow the store.
  const find = make(doc, 'input', 'field__control stats-view__find');
  Object.assign(find, { type: 'search', placeholder: STRINGS.find, maxLength: FIND_MAX_LENGTH, autocomplete: 'off', spellcheck: false, value: memory.find ?? '' });
  find.setAttribute('aria-label', STRINGS.find);
  find.dataset.shortcut = 'search';
  const body = make(doc, 'div', 'stats-view__body');

  // The sort controls outlive the redraws too, so a header keeps its focus.
  // A narrow list has no headers, so the Stats actions menu sorts it: one radio group for the key, one for the order.
  const header = make(doc, 'div', 'view-header');
  const more = make(doc, 'button', 'icon-button view-header__more');
  more.type = 'button';
  const menu = make(doc, 'div', 'menu stats-menu');
  menu.id = 'stats-actions';
  menu.hidden = true;
  /**
   * Create a radio item of the menu.
   * @param {Record<string, string>} data the key or the direction it chooses
   * @param {string} [text] the words of the item
   * @returns {HTMLButtonElement} the item
   */
  const radio = (data, text = '') => {
    const item = make(doc, 'button', 'menu__item');
    item.type = 'button';
    item.setAttribute('role', 'menuitemradio');
    Object.assign(item.dataset, data);
    item.append(spriteIcon(doc, 'check', 'icon menu__check'), make(doc, 'span', 'stats-menu__label', text));
    return item;
  };
  /**
   * Create a radio group of the menu, with its visible heading.
   * @param {string} label the name of the group
   * @param {HTMLElement[]} items the radio items
   * @returns {HTMLElement} the group
   */
  const group = (label, items) => {
    const box = make(doc, 'div', 'stats-menu__group');
    box.setAttribute('role', 'group');
    box.setAttribute('aria-label', label);
    const heading = make(doc, 'p', 'stats-menu__heading', label);
    heading.setAttribute('aria-hidden', 'true');
    box.append(heading, ...items);
    return box;
  };
  const keyItems = SORT_KEYS.map((key) => radio({ key }, STRINGS.columns[key]));
  const directionItems = ['asc', 'desc'].map((direction) => radio({ direction }));
  const separator = make(doc, 'div', 'menu__separator');
  separator.setAttribute('role', 'separator');
  menu.append(group(STRINGS.sortBy, keyItems), separator, group(STRINGS.order, directionItems));
  header.append(more, menu);
  const menuBehavior = attachMenu(more, menu, {
    align: 'end',
    // A new key starts ascending; the checked key keeps its order.
    onSelect: (item) => sortBy(item.dataset.key
      ? { key: item.dataset.key, direction: item.dataset.key === order.key ? order.direction : 'asc' }
      : { key: order.key, direction: item.dataset.direction }),
  });
  const actions = attachViewActions(actionsSlot, {
    header, more, menu, headerLabel: STRINGS.actions, slotLabel: () => STRINGS.actions, close: () => menuBehavior.close(),
  });
  actions.setVisible(false);
  /** Whether the list is narrower than 40rem, so it shows no headers; the CSS container query draws the same line. */
  let narrow = true;
  const columns = make(doc, 'div', 'stats-head');
  columns.setAttribute('role', 'group');
  columns.setAttribute('aria-label', STRINGS.sortBy);
  const headers = SORT_KEYS.map((key) => {
    const button = make(doc, 'button', 'stats-head__button');
    button.type = 'button';
    button.dataset.key = key;
    return button;
  });
  columns.append(...headers);
  const table = make(doc, 'div', 'stats-view__rows');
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

  /** Show the Stats actions button while a narrow overview lists rows; wide lists sort by their headers alone. */
  function placeActions() {
    actions.setVisible(narrow && !taskId && body.isConnected && rows.length > 0);
  }
  const Observer = doc.defaultView?.ResizeObserver;
  const observer = Observer ? new Observer(([entry]) => {
    const width = entry.contentRect.width;
    // A hidden view measures 0 and keeps the last answer.
    if (width > 0) {
      narrow = width < 40 * (Number.parseFloat(doc.defaultView.getComputedStyle(doc.documentElement).fontSize) || 16);
      placeActions();
    }
  }) : null;
  observer?.observe(root);

  /** Show the order on the menu and the headers; the active header holds the arrow. */
  function showOrder() {
    for (const item of keyItems) {
      item.setAttribute('aria-checked', String(item.dataset.key === order.key));
    }
    for (const item of directionItems) {
      item.setAttribute('aria-checked', String(item.dataset.direction === order.direction));
      item.lastChild.textContent = capitalized(STRINGS.orders[order.key][item.dataset.direction]);
    }
    for (const button of headers) {
      const { key } = button.dataset;
      const words = make(doc, 'span', '', STRINGS.columns[key]);
      if (key !== order.key) {
        delete button.dataset.direction;
        button.removeAttribute('aria-label');
        button.replaceChildren(words);
        continue;
      }
      button.dataset.direction = order.direction;
      // The name starts with the visible words; hidden text would join them with a stray space before the comma.
      button.setAttribute('aria-label', `${STRINGS.columns[key]}${STRINGS.sorted[order.direction]}`);
      button.replaceChildren(...(END_COLUMNS.has(key) ? [arrow(doc), words] : [words, arrow(doc)]));
    }
  }

  /**
   * Sort by a column: a new key starts ascending, and the active key reverses; the order lasts for the session.
   * @param {{key: string, direction: string}} next the order
   */
  function sortBy(next) {
    order = validOrder(next);
    memory.order = { ...order };
    showOrder();
    draw(rows);
  }
  for (const button of headers) {
    button.addEventListener('click', () => {
      const { key } = button.dataset;
      sortBy({ key, direction: key === order.key && order.direction === 'asc' ? 'desc' : 'asc' });
    });
  }
  showOrder();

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
   * Draw the rows in the chosen order, or the empty state.
   * @param {object[]} read the overview rows, in any order
   */
  function draw(read) {
    rows = read;
    if (!body.isConnected) {
      root.replaceChildren(find, body, table);
      table.replaceChildren(header, columns, list, noMatch);
    }
    find.hidden = rows.length === 0;
    table.hidden = rows.length === 0;
    if (rows.length === 0) {
      const empty = make(doc, 'div', 'empty-state');
      const actions = make(doc, 'div', 'empty-state__actions');
      const open = make(doc, 'a', 'button button--quiet', STRINGS.openAll);
      open.href = formatRoute('tasks');
      actions.append(open);
      empty.append(spriteIcon(doc, 'stats', 'icon empty-state__icon'), make(doc, 'p', 'empty-state__title', STRINGS.emptyTitle),
        make(doc, 'p', 'empty-state__text', STRINGS.emptyText), actions);
      body.replaceChildren(empty);
      placeActions();
      return;
    }
    const info = make(doc, 'div', 'info-line');
    info.append(make(doc, 'p', 'info-line__text', STRINGS.info(rows.length, STRINGS.orders[order.key][order.direction])));
    const key = make(doc, 'ul', 'stats-legend__items');
    key.setAttribute('aria-label', STRINGS.key);
    for (const status of ['completed', 'failed', 'in-progress']) {
      const item = make(doc, 'li', 'stats-legend__item');
      item.append(dot(doc, status), doc.createTextNode(STRINGS.names[status]));
      key.append(item);
    }
    entries = sortOverview(rows, order).map((row) => ({ text: foldText(row.name), item: rowOf(doc, row) }));
    showMatches();
    body.replaceChildren(info, key);
    placeActions();
  }

  /**
   * Build the screen of one task: the description, then its stats; the close button of the view is its one way out.
   * @returns {{title: HTMLElement, stats: ReturnType<typeof createTaskStats>}} the parts that change
   */
  function buildTask() {
    const title = make(doc, 'h2', 'stats-view__title');
    const stats = createTaskStats({
      document: doc, store, taskId, api, session,
      dayOptions: () => ({ timeZone: task?.['lifecycle-rules']?.timezone, now: now() }),
      task: () => task,
      onOpenPeriod: (occurrence) => navigate(`${formatRoute('task', { taskId })}?period=${occurrence.occurrence}`),
    });
    root.classList.add('stats-view--task');
    root.replaceChildren(title, stats.element);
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
    draw(tasks.map((task, index) => overviewOf(task, found[index], { now: now() })));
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
      observer?.disconnect();
      menuBehavior.destroy();
      actions.destroy();
      destroyed = true;
    },
  };
}
