/**
 * Shared entry form: the measure-specific fields, validation, long-duration check, and submit actions
 * shared by quick entry, Status Add entry (T0381), and inline entry editing (T0382) (`TSK-24`).
 *
 * Times and Time spent show Time spent (`h` and `min`) and Comment; Amount and Reading show their value
 * with the goal's unit and Comment. kcal Amount goals with an enabled food catalogue show the food parts
 * (Food combobox, Quantity, and live kcal sum) without Comment. Reading prefills and selects its latest value on add.
 * Log stays disabled until the required value is filled; Times in quick entry always counts and is always valid.
 * A container query at 36rem moves labels above fields and aligns value controls, Comment, and actions on row 2.
 * Below 36rem, add forms keep the unbroken label with fields, units, and Log as one right-aligned group,
 * while edit forms place Cancel and Save right-aligned at the end.
 * Enter on inputs or Comment submits (Shift+Enter adds a newline in Comment; IME composition is respected).
 * A duration above 12 hours asks in place first, with Change and Log anyway.
 * See docs/specs/ui-design.md, Entry Form.
 */

import { make } from '../ui/dom.js';
import { createFoodPicker, growLogComment } from './food-picker.js';

/** A duration above this many seconds asks for a confirmation first. */
export const CONFIRM_ABOVE_SECONDS = 12 * 3600;
const MAX_SECONDS = 2_147_483_647;
const MAX_AMOUNT = 999_999_999_999.999;
const MAX_LABEL = 500;

let nextFieldId = 0;

