/**
 * Task history: the occurrences and events of one task, newest first, inside the task editor.
 *
 * The history loads once the editor asks for it, as its History tab first shows, and again on Refresh.
 * A summary counts local records; filters select occurrences and events, and each list pages 20 matches at a time.
 * While connected it reads the server routes `GET /api/tasks/{{task-id}}/occurrences` and `/events` page by page,
 * since the change feed carries neither; in local mode, or when the server cannot answer, it reads the local stores.
 * An occurrence shows its number, day, status, and progress; a closed recurring occurrence still `ready` was missed,
 * and one still `in-progress` was partly done. Below it come the notes linked to it, newest first, from the local store,
 * which the change feed fills, and which follow note changes without a refresh (`NOT-6`). Events show their author and details.
 * See docs/specs/ui-design.md, Task Editor.
 */

import { entryWords, formatMeasure, progressOf } from '../core/progress.js';
import { isValidTimezone } from '../core/periods.js';
import { editorTime } from './editor-day.js';
import { countWords, make as el, STATUS_LABELS } from './task-list.js';

/** History strings, for the strings module of TEC-13 to absorb. */
const STRINGS = Object.freeze({
  show: 'Show history', refresh: 'Refresh history', loading: 'Loading the history…', occurrences: 'Occurrences', events: 'Events',
  none: 'Nothing yet.', local: 'Showing the history kept on this device.', failed: 'The history could not be loaded.',
  number: '#', period: 'Period', status: 'Status', progress: 'Progress', when: 'When', event: 'Event',
  moreOccurrences: 'Load more occurrences', moreEvents: 'Load more events',
  missed: 'Missed', partly: 'Partly done', from: 'from ', notesOf: 'Notes of occurrence ',
  you: 'You', collaborator: 'Collaborator', logged: 'logged', undid: 'undid', anEntry: 'an entry', max: 'max ',
});

/** How many occurrences and events the history shows at first, and how many each Load more adds. */
const PAGE_SIZE = 20;

