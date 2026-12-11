/**
 * Task history: the occurrences of one task in a date range, newest first, inside the task editor.
 *
 * The history loads once the editor asks for it, as its History tab first shows, and again on Refresh.
 * Refresh ends the summary, after any actions the editor adds, such as Stats on a recurring task.
 * A summary counts local records; a From and To date filter selects the occurrences whose period overlaps the range,
 * and the list pages 20 at a time. Each occurrence folds, the newest open: its summary shows a status icon, its number,
 * its period, its progress, and its counts; open, it lists its rule changes, its live entries, and its notes,
 * with a quiet Edit entries button beside its first group title (hidden for viewers and deleted tasks) that opens Status at that period.
 * Each record takes a time line, with its author after the time, and its contents indented below.
 * While connected it reads the server routes `GET /api/tasks/{{task-id}}/occurrences` and `/events` page by page,
 * since the change feed carries neither; in local mode, or when the server cannot answer, it reads the local stores.
 * Notes come from the local store, which the change feed fills, and follow note changes without a refresh (`NOT-6`).
 * Raw task events belong to the admin console. See docs/specs/ui-design.md, Task Editor.
 */

import { entryWords, formatMeasure, progressOf, trackOf } from '../core/progress.js';
import { isValidTimezone } from '../core/periods.js';
import { renderNote as renderNoteMarkdown } from '../ui/markdown.js';
import { editorDay, editorTime } from './editor-day.js';
import { periodDays as daysOf, recordAuthor, recordItem } from './records.js';
import { countWords, make as el, STATUS_LABELS } from './task-list.js';

/** History strings, for the strings module of TEC-13 to absorb. */
const STRINGS = Object.freeze({
  loading: 'Loading the history…', occurrences: 'Occurrences', none: 'Nothing yet.', local: 'Showing the history kept on this device.',
  failed: 'The history could not be loaded.', more: 'Load more occurrences', missed: 'Missed', partly: 'Partly done', notOnTrack: ', not on track',
  from: 'from ', notesOf: 'Notes of occurrence ', you: 'You', collaborator: 'Collaborator', formerMember: 'Former member', max: 'max ', atLeast: 'at least ',
  changes: 'Changes', entries: 'Entries', notes: 'Notes', cancelled: 'Cancelled', reopened: 'Reopened', none2: 'none',
  editEntries: 'Edit entries', editEntriesOf: 'Edit entries of occurrence #',
});

/** How many occurrences the history shows at first, and how many each Load more adds. */
const PAGE_SIZE = 20;

/** The event types that an occurrence lists as changes. */
const CHANGE_TYPES = Object.freeze(['edit-lifecycle-rules', 'cancel', 'reopen']);

/** The goal fields, which a change names together as the goal. */
const GOAL_FIELDS = Object.freeze(['goal-direction', 'goal-measure', 'goal-target', 'goal-unit']);

/** How a change names the other rule fields and their values. */
const RULE_LABELS = Object.freeze({
  'recurrence-unit': 'Recurrence', 'recurrence-interval': 'Every', 'recurrence-end-date': 'Ends on', 'recurrence-end-count': 'Ends after',
  timezone: 'Timezone', 'due-time': 'Due', 'start-time': 'Starts', 'overdue-handling': 'When overdue',
});
const RULE_VALUES = Object.freeze({
  'recurrence-unit': { day: 'Day', week: 'Week', month: 'Month', year: 'Year' },
  'overdue-handling': { keep: 'Keep open', fail: 'Fail', cancel: 'Cancel' },
});

/**
 * Describe the progress of an occurrence against its goal: `2 of 3 done` for checks, else `1,910 / max 1,600 kcal`.
 * @param {object} occurrence the occurrence
 * @param {object|null} rules the task's lifecycle rules, which name the unit
 * @param {string} [locale] the locale of numbers
 * @returns {string} the words
 */
