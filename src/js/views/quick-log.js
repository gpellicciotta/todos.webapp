/**
 * Quick log: the small non-modal form under a task row that logs one entry of a time, amount, or reading goal (`TSK-21`).
 *
 * It is titled after the task, such as "Log for Sport". The goal's own field comes first: Time spent as hours and minutes,
 * or the Amount or Reading with the goal's unit, followed by Comment. Check & Log adds a check to the entry.
 * Log posts one `log` entry through `submit` and closes the form; Close and Escape
 * close it without a change. A duration above 12 hours asks in place first, with Change and Log anyway.
 * `parseEntry` checks the values against the service limits: whole minutes, amounts with at most 3 decimals,
 * and labels limited by the connected server.
 * See docs/specs/ui-design.md, Quick Log.
 */

import { make } from '../ui/dom.js';
import { foldText } from '../core/list-find.js';

/** A duration above this many seconds asks for a confirmation first. */
export const CONFIRM_ABOVE_SECONDS = 12 * 3600;
const MAX_SECONDS = 2_147_483_647;
const MAX_AMOUNT = 999_999_999_999.999;
const MAX_LABEL = 500;

const STRINGS = Object.freeze({
  title: (description) => `Log for ${description}`,
  hours: 'Hours',
  minutes: 'Minutes',
  amount: 'Amount',
  reading: 'Reading',
  label: 'Comment',
  log: 'Log',
  change: 'Change',
  anyway: 'Log anyway',
  ask: (seconds) => `Log ${Math.floor(seconds / 3600)} h ${Math.floor((seconds % 3600) / 60)} min? That is more than 12 hours.`,
  timeInvalid: 'Enter whole hours and minutes, at least 1 minute, with minutes up to 59.',
  amountInvalid: 'Enter a number with at most 3 decimals.',
  nothing: 'Enter a time, an amount, or a check to log.',
});

/**
 * Read the values of the quick log into a `log` entry.
 * @param {{checked: boolean, amount: string, hours: string, minutes: string, label: string}} fields the field values as typed
 * @returns {{entry: object, seconds: number}|{errors: {time?: string, amount?: string, label?: string, nothing?: string}}}
 *   the entry and its time in seconds, or the error of each invalid field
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
 * Create a labeled input inside a wrapper that can hide.
 * @param {Document} doc the document
 * @param {string} part the part name
 * @param {string} text the label text
 * @param {object} input the input settings
 * @returns {{wrap: HTMLElement, control: HTMLInputElement}} the wrapper and its input
 */
function fieldOf(doc, part, text, input) {
  const wrap = make(doc, 'label', 'quick-log__field');
  wrap.dataset.part = part;
  const control = make(doc, 'input', 'field__control');
  Object.assign(control, input);
  control.autocomplete = 'off';
  wrap.append(make(doc, 'span', 'quick-log__label', text), control);
  return { wrap, control };
}

/**
 * Create a button of the form.
 * @param {Document} doc the document
 * @param {string} action the action name
 * @param {string} text the text
 * @param {'primary'|'secondary'} kind `primary` for a button that logs, `secondary` for any other
 * @returns {HTMLButtonElement} the button
 */
function buttonOf(doc, action, text, kind) {
  const button = make(doc, 'button', `button button--${kind}`, text);
  button.type = 'button';
  button.dataset.action = action;
  return button;
}

/**
 * Create the quick log of a task.
 * @param {object} options the options
 * @param {Document} [options.document] the document
 * @param {string} options.description the task description, in the title
 * @param {{measure: string, unit: string|null}} options.goal the measure and unit of the goal, which choose its own field
 * @param {(entry: object) => Promise<unknown>} options.submit posts the entry; a rejection with name `ValidationError` shows
 *   its message in the form, any other rejection closes the form after the caller reported it
 * @param {(reason: 'logged'|'cancel'|'failed') => void} options.close tells the caller to remove the form
 * @returns {{element: HTMLFormElement, focus: () => void}} the form and its focus action
 */
