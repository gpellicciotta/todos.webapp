/**
 * Quick entry: the non-modal form under a task row that logs an entry dated now and lists the current period's entries (`TSK-21`, `TSK-24`).
 *
 * Built on the shared entry form (`entry-form.js`), it shows only the task's measure and Comment (no Check & Log,
 * When, or Count it). Log stays disabled until the required value is filled (Times always counts and is always valid)
 * and closes after Log with an Undo toast from its caller.
 * Reading prefills and selects the latest value. With `entry`, the top form edits that logged entry (for the Details toast).
 * Under the form, the current period's entries appear newest first under a period heading such as "This week · 1 of 3",
 * each with Edit (opening the shared form in place with Cancel and Save, posting a new log at the original time then undo-log)
 * and Remove (undoing with an Undo toast).
 * See docs/specs/ui-design.md, Quick Entry.
 */

import { isRecurring } from '../core/occurrences.js';
import { durationWords, entryWords, formatMeasure, progressOf } from '../core/progress.js';
import { make } from '../ui/dom.js';
import { CONFIRM_ABOVE_SECONDS, createEntryForm, parseEntry } from './entry-form.js';
import { entryItem, headEntryEdit, recordAuthor } from './records.js';

export { CONFIRM_ABOVE_SECONDS, parseEntry };

const ICONS = 'img/icons.svg';
const SVG = 'http://www.w3.org/2000/svg';

const STRINGS = Object.freeze({
  title: (description) => `Log for ${description}`,
  closeLabel: 'Close quick entry',
  closeTitle: 'Close',
  entriesFallback: 'Entries',
  entriesEmpty: 'No entries yet.',
  editLabel: (words) => `Edit ${words}`,
  removeLabel: (words) => `Remove ${words}`,
  editTitle: 'Edit',
  removeTitle: 'Remove',
  statusMoreOne: 'Date and Counts as one: in Status',
  statusMoreDone: 'Date and Counts as done: in Status',
});

const PERIOD_NAMES = Object.freeze({
  day: 'Today',
  week: 'This week',
  month: 'This month',
  year: 'This year',
});

/**
 * Create an SVG icon referencing the app sprite.
 * @param {Document} doc the document
 * @param {string} name symbol id in `img/icons.svg`
 * @returns {SVGSVGElement} the icon
 */
function iconOf(doc, name) {
  const icon = doc.createElementNS(SVG, 'svg');
  icon.setAttribute('class', 'icon');
  icon.setAttribute('aria-hidden', 'true');
  const symbol = doc.createElementNS(SVG, 'use');
  symbol.setAttribute('href', `${ICONS}#${name}`);
  icon.append(symbol);
  return icon;
}

/**
 * Create a borderless icon button for quick entry actions.
 * @param {Document} doc the document
 * @param {string} symbol sprite symbol id
 * @param {string} action `data-action` value
 * @param {string} label accessible label
 * @param {string} title tooltip text
 * @param {string} className extra class name
 * @returns {HTMLButtonElement} the button
 */
function iconAction(doc, symbol, action, label, title, className) {
  const button = make(doc, 'button', `icon-button ${className}`);
  button.type = 'button';
  button.dataset.action = action;
  button.setAttribute('aria-label', label);
  button.title = title;
  button.append(iconOf(doc, symbol));
  return button;
}

/**
 * Split the current period's entries heading into text segments, marking value+unit groups as unbroken (`nowrap`).
 * @param {object} occurrence the current occurrence
 * @param {object} rules the task's lifecycle rules
 * @param {string} [locale] number formatting locale
 * @returns {Array<{text: string, nowrap?: boolean}>} heading segments
 */
export function formatPeriodHeadingParts(occurrence, rules, locale = undefined) {
  const period = isRecurring(rules) && (rules['recurrence-interval'] ?? 1) === 1
    ? (PERIOD_NAMES[rules['recurrence-unit']] ?? 'This period')
    : 'This period';
  const p = progressOf(occurrence, rules);
  const max = p.direction === 'at-most' ? 'max ' : '';
  const parts = [{ text: period, nowrap: true }, { text: ' · ' }];
  if (p.measure === 'checks') {
    parts.push({ text: String(p.value ?? 0), nowrap: true }, { text: ' of ' }, { text: `${max}${p.target}`, nowrap: true });
  }
  else if (p.measure === 'time') {
    parts.push(
      { text: formatMeasure('time', p.value ?? 0, null, locale), nowrap: true },
      { text: ' of ' },
      { text: `${max}${formatMeasure('time', p.target, null, locale)}`, nowrap: true },
    );
  }
  else if (p.measure === 'reading') {
    const bound = `${p.direction === 'at-most' ? 'max ' : 'min '}${formatMeasure('reading', p.target, p.value === null ? p.unit : null, locale)}`;
    if (p.value === null) {
      parts.push({ text: 'no value yet, ' }, { text: bound, nowrap: true });
    }
    else {
      parts.push(
        { text: 'latest ' },
        { text: formatMeasure('reading', p.value, p.unit, locale), nowrap: true },
        { text: ', ' },
        { text: bound, nowrap: true },
      );
    }
  }
  else {
    parts.push(
      { text: formatMeasure('amount', p.value ?? 0, null, locale), nowrap: true },
      { text: ' of ' },
      { text: `${max}${formatMeasure('amount', p.target, p.unit, locale)}`, nowrap: true },
    );
  }
  return parts;
}

