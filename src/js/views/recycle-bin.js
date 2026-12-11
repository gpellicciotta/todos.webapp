/**
 * Recycle bin screen: deleted lists and tasks with their deletion time and days left (`BIN-1`).
 *
 * Each row offers Restore and Delete permanently (`BIN-2`, `BIN-4`).
 * Delete permanently asks in the row first, with Keep and Delete; Escape or Keep closes the question.
 * Restoring brings back every membership (`BIN-3`) and shows a toast whose Open action goes to the item.
 * Empty recycle bin is the item of the Recycle bin actions menu in the top bar (`BIN-7`), which shows while the bin has entries:
 * it asks in place first, with the count; focus goes to Keep, and Keep or Escape closes the question and returns focus to the menu button.
 * A find field and an All, Lists, Tasks choice filter the rows (`BIN-8`); an info line counts the matches and offers Reset.
 * While the filter narrows the bin, Restore {n} and Delete {n} permanently fill the toolbar (`BIN-9`):
 * restoring acts at once, deleting asks in place first, and each runs as one store call.
 * A checkbox on each row and Select all choose rows for the bulk bar (`BIN-10`): Restore {n} and Delete {n} permanently
 * then count the selection instead, with the same behavior; shift-click on a row's checkbox target selects a range, and the selection keeps to the shown rows.
 * A task row also shows its status and the lists it was in (`BIN-11`).
 * The text applies after typing pauses (`TEC-16`), the type at once, and both last for the session.
 * Days count calendar days in the device timezone (`TEC-14`); the screen renders again after every store change.
 */

import { FIND_MAX_LENGTH, foldText } from '../core/list-find.js';
import { attachMenu } from '../../vendor/design/js/menu.js';
import { RETENTION_DAYS } from '../store/bin.js';
import { formatRoute } from '../ui/router.js';
import { spriteIcon, STATUS_LABELS } from './task-list.js';
import { make } from '../ui/dom.js';
import { bone, textBone } from '../ui/skeleton.js';
import { attachViewActions } from '../ui/view-actions.js';

const DAY_MS = 86_400_000;
const REDRAW_MS = 60_000;
const FIND_DELAY_MS = 150;
const relative = new Intl.RelativeTimeFormat('en', { numeric: 'auto' });

/** The filter of the session: it outlives the screen, so leaving and returning keeps it. */
const sessionFilter = { text: '', type: 'all' };
/** The selected entry keys of the session, kept like the filter. */
const sessionSelection = new Set();
/** The most list names a task row names before "+n more". */
const LISTS_SHOWN = 3;

/**
 * Describe a count with its noun, or nothing for zero.
 * @param {number} n the count
 * @param {string} noun the singular noun
 * @returns {string} such as "1 list" or "2 tasks", or an empty string
 */
function count(n, noun) {
  return n === 0 ? '' : `${n} ${noun}${n === 1 ? '' : 's'}`;
}

/**
 * Describe lists and tasks together.
 * @param {number} lists the number of lists
 * @param {number} tasks the number of tasks
 * @returns {string} such as "1 list and 2 tasks"
 */
function summarize(lists, tasks) {
  return [count(lists, 'list'), count(tasks, 'task')].filter(Boolean).join(' and ');
}

