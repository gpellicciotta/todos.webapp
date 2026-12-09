/**
 * Quick add: read lists, a due time, and a recurrence from bracket tags typed in the add field, such as
 * `Water plants [due: tomorrow 9am] [Home]` (`TSK-14`, `TSK-16`).
 *
 * The parser is a pure function of the text, the current time, and the lists, and works offline in US English.
 * Only a bracket starts syntax; a word outside brackets, such as `tomorrow`, always stays in the description.
 * - `[name]` and `[list: name]` name an addable list, ignoring case, accents, and repeated or surrounding spaces.
 * - `[due: when]` sets the due time from a date, a time, or both in either order. Dates are `today`, `tomorrow`,
 *   a full weekday name for the next such day, or `yyyy-mm-dd`. Times are `hh:mm` in 24-hour form, or `h pm` and
 *   `h:mm am`, with or without the space.
 * - `[repeat: rule]` sets the recurrence: `daily`, `weekly`, `monthly`, `yearly`, or `every [N] unit[s]`, then in any
 *   order `from` or `starting yyyy-mm-dd`, `until yyyy-mm-dd`, and `for N times`.
 * Keywords ignore case and spaces around the colon, and come from one table of words per language, of which only
 * English ships. The keyword wins: `[due: tax]` is never a list, while `[list: due: tax]` names the list `due: tax`.
 * Only the first readable `[due:]` and the first readable `[repeat:]` count, and a `[due:]` next to a `[repeat:]` is
 * not read, since a recurring task has no due time. A tag the parser cannot read stays in the description with its
 * brackets and adds a warning. A backslash before a bracket keeps it as text, such as `\[Home]`.
 * `suggestTags` offers the keywords and values to complete a tag while the user types it.
 * When nothing would be left of the description, the whole text is the description and sets nothing.
 */

import { foldText } from './list-find.js';
import { can, listRole } from './permissions.js';

const DAY_MS = 86_400_000;
const ISO_DATE = /^(\d{4})-(\d{2})-(\d{2})$/;
const CLOCK = /^([01]?\d|2[0-3]):([0-5]\d)$/;
const MERIDIEM = /^(\d{1,2})(?::([0-5]\d))?(am|pm)$/i;
const HOUR = /^\d{1,2}(?::[0-5]\d)?$/;
const AM_PM = /^(am|pm)$/i;
const WHOLE_NUMBER = /^\d+$/;
const KEYWORD_HEAD = /^\s*([^\s:]+)\s*:\s*/;
const TAG_GROUP = /(\\)?\[((?:\\\]|[^\]])*)\]/g;
const MARK = /\uE000(\d+)\uE001/g;
const MIN_INTERVAL = 1;
const MAX_INTERVAL = 99;

/**
 * The words quick add reads, per language; a later task adds languages beside `en`.
 * Weekday names start at Sunday, matching `Date.getDay()`.
 */
const WORD_TABLES = Object.freeze({
  en: Object.freeze({
    keywords: Object.freeze({ list: ['list'], due: ['due'], repeat: ['repeat'] }),
    today: ['today'],
    tomorrow: ['tomorrow'],
    weekdays: Object.freeze(['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday']),
    rules: Object.freeze({ daily: 'day', weekly: 'week', monthly: 'month', yearly: 'year' }),
    units: Object.freeze({ day: 'day', days: 'day', week: 'week', weeks: 'week', month: 'month', months: 'month', year: 'year', years: 'year' }),
    every: ['every'],
    from: ['from', 'starting'],
    until: ['until'],
    for: ['for'],
    times: ['times', 'time'],
  }),
});
const WORDS = WORD_TABLES.en;
/** The word that a `[due: …]` tag starts with, for the text that the due picker writes. */
export const DUE_KEYWORD = WORDS.keywords.due[0];

