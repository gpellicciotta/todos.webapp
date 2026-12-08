/**
 * Task list: the task rows of All tasks and the list view, with their status buttons.
 *
 * A row shows the status button and the description, clamped to two lines by app-components.css.
 * Above target 1, a badge on the status icon shows the done and target counts, such as 2/3.
 * Under the description, a meta line shows the due time or the repeat interval, then up to two lists;
 * a row without either has no meta line. Overdue due text keeps its time and takes the danger color (`OVD-2`).
 * The open link fills the row and opens the task editor route.
 * A click on the status button follows the goal measure: Times logs one check (or unchecks a completed "at least 1"
 * task with Undo); Time spent, Amount, and Reading open quick entry under the row; `x` does the same (`TSK-4`).
 * Long-press or right-click on a Times status button, or `e` on the focused row, opens quick entry without logging.
 * A row whose click would post nothing marks the button `aria-disabled`, which keeps it focusable for the row keys.
 * Every Times log shows a toast with Details (editing that entry in quick entry) and Undo, which Ctrl+Z also runs.
 * The status button opens no menu: every other status action, and Complete for previous period, live in the task editor.
 * A recurring row shows its repeat interval, such as Weekly, instead of a due time, and is never overdue.
 * Past its period end it shows as `ready` with count 0 until the roll-over (the display rule), also on the minute tick.
 * A row has no More button or menu: the task editor adds to and removes from lists and deletes (`TSK-8`, `TSK-11`).
 * While moves are on, rows carry a drag handle, shown in the gutter on the hovered or focused row;
 * drags and the Alt keys of reorder.js move rows (`LV-3`).
 * Rendering again keeps focus on the same row control.
 * Rows are kept by key, the task id or, in a grouped list, the group and the task id, since a task of several lists
 * shows in each group: a render builds only the rows whose content changed and moves as few rows as it can,
 * and the clock tick redraws only meta lines whose due text changed (`TEC-16`).
 * A grouped list shows a header row before each group, with the group name and count (`VO-10`).
 * The count reads "6 of 10" while the view's filters hide tasks of the group, else the plain total.
 * A group is a card: the header and rows carry `data-gap`, `data-solo`, `data-card`, and `data-card-end` marks.
 * Headers are 32 px rows of the virtual list that take no selection or drag. Their one control, a button with
 * `aria-expanded`, collapses the group: its rows leave the list until it expands again.
 * A collapsed group stays collapsed by group key across renders and filter changes, for the life of the task list.
 * A list of more than 200 tasks renders only the rows in view plus a buffer, so 5000 tasks open fast (`TEC-16`).
 * Padding on the list and a margin on a row after a gap stand in for the rows left out, so the scroll height holds;
 * the offsets of the rows add up the row and header heights.
 * The focused row, the dragged row, and the selected row stay rendered with their neighbors,
 * so focus, Tab order, and drags survive a scroll. Rows carry `aria-setsize` and `aria-posinset`.
 * `markAdded` highlights a new task's row for two seconds and scrolls it into view, rendering it first when needed.
 */

import { applyEvent, displayTask, dueTimeOf, isRecurring, isStale, isUpcoming, recurrenceLabel, statusOf } from '../core/occurrences.js';
import { isOverdue } from '../core/overdue.js';
import { can, isSharedList, taskRole } from '../core/permissions.js';
import { durationWords, entryWords, formatMeasure, meterColor, overage, progressOf, trackOf } from '../core/progress.js';
import { make } from '../ui/dom.js';
import { renderLinks } from '../ui/markdown.js';
import { listFoods } from '../core/foods.js';
import { readFoodCatalogue } from '../core/preferences.js';
import { createQuickLog, formatPeriodHeadingParts } from './quick-log.js';
import { periodDays } from './records.js';

export { make };

const ICONS = 'img/icons.svg';
const SVG = 'http://www.w3.org/2000/svg';
const DAY_MS = 86_400_000;
const MAX_LIST_CHIPS = 2;
/** Lists up to this many tasks render every row; longer lists render the rows in view plus a buffer. */
const FULL_ROWS = 200;
/**
 * The rows rendered past each edge of the view, so a scroll shows built rows before the next update.
 * A list's first render leaves them out and adds them once its rows painted, so the view opens sooner.
 */
const BUFFER_ROWS = 20;
/** How long the row of a new task stays highlighted. */
const ADDED_MS = 2000;
/** The row height until a row was measured: the 48 px of the `--row-height` token. */
const ROW_PX = 48;
/** The header height until a header was measured: 32 px, two thirds of the row height. */
const HEADER_PX = 32;
/** The most renders for one change: each measures the rows that showed for the first time, so few are needed. */
const MAX_PASSES = 4;
/** Counter for unique task-row description IDs referenced by `aria-labelledby` on the stretched open link. */
let descriptionIds = 0;
/** Long-press hold time, move limit, and follow-up click swallow duration on a Times status button. */
const HOLD_MS = 400;
const HOLD_PX = 10;
const CLICK_MS = 300;

/** Status names, in lifecycle order. */
export const STATUS_LABELS = Object.freeze({
  ready: 'To do', 'in-progress': 'In progress', completed: 'Completed', failed: 'Failed', cancelled: 'Cancelled',
});

/** The measures that a row shows with a meter and a progress text, and whose status button opens the quick log. */
const GOAL_MEASURES = Object.freeze(['time', 'amount', 'reading']);
const LOG_NOUNS = Object.freeze({ time: 'time', amount: 'amount', reading: 'value' });
/** The group key and label of the upcoming rows (`TSK-20`). */
const UPCOMING_GROUP = 'upcoming';

/**
 * Tell whether an occurrence has a time, amount, or reading goal, which a row shows with a meter.
 * @param {object} occurrence the current occurrence
 * @returns {boolean} true for such a goal
 */
function isGoalRow(occurrence) {
  return GOAL_MEASURES.includes(progressOf(occurrence).measure);
}

/**
 * Tell whether an occurrence shows its done and target counts: a target above 1, or a count past a target of 1.
 * A time, amount, or reading goal shows a meter instead.
 * @param {object} occurrence the current occurrence
 * @returns {boolean} true when the counts show
 */
export function showsCount(occurrence) {
  return !isGoalRow(occurrence) && (occurrence['goal-target'] > 1 || occurrence.progress > 1);
}

/**
 * Return the done and target counts of an occurrence as words, such as `2 of 3 done`.
 * @param {object} occurrence the current occurrence
 * @returns {string} the counts
 */
export function countWords(occurrence) {
  return `${occurrence.progress} of ${occurrence['goal-target']} done`;
}

/** Row strings, for the strings module of TEC-13 to absorb. */
const STRINGS = Object.freeze({
  tick: (description, occurrence) => (showsCount(occurrence)
    ? `Tick ${description}, ${countWords(occurrence)}`
    : `Mark ${description} completed`),
  uncheck: (description) => `Mark ${description} not done`,
  inert: (description, occurrence, start) => `${description}, ${start ? 'upcoming' : STATUS_LABELS[occurrence.status].toLowerCase()}`
    + `${showsCount(occurrence) ? `, ${countWords(occurrence)}` : ''}`,
  statusHint: (occurrence, progress) => `${STATUS_LABELS[occurrence.status]}${showsCount(occurrence) ? `, ${countWords(occurrence)}` : ''}`
    + `${progress ? `, ${progress.name}` : ''}`,
  inertHint: 'Open the task to change its status.',
  marked: (status) => `Task marked ${STATUS_LABELS[status].toLowerCase()}.`,
  unchecked: (description) => `Marked ${description} not done.`,
  details: 'Details',
  ticked: (occurrence) => `Ticked, ${countWords(occurrence)}.`,
  failed: 'That change could not be saved.',
  yesterday: 'Yesterday',
  today: 'Today',
  tomorrow: 'Tomorrow',
  moreLists: ' more lists',
  groupCount: (shown, total) => (shown < total ? `${shown} of ${total}` : String(total)),
  groupLabel: (label, shown, total) => `${label}, ${shown < total ? `${shown} of ` : ''}${total} ${total === 1 ? 'task' : 'tasks'}`,
  upcoming: 'Upcoming',
  starts: (text) => `Starts ${text}`,
  failedMark: 'Failed',
  behindPace: 'behind pace',
  spent: (words) => `${words} spent`,
  carried: ' (carried)',
  max: 'max ',
  over: (words) => ` · ${words} over`,
  logAction: (noun, description, progress) => `Log ${noun} for ${description}, ${progress}`,
  logged: (words, description) => `Logged ${words} on ${description}.`,
  saved: (words) => `Saved ${words}.`,
});

/**
 * Return what one click on the status button does, the goal's most frequent change (`TSK-4`, `TSK-21`).
 * A time, amount, or reading goal opens quick entry; a Times goal logs a check, except a completed "at least 1"
 * Times task unchecks. Above target 1, a Times goal keeps logging past the target.
 * Failed and Cancelled occurrences, a closed recurring series, an ended at-most task, and an upcoming task take nothing.
 * @param {object} occurrence the current occurrence
 * @param {object} [rules] the lifecycle rules
 * @param {Date|number} [now] the current time; given, a task before its start time takes nothing
 * @returns {'check'|'uncheck'|'log'|null} the action, or null when a click does nothing
 */
