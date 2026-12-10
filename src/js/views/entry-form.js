/**
 * Shared entry form: the measure-specific fields, validation, long-duration check, and submit actions
 * shared by quick entry, Status Add entry, and inline entry editing (`TSK-24`, `TSK-26`).
 *
 * Times and Time spent show Time spent (`h` and `min`) and Comment; Amount and Reading show their value
 * with the goal's unit and Comment. kcal Amount goals with an enabled food catalogue show the food parts
 * (Food combobox, Quantity, live kcal sum, and removed-item alert note on edit), without Comment in quick entry
 * except when editing an unparsable plain-kcal entry. Reading prefills and selects its latest value on add.
 * Status adds the Times count checkbox ("Counts as done" or "Counts as one"), optional Time spent on
 * Amount and Reading, and the When chip popover with Now, Earlier today, Yesterday, and a date-and-time
 * picker; on Status Add entry, Log sits on the When row.
 * In edit mode, Cancel and Save sit right-aligned at the end, preceded by a live verdict-change warning when provided;
 * quick entry edits preserve hidden Status fields (such as Times count state or optional Time spent).
 * Log stays disabled until the required value is filled (Times checked or Time spent, Time spent, Amount, or Reading);
 * Times in quick entry always counts and is always valid. Comment is always optional; there are no comment-only entries.
 * A container query at 36rem moves labels above fields and aligns value controls, Comment, and actions on row 2
 * for quick entry and edits; Status Add entry stacks vertically with When and Log ending the form.
 * Enter on inputs or Comment submits (Shift+Enter adds a newline in Comment; IME composition is respected).
 * A duration above 12 hours asks in place first, with Change and Log anyway.
 * See docs/specs/ui-design.md, Entry Form.
 */

import { attachPopover } from '../../vendor/design/js/popover.js';
import { isValidTimezone } from '../core/periods.js';
import { make } from '../ui/dom.js';
import { createFoodPicker, growLogComment, parseFoodEntry } from './food-picker.js';
import { shortDay } from './records.js';

/** A duration above this many seconds asks for a confirmation first. */
export const CONFIRM_ABOVE_SECONDS = 12 * 3600;
const MAX_SECONDS = 2_147_483_647;
const MAX_AMOUNT = 999_999_999_999.999;
const MAX_LABEL = 500;
const SVG = 'http://www.w3.org/2000/svg';

let nextFieldId = 0;

const STRINGS = Object.freeze({
  timeSpent: 'Time spent',
  hours: 'Hours',
  minutes: 'Minutes',
  amount: 'Amount',
  reading: 'Value',
  label: 'Comment',
  when: 'When',
  whenNow: 'Now',
  whenEarlier: 'Earlier today',
  whenYesterday: 'Yesterday',
  whenCustom: 'Date and time',
  log: 'Log',
  save: 'Save',
  cancel: 'Cancel',
  change: 'Change',
  anyway: 'Log anyway',
  ask: (seconds) => `Log ${Math.floor(seconds / 3600)} h ${Math.floor((seconds % 3600) / 60)} min? That is more than 12 hours.`,
  timeInvalid: 'Enter whole hours and minutes, at least 1 minute; beside hours, minutes go up to 59.',
  amountInvalid: 'Enter a number with at most 3 decimals.',
  nothing: 'Enter a time, an amount, or a check to log.',
});

const pad = (value) => String(value).padStart(2, '0');

/**
 * Resolve a valid IANA time zone from day options, or undefined for local time.
 * @param {{timeZone?: string}} options day options
 * @returns {string|undefined} valid IANA zone or undefined
 */
function zoneOf(options) {
  return isValidTimezone(options?.timeZone ?? '') ? options.timeZone : undefined;
}

/**
 * Format an instant as `YYYY-MM-DDTHH:MM` in the browser's local timezone for `<input type="datetime-local">`.
 * @param {string|number|Date} value the instant
 * @returns {string} local datetime-local input value
 */
export function toDateTimeLocal(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return '';
  }
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

/**
 * Convert a wall-clock date (`YYYY-MM-DD`) and hour/minute in a timezone (or local time) into an ISO string.
 * @param {string} isoDay calendar day `YYYY-MM-DD`
 * @param {number} hour hour 0–23
 * @param {number} minute minute 0–59
 * @param {string|undefined} zone optional IANA zone
 * @returns {string} ISO-8601 instant
 */