/** Preview strings, for the strings module of TEC-13 to absorb. */
const STRINGS = Object.freeze({
  today: 'today',
  tomorrow: 'tomorrow',
  due: (when) => `Due ${when}`,
  repeats: (rule) => `Repeats ${rule}`,
  repeatEvery: (interval, unit) => (interval === 1 ? `every ${unit}` : `every ${interval} ${unit}s`),
  repeatNames: Object.freeze({ day: 'daily', week: 'weekly', month: 'monthly', year: 'yearly' }),
  from: (date) => `from ${date}`,
  until: (date) => `until ${date}`,
  count: (count) => `for ${count} ${count === 1 ? 'time' : 'times'}`,
  unreadable: (tag) => `Can’t read “${tag}”`,
  noDueTime: ': a repeating task has no due time',
  leftAsText: (tags) => `Left as text: ${tags.map((tag) => `“${tag}”`).join(', ')}`,
  lists: (names) => `${names.length === 1 ? 'List' : 'Lists'}: ${names.join(', ')}`,
  separator: ' · ',
});

/**
 * Tell whether a lowercase word is in a list of words.
 * @param {string[]} words the words of one table entry
 * @param {string} word the lowercase word
 * @returns {boolean} true when it is one of them
 */
function isWord(words, word) {
  return words.includes(word);
}

/**
 * Look a word up in a table of words, ignoring inherited names such as `constructor`.
 * @param {object} table the table
 * @param {string|undefined} word the lowercase word
 * @returns {string|undefined} the table value, or undefined when the table has no such word of its own
 */
function ownValue(table, word) {
  return word !== undefined && Object.hasOwn(table, word) ? table[word] : undefined;
}

/**
 * Read a valid `yyyy-mm-dd` calendar date.
 * @param {string} token the token
 * @returns {Date|null} the date at local midnight, or null
 */
function readIsoDate(token) {
  const iso = ISO_DATE.exec(token);
  if (!iso) {
    return null;
  }
  const [year, month, day] = iso.slice(1).map(Number);
  const date = new Date(year, month - 1, day);
  return date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day ? date : null;
}

/**
 * Read a date token as a local date.
 * @param {string} token the token
 * @param {Date} now the current time
 * @returns {{date: Date, weekday: boolean}|null} the date at local midnight, and whether it names a weekday
 */
function readDate(token, now) {
  const lower = token.toLowerCase();
  const offset = isWord(WORDS.today, lower) ? 0 : isWord(WORDS.tomorrow, lower) ? 1 : null;
  if (offset !== null) {
    return { date: new Date(now.getFullYear(), now.getMonth(), now.getDate() + offset), weekday: false };
  }
  const weekday = WORDS.weekdays.indexOf(lower);
  if (weekday >= 0) {
    const ahead = (weekday - now.getDay() + 7) % 7;
    return { date: new Date(now.getFullYear(), now.getMonth(), now.getDate() + ahead), weekday: true };
  }
  const date = readIsoDate(token);
  return date ? { date, weekday: false } : null;
}

/**
 * Read a time from one token, or from an hour token followed by `am` or `pm`.
 * @param {string} token the token
 * @param {string|undefined} next the token after it
 * @returns {{hours: number, minutes: number, used: number}|null} the time and the number of tokens it used
 */
function readTime(token, next) {
  const split = HOUR.test(token) && next !== undefined && AM_PM.test(next);
  const joined = MERIDIEM.exec(split ? token + next : token);
  const hour = Number(joined?.[1]);
  if (joined && hour >= 1 && hour <= 12) {
    const pm = joined[3].toLowerCase() === 'pm';
    return { hours: (hour % 12) + (pm ? 12 : 0), minutes: Number(joined[2] ?? 0), used: split ? 2 : 1 };
  }
  const clock = CLOCK.exec(token);
  return clock ? { hours: Number(clock[1]), minutes: Number(clock[2]), used: 1 } : null;
}

/**
 * Format a local date as `yyyy-mm-dd`.
 * @param {Date} date the date
 * @returns {string} the date
 */