/**
 * Format the heading of the current period's entries section, such as "This week · 2 h 50 min of 3 h 20 min".
 * @param {object} occurrence the current occurrence
 * @param {object} rules the task's lifecycle rules
 * @param {string} [locale] number formatting locale
 * @returns {string} the period heading
 */
export function formatPeriodHeading(occurrence, rules, locale = undefined) {
  return formatPeriodHeadingParts(occurrence, rules, locale).map((part) => part.text).join('');
}

/**
 * Format the visual value of an entry row (with `✓` for Times checks).
 * @param {object} entry the log event
 * @param {{measure: string, unit?: string|null}} goal goal measure and unit
 * @param {string} [locale] number formatting locale
 * @returns {string} display value
 */
function formatEntryValue(entry, goal, locale = undefined) {
  if (goal.measure === 'checks') {
    const parts = [];
    if (entry.checked) {
      parts.push('✓');
    }
    if (typeof entry['time-spent-seconds'] === 'number' && entry['time-spent-seconds'] > 0) {
      parts.push(durationWords(entry['time-spent-seconds']));
    }
    return parts.join(' ') || '✓';
  }
  return entryWords(entry, goal, locale);
}

/**
 * Sort entries newest first by `creation-time`, breaking ties deterministically by id.
 * @param {object[]} list raw entries
 * @returns {object[]} sorted copy
 */
function sortNewestFirst(list) {
  return [...list].sort((a, b) => Date.parse(b['creation-time']) - Date.parse(a['creation-time']) || (a.id < b.id ? 1 : -1));
}

/**
 * Create the quick entry panel under a task row.
 * @param {object} options configuration
 * @param {Document} [options.document] the document
 * @param {string} options.description task description for the heading
 * @param {{measure: string, unit?: string|null, target?: number, direction?: string}} options.goal goal metadata
 * @param {object|null} [options.entry] logged entry to edit in the top form (from the Details toast)
 * @param {object[]} [options.foods] food catalogue entries for kcal goals
 * @param {boolean} [options.foodCatalogue] whether the opt-in food catalogue is enabled
 * @param {number|null} [options.latestReading] latest reading value to prefill for Reading goals
 * @param {object[]|null} [options.entries] live entries of the current period
 * @param {string} [options.periodTitle] heading of the current period entries block
 * @param {string} [options.timeStyle] how entry times read for the current period: clock, weekday, day, date, or full (see `periodDays`)
 * @param {object} [options.dayOptions] options passed to `recordTime`
 * @param {boolean} [options.shared] whether the task belongs to any shared list (shows entry authors)
 * @param {string|number|null} [options.userId] signed-in user id for `recordAuthor`
 * @param {() => number} [options.labelMax] active server comment limit
 * @param {(entry: object) => Promise<unknown>} options.submit posts the new (or Details-edited) entry
 * @param {(entry: object) => Promise<unknown>} [options.onRemove] removes a period entry with Undo
 * @param {(entry: object, next: object) => Promise<unknown>} [options.onEditSave] saves an inline-edited entry (T0382)
 * @param {(reason: 'logged'|'cancel'|'failed') => void} options.close closes quick entry
 * @returns {{element: HTMLFormElement, focus: () => void, update: (state: object) => void}} quick entry handle
 */