export function clickOf(occurrence, rules = undefined, now = undefined) {
  if (occurrence.status === 'cancelled' || occurrence.status === 'failed' || (isRecurring(rules) && occurrence['close-time'] !== null)) {
    return null;
  }
  if (now !== undefined && occurrence.occurrence === 1 && Date.parse(occurrence['start-time']) > new Date(now).getTime()) {
    return null;
  }
  if (isGoalRow(occurrence)) {
    return 'log';
  }
  const { direction, target } = progressOf(occurrence);
  if (occurrence.status === 'completed') {
    if (direction === 'at-most') {
      return null;
    }
    return target <= 1 ? 'uncheck' : 'check';
  }
  return 'check';
}

/**
 * Copy the loggable fields of a stored log entry into an input payload for `store.logEntry`.
 * @param {object} entry the stored `log` event
 * @returns {object} the entry input
 */
function entryInputOf(entry) {
  const input = {};
  if (entry.checked) {
    input.checked = true;
  }
  if (typeof entry['time-spent-seconds'] === 'number') {
    input['time-spent-seconds'] = entry['time-spent-seconds'];
  }
  if (typeof entry.amount === 'number') {
    input.amount = entry.amount;
  }
  if (entry.label) {
    input.label = entry.label;
  }
  if (entry.food) {
    input.food = entry.food;
  }
  return input;
}

/**
 * Insert a secondary quiet button (such as Details) before the Undo button of the newest matching toast.
 * Kept outside the vendored toast module so Undo, Escape, hover/focus pause, and Ctrl+Z stay unchanged.
 * @param {Document} doc the document
 * @param {Function|undefined} dismiss the dismiss handle returned by `toaster.show`
 * @param {string} message the toast text to match
 * @param {string} label the button text
 * @param {() => void} onAction the click handler
 */
function attachDetailsAction(doc, dismiss, message, label, onAction) {
  const toast = doc.querySelector('.toast-region')?.lastElementChild;
  if (!toast?.classList.contains('toast') || toast.querySelector('.toast__text')?.textContent !== message
    || toast.querySelector('[data-toast-action="details"]')) {
    return;
  }
  const button = make(doc, 'button', 'button button--quiet', label);
  button.type = 'button';
  button.dataset.toastAction = 'details';
  button.addEventListener('click', () => {
    dismiss?.();
    onAction();
  });
  const undo = toast.querySelector('button');
  if (undo) {
    toast.insertBefore(button, undo);
  }
  else {
    toast.append(button);
  }
}


/**
 * Tell whether a key event comes from a text field, where letter shortcuts must type instead.
 * @param {Event} event the key event
 * @returns {boolean} whether the target takes text
 */
function inTextField(event) {
  const target = event.target;
  return Boolean(target?.isContentEditable || target?.closest?.('input, textarea, select, [contenteditable="true"]'));
}

/**
 * Create a sprite icon element.
 * @param {Document} doc the document
 * @param {string} id the symbol identifier
 * @param {string} [className] the class of the SVG element
 * @returns {SVGSVGElement} the icon
 */
export function spriteIcon(doc, id, className = 'icon') {
  const svg = doc.createElementNS(SVG, 'svg');
  svg.setAttribute('class', className);
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('focusable', 'false');
  const use = doc.createElementNS(SVG, 'use');
  use.setAttribute('href', `${ICONS}#${id}`);
  svg.append(use);
  return svg;
}

/**
 * Return the local midnight of a time, in Unix milliseconds.
 * @param {Date} date the time
 * @returns {number} the start of its local day
 */
function startOfDay(date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
}

const formats = new Map();

/**
 * Return a shared date and time format, since creating one costs far more than using it.
 * @param {string|undefined} locale the locale, the user's when undefined
 * @param {object} settings the format settings
 * @returns {Intl.DateTimeFormat} the format
 */
function dateFormat(locale, settings) {
  const key = `${locale}|${JSON.stringify(settings)}`;
  if (!formats.has(key)) {
    formats.set(key, new Intl.DateTimeFormat(locale, settings));
  }
  return formats.get(key);
}

/**
 * Format a task's due time for its meta line: Yesterday, Today, or Tomorrow, a weekday within the next week, or a date.
 * A due time of 23:59 is a date-only due time (`TSK-6`), so it shows no time of day.
 * An open task past its due time is overdue, and keeps its text, so overdue never relies on color alone (`OVD-2`).
 * A recurring task shows its repeat interval instead, since its due times only end periods.
 * @param {object} task the task
 * @param {Date|number} [now] the current time
 * @param {string} [locale] the locale of the date and time formats, the user's by default
 * @returns {{text: string, overdue: boolean}|null} the due text, or null without a due time
 */
export function formatDue(task, now = new Date(), locale = undefined) {
  if (!dueTimeOf(task) || recurrenceLabel(task['lifecycle-rules'])) {
    return null;
  }
  return { text: describeTime(dueTimeOf(task), now, locale, false).text, overdue: isOverdue(task, now) };
}

/**
 * Format a moment relative to now: Yesterday, Today, or Tomorrow, a weekday within the next week, or a date.
 * @param {string} iso the moment
 * @param {Date|number} now the current time
 * @param {string|undefined} locale the locale of the formats
 * @param {boolean} timeOfDay true to always show the time; false to leave out the 23:59 of a date-only time (`TSK-6`)
 * @returns {{text: string, near: boolean}} the text, and whether it starts with a word for Yesterday, Today, or Tomorrow
 */
function describeTime(iso, now, locale, timeOfDay) {
  const due = new Date(iso);
  const current = new Date(now);
  const days = Math.round((startOfDay(due) - startOfDay(current)) / DAY_MS);
  const time = !timeOfDay && due.getHours() === 23 && due.getMinutes() === 59
    ? '' : ` ${dateFormat(locale, { hour: '2-digit', minute: '2-digit' }).format(due)}`;
  const near = { [-1]: STRINGS.yesterday, 0: STRINGS.today, 1: STRINGS.tomorrow };
  if (near[days]) {
    return { text: `${near[days]}${time}`, near: true };
  }
  if (days > 1 && days < 7) {
    return { text: `${dateFormat(locale, { weekday: 'short' }).format(due)}${time}`, near: false };
  }
  const format = { day: 'numeric', month: 'short' };
  if (due.getFullYear() !== current.getFullYear()) {
    format.year = 'numeric';
  }
  return { text: dateFormat(locale, format).format(due) + (timeOfDay ? time : ''), near: false };
}

/**
 * Format the start of an upcoming task, such as "Starts tomorrow 07:00" (`TSK-20`).
 * @param {object} task the task
 * @param {Date|number} [now] the current time
 * @param {string} [locale] the locale of the date and time formats, the user's by default
 * @returns {string|null} the start text, or null when the task is not upcoming
 */
export function formatStart(task, now = new Date(), locale = undefined) {
  if (!isUpcoming(task, now)) {
    return null;
  }
  const { text, near } = describeTime(task['current-occurrence']['start-time'], now, locale, true);
  return STRINGS.starts(near ? `${text.charAt(0).toLowerCase()}${text.slice(1)}` : text);
}

/**
 * Create a meta line item: an icon and its text.
 * @param {Document} doc the document
 * @param {string} className the classes
 * @param {string} icon the sprite symbol
 * @param {string} text the text
 * @returns {HTMLElement} the item
 */
function metaItem(doc, className, icon, text) {
  const element = make(doc, 'span', className);
  element.append(spriteIcon(doc, icon, 'icon icon--sm'), text);
  return element;
}

/**
 * Compute what the row of a task shows, with a key that changes whenever the row must be built again.
 * The due text has a key of its own, since the clock changes it without any change to the task.
 * @param {object} task the task
 * @param {object} ctx the render context of `render`
 * @param {object} options the list options
 * @returns {{key: string, dueKey: string, due: object|null, count: string|null, repeat: string|null, href: string,
 *   handle: boolean, names: string[], locked: boolean}} the row content
 */
function viewOf(task, ctx, options) {
  const ids = ctx.listsByTask?.get(task.id) ?? [];
  const locked = isLocked(task, ctx);
  const names = ids.length === 0 ? [] : [...(ctx.lists?.values() ?? [])]
    .filter((list) => list.id !== options.listId && ids.includes(list.id)).map((list) => list.name);
  const href = options.hrefOf(task);
  const handle = Boolean(options.moves?.enabled());
  const due = formatDue(task, ctx.now);
  const occurrence = task['current-occurrence'];
  const count = showsCount(occurrence) ? `${occurrence.progress}/${occurrence['goal-target']}` : null;
  const repeat = recurrenceLabel(task['lifecycle-rules']);
  // An ended series keeps its status and count but turns inert, so the key holds the click too.
  const click = clickOf(occurrence, task['lifecycle-rules'], ctx.now);
  const start = formatStart(task, ctx.now, ctx.locale);
  const goal = goalOf(task, ctx.now, ctx.locale);
  return {
    key: JSON.stringify([statusOf(task), count, repeat, task.description, href, handle, names, locked, click, goal, start]),
    dueKey: `${due ? `${due.overdue}|${due.text}` : ''}|${start}|${goal.track}`,
    due, count, repeat, href, handle, names, locked, click, goal, start, status: statusOf(task),
  };
}