function progressWords(occurrence, rules, locale = undefined) {
  const p = progressOf(occurrence, rules);
  if (p.measure === 'checks') {
    return countWords(occurrence);
  }
  return `${formatMeasure(p.measure, p.value, null, locale)} / ${p.direction === 'at-most' ? STRINGS.max : ''}${formatMeasure(p.measure, p.target, p.unit, locale)}`;
}

/**
 * Name a goal, such as `max 1,600 kcal`, `at least 3 h 20 min`, or `at least 3 checks`.
 * @param {object} goal the goal fields of the rules
 * @param {string} [locale] the locale of numbers
 * @returns {string} the words
 */
function goalWords(goal, locale = undefined) {
  const measure = goal['goal-measure'] ?? 'checks';
  const target = goal['goal-target'] ?? 1;
  const unit = ['amount', 'reading'].includes(measure) ? (goal['goal-unit'] ?? '').trim() || null : null;
  const value = measure === 'checks' ? `${target.toLocaleString(locale)} ${target === 1 ? 'check' : 'checks'}` : formatMeasure(measure, target, unit, locale);
  return `${goal['goal-direction'] === 'at-most' ? STRINGS.max : STRINGS.atLeast}${value}`;
}

/**
 * Name an occurrence by its number and period, as the note link choice shows it, such as `#12 · 3 Nov – 9 Nov`, or `#1 · Today` for a one-day period.
 * @param {object} occurrence the occurrence
 * @param {Intl.DateTimeFormat} day the day format
 * @returns {string} the label
 */
export function occurrenceLabel(occurrence, day) {
  const start = new Date(occurrence['start-time']);
  const first = day.format(start);
  const last = occurrence['due-time'] ? day.format(new Date(Date.parse(occurrence['due-time']) - 1)) : null;
  const period = last === null ? `${STRINGS.from}${first}` : last === first ? first : `${first} – ${last}`;
  return `#${occurrence.occurrence} · ${period}`;
}

/**
 * Return the day format of occurrence labels.
 * @param {string} [locale] the locale, the user's by default
 * @returns {Intl.DateTimeFormat} the format
 */
export function dayFormat(locale) {
  return new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'short' });
}

/**
 * Read the occurrences of a task from the server route, as the history and the note link choice do while connected.
 * @param {{send: Function}} api the API client
 * @param {string} taskId the task identifier
 * @returns {Promise<object[]|null>} the occurrences, or null when the server cannot answer
 */
export async function readServerOccurrences(api, taskId) {
  try {
    const response = await api.send('GET', `/api/tasks/${taskId}/occurrences`);
    return response.ok && Array.isArray(response.body) ? response.body : null;
  }
  catch {
    // No connection or no token.
    return null;
  }
}

/**
 * Read the events of a task from the server route, which holds them all while connected.
 * @param {{send: Function}} api the API client
 * @param {string} taskId the task identifier
 * @returns {Promise<object[]|null>} the events, or null when the server cannot answer
 */
export async function readServerEvents(api, taskId) {
  try {
    const response = await api.send('GET', `/api/tasks/${taskId}/events`);
    if (!response.ok) {
      return null;
    }
    return Array.isArray(response.body) ? response.body : Array.isArray(response.body?.elements) ? response.body.elements : null;
  }
  catch {
    // No connection or no token: the local events answer instead.
    return null;
  }
}

/**
 * Read the records of a history route, newest first, one page at a time as the history asks for more.
 * @param {{send: Function}} api the API client
 * @param {string} path the route
 * @returns {{items: object[], more: boolean, until: (done: (items: object[]) => boolean) => Promise<void>}} the records read,
 *   whether the route holds more, and `until`, which reads pages while the records do not satisfy `done`;
 *   it rejects when the service cannot answer, and the next call asks for the same page again
 */