export function createQuickLog({
  document: doc = globalThis.document,
  description,
  goal,
  entry = null,
  foods = [],
  foodCatalogue = false,
  latestReading = null,
  entries = null,
  periodTitle = '',
  timeStyle = 'clock',
  dayOptions = {},
  shared = false,
  userId = null,
  labelMax,
  submit,
  onRemove,
  onEditSave,
  close,
}) {
  const element = make(doc, 'form', 'quick-log');
  element.setAttribute('role', 'group');
  element.setAttribute('aria-label', STRINGS.title(description));
  element.noValidate = true;
  if (entry?.id) {
    element.dataset.entryId = entry.id;
  }

  const head = make(doc, 'div', 'quick-log__head');
  const title = make(doc, 'p', 'quick-log__title', STRINGS.title(description));
  const closeButton = iconAction(doc, 'close', 'close', STRINGS.closeLabel, STRINGS.closeTitle, 'quick-log__close');
  head.append(title, closeButton);

  const topForm = createEntryForm({
    document: doc,
    goal,
    mode: entry ? 'edit' : 'add',
    entry,
    foods,
    foodCatalogue,
    latestReading,
    labelMax,
    submit: async (nextEntry) => {
      await submit(nextEntry);
      close('logged');
    },
    onCancel: () => close('cancel'),
    onFailed: () => close('failed'),
  });

  const entriesSection = make(doc, 'div', 'qe-entries');
  const entriesTitle = make(doc, 'p', 'qe-entries__title');
  const entriesEmpty = make(doc, 'p', 'qe-hint', STRINGS.entriesEmpty);
  const entriesList = make(doc, 'ul', 'entries');
  entriesSection.append(entriesTitle, entriesEmpty, entriesList);

  element.append(head, topForm.element, entriesSection);

  let currentEntries = Array.isArray(entries) ? sortNewestFirst(entries) : [];
  let currentTitle = periodTitle;
  let currentTimeStyle = timeStyle;
  let currentDayOptions = dayOptions;
  let currentShared = Boolean(shared);
  let currentUserId = userId;
  let editingId = null;
  let editController = null;
  let pendingFocusEntryId = null;

  const statusMore = goal.measure === 'checks' && (goal.direction ?? 'at-least') === 'at-least' && (goal.target ?? 1) <= 1
    ? STRINGS.statusMoreDone
    : STRINGS.statusMoreOne;

  /**
   * Focus the Edit button of a specific entry when present in the list, clearing any pending target.
   * @param {string|null} targetId entry identifier
   * @returns {boolean} true when focus moved to that entry's Edit button
   */
  function focusEntryEdit(targetId) {
    const targetBtn = targetId ? entriesList.querySelector(`.entry[data-entry="${targetId}"] .entry__edit`) : null;
    if (targetBtn) {
      pendingFocusEntryId = null;
      targetBtn.focus();
      return true;
    }
    return false;
  }

  /**
   * Close an open inline edit row and optionally return focus to its (or its replacement's) Edit button.
   * @param {boolean} [restoreFocus] whether to focus the entry's Edit button
   * @param {string|null} [focusId] replacement entry id to focus after a save
   */
  function closeInlineEdit(restoreFocus = false, focusId = null) {
    const id = editingId;
    if (id || editController) {
      editController?.form.destroy();
      editController = null;
      editingId = null;
      drawEntries();
    }
    if (!restoreFocus) {
      pendingFocusEntryId = null;
      return;
    }
    const targetId = focusId ?? id;
    if (focusEntryEdit(targetId)) {
      return;
    }
    if (focusId) {
      pendingFocusEntryId = focusId;
    }
    else {
      pendingFocusEntryId = null;
      (entriesList.querySelector('.entry__edit') ?? topForm).focus();
    }
  }

  /** Render the current period's entries section (or hide it when neither title nor entries were given). */
  function drawEntries() {
    const focusedEntry = entriesList.contains(doc.activeElement)
      ? {
        id: doc.activeElement.closest?.('li.entry')?.dataset.entry ?? null,
        action: doc.activeElement.closest?.('[data-action]')?.dataset.action ?? null,
      }
      : null;
    const hasTitle = Array.isArray(currentTitle) ? currentTitle.length > 0 : Boolean(currentTitle);
    const showSection = hasTitle || currentEntries.length > 0;
    entriesSection.hidden = !showSection;
    if (!showSection) {
      return;
    }
    if (Array.isArray(currentTitle) && currentTitle.length > 0) {
      entriesTitle.replaceChildren(...currentTitle.map((part) => (part.nowrap
        ? make(doc, 'span', 'qe-entries__group', part.text)
        : doc.createTextNode(part.text))));
    }
    else {
      entriesTitle.textContent = (typeof currentTitle === 'string' && currentTitle) || STRINGS.entriesFallback;
    }
    entriesEmpty.hidden = currentEntries.length > 0;
    entriesList.hidden = currentEntries.length === 0;
    if (editingId && !currentEntries.some((item) => item.id === editingId)) {
      editController?.form.destroy();
      editController = null;
      editingId = null;
    }
    let pendingFocus = null;
    entriesList.replaceChildren(...currentEntries.map((item) => {
      if (item.id === editingId) {
        if (editController?.id === item.id) {
          return editController.li;
        }
        editController?.form.destroy();
        const li = make(doc, 'li', 'entry entry--editing');
        li.dataset.entry = item.id;
        const wrap = make(doc, 'div', 'entry-edit qe-edit');
        const editForm = createEntryForm({
          document: doc,
          goal,
          mode: 'edit',
          entry: item,
          foods,
          foodCatalogue,
          labelMax,
          readOnly: !onEditSave,
          submit: async (nextEntry) => {
            if (!onEditSave) {
              return;
            }
            const created = await onEditSave(item, nextEntry);
            const nextId = created?.id ?? null;
            if (created && currentEntries.some((candidate) => candidate.id === item.id)) {
              currentEntries = sortNewestFirst([...currentEntries.filter((candidate) => candidate.id !== item.id), created]);
            }
            closeInlineEdit(true, nextId);
          },
          onCancel: () => closeInlineEdit(true),
        });
        headEntryEdit(doc, wrap, () => closeInlineEdit(true));
        wrap.append(editForm.element, make(doc, 'p', 'qe-hint qe-edit__more', statusMore));
        li.append(wrap);
        editController = { id: item.id, form: editForm, li };
        pendingFocus = editForm;
        return li;
      }
      const words = entryWords(item, goal, currentDayOptions.locale);
      const editBtn = iconAction(doc, 'edit', 'edit-entry', STRINGS.editLabel(words), STRINGS.editTitle, 'entry__edit');
      const removeBtn = iconAction(doc, 'close', 'remove-entry', STRINGS.removeLabel(words), STRINGS.removeTitle, 'entry__remove');
      return entryItem(doc, {
        id: item.id,
        time: item['creation-time'],
        who: currentShared ? recordAuthor(item, currentUserId) : '',
        text: formatEntryValue(item, goal, currentDayOptions.locale),
        comment: item.label,
        style: currentTimeStyle,
        options: currentDayOptions,
        actions: [editBtn, removeBtn],
      });
    }));
    if (pendingFocus) {
      pendingFocus.focus();
    }
    else if (pendingFocusEntryId) {
      focusEntryEdit(pendingFocusEntryId);
    }
    else if (focusedEntry?.id && focusedEntry.action && !entriesList.contains(doc.activeElement)) {
      entriesList.querySelector(`.entry[data-entry="${focusedEntry.id}"] [data-action="${focusedEntry.action}"]`)?.focus();
    }
  }
  drawEntries();

  element.addEventListener('click', (event) => {
    const button = event.target.closest?.('[data-action]');
    const action = button?.dataset.action;
    if (action === 'close') {
      pendingFocusEntryId = null;
      close('cancel');
    }
    else if (action === 'edit-entry') {
      const id = button.closest('li.entry')?.dataset.entry;
      if (id) {
        pendingFocusEntryId = null;
        editingId = id;
        drawEntries();
      }
    }
    else if (action === 'remove-entry' && onRemove) {
      pendingFocusEntryId = null;
      const li = button.closest('li.entry');
      const item = currentEntries.find((candidate) => candidate.id === li?.dataset.entry);
      if (!item || button.disabled) {
        return;
      }
      const hadFocus = li.contains(doc.activeElement);
      button.disabled = true;
      Promise.resolve(onRemove(item)).then(() => {
        if (currentEntries.some((candidate) => candidate.id === item.id)) {
          currentEntries = currentEntries.filter((candidate) => candidate.id !== item.id);
          drawEntries();
        }
        if (hadFocus && !element.contains(doc.activeElement)) {
          const nextRemove = entriesList.querySelector('.entry__remove');
          if (nextRemove) {
            nextRemove.focus();
          }
          else {
            topForm.focus();
          }
        }
      }, () => {
        button.disabled = false;
      });
    }
  });

  element.addEventListener('submit', (event) => {
    event.preventDefault();
    topForm.submit();
  });

  element.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      event.stopPropagation();
      close('cancel');
    }
  });

  return {
    element,
    focus() {
      topForm.focus();
    },
    update({ entries: nextEntries, periodTitle: nextTitle, timeStyle: nextTimeStyle, dayOptions: nextDayOptions, shared: nextShared, userId: nextUserId } = {}) {
      if (Array.isArray(nextEntries)) {
        currentEntries = sortNewestFirst(nextEntries);
      }
      if (typeof nextTitle === 'string' || Array.isArray(nextTitle)) {
        currentTitle = nextTitle;
      }
      if (typeof nextTimeStyle === 'string') {
        currentTimeStyle = nextTimeStyle;
      }
      if (nextDayOptions) {
        currentDayOptions = nextDayOptions;
      }
      if (typeof nextShared === 'boolean') {
        currentShared = nextShared;
      }
      if (nextUserId !== undefined) {
        currentUserId = nextUserId;
      }
      drawEntries();
    },
  };
}