/** Screen strings, for the strings module of TEC-13 to absorb. */
const STRINGS = Object.freeze({
  label: 'Deleted lists and tasks',
  note: `Deleted items stay here for ${RETENTION_DAYS} days.`,
  emptyTitle: 'The recycle bin is empty.',
  types: Object.freeze({ list: 'List', task: 'Task' }),
  restore: 'Restore',
  purge: 'Delete permanently',
  question: 'Delete forever?',
  keep: 'Keep',
  confirm: 'Delete',
  findLabel: 'Find in the recycle bin',
  typeLabel: 'Show',
  typeChoices: Object.freeze([['all', 'All'], ['list', 'Lists'], ['task', 'Tasks']]),
  reset: 'Reset',
  entries: (shown, total) => `${shown === total ? '' : `${shown} of `}${total} ${total === 1 && shown === total ? 'entry' : 'entries'}`,
  noMatch: (text) => `Nothing in the recycle bin matches "${text}".`,
  noType: Object.freeze({ list: 'No deleted lists.', task: 'No deleted tasks.' }),
  emptyBin: 'Empty recycle bin',
  actions: 'Recycle bin actions',
  selectAll: 'Select all',
  selectRow: (name) => `Select ${name}`,
  selected: (n) => `${n} selected`,
  restoreSelected: (n) => `Restore ${n}`,
  deleteSelected: (n) => `Delete ${n} permanently`,
  selectionGroup: 'Delete the selection permanently',
  restoreSelectedFailed: 'The selected entries could not be restored.',
  deleteSelectedFailed: 'The selected entries could not be deleted.',
  inLists: 'In: ',
  noList: 'In no list',
  more: (n) => `+${n} more`,
  inBin: 'In the recycle bin',
  emptyQuestion: (lists, tasks) => `Permanently delete ${summarize(lists, tasks)}? This cannot be undone.`,
  confirmAll: 'Delete all',
  emptied: 'Recycle bin emptied.',
  restoreMatches: (n) => `Restore ${n}`,
  deleteMatches: (n) => `Delete ${n} permanently`,
  matchQuestion: (lists, tasks) => `Permanently delete ${summarize(lists, tasks)} that match? This cannot be undone.`,
  matchGroup: 'Delete the matches permanently',
  restoredMany: (lists, tasks) => `Restored ${summarize(lists, tasks)}.`,
  deletedMany: (lists, tasks) => `Deleted ${summarize(lists, tasks)} permanently.`,
  notRestored: (n) => `${n} could no longer be restored.`,
  restoreMatchesFailed: 'The matching entries could not be restored.',
  deleteMatchesFailed: 'The matching entries could not be deleted.',
  emptyFailed: 'The recycle bin could not be emptied.',
  open: 'Open',
  lastDay: 'last day',
  restored: (name) => `Restored "${name}".`,
  expired: (name) => `"${name}" was deleted more than ${RETENTION_DAYS} days ago and can no longer be restored.`,
  restoreFailed: (name) => `"${name}" could not be restored.`,
  purgeFailed: (name) => `"${name}" could not be deleted.`,
});

/**
 * Count the calendar days between two times in the device timezone.
 * @param {Date} from the earlier time
 * @param {Date} to the later time
 * @returns {number} whole days between their local dates
 */
function calendarDays(from, to) {
  const day = (date) => Date.UTC(date.getFullYear(), date.getMonth(), date.getDate());
  return Math.round((day(to) - day(from)) / DAY_MS);
}

/**
 * Describe when a bin entry was deleted and how long it stays, such as "Deleted 5 days ago · 25 days left".
 * @param {{'deletion-time': string, 'purge-time': string}} entry the bin entry
 * @param {Date} now the current time
 * @returns {string} the description
 */
export function describeDeletion(entry, now) {
  const ago = Math.max(0, calendarDays(new Date(entry['deletion-time']), now));
  // Days left count to the exact purge time, which a daylight saving change can move to another local date.
  const left = calendarDays(now, new Date(entry['purge-time']));
  const remaining = left <= 0 ? STRINGS.lastDay : `${left} ${left === 1 ? 'day' : 'days'} left`;
  return `Deleted ${relative.format(-ago, 'day')} · ${remaining}`;
}

/**
 * Return the name of a bin entry: a list's name or a task's description.
 * @param {object} entry the bin entry
 * @returns {string} the name
 */
function nameOf(entry) {
  return entry.type === 'list' ? entry.name : entry.description;
}

/**
 * Create a button.
 * @param {Document} doc the document
 * @param {string} className the class
 * @param {string} text the visible label
 * @param {string} [role] the `data-role` that names it across renders
 * @returns {HTMLButtonElement} the button
 */
function button(doc, className, text, role) {
  const element = make(doc, 'button', className, text);
  element.type = 'button';
  if (role) {
    element.dataset.role = role;
  }
  return element;
}

/**
 * Mount the Recycle bin screen into its view element.
 * @param {HTMLElement} view the `[data-view="bin"]` element
 * @param {object} options screen options
 * @param {object} options.store the store facade
 * @param {{show: Function}} options.toaster the toaster
 * @param {(hash: string) => void} [options.navigate] opens a route, setting the location hash by default
 * @param {HTMLElement|null} [options.actionsSlot] the top bar slot of the view actions button, which holds Empty recycle bin
 * @param {() => Date} [options.now] the clock
 * @param {{text: string, type: string}} [options.filter] the filter state, the session's by default
 * @param {Set<string>} [options.selection] the keys of the selected entries, the session's by default
 * @returns {{update: () => void, idle: () => Promise<void>, destroy: () => void}} the screen
 */
/**
 * Build the frame of the Recycle bin's loading skeleton: the find row, the count, the note, and Select all.
 * Each placeholder takes the room of the part it stands for, so the first placeholder row lands on the first real row.
 * @param {Document} doc the document
 * @returns {{root: HTMLElement, rows: HTMLElement}} the frame, and the element that takes the placeholder rows
 */