function pagedRecords(api, path) {
  let query = `page=first&page-size=${PAGE_SIZE}`;
  const records = {
    items: [],
    more: true,
    async until(done) {
      while (records.more && !done(records.items)) {
        const response = await api.send('GET', `${path}?${query}`);
        if (!response.ok || !Array.isArray(response.body?.elements)) {
          throw new Error(`The service answered ${response.status} for ${path}`);
        }
        records.items.push(...response.body.elements);
        const bookmark = response.body['end-bookmark'];
        records.more = Boolean(bookmark) && response.body.elements.length > 0;
        query = `page=next&page-size=${PAGE_SIZE}&page-bookmark=${encodeURIComponent(bookmark)}`;
      }
    },
  };
  return records;
}

/**
 * Wrap the records of a local store, which are all there at once, newest first.
 * @param {object[]} items the records
 * @returns {{items: object[], more: boolean, until: () => Promise<void>}} the records
 */
function storedRecords(items) {
  return { items, more: false, until: async () => {} };
}

/**
 * Compare records by a time field, newest first.
 * @param {string} field the time field
 * @returns {(a: object, b: object) => number} the comparator
 */
const newestFirst = (field) => (a, b) => Date.parse(b[field]) - Date.parse(a[field]) || (a.id && b.id ? (a.id < b.id ? 1 : -1) : 0);

/**
 * Create an SVG icon from the app sprite.
 * @param {Document} doc the document
 * @param {string} name the icon name
 * @param {string[]} [classes] extra classes
 * @returns {SVGSVGElement} the icon
 */
function spriteIcon(doc, name, classes = []) {
  const icon = doc.createElementNS('http://www.w3.org/2000/svg', 'svg');
  icon.classList.add('icon', ...classes);
  icon.setAttribute('aria-hidden', 'true');
  const use = doc.createElementNS('http://www.w3.org/2000/svg', 'use');
  use.setAttribute('href', `img/icons.svg#${name}`);
  icon.append(use);
  return icon;
}

/**
 * Create the history of a task.
 * @param {object} options the history options
 * @param {Document} options.document the document
 * @param {object} options.store the store facade, with `eventsOfTask`, `occurrencesOfTask`, and `notesOfTask`
 * @param {string} options.taskId the task identifier
 * @param {{send: Function}} [options.api] the API client, used while connected
 * @param {{state: () => string}} [options.session] the session; without one, the app is in local mode
 * @param {string} [options.locale] the locale of times, the user's by default
 * @param {() => (string|number|null)} [options.userId] reads the user's identifier, which tells own entries from a collaborator's
 * @param {() => object} [options.dayOptions] reads the day options: locale, task timezone, and now
 * @param {() => object|null} [options.task] reads the current task for dates, rules, and the default date range
 * @param {() => string|null} [options.ownerName] reads the connected task owner's name
 * @param {(occurrence: object, events: object[]) => void} [options.onEditEntries] opens Status at an occurrence's period
 * @param {() => boolean} [options.readOnly] tells whether the task is read-only (viewer or deleted), hiding Edit entries
 * @param {HTMLElement[]} [options.actions] controls that share the row of Refresh, before it
 * @returns {{element: HTMLElement, load: () => Promise<void>, showNotes: (notes: object[]) => void}} the history;
 *   `showNotes` redraws the notes of a shown history without reading the occurrences and events again
 */
