/**
 * Records: the shared look of an entry, a change, or a note in the task editor's Status and History tabs.
 *
 * A record takes a time line, the time then " · " and its author, with its contents indented below:
 * the value or change, then a muted multiline comment. Times inside a one-day period show the clock;
 * longer periods add the weekday and day, such as "Mon 16, 19:10". The time's tooltip names the full date.
 * See docs/specs/ui-design.md, Task Editor.
 */

import { isValidTimezone } from '../core/periods.js';
import { editorDay } from './editor-day.js';
import { make as el } from '../ui/dom.js';
import { renderLinks } from '../ui/markdown.js';

const STRINGS = Object.freeze({ you: 'You', collaborator: 'Collaborator', formerMember: 'Former member' });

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
