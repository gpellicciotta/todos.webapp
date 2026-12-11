import { listFoods } from '../core/foods.js';
import { readFoodCatalogue } from '../core/preferences.js';
/**
 * Task editor: every field of one task, saved on change, with no Save button.
 *
 * Four tabs under the header split the sections, with the vendored tabs.js; each open starts on Status (`TSK-18`).
 * Status: period navigation (`‹`, `›`, `Today`) on recurring tasks (`TSK-25`), the progress box with its meter and verdict,
 * the actions no log derives (Mark started, Check off, Mark not done, Log one, Reopen),
 * the period's live entries with inline Edit (posting a new log plus undo-log with live verdict warnings), Remove, Select bulk removal, and Undo,
 * and the right-aligned Add entry button that opens the shared entry form box in place with When, optional Time spent,
 * Comment, and the Times count checkbox (`TSK-21`, `TSK-22`, `TSK-24`, `TSK-26`).
 * Past periods read from the service while connected and from the local stores in local mode.
 * What is logged decides the status, so there are no status buttons; the rules of progress sit in core/progress.js.
 * Notes: the note thread (`NOT-1` to `NOT-6`), whose add field also searches it.
 * Configuration, with a rule between each part: description (`TSK-1`), lists (`TSK-8`), Goal (`TSK-15`),
 * Recurrence (`TSK-16`), Time window with start, due, and overdue behavior (`TSK-5` to `TSK-7`, `TSK-20`),
 * and the Danger zone with Cancel task and Delete task (`TSK-11`).
 * History: summary and filtered occurrences and events, loaded when its tab first shows; each occurrence's
 * Edit entries button opens Status at that period with focus on the period title (`TSK-17`, `TSK-25`).
 * Above the tabs, the description heads every tab (`TSK-23`).
 * A field error on a hidden tab, such as a late validation failure, selects that tab.
 * Goal, recurrence, start, due, and overdue behavior edit the lifecycle rules. The goal is a plain check, or at least or
 * at most a target of checks, time, an amount, or a reading; At most needs a due time or a recurrence.
 * Recurrence makes the task recurring by day, week, month, or year in the browser's timezone; a recurring task then
 * shows its interval, end date, end count, and timezone, and Never stops it. Past its period end, the status shows
 * the display rule's `ready` with count 0 until the roll-over. History lists the occurrences and events on request.
 * An invalid value shows a field error and saves nothing.
 * A deleted task opens read-only with a Restore banner (`BIN-6`); an unknown task closes with a toast.
 * A viewer sees every field read-only under a banner naming the list owner, and only the task owner or the owner of a
 * list holding the task may cancel or delete it; the lists offered follow the roles (`SHR-4`, `SHR-5`).
 * Store changes, also from other tabs, fill the fields again, except a focused or invalid one;
 * a focused field left unchanged then shows the newest value. The due date and time save once focus leaves them,
 * since a date field changes on each typed digit, such as year 0202 on the way to 2026.
 * The panel shows once the task, its lists, notes, and entries are filled; server reads get `SERVER_WAIT` to answer,
 * after which local data shows and a late reply updates it in place.
 * Once shown, the editor focuses the selected tab, except while the add field holds the focus on a wide screen:
 * there the panel sits beside the rows, so the user keeps typing the next task (`TSK-13`).
 */

import { displayTask, foldLog, isPeriodEnd, isRecurring, isUpcoming, logForm as logEvents, overdueHandlingOf, USER_EVENT_TYPES } from '../core/occurrences.js';
import { browserTimezone, isValidTimezone } from '../core/periods.js';
import { can, canTrashTask, isSharedList, listRole, taskRole } from '../core/permissions.js';
import { durationWords, entryWords, formatMeasure, meterColor, overage, paceNow, progressOf, trackOf, windowShare } from '../core/progress.js';

import { DESCRIPTION_MAX } from '../store/tasks.js';
import { within } from '../ui/dom.js';
import { renderLinks } from '../ui/markdown.js';
import { formatRoute } from '../ui/router.js';
import { attachTabs } from '../../vendor/design/js/tabs.js';
import { createEditorField } from './editor-panel.js';
import { editorDay, editorTime } from './editor-day.js';
import { carryMinutes, createEntryForm, zonedWallTime } from './entry-form.js';
import { entryItem, headEntryEdit, periodDays, periodHeading, recordAuthor, shortDay } from './records.js';
import { createTaskHistory, readServerEvents, readServerOccurrences } from './task-history.js';
import { createNoteThread } from './notes.js';
import { make as el, spriteIcon, STATUS_LABELS } from './task-list.js';

/** Editor strings, for the strings module of TEC-13 to absorb. */
const STRINGS = Object.freeze({
  sections: 'Task sections', status: 'Status', notes: 'Notes', configuration: 'Configuration', history: 'History', stats: 'Stats',
  description: 'Description',
  count: (done, target) => `${done} of ${target}`,
  uncancelHint: 'Uncancel in Configuration.',
  checkOff: 'Check off', markNotDone: 'Mark not done', markedNotDone: (description) => `Marked ${description} not done.`,
  logOne: 'Log one', markStarted: 'Mark started', unmarkStarted: 'Unmark started', reopen: 'Reopen', notOnTrack: ', not on track',
  progress: 'Progress', paceNow: (value) => `pace now: ${value}`,
  today: (day) => `Today, ${day}`, dueOn: (day) => `Due ${day}`,
  overLimit: (words) => `${words} over the limit`, overFails: 'The window fails if the progress stays above the limit at its end.',
  behindPace: (gone, unit, done) => `Behind pace: ${gone} the ${unit} is gone, ${done} done.`,
  toGo: (words) => `${words} to go.`, leftBefore: (words) => `${words} left before the limit.`, noReading: 'No value yet.',
  reached: 'Target reached.', within: 'Stayed within the limit.', endedBelow: 'The window ended below the target.',
  endedAbove: 'The window ended above the limit.', cancelled: 'This task is cancelled.', carried: ' (carried)', max: 'max ',
  addEntry: 'Add entry', addEntryOn: (period) => `Add entry on ${period}`, closeAddEntry: 'Close Add entry', close: 'Close',
  countsAsDone: 'Counts as done', countsAsOne: 'Counts as one',
  futureWhen: 'Enter a time that is not in the future.', outsidePeriods: 'That time is outside the task\'s periods.',
  beforeStart: 'Enter a time on or after the task starts.',
  entries: 'Entries', entriesEmpty: 'No entries yet.',
  edit: 'Edit', editEntry: (what) => `Edit ${what}`, saved: (what) => `Saved ${what}.`,
  verdictChange: (subject, from, to, progress) => `Saving changes ${subject} from ${from} to ${to}: ${progress}.`,
  prevPeriod: 'Previous period', nextPeriod: 'Next period', todayButton: 'Today',
  select: 'Select', done: 'Done', remove: 'Remove',
  removeSelected: (count) => (count === 0 ? 'Remove' : count === 1 ? 'Remove 1 entry' : `Remove ${count} entries`),
  removedCount: (count) => `Removed ${count} entries.`,
  selectEntry: (what) => `Select ${what}`,
  pastReachedOn: (day) => `Completed: reached on ${day}.`, pastReached: 'Completed: target reached.',
  pastWithin: 'Completed: stayed within the limit.', pastOver: (words) => `Ended ${words} over the limit.`,
  pastNoReading: 'Failed: no value logged.', pastAbove: 'Failed: ended above the limit.',
  pastBelow: 'Failed: ended below the target.', pastCancelled: 'Cancelled.',
  pastMissed: 'Missed: ended below the target.', pastPartly: 'Partly done: ended below the target.',
  undo: 'Undo', undoEntry: (what) => `Undo ${what}`,
  you: 'You', collaborator: 'Collaborator', 
  goal: 'Goal', check: 'Check', atLeast: 'At least', atMost: 'At most', measure: 'Measure', target: 'Target', unit: 'Unit',
  measures: [['checks', 'Check count'], ['time', 'Time spent'], ['amount', 'Amount (sum)'], ['reading', 'Latest value']],
  hours: 'Hours', minutes: 'Minutes',
  targetWhole: 'Enter a whole number from 1 to 999,999,999,999.',
  targetDecimal: 'Enter a number from 0 to 999,999,999,999.999, with at most 3 decimals.',
  targetTime: 'Enter whole hours and minutes, at least 1 minute in all; beside hours, minutes go up to 59.',
  unitHint: 'A label such as kcal or kg.', unitTooLong: 'A unit holds at most 20 characters.',
  atMostNeedsWindow: 'At most needs a due time or a recurrence.',
  subject: (unitName) => (unitName ? `Each ${unitName}` : 'The task'),
  checkWord: (count) => `${count} ${count === 1 ? 'check' : 'checks'}`,
  succeeds: (subject, amount, atMost) => `${subject} succeeds at ${amount} or ${atMost ? 'less' : 'more'}.`,
  due: 'Due', dueDate: 'Due date', dueTime: 'Due time', clear: 'Clear', clearLabel: 'Clear the due date',
  overdue: 'When overdue', keep: 'Keep open', fail: 'Fail', windowTitle: 'Time window',
  windowNote: (unitName) => `Each ${unitName} ends the window, so Due hides.`,
  starts: 'Starts', startsFirst: 'Starts must be before the due time.', startsEnd: 'Starts must be before the recurrence end date.',
  startsText: (time) => `Starts ${time}`,
  lists: 'Lists', addToList: 'Add to list', createList: (name) => `Create list "${name}"`, removeFrom: 'Remove from ',
  details: 'Details', created: 'Created ', updated: 'Last updated ',
  danger: 'Danger zone', cancelTask: 'Cancel task', uncancelTask: 'Uncancel', cancelFinished: 'A finished task cannot be cancelled.',
  delete: 'Delete task', deleted: 'Task moved to the recycle bin.', inBin: 'This task is in the recycle bin.',
  restore: 'Restore', readOnly: (owner) => `You can only view this task${owner ? `. Its list owner is ${owner}` : ''}.`, notFound: 'That task was not found.', failed: 'That change could not be saved.',
  required: 'Enter a description.', tooLong: `A description holds at most ${DESCRIPTION_MAX} characters.`,
  dateFirst: 'Enter a date to set a time.', fullYear: 'Enter a four-digit year.',
  recurrence: 'Recurrence', never: 'Never', day: 'Day', week: 'Week', month: 'Month', year: 'Year', interval: 'Every',
  intervalHint: 'How many days, weeks, months, or years each period spans.', intervalRange: 'Enter a whole number from 1 to 99.',
  endDate: 'Ends on', endDateHint: 'No period starts after this date.', endCount: 'Ends after',
  endCountHint: 'The number of periods, whatever their outcome.', endCountRange: 'Enter a whole number of at least 1, or leave it empty.',
  timezone: 'Timezone', timezoneHint: 'Periods start at midnight in this timezone.', timezoneInvalid: 'Enter a timezone such as Europe/Brussels.',
  cancel: 'Cancel', save: 'Save',
});
let instances = 0;

/** The goal target limits: whole numbers for checks and seconds, thousandths for amounts and readings. */
const TARGET_MAX = 999_999_999_999;

/** The rule changes of the Check goal: at least one check, with no other field. */
const CHECK_GOAL = Object.freeze({ 'goal-direction': 'at-least', 'goal-measure': 'checks', 'goal-target': 1, 'goal-unit': null });

/** Below 64rem the editor panel covers the main column, add field included. */
const COMPACT = '(width < 64rem)';

/**
 * Tell whether the add field keeps the focus: it has it, and the editor opens beside it rather than over it.
 * @param {Document} doc the document
 * @returns {boolean} true to leave the focus in the add field
 */
function addFieldKeepsFocus(doc) {
  return Boolean(doc.activeElement?.matches('[data-shortcut~="add"]')) && !doc.defaultView?.matchMedia?.(COMPACT).matches;
}

/**
 * Create a segmented control of radio buttons.
 * @param {Document} doc the document
 * @param {string} legend the group name
 * @param {string} name the radio name
 * @param {[string, string][]} options the values and their labels
 * @returns {HTMLFieldSetElement} the control
 */
function segmented(doc, legend, name, options) {
  const set = el(doc, 'fieldset', 'segmented');
  const row = el(doc, 'div', 'segmented__options');
  for (const [value, label] of options) {
    const option = el(doc, 'label', 'segmented__option');
    const radio = doc.createElement('input');
    radio.type = 'radio';
    radio.name = name;
    radio.value = value;
    option.append(radio, ` ${label}`);
    row.append(option);
  }
  set.append(el(doc, 'legend', 'segmented__legend', legend), row);
  return set;
}

const pad = (number) => String(number).padStart(2, '0');

/**
 * Split a stored due time into local date and time values; 23:59 is a date-only due time (`TSK-6`).
 * @param {string|null} iso the stored due time
 * @returns {{date: string, time: string}} the input values
 */
function dueParts(iso) {
  if (!iso) {
    return { date: '', time: '' };
  }
  const due = new Date(iso);
  const date = `${due.getFullYear()}-${pad(due.getMonth() + 1)}-${pad(due.getDate())}`;
  const dateOnly = due.getHours() === 23 && due.getMinutes() === 59;
  return { date, time: dateOnly ? '' : `${pad(due.getHours())}:${pad(due.getMinutes())}` };
}

/**
 * Turn a stored start time into the local value of a date and time field.
 * @param {string|null} iso the stored start time
 * @returns {string} the field value, empty without a start time
 */