function isoDay(date) {
  const pad = (value) => String(value).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

/**
 * Fold a list name for matching, preserving punctuation and normalizing whitespace.
 * @param {string} name the name
 * @returns {string} the key
 */
export function tagKey(name) {
  return foldText(name.trim()).replace(/\s+/g, ' ');
}

/**
 * Split a tag body into its keyword and value.
 * @param {string} body the text between the brackets, unescaped
 * @returns {{keyword: string, value: string}|null} the canonical keyword and the text after the colon, or null for a plain name
 */
function splitKeyword(body) {
  const head = KEYWORD_HEAD.exec(body);
  const word = head?.[1].toLowerCase();
  const keyword = word && Object.keys(WORDS.keywords).find((name) => isWord(WORDS.keywords[name], word));
  return keyword ? { keyword, value: body.slice(head[0].length) } : null;
}

/** Find the unclosed list query before the caret. */
export function listQueryAt(text, caret) {
  if (caret <= 0) {
    return null;
  }
  const start = text.lastIndexOf('[', caret - 1);
  if (start < 0 || text[start - 1] === '\\') {
    return null;
  }
  const query = text.slice(start + 1, caret);
  if (/(^|[^\\])\]/.test(query)) {
    return null;
  }
  return { start, query: query.replace(/\\\]/g, ']') };
}

/**
 * Find the unclosed tag before the caret, with its keyword.
 * @param {string} text the typed text
 * @param {number} caret the caret position
 * @returns {{start: number, query: string, keyword: string|null, value: string}|null} the offset of the bracket, the text
 *   after it, the canonical keyword (`list`, `due`, or `repeat`) or null for a plain name, and the text after the colon
 */
export function tagAt(text, caret) {
  const group = listQueryAt(text, caret);
  if (!group) {
    return null;
  }
  const split = splitKeyword(group.query);
  return { ...group, keyword: split?.keyword ?? null, value: split ? split.value : group.query };
}

/** The order in which suggestions list the keywords. */
const KEYWORD_ORDER = Object.freeze(['due', 'repeat', 'list']);
const MAX_LIST_SUGGESTIONS = 8;
/** The repeat rules offered with an interval, which suggest `every 2 weeks`. */
const SUGGESTED_INTERVAL = 2;
/** The days after today that the due suggestions name by weekday, starting two days ahead, since today and tomorrow have words. */
const SUGGESTED_WEEKDAYS = Object.freeze([2, 3, 4, 5, 6]);

/**
 * Find the unit name that the word table spells in the singular or the plural.
 * The table lists the singular before the plural of each unit.
 * @param {string} unit the canonical unit, such as `week`
 * @param {boolean} plural whether to return the plural
 * @returns {string} the word, such as `weeks`
 */
function unitWord(unit, plural) {
  const spellings = Object.keys(WORDS.units).filter((word) => WORDS.units[word] === unit);
  return plural ? spellings.at(-1) : spellings[0];
}

/**
 * List the due values to suggest: today, tomorrow, then the weekdays of the next days.
 * @param {Date} now the current time
 * @returns {{text: string, open: boolean}[]} the values; none of them needs more text
 */
function dueValues(now) {
  const days = SUGGESTED_WEEKDAYS.map((ahead) => WORDS.weekdays[(now.getDay() + ahead) % 7]);
  return [WORDS.today[0], WORDS.tomorrow[0], ...days].map((text) => ({ text, open: false }));
}

/**
 * List the repeat values to suggest: each rule word, then common forms with an interval and with a date clause.
 * @returns {{text: string, open: boolean}[]} the values; those that end in `from` or `until` stay open for a date
 */
function repeatValues() {
  const every = WORDS.every[0];
  const weeks = `${every} ${SUGGESTED_INTERVAL} ${unitWord('week', true)}`;
  return [
    ...Object.keys(WORDS.rules).map((text) => ({ text, open: false })),
    { text: weeks, open: false },
    { text: `${weeks} ${WORDS.from[0]}`, open: true },
    { text: `${every} ${unitWord('month', false)} ${WORDS.until[0]}`, open: true },
    { text: `${every} ${unitWord('year', false)}`, open: false },
  ];
}