/**
 * Compute the goal marks of a row (`TSK-21`, `TSK-22`): the standing against the pace, the meter and progress text of a
 * time, amount, or reading goal, and the logged time of a task whose goal is not time.
 * @param {object} task the task as shown
 * @param {Date|number} [now] the current time
 * @param {string} [locale] the locale of numbers, the user's by default
 * @returns {{track: string, over: boolean, behind: boolean, spent: string|null, progress: object|null}} the marks; `progress`
 *   holds the text, the words that name the log action, the meter color and share, and whether the goal is above its limit
 */
function goalOf(task, now, locale) {
  const occurrence = task['current-occurrence'];
  const when = new Date(now ?? Date.now());
  const track = trackOf(occurrence, when);
  const p = progressOf(occurrence, task['lifecycle-rules']);
  const seconds = occurrence['time-spent-seconds'];
  const spent = p.measure !== 'time' && seconds > 0 ? STRINGS.spent(durationWords(seconds)) : null;
  const marks = { track, over: p.direction === 'at-most' && p.share > 1, behind: track === 'behind-pace', spent, progress: null };
  if (!GOAL_MEASURES.includes(p.measure)) {
    return marks;
  }
  const target = formatMeasure(p.measure, p.target, p.unit, locale);
  let value = formatMeasure(p.measure, p.value, null, locale);
  if (value.endsWith(' min') && target.endsWith(' min')) {
    value = value.slice(0, -' min'.length);
  }
  const carried = p.measure === 'reading' && p.value !== null && !(occurrence.entries ?? []).some((entry) => typeof entry.amount === 'number');
  const limit = `${p.direction === 'at-most' ? STRINGS.max : ''}${target}`;
  const extra = overage(occurrence);
  const words = extra > 0 ? (p.measure === 'time' ? durationWords(extra) : formatMeasure('amount', extra, null, locale)) : null;
  marks.progress = {
    text: `${value}${carried ? STRINGS.carried : ''} / ${limit}${words ? STRINGS.over(words) : ''}`,
    name: `${value} of ${limit}`,
    color: meterColor(occurrence),
    share: Math.min(1, Number.isFinite(p.share) ? p.share : 1),
    over: words !== null,
  };
  return marks;
}

/**
 * Tell whether the user's roles lock a task's status (`SHR-4`), as for a viewer; a local task is never locked.
 * @param {object} task the task
 * @param {{lists?: Map<string, object>, listsByTask?: Map<string, string[]>, userId?: number|string|null}} ctx the render context
 * @returns {boolean} true when the user may not change the task
 */
function isLocked(task, ctx) {
  const held = (ctx.listsByTask?.get(task.id) ?? []).map((id) => ctx.lists?.get(id)).filter(Boolean);
  return !can(taskRole(task, held, ctx.userId ?? null), 'update-task');
}

/**
 * Tell whether a task belongs to at least one shared list (`isSharedList`).
 * @param {object} task the task
 * @param {{lists?: Map<string, object>, listsByTask?: Map<string, string[]>, sharedListIds?: Set<string>}} ctx the render context
 * @returns {boolean} true when any list holding the task is shared
 */
function isShared(task, ctx) {
  return (ctx.listsByTask?.get(task.id) ?? []).some((id) => isSharedList(ctx.lists?.get(id)) || Boolean(ctx.sharedListIds?.has(id)));
}

/**
 * Create the meta line of a row: the repeat interval or the due text, then up to two lists and a count of the rest.
 * Overdue due text carries `task-row__due--overdue`, which app-components.css draws in the danger color.
 * @param {Document} doc the document
 * @param {{repeat: string|null, due: object|null, names: string[]}} view the row content of `viewOf`
 * @returns {HTMLElement|null} the meta line, or null without content
 */
function metaOf(doc, { repeat, due, names, start, goal, status }) {
  const meta = make(doc, 'span', 'task-row__meta');
  if (start) {
    meta.append(metaItem(doc, 'task-row__start', 'status-upcoming', start));
  }
  else if (repeat) {
    meta.append(metaItem(doc, 'task-row__repeat', 'repeat', repeat));
  }
  else if (due) {
    meta.append(metaItem(doc, due.overdue ? 'task-row__due task-row__due--overdue' : 'task-row__due', 'clock', due.text));
  }
  if (goal.progress) {
    const shown = make(doc, 'span', 'task-row__goal');
    const meter = make(doc, 'span', 'task-row__meter');
    meter.dataset.color = goal.progress.color;
    meter.style.setProperty('--meter-share', `${goal.progress.share * 100}%`);
    meter.setAttribute('aria-hidden', 'true');
    const text = make(doc, 'span', goal.progress.over ? 'task-row__progress task-row__progress--over' : 'task-row__progress');
    if (goal.progress.over) {
      text.append(spriteIcon(doc, 'alert', 'icon icon--sm'));
    }
    text.append(goal.progress.text);
    shown.append(meter, text);
    meta.append(shown);
  }
  if (goal.spent) {
    meta.append(metaItem(doc, 'task-row__spent', 'timer', goal.spent));
  }
  if (goal.behind) {
    meta.append(make(doc, 'span', 'task-row__pace', STRINGS.behindPace));
  }
  if (status === 'failed') {
    meta.append(make(doc, 'span', 'task-row__failed', STRINGS.failedMark));
  }
  if (names.length > 0) {
    const lists = make(doc, 'span', 'task-row__lists');
    lists.append(...names.slice(0, MAX_LIST_CHIPS).map((name) => make(doc, 'span', 'task-row__list', name)));
    if (names.length > MAX_LIST_CHIPS) {
      const rest = make(doc, 'span', 'task-row__more-lists', `+${names.length - MAX_LIST_CHIPS}`);
      rest.append(make(doc, 'span', 'visually-hidden', STRINGS.moreLists));
      lists.append(rest);
    }
    meta.append(lists);
  }
  return meta.childElementCount > 0 ? meta : null;
}

/**
 * Create the empty row that the rows of a list are cloned from, since cloning beats building each element.
 * @param {Document} doc the document
 * @param {boolean} handle whether the row has a drag handle, which app-components.css puts in the gutter before it
 * @returns {HTMLLIElement} the row
 */
function rowTemplate(doc, handle) {
  const row = make(doc, 'li', 'task-row');
  if (handle) {
    const grip = make(doc, 'span', 'task-row__handle');
    grip.setAttribute('aria-hidden', 'true');
    grip.append(spriteIcon(doc, 'grip'));
    row.append(grip);
  }
  const status = make(doc, 'button', 'icon-button status-button');
  status.type = 'button';
  status.dataset.role = 'status';
  status.append(spriteIcon(doc, 'status-ready'));
  const body = make(doc, 'div', 'task-row__body');
  const open = make(doc, 'a', 'task-row__open');
  open.dataset.role = 'open';
  body.append(open, make(doc, 'span', 'task-row__description'));
  row.append(status, body);
  return row;
}

/**
 * Move the upcoming tasks out of the rows into an Upcoming group at the end (`TSK-20`).
 * A grouped view loses them from its groups, and its counts follow; an upcoming task of several groups shows once.
 * @param {object[]} tasks the tasks of an ungrouped view, as shown
 * @param {Array<{key: string, label: string, tasks: object[], total?: number}>|null} groups the groups of a grouped view
 * @param {Date|number} now the current time
 * @returns {{groups: object[]|null, rest: object[], upcomingGroup: object|null}} the groups with the Upcoming group last,
 *   the tasks that are not upcoming, and the Upcoming group, which is null without upcoming tasks
 */
function withUpcoming(tasks, groups, now) {
  const upcoming = new Map();
  const keep = (task) => {
    if (!isUpcoming(task, now)) {
      return true;
    }
    upcoming.set(task.id, task);
    return false;
  };
  const rest = groups ? [] : tasks.filter(keep);
  const stripped = groups?.map((group) => {
    const kept = group.tasks.filter(keep);
    return { ...group, tasks: kept, total: group.total === undefined ? undefined : group.total - (group.tasks.length - kept.length) };
  }).filter((group) => group.tasks.length > 0) ?? null;
  const upcomingGroup = upcoming.size > 0
    ? { key: UPCOMING_GROUP, label: STRINGS.upcoming, tasks: [...upcoming.values()], total: upcoming.size } : null;
  return { groups: stripped && upcomingGroup ? [...stripped, upcomingGroup] : stripped, rest, upcomingGroup };
}

/**
 * Render an empty group header: a heading whose toggle button holds a chevron, the group name, and the task count.
 * @param {Document} doc the document
 * @returns {HTMLLIElement} the header, for `fillHeader`
 */