function startValue(iso) {
  if (!iso) {
    return '';
  }
  const start = new Date(iso);
  return `${start.getFullYear()}-${pad(start.getMonth() + 1)}-${pad(start.getDate())}T${pad(start.getHours())}:${pad(start.getMinutes())}`;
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
 * Tell whether a goal target is valid for a measure.
 * @param {string} measure the goal measure
 * @param {number} value the target
 * @returns {boolean} true when the target is a whole number from 1 for checks and time, or from 0 with 3 decimals for others
 */
function targetFits(measure, value) {
  if (!Number.isFinite(value)) {
    return false;
  }
  return ['checks', 'time'].includes(measure) ? Number.isInteger(value) && value >= 1 && value <= TARGET_MAX : value >= 0 && value <= TARGET_MAX + 0.999;
}

/**
 * Mount the task editor of a task route into an editor panel.
 * @param {{body: HTMLElement, document: Document, setTitle: Function, setHeading: Function, close: Function}} panel the panel
 * @param {{params: {taskId: string}, query?: string}} route the editor route; `tab=configuration` opens on Configuration
 * @param {object} context the editor context
 * @param {object} context.store the store facade
 * @param {{show: Function}} context.toaster the toaster
 * @param {string} [context.locale] the locale of times, the user's by default
 * @param {{send: Function}} [context.api] the API client, which the history reads the server routes with while connected
 * @param {{state: () => string}} [context.session] the session; without one, the app is in local mode
 * @param {() => Date} [context.now] the clock, for the display rule of the status
 * @returns {{ready: Promise<boolean|void>, reveal: (options: {focus: boolean}) => void, idle: () => Promise<boolean|void>,
 *   hasChanges: () => boolean, returnFocus: () => HTMLElement|null, destroy: () => void}} the editor
 */
export function mountTaskEditor(panel, route, { store, toaster, locale, api = null, session = null, now = () => new Date(), pendingProgress = null }) {
  const doc = panel.document;
  const taskId = route.params.taskId;
  const n = (instances += 1);
  let task = null;
  const dayOptions = () => ({ locale, timeZone: task?.['lifecycle-rules']?.timezone, now: now() });
  let lists = [];
  let members = [];
  let userId = null;
  let userEvents = [];
  let loggedEvents = [];
  let occurrenceEvents = [];
  let localOccurrences = [];
  let remoteOccurrences = null;
  let remoteEvents = null;
  // A server reply that arrived after its wait ran out, for the next read of the events to use.
  let lateEvents = null;
  /** The period heading to focus once the panel shows, for a route that opens a period. */
  let periodTarget = null;
  let remoteLoaded = false;
  let localEventIds = new Set();
  let localEventsLoaded = false;
  let viewedOccurrence = null;
  let selecting = false;
  const selectedIds = new Set();
  let shownDeleted = false;
  let pending = null;
  let destroyed = false;
  // At least with a plain check goal looks like Check, so the choice of At least is kept until the goal differs.
  let pickedAtLeast = false;
  const shown = new Map();
  // The values each save helper last handled, so closing never saves them again, such as after Escape.
  const saved = new Map();

  /**
   * Put a stored value into a control, remembering it, so leaving the control unchanged can show a newer one.
   * @param {HTMLInputElement|HTMLTextAreaElement} control the control
   * @param {string} value the value
   */
  const put = (control, value) => {
    control.value = value;
    shown.set(control, value);
    saved.delete(control);
  };

  /**
   * Report a change that could not be saved.
   * @param {unknown} error the failure
   */
  function fail(error) {
    console.error('Task editor change failed:', error);
    toaster.show(STRINGS.failed);
  }

  /**
   * Store task changes; a validation failure shows on the field, other failures in a toast.
   * @param {object} changes the changed fields
   * @param {{setError: Function}} [field] the field that shows a validation failure
   * @param {'updateTask'|'updateRules'} [operation] the store method: task fields or lifecycle rules
   * @returns {Promise<void>}
   */
  async function save(changes, field, operation = 'updateTask') {
    try {
      await store[operation](taskId, changes);
      field?.setError(null);
    }
    catch (error) {
      if (error?.name === 'ValidationError' && field) {
        field.setError(error.message);
      }
      else {
        fail(error);
      }
    }
  }

  const banner = el(doc, 'div', 'banner');
  banner.setAttribute('role', 'status');
  banner.hidden = true;
  banner.append(spriteIcon(doc, 'bin', 'icon banner__icon'), el(doc, 'p', 'banner__text', STRINGS.inBin));
  const restore = el(doc, 'button', 'button button--secondary', STRINGS.restore);
  restore.type = 'button';
  restore.addEventListener('click', () => store.restoreTask(taskId).catch(fail));
  banner.append(restore);
  const lock = el(doc, 'div', 'banner');
  lock.dataset.banner = 'read-only';
  lock.setAttribute('role', 'status');
  lock.hidden = true;
  const lockText = el(doc, 'p', 'banner__text');
  lock.append(spriteIcon(doc, 'alert', 'icon banner__icon'), lockText);

  // The tabs follow the WAI-ARIA tabs pattern of the vendored tabs.js; a new mount, also for another task, starts on Status.
  const tabsRoot = el(doc, 'div', 'tabs task-editor__tabs');
  tabsRoot.dataset.tabsRoot = '';
  const tabList = el(doc, 'div', 'tabs__list');
  tabList.dataset.tabsList = '';
  tabList.setAttribute('role', 'tablist');
  tabList.setAttribute('aria-label', STRINGS.sections);
  tabsRoot.append(tabList);
  const tabs = {};
  const panels = {};
  // A task just added opens on Configuration, to set it up, and closing a task's stats returns to History;
  // any other opening, such as an old `tab=stats` link, starts on Status.
  const routeQuery = new URLSearchParams(route.query ?? '');
  const startTab = ['configuration', 'history'].includes(routeQuery.get('tab')) ? routeQuery.get('tab') : 'status';
  for (const name of ['status', 'notes', 'configuration', 'history']) {
    const tab = el(doc, 'button', 'tabs__tab', STRINGS[name]);
    tab.type = 'button';
    tab.id = `task-editor-${n}-tab-${name}`;
    tab.dataset.tabsTab = '';
    tab.setAttribute('role', 'tab');
    tab.setAttribute('aria-controls', `task-editor-${n}-panel-${name}`);
    tab.setAttribute('aria-selected', String(name === startTab));
    const tabPanel = el(doc, 'div', 'tabs__panel task-editor__panel');
    tabPanel.id = `task-editor-${n}-panel-${name}`;
    tabPanel.dataset.tabsPanel = '';
    tabPanel.dataset.tab = name;
    tabPanel.setAttribute('role', 'tabpanel');
    tabPanel.setAttribute('aria-labelledby', tab.id);
    tabPanel.hidden = name !== startTab;
    tabList.append(tab);
    tabsRoot.append(tabPanel);
    tabs[name] = tab;
    panels[name] = tabPanel;
  }
  // Status holds its editable controls in statusFields so period navigation stays enabled for viewers and deleted tasks.
  const statusFields = el(doc, 'fieldset', 'task-editor__fields editor-columns');
  const noteFields = panels.notes.appendChild(el(doc, 'fieldset', 'task-editor__fields editor-columns'));
  const configFields = panels.configuration.appendChild(el(doc, 'fieldset', 'task-editor__fields editor-columns'));
  const fieldsets = [statusFields, noteFields, configFields];
  let readOnly = false;
  // Closing saves typed values, whose errors then select no tab.
  let closing = false;
  /**
   * Select a tab, as a click on it does.
   * @param {'status'|'notes'|'configuration'|'history'} name the tab
   */
  const showTab = (name) => tabs[name].click();
  /**
   * Add a section to a tab.
   * @param {HTMLElement} parent the fieldset or panel
   * @param {string} name the `data-section` name
   * @param {string} [title] the heading
   * @returns {HTMLElement} the section
   */
  const section = (parent, name, title) => {
    const element = el(doc, 'div', 'editor-panel__section');
    element.dataset.section = name;
    if (title) {
      element.append(el(doc, 'h3', 'editor-panel__section-title', title));
    }
    parent.append(element);
    return element;
  };
  /**
   * Add the horizontal rule between two parts of a tab.
   * @param {HTMLElement} parent the fieldset or panel
   * @returns {HTMLHRElement} the rule
   */
  const rule = (parent) => parent.appendChild(el(doc, 'hr', 'task-editor__rule'));
  /**
   * Create a named part of a section, which the editor hides and shows as a whole.
   * @param {string} name the `data-part` name
   * @param {string} [tag] the element tag
   * @param {string} [text] the text content
   * @returns {HTMLElement} the part
   */
  const part = (name, tag = 'div', text = '') => {
    const element = el(doc, tag, 'task-editor__part', text);
    element.dataset.part = name;
    return element;
  };

  // Configuration holds its parts in this order, with a rule between each.
  const descriptionSection = section(configFields, 'description');
  const listsSection = section(configFields, 'lists', STRINGS.lists);
  const goalSection = section(configFields, 'goal', STRINGS.goal);
  const recurrenceSection = section(configFields, 'recurrence', STRINGS.recurrence);
  const windowSection = section(configFields, 'window', STRINGS.windowTitle);

  const description = createEditorField(doc, { label: STRINGS.description, name: 'description', tag: 'textarea' });
  descriptionSection.append(description.element);
  /** Save the description; an empty or too long one is a field error. */
  function saveDescription() {
    saved.set(description.control, description.control.value);
    const value = description.control.value.trim();
    const error = !value ? STRINGS.required : value.length > DESCRIPTION_MAX ? STRINGS.tooLong : null;
    description.setError(error);
    if (!error) {
      save({ description: value }, description);
    }
  }
  description.control.addEventListener('change', saveDescription);
  description.control.addEventListener('blur', () => {
    if (task && description.control.value === shown.get(description.control)) {
      put(description.control, task.description);
    }
  });

  const statusLine = el(doc, 'h2', 'task-editor__status');
  statusLine.tabIndex = -1;
  const statusIcon = spriteIcon(doc, 'status-ready');
  const statusText = el(doc, 'span', 'task-editor__status-text');
  statusLine.append(statusIcon);
  const windowLine = part('window-line', 'p');
  windowLine.classList.add('editor-panel__details');
  const uncancelHint = part('uncancel-hint', 'p', STRINGS.uncancelHint);
  uncancelHint.classList.add('editor-panel__details');
  uncancelHint.hidden = true;
  /**
   * Create an icon button; its icon never previews a status it leads to.
   * @param {string} icon the sprite icon
   * @param {string} label the accessible name
   * @returns {HTMLButtonElement} the button
   */
  const iconButton = (icon, label) => {
    const button = el(doc, 'button', 'icon-button');
    button.type = 'button';
    button.setAttribute('aria-label', label);
    button.append(spriteIcon(doc, icon));
    return button;
  };
  /**
   * Create a text button of the Status tab.
   * @param {string} action the `data-action` name
   * @param {string} text the label
   * @param {string} [kind] the button kind
   * @returns {HTMLButtonElement} the button
   */
  const actionButton = (action, text, kind = 'secondary') => {
    const button = el(doc, 'button', `button button--${kind}`, text);
    button.type = 'button';
    button.dataset.action = action;
    return button;
  };

  // The progress box: the progress and target in large text, a meter, and a line on what comes next.
  const progressBox = el(doc, 'div', 'progress-box');
  progressBox.dataset.part = 'progress-box';
  const progressText = el(doc, 'p', 'progress-box__value');
  progressText.dataset.part = 'progress';
  const meterWrap = el(doc, 'div', 'progress-box__meter');
  const meter = el(doc, 'div', 'progress-meter');
  meter.dataset.part = 'meter';
  meter.setAttribute('role', 'meter');
  meter.setAttribute('aria-label', STRINGS.progress);
  meter.setAttribute('aria-valuemin', '0');
  const meterFill = el(doc, 'div', 'progress-meter__fill');
  meter.append(meterFill);
  const paceMark = el(doc, 'span', 'progress-meter__pace');
  paceMark.dataset.part = 'pace';
  meterWrap.append(meter, paceMark);
  const nextLine = el(doc, 'p', 'progress-box__next');
  nextLine.dataset.part = 'next';
  progressBox.append(progressText, meterWrap, nextLine);

  // Status actions, right-aligned under the progress box: secondary before primary so the main action ends on the right.
  const markStarted = actionButton('mark-started', STRINGS.markStarted);
  const checkOff = actionButton('check-off', STRINGS.checkOff, 'primary');
  const markNotDone = actionButton('mark-not-done', STRINGS.markNotDone);
  const logOne = actionButton('log-one', STRINGS.logOne, 'primary');
  const reopen = actionButton('reopen', STRINGS.reopen);
  const actions = el(doc, 'div', 'task-editor__actions');
  actions.append(markStarted, checkOff, markNotDone, logOne, reopen);

  /** Build a labeled duration group from two independently named fields. */
  function durationGroup(label, hourField, minuteField, id) {
    const group = el(doc, 'div', 'field duration-field');
    group.setAttribute('role', 'group');
    const heading = el(doc, 'span', 'field__label', label);
    heading.id = id;
    group.setAttribute('aria-labelledby', id);
    const fields = el(doc, 'span', 'duration-field__parts');
    for (const [field, unit] of [[hourField, 'h'], [minuteField, 'min']]) {
      field.control.classList.add('duration-field__part');
      const suffix = el(doc, 'span', 'duration-field__unit', unit);
      suffix.setAttribute('aria-hidden', 'true');
      fields.append(field.element, suffix);
    }
    // A long error would widen its own part and wrap it, so both error lines go under the whole row.
    group.append(heading, fields, ...[hourField, minuteField].map((field) => field.element.querySelector('.field__error')));
    return group;
  }

  // Period navigation heads Status on recurring tasks: previous, the period title on one line, next, and Today when away.
  const periodNav = el(doc, 'div', 'period-nav');
  periodNav.dataset.part = 'period-nav';
  periodNav.hidden = true;
  const prevPeriod = iconButton('back', STRINGS.prevPeriod);
  prevPeriod.dataset.action = 'prev-period';
  const periodTitle = el(doc, 'h3', 'period-nav__title');
  periodTitle.dataset.part = 'period-title';
  periodTitle.tabIndex = -1;
  const nextPeriod = iconButton('back', STRINGS.nextPeriod);
  nextPeriod.classList.add('period-nav__next');
  nextPeriod.dataset.action = 'next-period';
  const todayPeriod = actionButton('today-period', STRINGS.todayButton);
  todayPeriod.classList.add('period-nav__today');
  todayPeriod.hidden = true;
  periodNav.append(prevPeriod, periodTitle, nextPeriod, todayPeriod);

  // The entries of the shown period, newest first, with Select and Remove, under their own rule.
  const entriesHead = el(doc, 'div', 'entries-head');
  entriesHead.dataset.part = 'entries-head';
  const selectEntries = actionButton('select-entries', STRINGS.select, 'quiet');
  const removeSelected = actionButton('remove-selected', STRINGS.remove, 'danger');
  removeSelected.hidden = true;
  removeSelected.disabled = true;
  const doneSelect = actionButton('done-select', STRINGS.done, 'secondary');
  doneSelect.hidden = true;
  entriesHead.append(el(doc, 'h3', 'editor-panel__section-title', STRINGS.entries), selectEntries, removeSelected, doneSelect);
  const entriesBlock = part('entries-block');
  const entriesList = el(doc, 'ul', 'entries task-editor__entries');
  entriesList.dataset.part = 'entries';
  const entriesEmpty = part('entries-empty', 'p', STRINGS.entriesEmpty);
  entriesEmpty.classList.add('editor-panel__details');
  entriesBlock.append(entriesEmpty, entriesList);

  // Right-aligned Add entry button, opening the shared entry form box in place under Entries (`TSK-24`, `TSK-25`).
  const addEntryBar = el(doc, 'div', 'add-entry');
  addEntryBar.dataset.part = 'add-entry-bar';
  const addEntryButton = el(doc, 'button', 'button button--secondary');
  addEntryButton.type = 'button';
  addEntryButton.dataset.action = 'open-add-entry';
  const addEntryLabel = el(doc, 'span', '', STRINGS.addEntry);
  addEntryButton.append(spriteIcon(doc, 'plus'), addEntryLabel);
  addEntryBar.append(addEntryButton);
  const addEntrySlot = el(doc, 'div', 'status-add-slot');

  const statusSection = section(panels.status, 'status');
  statusSection.append(periodNav, windowLine, uncancelHint, progressBox, statusFields);
  statusFields.append(actions);
  rule(statusSection);
  statusSection.append(entriesHead, entriesBlock, addEntryBar, addEntrySlot);

  // What the last fill showed, so a click acts on the state the user saw.
  let shownOccurrence = null;
  let shownIsCurrent = true;
  let closedSeries = false;
  let liveEntries = [];
  let addEntryController = null;
  let editEntryController = null;
  let pendingEditFocusId = null;
  const pendingRemovals = new Map();
  let posting = Promise.resolve();

  /**
   * Run a store operation in order, after those of earlier clicks; a failure shows a toast.
   * @param {() => Promise<unknown>} operation the operation
   * @returns {Promise<void>} resolves once settled
   */
  function run(operation) {
    posting = posting.then(operation).catch(fail);
    return posting;
  }

  /**
   * Post events in order, after those of earlier clicks; a failed event stops the rest.
   * @param {string[]} types the event types
   */
  function post(types) {
    flushRemovals();
    run(async () => {
      for (const type of types) {
        await store.postEvent(taskId, type);
      }
    });
  }

  checkOff.addEventListener('click', () => run(() => store.logEntry(taskId, { checked: true })));
  logOne.addEventListener('click', () => run(() => store.logEntry(taskId, { checked: true })));
  markNotDone.addEventListener('click', () => {
    if (!task || !shownOccurrence) {
      return;
    }
    const checked = liveEntries.filter((entry) => entry.checked);
    const embedded = checked.length
      ? checked
      : (shownOccurrence.entries ?? []).filter((entry) => typeof entry === 'object' && entry?.checked);
    const restore = embedded.length ? embedded.map(entryInputOf) : [{ checked: true }];
    const description = task.description;
    run(async () => {
      if (embedded.length) {
        for (const entry of embedded) {
          await store.undoLog(taskId, entry.id);
        }
      }
      else {
        await store.postEvent(taskId, 'uncomplete');
      }
      toaster.show(STRINGS.markedNotDone(description), {
        undo: true,
        onAction: () => run(async () => {
          for (const input of restore) {
            await store.logEntry(taskId, input);
          }
        }),
      });
    });
  });
  markStarted.addEventListener('click', () => post([shownOccurrence?.status === 'ready' ? 'start' : 'unstart']));
  reopen.addEventListener('click', () => post(['reopen']));
  function commitRemoval(id) {
    const removal = pendingRemovals.get(id);
    if (!removal || removal.committing) {
      return;
    }
    removal.committing = true;
    run(async () => {
      try {
        await store.undoLog(taskId, id);
        if (destroyed) {
          pendingRemovals.delete(id);
          if (pendingRemovals.size === 0) {
            pendingProgress?.clear(taskId);
          }
        }
      }
      catch (error) {
        pendingRemovals.delete(id);
        if (!destroyed) {
          fillStatus();
        }
        else if (pendingRemovals.size === 0) {
          pendingProgress?.clear(taskId);
        }
        throw error;
      }
    });
  }
  const flushRemovals = () => {
    for (const id of pendingRemovals.keys()) {
      commitRemoval(id);
    }
  };
  doc.defaultView?.addEventListener('pagehide', flushRemovals);
  /** Merge remote and local events by identifier, tracking which ones exist locally. */
  function setEvents(local, remote) {
    localEventIds = new Set(local.map((event) => event.id));
    const combined = [...(remote ?? []), ...local];
    userEvents = combined.filter((event) => USER_EVENT_TYPES.includes(event.type));
    occurrenceEvents = [...new Map(combined.map((event) => [event.id, event])).values()];
    loggedEvents = [...new Map(combined.filter((event) => event.type === 'log' || event.type === 'undo-log').map((event) => [event.id, event])).values()];
    for (const event of loggedEvents) {
      if (event.type === 'undo-log') {
        pendingRemovals.delete(event['target-event-id']);
      }
    }
  }

  /** Known occurrences sorted oldest to newest; local copies beat remote, and current beats earlier snapshots. */
  function knownOccurrences(shownTask) {
    const byNumber = new Map([...(remoteOccurrences ?? []), ...localOccurrences, shownTask['current-occurrence']].map((item) => [item.occurrence, item]));
    return [...byNumber.values()].sort((a, b) => a.occurrence - b.occurrence);
  }

  /** Load past occurrences and events lazily on first backward navigation. */
  async function loadPastData() {
    const connected = Boolean(api) && session?.state?.() === 'connected';
    if (connected && !remoteLoaded) {
      const [occ, ev, localEv] = await Promise.all([readServerOccurrences(api, taskId), readServerEvents(api, taskId), store.eventsOfTask ? store.eventsOfTask(taskId) : []]);
      if (destroyed) {
        return;
      }
      remoteLoaded = true;
      remoteOccurrences = occ ?? remoteOccurrences;
      remoteEvents = ev ?? remoteEvents;
      localEventsLoaded = true;
      setEvents(localEv, remoteEvents);
    }
    else if (!connected && !localEventsLoaded) {
      const localEv = store.eventsOfTask ? await store.eventsOfTask(taskId) : [];
      if (destroyed) {
        return;
      }
      localEventsLoaded = true;
      setEvents(localEv, null);
    }
  }

  /** Step backward or forward by one occurrence, keeping keyboard focus in the nav row. */
  async function movePeriod(delta) {
    if (!task) {
      return;
    }
    const trigger = delta < 0 ? prevPeriod : nextPeriod;
    const hadFocus = doc.activeElement === trigger;
    pendingEditFocusId = null;
    closeAddEntry(false);
    closeEditEntry(false);
    selecting = false;
    selectedIds.clear();
    if (delta < 0) {
      await loadPastData();
      if (destroyed || !task) {
        return;
      }
    }
    const shownTask = displayTask(task, now());
    const current = shownTask['current-occurrence'];
    const list = knownOccurrences(shownTask);
    const index = list.findIndex((item) => item.occurrence === (viewedOccurrence ?? current.occurrence));
    const target = index >= 0 ? list[index + delta] : null;
    if (target) {
      viewedOccurrence = target.occurrence === current.occurrence ? null : target.occurrence;
    }
    fillStatus();
    if (hadFocus && trigger.disabled) {
      const fallback = delta < 0 ? nextPeriod : prevPeriod;
      (!fallback.disabled ? fallback : statusLine).focus();
    }
  }

  /** Switch to Status at an occurrence's period from History, focusing the period title (`TSK-17`, `TSK-25`). */
  async function openPeriod(occurrence, historyEvents = []) {
    if (!task) {
      return;
    }
    pendingEditFocusId = null;
    closeAddEntry(false);
    closeEditEntry(false);
    selecting = false;
    selectedIds.clear();
    if (occurrence.occurrence !== task['current-occurrence'].occurrence) {
      await loadPastData();
      if (destroyed || !task) {
        return;
      }
    }
    const shownTask = displayTask(task, now());
    const current = shownTask['current-occurrence'];
    if (occurrence.occurrence !== current.occurrence
      && !localOccurrences.some((item) => item.occurrence === occurrence.occurrence)
      && !(remoteOccurrences ?? []).some((item) => item.occurrence === occurrence.occurrence)) {
      remoteOccurrences = [...(remoteOccurrences ?? []), occurrence];
    }
    if (historyEvents.length) {
      const existing = new Set((remoteEvents ?? []).map((event) => event.id));
      const extra = historyEvents.filter((event) => !existing.has(event.id) && !localEventIds.has(event.id));
      if (extra.length) {
        remoteEvents = [...(remoteEvents ?? []), ...extra];
        const localEv = occurrenceEvents.filter((event) => localEventIds.has(event.id));
        setEvents(localEv, remoteEvents);
      }
    }
    viewedOccurrence = occurrence.occurrence === current.occurrence ? null : occurrence.occurrence;
    showTab('status');
    fillStatus();
    (!periodNav.hidden ? periodTitle : statusLine).focus();
  }

  /**
   * Switch to Status at the period with a number, as the `period` query of the route names it.
   * @param {number} number the occurrence number
   */
  async function openPeriodNumber(number) {
    if (!task || destroyed) {
      return;
    }
    await loadPastData();
    if (destroyed || !task) {
      return;
    }
    const occurrence = knownOccurrences(displayTask(task, now())).find((item) => item.occurrence === number);
    if (occurrence) {
      await openPeriod(occurrence);
      // A panel that is still hidden cannot take focus, so the reveal focuses the period again.
      periodTarget = !periodNav.hidden ? periodTitle : statusLine;
    }
  }

  prevPeriod.addEventListener('click', () => movePeriod(-1));
  nextPeriod.addEventListener('click', () => movePeriod(1));
  todayPeriod.addEventListener('click', () => {
    if (!task) {
      return;
    }
    const hadFocus = doc.activeElement === todayPeriod;
    pendingEditFocusId = null;
    closeAddEntry(false);
    closeEditEntry(false);
    selecting = false;
    selectedIds.clear();
    viewedOccurrence = null;
    fillStatus();
    if (hadFocus) {
      (!prevPeriod.disabled ? prevPeriod : statusLine).focus();
    }
  });

  /** Hide one or more entries, refold progress and verdict immediately, and offer one Undo toast. */
  function removeEntries(entries) {
    if (!entries.length || !shownOccurrence) {
      return;
    }
    pendingEditFocusId = null;
    const p = progressOf(shownOccurrence, task['lifecycle-rules']);
    for (const entry of entries) {
      pendingRemovals.set(entry.id, { entry, committing: false });
    }
    selecting = false;
    selectedIds.clear();
    fillStatus();
    const message = entries.length === 1 ? `Removed ${entryWords(entries[0], p, locale)}.` : STRINGS.removedCount(entries.length);
    toaster.show(message, {
      undo: true,
      onAction: () => {
        for (const entry of entries) {
          if (!pendingRemovals.get(entry.id)?.committing) {
            pendingRemovals.delete(entry.id);
          }
        }
        if (!destroyed) {
          fillStatus();
        }
      },
      onDismiss: (reason) => {
        if (reason !== 'action') {
          for (const entry of entries) {
            commitRemoval(entry.id);
          }
        }
      },
    });
  }

  entriesList.addEventListener('click', (event) => {
    const editBtn = event.target.closest?.('button[data-action="edit-entry"]');
    if (editBtn && !editBtn.disabled) {
      const entry = liveEntries.find((item) => item.id === editBtn.closest('li')?.dataset.entry);
      if (entry) {
        openEditEntry(entry);
      }
      return;
    }
    const button = event.target.closest?.('button[data-action="remove-entry"]');
    const entry = button && liveEntries.find((item) => item.id === button.closest('li').dataset.entry);
    if (entry && !button.disabled) {
      removeEntries([entry]);
    }
  });
  entriesList.addEventListener('change', (event) => {
    const id = event.target?.matches?.('.entry__pick') ? event.target.closest('li')?.dataset.entry : null;
    if (id) {
      selectedIds[event.target.checked ? 'add' : 'delete'](id);
      updateSelectBar();
    }
  });
  selectEntries.addEventListener('click', () => {
    if (!readOnly && liveEntries.length) {
      pendingEditFocusId = null;
      closeAddEntry(false);
      closeEditEntry(false);
      selecting = true;
      selectedIds.clear();
      showEntries(progressOf(shownOccurrence, task['lifecycle-rules']));
      updateSelectBar();
      (entriesList.querySelector('.entry__pick') ?? doneSelect).focus();
    }
  });
  doneSelect.addEventListener('click', () => {
    selecting = false;
    selectedIds.clear();
    showEntries(progressOf(shownOccurrence, task['lifecycle-rules']));
    updateSelectBar();
    (!selectEntries.hidden ? selectEntries : statusLine).focus();
  });
  addEntryButton.addEventListener('click', () => openAddEntry());
  removeSelected.addEventListener('click', () => {
    const picked = liveEntries.filter((entry) => selectedIds.has(entry.id));
    if (picked.length) {
      removeEntries(picked);
      (!selectEntries.hidden ? selectEntries : statusLine).focus();
    }
  });

  /**
   * Name the error of every native number constraint with the editor's own message.
   * @param {string} message the message
   * @returns {Object<string, string>} the messages by validity key
   */
  const numberMessages = (message) => ({ rangeOverflow: message, rangeUnderflow: message, stepMismatch: message, badInput: message });

  /**
   * Keep the rule fields whose value differs from the stored rules.
   * @param {object} rules the stored lifecycle rules
   * @param {object} next the rule fields of a draft
   * @returns {object} the changed fields only
   */
  const changedRules = (rules, next) => Object.fromEntries(Object.entries(next).filter(([name, value]) => (rules[name] ?? null) !== value));

  /**
   * Make a group of coupled fields commit with Save and Cancel (Rule 2). Its controls hold a draft until Save or Enter
   * stores it in one rule edit; Cancel or Escape restores every field. Cancel and Save show while it holds a change.
   * @param {object} options the group
   * @param {string} options.name the group name, which names the button row `{{name}}-actions`
   * @param {HTMLElement[]} options.controls the controls whose values form the draft
   * @param {HTMLElement} options.first the control that gets the focus once the buttons hide
   * @param {() => object|null} options.read checks the draft: its rule changes, or null once it showed the errors
   * @param {() => void} options.restore shows the stored values again, without errors
   * @param {(error: Error) => {setError: Function}} options.fieldOf the field that shows a validation failure of the store
   * @param {() => void} [options.show] shows the parts the draft needs, after any change of it
   * @returns {{element: HTMLElement, busy: () => boolean, dirty: () => boolean, update: () => void}} the group
   */
  function draftGroup({ name, controls, first, read, restore, fieldOf, show = () => {} }) {
    const element = part(`${name}-actions`);
    element.classList.add('task-editor__actions');
    element.hidden = true;
    const cancel = el(doc, 'button', 'button button--secondary', STRINGS.cancel);
    const save = el(doc, 'button', 'button', STRINGS.save);
    for (const [button, action] of [[cancel, 'cancel'], [save, 'save']]) {
      button.type = 'button';
      button.dataset.action = `${action}-${name}`;
    }
    element.append(cancel, save);
    let saving = false;
    const visibleControl = (control) => !control.closest('[data-part][hidden], .task-editor__recurrence[hidden]');
    const dirty = () => Boolean(task) && !readOnly && !saving && controls.some((control) => visibleControl(control) && shown.has(control) && control.value !== shown.get(control));
    const update = () => {
      element.hidden = !dirty();
    };
    // A button that hides, or a part that a restored mode hides, passes the focus to the first control.
    const refocus = (fromButton = false) => {
      const focused = doc.activeElement;
      if (fromButton || !focused || focused === doc.body || element.contains(focused) || focused.closest('[hidden]')) {
        first.focus();
      }
    };
    const undo = (fromButton = false) => {
      restore();
      show();
      update();
      refocus(fromButton);
    };
    async function commit(fromButton = false) {
      if (!dirty()) {
        return;
      }
      const changes = read();
      if (!changes) {
        return;
      }
      // The store saves the draft as the shown value, so a fill keeps it meanwhile; a refused one comes back as a draft.
      const before = controls.map((control) => shown.get(control));
      for (const control of controls) {
        shown.set(control, control.value);
      }
      saving = true;
      update();
      refocus(fromButton);
      if (Object.keys(changes).length === 0) {
        saving = false;
        show();
        return;
      }
      try {
        await store.updateRules(taskId, changes);
        saving = false;
        refresh();
      }
      catch (error) {
        saving = false;
        controls.forEach((control, index) => shown.set(control, before[index]));
        update();
        if (error?.name === 'ValidationError') {
          fieldOf(error).setError(error.message);
        }
        else {
          fail(error);
        }
      }
    }
    cancel.addEventListener('click', () => undo(true));
    save.addEventListener('click', () => commit(true));
    for (const control of [...controls, cancel, save]) {
      control.addEventListener('keydown', (event) => {
        if (event.key === 'Escape' && dirty()) {
          // The panel skips a handled Escape, so only the draft goes.
          event.preventDefault();
          undo();
        }
        else if (event.key === 'Enter' && controls.includes(control) && !event.isComposing) {
          event.preventDefault();
          commit();
        }
      });
    }
    for (const type of ['input', 'change']) {
      for (const control of controls) {
        control.addEventListener(type, update);
      }
    }
    return { element, busy: () => saving || dirty(), dirty, update };
  }

  // Goal: a drop-down of Check, At least, and At most, then measure, target, and unit for the last two.
  const goalMode = createEditorField(doc, { label: STRINGS.goal, name: 'goal-mode', tag: 'select', choices: [['check', STRINGS.check], ['at-least', STRINGS.atLeast], ['at-most', STRINGS.atMost]].map(([value, label]) => ({ value, label })) });
  goalMode.element.querySelector('.field__label').classList.add('editor-panel__section-title');
  goalSection.querySelector('h3').remove();
  const measure = createEditorField(doc, {
    label: STRINGS.measure, name: 'goal-measure', tag: 'select', choices: STRINGS.measures.map(([value, label]) => ({ value, label })),
  });
  const target = createEditorField(doc, { label: STRINGS.target, name: 'goal-target', type: 'text', messages: numberMessages(STRINGS.targetWhole) });
  target.control.inputMode = 'decimal';
  target.control.autocomplete = 'off';
  const hours = createEditorField(doc, { label: STRINGS.hours, name: 'goal-hours', type: 'number', hideLabel: true, messages: numberMessages(STRINGS.targetTime) });
  const minutes = createEditorField(doc, { label: STRINGS.minutes, name: 'goal-minutes', type: 'number', hideLabel: true, messages: numberMessages(STRINGS.targetTime) });
  for (const field of [hours, minutes]) {
    Object.assign(field.control, { min: '0', step: '1' });
    field.control.inputMode = 'numeric';
  }
  const unit = createEditorField(doc, { label: STRINGS.unit, name: 'goal-unit', hint: STRINGS.unitHint });
  unit.control.autocomplete = 'off';
  const measurePart = part('measure');
  measurePart.append(measure.element);
  const targetPart = part('target');
  targetPart.append(target.element);
  const timePart = part('goal-time');
  timePart.append(durationGroup(STRINGS.target, hours, minutes, `goal-duration-${n}`));
  const unitPart = part('unit');
  unitPart.append(unit.element);
  const goalLine = part('goal-line', 'p');
  goalLine.classList.add('editor-panel__details');
  const goalError = part('goal-error', 'p');
  goalError.classList.add('field__error');
  goalError.setAttribute('role', 'status');

  /**
   * Tell whether the task has a window end, which an At most goal needs: a due time or a recurrence.
   * @param {object} rules the lifecycle rules
   * @returns {boolean} true with a due time or a recurrence
   */
  const hasWindowEnd = (rules) => Boolean(rules['due-time']) || isRecurring(rules);

  /**
   * Read the goal mode the rules show: At most, a plain check goal as Check unless At least was picked, or At least.
   * @param {object} rules the lifecycle rules
   * @returns {'check'|'at-least'|'at-most'} the mode
   */
  function modeOf(rules) {
    const plain = rules['goal-direction'] !== 'at-most' && rules['goal-measure'] === 'checks' && rules['goal-target'] === 1;
    pickedAtLeast &&= plain;
    return rules['goal-direction'] === 'at-most' ? 'at-most' : plain && !pickedAtLeast ? 'check' : 'at-least';
  }

  /** Show the goal parts the drafted mode and measure need, and what the stored goal succeeds at. */
  function showGoal() {
    const rules = task['lifecycle-rules'];
    const detailed = goalMode.control.value !== 'check';
    const kind = measure.control.value;
    measurePart.hidden = !detailed;
    targetPart.hidden = !detailed || kind === 'time';
    timePart.hidden = !detailed || kind !== 'time';
    unitPart.hidden = !detailed || !['amount', 'reading'].includes(kind);
    const stored = rules['goal-measure'] ?? 'checks';
    const amount = rules['goal-target'];
    const unitName = rules['goal-unit']?.trim() ?? '';
    const words = stored === 'checks' ? STRINGS.checkWord(amount) : stored === 'time' ? durationWords(amount)
      : `${amount.toLocaleString(locale, { maximumFractionDigits: 3 })}${unitName ? ` ${unitName}` : ''}`;
    goalLine.textContent = STRINGS.succeeds(STRINGS.subject(isRecurring(rules) ? rules['recurrence-unit'] : ''), words, rules['goal-direction'] === 'at-most');
  }

  /**
   * Put the stored goal into its controls.
   * @param {object} rules the lifecycle rules
   */
  function fillGoal(rules) {
    const amount = rules['goal-target'];
    put(goalMode.control, modeOf(rules));
    put(measure.control, rules['goal-measure'] ?? 'checks');
    put(target.control, String(amount));
    put(hours.control, String(Math.floor(amount / 3600)));
    put(minutes.control, String(Math.floor((amount % 3600) / 60)));
    put(unit.control, rules['goal-unit']?.trim() ?? '');
  }

  /**
   * Check a typed target of checks, an amount, or a reading.
   * @param {string} kind the measure
   * @returns {{value: number, error: string|null}} the target, and the error of anything but a number the measure holds
   */
  function targetOf(kind) {
    const text = target.control.value.trim();
    const decimal = kind === 'amount' || kind === 'reading';
    const value = (decimal ? /^\d+(\.\d{1,3})?$/ : /^\d+$/).test(text) ? Number(text) : NaN;
    return { value, error: targetFits(kind, value) ? null : decimal ? STRINGS.targetDecimal : STRINGS.targetWhole };
  }

  /**
   * Check a typed time target, as seconds. Without hours, 60 or more minutes move into hours; a blank hours field and
   * the 0 the editor fills in both count as without. A fraction, 60 minutes beside hours, or under 1 minute is an error.
   * @returns {{value: number, error: string|null}} the seconds, and the error shown on Minutes
   */
  function timeOf() {
    const [hoursText, minutesText] = [hours.control.value.trim() || '0', minutes.control.value.trim() || '0'];
    const [h, m] = [hoursText, minutesText].map((text) => (/^\d+$/.test(text) ? Number(text) : NaN));
    const carried = h === 0 && carryMinutes(minutesText);
    if (carried) {
      hours.control.value = carried.hours;
      minutes.control.value = carried.minutes;
    }
    const value = h * 3600 + m * 60;
    const error = (h === 0 || m <= 59) && targetFits('time', value) ? null : STRINGS.targetTime;
    minutes.setError(error);
    hours.setError(null);
    return { value, error };
  }

  /**
   * Check the goal draft; a field error or an At most without a window end stops it.
   * @returns {object|null} the changed rule fields, or null
   */
  function readGoal() {
    const rules = task['lifecycle-rules'];
    const mode = goalMode.control.value;
    goalError.textContent = '';
    if (mode === 'at-most' && !hasWindowEnd(rules)) {
      goalError.textContent = STRINGS.atMostNeedsWindow;
      return null;
    }
    if (mode === 'check') {
      pickedAtLeast = false;
      return changedRules(rules, CHECK_GOAL);
    }
    const kind = measure.control.value;
    const { value, error } = kind === 'time' ? timeOf() : targetOf(kind);
    if (kind !== 'time') {
      target.setError(error);
    }
    const unitName = unit.control.value.trim();
    const withUnit = ['amount', 'reading'].includes(kind);
    const unitError = withUnit && unitName.length > 20 ? STRINGS.unitTooLong : null;
    unit.setError(unitError);
    if (error || unitError) {
      return null;
    }
    // At least with a plain check goal saves nothing, but keeps showing At least.
    pickedAtLeast = mode === 'at-least';
    return changedRules(rules, { 'goal-direction': mode, 'goal-measure': kind, 'goal-target': value, ...(withUnit ? { 'goal-unit': unitName || null } : {}) });
  }

  const goalGroup = draftGroup({
    name: 'goal',
    controls: [goalMode.control, measure.control, target.control, hours.control, minutes.control, unit.control],
    first: goalMode.control,
    read: readGoal,
    restore() {
      goalError.textContent = '';
      for (const field of [measure, target, hours, minutes, unit]) {
        field.setError(null);
      }
      fillGoal(task['lifecycle-rules']);
    },
    fieldOf: (error) => ({ 'goal-measure': measure, 'goal-unit': unit })[error.field] ?? (measure.control.value === 'time' ? minutes : target),
    show: showGoal,
  });
  goalSection.append(goalMode.element, measurePart, targetPart, timePart, unitPart, goalLine, goalError, goalGroup.element);

  goalMode.control.addEventListener('change', () => {
    goalError.textContent = '';
    showGoal();
    goalGroup.update();
  });
  // A target that the new measure cannot hold goes back to 1.
  measure.control.addEventListener('change', () => {
    if (measure.control.value !== 'time' && targetOf(measure.control.value).error) {
      target.control.value = '1';
      target.setError(null);
    }
    showGoal();
    goalGroup.update();
  });
  target.control.addEventListener('change', () => target.setError(targetOf(measure.control.value).error));
  hours.control.addEventListener('change', timeOf);
  minutes.control.addEventListener('change', timeOf);
  unit.control.addEventListener('change', () => unit.setError(unit.control.value.trim().length > 20 ? STRINGS.unitTooLong : null));

  // Recurrence: Never, Day, Week, Month, or Year; a recurring task then shows its interval, end, and timezone.
  const recurrenceUnit = createEditorField(doc, { label: STRINGS.recurrence, name: 'recurrence-unit', tag: 'select', choices:
    [['', STRINGS.never], ['day', STRINGS.day], ['week', STRINGS.week], ['month', STRINGS.month], ['year', STRINGS.year]].map(([value, label]) => ({ value, label })) });
  recurrenceUnit.element.querySelector('.field__label').classList.add('editor-panel__section-title');
  recurrenceSection.querySelector('h3').remove();
  const interval = createEditorField(doc, {
    label: STRINGS.interval, name: 'recurrence-interval', type: 'number', hint: STRINGS.intervalHint, messages: numberMessages(STRINGS.intervalRange),
  });
  Object.assign(interval.control, { min: '1', max: '99', step: '1' });
  interval.control.inputMode = 'numeric';
  const endDate = createEditorField(doc, { label: STRINGS.endDate, name: 'recurrence-end-date', type: 'date', hint: STRINGS.endDateHint });
  const endCount = createEditorField(doc, {
    label: STRINGS.endCount, name: 'recurrence-end-count', type: 'number', hint: STRINGS.endCountHint, messages: numberMessages(STRINGS.endCountRange),
  });
  Object.assign(endCount.control, { min: '1', step: '1' });
  endCount.control.inputMode = 'numeric';
  const zone = createEditorField(doc, { label: STRINGS.timezone, name: 'timezone', hint: STRINGS.timezoneHint });
  zone.control.autocomplete = 'off';
  zone.control.spellcheck = false;
  const zones = el(doc, 'datalist', 'task-editor__zones');
  zones.id = `task-editor-${n}-zones`;
  zones.append(...(Intl.supportedValuesOf?.('timeZone') ?? []).map((name) => Object.assign(doc.createElement('option'), { value: name })));
  zone.control.setAttribute('list', zones.id);
  const recurrence = el(doc, 'div', 'task-editor__recurrence');
  recurrence.append(interval.element, endDate.element, endCount.element, zone.element, zones);

  /**
   * Check a typed whole number of the recurrence, null for an empty field.
   * @param {{control: HTMLInputElement}} field the field
   * @param {(value: number|null) => boolean} valid whether a value may be saved
   * @returns {number|null|undefined} the number, or undefined for an invalid one
   */
  function wholeOf(field, valid) {
    const text = field.control.value.trim();
    const value = text === '' ? null : /^\d+$/.test(text) ? Number(text) : NaN;
    return valid(value) ? value : undefined;
  }
  const intervalValid = (value) => Number.isInteger(value) && value >= 1 && value <= 99;
  const endCountValid = (value) => value === null || (Number.isInteger(value) && value >= 1);
  /** The checks of the recurrence details: field, value reader, and error. */
  const recurrenceChecks = [
    [interval, () => wholeOf(interval, intervalValid), STRINGS.intervalRange],
    [endCount, () => wholeOf(endCount, endCountValid), STRINGS.endCountRange],
    // A date field changes on each typed digit, so a short year is an error only on Save.
    [endDate, () => (endDate.control.value && Number(endDate.control.value.split('-')[0]) < 1000 ? undefined : endDate.control.value || null), STRINGS.fullYear],
    [zone, () => (isValidTimezone(zone.control.value.trim()) ? zone.control.value.trim() : undefined), STRINGS.timezoneInvalid],
  ];

  /** Show the recurrence details while the drafted unit repeats. */
  const showRecurrence = () => {
    recurrence.hidden = !recurrenceUnit.control.value;
  };

  /**
   * Put the stored recurrence into its controls.
   * @param {object} rules the lifecycle rules
   */
  function fillRecurrence(rules) {
    put(recurrenceUnit.control, rules['recurrence-unit'] ?? '');
    for (const [field, name] of [[interval, 'recurrence-interval'], [endDate, 'recurrence-end-date'], [endCount, 'recurrence-end-count'], [zone, 'timezone']]) {
      put(field.control, String(rules[name] ?? ''));
    }
  }

  /**
   * Check the recurrence draft. Never stops the recurrence, unless an At most goal needs it; a first unit also sets
   * interval 1 and the browser's timezone, which the unit change fills in.
   * @returns {object|null} the changed rule fields, or null
   */
  function readRecurrence() {
    const rules = task['lifecycle-rules'];
    const value = recurrenceUnit.control.value || null;
    goalError.textContent = '';
    if (!value) {
      if (rules['goal-direction'] === 'at-most' && !rules['due-time']) {
        goalError.textContent = STRINGS.atMostNeedsWindow;
        return null;
      }
      return changedRules(rules, { 'recurrence-unit': null });
    }
    const values = recurrenceChecks.map(([field, read, message]) => {
      const checked = read();
      field.setError(checked === undefined ? message : null);
      return checked;
    });
    if (values.includes(undefined)) {
      return null;
    }
    const [every, count, end, timezone] = values;
    return changedRules(rules, {
      'recurrence-unit': value, 'recurrence-interval': every, 'recurrence-end-date': end, 'recurrence-end-count': count, timezone,
    });
  }

  const recurrenceGroup = draftGroup({
    name: 'recurrence',
    controls: [recurrenceUnit.control, interval.control, endDate.control, endCount.control, zone.control],
    first: recurrenceUnit.control,
    read: readRecurrence,
    restore() {
      goalError.textContent = '';
      for (const field of [recurrenceUnit, interval, endDate, endCount, zone]) {
        field.setError(null);
      }
      fillRecurrence(task['lifecycle-rules']);
    },
    fieldOf: (error) => ({ 'recurrence-interval': interval, 'recurrence-end-date': endDate, 'recurrence-end-count': endCount, timezone: zone })[error.field]
      ?? recurrenceUnit,
    show: showRecurrence,
  });
  recurrenceSection.append(recurrenceUnit.element, recurrence, recurrenceGroup.element);

  // A first unit of a one-off task starts every 1, in the browser's timezone, unless the draft already set them.
  recurrenceUnit.control.addEventListener('change', () => {
    if (recurrenceUnit.control.value && !isRecurring(task['lifecycle-rules'])) {
      for (const [control, value] of [[interval.control, '1'], [zone.control, browserTimezone()]]) {
        if (control.value === shown.get(control)) {
          control.value = value;
        }
      }
    }
    goalError.textContent = '';
    showRecurrence();
    recurrenceGroup.update();
  });
  interval.control.addEventListener('change', () => interval.setError(wholeOf(interval, intervalValid) === undefined ? STRINGS.intervalRange : null));
  endCount.control.addEventListener('change', () => endCount.setError(wholeOf(endCount, endCountValid) === undefined ? STRINGS.endCountRange : null));
  zone.control.addEventListener('change', () => zone.setError(isValidTimezone(zone.control.value.trim()) ? null : STRINGS.timezoneInvalid));

  // Time window: Starts, Due, and When overdue.
  const start = createEditorField(doc, { label: STRINGS.starts, name: 'start-time', type: 'datetime-local' });
  const startPart = part('start');
  startPart.append(start.element);
  const startText = part('start-text', 'p');
  startText.hidden = true;
  const date = createEditorField(doc, { label: STRINGS.dueDate, name: 'due-date', type: 'date' });
  const time = createEditorField(doc, { label: STRINGS.dueTime, name: 'due-clock', type: 'time' });
  const clear = el(doc, 'button', 'button button--quiet', STRINGS.clear);
  clear.type = 'button';
  clear.setAttribute('aria-label', STRINGS.clearLabel);
  const dueRow = el(doc, 'div', 'editor-panel__row');
  dueRow.append(date.element, time.element, clear);
  const duePart = part('due');
  duePart.append(dueRow);
  const overdue = segmented(doc, STRINGS.overdue, `overdue-${n}`, [['keep', STRINGS.keep], ['fail', STRINGS.fail]]);
  const overduePart = part('overdue');
  overduePart.append(overdue);
  const windowNote = part('window-note', 'p');
  windowNote.classList.add('editor-panel__details');
  windowNote.hidden = true;
  windowSection.append(startPart, startText, duePart, overduePart, windowNote);

  /** Save the start time once focus leaves it; a short year, or a start not before the due time or end date, is a field error. */
  function saveStart() {
    const value = start.control.value;
    saved.set(start.control, value);
    const rules = task['lifecycle-rules'];
    const year = Number(value.split('-')[0]);
    const error = value && year < 1000 ? STRINGS.fullYear
      : value && rules['due-time'] && new Date(value).getTime() >= Date.parse(rules['due-time']) ? STRINGS.startsFirst
        : value && rules['recurrence-end-date'] && value.slice(0, 10) > rules['recurrence-end-date'] ? STRINGS.startsEnd : null;
    start.setError(error);
    if (!error) {
      save({ 'start-time': value ? new Date(value).toISOString() : null }, start, 'updateRules');
    }
  }
  start.control.addEventListener('blur', () => {
    if (!task) {
      return;
    }
    if (start.control.value === shown.get(start.control)) {
      put(start.control, startValue(task['lifecycle-rules']['start-time']));
    }
    else if (start.control.value !== saved.get(start.control)) {
      saveStart();
    }
  });

  /** Save the due date and time; a time without a date or a year below 1000 is a field error. */
  function saveDue() {
    const [day, clock] = [date.control.value, time.control.value];
    saved.set(date.control, day);
    saved.set(time.control, clock);
    const rules = task['lifecycle-rules'];
    const error = !day && clock ? STRINGS.dateFirst : day && Number(day.split('-')[0]) < 1000 ? STRINGS.fullYear
      : !day && rules['goal-direction'] === 'at-most' && !isRecurring(rules) ? STRINGS.atMostNeedsWindow : null;
    date.setError(error);
    if (error) {
      return;
    }
    let value = day || null;
    if (day && clock) {
      const [year, month, dayOfMonth] = day.split('-').map(Number);
      const [hoursOfDay, minutesOfDay] = clock.split(':').map(Number);
      value = new Date(year, month - 1, dayOfMonth, hoursOfDay, minutesOfDay).toISOString();
    }
    save({ 'due-time': value }, date, 'updateRules');
  }
  dueRow.addEventListener('focusout', () => setTimeout(() => {
    if (destroyed || dueRow.contains(doc.activeElement) || !task) {
      return;
    }
    if (date.control.value === shown.get(date.control) && time.control.value === shown.get(time.control)) {
      const due = dueParts(task['lifecycle-rules']['due-time']);
      put(date.control, due.date);
      put(time.control, due.time);
      date.setError(null);
    }
    else {
      saveDue();
    }
  }));
  clear.addEventListener('click', () => {
    date.control.value = '';
    time.control.value = '';
    saveDue();
    date.control.focus();
  });

  overdue.addEventListener('change', (event) => save({ 'overdue-handling': event.target.value }, null, 'updateRules'));

  const chips = el(doc, 'ul', 'chip-list');
  const combo = createEditorField(doc, { label: STRINGS.addToList, name: 'add-to-list' });
  const input = combo.control;
  input.placeholder = STRINGS.addToList;
  input.autocomplete = 'off';
  input.setAttribute('role', 'combobox');
  input.setAttribute('aria-autocomplete', 'list');
  input.setAttribute('aria-expanded', 'false');
  const listbox = el(doc, 'ul', 'menu combo-box__list');
  listbox.id = `task-editor-${n}-lists`;
  listbox.setAttribute('role', 'listbox');
  listbox.setAttribute('aria-label', STRINGS.lists);
  listbox.hidden = true;
  input.setAttribute('aria-controls', listbox.id);
  const comboBox = el(doc, 'div', 'combo-box');
  comboBox.append(combo.element, listbox);
  combo.element.append(chips);
  listsSection.append(comboBox);
  let options = [];
  let active = -1;

  /**
   * Show or hide the options that match the typed text: free lists, then Create list for a new name.
   * @param {boolean} show whether the list box opens
   */
  function showOptions(show) {
    const text = input.value.trim();
    const lower = text.toLocaleLowerCase();
    options = lists.filter((list) => !members.includes(list.id) && can(listRole(list), 'add-to-list') && list.name.toLocaleLowerCase().includes(lower))
      .map((list) => ({ list, label: list.name }));
    if (text && !lists.some((list) => list.name.trim().toLocaleLowerCase() === lower)) {
      options.push({ create: text, label: STRINGS.createList(text) });
    }
    active = Math.min(active, options.length - 1);
    listbox.replaceChildren(...options.map((option, index) => {
      const item = el(doc, 'li', 'menu__item', option.label);
      item.id = `${listbox.id}-${index}`;
      item.setAttribute('role', 'option');
      item.setAttribute('aria-selected', String(index === active));
      item.addEventListener('mousedown', (event) => event.preventDefault());
      item.addEventListener('click', () => choose(option));
      return item;
    }));
    listbox.hidden = !show || options.length === 0;
    input.setAttribute('aria-expanded', String(!listbox.hidden));
    if (active >= 0 && !listbox.hidden) {
      input.setAttribute('aria-activedescendant', `${listbox.id}-${active}`);
    }
    else {
      input.removeAttribute('aria-activedescendant');
    }
  }

  /**
   * Add the task to a chosen list, creating the list first for a new name.
   * @param {{list?: object, create?: string}} option the chosen option
   * @returns {Promise<void>}
   */
  async function choose(option) {
    try {
      const listId = option.list?.id ?? (await store.createList({ name: option.create })).id;
      await store.addToList(taskId, listId);
      input.value = '';
      active = -1;
      combo.setError(null);
      showOptions(false);
    }
    catch (error) {
      if (error?.name === 'ValidationError') {
        combo.setError(error.message);
      }
      else {
        fail(error);
      }
    }
  }

  input.addEventListener('input', () => {
    active = -1;
    showOptions(true);
  });
  input.addEventListener('blur', () => showOptions(false));
  input.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      const step = event.key === 'ArrowDown' ? 1 : -1;
      active = listbox.hidden ? (step > 0 ? 0 : options.length - 1) : (active + step + options.length) % options.length;
      showOptions(true);
    }
    else if (event.key === 'Enter') {
      event.preventDefault();
      const option = options[active] ?? options.find((candidate) => candidate.create)
        ?? options.find((candidate) => candidate.label.toLocaleLowerCase() === input.value.trim().toLocaleLowerCase());
      if (option) {
        choose(option);
      }
    }
    else if (event.key === 'Escape' && !listbox.hidden) {
      event.preventDefault();
      showOptions(false);
    }
  });

  // While connected the store holds only the current occurrence, so the note link choice labels the others from the server.
  const loadOccurrences = () => (api && session?.state?.() === 'connected' ? readServerOccurrences(api, taskId) : Promise.resolve(null));
  const thread = createNoteThread({ document: doc, store, taskId, onError: fail, locale, loadOccurrences, dayOptions });
  section(noteFields, 'notes').append(thread.element);
  // A recurring task's History has a Stats button beside Refresh, which opens the task's stats in the Stats view (`STAT-1`).
  // It names this editor as the way back, so closing the stats returns here, on History, with focus on Stats.
  // Viewers and deleted tasks see it too, since stats change nothing.
  const statsButton = el(doc, 'a', 'button button--secondary', STRINGS.stats);
  statsButton.dataset.action = 'stats';
  statsButton.hidden = true;
  const editorHash = formatRoute(route.name ?? 'task', route.params ?? { taskId });
  statsButton.href = `${formatRoute('stats-task', { taskId })}?back=${encodeURIComponent(editorHash)}`;
  // History edits nothing, so it sits outside a fieldset.
  const history = createTaskHistory({ document: doc, store, taskId, api, session, locale, userId: () => userId, dayOptions, task: () => task,
    onEditEntries: openPeriod, readOnly: () => readOnly, actions: [statsButton],
    ownerName: () => {
      const owner = lists.find((list) => list.owner && String(list.owner.id) === String(task?.['owner-id']))?.owner;
      return owner?.name || owner?.email || null;
    } });
  const historySection = el(doc, 'div');
  historySection.dataset.section = 'history';
  historySection.append(history.element);
  panels.history.append(historySection);

  // The Danger zone sits outside the fieldset, last on Configuration; only an owner sees it.
  const dangerRule = rule(panels.configuration);
  const dangerSection = section(panels.configuration, 'danger', STRINGS.danger);
  const danger = el(doc, 'div', 'editor-panel__danger');
  const cancelTask = el(doc, 'button', 'button button--secondary', STRINGS.cancelTask);
  cancelTask.type = 'button';
  cancelTask.dataset.action = 'cancel-task';
  cancelTask.addEventListener('click', () => {
    if (shownOccurrence && !cancelTask.disabled) {
      post([shownOccurrence.status === 'cancelled' ? 'reopen' : 'cancel']);
    }
  });
  const remove = el(doc, 'button', 'button button--danger');
  remove.type = 'button';
  remove.append(spriteIcon(doc, 'bin'), STRINGS.delete);
  remove.addEventListener('click', () => store.deleteTask(taskId).then(() => {
    toaster.show(STRINGS.deleted, { undo: true, onAction: () => store.restoreTask(taskId).catch(fail) });
    panel.close();
  }, fail));
  danger.append(cancelTask, remove);
  dangerSection.append(danger);
  // The description names the panel in its header, in one line over the status words, on every tab (`TSK-23`).
  const heading = el(doc, 'div', 'task-editor__heading');
  heading.dataset.part = 'heading';
  statusLine.classList.add('task-editor__heading-line');
  const headingText = statusLine.appendChild(el(doc, 'span', 'task-editor__heading-text'));
  headingText.id = `task-editor-heading-${taskId}`;
  statusText.className = 'task-editor__heading-status';
  heading.append(statusLine, statusText);
  panel.setHeading(heading, { labelId: headingText.id, headerClass: 'task-editor__header' });
  panel.body.append(banner, lock, tabsRoot);
  const tabControl = attachTabs(tabsRoot);
  let historyShown = false;
  /** Load the history once its tab first shows; Refresh history loads it again. */
  const loadShownHistory = () => {
    if (!historyShown && !panels.history.hidden) {
      historyShown = true;
      history.load();
    }
  };
  // An editor that opens on History, as closing a task's stats does, loads it at once.
  loadShownHistory();
  for (const type of ['click', 'keydown', 'focusin']) {
    tabsRoot.addEventListener(type, loadShownHistory);
  }

  /**
   * Make a field error on a hidden tab select that tab and focus the field, such as a validation failure the store
   * reports after the user moved on to another tab.
   * @param {{element: HTMLElement, control: HTMLElement, setError: Function}} field the field
   */
  function revealErrors(field) {
    const setError = field.setError;
    field.setError = (message) => {
      setError(message);
      const tabPanel = field.element.closest('[role="tabpanel"]');
      if (message && !closing && tabPanel?.hidden) {
        showTab(tabPanel.dataset.tab);
        field.control.focus();
      }
    };
  }
  for (const field of [description, measure, target, hours, minutes, unit, start, date, recurrenceUnit, interval, endDate, endCount, zone, combo]) {
    revealErrors(field);
  }

  /**
   * Name a share of the window in words, such as "half".
   * @param {number} share the share from 0 to 1
   * @returns {string} the words, ready to precede "the week"
   */
  function shareWords(share) {
    const named = [[0.25, 'a quarter of'], [0.5, 'half'], [0.75, 'three quarters of']].find(([value]) => Math.abs(value - share) < 0.05);
    return named ? named[1] : `${Math.round(share * 100)}% of`;
  }

  /**
   * Name the window of an occurrence under the status line: today, its period, or its due day.
   * @param {object} occurrence the shown occurrence
   * @param {object} rules the lifecycle rules
   * @returns {string} the words, empty without a due time
   */
  function windowWords(occurrence, rules) {
    if (!occurrence['due-time']) {
      return '';
    }
    const start = Date.parse(occurrence['start-time']);
    const end = Date.parse(occurrence['due-time']);
    if (!isRecurring(rules)) {
      return STRINGS.dueOn(editorDay(end, { ...dayOptions(), lower: true }).text);
    }
    const day = editorDay(start, dayOptions());
    if (day.text === editorDay(end - 1, dayOptions()).text) {
      return day.text === 'Today' ? STRINGS.today(day.title.split(',')[0]) : day.text;
    }
    return `${day.text} – ${editorDay(end - 1, dayOptions()).text}`;
  }

  /**
   * Tell what comes next for an occurrence, in the line under the meter.
   * @param {object} occurrence the shown occurrence
   * @param {ReturnType<typeof progressOf>} p its progress
   * @param {string} track how it stands against the pace of its window
   * @param {object} rules the lifecycle rules
   * @returns {string} the text
   */
  function nextWords(occurrence, p, track, rules) {
    const words = (value) => formatMeasure(p.measure, value, p.unit, locale);
    const atMost = p.direction === 'at-most';
    const { status } = occurrence;
    if (status === 'cancelled') {
      return STRINGS.cancelled;
    }
    if (status === 'failed') {
      return atMost ? STRINGS.endedAbove : STRINGS.endedBelow;
    }
    if (atMost && track === 'over-limit') {
      return `${STRINGS.overLimit(words(overage(occurrence)))}.\n${STRINGS.overFails}`;
    }
    if (p.value === null) {
      return STRINGS.noReading;
    }
    if (status === 'completed') {
      return atMost ? STRINGS.within : STRINGS.reached;
    }
    if (atMost) {
      return STRINGS.leftBefore(words(Math.max(0, p.target - p.value)));
    }
    if (track === 'behind-pace') {
      const gone = windowShare(occurrence, now());
      const done = p.measure === 'checks' ? STRINGS.count(p.value, p.target) : `${formatMeasure(p.measure, p.value, null, locale)} of ${words(p.target)}`;
      return STRINGS.behindPace(shareWords(gone), isRecurring(rules) ? rules['recurrence-unit'] : 'time', done);
    }
    return STRINGS.toGo(words(Math.max(0, p.target - p.value)));
  }

  /** Tell the verdict of a past recurring occurrence for the progress box (`TSK-25`). */
  function pastVerdict(occurrence, p, entries) {
    const words = (value) => formatMeasure(p.measure, value, p.unit, locale);
    const atMost = p.direction === 'at-most';
    const { status } = occurrence;
    if (status === 'cancelled') {
      return STRINGS.pastCancelled;
    }
    if (status === 'failed') {
      const over = atMost ? overage(occurrence) : 0;
      return atMost ? (over > 0 ? STRINGS.pastOver(words(over)) : p.value === null ? STRINGS.pastNoReading : STRINGS.pastAbove) : STRINGS.pastBelow;
    }
    if (status === 'completed') {
      if (atMost) {
        return STRINGS.pastWithin;
      }
      let sum = 0;
      const hit = [...entries].reverse().find((entry) => {
        sum = p.measure === 'checks' ? sum + (entry.checked ? 1 : 0)
          : p.measure === 'time' ? sum + (typeof entry['time-spent-seconds'] === 'number' ? entry['time-spent-seconds'] : 0)
            : p.measure === 'amount' ? Math.round((sum + (typeof entry.amount === 'number' ? entry.amount : 0)) * 1000) / 1000
              : typeof entry.amount === 'number' ? entry.amount : sum;
        return sum >= p.target;
      });
      return hit ? STRINGS.pastReachedOn(shortDay(hit['creation-time'], dayOptions())) : STRINGS.pastReached;
    }
    return status === 'in-progress' ? STRINGS.pastPartly : STRINGS.pastMissed;
  }

  /**
   * Simulate refolding an occurrence with an entry removed and/or a draft entry added.
   * @param {object} base the occurrence to fold
   * @param {object} rules the lifecycle rules
   * @param {{removeId?: string|null, addEvent?: object|null}} [change] optional edits
   * @returns {object} the folded occurrence
   */
  function refoldWith(base, rules, { removeId = null, addEvent = null } = {}) {
    const undone = new Set(loggedEvents.filter((event) => event.type === 'undo-log').map((event) => event['target-event-id']));
    const carriedReading = loggedEvents.filter((event) => event.occurrence < base.occurrence && event.type === 'log'
      && typeof event.amount === 'number' && !undone.has(event.id) && !pendingRemovals.has(event.id) && event.id !== removeId)
      .sort((a, b) => Date.parse(b['creation-time']) - Date.parse(a['creation-time']) || (a.id < b.id ? 1 : -1))[0]?.amount ?? null;
    const events = occurrenceEvents.filter((event) => event.occurrence === base.occurrence && !pendingRemovals.has(event.id) && event.id !== removeId);
    if (addEvent && addEvent.occurrence === base.occurrence) {
      events.push(addEvent);
    }
    if (base['close-time'] !== null && isRecurring(rules) && base.status !== 'cancelled' && !events.some((event) => isPeriodEnd(event.type))) {
      events.push({ id: '', type: 'roll-over', occurrence: base.occurrence, 'creation-time': base['close-time'] });
    }
    const goal = { direction: base['goal-direction'], measure: base['goal-measure'], target: base['goal-target'] };
    return { ...base, ...foldLog({ goal, recurring: isRecurring(rules), events: logEvents(base, events, rules), carriedReading }) };
  }

  /** Refold an occurrence excluding pending removals, preserving closed recurring verdicts. */
  function refoldDisplay(base, rules) {
    return refoldWith(base, rules);
  }

  /** Name an occurrence status for a verdict-change warning. */
  function verdictLabel(status, pastRecurring) {
    if (pastRecurring) {
      return { completed: 'Completed', failed: 'Failed', cancelled: 'Cancelled', 'in-progress': 'Partly done', ready: 'Missed' }[status]
        ?? STATUS_LABELS[status];
    }
    return STATUS_LABELS[status] ?? status;
  }

  /** Format progress after the colon in a verdict-change warning, such as `1,540 of max 1,600 kcal`. */
  function verdictProgress(occ, rules) {
    const p = progressOf(occ, rules);
    const max = p.direction === 'at-most' ? STRINGS.max : '';
    if (p.measure === 'checks') {
      return `${p.value ?? 0} of ${max}${p.target}`;
    }
    if (p.measure === 'time') {
      return `${formatMeasure('time', p.value ?? 0, null, locale)} of ${max}${formatMeasure('time', p.target, null, locale)}`;
    }
    if (p.measure === 'reading') {
      const bound = `${p.direction === 'at-most' ? 'max ' : 'min '}${formatMeasure('reading', p.target, p.unit, locale)}`;
      return p.value === null ? `no value, ${bound}` : `${formatMeasure('reading', p.value, p.unit, locale)} (${bound})`;
    }
    return `${formatMeasure('amount', p.value ?? 0, null, locale)} of ${max}${formatMeasure('amount', p.target, p.unit, locale)}`;
  }

  /**
   * Compute a live warning when saving an edited entry would change a settled occurrence's verdict (`TSK-26`).
   * @param {object} oldEntry the entry being edited
   * @param {{entry: object, when: string|null}} draft current valid form draft
   * @returns {string} warning sentence, or empty when no verdict changes
   */
  function computeVerdictWarning(oldEntry, draft) {
    if (!task || !shownOccurrence || !draft?.entry) {
      return '';
    }
    const rules = task['lifecycle-rules'];
    const recurring = isRecurring(rules);
    const shownTask = displayTask(task, now());
    const current = shownTask['current-occurrence'];
    const known = knownOccurrences(shownTask);
    let targetOcc = shownOccurrence;
    const draftTime = draft.when ?? now().toISOString();
    if (recurring) {
      if (!draft.when) {
        targetOcc = current;
      }
      else if (draft.when !== oldEntry['creation-time']) {
        const ms = Date.parse(draft.when);
        targetOcc = known.find((occ) => ms >= Date.parse(occ['start-time']) && ms < (occ['due-time'] ? Date.parse(occ['due-time']) : Infinity)) ?? null;
      }
    }
    const draftEvent = targetOcc
      ? { id: 'draft-edit', type: 'log', occurrence: targetOcc.occurrence, 'creation-time': draftTime, ...draft.entry }
      : null;
    const checkOne = (occ, removeId, addEvent) => {
      if (!occ || occ['close-time'] === null || occ.status === 'cancelled') {
        return '';
      }
      const next = refoldWith(occ, rules, { removeId, addEvent });
      if (next.status === occ.status) {
        return '';
      }
      const isCurrentOcc = occ.occurrence === current.occurrence;
      const subject = recurring ? periodHeading(occ, rules, isCurrentOcc, dayOptions()).text : 'this task';
      return STRINGS.verdictChange(
        subject,
        verdictLabel(occ.status, recurring),
        verdictLabel(next.status, recurring),
        verdictProgress(next, rules),
      );
    };
    if (!targetOcc || targetOcc.occurrence === shownOccurrence.occurrence) {
      return checkOne(shownOccurrence, oldEntry.id, draftEvent);
    }
    return [checkOne(shownOccurrence, oldEntry.id, null), checkOne(targetOcc, null, draftEvent)].filter(Boolean).join(' ');
  }

  /** Update Select, Remove N entries, and Done buttons from selection state. */
  function updateSelectBar() {
    const canSelect = !readOnly && liveEntries.length > 0;
    if (!canSelect) {
      selecting = false;
      selectedIds.clear();
    }
    selectEntries.hidden = !canSelect || selecting;
    removeSelected.hidden = !selecting;
    doneSelect.hidden = !selecting;
    addEntryBar.hidden = readOnly || selecting || Boolean(addEntryController);
    const picked = [...selectedIds].filter((id) => liveEntries.some((entry) => entry.id === id)).length;
    removeSelected.textContent = STRINGS.removeSelected(picked);
    removeSelected.disabled = picked === 0;
  }

  /**
   * Return the live entries of an occurrence, newest first: its `log` events that no `undo-log` names.
   * @param {number} number the occurrence number
   * @returns {object[]} the events
   */
  function entriesOf(number) {
    const undone = new Set(loggedEvents.filter((event) => event.type === 'undo-log').map((event) => event['target-event-id']));
    return loggedEvents.filter((event) => event.type === 'log' && event.occurrence === number && !undone.has(event.id) && !pendingRemovals.has(event.id))
      .sort((a, b) => Date.parse(b['creation-time']) - Date.parse(a['creation-time']) || (a.id < b.id ? 1 : -1));
  }

  /**
   * Draw the entries of the shown period, with Edit and Remove (or Select checkboxes) for those who may change the task.
   * @param {ReturnType<typeof progressOf>} p the progress of the shown occurrence
   */
  function showEntries(p) {
    const focusedInside = entriesList.contains(doc.activeElement);
    const focusedEntry = focusedInside
      ? {
        id: doc.activeElement.closest?.('li.entry')?.dataset.entry ?? null,
        action: doc.activeElement.closest?.('[data-action]')?.dataset.action ?? null,
      }
      : null;
    // Shared `.entries` / `.entry` rows matching quick entry (`TSK-24`): time column, value/comment column, and Edit/Remove (or Select checkbox).
    const options = dayOptions();
    const style = shownOccurrence ? periodDays(shownOccurrence, options).style : 'clock';
    const shared = lists.some((list) => members.includes(list.id) && isSharedList(list));
    for (const id of [...selectedIds]) {
      if (!liveEntries.some((entry) => entry.id === id)) {
        selectedIds.delete(id);
      }
    }
    if (editEntryController && (readOnly || selecting || !liveEntries.some((entry) => entry.id === editEntryController.id))) {
      editEntryController.form.destroy();
      editEntryController = null;
    }
    entriesList.replaceChildren(...liveEntries.map((entry) => {
      if (editEntryController?.id === entry.id) {
        return editEntryController.li;
      }
      const words = entryWords(entry, p, locale);
      const actions = [];
      if (!readOnly && !selecting) {
        const edit = iconButton('edit', STRINGS.editEntry(words));
        edit.classList.add('entry__edit');
        edit.dataset.action = 'edit-entry';
        edit.title = STRINGS.edit;
        const remove = iconButton('close', `Remove ${words}`);
        remove.classList.add('entry__remove');
        remove.dataset.action = 'remove-entry';
        remove.title = 'Remove this entry';
        actions.push(edit, remove);
      }
      return entryItem(doc, {
        id: entry.id, time: entry['creation-time'], who: shared ? recordAuthor(entry, userId) : '', text: words, comment: entry.label,
        style, options, select: selecting && !readOnly, checked: selectedIds.has(entry.id), selectLabel: STRINGS.selectEntry(words), actions,
      });
    }));
    entriesEmpty.hidden = liveEntries.length > 0;
    if (pendingEditFocusId && focusEditedEntry(pendingEditFocusId)) {
      return;
    }
    if (focusedInside && !entriesList.contains(doc.activeElement)) {
      const sameBtn = focusedEntry?.id && focusedEntry.action
        ? entriesList.querySelector(`.entry[data-entry="${focusedEntry.id}"] [data-action="${focusedEntry.action}"]`)
        : null;
      (sameBtn ?? entriesList.querySelector('button[data-action="edit-entry"]:not([hidden]), button[data-action="remove-entry"]:not([hidden]), .entry__pick') ?? statusLine).focus();
    }
  }

  /**
   * Focus the Edit button of a rendered entry and clear `pendingEditFocusId`.
   * @param {string|null} id entry identifier
   * @returns {boolean} true when the entry's Edit button was found and focused
   */
  function focusEditedEntry(id) {
    const targetBtn = id ? entriesList.querySelector(`.entry[data-entry="${id}"] .entry__edit`) : null;
    if (targetBtn) {
      pendingEditFocusId = null;
      targetBtn.focus();
      return true;
    }
    return false;
  }

  /**
   * Close an open inline edit row, destroy its form controller, and optionally return focus to its Edit button.
   * @param {boolean} [refocus] whether to move focus back to the entry's Edit button
   */
  function closeEditEntry(refocus = false) {
    if (refocus) {
      pendingEditFocusId = null;
    }
    if (!editEntryController) {
      return;
    }
    const id = editEntryController.id;
    editEntryController.form.destroy();
    editEntryController = null;
    if (task && shownOccurrence) {
      showEntries(progressOf(shownOccurrence, task['lifecycle-rules']));
    }
    if (refocus) {
      (entriesList.querySelector(`.entry[data-entry="${id}"] .entry__edit`) ?? statusLine).focus();
    }
  }

  /**
   * Resolve a chosen `When` timestamp into `store.logEntry` options and optional period switch.
   * @param {string|null} whenIso chosen ISO timestamp or null for Now
   * @param {object|null} [keepEntry] original entry when editing; an unchanged timestamp keeps its occurrence directly
   * @returns {Promise<{opts: object|null, nextViewed: number|null, switchPeriod: boolean}|null>} resolved target or null if destroyed
   */
  async function resolveWhenTarget(whenIso, keepEntry = null) {
    const rules = task['lifecycle-rules'];
    const recurring = isRecurring(rules);
    let opts = null;
    let nextViewed = viewedOccurrence;
    let switchPeriod = false;
    if (keepEntry && whenIso && whenIso === keepEntry['creation-time']) {
      const current = displayTask(task, now())['current-occurrence'];
      opts = recurring && keepEntry.occurrence !== current.occurrence
        ? { occurrence: keepEntry.occurrence, time: whenIso }
        : { time: whenIso };
      return { opts, nextViewed, switchPeriod };
    }
    if (whenIso) {
      const whenMs = Date.parse(whenIso);
      if (whenMs > now().getTime() + 60_000) {
        throw Object.assign(new Error(STRINGS.futureWhen), { name: 'ValidationError' });
      }
      if (recurring) {
        await loadPastData();
        if (destroyed || !task) {
          return null;
        }
        const shownTask = displayTask(task, now());
        const current = shownTask['current-occurrence'];
        const matched = knownOccurrences(shownTask).find((occ) => {
          const startMs = Date.parse(occ['start-time']);
          const dueMs = occ['due-time'] ? Date.parse(occ['due-time']) : Infinity;
          return whenMs >= startMs && whenMs < dueMs;
        });
        if (!matched) {
          throw Object.assign(new Error(STRINGS.outsidePeriods), { name: 'ValidationError' });
        }
        opts = matched.occurrence === current.occurrence ? { time: whenIso } : { occurrence: matched.occurrence, time: whenIso };
        if (matched.occurrence !== shownOccurrence?.occurrence) {
          nextViewed = matched.occurrence === current.occurrence ? null : matched.occurrence;
          switchPeriod = true;
        }
      }
      else {
        const startMs = Date.parse(shownOccurrence?.['start-time'] ?? '');
        if (Number.isFinite(startMs) && whenMs < startMs) {
          throw Object.assign(new Error(STRINGS.beforeStart), { name: 'ValidationError' });
        }
        opts = { time: whenIso };
      }
    }
    else if (recurring && !shownIsCurrent) {
      nextViewed = null;
      switchPeriod = true;
    }
    return { opts, nextViewed, switchPeriod };
  }

  /**
   * Save an inline entry edit in Status: post a new `log` at the original (or chosen) time, then `undo-log` of the old entry,
   * with an Undo toast that restores the original entry and undoes the replacement (`TSK-26`).
   * @param {object} oldEntry the entry being replaced
   * @param {object} nextEntry validated replacement payload
   * @param {{when?: string}} [meta] optional When metadata
   */
  async function submitEditEntry(oldEntry, nextEntry, meta) {
    const resolved = await resolveWhenTarget(meta?.when ?? null, oldEntry);
    if (!resolved || destroyed || !task) {
      return;
    }
    const rules = task['lifecycle-rules'];
    const recurring = isRecurring(rules);
    const current = displayTask(task, now())['current-occurrence'];
    const oldInput = entryInputOf(oldEntry);
    const oldOpts = recurring && oldEntry.occurrence !== current.occurrence
      ? { occurrence: oldEntry.occurrence, time: oldEntry['creation-time'] }
      : oldEntry['creation-time'] ? { time: oldEntry['creation-time'] } : null;

    pendingRemovals.set(oldEntry.id, { entry: oldEntry, committing: true });
    let result;
    try {
      result = resolved.opts
        ? await store.logEntry(taskId, nextEntry, resolved.opts)
        : await store.logEntry(taskId, nextEntry);
      await store.undoLog(taskId, oldEntry.id);
    }
    catch (error) {
      pendingRemovals.delete(oldEntry.id);
      throw error;
    }
    if (destroyed || !task) {
      return;
    }
    const createdEvent = result?.event ?? null;
    const newId = createdEvent?.id ?? null;
    if (resolved.switchPeriod) {
      viewedOccurrence = resolved.nextViewed;
    }
    pendingEditFocusId = newId;
    closeEditEntry(false);
    if (resolved.switchPeriod) {
      fillStatus();
    }
    if (newId) {
      focusEditedEntry(newId);
    }
    else {
      pendingEditFocusId = null;
    }
    const p = progressOf(shownOccurrence, rules);
    const words = entryWords(nextEntry, p, locale) || nextEntry.label || 'entry';
    toaster.show(STRINGS.saved(words), {
      undo: true,
      onAction: () => run(async () => {
        if (newId && createdEvent) {
          pendingRemovals.set(newId, { entry: createdEvent, committing: true });
        }
        try {
          await (oldOpts ? store.logEntry(taskId, oldInput, oldOpts) : store.logEntry(taskId, oldInput));
          if (newId) {
            await store.undoLog(taskId, newId);
          }
        }
        catch (error) {
          if (newId) {
            pendingRemovals.delete(newId);
          }
          throw error;
        }
        if (!destroyed && task && recurring && oldEntry.occurrence !== shownOccurrence?.occurrence) {
          const latestCurrent = displayTask(task, now())['current-occurrence'];
          viewedOccurrence = oldEntry.occurrence === latestCurrent.occurrence ? null : oldEntry.occurrence;
          fillStatus();
        }
      }),
    });
  }

  /**
   * Open the shared entry form in place for an existing entry in Status (`TSK-24`, `TSK-26`).
   * @param {object} entry the live `log` event to edit
   */
  function openEditEntry(entry) {
    if (!task || !shownOccurrence || readOnly || selecting) {
      return;
    }
    pendingEditFocusId = null;
    closeAddEntry(false);
    closeEditEntry(false);
    const rules = task['lifecycle-rules'];
    const p = progressOf(shownOccurrence, rules);
    const catalogueOn = readFoodCatalogue();
    const foods = catalogueOn && p.measure === 'amount' && p.unit?.trim().toLowerCase() === 'kcal'
      ? listFoods().filter((item) => !item.errors && item.food?.units?.length)
      : [];
    const countLabel = p.direction !== 'at-most' && p.target <= 1 ? STRINGS.countsAsDone : STRINGS.countsAsOne;
    const li = el(doc, 'li', 'entry entry--editing');
    li.dataset.entry = entry.id;
    const wrap = el(doc, 'div', 'entry-edit');
    const form = createEntryForm({
      document: doc,
      goal: { measure: p.measure, unit: p.unit, target: p.target, direction: p.direction },
      mode: 'edit',
      entry,
      foods,
      foodCatalogue: catalogueOn,
      labelMax: () => store.labelMax?.() ?? 500,
      showWhen: true,
      defaultWhen: entry['creation-time'],
      now,
      dayOptions,
      showCount: p.measure === 'checks',
      countLabel,
      disableCount: shownOccurrence.status === 'cancelled',
      showExtraTime: p.measure !== 'checks' && p.measure !== 'time',
      verdictWarning: (draft) => computeVerdictWarning(entry, draft),
      submit: (nextEntry, meta) => submitEditEntry(entry, nextEntry, meta),
      onCancel: () => closeEditEntry(true),
      onFailed: fail,
    });
    headEntryEdit(doc, wrap, () => closeEditEntry(true));
    wrap.append(form.element);
    li.append(wrap);
    editEntryController = { id: entry.id, occurrence: shownOccurrence.occurrence, form, li };
    showEntries(p);
    form.focus();
  }

  /**
   * Close an open Add entry box, destroy its popover controller, and optionally return focus to Add entry.
   * @param {boolean} [refocus] whether to move focus back to the Add entry button
   */
  function closeAddEntry(refocus = false) {
    if (!addEntryController) {
      return;
    }
    addEntryController.form.destroy();
    addEntryController = null;
    addEntrySlot.replaceChildren();
    addEntryBar.hidden = readOnly || selecting;
    if (refocus) {
      (!addEntryBar.hidden && !addEntryButton.disabled ? addEntryButton : statusLine).focus();
    }
  }

  /**
   * Compute the default `When` ISO timestamp for a past period: noon on its last day in the task timezone,
   * clamped inside `[start-time, due-time)`. Current periods default to `null` ("Now").
   * @param {object} occurrence the shown occurrence
   * @param {boolean} isCurrent whether it is the current occurrence
   * @returns {string|null} default ISO timestamp or null for Now
   */
  function defaultWhenFor(occurrence, isCurrent) {
    if (isCurrent) {
      return null;
    }
    const opts = dayOptions();
    const zone = isValidTimezone(opts.timeZone ?? '') ? opts.timeZone : undefined;
    const lastDay = periodDays(occurrence, opts).last;
    const noonMs = Date.parse(zonedWallTime(lastDay, 12, 0, zone));
    const startMs = Date.parse(occurrence['start-time']);
    const endMs = occurrence['due-time'] ? Date.parse(occurrence['due-time']) - 1000 : now().getTime();
    return new Date(Math.max(startMs, Math.min(endMs, noonMs))).toISOString();
  }

  /**
   * Post an entry from the Status Add entry box, resolving any chosen When date to its target occurrence.
   * @param {object} entry validated log entry payload
   * @param {{when?: string}} [meta] optional custom When metadata
   */
  async function submitAddEntry(entry, meta) {
    const resolved = await resolveWhenTarget(meta?.when ?? null);
    if (!resolved || destroyed || !task) {
      return;
    }
    const rules = task['lifecycle-rules'];
    const result = resolved.opts ? await store.logEntry(taskId, entry, resolved.opts) : await store.logEntry(taskId, entry);
    if (destroyed || !task) {
      return;
    }
    if (resolved.switchPeriod) {
      viewedOccurrence = resolved.nextViewed;
    }
    closeAddEntry(true);
    if (resolved.switchPeriod) {
      fillStatus();
      (!addEntryBar.hidden && !addEntryButton.disabled ? addEntryButton : statusLine).focus();
    }
    const eventId = result?.event?.id;
    if (eventId) {
      const p = progressOf(shownOccurrence, rules);
      const words = entryWords(entry, p, locale) || entry.label || 'entry';
      toaster.show(`Logged ${words}.`, {
        undo: true,
        onAction: () => run(() => store.undoLog(taskId, eventId)),
      });
    }
  }

  /**
   * Open the Status Add entry box in place under Entries and focus its first key field.
   */
  function openAddEntry() {
    if (!task || !shownOccurrence || readOnly || selecting || addEntryButton.disabled || addEntryController) {
      return;
    }
    pendingEditFocusId = null;
    closeEditEntry(false);
    const rules = task['lifecycle-rules'];
    const p = progressOf(shownOccurrence, rules);
    const title = shownIsCurrent ? STRINGS.addEntry : STRINGS.addEntryOn(periodTitle.textContent);
    const box = el(doc, 'form', 'quick-log status-add');
    box.dataset.part = 'add-entry';
    box.setAttribute('role', 'group');
    box.setAttribute('aria-label', title);
    box.noValidate = true;
    const head = el(doc, 'div', 'quick-log__head');
    const headingNode = el(doc, 'p', 'quick-log__title', title);
    const closeBtn = iconButton('close', STRINGS.closeAddEntry);
    closeBtn.classList.add('quick-log__close');
    closeBtn.dataset.action = 'close-add';
    closeBtn.title = STRINGS.close;
    closeBtn.addEventListener('click', () => closeAddEntry(true));
    head.append(headingNode, closeBtn);

    const foods = readFoodCatalogue() && p.measure === 'amount' && p.unit?.trim().toLowerCase() === 'kcal'
      ? listFoods().filter((item) => !item.errors && item.food?.units?.length)
      : [];
    const countLabel = p.direction !== 'at-most' && p.target <= 1 ? STRINGS.countsAsDone : STRINGS.countsAsOne;
    const form = createEntryForm({
      document: doc,
      goal: { measure: p.measure, unit: p.unit, target: p.target, direction: p.direction },
      mode: 'add',
      foods,
      latestReading: p.measure === 'reading' ? p.value : null,
      labelMax: () => store.labelMax?.() ?? 500,
      showWhen: true,
      defaultWhen: defaultWhenFor(shownOccurrence, shownIsCurrent),
      now,
      dayOptions,
      showCount: p.measure === 'checks',
      countLabel,
      disableCount: shownOccurrence.status === 'cancelled',
      showExtraTime: p.measure !== 'checks' && p.measure !== 'time',
      submit: submitAddEntry,
      onFailed: fail,
    });
    box.append(head, form.element);
    box.addEventListener('submit', (event) => {
      event.preventDefault();
      form.submit();
    });
    box.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && !event.defaultPrevented) {
        event.preventDefault();
        event.stopPropagation();
        closeAddEntry(true);
      }
    });
    addEntryController = { occurrence: shownOccurrence.occurrence, form, box };
    addEntrySlot.replaceChildren(box);
    addEntryBar.hidden = true;
    form.focus();
  }

  /**
   * Show the status, period navigation, progress, verdict, and entries of the viewed occurrence, and gate the actions.
   * A focused control that disables or hides passes the focus to the status line.
   */
  function fillStatus() {
    const shownTask = displayTask(task, now());
    const rules = task['lifecycle-rules'];
    const recurring = isRecurring(rules);
    if (!recurring) {
      viewedOccurrence = null;
    }
    let current = shownTask['current-occurrence'];
    const currentRemoved = [...pendingRemovals.values()].map(({ entry }) => entry).filter((entry) => entry.occurrence === current.occurrence);
    const affectsReading = (occurrence) => occurrence['goal-measure'] === 'reading'
      && [...pendingRemovals.values()].some(({ entry }) => entry.occurrence <= occurrence.occurrence);
    if (currentRemoved.length || affectsReading(current)) {
      current = refoldDisplay(current, rules);
      pendingProgress?.set(taskId, current);
    }
    else {
      pendingProgress?.clear(taskId);
    }

    // The header always shows the task's current status, matching the task row.
    const stale = shownTask !== task;
    const upcoming = isUpcoming(shownTask, now());
    const currentTrack = trackOf(current, now());
    statusLine.dataset.status = upcoming ? 'ready' : current.status;
    statusLine.dataset.track = currentTrack;
    statusIcon.firstElementChild.setAttribute('href', `img/icons.svg#status-${upcoming ? 'upcoming' : current.status}`);
    statusText.textContent = upcoming ? 'Upcoming'
      : `${STATUS_LABELS[current.status]}${current.status === 'in-progress' && currentTrack !== 'on-track' ? STRINGS.notOnTrack : ''}`;

    // Resolve the viewed period (current by default, or a navigated past occurrence).
    const known = knownOccurrences(shownTask);
    let occurrence = viewedOccurrence !== null ? known.find((item) => item.occurrence === viewedOccurrence) ?? null : null;
    if (!occurrence) {
      viewedOccurrence = null;
      occurrence = current;
    }
    const isCurrent = occurrence.occurrence === current.occurrence;
    if (!isCurrent) {
      const removedHere = [...pendingRemovals.values()].some(({ entry }) => entry.occurrence === occurrence.occurrence);
      const remoteOnly = !localOccurrences.some((item) => item.occurrence === occurrence.occurrence);
      const localDelta = remoteOnly && loggedEvents.some((event) => localEventIds.has(event.id)
        && (event.occurrence === occurrence.occurrence || (occurrence['goal-measure'] === 'reading' && event.occurrence <= occurrence.occurrence)));
      if (removedHere || affectsReading(occurrence) || localDelta) {
        occurrence = refoldDisplay(occurrence, rules);
      }
    }

    const { status } = occurrence;
    const p = progressOf(occurrence, rules);
    const track = trackOf(occurrence, now());
    const closed = occurrence['close-time'] !== null;
    const focused = statusSection.contains(doc.activeElement) ? doc.activeElement : null;
    shownOccurrence = occurrence;
    shownIsCurrent = isCurrent;
    closedSeries = recurring && isCurrent && closed;
    liveEntries = isCurrent && stale ? [] : entriesOf(occurrence.occurrence);

    // Period navigation heads Status on recurring tasks; one-off tasks keep windowLine.
    const connected = Boolean(api) && session?.state?.() === 'connected';
    periodNav.hidden = !recurring;
    if (recurring) {
      const info = periodHeading(occurrence, rules, isCurrent, dayOptions());
      periodTitle.textContent = info.text;
      periodTitle.title = info.title;
      periodNav.dataset.current = String(isCurrent);
      todayPeriod.hidden = isCurrent;
      nextPeriod.disabled = isCurrent;
      const hasEarlier = known.some((item) => item.occurrence < occurrence.occurrence) || (connected && !remoteLoaded && occurrence.occurrence > 1);
      prevPeriod.disabled = !hasEarlier;
    }
    windowLine.textContent = upcoming ? STRINGS.startsText(editorDay(current['start-time'], { ...dayOptions(), lower: true }).text)
      : recurring ? '' : windowWords(current, rules);
    windowLine.title = upcoming ? editorDay(current['start-time'], dayOptions()).title : !recurring && current['due-time']
      ? editorDay(current['due-time'], dayOptions()).title : '';
    windowLine.hidden = windowLine.textContent === '';
    uncancelHint.hidden = status !== 'cancelled';

    // The progress box: large text (with Failed/Cancelled suffix on past periods), the meter, and next/verdict line.
    const carried = p.measure === 'reading' && p.value !== null && !liveEntries.some((entry) => typeof entry.amount === 'number');
    const verdictSuffix = !isCurrent && status === 'failed' ? ' · Failed' : !isCurrent && status === 'cancelled' ? ' · Cancelled' : '';
    progressText.textContent = `${formatMeasure(p.measure, p.value, null, locale)}${carried ? STRINGS.carried : ''} / ${p.direction === 'at-most' ? STRINGS.max : ''}${formatMeasure(p.measure, p.target, p.unit, locale)}${verdictSuffix}`;
    progressBox.dataset.state = overage(occurrence) > 0 ? 'over' : 'normal';
    meter.dataset.color = meterColor(occurrence);
    meter.setAttribute('aria-valuemax', String(p.target));
    meter.setAttribute('aria-valuenow', String(p.value ?? 0));
    meter.style.setProperty('--meter-share', `${Math.min(100, p.share * 100)}%`);
    nextLine.textContent = isCurrent ? nextWords(occurrence, p, track, rules) : pastVerdict(occurrence, p, liveEntries);
    const pace = paceNow(occurrence, now());
    const showsPace = isCurrent && p.measure === 'checks' && p.target > 1 && p.direction === 'at-least' && pace !== null && !closed;
    paceMark.hidden = !showsPace;
    if (showsPace) {
      paceMark.textContent = STRINGS.paceNow((Math.round(pace * 10) / 10).toLocaleString(locale));
      paceMark.style.setProperty('--pace-share', `${windowShare(occurrence, now()) * 100}%`);
    }

    // Status actions show only on the current period for editors, and only while preconditions hold (`TSK-4`).
    const cancelled = status === 'cancelled';
    const countable = p.measure === 'checks';
    const checkGoal = countable && p.direction === 'at-least' && p.target <= 1;
    const done = status === 'completed';
    const canLog = !cancelled && status !== 'failed' && !closedSeries && !upcoming;
    statusFields.hidden = !isCurrent || readOnly;
    checkOff.hidden = !checkGoal || done || !canLog;
    markNotDone.hidden = !checkGoal || !done || cancelled || closedSeries || upcoming;
    logOne.hidden = !countable || checkGoal || !canLog || (closed && p.direction === 'at-most');
    const started = status === 'in-progress' && !(p.value !== null && (p.measure === 'reading' || p.value > 0)) && liveEntries.length === 0
      && !(occurrence.entries?.length > 0);
    markStarted.hidden = !(status === 'ready' || started) || closedSeries || stale || upcoming;
    markStarted.textContent = status === 'ready' ? STRINGS.markStarted : STRINGS.unmarkStarted;
    reopen.hidden = !(closedSeries || (status === 'failed' && !recurring && p.direction === 'at-least'));
    actions.hidden = !isCurrent || readOnly || [markStarted, checkOff, markNotDone, logOne, reopen].every((button) => button.hidden);
    const currentCancelled = current.status === 'cancelled';
    cancelTask.textContent = currentCancelled ? STRINGS.uncancelTask : STRINGS.cancelTask;
    // Cancel task needs an open occurrence; a cancelled one offers Uncancel, and a finished one neither.
    const finished = !currentCancelled && current['close-time'] !== null;
    cancelTask.disabled = readOnly || finished;
    cancelTask.title = finished ? STRINGS.cancelFinished : '';
    addEntryLabel.textContent = isCurrent ? STRINGS.addEntry : STRINGS.addEntryOn(periodTitle.textContent);
    const cannotAdd = upcoming || closedSeries || (isCurrent && !recurring && closed && !cancelled);
    addEntryButton.disabled = cannotAdd;
    if (addEntryController && (readOnly || selecting || cannotAdd || addEntryController.occurrence !== occurrence.occurrence)) {
      closeAddEntry(false);
    }
    if (editEntryController && (readOnly || selecting || editEntryController.occurrence !== occurrence.occurrence)) {
      closeEditEntry(false);
    }
    addEntryBar.hidden = readOnly || selecting || Boolean(addEntryController);
    showEntries(p);
    updateSelectBar();
    // Only a part of the controls counts as hidden; the Status tab itself may be hidden while a store change fills it.
    const hiddenAncestor = focused?.closest('[hidden]');
    if (focused?.isConnected && (focused.disabled || (hiddenAncestor && statusSection.contains(hiddenAncestor)))) {
      statusLine.focus();
    }
  }

  /**
   * Tell whether a field keeps its value on a fill: while focused or showing an error.
   * @param {HTMLElement} control the control
   * @returns {boolean} true when the fill skips it
   */
  const busy = (control) => control === doc.activeElement || control.getAttribute('aria-invalid') === 'true';

  /**
   * Tell whether the start time may change: period 1 is the only period, open, and free of user events.
   * @returns {boolean} true while Starts is editable
   */
  function startEditable() {
    const current = task['current-occurrence'];
    return current.occurrence === 1 && current['close-time'] === null && (current.progress ?? 0) === 0 && userEvents.length === 0;
  }

  /**
   * Fill the goal, recurrence, and time window from the rules.
   * @param {object} rules the lifecycle rules
   */
  function fillRules(rules) {
    // A goal or recurrence draft stays over a store change until Save or Cancel ends it.
    if (!goalGroup.busy()) {
      fillGoal(rules);
    }
    showGoal();
    const recurring = isRecurring(rules);
    if (!recurrenceGroup.busy()) {
      fillRecurrence(rules);
    }
    showRecurrence();
    const editable = startEditable();
    startPart.hidden = !editable;
    startText.hidden = editable;
    if (!busy(start.control)) {
      put(start.control, startValue(rules['start-time']));
    }
    startText.replaceChildren('Starts ', editorTime(doc, rules['start-time'] ?? task['current-occurrence']['start-time'], { ...dayOptions(), lower: true }));
    const due = dueParts(rules['due-time']);
    if (!busy(date.control) && !busy(time.control)) {
      put(date.control, due.date);
      put(time.control, due.time);
    }
    duePart.hidden = recurring;
    const handling = overdueHandlingOf(task) ?? 'keep';
    overduePart.hidden = recurring || !rules['due-time'] || rules['goal-direction'] === 'at-most';
    overdue.querySelector(`input[value="${handling === 'cancel' ? 'fail' : handling}"]`).checked = true;
    windowNote.hidden = !recurring;
    windowNote.textContent = recurring ? STRINGS.windowNote(rules['recurrence-unit']) : '';
  }

  /**
   * Fill the fields from the stored task, its lists, and its notes.
   * @param {object[]} notes the notes, newest first
   * @param {object[]} occurrences the stored occurrences of the task
   */
  function fill(notes, occurrences) {
    const deleted = Boolean(task['deletion-time']);
    const wasDeleted = shownDeleted;
    shownDeleted = Boolean(task['deletion-time']);
    const held = lists.filter((list) => members.includes(list.id));
    const role = taskRole(task, held, userId);
    const locked = !can(role, 'update-task');
    const owner = held.find((list) => list.owner)?.owner;
    banner.hidden = !deleted;
    lock.hidden = deleted || !locked;
    lockText.textContent = STRINGS.readOnly(owner?.name || owner?.email || '');
    readOnly = deleted || locked;
    for (const fieldset of fieldsets) {
      fieldset.disabled = readOnly;
    }
    dangerSection.hidden = deleted || !canTrashTask(task, held, userId);
    dangerRule.hidden = dangerSection.hidden;
    if (!busy(description.control)) {
      put(description.control, task.description);
    }
    fillStatus();
    fillRules(task['lifecycle-rules']);
    const joined = lists.filter((list) => members.includes(list.id));
    chips.replaceChildren(...joined.map((list) => {
      const item = doc.createElement('li');
      const chip = el(doc, 'span', 'chip chip--removable', list.name);
      const button = el(doc, 'button', 'chip__remove');
      button.type = 'button';
      button.setAttribute('aria-label', `${STRINGS.removeFrom}${list.name}`);
      button.disabled = !can(listRole(list), 'remove-from-list');
      button.append(spriteIcon(doc, 'close'));
      button.addEventListener('click', () => store.removeFromList(taskId, list.id).then(() => input.focus(), fail));
      chip.append(button);
      item.append(chip);
      return item;
    }));
    showOptions(!listbox.hidden);
    // The task holds the newest copy of its current occurrence; the store may lack the earlier ones while connected.
    const current = task['current-occurrence'];
    const known = [...occurrences.filter((occurrence) => occurrence.occurrence !== current.occurrence), current];
    thread.render(notes, deleted || !can(role, 'add-note'), userId, { occurrences: known, current: current.occurrence });
    headingText.replaceChildren(...renderLinks(task.description, doc));
    heading.title = task.description;
    if (wasDeleted && !deleted) {
      showTab('status');
      tabs.status.focus();
    }
  }

  /**
   * Read the events of the task from the server, waiting at most `SERVER_WAIT`.
   * @returns {Promise<object[]|null>} the events; the last known ones while the server has not answered
   */
  async function readRemoteEvents() {
    if (lateEvents) {
      const events = lateEvents;
      lateEvents = null;
      return events;
    }
    const events = await within(readServerEvents(api, taskId), (reply) => {
      if (reply && !destroyed) {
        lateEvents = reply;
        refresh();
      }
    });
    return events === undefined ? remoteEvents : events;
  }

  /**
   * Read the task and fill the fields, once per burst of store changes.
   * @returns {Promise<boolean|void>} resolves once filled, to `false` for an unknown task
   */
  function refresh() {
    pending ??= Promise.resolve().then(async () => {
      pending = null;
      const next = await store.getTask(taskId);
      if (destroyed) {
        return;
      }
      if (!next) {
        toaster.show(STRINGS.notFound);
        panel.close();
        return false;
      }
      // Only an open period 1, a period with entries, or a navigated past period needs events; moving back loads them lazily.
      const connected = Boolean(api) && session?.state?.() === 'connected';
      const firstOpen = next['current-occurrence'].occurrence === 1 && next['current-occurrence']['close-time'] === null;
      const needsEvents = firstOpen || next['current-occurrence'].entries?.length > 0 || viewedOccurrence !== null;
      const needsRemoteEvents = connected && needsEvents;
      const readEvents = async () => {
        const [remoteEv, localEv] = await Promise.all([
          needsRemoteEvents ? readRemoteEvents() : Promise.resolve(remoteEvents),
          needsEvents && store.eventsOfTask ? store.eventsOfTask(taskId) : Promise.resolve([]),
        ]);
        return { remoteEv, localEv };
      };
      const readRemote = async () => (connected && remoteLoaded ? readServerOccurrences(api, taskId) : null);
      const [all, ids, notes, occurrences, user, eventPair, remote] = await Promise.all([store.listLists(), store.listsOfTask(taskId), store.notesOfTask(taskId),
        store.occurrencesOfTask(taskId), store.queue?.getState?.('user-id'), readEvents(), readRemote()]);
      if (destroyed) {
        return;
      }
      task = next;
      localOccurrences = occurrences;
      if (remote) {
        remoteOccurrences = remote;
      }
      if (eventPair.remoteEv) {
        remoteEvents = eventPair.remoteEv;
      }
      if (needsEvents) {
        localEventsLoaded = true;
      }
      for (const [id, removal] of pendingRemovals) {
        if (removal.committing && removal.entry.occurrence === next['current-occurrence'].occurrence
          && Array.isArray(next['current-occurrence'].entries)
          && !next['current-occurrence'].entries.some((entry) => (typeof entry === 'string' ? entry : entry.id) === id)) {
          pendingRemovals.delete(id);
        }
      }
      userId = user ?? null;
      setEvents(eventPair.localEv, eventPair.remoteEv);
      lists = [...all].sort((a, b) => a.name.localeCompare(b.name, undefined, { sensitivity: 'base' }));
      members = ids;
      fill(notes, occurrences);
      history.showNotes(notes);
      statsButton.hidden = !isRecurring(task['lifecycle-rules']);
    }).catch((error) => console.error('Task editor failed to render:', error));
    return pending;
  }

  const unsubscribe = store.subscribe(() => refresh());
  const filled = refresh();
  // The Stats view opens a period through `#/tasks/{{task-id}}?period={{occurrence}}`.
  const routePeriod = Number(new URLSearchParams(route.query ?? '').get('period'));
  // The wait counts from now, so a server that does not answer holds the panel only once.
  const periodOpened = routePeriod > 0 ? within(filled.then(() => openPeriodNumber(routePeriod))
    .catch((error) => console.error('Opening the period failed:', error))) : null;
  // A task that opens on a period shows once the period shows.
  const ready = filled.then(async (shows) => {
    await periodOpened;
    return shows;
  });

  return {
    ready,
    reveal({ focus }) {
      if (focus && task && !addFieldKeepsFocus(doc)) {
        // Closing a task's stats returns to History with focus on its Stats button, while the task still repeats.
        const statsFocus = startTab === 'history' && routeQuery.get('focus') === 'stats' && !statsButton.hidden;
        (periodTarget ?? (task['deletion-time'] ? restore : statsFocus ? statsButton : tabs[startTab])).focus();
      }
    },
    idle: () => ready,
    hasChanges: () => thread.hasChanges() || goalGroup.dirty() || recurrenceGroup.dirty(),
    returnFocus: () => [...doc.querySelectorAll('.task-row')].find((row) => row.dataset.taskId === taskId)
      ?.querySelector('[data-role="open"]') ?? null,
    destroy() {
      closing = true;
      pendingEditFocusId = null;
      closeAddEntry(false);
      closeEditEntry(false);
      flushRemovals();
      doc.defaultView?.removeEventListener('pagehide', flushRemovals);
      // Closing, such as with Back, fires no change or focusout, so typed values save here, also a fixed invalid one.
      // A goal or recurrence draft is dropped instead: Close and Escape asked first through hasChanges (Rule 2).
      const typed = (control) => task && !readOnly && control.value !== shown.get(control)
        && control.value !== saved.get(control);
      if (typed(description.control)) {
        saveDescription();
      }
      if (typed(date.control) || typed(time.control)) {
        saveDue();
      }
      if (typed(start.control)) {
        saveStart();
      }
      destroyed = true;
      unsubscribe();
      thread.destroy();
      tabControl.destroy();
    },
  };
}