export function zonedWallTime(isoDay, hour, minute, zone) {
  const [year, month, day] = isoDay.split('-').map(Number);
  if (!zone) {
    return new Date(year, month - 1, day, hour, minute, 0, 0).toISOString();
  }
  const guess = Date.UTC(year, month - 1, day, hour, minute, 0, 0);
  const parts = Object.fromEntries(new Intl.DateTimeFormat('en-US', {
    timeZone: zone, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', second: 'numeric',
  }).formatToParts(new Date(guess)).filter((p) => p.type !== 'literal').map((p) => [p.type, Number(p.value)]));
  const actual = Date.UTC(parts.year, parts.month - 1, parts.day, parts.hour, parts.minute, parts.second);
  return new Date(guess - (actual - guess)).toISOString();
}

/**
 * Format a chosen `When` timestamp for the chip button, such as `Today, 09:00` or `Sun 15 Nov, 12:00`.
 * @param {string} iso ISO timestamp
 * @param {{locale?: string, timeZone?: string, now?: Date}} [options] day options
 * @returns {string} readable chip text
 */
export function formatWhenChip(iso, options = {}) {
  const zone = zoneOf(options);
  const locale = options.locale ?? 'en-GB';
  const dayKey = (instant) => {
    const parts = Object.fromEntries(new Intl.DateTimeFormat('en-CA', {
      timeZone: zone, year: 'numeric', month: '2-digit', day: '2-digit',
    }).formatToParts(new Date(instant)).map((p) => [p.type, p.value]));
    return `${parts.year}-${parts.month}-${parts.day}`;
  };
  const clockParts = Object.fromEntries(new Intl.DateTimeFormat(locale, {
    timeZone: zone, hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
  }).formatToParts(new Date(iso)).filter((p) => p.type !== 'literal').map((p) => [p.type, p.value]));
  const clock = `${clockParts.hour}:${clockParts.minute}`;
  if (dayKey(iso) === dayKey(options.now ?? new Date())) {
    return `Today, ${clock}`;
  }
  return `${shortDay(iso, options)}, ${clock}`;
}

/**
 * Create a small sprite icon for controls inside the entry form.
 * @param {Document} doc the document
 * @param {string} name symbol id in `img/icons.svg`
 * @returns {SVGSVGElement} the icon
 */
function smallIcon(doc, name) {
  const icon = doc.createElementNS(SVG, 'svg');
  icon.setAttribute('class', 'icon icon--sm');
  icon.setAttribute('aria-hidden', 'true');
  const use = doc.createElementNS(SVG, 'use');
  use.setAttribute('href', `img/icons.svg#${name}`);
  icon.append(use);
  return icon;
}

/**
 * Split typed minutes of 60 or more into hours and remaining minutes, for a duration without hours.
 * @param {string} minutes typed minutes
 * @returns {{hours: string, minutes: string}|null} the two field values, or null when there is nothing to move
 */
export function carryMinutes(minutes) {
  const text = minutes.trim();
  const total = /^\d+$/.test(text) ? Number(text) : 0;
  return total < 60 ? null : { hours: String(Math.floor(total / 60)), minutes: String(total % 60) };
}

/**
 * Read entry form values into a `log` entry payload.
 * @param {{checked: boolean, amount: string, hours: string, minutes: string, label: string}} fields typed values
 * @param {number} [labelMax] active server comment limit
 * @returns {{entry: object, seconds: number}|{errors: {time?: string, amount?: string, label?: string, nothing?: string}}}
 *   the entry and its duration in seconds, or field validation errors
 */
export function parseEntry({ checked, amount, hours, minutes, label }, labelMax = MAX_LABEL) {
  const entry = {};
  const errors = {};
  if (checked) {
    entry.checked = true;
  }
  const amountText = amount.trim();
  if (amountText !== '') {
    if (/^\d+(\.\d{1,3})?$/.test(amountText) && Number(amountText) <= MAX_AMOUNT) {
      entry.amount = Number(amountText);
    }
    else {
      errors.amount = STRINGS.amountInvalid;
    }
  }
  const hoursText = hours.trim();
  const minutesText = minutes.trim();
  if (hoursText !== '' || minutesText !== '') {
    const hoursValue = hoursText === '' ? 0 : Number(hoursText);
    const minutesValue = minutesText === '' ? 0 : Number(minutesText);
    const seconds = hoursValue * 3600 + minutesValue * 60;
    if (!Number.isInteger(hoursValue) || !Number.isInteger(minutesValue) || hoursValue < 0 || minutesValue < 0
      || (hoursText !== '' && minutesValue > 59) || seconds < 60 || seconds > MAX_SECONDS) {
      errors.time = STRINGS.timeInvalid;
    }
    else {
      entry['time-spent-seconds'] = seconds;
    }
  }
  const labelText = label.trim();
  if ([...labelText].length > labelMax) {
    errors.label = `Use at most ${labelMax} characters.`;
  }
  else if (labelText) {
    entry.label = labelText;
  }
  if (Object.keys(errors).length === 0 && !('checked' in entry || 'amount' in entry || 'time-spent-seconds' in entry)) {
    errors.nothing = STRINGS.nothing;
  }
  return Object.keys(errors).length > 0 ? { errors } : { entry, seconds: entry['time-spent-seconds'] ?? 0 };
}