function renderHeader(doc) {
  const header = make(doc, 'li', 'group-header');
  const heading = make(doc, 'h3', 'group-header__heading');
  const toggle = make(doc, 'button', 'group-header__toggle');
  toggle.type = 'button';
  toggle.dataset.role = 'toggle';
  toggle.append(
    spriteIcon(doc, 'chevron-down', 'icon icon--sm group-header__icon'),
    make(doc, 'span', 'group-header__name'),
    make(doc, 'span', 'group-header__count'),
  );
  heading.append(toggle);
  header.append(heading);
  return header;
}

/**
 * Return the count of a group: its shown tasks and its total, which is never below the shown tasks.
 * @param {{tasks: object[], total?: number}} group the group
 * @returns {{shown: number, total: number}} the count
 */
function countOf(group) {
  const shown = group.tasks.length;
  return { shown, total: Math.max(group.total ?? shown, shown) };
}

/**
 * Fill a group header: the name, the count as "6 of 10" while filters hide tasks of the group, and the toggle state.
 * @param {HTMLLIElement} header the header of `renderHeader`
 * @param {{key: string, label: string, tasks: object[], total?: number}} group the group
 * @param {boolean} collapsed whether the group is collapsed
 */
function fillHeader(header, group, collapsed) {
  const { shown, total } = countOf(group);
  const toggle = header.querySelector('.group-header__toggle');
  header.dataset.groupKey = group.key;
  header.querySelector('.group-header__name').textContent = group.label;
  header.querySelector('.group-header__count').textContent = STRINGS.groupCount(shown, total);
  toggle.setAttribute('aria-label', STRINGS.groupLabel(group.label, shown, total));
  toggle.setAttribute('aria-expanded', String(!collapsed));
}

/**
 * Render the row of a task from the row template.
 * @param {Document} doc the document
 * @param {object} task the task
 * @param {object} view the row content of `viewOf`
 * @param {HTMLLIElement} template the row template of `rowTemplate`
 * @param {string|null} selected the task whose editor is open
 * @returns {HTMLLIElement} the row
 */
function renderRow(doc, task, view, template, selected) {
  const row = template.cloneNode(true);
  row.dataset.status = statusOf(task);
  row.dataset.taskId = task.id;
  const body = row.lastElementChild;
  const status = body.previousElementSibling;
  const open = body.firstElementChild;
  const description = open.nextElementSibling;
  const occurrence = task['current-occurrence'];
  // A click that does nothing leaves the button focusable for the row keys, but aria-disabled; a viewer's stays disabled.
  const inert = !view.locked && view.click === null;
  const progress = view.goal.progress;
  if (inert) {
    status.setAttribute('aria-label', STRINGS.inert(task.description, occurrence, view.start));
    status.setAttribute('aria-disabled', 'true');
  }
  else if (view.click === 'log') {
    status.setAttribute('aria-label', STRINGS.logAction(LOG_NOUNS[progressOf(occurrence).measure], task.description, progress.name));
  }
  else if (view.click === 'uncheck') {
    status.setAttribute('aria-label', STRINGS.uncheck(task.description));
  }
  else {
    status.setAttribute('aria-label', STRINGS.tick(task.description, occurrence));
  }
  if (view.start) {
    status.title = view.start;
    row.dataset.upcoming = 'true';
  }
  else {
    status.title = inert ? STRINGS.inertHint : STRINGS.statusHint(occurrence, progress);
  }
  status.dataset.status = statusOf(task);
  status.dataset.track = view.goal.track;
  row.dataset.track = view.goal.track;
  status.firstElementChild.firstElementChild.setAttribute('href', `${ICONS}#status-${view.start ? 'upcoming' : statusOf(task)}`);
  // The badge sits inside the button, so a tap on it ticks; the button's name already names the counts.
  if (view.count) {
    const badge = make(doc, 'span', view.goal.over ? 'task-row__count task-row__count--over' : 'task-row__count', view.count);
    badge.setAttribute('aria-hidden', 'true');
    status.append(badge);
  }
  open.href = view.href;
  if (task.id === selected) {
    open.setAttribute('aria-current', 'page');
  }
  description.id = `task-row-desc-${(descriptionIds += 1)}`;
  open.setAttribute('aria-labelledby', description.id);
  description.replaceChildren(...renderLinks(task.description, doc));
  const meta = metaOf(doc, view);
  if (meta) {
    body.append(meta);
  }
  status.disabled = view.locked;
  return row;
}

/**
 * Show the chips of a row anew, such as a due chip the clock changed, keeping the rest of the row.
 * @param {Document} doc the document
 * @param {HTMLLIElement} row the row
 * @param {object} view the row content of `viewOf`
 */
function updateMeta(doc, row, view) {
  const body = row.querySelector('.task-row__body');
  const meta = metaOf(doc, view);
  const old = body.querySelector('.task-row__meta');
  if (old && meta) {
    old.replaceWith(meta);
  }
  else if (old) {
    old.remove();
  }
  else if (meta) {
    body.append(meta);
  }
}

/**
 * Return the indexes of the longest run of entries whose old places increase: those rows can stay put.
 * @param {number[]} places the old place of each entry, or -1 for a new entry
 * @returns {Set<number>} the indexes of the entries that stay
 */
function stayers(places) {
  const tails = [];
  const previous = new Array(places.length);
  for (let index = 0; index < places.length; index += 1) {
    if (places[index] < 0) {
      continue;
    }
    let low = 0;
    let high = tails.length;
    while (low < high) {
      const middle = (low + high) >> 1;
      if (places[tails[middle]] < places[index]) {
        low = middle + 1;
      }
      else {
        high = middle;
      }
    }
    previous[index] = low > 0 ? tails[low - 1] : -1;
    tails[low] = index;
  }
  const stay = new Set();
  for (let index = tails.at(-1) ?? -1; index >= 0; index = previous[index]) {
    stay.add(index);
  }
  return stay;
}

/**
 * Put rows into a list in the given order, moving as few of the rows already there as possible.
 * The list must hold no rows other than the given ones.
 * @param {HTMLElement} list the list
 * @param {HTMLElement[]} rows the rows, in order
 */
function placeRows(list, rows) {
  if (list.childElementCount === 0) {
    list.append(...rows);
    return;
  }
  const old = new Map([...list.children].map((row, index) => [row, index]));
  const stay = stayers(rows.map((row) => old.get(row) ?? -1));
  let anchor = null;
  for (let index = rows.length - 1; index >= 0; index -= 1) {
    if (!stay.has(index)) {
      list.insertBefore(rows[index], anchor);
    }
    anchor = rows[index];
  }
}

/**
 * Create a task list.
 * @param {object} options list options
 * @param {Document} [options.document] the document
 * @param {object} options.store the store facade
 * @param {{show: Function}} options.toaster shows the Undo toast of a tick
 * @param {string} options.label the accessible name of the list
 * @param {(task: object) => string} options.hrefOf the editor route of a task
 * @param {string|null} [options.closeHref] the route without an editor, which a click on the selected row opens
 * @param {string|null} [options.listId] the list a list view shows, left out of the list chips
 * @param {(error: unknown) => void} [options.onError] reports a failed change
 * @param {() => HTMLElement|null} [options.fallbackFocus] the control that gets focus when the last row leaves
 * @param {{enabled: () => boolean}} [options.moves] the moves of a list view: whether they are on, which shows the
 *   drag handles
 * @param {() => HTMLElement|null} [options.scroller] the element the list scrolls in, the main column by default
 * @returns {{element: HTMLElement, render: Function, tick: Function, setSelected: Function, ids: Function,
 *   destroy: Function}} the list
 */