/**
 * Suggest completions for the unclosed tag before the caret (`TSK-14`).
 * - After `[`: the addable lists matching the typed text, then the keywords `due:`, `repeat:`, and `list:` that start with it.
 * - After `[due:` or `[repeat:`: the values that start with the typed value.
 * - After `[list:`: the addable lists matching the typed value.
 * A keyword and a value that needs a date, such as `every 2 weeks from`, leave their tag open; the rest close it.
 * The words come from the same table as the parser, so a language added there is suggested too.
 * @param {string} text the typed text
 * @param {number} caret the caret position
 * @param {object} [options] suggestion options
 * @param {Date} [options.now] the current time, for weekday names
 * @param {object[]} [options.lists] the live lists; only those the user may add tasks to are offered (`SHR-4`)
 * @returns {{start: number, options: {kind: 'list'|'keyword'|'value', label: string, text: string, open: boolean}[]}|null}
 *   the offset of the bracket and the options in display order, each with the text that replaces the tag, or null when the
 *   caret is in no unclosed tag; the options are empty when nothing matches
 */
export function suggestTags(text, caret, { now = new Date(), lists = [] } = {}) {
  const tag = tagAt(text, caret);
  if (!tag) {
    return null;
  }
  const options = [];
  if (tag.keyword === null || tag.keyword === 'list') {
    const key = tagKey(tag.value);
    const matches = lists.filter((list) => can(listRole(list), 'add-to-list') && tagKey(list.name ?? '').includes(key));
    matches.sort((a, b) => Number(tagKey(b.name).startsWith(key)) - Number(tagKey(a.name).startsWith(key)));
    for (const list of matches.slice(0, MAX_LIST_SUGGESTIONS)) {
      options.push({ kind: 'list', label: list.name, text: `[${list.name.replace(/\]/g, '\\]')}]`, open: false });
    }
  }
  if (tag.keyword === null) {
    const key = tagKey(tag.value);
    for (const name of KEYWORD_ORDER) {
      const word = `${WORDS.keywords[name][0]}:`;
      if (word.startsWith(key)) {
        options.push({ kind: 'keyword', label: word, text: `[${word} `, open: true });
      }
    }
  }
  else if (tag.keyword !== 'list') {
    const word = WORDS.keywords[tag.keyword][0];
    const typed = tag.value.toLowerCase();
    for (const { text: value, open } of tag.keyword === 'due' ? dueValues(now) : repeatValues()) {
      if (value.startsWith(typed)) {
        options.push({ kind: 'value', label: value, text: open ? `[${word}: ${value} ` : `[${word}: ${value}]`, open });
      }
    }
  }
  return { start: tag.start, options };
}

/**
 * Read the value of a `[due: ...]` tag.
 * @param {string} value the text after the colon
 * @param {Date} now the current time
 * @returns {{due: string, dateOnly: boolean}|null} the due time, or null when unreadable
 */
function readDue(value, now) {
  const words = value.trim() === '' ? [] : value.trim().split(/\s+/);
  let date = null;
  let time = null;
  for (let index = 0; index < words.length; index += 1) {
    const day = date === null ? readDate(words[index], now) : null;
    if (day) {
      date = day;
      continue;
    }
    const clock = time === null ? readTime(words[index], words[index + 1]) : null;
    if (!clock) {
      return null;
    }
    time = clock;
    index += clock.used - 1;
  }
  if (!date && !time) {
    return null;
  }
  const start = date?.date ?? new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const at = (base) => new Date(base.getFullYear(), base.getMonth(), base.getDate(), time?.hours ?? 23, time?.minutes ?? 59);
  let due = at(start);
  // A weekday or a time alone means the next one still to come.
  if ((!date || date.weekday) && due <= now) {
    due = at(new Date(start.getFullYear(), start.getMonth(), start.getDate() + (date ? 7 : 1)));
  }
  return time ? { due: due.toISOString(), dateOnly: false } : { due: isoDay(due), dateOnly: true };
}

