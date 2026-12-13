import { createFood, deleteFood, findFoods, getFood, listFoods, onFoodsChange, restoreFood, updateFood, validateFood } from '../core/foods.js';
import { foldText } from '../core/list-find.js';
import { applyFoodsImport, exportFoods, parseFoodsFile, planFoodsImport } from '../core/foods-file.js';
import { openDialog } from '../../vendor/design/js/dialog.js';
import { downloadBlob } from '../../vendor/design/js/file-download.js';
import { announce } from '../../vendor/design/js/live-region.js';
import { make } from '../ui/dom.js';
import { formatRoute } from '../ui/router.js';
import { attachMenu } from '../../vendor/design/js/menu.js';
import { createTooltip } from '../../vendor/design/js/tooltip.js';
import { attachViewActions } from '../ui/view-actions.js';
import { readEnterAdds } from '../core/preferences.js';
import { spriteIcon } from './task-list.js';
import { attachReorder } from './reorder.js';

const PROBE_TIMEOUT_MS = 8000;
let editorFieldCount = 0;

/**
 * Return a trimmed HTTP or HTTPS info URL, or null when absent or invalid.
 * @param {unknown} raw stored `info-url` value
 * @returns {string|null} normalized URL or null
 */
function validInfoUrl(raw) {
  if (typeof raw !== 'string') {
    return null;
  }
  const trimmed = raw.trim();
  if (!trimmed || trimmed.length > 500) {
    return null;
  }
  try {
    return ['http:', 'https:'].includes(new URL(trimmed).protocol) ? trimmed : null;
  }
  catch {
    return null;
  }
}