export function createTaskHistory({ document: doc, store, taskId, api = null, session = null, locale, userId = () => null,
  dayOptions = () => ({ locale }), task = () => null, ownerName = () => null, onEditEntries = null, readOnly = () => false, actions = [] }) {
  const element = el(doc, 'div', 'task-history');
  const status = el(doc, 'p', 'task-history__status');
  status.setAttribute('role', 'status');
  const body = el(doc, 'div', 'task-history__body');
  const button = el(doc, 'button', 'button button--secondary', 'Refresh');
  button.type = 'button';
  button.dataset.action = 'history';
  // Refresh and the actions of the editor share one row, which ends the summary once it shows.
  const actionRow = el(doc, 'div', 'task-history__actions');
  actionRow.append(...actions, button);
  element.append(actionRow, status, body);
  const filters = { from: '', to: '' };
  let count = PAGE_SIZE;
  let source = null;
  let local = null;
  let shownNotes = [];
  let initialized = false;
  /** The occurrences shown open; null until the first draw opens the newest. */
  let opened = null;

  const connected = () => Boolean(api) && session?.state?.() === 'connected';
  const now = () => dayOptions().now ?? new Date();
  const rules = () => task()?.['lifecycle-rules'] ?? null;

  /** The time zone of the task, or the browser's. */
  function zone() {
    const timeZone = dayOptions().timeZone;
    return isValidTimezone(timeZone ?? '') ? timeZone : undefined;
  }

  /** ISO calendar date in the task's timezone. */
  function calendarDay(value) {
    const parts = new Intl.DateTimeFormat('en-CA', { timeZone: zone(), year: 'numeric', month: '2-digit', day: '2-digit' })
      .formatToParts(new Date(value));
    const fields = Object.fromEntries(parts.map((part) => [part.type, part.value]));
    return `${fields.year}-${fields.month}-${fields.day}`;
  }

  /** The first and last calendar day of an occurrence's period; an open period without due time runs until now. */
  const periodDays = (occurrence) => daysOf(occurrence, { ...dayOptions(), timeZone: zone(), now: now() });

  /** Move an ISO calendar date by a number of recurrence units. */
  function shiftDay(day, unit, amount) {
    const date = new Date(`${day}T00:00:00Z`);
    if (unit === 'week') {
      date.setUTCDate(date.getUTCDate() + 7 * amount);
    }
    else if (unit === 'month') {
      date.setUTCMonth(date.getUTCMonth() + amount);
    }
    else if (unit === 'year') {
      date.setUTCFullYear(date.getUTCFullYear() + amount);
    }
    else {
      date.setUTCDate(date.getUTCDate() + amount);
    }
    return date.toISOString().slice(0, 10);
  }

  /** Default the range to the first day of the occurrence four before the current one, through today. */
  function initialize() {
    if (initialized) {
      return;
    }
    const today = calendarDay(now());
    const current = task()?.['current-occurrence'] ?? local.occurrences[0] ?? null;
    filters.to = today;
    filters.from = today;
    if (current?.['start-time']) {
      const first = Math.max(1, current.occurrence - 4);
      const stored = local.occurrences.find((item) => item.occurrence === first);
      const r = rules();
      filters.from = stored ? calendarDay(stored['start-time'])
        : shiftDay(calendarDay(current['start-time']), r?.['recurrence-unit'], -(current.occurrence - first) * (r?.['recurrence-interval'] ?? 1));
    }
    if (filters.from > filters.to) {
      filters.from = filters.to;
    }
    initialized = true;
  }

  function matches(occurrence) {
    const { first, last } = periodDays(occurrence);
    return (!filters.to || first <= filters.to) && (!filters.from || last >= filters.from);
  }

  function matched(from = source) {
    return from.occurrences.items.filter(matches);
  }

  function canHaveMore(from = source) {
    const records = from.occurrences;
    if (!records.more || !records.items.length) {
      return records.more;
    }
    return !filters.from || periodDays(records.items.at(-1)).last >= filters.from;
  }

  /** Read occurrences for the page, then events until they reach back to the start of the oldest occurrence shown. */
  async function read(from) {
    await from.occurrences.until(() => matched(from).length >= count || !canHaveMore(from));
    const oldest = matched(from).slice(0, count).at(-1);
    if (oldest) {
      const start = Date.parse(oldest['start-time']);
      await from.events.until((items) => items.length > 0 && Date.parse(items.at(-1)['creation-time']) < start);
    }
  }

  /** Name the author of an event or a note: You, Collaborator, or Former member for a deleted account. */
  const author = (record) => recordAuthor(record, userId());

  function fact(name, value) {
    const row = el(doc, 'tr');
    const heading = el(doc, 'th', '', name);
    heading.scope = 'row';
    const cell = el(doc, 'td');
    if (typeof value === 'string') {
      cell.textContent = value;
    }
    else if (value) {
      cell.append(value);
    }
    row.append(heading, cell);
    return row;
  }

  function statusCount(name, total, whole) {
    const span = el(doc, 'span', 'task-history__count');
    span.dataset.status = name;
    const hidden = el(doc, 'span', 'visually-hidden', ` ${name}`);
    span.append(spriteIcon(doc, `status-${name}`, ['icon--sm']), `${total} (${whole ? Math.round(total * 100 / whole) : 0}%)`, hidden);
    return span;
  }

  /** The events that undo entries, read so far. */
  const undoneIds = () => new Set(source.events.items.filter((event) => event.type === 'undo-log').map((event) => event['target-event-id']));
  const liveCount = (events) => {
    const undone = new Set(events.filter((event) => event.type === 'undo-log').map((event) => event['target-event-id']));
    return events.filter((event) => event.type === 'log' && !undone.has(event.id)).length;
  };

  function summary() {
    const section = el(doc, 'section', 'task-history__section');
    section.append(el(doc, 'h3', 'editor-panel__section-title', 'Summary'));
    const wrapper = el(doc, 'div', 'task-history__summary');
    const table = el(doc, 'table', 'task-history__facts');
    table.dataset.history = 'summary';
    const rows = el(doc, 'tbody');
    const currentTask = task();
    if (currentTask?.['creation-time']) {
      rows.append(fact('Created', editorTime(doc, currentTask['creation-time'], dayOptions())));
      rows.append(fact('Last updated', editorTime(doc, currentTask['last-update-time'], dayOptions())));
    }
    if (session?.state?.() === 'connected' && currentTask) {
      const owner = currentTask['owner-id'];
      const label = ownerName() || (owner === null || owner === undefined ? STRINGS.formerMember : String(owner) === String(userId()) ? STRINGS.you : STRINGS.collaborator);
      rows.append(fact('Owner', label));
    }
    const total = local.occurrences.length;
    const outcomes = local.occurrences.map((item) => outcome(item).status);
    const completed = outcomes.filter((name) => name === 'completed').length;
    const failed = outcomes.filter((name) => name === 'failed').length;
    const values = doc.createDocumentFragment();
    values.append(`${total.toLocaleString(locale)} · `, statusCount('completed', completed, total), ' · ', statusCount('failed', failed, total));
    rows.append(fact('Occurrences', values));
    rows.append(fact(STRINGS.entries, liveCount(local.events).toLocaleString(locale)));
    table.append(rows);
    wrapper.append(table, actionRow);
    section.append(wrapper);
    return section;
  }

  function filterField(label, name, key) {
    const wrapper = el(doc, 'label', 'task-history__filter-field');
    wrapper.append(el(doc, 'span', 'task-history__filter-label', label));
    const input = el(doc, 'input', 'field__control task-history__filter-date');
    input.name = name;
    input.type = 'date';
    input.value = filters[key];
    input.addEventListener('change', () => {
      if (filters[key] === input.value) {
        return;
      }
      filters[key] = input.value;
      count = PAGE_SIZE;
      update(false, doc.activeElement === input ? name : null);
    });
    wrapper.append(input);
    return wrapper;
  }

  /**
   * Tell the outcome of an occurrence. A closed period still open in status was missed, or partly done.
   */
  function outcome(item) {
    const closed = item['close-time'] !== null && item['close-time'] !== undefined;
    const open = item.status === 'ready' || item.status === 'in-progress';
    if (closed && open && item['due-time']) {
      return item.status === 'ready' ? { status: 'ready', label: STRINGS.missed } : { status: 'in-progress', label: STRINGS.partly, track: 'partly' };
    }
    if (!closed && open) {
      const track = trackOf(item, now());
      return { status: item.status, label: `${STATUS_LABELS[item.status]}${track === 'on-track' ? '' : STRINGS.notOnTrack}`, track };
    }
    return { status: item.status, label: STATUS_LABELS[item.status] ?? item.status };
  }

  /** A period of several days, such as `16 – 22 Nov 2026`, with its full dates in the tooltip; one day shows its day. */
  function periodTime(item) {
    const days = periodDays(item);
    if (days.oneDay) {
      return editorTime(doc, item['start-time'], dayOptions());
    }
    // The parts compose in one order, as editorDay does, whatever the locale's own order.
    const parts = (day) => Object.fromEntries(new Intl.DateTimeFormat(dayOptions().locale ?? 'en-GB', {
      timeZone: 'UTC', weekday: 'short', day: 'numeric', month: 'short', year: 'numeric',
    }).formatToParts(new Date(`${day}T12:00:00Z`)).filter((part) => part.type !== 'literal').map((part) => [part.type, part.value]));
    const [first, last] = [parts(days.first), parts(days.last)];
    const time = doc.createElement('time');
    time.dateTime = new Date(item['start-time']).toISOString();
    const sameMonth = days.first.slice(0, 7) === days.last.slice(0, 7);
    time.textContent = `${first.day}${sameMonth ? '' : ` ${first.month}`} – ${last.day} ${last.month} ${last.year}`;
    const full = (day) => `${day.weekday} ${day.day} ${day.month} ${day.year}`;
    time.title = `${full(first)} – ${full(last)}`;
    return time;
  }



  /** Name what a change event changed: one line for the goal, and one for each other rule field. */
  function changeLines(event) {
    if (event.type === 'cancel') {
      return [STRINGS.cancelled];
    }
    if (event.type === 'reopen') {
      return [STRINGS.reopened];
    }
    const details = event.details;
    if (typeof details === 'string') {
      return [details];
    }
    if (!details || typeof details !== 'object') {
      return [];
    }
    const lines = [];
    const changed = (value) => value && typeof value === 'object' && 'old' in value && 'new' in value;
    const goalChanges = GOAL_FIELDS.filter((field) => changed(details[field]));
    if (goalChanges.length) {
      const current = rules() ?? {};
      const side = (which) => Object.fromEntries(GOAL_FIELDS.map((field) => [field, changed(details[field]) ? details[field][which] : current[field] ?? null]));
      lines.push(`Goal: ${goalWords(side('old'), locale)} → ${goalWords(side('new'), locale)}`);
    }
    for (const [field, value] of Object.entries(details)) {
      if (GOAL_FIELDS.includes(field)) {
        continue;
      }
      const label = RULE_LABELS[field] ?? field.replaceAll('-', ' ');
      if (!changed(value)) {
        lines.push(`${label}: ${typeof value === 'object' ? JSON.stringify(value) : String(value)}`);
        continue;
      }
      const words = (raw) => {
        if (raw === null || raw === undefined || raw === '') {
          return field === 'recurrence-unit' ? 'Never' : STRINGS.none2;
        }
        if (field === 'due-time' || field === 'start-time') {
          return editorDay(raw, dayOptions()).title;
        }
        return RULE_VALUES[field]?.[raw] ?? (typeof raw === 'number' ? raw.toLocaleString(locale) : String(raw));
      };
      lines.push(`${label}: ${words(value.old)} → ${words(value.new)}`);
    }
    return lines;
  }

  /** One record of an occurrence: its time line with the author after the time, then its contents indented below. */
  function record(kind, id, time, who, text, comment, style) {
    const item = recordItem(doc, { time, who, text: kind === 'note' ? '' : text, comment, style, options: { ...dayOptions(), timeZone: zone() } });
    if (kind === 'note') {
      const bodyNode = el(doc, 'div', 'record__text note-markdown');
      bodyNode.append(...renderNoteMarkdown(text, doc));
      item.querySelector('.record__text').replaceWith(bodyNode);
    }
    item.dataset.record = kind;
    item.dataset[kind === 'note' ? 'note' : 'event'] = id;
    return item;
  }

  function group(title, records, label = title, action = null) {
    if (!records.length) {
      return null;
    }
    const wrapper = el(doc, 'div', 'task-history__group');
    const list = el(doc, 'ul', 'records');
    list.setAttribute('aria-label', label);
    list.append(...records);
    const titleEl = el(doc, 'p', 'task-history__group-title', title);
    if (action) {
      const head = el(doc, 'div', 'task-history__group-head');
      head.append(titleEl, action);
      wrapper.append(head, list);
    }
    else {
      wrapper.append(titleEl, list);
    }
    return wrapper;
  }

  const plural = (number, one, many) => `${number.toLocaleString(locale)} ${number === 1 ? one : many}`;

  function occurrenceItem(item, undone) {
    const { style } = periodDays(item);
    const own = source.events.items.filter((event) => event.occurrence === item.occurrence);
    const changes = own.filter((event) => CHANGE_TYPES.includes(event.type));
    const entries = own.filter((event) => event.type === 'log' && !undone.has(event.id));
    const notes = shownNotes.filter((note) => note.occurrence === item.occurrence);
    const goal = progressOf(item, rules());
    const result = outcome(item);

    const row = el(doc, 'li', 'task-history__item task-history__item--occurrence');
    row.dataset.occurrence = String(item.occurrence);
    const fold = el(doc, 'details', 'task-history__fold');
    fold.open = opened.has(item.occurrence);
    fold.addEventListener('toggle', () => {
      if (fold.open) {
        opened.add(item.occurrence);
      }
      else {
        opened.delete(item.occurrence);
      }
    });
    const head = el(doc, 'span', 'task-history__fold-head');
    const mark = el(doc, 'span', 'task-history__fold-status');
    mark.dataset.status = result.status;
    if (result.track) {
      mark.dataset.track = result.track;
    }
    mark.title = result.label;
    const icon = result.status === 'ready' ? 'status-ready' : `status-${result.status}`;
    mark.append(spriteIcon(doc, icon), el(doc, 'span', 'visually-hidden', result.label));
    const period = el(doc, 'span', 'task-history__fold-period');
    period.append(periodTime(item));
    head.append(mark, el(doc, 'span', 'task-history__item-number', `#${item.occurrence}`), period);
    const counts = [plural(entries.length, 'entry', 'entries'), ...(notes.length ? [plural(notes.length, 'note', 'notes')] : []),
      ...(changes.length ? [plural(changes.length, 'change', 'changes')] : [])].join(' · ');
    const text = el(doc, 'span', 'task-history__fold-text');
    text.append(head, el(doc, 'span', 'task-history__item-detail', progressWords(item, rules(), locale)), el(doc, 'span', 'task-history__fold-counts', counts));
    const summaryLine = el(doc, 'summary', 'task-history__fold-summary');
    summaryLine.append(text, spriteIcon(doc, 'chevron-down', ['task-history__fold-icon']));
    const parts = el(doc, 'div', 'task-history__fold-body');
    let edit = null;
    if (onEditEntries && !readOnly()) {
      edit = el(doc, 'button', 'button button--quiet task-history__edit', STRINGS.editEntries);
      edit.type = 'button';
      edit.dataset.action = 'edit-entries';
      edit.setAttribute('aria-label', `${STRINGS.editEntriesOf}${item.occurrence}`);
      edit.addEventListener('click', () => onEditEntries(item, own));
    }
    const groups = [
      [STRINGS.changes, changes.map((event) => record('change', event.id, event['creation-time'], author(event), changeLines(event).join('\n'), '', style)), STRINGS.changes],
      [STRINGS.entries, entries.map((event) => record('entry', event.id, event['creation-time'], author(event), entryWords(event, goal, locale), event.label, style)), STRINGS.entries],
      [STRINGS.notes, notes.map((note) => record('note', note.id, note['creation-time'], author(note), note.text, '', style)), `${STRINGS.notesOf}${item.occurrence}`],
    ].filter(([, list]) => list.length > 0);
    if (groups.length) {
      parts.append(...groups.map(([title, list, label], index) => group(title, list, label, index === 0 ? edit : null)));
    }
    else if (edit) {
      const only = el(doc, 'div', 'task-history__group-head task-history__group-head--only');
      only.append(edit);
      parts.append(only);
    }
    fold.append(summaryLine, parts);
    row.append(fold);
    return row;
  }

  function listSection() {
    const section = el(doc, 'section', 'task-history__section');
    section.append(el(doc, 'h3', 'editor-panel__section-title', STRINGS.occurrences));
    const bar = el(doc, 'div', 'task-history__filter task-history__filter--occurrences');
    const range = el(doc, 'span', 'task-history__filter-range');
    range.append(filterField('From', 'history-from', 'from'), filterField('to', 'history-to', 'to'));
    bar.append(range);
    const list = el(doc, 'ol', 'task-history__items');
    list.dataset.history = 'occurrences';
    list.setAttribute('aria-label', `${STRINGS.occurrences}, newest first`);
    const items = matched().slice(0, count);
    if (opened === null) {
      opened = new Set(items.length ? [items[0].occurrence] : []);
    }
    const undone = undoneIds();
    list.append(...items.map((item) => occurrenceItem(item, undone)));
    section.append(bar, list);
    if (!items.length) {
      section.append(el(doc, 'p', 'task-history__empty', STRINGS.none));
    }
    if (matched().length > count || canHaveMore()) {
      const more = el(doc, 'button', 'button button--secondary task-history__more', STRINGS.more);
      more.type = 'button';
      more.dataset.action = 'more-occurrences';
      more.addEventListener('click', () => {
        count += PAGE_SIZE;
        update(true);
      });
      section.append(more);
    }
    return section;
  }

  function draw() {
    // A redraw moves the row of Refresh into the new summary; an action of it that holds the focus keeps it, such as
    // Stats when its stats close back to History.
    const focused = actionRow.contains(doc.activeElement) ? doc.activeElement : null;
    body.replaceChildren(summary(), listSection());
    if (focused && doc.activeElement !== focused) {
      focused.focus({ preventScroll: true });
    }
  }

  async function update(more = false, focusName = null) {
    status.textContent = STRINGS.loading;
    try {
      await read(source);
      draw();
      status.textContent = '';
      if (more) {
        // The focus moves to the first occurrence Load more added, so the keyboard keeps its place in the list.
        const added = body.querySelectorAll('[data-history="occurrences"] > li')[count - PAGE_SIZE];
        (added?.querySelector('summary') ?? body.querySelector('[data-action="more-occurrences"]') ?? button).focus();
      }
      else if (focusName) {
        body.querySelector(`[name="${focusName}"]`)?.focus({ preventScroll: true });
      }
    }
    catch (error) {
      console.error('Loading history failed:', error);
      if (more) {
        count -= PAGE_SIZE;
      }
      status.textContent = STRINGS.failed;
    }
  }

  async function load() {
    status.textContent = STRINGS.loading;
    button.disabled = true;
    try {
      local = {
        events: [...await store.eventsOfTask(taskId)].sort(newestFirst('creation-time')),
        occurrences: [...await store.occurrencesOfTask(taskId)].sort((a, b) => b.occurrence - a.occurrence),
      };
      shownNotes = await store.notesOfTask(taskId);
      initialize();
      let fallback = false;
      if (connected()) {
        source = { events: pagedRecords(api, `/api/tasks/${taskId}/events`), occurrences: pagedRecords(api, `/api/tasks/${taskId}/occurrences`) };
        try {
          await read(source);
        }
        catch {
          fallback = true;
        }
      }
      if (!connected() || fallback) {
        source = { events: storedRecords(local.events), occurrences: storedRecords(local.occurrences) };
        await read(source);
      }
      draw();
      status.textContent = connected() && fallback ? STRINGS.local : '';
    }
    catch (error) {
      console.error('Task history failed to load:', error);
      status.textContent = STRINGS.failed;
    }
    finally {
      button.disabled = false;
    }
  }

  button.addEventListener('click', load);
  return { element, load, showNotes(notes) {
    shownNotes = notes; if (source) {
      draw();
    }
  } };
}