/**
 * Find the extent of the tag that holds the caret, closed or not.
 * @param {string} text the typed text
 * @param {number} caret the caret position
 * @returns {{start: number, close: number, end: number, bodyEnd: number}|null} the offset of the bracket, of the closing
 *   bracket or -1 while the tag is open, the offset after the tag (the caret while it is open), and the end of its text
 */
export function tagExtent(text, caret) {
  const group = listQueryAt(text, caret);
  if (!group) {
    return null;
  }
  let close = -1;
  for (let index = caret; index < text.length; index += 1) {
    if (text[index] === '[') {
      break;
    }
    if (text[index] === ']' && text[index - 1] !== '\\') {
      close = index;
      break;
    }
  }
  return { start: group.start, close, end: close >= 0 ? close + 1 : caret, bodyEnd: close >= 0 ? close : caret };
}

/**
 * Read the date and the time that a due value holds so far, for the inputs of the due picker.
 * Unlike `readDue`, it reads what it can from a value that is partly typed; a weekday is the next one still to come.
 * @param {string} value the text after the colon
 * @param {Date} now the current time
 * @returns {{date: string, time: string}} the date as `yyyy-mm-dd` and the time as `hh:mm`, each empty when missing
 */
function dueParts(value, now) {
  const words = value.trim() === '' ? [] : value.trim().split(/\s+/);
  let date = null;
  let time = null;
  for (let index = 0; index < words.length; index += 1) {
    const day = date === null ? readDate(words[index], now) : null;
    if (day) {
      date = day;
      continue;
    }
    const clock = time === null ? readTime(words[index], words[index + 1]) : null;
    if (clock) {
      time = clock;
      index += clock.used - 1;
    }
  }
  let day = date?.date ?? null;
  if (day && date.weekday && new Date(day.getFullYear(), day.getMonth(), day.getDate(), time?.hours ?? 23, time?.minutes ?? 59) <= now) {
    day = new Date(day.getFullYear(), day.getMonth(), day.getDate() + 7);
  }
  const pad = (number) => String(number).padStart(2, '0');
  return { date: day ? isoDay(day) : '', time: time ? `${pad(time.hours)}:${pad(time.minutes)}` : '' };
}

/**
 * Find the picker that the caret calls for (`TSK-14`): a date and time for a `[due: ...]` tag, and a date for the date
 * after `from`, `starting`, or `until` in a `[repeat: ...]` tag. The tag may be empty, partly typed, or complete.
 * @param {string} text the typed text
 * @param {number} caret the caret position
 * @param {object} [options] picker options
 * @param {Date} [options.now] the current time, for weekday names
 * @returns {{kind: 'due'|'date', date: string, time: string}|null} the kind and the values the typed text holds so far, as
 *   `yyyy-mm-dd` and `hh:mm` or empty, with the place `writePick` replaces; null when the caret calls for no picker
 */
export function pickerAt(text, caret, { now = new Date() } = {}) {
  const tag = tagAt(text, caret);
  const extent = tagExtent(text, caret);
  if (!tag || !extent || (tag.keyword !== 'due' && tag.keyword !== 'repeat')) {
    return null;
  }
  const raw = text.slice(extent.start + 1, extent.bodyEnd);
  const head = KEYWORD_HEAD.exec(raw);
  if (!head) {
    return null;
  }
  const place = { start: extent.start, end: extent.end, closed: extent.close >= 0 };
  const value = raw.slice(head[0].length);
  if (tag.keyword === 'due') {
    return { kind: 'due', ...dueParts(value, now), ...place };
  }
  const valueStart = extent.start + 1 + head[0].length;
  const tokens = [...value.matchAll(/\S+/g)].map((match) => ({
    word: match[0].toLowerCase(), from: valueStart + match.index, to: valueStart + match.index + match[0].length,
  }));
  const isClause = (word) => isWord(WORDS.from, word) || isWord(WORDS.until, word);
  for (let index = 0; index < tokens.length; index += 1) {
    if (!isClause(tokens[index].word)) {
      continue;
    }
    const next = tokens[index + 1];
    const day = next && !isClause(next.word) ? next : null;
    const limit = day ? day.to : next ? next.from : extent.bodyEnd;
    if (caret > tokens[index].to && caret <= limit) {
      const iso = day ? readIsoDate(day.word) : null;
      return {
        kind: 'date', date: iso ? isoDay(iso) : '', time: '', ...place,
        keywordEnd: tokens[index].to, slotEnd: day ? day.to : next ? next.from : extent.bodyEnd,
      };
    }
  }
  return null;
}