/** Mount the food list and keep it current with settings changes. */
export function mountFoods(view, { getStorage, actionsSlot = null, actionBar = null, toaster, navigate = () => {} } = {}) {
  const doc = view.ownerDocument;
  let selectedId = null;
  const root = make(doc, 'div', 'task-view');
  const header = make(doc, 'div', 'view-header');
  const more = make(doc, 'button', 'icon-button view-header__more');
  more.type = 'button';
  const menu = make(doc, 'div', 'menu');
  menu.id = 'food-catalogue-actions';
  menu.hidden = true;
  const exportButton = make(doc, 'button', 'menu__item', 'Export foods');
  exportButton.type = 'button';
  const importButton = make(doc, 'button', 'menu__item', 'Import foods');
  importButton.type = 'button';
  for (const button of [exportButton, importButton]) {
    button.setAttribute('role', 'menuitem');
  }
  menu.append(exportButton, importButton);
  header.append(more, menu);
  const menuBehavior = attachMenu(more, menu, { align: 'end' });
  const actions = attachViewActions(actionsSlot, { header, more, menu, headerLabel: 'Food catalogue actions',
    slotLabel: () => 'Food catalogue actions', close: () => menuBehavior.close() });
  const file = make(doc, 'input');
  file.type = 'file';
  file.accept = '.json,application/json';
  file.hidden = true;
  let opener = importButton;
  for (const button of [importButton]) {
    button.addEventListener('click', () => {
      opener = button;
      file.value = '';
      file.click();
    });
  }
  const download = () => {
    const result = exportFoods({ getStorage });
    downloadBlob(new Blob([result.text], { type: 'application/json' }), result.fileName, { document: doc });
  };
  exportButton.addEventListener('click', download);
  file.addEventListener('change', async () => {
    if (!file.files?.length) {
      return;
    }
    try {
      const parsed = parseFoodsFile(await file.files[0].arrayBuffer());
      const plan = planFoodsImport(parsed.items, getStorage);
      const dialog = make(doc, 'dialog', 'dialog');
      dialog.setAttribute('aria-labelledby', 'foods-import-title');
      const header = make(doc, 'div', 'dialog__header');
      const title = make(doc, 'h2', 'dialog__title', 'Import foods');
      title.id = 'foods-import-title';
      header.append(title);
      const body = make(doc, 'div', 'dialog__body');
      body.append(make(doc, 'p', '', `${plan.add.length} to add, ${plan.replace.length} to replace, ${plan.unchanged.length} unchanged.`));
      if (parsed.invalid.length) {
        body.append(make(doc, 'p', '', `${parsed.invalid.length} invalid foods:`));
        const list = make(doc, 'ul');
        for (const item of parsed.invalid) {
          list.append(make(doc, 'li', '', `${item.name}: ${Object.values(item.errors).join(' ')}`));
        }
        body.append(list);
      }
      const actions = make(doc, 'div', 'dialog__actions');
      const cancel = make(doc, 'button', 'button button--secondary', 'Cancel');
      cancel.dataset.dialogClose = 'cancel';
      const confirm = make(doc, 'button', 'button', 'Import foods');
      confirm.addEventListener('click', () => {
        try {
          const count = applyFoodsImport(plan, getStorage);
          toaster?.show(`Imported ${count} foods.`);
          dialog.close('import');
        }
        catch (error) {
          body.append(make(doc, 'p', 'field__error', error.message));
        }
      });
      actions.append(cancel, confirm);
      dialog.append(header, body, actions);
      root.append(dialog);
      openDialog(dialog, { opener, onClose: () => dialog.remove() });
    }
    catch (error) {
      toaster?.show(error.message);
    }
  });
  const block = make(doc, 'div', 'add-block');
  const form = make(doc, 'form', 'add-bar');
  const field = make(doc, 'div', 'field add-bar__field');
  const input = make(doc, 'input', 'field__control');
  input.type = 'text';
  input.setAttribute('aria-label', 'Search or add a food');
  input.placeholder = 'Search or add a food';
  input.maxLength = 100;
  const add = make(doc, 'button', 'button');
  add.append(spriteIcon(doc, 'plus'), make(doc, 'span', 'add-bar__label', 'Add'));
  add.type = 'submit';
  field.append(input);
  form.append(field, add);
  const info = make(doc, 'div', 'info-line');
  const status = make(doc, 'p', 'info-line__text');
  status.setAttribute('aria-live', 'polite');
  info.append(status);
  block.append(form, info);
  const rows = make(doc, 'ul', 'lists-view__rows');
  rows.setAttribute('aria-label', 'Foods');
  const empty = make(doc, 'div', 'empty-state');
  const emptyIcon = spriteIcon(doc, 'food', 'icon empty-state__icon');
  empty.append(emptyIcon, make(doc, 'p', 'empty-state__title'), make(doc, 'p', 'empty-state__text'));
  root.append(header, file, rows, empty, ...(actionBar ? [] : [block]));
  actionBar?.append(block);
  view.replaceChildren(root);
  const tooltips = [];
  function clearTooltips() {
    while (tooltips.length) {
      tooltips.pop().destroy();
    }
  }
  function draw() {
    clearTooltips();
    const all = listFoods(getStorage);
    exportButton.disabled = !all.some((entry) => !entry.errors);
    const found = findFoods(input.value, getStorage);
    rows.replaceChildren();
    empty.hidden = all.length !== 0 && found.length !== 0;
    emptyIcon.toggleAttribute('hidden', all.length !== 0);
    empty.querySelector('.empty-state__title').textContent = all.length ? `No food matches "${input.value}".` : 'No foods yet.';
    empty.querySelector('.empty-state__text').textContent = all.length ? 'Press Add to create it.' : 'Type a food below and press Add, or import foods from the menu.';
    status.textContent = `${input.value.trim() ? `${found.length} of ` : ''}${all.length} ${all.length === 1 ? 'food' : 'foods'}`;
    for (const entry of found) {
      const row = make(doc, 'li', 'list-item food-row');
      const link = make(doc, 'a', 'food-row__open');
      link.href = formatRoute('food', { foodId: entry.id });
      if (entry.id === selectedId) {
        link.setAttribute('aria-current', 'page');
      }
      const name = typeof entry.food?.name === 'string' ? entry.food.name : 'Invalid food';
      const title = make(doc, 'span', 'food-row__title');
      title.append(make(doc, 'span', 'food-row__name', name));
      if (entry.errors) {
        title.append(make(doc, 'span', 'badge', 'Warning'));
      }
      const units = Array.isArray(entry.food?.units) ? entry.food.units : [];
      const unitLines = make(doc, 'span', 'food-row__units');
      if (!units.length) {
        unitLines.append(make(doc, 'span', 'food-row__none', 'No units yet'));
      }
      for (const unit of units) {
        unitLines.append(make(doc, 'span', 'food-row__kcal', `${unit?.kcal ?? '?'} kcal`),
          make(doc, 'span', 'food-row__unit', unit?.name ?? '?'));
      }
      link.append(title, unitLines);
      row.append(link);
      const infoUrl = validInfoUrl(entry.food?.['info-url']);
      if (infoUrl) {
        const infoLink = make(doc, 'a', 'food-row__link');
        infoLink.href = infoUrl;
        infoLink.target = '_blank';
        infoLink.rel = 'noopener noreferrer';
        infoLink.setAttribute('aria-label', `Open the info link of ${name}`);
        infoLink.append(spriteIcon(doc, 'link', 'icon icon--sm'));
        row.append(infoLink);
        const tip = createTooltip(doc, { trigger: infoLink, text: `Open ${infoUrl}` });
        tip.element.classList.add('food-row__tooltip');
        tooltips.push(tip);
      }
      rows.append(row);
    }
  }
  input.addEventListener('input', draw);
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const name = input.value.trim();
    if (!name) {
      return;
    }
    const existing = listFoods(getStorage).find((entry) => typeof entry.food?.name === 'string'
      && foldText(entry.food.name.trim()) === foldText(name));
    const result = existing ?? createFood({ name, units: [] }, getStorage);
    if (result.errors) {
      toaster?.show('Food could not be saved.');
      return;
    }
    input.value = '';
    draw();
    navigate(formatRoute('food', { foodId: result.id }));
  });
  input.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' && !event.isComposing) {
      event.preventDefault();
      if (event.shiftKey || event.altKey || readEnterAdds(getStorage)) {
        form.requestSubmit();
      }
    }
  });
  const unsubscribe = onFoodsChange(draw);
  draw();
  return { update(route) {
    selectedId = route?.params?.foodId ?? null;
    for (const link of rows.querySelectorAll('.food-row__open')) {
      if (route?.params?.foodId && link.href.endsWith(formatRoute('food', { foodId: route.params.foodId }))) {
        link.setAttribute('aria-current', 'page');
      }
      else {
        link.removeAttribute('aria-current');
      }
    }
  }, destroy() {
    clearTooltips();
    unsubscribe();
    root.querySelector('dialog[open]')?.close('cancel');
    actions.destroy();
    menuBehavior.destroy();
    block.remove();
  } };
}