export function binSkeleton(doc) {
  const root = bone(doc, 'div', 'bin');
  const find = bone(doc, 'div', 'bin__find', ['skeleton__block bin__field', 'skeleton__block skeleton__block--segmented']);
  const info = bone(doc, 'p', 'bin__info');
  info.append(textBone(doc, STRINGS.entries(1, 1)));
  find.append(info);
  const note = bone(doc, 'p', 'bin__note');
  note.append(textBone(doc, STRINGS.note));
  root.append(find, note, bone(doc, 'div', 'bin__bulk', ['skeleton__block skeleton__block--select']));
  return { root, rows: root };
}

export function mountRecycleBin(view, {
  store, toaster, actionsSlot = null, navigate = (hash) => {
    view.ownerDocument.defaultView.location.hash = hash;
  }, now = () => new Date(), filter = sessionFilter, selection = sessionSelection,
}) {
  const doc = view.ownerDocument;
  let entries = [];
  let listsOfTask = new Map();
  let anchor = null;
  let askingMode = null;
  let shown = [];
  let findTimer = null;
  let asking = null;
  let askingAll = false;
  let emptying = false;
  let pending = null;
  let shownDay = null;

  const root = make(doc, 'div', 'bin');
  const header = make(doc, 'div', 'view-header');
  const more = make(doc, 'button', 'icon-button view-header__more');
  more.type = 'button';
  const menu = make(doc, 'div', 'menu');
  menu.id = 'recycle-bin-actions';
  menu.hidden = true;
  const emptyItem = make(doc, 'button', 'menu__item', STRINGS.emptyBin);
  emptyItem.type = 'button';
  emptyItem.setAttribute('role', 'menuitem');
  emptyItem.dataset.role = 'empty-bin';
  menu.append(emptyItem);
  header.append(more, menu);
  const menuBehavior = attachMenu(more, menu, { align: 'end', onSelect: () => askAll(true, 'all') });
  const actions = attachViewActions(actionsSlot, {
    header, more, menu, headerLabel: STRINGS.actions, slotLabel: () => STRINGS.actions, close: () => menuBehavior.close(),
  });
  const note = make(doc, 'p', 'bin__note', STRINGS.note);
  const list = make(doc, 'ul', 'bin__list');
  list.setAttribute('aria-label', STRINGS.label);
  const empty = make(doc, 'div', 'empty-state');
  const emptyTitle = make(doc, 'p', 'empty-state__title', STRINGS.emptyTitle);
  emptyTitle.tabIndex = -1;
  empty.append(spriteIcon(doc, 'bin', 'icon empty-state__icon'), emptyTitle, make(doc, 'p', 'empty-state__text', STRINGS.note));
  const toolbar = make(doc, 'div', 'bin__toolbar');
  const find = make(doc, 'div', 'bin__find');
  const input = make(doc, 'input', 'field__control bin__field');
  Object.assign(input, {
    type: 'text', maxLength: FIND_MAX_LENGTH, placeholder: STRINGS.findLabel, autocomplete: 'off', spellcheck: false, value: filter.text,
  });
  input.dataset.role = 'find';
  input.dataset.shortcut = 'search';
  input.setAttribute('aria-label', STRINGS.findLabel);
  const choice = make(doc, 'fieldset', 'segmented bin__type');
  const choices = make(doc, 'div', 'segmented__options');
  choice.append(make(doc, 'legend', 'visually-hidden', STRINGS.typeLabel), choices);
  const radios = STRINGS.typeChoices.map(([value, label]) => {
    const option = make(doc, 'label', 'segmented__option');
    const radio = doc.createElement('input');
    Object.assign(radio, { type: 'radio', name: 'bin-type', value, checked: value === filter.type });
    radio.addEventListener('change', () => {
      filter.type = value;
      applyFilter();
    });
    option.append(radio, doc.createTextNode(label));
    choices.append(option);
    return radio;
  });
  const info = make(doc, 'p', 'bin__info');
  info.setAttribute('role', 'status');
  info.setAttribute('aria-live', 'polite');
  const infoText = make(doc, 'span', 'bin__info-text');
  const resetButton = button(doc, 'link-button bin__reset', STRINGS.reset, 'reset-find');
  info.append(infoText, resetButton);
  find.append(input, choice, info);
  const noMatch = make(doc, 'p', 'bin__nomatch');
  const bulk = make(doc, 'div', 'bin__bulk');
  const selectAllRow = make(doc, 'label', 'selection__row bin__select-all');
  const selectAll = doc.createElement('input');
  Object.assign(selectAll, { type: 'checkbox', className: 'selection__control' });
  selectAll.dataset.role = 'select-all';
  selectAllRow.append(selectAll, doc.createTextNode(STRINGS.selectAll));
  const selectedCount = make(doc, 'p', 'selection__count bin__selected');
  selectedCount.setAttribute('role', 'status');
  selectedCount.setAttribute('aria-live', 'polite');
  bulk.append(selectAllRow, selectedCount);
  root.append(header, toolbar, find, note, bulk, list, noMatch, empty);
  // Everything shows with the first read of the bin, so no note or empty state precedes the entries.
  for (const part of [toolbar, find, note, bulk, list, noMatch, empty, more]) {
    part.hidden = true;
  }
  actions.setVisible(false);
  view.replaceChildren(root);

  /**
   * Return the key of a bin entry, unique across lists and tasks.
   * @param {object} entry the bin entry
   * @returns {string} the key
   */
  const keyOf = (entry) => `${entry.type}:${entry.id}`;

  /**
   * Move focus to a control of the row at an index, or to the empty bin text.
   * @param {number} index the row index
   * @param {string} role the `data-role` of the control
   */
  function focusRow(index, role) {
    const rows = [...list.children];
    const row = rows[Math.min(index, rows.length - 1)];
    (row?.querySelector(`[data-role="${role}"]`) ?? row?.querySelector('[data-role="restore"]') ?? emptyTitle).focus();
  }

  /**
   * Run a bin action and report a failure in a toast.
   * @param {object} entry the bin entry
   * @param {() => Promise<void>} action the store call
   * @param {(name: string) => string} failure the failure message
   * @returns {Promise<boolean>} true when the action succeeded
   */
  async function attempt(entry, action, failure) {
    try {
      await action();
      return true;
    }
    catch (error) {
      console.error('Recycle bin action failed:', error);
      toaster.show(error?.code === 'expired' ? STRINGS.expired(nameOf(entry)) : failure(nameOf(entry)));
      return false;
    }
  }

  /**
   * Restore an entry with its memberships, and offer to open it.
   * @param {object} entry the bin entry
   * @returns {Promise<void>}
   */
  async function restore(entry) {
    const done = await attempt(entry, () => (entry.type === 'list' ? store.restoreList(entry.id) : store.restoreTask(entry.id)),
      STRINGS.restoreFailed);
    if (done) {
      const hash = entry.type === 'list' ? formatRoute('list', { listId: entry.id }) : formatRoute('task', { taskId: entry.id });
      toaster.show(STRINGS.restored(nameOf(entry)), { actionLabel: STRINGS.open, onAction: () => navigate(hash) });
    }
  }

  /**
   * Delete an entry for good, after the row's question; the question stays open when it fails.
   * The render after a delete drops the question with its row.
   * @param {object} entry the bin entry
   * @returns {Promise<void>}
   */
  async function purge(entry) {
    await attempt(entry, () => store.purgeForever(entry.type, entry.id), STRINGS.purgeFailed);
  }

  /** Tell whether the filter narrows the bin. */
  const isFiltered = () => filter.text.trim() !== '' || filter.type !== 'all';

  /**
   * Count the lists and tasks of some entries.
   * @param {{type: string}[]} items the entries
   * @returns {[number, number]} the lists and the tasks
   */
  function tally(items) {
    const lists = items.filter((item) => item.type === 'list').length;
    return [lists, items.length - lists];
  }

  /** Move focus to the find field, or to the empty bin text when the bin has no entries left. */
  function focusFind() {
    (find.hidden ? emptyTitle : input).focus();
  }

  /** Return the selected entries, in row order; the selection keeps to the shown rows. */
  const selectedEntries = () => shown.filter((entry) => selection.has(keyOf(entry)));

  /**
   * Tell what the toolbar acts on: the selection, the filter matches, or nothing.
   * @returns {'selected'|'matches'|'all'} the mode; `all` leaves the toolbar empty, as Empty recycle bin is a view action
   */
  function modeOf() {
    if (selection.size > 0) {
      return 'selected';
    }
    return isFiltered() ? 'matches' : 'all';
  }

  /** Restore the selected entries, or every entry that matches the filter, at once and report the result in a toast. */
  async function restoreMatches() {
    if (emptying) {
      return;
    }
    emptying = true;
    const selecting = modeOf() === 'selected';
    const targets = selecting ? selectedEntries() : shown;
    try {
      const { restored, skipped } = await store.restoreEntries(targets.map(({ type, id }) => ({ type, id })));
      targets.forEach((entry) => selection.delete(keyOf(entry)));
      const single = restored.length === 1 && skipped.length === 0 ? targets.find((entry) => keyOf(entry) === `${restored[0].type}:${restored[0].id}`) : null;
      if (single) {
        const hash = single.type === 'list' ? formatRoute('list', { listId: single.id }) : formatRoute('task', { taskId: single.id });
        toaster.show(STRINGS.restored(nameOf(single)), { actionLabel: STRINGS.open, onAction: () => navigate(hash) });
      }
      else {
        const text = restored.length > 0 ? STRINGS.restoredMany(...tally(restored)) : '';
        toaster.show([text, skipped.length > 0 ? STRINGS.notRestored(skipped.length) : ''].filter(Boolean).join(' '));
      }
      await refresh();
      focusFind();
    }
    catch (error) {
      console.error('Recycle bin action failed:', error);
      toaster.show(selecting ? STRINGS.restoreSelectedFailed : STRINGS.restoreMatchesFailed);
    }
    finally {
      emptying = false;
    }
  }

  /** Delete the selection, the matches of the filter, or the bin after the question; the question stays open when it fails. */
  async function confirmAll() {
    if (emptying) {
      return;
    }
    emptying = true;
    const mode = askingMode ?? modeOf();
    const matches = mode !== 'all';
    try {
      if (matches) {
        const targets = mode === 'selected' ? selectedEntries() : shown;
        const purged = await store.purgeEntries(targets.map(({ type, id }) => ({ type, id })));
        targets.forEach((entry) => selection.delete(keyOf(entry)));
        askingAll = false;
        toaster.show(STRINGS.deletedMany(...tally(purged)));
        await refresh();
        focusFind();
      }
      else {
        await store.emptyBin();
        askingAll = false;
        toaster.show(STRINGS.emptied);
      }
    }
    catch (error) {
      console.error('Recycle bin action failed:', error);
      toaster.show(!matches ? STRINGS.emptyFailed : mode === 'selected' ? STRINGS.deleteSelectedFailed : STRINGS.deleteMatchesFailed);
    }
    finally {
      emptying = false;
    }
  }
  /**
   * Open or close the question of a bulk delete or of Empty recycle bin, and move focus to the control that now matters:
   * Keep when it opens; the menu button, or the Delete button of the selection or matches, when it closes.
   * @param {boolean} open true to ask, false to close
   * @param {'selected'|'matches'|'all'} [mode] what the question is about, the toolbar's by default; `all` is the whole bin
   */
  function askAll(open, mode = modeOf()) {
    const closing = askingMode;
    askingAll = open;
    askingMode = open ? mode : null;
    renderToolbar();
    if (open) {
      toolbar.querySelector('[data-role="keep-all"]')?.focus();
    }
    else {
      (closing === 'all' ? more : toolbar.querySelector('[data-role="delete-matches"], [data-role="delete-selected"]'))?.focus();
    }
  }

  /** Render the toolbar: Restore and Delete for the selection or the matches, or the question; nothing otherwise. */
  function renderToolbar() {
    const focusedRole = toolbar.contains(doc.activeElement) ? doc.activeElement.dataset.role : null;
    try {
      drawToolbar();
    }
    finally {
      if (focusedRole) {
        (toolbar.querySelector(`[data-role="${focusedRole}"]:not([hidden])`) ?? toolbar.querySelector('button:not([hidden])') ?? emptyTitle).focus();
      }
    }
  }

  /** Draw the toolbar content for the current state. */
  function drawToolbar() {
    const mode = modeOf();
    const asked = askingAll ? askingMode : null;
    const targets = (asked ?? mode) === 'selected' ? selectedEntries() : (asked ?? mode) === 'matches' ? shown : entries;
    // A question about the selection or the matches ends with its target; the one about the whole bin ends when the bin empties.
    if (askingAll && (targets.length === 0 || (asked !== 'all' && asked !== mode))) {
      askingAll = false;
      askingMode = null;
    }
    if (!askingAll) {
      const buttons = mode === 'all' ? [] : bulkButtons(mode, mode === 'selected' ? selectedEntries().length : shown.length);
      toolbar.replaceChildren(...buttons);
      toolbar.hidden = buttons.length === 0;
      return;
    }
    const [lists, tasks] = tally(targets);
    const group = make(doc, 'div', 'inline-confirm bin__confirm');
    group.setAttribute('role', 'group');
    group.setAttribute('aria-label', asked === 'selected' ? STRINGS.selectionGroup : asked === 'matches' ? STRINGS.matchGroup : STRINGS.emptyBin);
    const buttonsGroup = make(doc, 'div', 'inline-confirm__actions');
    const keep = button(doc, 'button button--secondary', STRINGS.keep, 'keep-all');
    const confirm = button(doc, 'button button--danger', STRINGS.confirmAll, 'confirm-all');
    keep.addEventListener('click', () => askAll(false));
    confirm.addEventListener('click', confirmAll);
    group.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        event.stopPropagation();
        askAll(false);
      }
    });
    buttonsGroup.append(keep, confirm);
    const text = make(doc, 'p', 'inline-confirm__text', (asked === 'matches' ? STRINGS.matchQuestion : STRINGS.emptyQuestion)(lists, tasks));
    text.id = 'bin-empty-question';
    group.setAttribute('aria-describedby', text.id);
    group.append(text, buttonsGroup);
    toolbar.hidden = false;
    toolbar.replaceChildren(group);
  }

  /**
   * Create Restore {n} and Delete {n} permanently for the selection or the filter matches (`BIN-9`, `BIN-10`).
   * @param {'selected'|'matches'} mode what they act on
   * @param {number} total how many entries that is
   * @returns {HTMLButtonElement[]} the two buttons, or none without entries
   */
  function bulkButtons(mode, total) {
    if (total === 0) {
      return [];
    }
    const selecting = mode === 'selected';
    const restoreButton = button(doc, 'button button--secondary', (selecting ? STRINGS.restoreSelected : STRINGS.restoreMatches)(total),
      selecting ? 'restore-selected' : 'restore-matches');
    const deleteButton = button(doc, 'button button--secondary button--danger', (selecting ? STRINGS.deleteSelected : STRINGS.deleteMatches)(total),
      selecting ? 'delete-selected' : 'delete-matches');
    restoreButton.addEventListener('click', restoreMatches);
    deleteButton.addEventListener('click', () => askAll(true));
    return [restoreButton, deleteButton];
  }

  /**
   * Create the actions of a row: Restore and Delete permanently, or the in-row question.
   * @param {object} entry the bin entry
   * @returns {HTMLElement} the actions element
   */
  function actionsOf(entry) {
    const name = nameOf(entry);
    if (asking === keyOf(entry)) {
      const group = make(doc, 'div', 'inline-confirm bin-row__confirm');
      group.setAttribute('role', 'group');
      group.setAttribute('aria-label', `Delete ${name} permanently`);
      const actions = make(doc, 'div', 'inline-confirm__actions');
      const keep = button(doc, 'button button--secondary', STRINGS.keep, 'keep');
      const confirm = button(doc, 'button button--danger', STRINGS.confirm, 'confirm');
      keep.addEventListener('click', () => ask(null, 'purge'));
      confirm.addEventListener('click', () => purge(entry));
      group.addEventListener('keydown', (event) => {
        if (event.key === 'Escape') {
          event.preventDefault();
          event.stopPropagation();
          ask(null, 'purge');
        }
      });
      actions.append(keep, confirm);
      group.append(make(doc, 'p', 'inline-confirm__text', STRINGS.question), actions);
      return group;
    }
    if (selection.has(keyOf(entry))) {
      // The bulk bar acts on a selected row, so the row offers nothing that could differ from it.
      return null;
    }
    const actions = make(doc, 'div', 'bin-row__actions');
    const restoreButton = button(doc, 'button button--secondary', STRINGS.restore, 'restore');
    restoreButton.setAttribute('aria-label', `${STRINGS.restore} ${name}`);
    restoreButton.addEventListener('click', () => restore(entry));
    const purgeButton = button(doc, 'button button--secondary button--danger bin-row__purge', '', 'purge');
    purgeButton.setAttribute('aria-label', `Delete ${name} permanently`);
    purgeButton.append(spriteIcon(doc, 'close'), make(doc, 'span', 'bin-row__purge-label', STRINGS.purge));
    purgeButton.addEventListener('click', () => ask(keyOf(entry), 'keep'));
    actions.append(restoreButton, purgeButton);
    return actions;
  }

  /**
   * Open or close the in-row question, and move focus into the changed row.
   * @param {string|null} key the key of the entry to ask about, or null to close
   * @param {string} role the `data-role` that gets focus in that row
   */
  function ask(key, role) {
    const index = shown.findIndex((entry) => keyOf(entry) === (key ?? asking));
    asking = key;
    render();
    focusRow(index, role);
  }

  /**
   * Select or deselect a row from its checkbox; with Shift, every row between it and the last clicked row follows it.
   * @param {object} entry the bin entry of the row
   * @param {MouseEvent} event the click on its checkbox
   * @param {boolean} ranged true when Shift was held, on the box or on the label around it
   */
  function select(entry, event, ranged) {
    const on = event.target.checked;
    const from = ranged && anchor ? shown.findIndex((candidate) => keyOf(candidate) === anchor) : -1;
    const to = shown.indexOf(entry);
    const range = from < 0 ? [entry] : shown.slice(Math.min(from, to), Math.max(from, to) + 1);
    for (const member of range) {
      selection[on ? 'add' : 'delete'](keyOf(member));
    }
    anchor = keyOf(entry);
    askingAll = false;
    if (asking === keyOf(entry)) {
      asking = null;
    }
    render();
  }

  /**
   * Create the details line of a task row: its status, then the lists it was in, up to three by name (`BIN-11`).
   * @param {object} entry the bin entry of a task
   * @returns {HTMLElement} the line
   */
  function detailsOf(entry) {
    const line = make(doc, 'span', 'bin-row__details');
    const status = STATUS_LABELS[entry.status];
    const names = listsOfTask.get(entry.id) ?? [];
    line.append(doc.createTextNode(`${status ? `${status} · ` : ''}${names.length === 0 ? STRINGS.noList : STRINGS.inLists}`));
    names.slice(0, LISTS_SHOWN).forEach((item, index) => {
      const name = make(doc, 'span', 'bin-row__list');
      name.title = item.name;
      if (item.binned) {
        const mark = make(doc, 'span', 'bin-row__binned');
        mark.title = STRINGS.inBin;
        mark.setAttribute('role', 'img');
        mark.setAttribute('aria-label', STRINGS.inBin);
        mark.append(spriteIcon(doc, 'bin'));
        name.append(mark);
      }
      name.append(make(doc, 'span', 'bin-row__list-name', item.name));
      line.append(...(index > 0 ? [doc.createTextNode(', ')] : []), name);
    });
    if (names.length > LISTS_SHOWN) {
      line.append(doc.createTextNode(`, ${STRINGS.more(names.length - LISTS_SHOWN)}`));
    }
    return line;
  }

  /**
   * Group the memberships by task into the lists each task was in, by name; lists in the bin carry a mark.
   * @param {object[]} lists the lists outside the bin
   * @param {object[]} memberships the memberships
   * @returns {Map<string, {name: string, binned: boolean}[]>} the lists of each task
   */
  function groupLists(lists, memberships) {
    const known = new Map(lists.map((item) => [item.id, { name: item.name, binned: false }]));
    for (const item of entries.filter((candidate) => candidate.type === 'list')) {
      known.set(item.id, { name: item.name, binned: true });
    }
    const grouped = new Map();
    for (const member of memberships) {
      const item = known.get(member['list-id']);
      if (item) {
        grouped.set(member['task-id'], [...grouped.get(member['task-id']) ?? [], item]);
      }
    }
    for (const items of grouped.values()) {
      items.sort((a, b) => a.name.localeCompare(b.name, undefined, { sensitivity: 'base' }));
    }
    return grouped;
  }

  /** Render Select all, its tri-state, and the count of selected rows. */
  function renderSelection() {
    const picked = selectedEntries().length;
    bulk.hidden = shown.length === 0;
    selectAll.checked = picked > 0 && picked === shown.length;
    selectAll.indeterminate = picked > 0 && picked < shown.length;
    selectedCount.textContent = picked > 0 ? STRINGS.selected(picked) : '';
  }

  selectAll.addEventListener('click', () => {
    const everyone = shown.every((entry) => selection.has(keyOf(entry)));
    shown.forEach((entry) => selection[everyone ? 'delete' : 'add'](keyOf(entry)));
    anchor = null;
    askingAll = false;
    render();
  });

  /**
   * Create the row of a bin entry.
   * @param {object} entry the bin entry
   * @param {Date} time the current time
   * @returns {HTMLLIElement} the row
   */
  function rowOf(entry, time) {
    const row = make(doc, 'li', 'bin-row');
    row.dataset.key = keyOf(entry);
    row.dataset.type = entry.type;
    const type = make(doc, 'span', 'bin-row__type');
    type.append(spriteIcon(doc, entry.type === 'list' ? 'lists' : 'tasks'), make(doc, 'span', 'visually-hidden', STRINGS.types[entry.type]));
    const text = make(doc, 'div', 'bin-row__text');
    // Compact rows hide the deletion part and keep the days left, as in "25 days left".
    const [deleted, left] = describeDeletion(entry, time).split(' · ');
    const meta = make(doc, 'span', 'bin-row__meta');
    meta.append(make(doc, 'span', 'bin-row__deleted', `${deleted} · `), left);
    text.append(make(doc, 'span', 'bin-row__name', nameOf(entry)), meta);
    const picked = selection.has(keyOf(entry));
    row.classList.toggle('bin-row--selected', picked);
    const pick = make(doc, 'label', 'bin-row__select');
    const box = doc.createElement('input');
    Object.assign(box, { type: 'checkbox', className: 'selection__control', checked: picked });
    box.dataset.role = 'select';
    // A click on the label around the box reaches the box as a click without modifier keys, so the label keeps Shift for it.
    let shifted = false;
    pick.addEventListener('click', (event) => {
      if (event.target !== box) {
        shifted = event.shiftKey;
      }
    }, true);
    // A press with Shift would extend the page's text selection over the rows.
    pick.addEventListener('mousedown', (event) => {
      if (event.shiftKey) {
        event.preventDefault();
      }
    });
    box.addEventListener('click', (event) => {
      const ranged = event.shiftKey || shifted;
      shifted = false;
      select(entry, event, ranged);
    });
    pick.append(box, make(doc, 'span', 'visually-hidden', STRINGS.selectRow(nameOf(entry))));
    if (entry.type === 'task') {
      text.insertBefore(detailsOf(entry), meta);
    }
    row.append(pick, type, text);
    const actions = actionsOf(entry);
    if (actions) {
      row.append(actions);
    }
    return row;
  }

  /**
   * Render the find controls, the info line, and the no-match text for the shown rows.
   * @param {string} needle the folded find text
   */
  function renderFind(needle) {
    const filtered = isFiltered();
    find.hidden = entries.length === 0;
    infoText.textContent = STRINGS.entries(shown.length, entries.length);
    resetButton.hidden = !filtered && input.value === '';
    noMatch.hidden = entries.length === 0 || shown.length > 0;
    if (!noMatch.hidden) {
      noMatch.textContent = needle === '' ? STRINGS.noType[filter.type] : STRINGS.noMatch(filter.text.trim());
    }
    for (const radio of radios) {
      radio.checked = radio.value === filter.type;
    }
  }

  /** Apply the typed text and the chosen type now. */
  function applyFilter() {
    clearTimeout(findTimer);
    findTimer = null;
    filter.text = input.value;
    askingAll = false;
    render();
  }

  input.addEventListener('input', () => {
    clearTimeout(findTimer);
    findTimer = setTimeout(applyFilter, FIND_DELAY_MS);
  });
  input.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && input.value !== '') {
      event.preventDefault();
      event.stopPropagation();
      input.value = '';
      applyFilter();
    }
    else if (event.key === 'ArrowDown') {
      const first = list.querySelector('[data-role="select"]');
      if (first) {
        event.preventDefault();
        first.focus();
      }
    }
  });
  resetButton.addEventListener('click', () => {
    input.value = '';
    filter.type = 'all';
    applyFilter();
    input.focus();
  });

  /** Render the entries, keeping focus on the same control of the same row, or on the row now at its place. */
  function render() {
    const focused = doc.activeElement?.closest?.('.bin-row');
    const memo = focused && list.contains(focused)
      ? { key: focused.dataset.key, role: doc.activeElement.dataset.role, index: [...list.children].indexOf(focused) } : null;
    if (asking && !entries.some((entry) => keyOf(entry) === asking)) {
      asking = null;
    }
    const time = now();
    shownDay = time.toDateString();
    const needle = foldText(filter.text.trim());
    shown = entries.filter((entry) => (filter.type === 'all' || entry.type === filter.type)
      && (needle === '' || foldText(nameOf(entry) ?? '').includes(needle)));
    // The selection keeps to the shown rows, so a bulk action never touches a row the user cannot see.
    for (const key of [...selection]) {
      if (!shown.some((entry) => keyOf(entry) === key)) {
        selection.delete(key);
      }
    }
    list.replaceChildren(...shown.map((entry) => rowOf(entry, time)));
    renderSelection();
    renderToolbar();
    renderFind(needle);
    list.hidden = shown.length === 0;
    note.hidden = entries.length === 0;
    empty.hidden = entries.length > 0;
    // The view actions hold Empty recycle bin, so they leave while the bin has no entries.
    actions.setVisible(entries.length > 0);
    more.hidden = entries.length === 0;
    if (memo) {
      const index = shown.findIndex((entry) => keyOf(entry) === memo.key);
      focusRow(index < 0 ? memo.index : index, index < 0 ? 'restore' : memo.role);
    }
  }

  /**
   * Read the bin and render, once per burst of changes.
   * @returns {Promise<void>} resolves once rendered
   */
  function refresh() {
    pending ??= Promise.resolve().then(async () => {
      pending = null;
      const [bin, lists, memberships] = await Promise.all([store.listBin(), store.listLists(), store.listMemberships()]);
      entries = bin;
      listsOfTask = groupLists(lists, memberships);
      render();
    }).catch((error) => {
      // A newer version in another tab closes the connection; the shell's Reload banner already says so.
      (error?.name === 'InvalidStateError' ? console.warn : console.error)('Recycle bin failed to render:', error);
    });
    return pending;
  }

  const unsubscribe = store.subscribe(refresh);
  // Days ago and days left follow the clock past midnight, so the rows render again only on a new local date.
  const timer = setInterval(() => {
    if (shownDay !== null && now().toDateString() !== shownDay) {
      render();
    }
  }, REDRAW_MS);
  const first = refresh();

  return {
    /** Follow a route of this view; the bin has no sub-routes. */
    update() {},

    /**
     * Wait for the first render.
     * @returns {Promise<void>} resolves once the first data rendered
     */
    idle: () => first,

    /** Stop following the store and the clock. */
    destroy() {
      unsubscribe();
      clearInterval(timer);
      clearTimeout(findTimer);
      menuBehavior.destroy();
      actions.destroy();
    },
  };
}
