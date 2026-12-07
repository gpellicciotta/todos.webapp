/**
 * Records: the shared History record look (`.records` / `.record`), the shared Status and quick-entry row
 * (`.entries` / `.entry`), and period/day heading formats for Status period navigation and verdicts.
 *
 * A History record takes a time line, the time then " · " and its author, with its contents indented below.
 * An entry row places the time in its own column (followed by " · " and its author on shared tasks),
 * then the value with its clickable-link comment below, and trailing actions (or a leading checkbox in Select mode),
 * separated by row dividers.
 * Times inside a one-day period show the clock; longer periods add weekday and day, such as "Mon 16, 19:10".
 * Period headings name current periods like "Today, Tue 17 Nov" or "This week, 16 – 22 Nov",
 * and past periods by date alone like "Mon 16 Nov" or "9 – 15 Nov".
 * See docs/specs/ui-design.md, Task Editor.
 */

import { isValidTimezone } from '../core/periods.js';
import { editorDay } from './editor-day.js';
import { make as el } from '../ui/dom.js';
import { renderLinks } from '../ui/markdown.js';

const STRINGS = Object.freeze({
  you: 'You', collaborator: 'Collaborator', formerMember: 'Former member',
  today: 'Today', thisWeek: 'This week', thisMonth: 'This month', thisYear: 'This year',
});

/**
 * Read the time zone of the day options, when valid.
 * @param {{timeZone?: string}} options the day options
 * @returns {string|undefined} the zone, or undefined for the browser's
 */
function zoneOf(options) {
  return isValidTimezone(options.timeZone ?? '') ? options.timeZone : undefined;
}

/**
 * Tell the ISO calendar day of an instant in a zone.
 * @param {string|number|Date} value the instant
 * @param {string|undefined} zone the time zone
 * @returns {string} the day, such as 2026-11-26
 */
function calendarDay(value, zone) {
  const fields = Object.fromEntries(new Intl.DateTimeFormat('en-CA', { timeZone: zone, year: 'numeric', month: '2-digit', day: '2-digit' })
    .formatToParts(new Date(value)).map((part) => [part.type, part.value]));
  return `${fields.year}-${fields.month}-${fields.day}`;
}

/** Break an ISO calendar day into weekday, day, month, and year parts in one consistent order. */
function dayParts(day, locale = 'en-GB') {
  return Object.fromEntries(new Intl.DateTimeFormat(locale, {
    timeZone: 'UTC', weekday: 'short', day: 'numeric', month: 'short', year: 'numeric',
  }).formatToParts(new Date(`${day}T12:00:00Z`)).filter((part) => part.type !== 'literal').map((part) => [part.type, part.value]));
}

/**
 * Format an instant as a short day in the task timezone, such as `Sat 14 Nov` (adding the year when different from now).
 * @param {string|number|Date} value the instant
 * @param {{locale?: string, timeZone?: string, now?: Date}} [options] the day options
 * @returns {string} the short day text
 */
export function shortDay(value, options = {}) {
  const zone = zoneOf(options);
  const parts = dayParts(calendarDay(value, zone), options.locale ?? 'en-GB');
  const year = parts.year !== calendarDay(options.now ?? new Date(), zone).slice(0, 4) ? ` ${parts.year}` : '';
  return `${parts.weekday} ${parts.day} ${parts.month}${year}`;
}

/**
 * Format the heading and full-date tooltip of a recurring period for Status period navigation (`TSK-25`).
 * @param {object} occurrence the occurrence
 * @param {object|null} rules the task's lifecycle rules
 * @param {boolean} isCurrent whether the occurrence is the current period
 * @param {{locale?: string, timeZone?: string, now?: Date}} [options] the day options
 * @returns {{text: string, title: string}} the heading text and tooltip
 */
export function periodHeading(occurrence, rules, isCurrent, options = {}) {
  const zone = zoneOf(options);
  const locale = options.locale ?? 'en-GB';
  const days = periodDays(occurrence, options);
  const todayDay = calendarDay(options.now ?? new Date(), zone);
  const nowYear = todayDay.slice(0, 4);
  const first = dayParts(days.first, locale);
  const full = (parts) => `${parts.weekday} ${parts.day} ${parts.month} ${parts.year}`;
  if (days.oneDay) {
    const date = `${first.weekday} ${first.day} ${first.month}${first.year !== nowYear ? ` ${first.year}` : ''}`;
    return { text: isCurrent && days.first === todayDay ? `${STRINGS.today}, ${date}` : date, title: full(first) };
  }
  const last = dayParts(days.last, locale);
  const sameYear = first.year === last.year;
  const sameMonth = sameYear && days.first.slice(5, 7) === days.last.slice(5, 7);
  const yearTail = last.year !== nowYear ? ` ${last.year}` : '';
  const range = sameMonth ? `${first.day} – ${last.day} ${last.month}${yearTail}`
    : sameYear ? `${first.day} ${first.month} – ${last.day} ${last.month}${yearTail}`
      : `${first.day} ${first.month} ${first.year} – ${last.day} ${last.month} ${last.year}`;
  const unit = rules?.['recurrence-unit'];
  const single = (rules?.['recurrence-interval'] ?? 1) === 1;
  const currentPrefix = { week: STRINGS.thisWeek, month: STRINGS.thisMonth, year: STRINGS.thisYear }[unit];
  let text = range;
  if (isCurrent && single && currentPrefix && days.first <= todayDay && todayDay <= days.last) {
    text = `${currentPrefix}, ${unit === 'year' && sameYear ? first.year : range}`;
  }
  else if (!isCurrent && single && unit === 'year' && sameYear && days.first.endsWith('-01-01') && days.last.endsWith('-12-31')) {
    text = first.year;
  }
  return { text, title: `${full(first)} – ${full(last)}` };
}