/** The text of a field value, empty for a missing one. */
const text = (value) => (value === undefined || value === null ? '' : String(value));

/**
 * Mount a food editor.
 * On an existing food, Name, Info link, and each unit save on change once valid (Rule 1).
 * Escape in a changed field restores it through the editor panel, and removing a unit offers Undo.
 * On `#/foods/new`, nothing saves until Create, the primary button after a secondary Cancel (Rule 3).
 * Enter creates the draft, and the panel asks before closing while `hasChanges` reports a changed draft.
 */
export function mountFoodEditor(panel, route, { toaster, navigate, getStorage } = {}) {
  const { body, document: doc } = panel;
  let id = route.params.foodId;
  const entry = id ? getFood(id, getStorage) : null;
  if (id && !entry) {
    toaster.show('That food was not found.');
    queueMicrotask(() => navigate(formatRoute('foods'), { replace: true }));
    return { ready: Promise.resolve(false), destroy() {} };
  }
  const isDraft = !id;
  let committed = false;
  let food = entry?.food ?? { name: '', 'info-url': null, units: [] };
  let units = (Array.isArray(food.units) ? food.units : []).map((unit) => ({ ...unit, saved: { ...unit } }));
  panel.setTitle(isDraft ? 'New food' : 'Food');
  const root = make(doc, 'div', 'foods-editor');
  const section = (part, title) => {
    const element = make(doc, 'div', 'editor-panel__section');
    element.dataset.section = part;
    if (title) {
      element.append(make(doc, 'h3', 'editor-panel__section-title', title));
    }
    root.append(element);
    return element;
  };
  const fields = make(doc, 'div', 'editor-columns');
  section('fields').append(fields);
  let probeRun = 0;
  let probeAbort = null;
  let probeTimer = null;
  let destroyed = false;
  let urlStatus = null;
  let urlControl = null;
  const controls = {};
  const fieldErrors = {};

  function isOnline() {
    return (doc.defaultView?.navigator ?? globalThis.navigator)?.onLine !== false;
  }

  function clearUrlStatus() {
    if (urlStatus) {
      delete urlStatus.dataset.state;
      urlStatus.replaceChildren();
      urlStatus.hidden = true;
    }
    if (urlControl) {
      urlControl.removeAttribute('aria-describedby');
    }
  }

  function cancelProbe() {
    probeRun += 1;
    if (probeTimer !== null) {
      clearTimeout(probeTimer);
      probeTimer = null;
    }
    if (probeAbort) {
      probeAbort.abort();
      probeAbort = null;
    }
    clearUrlStatus();
  }

  async function probeInfoLink(href) {
    const run = ++probeRun;
    const abort = new AbortController();
    probeAbort = abort;
    probeTimer = setTimeout(() => abort.abort('timeout'), PROBE_TIMEOUT_MS);
    try {
      await fetch(href, { mode: 'no-cors', credentials: 'omit', cache: 'no-store', signal: abort.signal });
      if (destroyed || run !== probeRun) {
        return;
      }
      urlStatus.dataset.state = 'ok';
      urlStatus.replaceChildren(spriteIcon(doc, 'check'), 'Link works');
      urlStatus.hidden = false;
      urlControl.setAttribute('aria-describedby', urlStatus.id);
      announce(doc, 'Link works');
    }
    catch {
      if (destroyed || run !== probeRun || !isOnline()) {
        return;
      }
      urlStatus.dataset.state = 'unreachable';
      urlStatus.replaceChildren('Could not reach this link. It is saved anyway.');
      urlStatus.hidden = false;
      urlControl.setAttribute('aria-describedby', urlStatus.id);
    }
    finally {
      if (probeAbort === abort) {
        clearTimeout(probeTimer);
        probeTimer = null;
        probeAbort = null;
      }
    }
  }

  function field(label, value, key) {
    const controlId = `food-field-${key}-${++editorFieldCount}`;
    const wrapper = make(doc, 'div', 'field');
    const caption = make(doc, 'label', 'field__label', label);
    caption.htmlFor = controlId;
    const control = make(doc, 'input', 'field__control');
    control.id = controlId;
    control.value = value ?? '';
    const statusLine = key === 'info-url' ? make(doc, 'span', 'field__status') : null;
    if (statusLine) {
      statusLine.id = `${controlId}-status`;
      statusLine.hidden = true;
      urlStatus = statusLine;
      urlControl = control;
    }
    const error = make(doc, 'span', 'field__error');
    wrapper.append(caption, control, ...(statusLine ? [statusLine] : []), error);
    fields.append(wrapper);
    controls[key] = control;
    fieldErrors[key] = error;
    if (key === 'info-url') {
      control.addEventListener('input', cancelProbe);
    }
    control.addEventListener('change', () => {
      if (key === 'info-url') {
        cancelProbe();
      }
      // A draft only validates; Create writes it.
      if (!checkField(key) || isDraft) {
        return;
      }
      if (persist({ ...food, [key]: control.value }) && key === 'info-url') {
        const savedUrl = food['info-url'];
        if (savedUrl && isOnline()) {
          probeInfoLink(savedUrl);
        }
      }
    });
    return control;
  }

  /** Find another food with the same name, ignoring case and accents. */
  function duplicateOf(value) {
    return listFoods(getStorage).find((item) => item.id !== id
      && typeof item.food?.name === 'string' && foldText(item.food.name.trim()) === foldText(value.trim()));
  }

  /**
   * Show the error of the Name or Info link field, such as a duplicate name with a link to that food.
   * @param {string} key `name` or `info-url`
   * @returns {boolean} true when the field is valid
   */
  function checkField(key) {
    const control = controls[key];
    const error = fieldErrors[key];
    const errors = validateFood({ ...food, [key]: control.value }).errors ?? {};
    const duplicate = key === 'name' && duplicateOf(control.value);
    error.replaceChildren();
    if (duplicate) {
      error.append(`A food named ${control.value.trim()} already exists. `);
      const link = make(doc, 'a', 'link-button', 'Open food');
      link.href = formatRoute('food', { foodId: duplicate.id });
      error.append(link);
    }
    else {
      error.textContent = errors[key] ?? '';
    }
    control.setAttribute('aria-invalid', error.textContent ? 'true' : 'false');
    return !error.textContent;
  }

  function persist(candidate) {
    const result = updateFood(id, candidate, getStorage);
    if (result.errors) {
      toaster.show('Food could not be saved.');
      return false;
    }
    food = getFood(id, getStorage).food;
    return true;
  }
  const name = field('Name', food.name, 'name');
  const url = field('Info link', food['info-url'], 'info-url');
  url.type = 'url';
  url.placeholder = 'Optional';
  const unitsSection = section('units');
  const header = make(doc, 'div', 'food-units__header');
  header.append(make(doc, 'h3', 'editor-panel__section-title', 'Units'));
  const add = make(doc, 'button', 'button button--quiet');
  add.append(spriteIcon(doc, 'plus'), 'Add unit');
  add.type = 'button';
  header.append(add);
  const area = make(doc, 'div', 'food-units');
  area.setAttribute('role', 'table');
  area.setAttribute('aria-label', 'Units');
  const unitsError = make(doc, 'p', 'field__error');
  const announcement = make(doc, 'span', 'visually-hidden');
  announcement.setAttribute('aria-live', 'polite');
  unitsSection.append(header, area, unitsError, announcement);
  if (!units.length) {
    units.push({ saved: false });
  }
  let redrawing = false;
  function storedUnits() {
    return units.filter((unit) => unit.saved).map((unit) => ({ ...unit.saved }));
  }

  /** Tell whether a unit row holds any typed value; a draft writes only such rows. */
  function filled(unit) {
    return Boolean(text(unit.name).trim() || text(unit.kcal).trim());
  }

  /** A unit row as written: kcal as a number, NaN when blank, without its saved copy. */
  function written(unit) {
    const value = { ...unit, kcal: text(unit.kcal).trim() === '' ? NaN : Number(unit.kcal) };
    delete value.saved;
    return value;
  }

  /**
   * Build the food that a change or Create writes.
   * A draft writes its filled unit rows; blank rows drop out.
   * An existing food writes its saved units, with the changed unit in its place among them.
   * A duplicate name error moves onto the changed unit, the one whose fields show errors.
   * @param {object|null} [changed] the changed unit row
   * @returns {{rows: object[], value: object, errors: object}} the unit rows in written order, the food, and its errors
   */
  function candidate(changed = null) {
    const rows = isDraft ? units.filter(filled) : units.filter((unit) => unit.saved || unit === changed);
    const list = rows.map((unit) => (isDraft || unit === changed ? written(unit) : { ...unit.saved }));
    const value = isDraft ? { ...food, name: name.value, 'info-url': url.value, units: list } : { ...food, units: list };
    const errors = validateFood(value).errors ?? {};
    if (changed) {
      claimDuplicateName(errors, list, rows.indexOf(changed));
    }
    return { rows, value, errors };
  }

  /**
   * Move a duplicate unit name error onto the changed unit.
   * `validateFood` flags the later of two equal names, which can be the saved unit that the changed one copies;
   * only the changed unit's fields show errors, so the error has to sit there.
   * @param {object} errors errors of the candidate food, changed in place
   * @param {object[]} list the written units
   * @param {number} position the changed unit's position in `list`
   */
  function claimDuplicateName(errors, list, position) {
    const folded = foldText(text(list[position]?.name).trim());
    const other = list.findIndex((unit, index) => index !== position && errors[`units.${index}.name`]
      && foldText(text(unit.name).trim()) === folded);
    if (!folded || other < 0) {
      return;
    }
    errors[`units.${position}.name`] ??= errors[`units.${other}.name`];
    delete errors[`units.${other}.name`];
  }

  /**
   * Show unit errors by row.
   * @param {object} errors errors of the candidate food
   * @param {object[]} rows the unit rows in candidate order
   * @param {HTMLInputElement|null} [only] limits the shown errors to one unit input, the one that just changed,
   *   so a partner field the user has not reached yet shows no error, and no error clears under the pointer
   */
  function showUnitErrors(errors, rows, only = null) {
    unitsError.textContent = errors.units ?? '';
    for (const row of area.querySelectorAll('.food-units__row')) {
      const position = rows.indexOf(units[Number(row.dataset.unitIndex)]);
      for (const [index, element] of [...row.querySelectorAll('input')].entries()) {
        if (only && element !== only) {
          continue;
        }
        const message = position < 0 ? '' : errors[`units.${position}.${['name', 'kcal'][index]}`] ?? '';
        element.nextElementSibling.textContent = message;
        element.setAttribute('aria-invalid', message ? 'true' : 'false');
      }
    }
  }

  /** The drag handle of a saved unit row. */
  function gripHandle() {
    const handle = make(doc, 'span', 'food-units__handle');
    handle.setAttribute('aria-hidden', 'true');
    handle.append(spriteIcon(doc, 'grip'));
    return handle;
  }

  /**
   * Save one unit of an existing food on change once its name and kcal are valid (Rule 1).
   * A new row becomes saved in place, so neither the row nor the focus moves.
   * @param {object} unit the changed unit row
   * @param {HTMLElement} row its row element
   * @param {HTMLInputElement} input the changed input
   */
  function saveUnit(unit, row, input) {
    const { rows, value, errors } = candidate(unit);
    const clearRow = () => {
      for (const control of row.querySelectorAll('input')) {
        showUnitErrors({}, rows, control);
      }
    };
    // A new row emptied again is not a unit yet, so it shows no error.
    if (!unit.saved && !filled(unit)) {
      clearRow();
      return;
    }
    if (Object.keys(errors).length) {
      showUnitErrors(errors, rows, input);
      return;
    }
    if (!persist(value)) {
      return;
    }
    clearRow();
    const wasNew = !unit.saved;
    unit.saved = { ...food.units[rows.indexOf(unit)] };
    Object.assign(unit, unit.saved);
    if (wasNew) {
      row.dataset.saved = 'true';
      row.prepend(gripHandle());
      area.querySelector('.food-units__empty')?.remove();
    }
  }

  /** Create the draft food when valid, then open it as an existing food. */
  function submitDraft() {
    const { rows, value, errors } = candidate();
    const fieldsValid = [checkField('name'), checkField('info-url')].every(Boolean);
    showUnitErrors(errors, rows);
    if (!fieldsValid || Object.keys(errors).length) {
      return;
    }
    const result = createFood(value, getStorage);
    if (result.errors) {
      toaster.show('Food could not be saved.');
      return;
    }
    committed = true;
    navigate(formatRoute('food', { foodId: result.id }), { replace: true });
  }

  /** Enable Create for a valid draft. */
  function updateState() {
    if (isDraft) {
      create.disabled = Object.keys(candidate().errors).length > 0 || Boolean(duplicateOf(name.value));
    }
  }

  /** Build a secondary Cancel and a primary commit button. */
  function commitActions(role, label, onCommit, onCancel) {
    const element = make(doc, 'div', 'foods-editor__actions');
    element.dataset.role = role;
    const cancel = make(doc, 'button', 'button button--secondary', 'Cancel');
    cancel.type = 'button';
    cancel.addEventListener('click', onCancel);
    const commit = make(doc, 'button', 'button', label);
    commit.type = 'button';
    commit.addEventListener('click', onCommit);
    element.append(cancel, commit);
    return { element, commit };
  }
  const draftBar = isDraft ? commitActions('draft', 'Create', submitDraft, () => panel.close()) : null;
  const create = draftBar?.commit ?? null;
  function drawUnits() {
    // Removing a focused input fires its change event in browsers, which would write the replaced value back,
    // so unit inputs ignore events while they are removed and once they are gone.
    redrawing = true;
    try {
      area.replaceChildren();
    }
    finally {
      redrawing = false;
    }
    const head = make(doc, 'div', 'food-units__head');
    head.setAttribute('role', 'row');
    for (const [label, part] of [['Unit', 'unit'], ['kcal', 'kcal']]) {
      const cell = make(doc, 'span', `food-units__${part}`, label);
      cell.setAttribute('role', 'columnheader');
      head.append(cell);
    }
    area.append(head);
    units.forEach((unit, index) => {
      const row = make(doc, 'div', 'food-units__row');
      row.setAttribute('role', 'row');
      row.dataset.unitIndex = String(index);
      if (unit.saved) {
        row.dataset.saved = 'true';
        row.append(gripHandle());
      }
      for (const [label, prop, part] of [['Unit name', 'name', 'unit'], ['kcal', 'kcal', 'kcal']]) {
        const wrap = make(doc, 'div', `food-units__${part}`);
        const input = make(doc, 'input', 'field__control');
        input.setAttribute('aria-label', label);
        input.value = unit[prop] ?? '';
        if (prop === 'kcal') {
          input.type = 'number';
          input.min = '0';
          input.step = 'any';
        }
        const error = make(doc, 'span', 'field__error');
        wrap.append(input, error);
        row.append(wrap);
        input.addEventListener('input', () => {
          if (redrawing || !input.isConnected) {
            return;
          }
          unit[prop] = input.value;
          // A shown error follows the typing, so it clears before the field loses focus.
          if (input.getAttribute('aria-invalid') === 'true') {
            const { rows, errors } = candidate(unit);
            showUnitErrors(errors, rows, input);
          }
          if (prop === 'name') {
            const label = `Remove ${input.value || 'unit'}`;
            remove.title = label;
            remove.setAttribute('aria-label', label);
          }
        });
        // A draft unit only validates, since Create writes it; a unit of an existing food saves once valid.
        input.addEventListener('change', () => {
          if (redrawing || !input.isConnected) {
            return;
          }
          unit[prop] = input.value;
          if (!isDraft) {
            saveUnit(unit, row, input);
            return;
          }
          const { rows, errors } = candidate(unit);
          showUnitErrors(errors, rows, input);
        });
      }
      const remove = make(doc, 'button', 'icon-button food-units__remove');
      remove.type = 'button';
      remove.dataset.removeUnit = '';
      const label = `Remove ${unit.name || 'unit'}`;
      remove.title = label;
      remove.setAttribute('aria-label', label);
      remove.append(spriteIcon(doc, 'close'));
      remove.addEventListener('click', () => {
        units.splice(index, 1);
        unitsError.textContent = '';
        if (unit.saved) {
          persist({ ...food, units: storedUnits() });
        }
        if (!units.length) {
          units.push({ saved: false });
        }
        drawUnits();
        toaster.show(`Removed unit ${unit.name || 'unit'}.`, { undo: true, onAction: () => {
          if (units.length === 1 && !units[0].saved && !units[0].name && !units[0].kcal) {
            units = [];
          }
          units.splice(index, 0, unit);
          if (unit.saved) {
            persist({ ...food, units: storedUnits() });
          }
          drawUnits();
        } });
      });
      row.append(remove);
      area.append(row);
    });
    if (!units.some((unit) => unit.saved)) {
      area.append(make(doc, 'p', 'food-units__empty', 'Add a unit with its kcal to log this food.'));
    }
    updateState();
  }
  add.addEventListener('click', () => {
    units.unshift({ saved: false });
    drawUnits();
    area.querySelector('.food-units__row input[aria-label="Unit name"]').focus();
  });
  const reorder = attachReorder(area, {
    enabled: () => true,
    row: '.food-units__row[data-saved]', handle: '.food-units__handle', idKey: 'unitIndex', ends: true, holdHandle: true,
    onMove: (unitId, move) => {
      const active = doc.activeElement;
      const focusedRow = active?.closest('.food-units__row');
      const controlIndex = focusedRow ? [...focusedRow.querySelectorAll('input, button')].indexOf(active) : -1;
      const unit = units[Number(unitId)];
      const previous = units;
      const saved = units.filter((item) => item.saved);
      saved.splice(saved.indexOf(unit), 1);
      saved.splice(move.index, 0, unit);
      let next = 0;
      units = units.map((item) => item.saved ? saved[next++] : item);
      if (!persist({ ...food, units: storedUnits() })) {
        units = previous;
        return;
      }
      drawUnits();
      if (controlIndex >= 0) {
        area.querySelectorAll('.food-units__row')[units.indexOf(unit)]?.querySelectorAll('input, button')[controlIndex]?.focus();
      }
      announcement.textContent = `Moved ${unit.name} to position ${move.index + 1} of ${saved.length}.`;
    },
  });
  drawUnits();
  if (isDraft) {
    section('actions').append(draftBar.element);
  }
  else {
    const danger = section('danger', 'Danger zone');
    danger.append(make(doc, 'p', 'editor-panel__details', 'Deleting a food keeps the entries logged from it.'));
    const actions = make(doc, 'div', 'editor-panel__danger');
    const removeFood = make(doc, 'button', 'button button--danger', 'Delete food');
    removeFood.type = 'button';
    removeFood.addEventListener('click', () => {
      const deleted = deleteFood(id, getStorage);
      if (deleted) {
        navigate(formatRoute('foods'));
        toaster.show(`Deleted ${deleted.name}.`, { undo: true, onAction: () => restoreFood(id, deleted, getStorage) });
      }
    });
    actions.append(removeFood);
    danger.append(actions);
  }
  root.addEventListener('input', updateState);
  root.addEventListener('keydown', (event) => {
    if (event.defaultPrevented || event.isComposing) {
      return;
    }
    if (event.key === 'Enter' && event.target.tagName === 'INPUT' && isDraft) {
      event.preventDefault();
      submitDraft();
    }
  });
  body.replaceChildren(root);
  return { reveal({ focus }) {
    if (focus) {
      (name.value ? (url.value ? name : url) : name).focus();
    }
  },
  hasChanges: () => !committed && isDraft && Boolean(name.value.trim() || url.value.trim() || units.some(filled)),
  destroy() {
    destroyed = true;
    cancelProbe();
    reorder.destroy();
  } };
}