/**
 * Write the value chosen in a picker into the text, in place of the tag or of the date it was opened for.
 * A due tag is replaced whole; a date replaces the date of its `from`, `starting`, or `until` clause and keeps the rest of the
 * tag, closing it when it was open. A space follows the tag, and the caret goes after it, like a chosen suggestion.
 * @param {string} text the typed text the picker was found in
 * @param {object} found the result of `pickerAt` for that text
 * @param {{date?: string, time?: string}} chosen the date as `yyyy-mm-dd` and the time as `hh:mm`
 * @returns {{value: string, caret: number}|null} the new text and caret, or null when the chosen value holds nothing valid
 */
export function writePick(text, found, { date = '', time = '' } = {}) {
  const validDate = readIsoDate(date) ? date : '';
  const validTime = /^([01]\d|2[0-3]):[0-5]\d$/.test(time) ? time : '';
  let tag;
  if (found.kind === 'due') {
    const parts = [validDate, validTime].filter(Boolean);
    if (parts.length === 0) {
      return null;
    }
    tag = `[${DUE_KEYWORD}: ${parts.join(' ')}]`;
  }
  else {
    if (!validDate) {
      return null;
    }
    const rest = found.closed ? text.slice(found.slotEnd, found.end) : ']';
    tag = `${text.slice(found.start, found.keywordEnd)} ${validDate}${/^[\s\]]/.test(rest) ? '' : ' '}${rest}`;
  }
  const tail = text.slice(found.end);
  const space = tail.startsWith(' ') ? '' : ' ';
  return { value: text.slice(0, found.start) + tag + space + tail, caret: found.start + tag.length + 1 };
}

/**
 * Read the value of a `[repeat: ...]` tag.
 * @param {string} value the text after the colon
 * @returns {{unit: string, interval: number, startDate: string|null, endDate: string|null, endCount: number|null}|null}
 *   the recurrence, or null when unreadable
 */
function readRecurrence(value) {
  const words = value.trim() === '' ? [] : value.trim().toLowerCase().split(/\s+/);
  const first = words[0];
  let unit = ownValue(WORDS.rules, first);
  let interval = 1;
  let index = 1;
  if (!unit && isWord(WORDS.every, first)) {
    if (WHOLE_NUMBER.test(words[1] ?? '')) {
      interval = Number(words[1]);
      index = 2;
    }
    unit = ownValue(WORDS.units, words[index]);
    index += 1;
  }
  if (!unit || interval < MIN_INTERVAL || interval > MAX_INTERVAL) {
    return null;
  }
  let start = null;
  let end = null;
  let endCount = null;
  while (index < words.length) {
    const word = words[index];
    const next = words[index + 1] ?? '';
    if (isWord(WORDS.from, word) && start === null) {
      start = readIsoDate(next);
      index += 2;
      if (!start) {
        return null;
      }
    }
    else if (isWord(WORDS.until, word) && end === null) {
      end = readIsoDate(next);
      index += 2;
      if (!end) {
        return null;
      }
    }
    else if (isWord(WORDS.for, word) && endCount === null && WHOLE_NUMBER.test(next) && Number(next) >= 1
      && isWord(WORDS.times, words[index + 2] ?? '')) {
      endCount = Number(next);
      index += 3;
    }
    else {
      return null;
    }
  }
  if (start && end && start > end) {
    return null;
  }
  return { unit, interval, startDate: start && isoDay(start), endDate: end && isoDay(end), endCount };
}