export function createTaskList({
  document: doc = globalThis.document, store, toaster, label, hrefOf, closeHref = null, listId = null, onError, fallbackFocus,
  moves = null, scroller = null,
}) {
  const element = make(doc, 'div', 'task-list-frame');
  const list = make(doc, 'ul', 'task-list');
  list.setAttribute('aria-label', label);
  element.append(list);
  const options = { hrefOf, listId, moves, selected: null };
  const byId = new Map();
  const templates = new Map();
  const places = new Map();
  let rows = new Map();
  let items = [];
  let offsets = [0];
  let rowPx = ROW_PX;
  let headerPx = HEADER_PX;
  // The heights of the rows and headers that differ from the base height, by item key, as measured once they showed.
  let known = new Map();
  let calibrated = false;
  let watcher = null;
  let watchedWidth = -1;
  let fillFrame = null;
  let fillTimer = null;
  /** The new task whose row is highlighted, and the timer that ends the highlight. */
  let added = null;
  let addedTimer = null;
  let ctx = {};
  // The keys of the collapsed groups, and the arguments of the last render, which a toggle renders again.
  const collapsed = new Set();
  let last = null;

  /**
   * Report a change that failed, in the console and in a toast.
   * @param {unknown} error the error
   */
  const fail = onError ?? ((error) => {
    console.error('Task change failed:', error);
    toaster.show(STRINGS.failed);
  });

  /**
   * Tick a Times task, and show a toast with Details (editing that entry in quick entry) and Undo.
   * The toast names the new status, or the counts when only they changed.
   * @param {object|undefined} task the task
   */
  function tick(task) {
    const time = new Date(ctx.now ?? Date.now()).toISOString();
    const before = task['current-occurrence'];
    const occurrence = applyEvent(before, { type: 'complete', 'creation-time': time }, task['lifecycle-rules']);
    if (!occurrence) {
      return;
    }
    store.logEntry(task.id, { checked: true }).then(({ event }) => {
      const message = occurrence.status === before.status ? STRINGS.ticked(occurrence) : STRINGS.marked(occurrence.status);
      const openDetails = () => {
        const current = byId.get(task.id);
        if (current) {
          openQuick(current, { entry: event });
        }
      };
      const dismiss = toaster.show(message, {
        undo: true,
        onAction: () => store.undoLog(task.id, event.id).catch(fail),
        secondaryAction: { label: STRINGS.details, onAction: openDetails },
      });
      attachDetailsAction(doc, dismiss, message, STRINGS.details, openDetails);
    }, fail);
  }

  /**
   * Uncheck a completed "at least 1" Times task and show an Undo toast that restores the undone check.
   * @param {object} task the task
   */
  function uncheck(task) {
    const latest = (task['current-occurrence'].entries ?? []).findLast((entry) => entry.checked);
    const restore = latest ? entryInputOf(latest) : { checked: true };
    const request = latest ? store.undoLog(task.id, latest.id) : store.postEvent(task.id, 'uncomplete');
    request.then(() => {
      toaster.show(STRINGS.unchecked(task.description), {
        undo: true,
        onAction: () => store.logEntry(task.id, restore).catch(fail),
      });
    }, fail);
  }

  /** The task whose quick log is open, the edited entry id when any, and the form. */
  let quick = null;
  /** Pending long-press on a Times status button, and flags suppressing follow-up click and touch context menu. */
  let hold = null;
  let swallowClick = false;
  let swallowContext = false;
  let swallowTimer = null;
  let keyContext = false;

  /** Cancel a pending long-press timer. */
  function cancelHold() {
    if (hold?.timer) {
      clearTimeout(hold.timer);
    }
    hold = null;
  }

  /** Clear follow-up click and context-menu suppression shortly after pointer release. */
  function forgetSwallowSoon() {
    clearTimeout(swallowTimer);
    swallowTimer = setTimeout(() => {
      swallowClick = false;
      swallowContext = false;
    }, CLICK_MS);
  }

  /**
   * Tell whether a Times task may open quick entry by long-press, right-click, or `e`.
   * @param {object|undefined} task the task
   * @returns {boolean} true when Times quick entry is allowed
   */
  function canQuickTimes(task) {
    return Boolean(task && !isLocked(task, ctx) && !isGoalRow(task['current-occurrence'])
      && clickOf(task['current-occurrence'], task['lifecycle-rules'], ctx.now) !== null);
  }

  /**
   * Find the rendered row of a task.
   * @param {string} taskId the task identifier
   * @returns {HTMLLIElement|null} the row, or null while it is not rendered
   */
  function rowOf(taskId) {
    return [...rows.values()].find((entry) => entry.taskId === taskId)?.row ?? null;
  }

  /**
   * Close the open quick log; focus returns to the status button of its row unless `silent`.
   * @param {boolean} [silent] true when the quick log leaves because another one opens or its row left
   */
  function closeQuick(silent = false) {
    if (!quick) {
      return;
    }
    const { taskId, form } = quick;
    quick = null;
    const hadFocus = form.element.contains(doc.activeElement);
    form.element.remove();
    if (!silent || hadFocus) {
      rowOf(taskId)?.querySelector('[data-role="status"]')?.focus();
    }
  }

  /**
   * Build the live period-entries state of a task for quick entry.
   * @param {object} task the task
   * @returns {object} entries, period heading, day formatting options, and latest reading
   */
  function quickEntriesState(task) {
    const shown = displayTask(task, ctx.now);
    const occurrence = shown['current-occurrence'];
    const rules = shown['lifecycle-rules'];
    const p = progressOf(occurrence, rules);
    const dayOptions = { timeZone: rules.timezone, locale: ctx.locale, now: new Date(ctx.now ?? Date.now()) };
    return {
      entries: occurrence.entries ?? [],
      periodTitle: formatPeriodHeadingParts(occurrence, rules, ctx.locale),
      timeStyle: periodDays(occurrence, dayOptions).style,
      dayOptions,
      shared: isShared(task, ctx),
      userId: ctx.userId ?? null,
      latestReading: p.measure === 'reading' ? p.value : null,
      goal: { measure: p.measure, unit: p.unit, target: p.target, direction: p.direction },
    };
  }

  /**
   * Open quick entry under a row, or close it when toggled on the same row without an entry (`TSK-21`).
   * With `entry`, edits that logged entry by posting the replacement and undoing the prior event.
   * @param {object} task the task
   * @param {{entry?: object|null}} [settings] optional logged entry to edit
   */
  function openQuick(task, { entry = null } = {}) {
    if (!entry && quick?.taskId === task.id) {
      closeQuick();
      return;
    }
    if (entry && quick?.taskId === task.id && quick.entryId === entry.id) {
      quick.form.focus();
      return;
    }
    const item = items.find((candidate) => candidate.task?.id === task.id);
    if (item && !rows.has(item.key)) {
      draw(false, [item.key]);
    }
    const row = rowOf(task.id);
    if (!row) {
      return;
    }
    closeQuick(true);
    const state = quickEntriesState(task);
    const { measure, unit } = state.goal;
    const catalogueOn = readFoodCatalogue();
    const form = createQuickLog({
      document: doc,
      description: task.description,
      goal: state.goal,
      entry,
      latestReading: state.latestReading,
      entries: state.entries,
      periodTitle: state.periodTitle,
      timeStyle: state.timeStyle,
      dayOptions: state.dayOptions,
      shared: state.shared,
      userId: state.userId,
      labelMax: () => store.labelMax?.() ?? 500,
      foods: catalogueOn ? listFoods().filter((itemFood) => !itemFood.errors) : [],
      foodCatalogue: catalogueOn,
      onRemove: async (removed) => {
        try {
          await store.undoLog(task.id, removed.id);
          const restore = entryInputOf(removed);
          toaster.show(`Removed ${entryWords(removed, { measure, unit }, ctx.locale)}.`, {
            undo: true,
            onAction: () => store.logEntry(task.id, restore).catch(fail),
          });
        }
        catch (error) {
          fail(error);
          throw error;
        }
      },
      onEditSave: async (oldEntry, nextEntry) => {
        try {
          const opts = oldEntry['creation-time'] ? { time: oldEntry['creation-time'] } : undefined;
          const { event } = await (opts ? store.logEntry(task.id, nextEntry, opts) : store.logEntry(task.id, nextEntry));
          await store.undoLog(task.id, oldEntry.id);
          const prior = entryInputOf(oldEntry);
          const words = entryWords(nextEntry, { measure, unit }, ctx.locale) || nextEntry.label || 'entry';
          toaster.show(STRINGS.saved(words), {
            undo: true,
            onAction: () => (opts ? store.logEntry(task.id, prior, opts) : store.logEntry(task.id, prior))
              .then(() => event?.id && store.undoLog(task.id, event.id))
              .catch(fail),
          });
          return event;
        }
        catch (error) {
          if (error?.name !== 'ValidationError') {
            fail(error);
          }
          throw error;
        }
      },
      submit: async (nextEntry) => {
        try {
          const opts = entry?.['creation-time'] ? { time: entry['creation-time'] } : undefined;
          const { event } = await (opts ? store.logEntry(task.id, nextEntry, opts) : store.logEntry(task.id, nextEntry));
          if (entry) {
            await store.undoLog(task.id, entry.id);
            const prior = entryInputOf(entry);
            toaster.show(STRINGS.logged(entryWords(nextEntry, { measure, unit }), task.description), {
              undo: true,
              onAction: () => (opts ? store.logEntry(task.id, prior, opts) : store.logEntry(task.id, prior))
                .then(() => event?.id && store.undoLog(task.id, event.id))
                .catch(fail),
            });
          }
          else {
            toaster.show(STRINGS.logged(entryWords(nextEntry, { measure, unit }), task.description), {
              undo: true,
              onAction: () => store.undoLog(task.id, event.id).catch(fail),
            });
          }
        }
        catch (error) {
          if (error?.name !== 'ValidationError') {
            fail(error);
          }
          throw error;
        }
      },
      close: () => closeQuick(),
    });
    quick = { taskId: task.id, entryId: entry?.id ?? null, form };
    row.append(form.element);
    form.focus();
  }

  /**
   * Run the click of a status button: log a check, uncheck a done target-1 task, or open quick entry (`TSK-4`).
   * Nothing happens when the user's role locks the task, or when a click does nothing for its status (`SHR-4`).
   * @param {object|undefined} task the task
   */
  function act(task) {
    const click = task && !isLocked(task, ctx) ? clickOf(task['current-occurrence'], task['lifecycle-rules'], ctx.now) : null;
    if (click === 'log') {
      openQuick(task);
    }
    else if (click === 'uncheck') {
      uncheck(task);
    }
    else if (click === 'check') {
      tick(task);
    }
  }

  /**
   * Build the row of a task.
   * @param {object} item the item of the row: its key and task
   * @param {object} view the row content of `viewOf`
   * @returns {{row: HTMLLIElement, key: string, dueKey: string, taskId: string}} the row entry
   */
  function build(item, view) {
    if (!templates.has(view.handle)) {
      templates.set(view.handle, rowTemplate(doc, view.handle));
    }
    const row = renderRow(doc, item.task, view, templates.get(view.handle), options.selected);
    row.dataset.rowKey = item.key;
    // A row built again keeps its open quick log, with what was typed.
    if (quick?.taskId === item.task.id) {
      row.append(quick.form.element);
    }
    return { row, key: view.key, dueKey: view.dueKey, taskId: item.task.id };
  }

  /**
   * Return the height of an item: the height measured once it showed, else the base height of a row or header.
   * @param {number} index the item index
   * @returns {number} the height in pixels
   */
  function sizeOf(index) {
    const item = items[index];
    return known.get(item.key) ?? (item.group ? headerPx : rowPx);
  }

  /** Add up the heights of the items: item `i` starts `offsets[i]` pixels below the top of the list. */
  function layout() {
    offsets = new Float64Array(items.length + 1);
    for (let index = 0; index < items.length; index += 1) {
      offsets[index + 1] = offsets[index] + sizeOf(index);
    }
  }

  /**
   * Find the item that covers a height below the top of the list.
   * @param {number} px the height in pixels
   * @returns {number} the item index, clamped to the items
   */
  function indexAt(px) {
    let low = 0;
    let high = items.length - 1;
    while (low < high) {
      const middle = (low + high + 1) >> 1;
      if (offsets[middle] <= px) {
        low = middle;
      }
      else {
        high = middle - 1;
      }
    }
    return low;
  }

  /**
   * Compute the rows in view plus a buffer.
   * The view is the part of the scroller inside the window; item `i` starts `offsets[i]` pixels below the list's top.
   * @param {number} buffer the rows to add past each edge of the view
   * @returns {{first: number, last: number}} the indexes of the first and last row to render
   */
  function windowOf(buffer) {
    const box = list.getBoundingClientRect();
    const view = (scroller?.() ?? element.closest('.app__main'))?.getBoundingClientRect();
    const top = Math.max(view?.top ?? 0, 0) - box.top;
    const bottom = Math.min(view?.bottom ?? Infinity, doc.defaultView?.innerHeight ?? Infinity) - box.top;
    return {
      first: Math.max(0, indexAt(top) - buffer),
      last: Math.min(items.length - 1, indexAt(bottom - 0.001) + buffer),
    };
  }

  /**
   * List the items that stay rendered out of view: the focused row or header, the dragged row,
   * and the selected row, which gets focus back when its editor closes.
   * @param {Array<string|undefined>} extra more row keys, such as those a render keeps for focus
   * @returns {Set<string>} the row keys
   */
  function pinned(extra) {
    const keys = new Set([...extra, selectedKey()]);
    const focused = doc.activeElement?.closest?.('.task-row, .group-header');
    for (const row of [focused, list.querySelector('.task-row[data-dragging]')]) {
      if (row && list.contains(row)) {
        keys.add(row.dataset.rowKey);
      }
    }
    return keys;
  }

  /**
   * Find the key of the row of the selected task; in a grouped list it is the first row of the task.
   * @returns {string|undefined} the key
   */
  function selectedKey() {
    if (options.selected === null || places.has(options.selected)) {
      return options.selected ?? undefined;
    }
    return items.find((item) => item.task?.id === options.selected)?.key;
  }

  /**
   * List the indexes of the rows to render: every row of a short list, or the rows in view plus the buffer and each
   * pinned row with its neighbors, so Tab reaches the next row from a pinned one.
   * @param {Array<string|undefined>} extra more row keys to keep rendered
   * @param {number} buffer the rows to add past each edge of the view
   * @returns {number[]} the indexes, in increasing order
   */
  function wanted(extra, buffer) {
    if (items.length <= FULL_ROWS) {
      return [...items.keys()];
    }
    const { first, last } = windowOf(buffer);
    const indexes = new Set();
    for (let index = first; index <= last; index += 1) {
      indexes.add(index);
    }
    for (const key of pinned(extra)) {
      const at = places.get(key) ?? -2;
      for (let index = Math.max(0, at - 1); index <= Math.min(items.length - 1, at + 1); index += 1) {
        indexes.add(index);
      }
    }
    return [...indexes].sort((a, b) => a - b);
  }

  /**
   * Set where a row sits: its place in the set, and the margin that stands in for the rows left out above it.
   * @param {object} entry the row entry
   * @param {number} index the row's index in the order
   * @param {number} gap the height of the rows left out between it and the rendered row above, in pixels
   */
  function locate(entry, index, gap) {
    if (entry.index !== index || entry.size !== items.length) {
      entry.row.setAttribute('aria-posinset', String(index + 1));
      entry.row.setAttribute('aria-setsize', String(items.length));
      Object.assign(entry, { index, size: items.length });
    }
    if (entry.gap !== gap) {
      entry.row.style.marginBlockStart = gap > 0 ? `${gap}px` : '';
      entry.gap = gap;
    }
    frame(entry, index);
  }

  /**
   * Mark where a rendered item sits in the card of its group: a header after another item takes the gap above the card,
   * a header with no rows after it is a card of its own, and the last row of a group closes the card.
   * @param {object} entry the row entry
   * @param {number} index the item's index in the order
   */
  function frame(entry, index) {
    const item = items[index];
    const next = items[index + 1];
    const ends = !next || Boolean(next.group);
    const marks = item.group
      ? { gap: index > 0, solo: ends }
      : { card: Boolean(item.card), cardEnd: Boolean(item.card) && ends };
    const key = JSON.stringify(marks);
    if (entry.frame === key) {
      return;
    }
    entry.frame = key;
    for (const [name, on] of Object.entries(marks)) {
      if (on) {
        entry.row.dataset[name] = 'true';
      }
      else {
        delete entry.row.dataset[name];
      }
    }
  }

  /**
   * Set the place of the rendered rows, and the padding that stands in for the rows left out before and after them.
   * @param {number[]} indexes the indexes of the rendered items, in increasing order
   * @param {Map<string, object>} entries the row entries by item key, in the same order
   */
  function place(indexes, entries) {
    let previous = indexes[0] - 1;
    let at = 0;
    for (const entry of entries.values()) {
      const index = indexes[at];
      locate(entry, index, offsets[index] - offsets[previous + 1]);
      previous = index;
      at += 1;
    }
    list.style.paddingBlockStart = `${offsets[indexes[0] ?? 0]}px`;
    list.style.paddingBlockEnd = `${offsets[items.length] - offsets[(indexes.at(-1) ?? -1) + 1]}px`;
  }

  /**
   * Find the first rendered row that shows in the scroller, and where it is: the row that keeps its place on screen
   * when rows come in with other heights than expected.
   * @returns {{row: HTMLElement, top: number}|null} the row and its top edge, or null without any rendered row
   */
  function anchorRow() {
    const view = (scroller?.() ?? element.closest('.app__main'))?.getBoundingClientRect();
    for (const entry of rows.values()) {
      const box = entry.row.getBoundingClientRect();
      if (!view || box.bottom > view.top) {
        return { row: entry.row, top: box.top };
      }
    }
    return null;
  }

  /**
   * Measure the rows that showed for the first time, and keep the heights that differ from the base height.
   * The first rows set the base height, so a uniform change of the row height, such as a larger text size,
   * needs no entry per row. Rows that came in taller or shorter than expected move everything after them,
   * so the offsets follow, and the scroller moves with them to keep the rows in view where they were.
   * @param {Map<string, object>} entries the row entries by item key
   * @param {number[]} indexes the indexes of the rendered items
   * @param {{row: HTMLElement, top: number}|null} anchor the row in view before the rows rendered, and its top edge
   * @returns {boolean} whether a height changed, so the rows to render may differ
   */
  function settle(entries, indexes, anchor) {
    const fresh = [...entries.values()].filter((entry) => !entry.measured);
    if (fresh.length === 0) {
      return false;
    }
    const heights = fresh.map((entry) => entry.row.offsetHeight);
    for (const entry of fresh) {
      entry.measured = true;
    }
    let changed = false;
    if (!calibrated && heights.some((height) => height > 0)) {
      const rowHeights = fresh.filter((entry) => entry.taskId).map((entry) => entry.row.offsetHeight).filter((height) => height > 0);
      const headerHeights = fresh.filter((entry) => !entry.taskId).map((entry) => entry.row.offsetHeight).filter((height) => height > 0);
      calibrated = true;
      const baseRow = rowHeights.length > 0 ? Math.min(...rowHeights) : rowPx;
      const baseHeader = headerHeights.length > 0 ? Math.min(...headerHeights) : headerPx;
      changed = baseRow !== rowPx || baseHeader !== headerPx;
      rowPx = baseRow;
      headerPx = baseHeader;
    }
    fresh.forEach((entry, at) => {
      const height = heights[at];
      const base = entry.taskId ? rowPx : headerPx;
      const key = items[entry.index].key;
      if (height > 0 && height !== (known.get(key) ?? base)) {
        if (height === base) {
          known.delete(key);
        }
        else {
          known.set(key, height);
        }
        changed = true;
      }
    });
    if (changed) {
      layout();
      place(indexes, entries);
    }
    if (anchor?.row.isConnected) {
      const shift = anchor.row.getBoundingClientRect().top - anchor.top;
      const view = scroller?.() ?? element.closest('.app__main');
      if (shift !== 0 && view) {
        view.scrollTop += shift;
      }
    }
    return changed;
  }

  /**
   * Render the rows that show once, reusing the rendered rows by task id.
   * @param {boolean} fresh whether the tasks changed, so reused rows check their content
   * @param {Array<string|undefined>} extra more row keys to keep rendered
   * @param {number} buffer the rows to add past each edge of the view
   * @returns {boolean} whether the heights of the rows changed, so the rows to render may differ
   */
  function drawOnce(fresh, extra, buffer) {
    const anchor = items.length > FULL_ROWS && rows.size > 0 ? anchorRow() : null;
    const indexes = wanted(extra, buffer);
    const entries = new Map();
    for (const index of indexes) {
      const item = items[index];
      let entry = rows.get(item.key);
      if (item.group) {
        const { shown, total } = countOf(item.group);
        const folded = collapsed.has(item.group.key);
        const key = `${item.group.label}|${shown}|${total}|${folded}`;
        if (!entry) {
          entry = { row: renderHeader(doc), key: null };
          entry.row.dataset.rowKey = item.key;
        }
        // The header changes in place, so its toggle keeps focus when it collapses or expands the group.
        if (entry.key !== key) {
          fillHeader(entry.row, item.group, folded);
          entry.key = key;
        }
      }
      else if (!entry || fresh) {
        const view = viewOf(item.task, ctx, options);
        if (entry?.key !== view.key) {
          entry = build(item, view);
        }
        else if (entry.dueKey !== view.dueKey) {
          updateMeta(doc, entry.row, view);
          entry.dueKey = view.dueKey;
        }
      }
      entries.set(item.key, entry);
    }
    for (const [key, entry] of rows) {
      if (entries.get(key) !== entry) {
        entry.row.remove();
      }
    }
    rows = entries;
    placeRows(list, [...entries.values()].map((entry) => entry.row));
    place(indexes, entries);
    markRows();
    return items.length > FULL_ROWS && settle(entries, indexes, anchor);
  }

  /** Highlight the rendered row of the newest added task, and only that one; rows rebuilt by a render get it back. */
  function markRows() {
    for (const entry of rows.values()) {
      if (entry.taskId) {
        entry.row.classList.toggle('task-row--added', entry.taskId === added);
      }
    }
  }

  /**
   * Render the rows that show, reusing the rendered rows by task id; padding on the list holds the rest of the height.
   * Rows that showed with another height than expected move the rows to render, which a second pass renders.
   * @param {boolean} fresh whether the tasks changed, so reused rows check their content
   * @param {Array<string|undefined>} [extra] more row keys to keep rendered
   * @param {number} [buffer] the rows to add past each edge of the view
   */
  function draw(fresh, extra = [], buffer = BUFFER_ROWS) {
    for (let pass = 0; pass < MAX_PASSES && drawOnce(fresh && pass === 0, extra, buffer); pass += 1) {
      // The heights are known now, so the next pass finds the rows that fill the view.
    }
  }

  /** Stop a waiting buffer fill. */
  function cancelFill() {
    if (fillFrame !== null) {
      cancelAnimationFrame(fillFrame);
      fillFrame = null;
    }
    if (fillTimer !== null) {
      clearTimeout(fillTimer);
      fillTimer = null;
    }
  }

  /** Add the buffer rows once the next frame painted, since a timeout set in a frame callback runs after its paint. */
  function fillLater() {
    fillFrame = requestAnimationFrame(() => {
      fillFrame = null;
      fillTimer = setTimeout(() => {
        fillTimer = null;
        draw(false);
      });
    });
  }

  /**
   * Measure the rows again, since a new width of the list can change their heights.
   * @param {boolean} [redraw] whether to render the rows again
   */
  function remeasure(redraw = true) {
    known = new Map();
    calibrated = false;
    for (const entry of rows.values()) {
      entry.measured = false;
    }
    if (redraw && items.length > FULL_ROWS && list.isConnected) {
      draw(false);
    }
  }

  /**
   * Render the rows that came into view after a scroll of the list's scroller or a resize of the window.
   * @param {Event} event the scroll or resize event
   */
  function onScroll(event) {
    const target = event.target;
    if (event.type === 'resize') {
      remeasure();
    }
    else if (items.length > FULL_ROWS && list.isConnected && (target === doc.defaultView || target.contains?.(list))) {
      draw(false);
    }
  }

  /**
   * Measure the rows again when the list gets another width, such as when the editor panel opens beside it.
   * @param {Array<{contentRect: {width: number}}>} changes the observed size changes
   */
  function onWidth([change]) {
    const width = change.contentRect.width;
    if (width !== watchedWidth) {
      const first = watchedWidth < 0;
      watchedWidth = width;
      if (!first) {
        remeasure();
      }
    }
  }

  /**
   * Remember what has focus in the list, before the rows render again: a row control or a header toggle.
   * @returns {{key: string, role: string, index: number}|null} the memo
   */
  function remember() {
    if (quick?.form.element.contains(doc.activeElement)) {
      const row = quick.form.element.closest('.task-row');
      return row && list.contains(row)
        ? { key: row.dataset.rowKey, insideQuick: true, control: doc.activeElement, index: places.get(row.dataset.rowKey) ?? 0 }
        : null;
    }
    const focused = doc.activeElement?.closest?.('.task-row, .group-header');
    return focused && list.contains(focused)
      ? { key: focused.dataset.rowKey, role: doc.activeElement.dataset.role ?? 'open', index: places.get(focused.dataset.rowKey) }
      : null;
  }

  /**
   * Find the task row at or after an index, for the focus of a row that left; past the last row, a header takes it.
   * @param {number} index the index, clamped to the items
   * @returns {number} the index of a task item
   */
  function taskIndexNear(index) {
    let at = Math.min(index, items.length - 1);
    while (at < items.length - 1 && items[at].group) {
      at += 1;
    }
    return at;
  }

  /**
   * Restore focus after the rows rendered again: the same row control, the control of the row now at the old place,
   * or the fallback control once no row is left.
   * A row that moved, such as with Alt+Down, scrolls into view.
   * @param {object|null} memo the memo of `remember`
   */
  function restore(memo) {
    if (!memo) {
      return;
    }
    if (memo.insideQuick && quick) {
      if (!quick.form.element.contains(doc.activeElement) && memo.control?.isConnected && quick.form.element.contains(memo.control)) {
        memo.control.focus();
      }
      return;
    }
    if (items.length === 0) {
      fallbackFocus?.()?.focus();
      return;
    }
    const same = rows.get(memo.key)?.row;
    const row = same ?? rows.get(items[taskIndexNear(memo.index)].key)?.row;
    const control = row?.querySelector(`[data-role="${memo.role}"]`) ?? row?.querySelector('[data-role="open"], [data-role="toggle"]');
    control?.focus();
    if (same && places.get(memo.key) !== memo.index) {
      same.scrollIntoView?.({ block: 'nearest' });
    }
  }

  /**
   * Find the task of the row an event happened in.
   * @param {Event} event the event
   * @returns {object|undefined} the task
   */
  function taskOf(event) {
    return byId.get(event.target.closest?.('.task-row')?.dataset.taskId);
  }

  /**
   * Collapse or expand a group, and render the last tasks again without or with its rows.
   * @param {string} key the group key
   */
  function toggleGroup(key) {
    if (!collapsed.delete(key)) {
      collapsed.add(key);
    }
    if (last) {
      api.render(...last);
    }
  }

  // A click on the row of the task whose editor is open closes the editor.
  list.addEventListener('click', (event) => {
    const open = event.target.closest?.('.task-row__open');
    if (open?.getAttribute('aria-current') === 'page' && closeHref && !event.defaultPrevented
      && !event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey && event.button === 0) {
      event.preventDefault();
      doc.defaultView.location.hash = closeHref;
    }
  });
  list.addEventListener('pointerdown', (event) => {
    cancelHold();
    const button = event.target.closest?.('[data-role="status"]');
    if (event.button === 2) {
      swallowContext = false;
      return;
    }
    swallowClick = false;
    swallowContext = false;
    if (!button || event.button !== 0 || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) {
      return;
    }
    const task = taskOf(event);
    if (!canQuickTimes(task)) {
      return;
    }
    const taskId = task.id;
    hold = {
      taskId, button, pointerId: event.pointerId, x: event.clientX, y: event.clientY,
      timer: setTimeout(() => {
        const current = hold;
        hold = null;
        const live = current?.button.isConnected ? byId.get(current.taskId) : null;
        if (!live || !canQuickTimes(live)) {
          return;
        }
        swallowClick = true;
        swallowContext = true;
        openQuick(live);
      }, HOLD_MS),
    };
  });
  list.addEventListener('pointermove', (event) => {
    if (hold && event.pointerId === hold.pointerId && Math.hypot(event.clientX - hold.x, event.clientY - hold.y) > HOLD_PX) {
      cancelHold();
    }
  });
  const endHold = (event) => {
    if (hold && (event.pointerId === undefined || event.pointerId === hold.pointerId)) {
      cancelHold();
    }
    if (swallowClick || swallowContext) {
      forgetSwallowSoon();
    }
  };
  list.addEventListener('pointerup', endHold);
  list.addEventListener('pointercancel', endHold);
  list.addEventListener('contextmenu', (event) => {
    const button = event.target.closest?.('[data-role="status"]');
    if (!button) {
      return;
    }
    if (keyContext || (event.pointerType === '' && event.button === 0)) {
      keyContext = false;
      return;
    }
    if (swallowContext) {
      swallowContext = false;
      event.preventDefault();
      return;
    }
    const task = taskOf(event);
    if (canQuickTimes(task)) {
      event.preventDefault();
      openQuick(task);
    }
  });
  list.addEventListener('click', (event) => {
    const header = event.target.closest?.('[data-role="toggle"]')?.closest('.group-header');
    if (header) {
      toggleGroup(header.dataset.groupKey);
      return;
    }
    if (event.target.closest?.('[data-role="status"]')) {
      if (swallowClick) {
        swallowClick = false;
        event.preventDefault();
        return;
      }
      act(taskOf(event));
    }
  });
  list.addEventListener('keydown', (event) => {
    if (event.key === 'ContextMenu' || (event.key === 'F10' && event.shiftKey)) {
      keyContext = true;
      setTimeout(() => {
        keyContext = false;
      }, 0);
      return;
    }
    if (event.altKey || event.ctrlKey || event.metaKey || inTextField(event)) {
      return;
    }
    const task = taskOf(event);
    if (!task) {
      return;
    }
    if (event.key === 'x') {
      event.preventDefault();
      act(task);
    }
    else if (event.key === 'e' && canQuickTimes(task)) {
      event.preventDefault();
      openQuick(task);
    }
  });
  doc.addEventListener('scroll', onScroll, { capture: true, passive: true });
  doc.defaultView?.addEventListener('resize', onScroll);
  if (typeof doc.defaultView?.ResizeObserver === 'function') {
    watcher = new doc.defaultView.ResizeObserver(onWidth);
    watcher.observe(list);
  }

  const api = {
    element,

    /**
     * Show tasks as rows, in the given order, keeping focus on the same row control.
     * A focused row that left the list passes focus to the row now at its place, or to the fallback control.
     * With groups, a header row starts each group and the tasks of the groups show instead of `tasks`;
     * a collapsed group shows its header only.
     * @param {object[]} tasks the tasks to show
     * @param {{now?: Date, lists?: Map<string, object>, listsByTask?: Map<string, string[]>}} context the time,
     *   the live lists in display order, and list identifiers by task
     * @param {{groups?: Array<{key: string, label: string, tasks: object[], total?: number}>|null}} [grouping] the
     *   groups of `groupTasks`
     */
    render(tasks, context, grouping = {}) {
      const { groups: given = null } = grouping;
      last = [tasks, context, grouping];
      ctx = context;
      // The display rule: a recurring task past its period end shows as ready with count 0 until it rolls over.
      const now = context.now ?? new Date();
      const shown = (task) => displayTask(task, now);
      const { groups, rest, upcomingGroup } = withUpcoming(tasks.map(shown), given?.map((group) => ({ ...group, tasks: group.tasks.map(shown) })) ?? null, now);
      tasks = rest;
      const memo = remember();
      cancelFill();
      items = [];
      const addGroup = (group) => {
        items.push({ key: `#${group.key}`, group });
        for (const task of collapsed.has(group.key) ? [] : group.tasks) {
          items.push({ key: `${group.key}\u0000${task.id}`, task, card: true });
        }
      };
      if (groups) {
        groups.forEach(addGroup);
      }
      else {
        for (const task of tasks) {
          items.push({ key: task.id, task });
        }
        // Upcoming rows form a group at the end of the rows (`TSK-20`).
        if (upcomingGroup) {
          addGroup(upcomingGroup);
        }
      }
      const lean = rows.size === 0 && items.length > FULL_ROWS;
      byId.clear();
      places.clear();
      items.forEach((item, index) => {
        places.set(item.key, index);
        if (item.task) {
          byId.set(item.task.id, item.task);
        }
      });
      for (const key of known.keys()) {
        if (!places.has(key)) {
          known.delete(key);
        }
      }
      if (quick && !byId.has(quick.taskId)) {
        closeQuick(true);
      }
      else if (quick) {
        quick.form.update(quickEntriesState(byId.get(quick.taskId)));
      }
      layout();
      const quickFocus = quick?.form.element.contains(doc.activeElement) ? doc.activeElement : null;
      // The focused row stays rendered, or the row now at its place when it left, so focus can stay or pass on.
      draw(true, memo ? [memo.key, items[Math.min(memo.index, items.length - 1)]?.key] : [], lean ? 0 : BUFFER_ROWS);
      if (quickFocus && quick?.form.element.contains(quickFocus) && quickFocus.isConnected && !quick.form.element.contains(doc.activeElement)) {
        quickFocus.focus();
      }
      restore(memo);
      if (lean) {
        fillLater();
      }
    },

    /**
     * Show the due chips at a new time, such as on the minute tick, keeping every row and focus (`OVD-2`).
     * @param {Date} now the current time
     */
    tick(now) {
      // A recurring task whose period just ended changes its row, so the rows render again.
      // An upcoming task that just started moves out of the Upcoming group, so the rows render again too.
      const started = (task) => isUpcoming(task, ctx.now ?? now) && !isUpcoming(task, now);
      if (last && [...byId.values()].some((task) => (isStale(task, now) && !isStale(task, ctx.now ?? now)) || started(task))) {
        api.render(last[0], { ...last[1], now }, last[2]);
        return;
      }
      ctx = { ...ctx, now };
      for (const entry of rows.values()) {
        if (!entry.taskId) {
          continue;
        }
        const view = viewOf(byId.get(entry.taskId), ctx, options);
        if (view.dueKey !== entry.dueKey) {
          updateMeta(doc, entry.row, view);
          entry.row.dataset.track = view.goal.track;
          entry.row.querySelector('[data-role="status"]').dataset.track = view.goal.track;
          entry.dueKey = view.dueKey;
        }
      }
    },

    /**
     * Mark the task whose editor is open.
     * @param {string|null} taskId the task identifier, or null
     */
    setSelected(taskId) {
      for (const entry of rows.values()) {
        if (entry.taskId && (entry.taskId === options.selected || entry.taskId === taskId)) {
          const open = entry.row.querySelector('.task-row__open');
          if (entry.taskId === taskId) {
            open.setAttribute('aria-current', 'page');
          }
          else {
            open.removeAttribute('aria-current');
          }
        }
      }
      options.selected = taskId;
    },

    /**
     * List the shown tasks, rendered or not, for moves and drags across the whole list.
     * @returns {string[]} the task identifiers, in order
     */
    ids: () => items.filter((item) => item.task).map((item) => item.task.id),

    /**
     * Give the vertical middle of each shown task's row, from the top of the list, for drops across the whole list.
     * Rendered rows are measured; the rows of a long list that are not rendered use their known or base heights.
     * @returns {number[]} the middles in pixels, in the order of `ids`
     */
    midpoints() {
      const top = list.getBoundingClientRect().top;
      const middles = [];
      items.forEach((item, index) => {
        if (item.task) {
          const rendered = items.length <= FULL_ROWS ? rows.get(item.key)?.row.getBoundingClientRect() : null;
          middles.push(rendered?.height > 0 ? rendered.top - top + rendered.height / 2 : (offsets[index] + offsets[index + 1]) / 2);
        }
      });
      return middles;
    },

    /**
     * Show which row an add created: highlight it for two seconds and scroll it into view.
     * In a long list the row renders first, since it may sit past the rendered rows.
     * @param {string} taskId the new task
     * @returns {boolean} true when the task shows in the list; a task the view options hide has no row
     */
    markAdded(taskId) {
      const key = items.find((item) => item.task?.id === taskId)?.key;
      if (key === undefined) {
        return false;
      }
      added = taskId;
      clearTimeout(addedTimer);
      addedTimer = setTimeout(() => {
        added = null;
        markRows();
      }, ADDED_MS);
      if (!rows.has(key)) {
        draw(false, [key]);
      }
      markRows();
      rows.get(key)?.row.scrollIntoView?.({ block: 'nearest' });
      return true;
    },

    /** Stop adding rows and following scrolls. */
    destroy() {
      cancelHold();
      clearTimeout(swallowTimer);
      clearTimeout(addedTimer);
      cancelFill();
      doc.removeEventListener('scroll', onScroll, { capture: true });
      doc.defaultView?.removeEventListener('resize', onScroll);
      watcher?.disconnect();
    },
  };
  return api;
}