/**
 * Tell the first and last calendar day of an occurrence's period; an open period without due time runs until now.
 * @param {object} occurrence the occurrence, with `start-time`, and `due-time` or `close-time`
 * @param {{timeZone?: string, now?: Date}} options the day options
 * @returns {{first: string, last: string, oneDay: boolean}} the days
 */
export function periodDays(occurrence, options) {
  const zone = zoneOf(options);
  const end = occurrence['due-time'] ?? occurrence['close-time'] ?? (options.now ?? new Date()).toISOString();
  const first = calendarDay(occurrence['start-time'], zone);
  const last = calendarDay(Math.max(Date.parse(occurrence['start-time']), Date.parse(end) - 1), zone);
  return { first, last, oneDay: first === last };
}

/**
 * Name the author of an event or a note: You, Collaborator, or Former member for a deleted account.
 * @param {object} record the event or note, with `owner-id` and, once synced, `revision`
 * @param {string|number|null} userId the signed-in user, or null in local mode
 * @returns {string} the name
 */
export function recordAuthor(record, userId) {
  const owner = record['owner-id'] ?? null;
  if (userId === null || userId === undefined || (owner !== null && String(owner) === String(userId)) || (owner === null && record.revision === undefined)) {
    return STRINGS.you;
  }
  return owner === null ? STRINGS.formerMember : STRINGS.collaborator;
}

/**
 * Create the time of a record: the clock in a one-day period, otherwise the weekday, day, and clock.
 * @param {Document} doc the document
 * @param {string|number|Date} value the instant
 * @param {boolean} oneDay whether the record's period is one day
 * @param {{locale?: string, timeZone?: string, now?: Date}} options the day options
 * @returns {HTMLTimeElement} the time, with the full date as its tooltip
 */
export function recordTime(doc, value, oneDay, options) {
  const time = doc.createElement('time');
  time.dateTime = new Date(value).toISOString();
  time.title = editorDay(value, options).title;
  const fields = Object.fromEntries(new Intl.DateTimeFormat(options.locale ?? 'en-GB', {
    timeZone: zoneOf(options), weekday: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
  }).formatToParts(new Date(value)).filter((part) => part.type !== 'literal').map((part) => [part.type, part.value]));
  const clock = `${fields.hour}:${fields.minute}`;
  time.textContent = oneDay ? clock : `${fields.weekday} ${fields.day}, ${clock}`;
  return time;
}

/**
 * Create one record: its time line with the author after the time, then its text and comment indented below.
 * @param {Document} doc the document
 * @param {{time: string, who: string, text: string, comment?: string, oneDay: boolean, options: object}} record the parts and day options
 * @returns {HTMLLIElement} the record, for a `.records` list
 */
export function recordItem(doc, { time, who, text, comment = '', oneDay, options }) {
  const item = el(doc, 'li', 'record');
  const line = el(doc, 'span', 'record__time');
  line.append(recordTime(doc, time, oneDay, options), el(doc, 'span', 'record__who', ` · ${who}`));
  item.append(line, el(doc, 'span', 'record__text', text));
  if (comment) {
    const note = el(doc, 'span', 'record__comment');
    note.append(...renderLinks(comment, doc));
    item.append(note);
  }
  return item;
}

/**
 * Create one entry row shared by Status and quick entry (`TSK-24`): time column, value and comment column,
 * and optional trailing actions (or a leading checkbox in Select mode).
 * @param {Document} doc the document
 * @param {{id?: string, time: string|number|Date, who?: string, text: string, comment?: string, oneDay: boolean,
 *   options: object, select?: boolean, checked?: boolean, selectLabel?: string, actions?: HTMLElement[]}} entry the entry parts
 * @returns {HTMLLIElement} the `.entry` list item for an `.entries` list
 */
export function entryItem(doc, { id, time, who = '', text, comment = '', oneDay, options, select = false, checked = false, selectLabel = '', actions = [] }) {
  const item = el(doc, 'li', select ? 'entry entry--select' : 'entry');
  if (id !== undefined) {
    item.dataset.entry = id;
  }
  if (select) {
    const pick = el(doc, 'input', 'checkbox__control entry__pick');
    pick.type = 'checkbox';
    pick.checked = checked;
    pick.setAttribute('aria-label', selectLabel || `Select ${text}`);
    item.append(pick);
  }
  const timeLine = el(doc, 'span', 'entry__time');
  timeLine.append(recordTime(doc, time, oneDay, options));
  if (who) {
    const author = el(doc, 'span', 'entry__who', ` · ${who}`);
    author.title = who;
    timeLine.append(author);
  }
  const body = el(doc, 'span', 'entry__body');
  body.append(el(doc, 'span', 'entry__value', text));
  if (comment) {
    const note = el(doc, 'span', 'entry__comment');
    note.append(...renderLinks(comment, doc));
    body.append(note);
  }
  item.append(timeLine, body);
  if (!select && actions.length) {
    item.append(...actions);
  }
  return item;
}