/**
 * Parse the text of the add field.
 * @param {string} text the typed text
 * @param {object} [options] parse options
 * @param {Date} [options.now] the current time
 * @param {object[]} [options.lists] the live lists; only those the user may add tasks to match (`SHR-4`)
 * @returns {{description: string, due: string|null, dateOnly: boolean, lists: object[], recurrence: object|null,
 *   warnings: {tag: string, reason: string}[]}} the trimmed description without the recognized tags; the due time as
 *   `yyyy-mm-dd` for a date alone (`TSK-6`), or as an ISO date-time; whether it is a date alone; the tagged lists, each
 *   once, in typed order; the recurrence as `{unit, interval, startDate, endDate, endCount}` with dates as
 *   `yyyy-mm-dd`, in the timezone of the caller; and one warning per tag that stays text because it is unreadable
 *   (`unreadable`) or conflicts with a recurrence (`repeat-has-no-due`)
 */
export function parseQuickAdd(text, { now = new Date(), lists = [] } = {}) {
  const trimmed = text.trim();
  const literal = { description: trimmed, due: null, dateOnly: false, lists: [], recurrence: null, warnings: [] };
  const addable = new Map();
  for (const list of lists) {
    const key = tagKey(list.name ?? '');
    if (key && !addable.has(key) && can(listRole(list), 'add-to-list')) {
      addable.set(key, list);
    }
  }
  // First pass: classify every bracket group; each leaves a mark in the text until the groups are decided.
  const groups = [];
  let changed = false;
  const marked = trimmed.replace(TAG_GROUP, (group, escaped, inner) => {
    const mark = `\uE000${groups.length}\uE001`;
    if (escaped) {
      changed = true;
      groups.push({ text: group.slice(1), removed: false });
      return mark;
    }
    const body = inner.replace(/\\\]/g, ']');
    const split = splitKeyword(body);
    const entry = { text: group, removed: false, warning: null };
    if (!split) {
      entry.list = addable.get(tagKey(body));
    }
    else if (split.keyword === 'list') {
      entry.list = addable.get(tagKey(split.value));
      entry.warning = entry.list ? null : 'unreadable';
    }
    else if (split.keyword === 'due') {
      entry.due = readDue(split.value, now);
      entry.warning = entry.due ? null : 'unreadable';
    }
    else {
      entry.recurrence = readRecurrence(split.value);
      entry.warning = entry.recurrence ? null : 'unreadable';
    }
    groups.push(entry);
    return mark;
  });
  // Second pass: the first readable repeat and due count; later ones, and a due next to a repeat, stay text.
  const tagged = [];
  let due = null;
  let recurrence = null;
  for (const entry of groups.filter((group) => group.recurrence)) {
    if (recurrence) {
      entry.warning = 'unreadable';
    }
    else {
      recurrence = entry.recurrence;
    }
  }
  for (const entry of groups.filter((group) => group.due)) {
    if (recurrence) {
      entry.warning = 'repeat-has-no-due';
    }
    else if (due) {
      entry.warning = 'unreadable';
    }
    else {
      due = entry.due;
    }
  }
  for (const entry of groups) {
    entry.removed = !entry.warning && Boolean(entry.list || entry.due || entry.recurrence);
    if (entry.removed) {
      changed = true;
      if (entry.list && !tagged.includes(entry.list)) {
        tagged.push(entry.list);
      }
    }
  }
  const words = marked.replace(MARK, (all, index) => (groups[Number(index)].removed ? ' ' : all)).trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) {
    return literal;
  }
  const joined = changed ? words.join(' ') : marked;
  const description = joined.replace(MARK, (all, index) => groups[Number(index)].text);
  const warnings = groups.filter((entry) => entry.warning).map((entry) => ({ tag: entry.text, reason: entry.warning }));
  return {
    description,
    due: due?.due ?? null,
    dateOnly: due?.dateOnly ?? false,
    lists: tagged,
    recurrence,
    warnings,
  };
}