/**
 * Create a button of the entry form.
 * @param {Document} doc the document
 * @param {string} action `data-action` value
 * @param {string} text button label
 * @param {'primary'|'secondary'} kind visual emphasis
 * @returns {HTMLButtonElement} the button
 */
function buttonOf(doc, action, text, kind) {
  const button = make(doc, 'button', `button button--${kind}`, text);
  button.type = 'button';
  button.dataset.action = action;
  return button;
}

/**
 * Allocate a unique DOM id for accessible `<label for>` pairing.
 * @param {string} prefix id prefix
 * @returns {string} unique id
 */
function uniqueId(prefix) {
  nextFieldId += 1;
  return `entry-form-${prefix}-${nextFieldId}`;
}

/**
 * Create the shared entry form container.
 * @param {object} options configuration
 * @param {Document} [options.document] the document
 * @param {{measure: string, unit?: string|null}} options.goal goal measure and unit
 * @param {'add'|'edit'} [options.mode] `'add'` places Log on the last single-line row; `'edit'` places Cancel and Save at the end
 * @param {object|null} [options.entry] existing entry to prefill
 * @param {object[]} [options.foods] food catalogue entries for kcal amount goals
 * @param {boolean} [options.foodCatalogue] whether the opt-in food catalogue is enabled
 * @param {number|null} [options.latestReading] latest reading value to prefill and select on Reading add
 * @param {() => number} [options.labelMax] active server comment length limit
 * @param {boolean} [options.readOnly] when true, keeps Save disabled and inputs read-only
 * @param {boolean} [options.showWhen] show the Status When chip and popover, moving Log to the When row on add
 * @param {string|null} [options.defaultWhen] default ISO timestamp for When (null means Now)
 * @param {() => Date} [options.now] clock for When presets and formatting
 * @param {() => {locale?: string, timeZone?: string, now?: Date}} [options.dayOptions] day formatting options
 * @param {boolean} [options.showCount] show the Status Times count checkbox
 * @param {string} [options.countLabel] label for the Times count checkbox
 * @param {boolean} [options.disableCount] disable and uncheck the Times count checkbox (for cancelled tasks)
 * @param {boolean} [options.showExtraTime] show optional Time spent alongside Amount or Reading in Status
 * @param {(draft: {entry: object, when: string|null}) => string} [options.verdictWarning] computes a live verdict-change warning above Cancel and Save
 * @param {(entry: object, meta?: {when: string}) => Promise<unknown>} options.submit posts the validated entry
 * @param {() => void} [options.onCancel] called on Cancel (or Escape in edit mode)
 * @param {() => void} [options.onFailed] called when `submit` rejects with a non-ValidationError
 * @returns {{element: HTMLDivElement, focus: () => void, submit: () => void, syncSubmit: () => void, destroy: () => void}} form handle
 */