export function createQuickLog({ document: doc = globalThis.document, description, goal, foods = [], labelMax = () => MAX_LABEL, submit, close }) {
  const element = make(doc, 'form', 'quick-log');
  element.setAttribute('role', 'group');
  element.setAttribute('aria-label', STRINGS.title(description));
  element.noValidate = true;
  const title = make(doc, 'p', 'quick-log__title', STRINGS.title(description));
  const head = make(doc, 'div', 'quick-log__head');
  const closeButton = make(doc, 'button', 'icon-button quick-log__close');
  const icon = doc.createElementNS('http://www.w3.org/2000/svg', 'svg');
  icon.setAttribute('class', 'icon');
  icon.setAttribute('aria-hidden', 'true');
  const symbol = doc.createElementNS('http://www.w3.org/2000/svg', 'use');
  symbol.setAttribute('href', 'img/icons.svg#close');
  icon.append(symbol);
  closeButton.append(icon);
  closeButton.type = 'button';
  closeButton.dataset.action = 'close';
  closeButton.setAttribute('aria-label', 'Close the quick log');
  closeButton.title = 'Close';
  head.append(title, closeButton);
  const own = goal.measure === 'time' ? 'time' : 'amount';
  const hours = fieldOf(doc, 'hours', STRINGS.hours, { name: 'hours', type: 'number', min: '0', step: '1', inputMode: 'numeric' });
  const minutes = fieldOf(doc, 'minutes', STRINGS.minutes, { name: 'minutes', type: 'number', min: '0', max: '59', step: '1', inputMode: 'numeric' });
  const time = make(doc, 'div', 'quick-log__part quick-log__time field duration-field');
  time.dataset.part = 'time';
  time.setAttribute('role', 'group');
  time.setAttribute('aria-label', 'Time spent');
  const timeLabel = make(doc, 'span', 'field__label', 'Time spent');
  const timeFields = make(doc, 'span', 'duration-field__parts');
  for (const [field, unit] of [[hours, 'h'], [minutes, 'min']]) {
    field.wrap.querySelector('span').className = 'visually-hidden';
    field.control.classList.add('duration-field__part');
    const suffix = make(doc, 'span', 'duration-field__unit', unit);
    suffix.setAttribute('aria-hidden', 'true');
    timeFields.append(field.wrap, suffix);
  }
  time.append(timeLabel, timeFields);
  const amount = fieldOf(doc, 'amount', goal.measure === 'reading' ? STRINGS.reading : STRINGS.amount,
    { name: 'amount', type: 'text', inputMode: 'decimal' });
  const amountPart = make(doc, 'div', 'quick-log__part');
  amountPart.dataset.part = 'amount-part';
  amountPart.append(amount.wrap);
  if (goal.unit && (goal.measure === 'amount' || goal.measure === 'reading')) {
    amountPart.append(make(doc, 'span', 'quick-log__unit', goal.unit));
  }
  const label = fieldOf(doc, 'label', STRINGS.label, { name: 'label', type: 'text' });
  const comment = make(doc, 'textarea', 'field__control');
  comment.name = 'label';
  comment.rows = 2;
  comment.autocomplete = 'off';
  label.control.replaceWith(comment);
  label.control = comment;
  const labelPart = make(doc, 'div', 'quick-log__part quick-log__wide');
  labelPart.append(label.wrap);
  const parts = { time, amount: amountPart, label: labelPart };
  const hidden = { time: own !== 'time', amount: own !== 'amount', label: false };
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
  const actions = make(doc, 'div', 'quick-log__actions');
  const log = buttonOf(doc, 'log', STRINGS.log, 'primary');
  const checkLog = buttonOf(doc, 'check-log', 'Check & Log', 'secondary');
  actions.append(checkLog, log);
  element.append(head, time, amountPart, labelPart, error, confirm, actions);

  if (goal.measure === 'amount' && goal.unit?.toLowerCase() === 'kcal' && foods.length) {
    const picker = make(doc, 'fieldset', 'quick-log__food');
    picker.append(make(doc, 'legend', '', 'From food'));
    const food = fieldOf(doc, 'food', 'Food', { name: 'food', type: 'text' });
    const list = make(doc, 'div', 'quick-log__food-options');
    list.id = `food-options-${Math.random().toString(36).slice(2)}`;
    list.setAttribute('role', 'listbox');
    list.hidden = true;
    food.control.setAttribute('role', 'combobox');
    food.control.setAttribute('aria-autocomplete', 'list');
    food.control.setAttribute('aria-controls', list.id);
    food.control.setAttribute('aria-expanded', 'false');
    const unitWrap = make(doc, 'label', 'quick-log__field');
    const unit = make(doc, 'select', 'field__control');
    unit.name = 'food-unit';
    unitWrap.append(make(doc, 'span', 'quick-log__label', 'Unit'), unit);
    const quantity = fieldOf(doc, 'quantity', 'Quantity', { name: 'quantity', type: 'text', inputMode: 'decimal', value: '1' });
    const quantityError = make(doc, 'p', 'field__error');
    quantityError.dataset.part = 'quantity-error';
    quantityError.setAttribute('role', 'status');
    const manage = make(doc, 'a', '', 'Manage foods');
    manage.href = '#/foods';
    manage.addEventListener('click', () => close('cancel'));
    picker.append(food.wrap, list, unitWrap, quantity.wrap, quantityError, manage);
    element.insertBefore(picker, time);
    let chosen = null;
    let typedLabel = false;
    let active = -1;
    label.control.addEventListener('input', () => {
      typedLabel = true;
    });

    function calculate() {
      const text = quantity.control.value.trim();
      const valid = /^\d+(\.\d{1,3})?$/.test(text) && Number(text) > 0;
      quantityError.textContent = valid ? '' : 'Enter a quantity above 0 with at most 3 decimals.';
      quantity.control.setAttribute('aria-invalid', String(!valid));
      if (!chosen || !valid) {
        amount.control.value = '';
        if (!typedLabel) {
          label.control.value = '';
        }
        return;
      }
      const selectedUnit = chosen.units[Number(unit.value)];
      amount.control.value = String(Math.round(Number(text) * selectedUnit.kcal * 1000) / 1000);
      if (!typedLabel) {
        label.control.value = `${text} × ${chosen.name} (${selectedUnit.name})`;
      }
      hidden.label = false;
      showParts();
    }
    function choose(entry) {
      chosen = entry.food;
      food.control.value = chosen.name;
      unit.replaceChildren();
      chosen.units.forEach((item, index) => {
        const option = make(doc, 'option', '', item.name);
        option.value = String(index);
        unit.append(option);
      });
      list.hidden = true;
      food.control.setAttribute('aria-expanded', 'false');
      food.control.removeAttribute('aria-activedescendant');
      calculate();
    }
    function showOptions() {
      const matches = foods.filter((entry) => foldText(entry.food.name).includes(foldText(food.control.value.trim())));
      list.replaceChildren();
      active = -1;
      matches.forEach((entry, index) => {
        const option = make(doc, 'div', 'quick-log__food-option', entry.food.name);
        option.id = `${list.id}-${index}`;
        option.setAttribute('role', 'option');
        option.addEventListener('click', () => choose(entry));
        list.append(option);
      });
      list.hidden = matches.length === 0;
      food.control.setAttribute('aria-expanded', String(!list.hidden));
    }
    food.control.addEventListener('focus', showOptions);
    food.control.addEventListener('input', () => {
      chosen = null; unit.replaceChildren(); calculate(); showOptions();
    });
    food.control.addEventListener('keydown', (event) => {
      const options = [...list.children];
      if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
        event.preventDefault();
        if (list.hidden) {
          showOptions();
        }
        const choices = [...list.children];
        if (!choices.length) {
          return;
        }
        active = event.key === 'ArrowDown' ? (active + 1) % choices.length : (active <= 0 ? choices.length - 1 : active - 1);
        choices.forEach((option, index) => option.setAttribute('aria-selected', String(index === active)));
        food.control.setAttribute('aria-activedescendant', choices[active].id);
      }
      else if (event.key === 'Enter' && !list.hidden && active >= 0) {
        event.preventDefault();
        event.stopPropagation();
        options[active].click();
      }
      else if (event.key === 'Escape' && !list.hidden) {
        event.stopPropagation();
        list.hidden = true;
        food.control.setAttribute('aria-expanded', 'false');
      }
    });
    unit.addEventListener('change', calculate);
    quantity.control.addEventListener('input', calculate);
    element.addEventListener('submit', (event) => {
      if (chosen && quantityError.textContent) {
        event.stopImmediatePropagation(); event.preventDefault();
      }
    }, true);
    log.addEventListener('click', (event) => {
      if (chosen && quantityError.textContent) {
        event.stopPropagation();
      }
    });
  }

  /** True while a posted entry awaits the store, so no path posts a second one. */
  let pending = false;

  /** Show or hide each part by its state. */
  function showParts() {
    for (const [name, part] of Object.entries(parts)) {
      part.hidden = hidden[name];
    }
  }
  showParts();

  /** Take the question about a long duration away, and the entry it asked about; the buttons of the form return. */
  function endQuestion() {
    delete element.dataset.pending;
    confirm.hidden = true;
    actions.hidden = false;
  }

  /**
   * Show an error under the fields, or clear it.
   * @param {string} text the message, empty for none
   */
  function fail(text) {
    error.textContent = text;
  }

  /**
   * Post an entry and close the form once stored; a refused entry stays in the form with the store's message.
   * @param {object} entry the entry
   */
  async function post(entry) {
    if (pending) {
      return;
    }
    pending = true;
    endQuestion();
    log.disabled = true;
    checkLog.disabled = true;
    try {
      await submit(entry);
    }
    catch (problem) {
      pending = false;
      log.disabled = false;
      checkLog.disabled = false;
      if (problem?.name === 'ValidationError') {
        fail(problem.message);
        return;
      }
      close('failed');
      return;
    }
    close('logged');
  }

  /** Read the form, ask first for a very long duration, and post the entry. */
  function onLog(withCheck = false) {
    if (pending || element.querySelector('[data-part="quantity-error"]')?.textContent) {
      return;
    }
    fail('');
    // Each attempt replaces an open question, so Log anyway never posts values that changed since.
    endQuestion();
    const read = parseEntry({
      checked: withCheck,
      amount: hidden.amount ? '' : amount.control.value,
      hours: hidden.time ? '' : hours.control.value,
      minutes: hidden.time ? '' : minutes.control.value,
      label: hidden.label ? '' : label.control.value,
    }, labelMax());
    if (read.errors) {
      fail(read.errors.time ?? read.errors.amount ?? read.errors.label ?? read.errors.nothing);
      return;
    }
    if (read.seconds > CONFIRM_ABOVE_SECONDS) {
      question.textContent = STRINGS.ask(read.seconds);
      confirm.hidden = false;
      actions.hidden = true;
      element.dataset.pending = JSON.stringify(read.entry);
      anyway.focus();
      return;
    }
    post(read.entry);
  }

  element.addEventListener('click', (event) => {
    const action = event.target.closest?.('[data-action]')?.dataset.action;
    if (action === 'check-log') {
      onLog(true);
    }
    else if (action === 'log') {
      onLog();
    }
    else if (action === 'close') {
      close('cancel');
    }
    else if (action === 'change') {
      endQuestion();
      hours.control.focus();
    }
    else if (action === 'anyway' && element.dataset.pending) {
      post(JSON.parse(element.dataset.pending));
    }
  });
  element.addEventListener('submit', (event) => {
    event.preventDefault();
    onLog();
  });
  element.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      event.stopPropagation();
      close('cancel');
    }
    else if (event.key === 'Enter' && event.target.matches?.('input:not([type="checkbox"])')) {
      event.preventDefault();
      onLog();
    }
  });

  return {
    element,
    focus() {
      (own === 'time' ? hours.control : amount.control).focus();
    },
  };
}