/**
 * Describe a recurrence, such as `every 2 weeks from Jan 4, 2027`, in US English.
 * @param {{unit: string, interval: number, startDate: string|null, endDate: string|null, endCount: number|null}} rule the recurrence
 * @returns {string} the words after `Repeats`
 */
function describeRecurrence({ unit, interval, startDate, endDate, endCount }) {
  const day = (iso) => {
    const date = readIsoDate(iso);
    return new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric' }).format(date);
  };
  return [
    interval === 1 ? STRINGS.repeatNames[unit] : STRINGS.repeatEvery(interval, unit),
    startDate && STRINGS.from(day(startDate)),
    endDate && STRINGS.until(day(endDate)),
    endCount && STRINGS.count(endCount),
  ].filter(Boolean).join(' ');
}

/**
 * Describe what an add will set, such as `Due tomorrow 18:00 · List: Home`, in US English (`TEC-12`).
 * @param {{due: string|null, dateOnly: boolean, lists: object[], recurrence?: object|null}} parsed a result of `parseQuickAdd`
 * @param {Date} [now] the current time
 * @returns {string} the preview, empty when the add sets nothing
 */
export function describeQuickAdd(parsed, now = new Date()) {
  const parts = [];
  if (parsed.due) {
    const iso = parsed.dateOnly ? ISO_DATE.exec(parsed.due) : null;
    const due = iso ? new Date(Number(iso[1]), Number(iso[2]) - 1, Number(iso[3])) : new Date(parsed.due);
    const midnight = (value) => new Date(value.getFullYear(), value.getMonth(), value.getDate()).getTime();
    const days = Math.round((midnight(due) - midnight(now)) / DAY_MS);
    let when;
    if (days === 0 || days === 1) {
      when = days === 0 ? STRINGS.today : STRINGS.tomorrow;
    }
    else if (days > 1 && days < 7) {
      when = new Intl.DateTimeFormat('en-US', { weekday: 'long' }).format(due);
    }
    else {
      const format = { month: 'short', day: 'numeric', ...(due.getFullYear() === now.getFullYear() ? {} : { year: 'numeric' }) };
      when = new Intl.DateTimeFormat('en-US', format).format(due);
    }
    const pad = (value) => String(value).padStart(2, '0');
    parts.push(STRINGS.due(parsed.dateOnly ? when : `${when} ${pad(due.getHours())}:${pad(due.getMinutes())}`));
  }
  if (parsed.recurrence) {
    parts.push(STRINGS.repeats(describeRecurrence(parsed.recurrence)));
  }
  if (parsed.lists.length > 0) {
    parts.push(STRINGS.lists(parsed.lists.map((list) => list.name)));
  }
  return parts.join(STRINGS.separator);
}

/**
 * Describe each tag that stays text, such as `Can’t read “[due: soon]”`, one line per warning.
 * @param {{warnings: {tag: string, reason: string}[]}} parsed a result of `parseQuickAdd`
 * @returns {string[]} the warning lines
 */
export function describeWarnings(parsed) {
  return parsed.warnings.map(({ tag, reason }) => STRINGS.unreadable(tag) + (reason === 'repeat-has-no-due' ? STRINGS.noDueTime : ''));
}

/**
 * Name the tags that an add leaves as text, such as `Left as text: “[due: soon]”`.
 * @param {{warnings: {tag: string}[]}} parsed a result of `parseQuickAdd`
 * @returns {string} the warning toast text, empty when nothing is left as text
 */
export function describeLeftAsText(parsed) {
  return parsed.warnings.length > 0 ? STRINGS.leftAsText(parsed.warnings.map(({ tag }) => tag)) : '';
}