export function createEntryForm({
  document: doc = globalThis.document,
  goal,
  mode = 'add',
  entry = null,
  foods = [],
  foodCatalogue = false,
  latestReading = null,
  labelMax = () => MAX_LABEL,
  readOnly = false,
  showWhen = false,
  defaultWhen = null,
  now = () => new Date(),
  dayOptions = () => ({}),
  showCount = false,
  countLabel = 'Counts as one',
  disableCount = false,
  showExtraTime = false,
  verdictWarning = null,
  submit,
  onCancel,
  onFailed,
}) {
  const element = make(doc, 'div', 'entry-form');
  const isTimes = goal.measure === 'checks';
  const isTime = goal.measure === 'time' || isTimes;
  const isEdit = mode === 'edit';
  const isStatus = showWhen || showCount || showExtraTime;
  const isKcalAmount = goal.measure === 'amount' && goal.unit?.trim().toLowerCase() === 'kcal';
  const parsedFood = isEdit && entry && isKcalAmount ? parseFoodEntry(entry, foods) : null;
  const isFood = isKcalAmount && (foods.some((item) => item.food?.units?.length) || (isEdit && foodCatalogue && parsedFood?.kind === 'food'));
  const showComment = isStatus || !isFood || (isEdit && parsedFood?.kind === 'plain');
  const preservedExtraComment = isEdit && isFood && !showComment && parsedFood?.kind === 'food' ? parsedFood.extraComment : '';

  let hoursInput = null;
  let minutesInput = null;
  let amountInput = null;
  let countInput = null;
  let whenInput = null;
  let whenChip = null;
  let whenPopover = null;
  let whenPopoverCtrl = null;
  let whenMode = defaultWhen ? 'custom' : 'now';
  let whenIso = defaultWhen ?? null;
  let foodPicker = null;

  /**
   * Build the Time spent controls (`h` and `min`) with unbroken unit pairs.
   * @returns {HTMLSpanElement} the duration controls group
   */
  function buildDurationControls() {
    const controls = make(doc, 'span', 'entry-form__controls duration-field__parts');
    controls.setAttribute('role', 'group');
    controls.setAttribute('aria-label', STRINGS.timeSpent);
    hoursInput = make(doc, 'input', 'field__control duration-field__part');
    Object.assign(hoursInput, { name: 'hours', type: 'number', min: '0', step: '1', inputMode: 'numeric', autocomplete: 'off' });
    hoursInput.setAttribute('aria-label', STRINGS.hours);
    minutesInput = make(doc, 'input', 'field__control duration-field__part');
    Object.assign(minutesInput, { name: 'minutes', type: 'number', min: '0', step: '1', inputMode: 'numeric', autocomplete: 'off' });
    minutesInput.setAttribute('aria-label', STRINGS.minutes);
    minutesInput.addEventListener('change', () => {
      const carried = hoursInput.value.trim() === '' && carryMinutes(minutesInput.value);
      if (carried) {
        hoursInput.value = carried.hours;
        minutesInput.value = carried.minutes;
      }
    });
    for (const [input, unit] of [[hoursInput, 'h'], [minutesInput, 'min']]) {
      const pair = make(doc, 'span', 'entry-form__unit-pair');
      const suffix = make(doc, 'span', 'duration-field__unit', unit);
      suffix.setAttribute('aria-hidden', 'true');
      pair.append(input, suffix);
      controls.append(pair);
    }
    return controls;
  }

  /**
   * Build the primary value row: unbroken label + controls (+ Log on quick entry add mode).
   * @param {HTMLElement|null} actionWrap submit wrapper to group on this row, or null when placed on When
   * @returns {HTMLDivElement} the value row
   */
  function buildValueRow(actionWrap) {
    const row = make(doc, 'div', 'entry-form__value-row');
    let labelNode;
    let controls;
    if (isTime) {
      labelNode = make(doc, 'span', 'field__label entry-form__label', STRINGS.timeSpent);
      controls = buildDurationControls();
    }
    else {
      const id = uniqueId('amount');
      labelNode = make(doc, 'label', 'field__label entry-form__label', goal.measure === 'reading' ? STRINGS.reading : STRINGS.amount);
      labelNode.htmlFor = id;
      controls = make(doc, 'span', 'entry-form__controls entry-form__value-control');
      const pair = make(doc, 'span', 'entry-form__unit-pair');
      amountInput = make(doc, 'input', 'field__control');
      Object.assign(amountInput, { id, name: 'amount', type: 'text', inputMode: 'decimal', autocomplete: 'off' });
      pair.append(amountInput);
      if (goal.unit) {
        pair.append(make(doc, 'span', 'quick-log__unit', goal.unit));
      }
      controls.append(pair);
    }
    if (actionWrap) {
      const group = make(doc, 'span', 'entry-form__value-group');
      group.append(controls, actionWrap);
      row.append(labelNode, group);
    }
    else {
      row.append(labelNode, controls);
    }
    return row;
  }

  /**
   * Build the When chip and its anchored popover with Now, Earlier today, Yesterday, and a datetime-local field.
   * @param {HTMLElement|null} actionWrap Log button wrapper on Status Add entry, or null in edit mode
   * @returns {HTMLDivElement} the When row
   */
  function buildWhenRow(actionWrap) {
    const row = make(doc, 'div', 'entry-form__value-row entry-form__when-row');
    const label = make(doc, 'span', 'field__label entry-form__label', STRINGS.when);
    const controls = make(doc, 'span', 'entry-form__controls');
    whenChip = make(doc, 'button', 'filter-chip');
    whenChip.type = 'button';
    whenChip.dataset.part = 'when-chip';
    const chipText = make(doc, 'span', 'entry-form__when-text');
    whenChip.append(chipText, smallIcon(doc, 'chevron-down'));

    whenPopover = make(doc, 'div', 'popover when-popover');
    whenPopover.id = uniqueId('when-popover');
    whenPopover.setAttribute('role', 'dialog');
    whenPopover.setAttribute('aria-label', STRINGS.when);
    const presets = make(doc, 'div', 'when-popover__presets');
    for (const [key, text] of [['now', STRINGS.whenNow], ['earlier', STRINGS.whenEarlier], ['yesterday', STRINGS.whenYesterday]]) {
      const item = make(doc, 'button', 'menu__item', text);
      item.type = 'button';
      item.dataset.when = key;
      presets.append(item);
    }
    const custom = make(doc, 'div', 'when-popover__custom');
    const whenId = uniqueId('when');
    const customLabel = make(doc, 'label', 'field__label entry-form__label', STRINGS.whenCustom);
    customLabel.htmlFor = whenId;
    whenInput = make(doc, 'input', 'field__control');
    Object.assign(whenInput, { id: whenId, name: 'when', type: 'datetime-local', autocomplete: 'off' });
    custom.append(customLabel, whenInput);
    whenPopover.append(presets, make(doc, 'hr', 'task-editor__rule'), custom);

    const syncWhen = () => {
      const opts = { ...dayOptions(), now: now() };
      chipText.textContent = whenMode === 'now' || !whenIso ? STRINGS.whenNow : formatWhenChip(whenIso, opts);
      whenInput.value = toDateTimeLocal(whenIso ?? opts.now);
    };
    syncWhen();

    whenPopover.addEventListener('click', (event) => {
      const preset = event.target.closest?.('button[data-when]')?.dataset.when;
      if (!preset) {
        return;
      }
      const currentNow = now();
      const zone = zoneOf(dayOptions());
      const calendarDay = (instant) => {
        const p = Object.fromEntries(new Intl.DateTimeFormat('en-CA', {
          timeZone: zone, year: 'numeric', month: '2-digit', day: '2-digit',
        }).formatToParts(new Date(instant)).map((part) => [part.type, part.value]));
        return `${p.year}-${p.month}-${p.day}`;
      };
      if (preset === 'now') {
        whenMode = 'now';
        whenIso = null;
      }
      else if (preset === 'earlier') {
        const startOfToday = Date.parse(zonedWallTime(calendarDay(currentNow), 0, 0, zone));
        const earlierMs = Math.max(startOfToday, Math.floor((currentNow.getTime() - 3_600_000) / 60_000) * 60_000);
        whenMode = 'custom';
        whenIso = new Date(earlierMs).toISOString();
      }
      else if (preset === 'yesterday') {
        const [y, m, d] = calendarDay(currentNow).split('-').map(Number);
        const prev = new Date(Date.UTC(y, m - 1, d - 1));
        const prevDay = `${prev.getUTCFullYear()}-${pad(prev.getUTCMonth() + 1)}-${pad(prev.getUTCDate())}`;
        whenMode = 'custom';
        whenIso = zonedWallTime(prevDay, 12, 0, zone);
      }
      syncWhen();
      fail('');
      syncVerdict();
      whenPopoverCtrl.close('select');
    });

    const onWhenInput = () => {
      const value = whenInput.value;
      if (!value) {
        return;
      }
      const parsed = new Date(value);
      if (!Number.isNaN(parsed.getTime())) {
        whenMode = 'custom';
        whenIso = parsed.toISOString();
        const opts = { ...dayOptions(), now: now() };
        chipText.textContent = formatWhenChip(whenIso, opts);
        fail('');
        syncVerdict();
      }
    };
    whenInput.addEventListener('input', onWhenInput);
    whenInput.addEventListener('change', onWhenInput);
    whenInput.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' && !event.isComposing && event.keyCode !== 229) {
        event.preventDefault();
        event.stopPropagation();
        onWhenInput();
        whenPopoverCtrl.close('select');
      }
    });

    controls.append(whenChip, whenPopover);
    whenPopoverCtrl = attachPopover(whenChip, whenPopover, { align: 'end' });
    if (actionWrap) {
      const group = make(doc, 'span', 'entry-form__value-group');
      group.append(controls, actionWrap);
      row.append(label, group);
    }
    else {
      row.append(label, controls);
    }
    return row;
  }

  const submitWrap = make(doc, 'span', 'entry-form__submit');
  const submitButton = buttonOf(doc, 'log', isEdit ? STRINGS.save : STRINGS.log, 'primary');
  if (isEdit) {
    submitWrap.append(buttonOf(doc, 'cancel', STRINGS.cancel, 'secondary'), submitButton);
  }
  else {
    submitWrap.append(submitButton);
  }

  const commentWrap = make(doc, 'div', 'entry-form__comment');
  const commentId = uniqueId('comment');
  const commentLabel = make(doc, 'label', 'field__label entry-form__label', STRINGS.label);
  commentLabel.htmlFor = commentId;
  const comment = make(doc, 'textarea', 'field__control log-comment');
  Object.assign(comment, { id: commentId, name: 'label', rows: 1, autocomplete: 'off' });
  const commentCounter = make(doc, 'span', 'field__hint entry-form__counter');
  commentCounter.hidden = true;
  const updateCommentCounter = () => {
    const length = [...comment.value].length;
    const max = labelMax();
    commentCounter.hidden = length <= max * 0.8;
    commentCounter.textContent = `${length} / ${max}`;
  };
  comment.addEventListener('input', () => {
    growLogComment(comment);
    updateCommentCounter();
  });
  commentWrap.append(commentLabel, comment, commentCounter);

  const submitOnWhen = showWhen && !isEdit;
  const verdict = make(doc, 'p', 'entry-edit__verdict qe-line');
  verdict.dataset.part = 'verdict-warning';
  verdict.setAttribute('role', 'status');
  verdict.hidden = true;
  const verdictText = make(doc, 'span');
  verdict.append(smallIcon(doc, 'alert'), verdictText);

  const editFooterOutside = isEdit && (isStatus || isFood);
  let fields = null;
  if (isFood && !isStatus && !isEdit) {
    foodPicker = createFoodPicker({
      document: doc,
      foods,
      action: submitWrap,
      onChange: () => {
        fail('');
        syncSubmit();
        syncVerdict();
      },
    });
  }
  else {
    const fieldsClass = isStatus || (isEdit && isFood) ? 'entry-form__fields--status' : isEdit ? 'entry-form__fields--edit' : 'entry-form__fields--measure';
    fields = make(doc, 'div', `entry-form__fields ${fieldsClass}`);
    if (isFood) {
      foodPicker = createFoodPicker({
        document: doc,
        foods,
        initial: parsedFood,
        action: null,
        onChange: () => {
          fail('');
          syncSubmit();
          syncVerdict();
        },
      });
      fields.append(foodPicker.element);
    }
    else {
      if (showCount && isTimes) {
        const checkRow = make(doc, 'div', 'entry-form__check');
        const wrap = make(doc, 'label', 'checkbox entry-form__count');
        countInput = make(doc, 'input', 'checkbox__control');
        countInput.type = 'checkbox';
        countInput.name = 'checked';
        countInput.checked = disableCount ? false : entry ? Boolean(entry.checked) : true;
        countInput.disabled = disableCount;
        wrap.append(countInput, make(doc, 'span', '', countLabel));
        checkRow.append(wrap);
        fields.append(checkRow);
      }
      fields.append(buildValueRow(!isEdit && !submitOnWhen ? submitWrap : null));
    }
    if (showExtraTime && !isTime) {
      const extraTimeRow = make(doc, 'div', 'entry-form__value-row');
      extraTimeRow.append(make(doc, 'span', 'field__label entry-form__label', STRINGS.timeSpent), buildDurationControls());
      fields.append(extraTimeRow);
    }
    if (showComment) {
      fields.append(commentWrap);
    }
    if (showWhen) {
      fields.append(buildWhenRow(submitOnWhen ? submitWrap : null));
    }
    if (isEdit && !editFooterOutside) {
      fields.append(submitWrap);
    }
  }
  const error = make(doc, 'p', 'quick-log__error field__error');
  error.dataset.part = 'error';
  error.setAttribute('role', 'status');

  const confirm = make(doc, 'div', 'quick-log__confirm');
  confirm.dataset.part = 'confirm';
  confirm.setAttribute('role', 'alert');
  confirm.hidden = true;
  const question = make(doc, 'p', 'quick-log__question');
  const anyway = buttonOf(doc, 'anyway', STRINGS.anyway, 'primary');
  confirm.append(question, buttonOf(doc, 'change', STRINGS.change, 'secondary'), anyway);

  if (editFooterOutside) {
    element.append(fields, verdict, submitWrap, error, confirm);
  }
  else {
    element.append(fields ?? foodPicker.element, verdict, error, confirm);
  }

  // Prefill from an existing entry, or latest reading on Reading add.
  let selectReadingOnFocus = false;
  if (entry) {
    if (hoursInput && minutesInput && typeof entry['time-spent-seconds'] === 'number' && entry['time-spent-seconds'] > 0) {
      const totalMinutes = Math.floor(entry['time-spent-seconds'] / 60);
      const h = Math.floor(totalMinutes / 60);
      const m = totalMinutes % 60;
      hoursInput.value = h > 0 ? String(h) : '';
      minutesInput.value = m > 0 || h > 0 ? String(m) : '';
    }
    if (amountInput && typeof entry.amount === 'number') {
      amountInput.value = String(entry.amount);
    }
    const initialComment = isFood && parsedFood ? parsedFood.extraComment : (entry.label ?? '');
    if (initialComment && showComment) {
      comment.value = initialComment;
      growLogComment(comment);
      updateCommentCounter();
    }
  }
  else if (goal.measure === 'reading' && amountInput && latestReading !== null && latestReading !== undefined) {
    amountInput.value = String(latestReading);
    selectReadingOnFocus = true;
  }

  if (readOnly) {
    foodPicker?.setDisabled(true);
    for (const input of [hoursInput, minutesInput, amountInput, comment, whenInput, countInput, whenChip].filter(Boolean)) {
      if (input.type === 'checkbox' || input.tagName === 'BUTTON') {
        input.disabled = true;
      }
      else {
        input.readOnly = true;
      }
    }
  }

  /** True while a posted entry awaits the store, so no path posts a second one. */
  let pending = false;

  /**
   * Tell whether the required value for the measure is filled in.
   * @returns {boolean} true when submitting is allowed
   */
  function hasRequiredValue() {
    if (foodPicker) {
      return Boolean(foodPicker.read().entry);
    }
    const hasTime = (hoursInput?.value.trim() ?? '') !== '' || (minutesInput?.value.trim() ?? '') !== '';
    if (isTimes) {
      if (!showCount) {
        return isEdit && entry && !entry.checked ? hasTime : true;
      }
      return Boolean(countInput?.checked) || hasTime;
    }
    if (goal.measure === 'time') {
      return hasTime;
    }
    return (amountInput?.value.trim() ?? '') !== '';
  }

  /**
   * Read the current form fields into a validated draft entry and optional `when` timestamp.
   * @returns {{entry: object, seconds: number, when: string|null}|{error: string|null}} validated draft or error
   */
  function readDraft() {
    const when = showWhen && whenMode === 'custom' && whenIso ? whenIso : null;
    if (foodPicker) {
      const foodRead = foodPicker.read();
      if (foodRead.error) {
        return { error: foodRead.error };
      }
      if (!foodRead.entry) {
        return { error: null };
      }
      const merged = { ...foodRead.entry };
      let seconds = 0;
      if (isStatus && hoursInput && minutesInput) {
        const extra = parseEntry({
          checked: false,
          amount: '0',
          hours: hoursInput.value,
          minutes: minutesInput.value,
          label: '',
        }, labelMax());
        if (extra.errors?.time) {
          return { error: extra.errors.time };
        }
        if (extra.entry?.['time-spent-seconds']) {
          merged['time-spent-seconds'] = extra.entry['time-spent-seconds'];
          seconds = extra.seconds;
        }
      }
      else if (isEdit && typeof entry?.['time-spent-seconds'] === 'number' && entry['time-spent-seconds'] > 0) {
        merged['time-spent-seconds'] = entry['time-spent-seconds'];
      }
      const extraComment = showComment ? comment.value.trim() : (foodRead.entry.label ? preservedExtraComment : '');
      const combinedLabel = [foodRead.entry.label, extraComment].filter(Boolean).join('\n');
      if (combinedLabel) {
        merged.label = combinedLabel;
      }
      if (merged.label && [...merged.label].length > labelMax()) {
        return { error: `Use at most ${labelMax()} characters.` };
      }
      return { entry: merged, seconds, when };
    }
    const checked = showCount && isTimes
      ? Boolean(countInput?.checked)
      : isEdit && isTimes
        ? Boolean(entry?.checked)
        : isTimes || Boolean(entry?.checked);
    const read = parseEntry({
      checked,
      amount: amountInput ? amountInput.value : '',
      hours: hoursInput ? hoursInput.value : '',
      minutes: minutesInput ? minutesInput.value : '',
      label: comment.value,
    }, labelMax());
    if (read.errors) {
      return { error: read.errors.time ?? read.errors.amount ?? read.errors.label ?? read.errors.nothing };
    }
    if (isEdit && !isTime && !showExtraTime && typeof entry?.['time-spent-seconds'] === 'number' && entry['time-spent-seconds'] > 0) {
      read.entry['time-spent-seconds'] = entry['time-spent-seconds'];
    }
    return { entry: read.entry, seconds: read.seconds, when };
  }

  /** Synchronize the live verdict-change warning above Cancel and Save. */
  function syncVerdict() {
    if (!verdictWarning || readOnly) {
      verdict.hidden = true;
      verdictText.textContent = '';
      return;
    }
    const draft = readDraft();
    const message = draft.entry ? (verdictWarning({ entry: draft.entry, when: draft.when }) || '') : '';
    verdictText.textContent = message;
    verdict.hidden = !message;
  }

  /** Synchronize submit button disabled state with current input values. */
  function syncSubmit() {
    submitButton.disabled = readOnly || pending || !hasRequiredValue();
  }
  syncSubmit();
  syncVerdict();

  /** Hide the long-duration confirmation and restore the form's submit button(s). */
  function endQuestion() {
    delete element.dataset.pending;
    confirm.hidden = true;
    submitWrap.hidden = false;
  }

  /**
   * Show or clear an inline validation message.
   * @param {string} text message, empty to clear
   */
  function fail(text) {
    error.textContent = text;
  }

  /**
   * Post the validated entry; ValidationError keeps the form open with its message.
   * @param {object} nextEntry the entry payload
   */
  async function post(nextEntry) {
    if (pending || readOnly) {
      return;
    }
    pending = true;
    endQuestion();
    syncSubmit();
    try {
      if (showWhen && whenMode === 'custom' && whenIso) {
        await submit(nextEntry, { when: whenIso });
      }
      else {
        await submit(nextEntry);
      }
    }
    catch (problem) {
      pending = false;
      syncSubmit();
      if (problem?.name === 'ValidationError') {
        fail(problem.message);
        return;
      }
      onFailed?.(problem);
      return;
    }
    pending = false;
    syncSubmit();
  }

  /** Validate current fields, confirm durations above 12 hours, and post. */
  function onSubmit() {
    if (pending || readOnly) {
      return;
    }
    fail('');
    // Each attempt replaces an open question, so Log anyway never posts stale values.
    endQuestion();
    if (!hasRequiredValue()) {
      syncSubmit();
      return;
    }
    const draft = readDraft();
    if (!draft.entry) {
      if (draft.error) {
        fail(draft.error);
      }
      else {
        syncSubmit();
      }
      return;
    }
    if (draft.seconds > CONFIRM_ABOVE_SECONDS) {
      question.textContent = STRINGS.ask(draft.seconds);
      confirm.hidden = false;
      submitWrap.hidden = true;
      element.dataset.pending = JSON.stringify(draft.entry);
      anyway.focus();
      return;
    }
    post(draft.entry);
  }

  element.addEventListener('input', () => {
    fail('');
    syncSubmit();
    syncVerdict();
  });
  element.addEventListener('change', () => {
    syncSubmit();
    syncVerdict();
  });

  element.addEventListener('click', (event) => {
    const action = event.target.closest?.('[data-action]')?.dataset.action;
    if (action === 'log') {
      onSubmit();
    }
    else if (action === 'cancel') {
      onCancel?.();
    }
    else if (action === 'change') {
      endQuestion();
      hoursInput?.focus();
    }
    else if (action === 'anyway' && element.dataset.pending) {
      post(JSON.parse(element.dataset.pending));
    }
  });

  element.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !event.defaultPrevented && !whenPopoverCtrl?.isOpen() && isEdit && onCancel) {
      event.preventDefault();
      event.stopPropagation();
      onCancel();
    }
    else if (event.key === 'Enter' && !event.isComposing && event.keyCode !== 229) {
      const target = event.target;
      if (whenPopover?.contains(target)) {
        return;
      }
      const isComment = target === comment;
      if ((isComment && !event.shiftKey) || (!isComment && target.matches?.('input:not([type="checkbox"])'))) {
        event.preventDefault();
        event.stopPropagation();
        onSubmit();
      }
    }
  });

  return {
    element,
    focus() {
      if (foodPicker) {
        foodPicker.focus();
        return;
      }
      const primary = isTime ? hoursInput : amountInput;
      primary?.focus();
      if (selectReadingOnFocus && primary) {
        primary.select?.();
      }
    },
    submit: onSubmit,
    syncSubmit,
    destroy() {
      whenPopoverCtrl?.destroy();
    },
  };
}