/** What each event type says in the history. */
export const EVENT_LABELS = Object.freeze({
  create: 'Created', complete: 'Ticked', uncomplete: 'Unticked', start: 'Started', unstart: 'Undid start',
  log: 'Log', 'undo-log': 'Undo', cancel: 'Cancelled', reopen: 'Reopened', 'edit-task': 'Edited', 'edit-lifecycle-rules': 'Changed the rules',
  expire: 'Expired', 'roll-over': 'Period ended', 'end-recurrence': 'Recurrence ended',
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
 * Compare records by a time field, newest first.
 * @param {string} field the time field
 * @returns {(a: object, b: object) => number} the comparator
 */
const newestFirst = (field) => (a, b) => Date.parse(b[field]) - Date.parse(a[field]) || (a.id && b.id ? (a.id < b.id ? 1 : -1) : 0);

/**
 * Name an occurrence by its number and period, as the note link choice shows it, such as `#12 · 3 Nov – 9 Nov`.
 * @param {object} occurrence the occurrence
 * @param {Intl.DateTimeFormat} day the day format
 * @returns {string} the label
 */
export function occurrenceLabel(occurrence, day) {
  const start = new Date(occurrence['start-time']);
  const period = occurrence['due-time']
    ? `${day.format(start)} – ${day.format(new Date(Date.parse(occurrence['due-time']) - 1))}` : `${STRINGS.from}${day.format(start)}`;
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
 * Create the history of a task.
 * @param {object} options the history options
 * @param {Document} options.document the document
 * @param {object} options.store the store facade, with `eventsOfTask`, `occurrencesOfTask`, and `notesOfTask`
 * @param {string} options.taskId the task identifier
 * @param {{send: Function}} [options.api] the API client, used while connected
 * @param {{state: () => string}} [options.session] the session; without one, the app is in local mode
 * @param {string} [options.locale] the locale of times, the user's by default
 * @param {() => (string|number|null)} [options.userId] reads the user's identifier, which tells own entries from a collaborator's
 * @param {() => object|null} [options.task] reads the current task for dates and default occurrence filters
 * @param {() => string|null} [options.ownerName] reads the connected task owner's name
 * @returns {{element: HTMLElement, load: () => Promise<void>, showNotes: (notes: object[]) => void}} the history;
 *   `showNotes` redraws the notes of a shown history without reading the occurrences and events again
 */
export function createTaskHistory({ document: doc, store, taskId, api = null, session = null, locale, userId = () => null,
  dayOptions = () => ({ locale }), task = () => null, ownerName = () => null }) {
  const element = el(doc, 'div', 'task-history');
  const status = el(doc, 'p', 'task-history__status');
  status.setAttribute('role', 'status');
  const body = el(doc, 'div', 'task-history__body');
  const button = el(doc, 'button', 'button button--secondary', 'Refresh');
  button.type = 'button';
  button.dataset.action = 'history';
  element.append(button, status, body);
  const count = { occurrences: PAGE_SIZE, events: PAGE_SIZE };
  const filters = { from: '', to: '', type: 'log', eventFrom: '', eventTo: '' };
  let source = null;
  let local = null;
  let shownNotes = [];
  let initialized = false;

  const types = {
    all: null, log: ['log'], undo: ['undo-log'], start: ['start', 'unstart'], tick: ['complete', 'uncomplete'],
    cancel: ['cancel'], reopen: ['reopen'], edit: ['edit-task', 'edit-lifecycle-rules'],
    'period-ended': ['roll-over', 'expire', 'end-recurrence'], created: ['create'],
  };
  const choices = { all: 'All types', log: 'Log', undo: 'Undo', start: 'Start', tick: 'Tick', cancel: 'Cancel',
    reopen: 'Reopen', edit: 'Edit', 'period-ended': 'Period ended', created: 'Created' };

  /** ISO calendar date in the task's timezone. */
  function calendarDay(value) {
    const options = dayOptions();
    const timeZone = isValidTimezone(options.timeZone ?? '') ? options.timeZone : undefined;
    const parts = new Intl.DateTimeFormat('en-CA', { timeZone, year: 'numeric', month: '2-digit', day: '2-digit' })
      .formatToParts(new Date(value));
    const fields = Object.fromEntries(parts.map((part) => [part.type, part.value]));
    return `${fields.year}-${fields.month}-${fields.day}`;
  }

  function initialize() {
    if (initialized) {
      return;
    }
    const current = task()?.['current-occurrence']?.occurrence ?? Math.max(1, ...local.occurrences.map((item) => item.occurrence));
    filters.from = String(Math.max(1, current - 4));
    filters.to = String(current);
    filters.eventTo = calendarDay(dayOptions().now ?? new Date());
    const date = new Date(`${filters.eventTo}T00:00:00Z`);
    date.setUTCDate(date.getUTCDate() - 3);
    filters.eventFrom = date.toISOString().slice(0, 10);
    initialized = true;
  }

  function matches(kind, item) {
    if (kind === 'occurrences') {
      return (!filters.from || item.occurrence >= Number(filters.from)) && (!filters.to || item.occurrence <= Number(filters.to));
    }
    const day = calendarDay(item['creation-time']);
    return (!types[filters.type] || types[filters.type].includes(item.type))
      && (!filters.eventFrom || day >= filters.eventFrom) && (!filters.eventTo || day <= filters.eventTo);
  }

  function matched(kind, from = source) {
    return from[kind].items.filter((item) => matches(kind, item));
  }

  function canHaveMore(kind, from = source) {
    const records = from[kind];
    if (!records.more || !records.items.length) {
      return records.more;
    }
    const last = records.items.at(-1);
    return kind === 'occurrences' ? !filters.from || last.occurrence >= Number(filters.from)
      : !filters.eventFrom || calendarDay(last['creation-time']) >= filters.eventFrom;
  }

  async function read(from) {
    await from.occurrences.until(() => matched('occurrences', from).length >= count.occurrences || !canHaveMore('occurrences', from));
    await from.events.until(() => matched('events', from).length >= count.events || !canHaveMore('events', from));
    const events = matched('events', from).slice(0, count.events);
    const targets = events.filter((event) => event.type === 'undo-log').map((event) => event['target-event-id']);
    await from.events.until((items) => targets.every((id) => items.some((event) => event.id === id)));
    const needed = new Set(events.filter((event) => event.type === 'log' || event.type === 'undo-log').map((event) => event.occurrence));
    await from.occurrences.until((items) => [...needed].every((number) => items.some((occurrence) => occurrence.occurrence === number)));
  }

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
    const icon = doc.createElementNS('http://www.w3.org/2000/svg', 'svg');
    icon.classList.add('icon', 'icon--sm');
    icon.setAttribute('aria-hidden', 'true');
    const use = doc.createElementNS('http://www.w3.org/2000/svg', 'use');
    use.setAttribute('href', `img/icons.svg#status-${name}`);
    icon.append(use);
    const hidden = el(doc, 'span', 'visually-hidden', ` ${name}`);
    span.append(icon, `${total} (${whole ? Math.round(total * 100 / whole) : 0}%)`, hidden);
    return span;
  }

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
      const label = ownerName() || (owner === null || owner === undefined ? 'Former member' : String(owner) === String(userId()) ? 'You' : 'Collaborator');
      rows.append(fact('Owner', label));
    }
    const total = local.occurrences.length;
    const completed = local.occurrences.filter((item) => item.status === 'completed').length;
    const failed = local.occurrences.filter((item) => item.status === 'failed').length;
    const values = doc.createDocumentFragment();
    values.append(`${total.toLocaleString(locale)} · `, statusCount('completed', completed, total), ' · ', statusCount('failed', failed, total));
    rows.append(fact('Occurrences', values));
    rows.append(fact('Events', `${local.events.length.toLocaleString(locale)} · ${local.events.filter((event) => event.type === 'log').length.toLocaleString(locale)} logs`));
    table.append(rows);
    wrapper.append(table, button);
    section.append(wrapper);
    return section;
  }

  function filterField(label, name, value, type, key, kind) {
    const wrapper = el(doc, 'label', 'task-history__filter-field');
    wrapper.append(el(doc, 'span', 'task-history__filter-label', label));
    const input = el(doc, type === 'select' ? 'select' : 'input', `field__control task-history__filter-${type}`);
    input.name = name;
    if (type === 'select') {
      for (const [optionValue, text] of Object.entries(choices)) {
        const option = el(doc, 'option', '', text);
        option.value = optionValue;
        input.append(option);
      }
    }
    else {
      input.type = type;
      if (type === 'number') {
        input.min = '1';
      }
    }
    input.value = value;
    input.addEventListener('change', () => {
      if (filters[key] === input.value) {
        return;
      }
      filters[key] = input.value;
      count[kind] = PAGE_SIZE;
      update(kind, false, doc.activeElement === input ? name : null);
    });
    wrapper.append(input);
    return wrapper;
  }

  function author(event) {
    const user = userId();
    const owner = event['owner-id'] ?? null;
    if (user === null || user === undefined || (owner !== null && String(owner) === String(user)) || (owner === null && event.revision === undefined)) {
      return 'You';
    }
    return owner === null ? 'Former member' : 'Collaborator';
  }

  function occurrenceItem(item) {
    const closed = item['close-time'] !== null && item['close-time'] !== undefined;
    const recurring = Boolean(item['due-time']) && closed && (item.status === 'ready' || item.status === 'in-progress');
    const label = recurring ? (item.status === 'ready' ? STRINGS.missed : STRINGS.partly) : STATUS_LABELS[item.status];
    const row = el(doc, 'li', 'task-history__item task-history__item--occurrence');
    row.dataset.occurrence = String(item.occurrence);
    const head = el(doc, 'p', 'task-history__item-head');
    const date = el(doc, 'span', 'task-history__item-date');
    date.append(editorTime(doc, item['start-time'], dayOptions()));
    head.append(el(doc, 'span', 'task-history__item-number', `#${item.occurrence}`), el(doc, 'span', 'task-history__item-outcome', label), date);
    row.append(head, el(doc, 'div', 'task-history__item-detail', progressWords(item, task()?.['lifecycle-rules'] ?? null, locale)));
    const notes = shownNotes.filter((note) => note.occurrence === item.occurrence);
    if (notes.length) {
      const list = el(doc, 'ul', 'task-history__notes');
      list.setAttribute('aria-label', `${STRINGS.notesOf}${item.occurrence}`);
      for (const note of notes) {
        const entry = el(doc, 'li', 'task-history__note');
        const time = editorTime(doc, note['creation-time'], dayOptions());
        time.className = 'task-history__note-time';
        entry.append(time, ` · ${note.text}`);
        list.append(entry);
      }
      row.append(list);
    }
    return row;
  }

  function eventItem(event, undone) {
    const row = el(doc, 'li', 'task-history__item task-history__item--event task-history__event');
    row.dataset.event = event.id;
    row.classList.toggle('is-undone', event.type === 'log' && undone.has(event.id));
    const head = el(doc, 'p', 'task-history__item-head');
    const date = el(doc, 'span', 'task-history__item-date');
    date.append(editorTime(doc, event['creation-time'], dayOptions()));
    head.append(el(doc, 'span', 'task-history__item-type', EVENT_LABELS[event.type] ?? event.type),
      el(doc, 'span', 'task-history__item-who', author(event)), date);
    const detail = el(doc, 'div', 'task-history__item-detail');
    const entry = event.type === 'undo-log' ? source.events.items.find((other) => other.id === event['target-event-id']) : event;
    if (entry && (event.type === 'log' || event.type === 'undo-log')) {
      const goal = progressOf(source.occurrences.items.find((item) => item.occurrence === entry.occurrence) ?? {}, task()?.['lifecycle-rules'] ?? null);
      const words = entryWords(entry, goal, locale);
      if (words) {
        detail.append(el(doc, 'p', 'task-history__item-values', words));
      }
      if (entry.label) {
        detail.append(el(doc, 'p', 'task-history__item-comment', entry.label));
      }
    }
    else if (typeof event.details === 'string') {
      detail.append(el(doc, 'p', '', event.details));
    }
    else if (event.details && typeof event.details === 'object') {
      for (const [field, value] of Object.entries(event.details)) {
        const words = value && typeof value === 'object' && 'old' in value && 'new' in value
          ? `${String(value.old)} → ${String(value.new)}` : typeof value === 'object' ? JSON.stringify(value) : String(value);
        detail.append(el(doc, 'p', '', `${field.replaceAll('-', ' ')}: ${words}`));
      }
    }
    row.append(head, detail);
    return row;
  }

  function listSection(kind) {
    const section = el(doc, 'section', 'task-history__section');
    section.append(el(doc, 'h3', 'editor-panel__section-title', STRINGS[kind]));
    const bar = el(doc, 'div', `task-history__filter task-history__filter--${kind}`);
    if (kind === 'occurrences') {
      bar.append(filterField('From #', 'occurrence-from', filters.from, 'number', 'from', kind),
        filterField('to #', 'occurrence-to', filters.to, 'number', 'to', kind));
    }
    else {
      const range = el(doc, 'span', 'task-history__filter-range');
      range.append(filterField('From', 'event-from', filters.eventFrom, 'date', 'eventFrom', kind),
        filterField('to', 'event-to', filters.eventTo, 'date', 'eventTo', kind));
      bar.append(filterField('Type', 'event-type', filters.type, 'select', 'type', kind), range);
    }
    const list = el(doc, 'ol', 'task-history__items');
    list.dataset.history = kind;
    list.setAttribute('aria-label', `${STRINGS[kind]}, newest first`);
    const undone = new Set(source.events.items.filter((event) => event.type === 'undo-log').map((event) => event['target-event-id']));
    const items = matched(kind).slice(0, count[kind]);
    list.append(...items.map((item) => kind === 'occurrences' ? occurrenceItem(item) : eventItem(item, undone)));
    section.append(bar, list);
    if (!items.length) {
      section.append(el(doc, 'p', 'task-history__empty', STRINGS.none));
    }
    if (matched(kind).length > count[kind] || canHaveMore(kind)) {
      const more = el(doc, 'button', 'button button--secondary task-history__more', kind === 'events' ? STRINGS.moreEvents : STRINGS.moreOccurrences);
      more.type = 'button';
      more.dataset.action = `more-${kind}`;
      more.addEventListener('click', () => {
        count[kind] += PAGE_SIZE;
        update(kind, true);
      });
      section.append(more);
    }
    return section;
  }

  function draw() {
    body.replaceChildren(summary(), listSection('occurrences'), listSection('events'));
  }

  async function update(kind, more = false, focusName = null) {
    status.textContent = STRINGS.loading;
    try {
      await read(source);
      draw();
      status.textContent = '';
      if (more) {
        (body.querySelector(`[data-action="more-${kind}"]`) ?? button).focus({ preventScroll: true });
      }
      else if (focusName) {
        body.querySelector(`[name="${focusName}"]`)?.focus({ preventScroll: true });
      }
    }
    catch (error) {
      console.error('Loading history failed:', error);
      if (more) {
        count[kind] -= PAGE_SIZE;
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
      const connected = Boolean(api) && session?.state?.() === 'connected';
      let fallback = false;
      if (connected) {
        source = { events: pagedRecords(api, `/api/tasks/${taskId}/events`), occurrences: pagedRecords(api, `/api/tasks/${taskId}/occurrences`) };
        try {
          await read(source);
        }
        catch {
          fallback = true;
        }
      }
      if (!connected || fallback) {
        source = { events: storedRecords(local.events), occurrences: storedRecords(local.occurrences) };
        await read(source);
      }
      draw();
      status.textContent = connected && fallback ? STRINGS.local : '';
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