const STRINGS = Object.freeze({
  timeSpent: 'Time spent',
  hours: 'Hours',
  minutes: 'Minutes',
  amount: 'Amount',
  reading: 'Reading',
  label: 'Comment',
  when: 'When',
  log: 'Log',
  save: 'Save',
  cancel: 'Cancel',
  change: 'Change',
  anyway: 'Log anyway',
  ask: (seconds) => `Log ${Math.floor(seconds / 3600)} h ${Math.floor((seconds % 3600) / 60)} min? That is more than 12 hours.`,
  timeInvalid: 'Enter whole hours and minutes, at least 1 minute, with minutes up to 59.',
  amountInvalid: 'Enter a number with at most 3 decimals.',
  nothing: 'Enter a time, an amount, or a check to log.',
});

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
      || minutesValue > 59 || seconds < 60 || seconds > MAX_SECONDS) {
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
 * @param {'add'|'edit'} [options.mode] `'add'` places Log beside the value when narrow; `'edit'` places Cancel and Save at the end
 * @param {object|null} [options.entry] existing entry to prefill
 * @param {object[]} [options.foods] food catalogue entries for kcal amount goals
 * @param {number|null} [options.latestReading] latest reading value to prefill and select on Reading add
 * @param {() => number} [options.labelMax] active server comment length limit
 * @param {boolean} [options.readOnly] when true, keeps Save disabled and inputs read-only (for preview before T0382)
 * @param {boolean} [options.showWhen] show the Status When field
 * @param {boolean} [options.showCount] show the Status Times count checkbox
 * @param {string} [options.countLabel] label for the Times count checkbox
 * @param {boolean} [options.showExtraTime] show optional Time spent alongside Amount or Reading in Status
 * @param {(entry: object) => Promise<unknown>} options.submit posts the validated entry
 * @param {() => void} [options.onCancel] called on Cancel (or Escape in edit mode)
 * @param {() => void} [options.onFailed] called when `submit` rejects with a non-ValidationError
 * @returns {{element: HTMLDivElement, focus: () => void, submit: () => void, syncSubmit: () => void}} form handle
 */
export function createEntryForm({
  document: doc = globalThis.document,
  goal,
  mode = 'add',
  entry = null,
  foods = [],
  latestReading = null,
  labelMax = () => MAX_LABEL,
  readOnly = false,
  showWhen = false,
  showCount = false,
  countLabel = 'Counts as one',
  showExtraTime = false,
  submit,
  onCancel,
  onFailed,
}) {
  const element = make(doc, 'div', 'entry-form');
  const isTimes = goal.measure === 'checks';
  const isTime = goal.measure === 'time' || isTimes;
  const isEdit = mode === 'edit';
  const isFood = !isEdit && goal.measure === 'amount' && goal.unit?.trim().toLowerCase() === 'kcal'
    && foods.some((item) => item.food?.units?.length);

  let hoursInput = null;
  let minutesInput = null;
  let amountInput = null;
  let countInput = null;
  let whenInput = null;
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
    Object.assign(minutesInput, { name: 'minutes', type: 'number', min: '0', max: '59', step: '1', inputMode: 'numeric', autocomplete: 'off' });
    minutesInput.setAttribute('aria-label', STRINGS.minutes);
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
   * Build the primary value row: unbroken label + controls (+ Log in add mode).
   * @param {HTMLElement} submitWrap the submit button wrapper
   * @returns {HTMLDivElement} the value row
   */
  function buildValueRow(submitWrap) {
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
    if (isEdit) {
      row.append(labelNode, controls);
    }
    else {
      const group = make(doc, 'span', 'entry-form__value-group');
      group.append(controls, submitWrap);
      row.append(labelNode, group);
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
  comment.addEventListener('input', () => growLogComment(comment));
  commentWrap.append(commentLabel, comment);

  let fields = null;
  if (isFood) {
    foodPicker = createFoodPicker({
      document: doc,
      foods,
      action: submitWrap,
      onChange: () => {
        fail('');
        syncSubmit();
      },
    });
  }
  else {
    fields = make(doc, 'div', `entry-form__fields ${isEdit ? 'entry-form__fields--edit' : 'entry-form__fields--measure'}`);
    const valueRow = buildValueRow(submitWrap);
    fields.append(valueRow, commentWrap);
    if (isEdit) {
      fields.append(submitWrap);
    }
  }

  if (showWhen || showCount || (showExtraTime && !isTime)) {
    const extras = make(doc, 'div', 'entry-form__extras');
    if (showWhen) {
      const whenRow = make(doc, 'div', 'entry-form__value-row');
      const whenId = uniqueId('when');
      const whenLabel = make(doc, 'label', 'field__label entry-form__label', STRINGS.when);
      whenLabel.htmlFor = whenId;
      whenInput = make(doc, 'input', 'field__control');
      Object.assign(whenInput, { id: whenId, name: 'when', type: 'datetime-local', autocomplete: 'off' });
      const controls = make(doc, 'span', 'entry-form__controls');
      controls.append(whenInput);
      whenRow.append(whenLabel, controls);
      extras.append(whenRow);
    }
    if (showExtraTime && !isTime) {
      const extraTimeRow = make(doc, 'div', 'entry-form__value-row');
      extraTimeRow.append(make(doc, 'span', 'field__label entry-form__label', STRINGS.timeSpent), buildDurationControls());
      extras.append(extraTimeRow);
    }
    if (showCount && isTimes) {
      const wrap = make(doc, 'label', 'checkbox entry-form__count');
      countInput = make(doc, 'input', 'checkbox__control');
      countInput.type = 'checkbox';
      countInput.name = 'checked';
      countInput.checked = entry ? Boolean(entry.checked) : true;
      wrap.append(countInput, make(doc, 'span', '', countLabel));
      extras.append(wrap);
    }
    element.append(extras);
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

  element.append(foodPicker ? foodPicker.element : fields, error, confirm);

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
    if (entry.label) {
      comment.value = entry.label;
      growLogComment(comment);
    }
  }
  else if (goal.measure === 'reading' && amountInput && latestReading !== null && latestReading !== undefined) {
    amountInput.value = String(latestReading);
    selectReadingOnFocus = true;
  }

  if (readOnly) {
    for (const input of [hoursInput, minutesInput, amountInput, comment, whenInput, countInput].filter(Boolean)) {
      if (input.type === 'checkbox') {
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
    if (isTimes) {
      if (!showCount) {
        return true;
      }
      return Boolean(countInput?.checked)
        || (hoursInput?.value.trim() ?? '') !== ''
        || (minutesInput?.value.trim() ?? '') !== ''
        || comment.value.trim() !== '';
    }
    if (goal.measure === 'time') {
      return (hoursInput?.value.trim() ?? '') !== '' || (minutesInput?.value.trim() ?? '') !== '';
    }
    return (amountInput?.value.trim() ?? '') !== '';
  }

  /** Synchronize submit button disabled state with current input values. */
  function syncSubmit() {
    submitButton.disabled = readOnly || pending || !hasRequiredValue();
  }
  syncSubmit();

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
      await submit(nextEntry);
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
    if (foodPicker) {
      const foodRead = foodPicker.read();
      if (foodRead.error) {
        fail(foodRead.error);
        return;
      }
      if (!foodRead.entry) {
        syncSubmit();
        return;
      }
      if (foodRead.entry.label && [...foodRead.entry.label].length > labelMax()) {
        fail(`Use at most ${labelMax()} characters.`);
        return;
      }
      post(foodRead.entry);
      return;
    }
    const checked = showCount && isTimes
      ? Boolean(countInput?.checked)
      : isTimes || Boolean(entry?.checked);
    const read = parseEntry({
      checked,
      amount: amountInput ? amountInput.value : '',
      hours: hoursInput ? hoursInput.value : '',
      minutes: minutesInput ? minutesInput.value : '',
      label: comment.value,
    }, labelMax());
    if (read.errors) {
      fail(read.errors.time ?? read.errors.amount ?? read.errors.label ?? read.errors.nothing);
      return;
    }
    if (read.seconds > CONFIRM_ABOVE_SECONDS) {
      question.textContent = STRINGS.ask(read.seconds);
      confirm.hidden = false;
      submitWrap.hidden = true;
      element.dataset.pending = JSON.stringify(read.entry);
      anyway.focus();
      return;
    }
    post(read.entry);
  }

  element.addEventListener('input', () => {
    fail('');
    syncSubmit();
  });
  element.addEventListener('change', syncSubmit);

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
    if (event.key === 'Escape' && isEdit && onCancel) {
      event.preventDefault();
      event.stopPropagation();
      onCancel();
    }
    else if (event.key === 'Enter' && !event.isComposing) {
      const target = event.target;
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
  };
}
