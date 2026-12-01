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
          make(doc, 'span', 'food-row__unit', unit?.name ?? '?'), make(doc, 'span', 'food-row__note', unit?.description ?? ''));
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

/** Mount a food editor that saves each valid change. */
export function mountFoodEditor(panel, route, { toaster, navigate, getStorage } = {}) {
  const { body, document: doc } = panel;
  let id = route.params.foodId;
  const entry = id ? getFood(id, getStorage) : null;
  if (id && !entry) {
    toaster.show('That food was not found.');
    queueMicrotask(() => navigate(formatRoute('foods'), { replace: true }));
    return { destroy() {} };
  }
  let food = entry?.food ?? { name: '', 'info-url': null, units: [] };
  let units = (Array.isArray(food.units) ? food.units : []).map((unit) => ({ ...unit, saved: { ...unit } }));
  panel.setTitle('Food');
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
    if (key === 'info-url') {
      control.addEventListener('input', cancelProbe);
    }
    control.addEventListener('change', () => {
      if (key === 'info-url') {
        cancelProbe();
      }
      const candidate = { ...food, [key]: control.value };
      const errors = validateFood(candidate).errors ?? {};
      const duplicate = key === 'name' && listFoods(getStorage).find((item) => item.id !== id
        && typeof item.food?.name === 'string' && foldText(item.food.name.trim()) === foldText(control.value.trim()));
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
      if (!error.textContent && persist(candidate) && key === 'info-url') {
        const savedUrl = food['info-url'];
        if (savedUrl && isOnline()) {
          probeInfoLink(savedUrl);
        }
      }
    });
    return control;
  }
  function persist(candidate) {
    const result = id ? updateFood(id, candidate, getStorage) : createFood(candidate, getStorage);
    if (result.errors) {
      toaster.show('Food could not be saved.');
      return false;
    }
    id = result.id;
    food = getFood(id, getStorage).food;
    danger.hidden = false;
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
  function storedUnits() {
    return units.filter((unit) => unit.saved).map((unit) => ({ ...unit.saved }));
  }
  function drawUnits() {
    area.replaceChildren();
    const head = make(doc, 'div', 'food-units__head');
    head.setAttribute('role', 'row');
    for (const [label, part] of [['Unit', 'unit'], ['kcal', 'kcal'], ['Note', 'note']]) {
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
        const handle = make(doc, 'span', 'food-units__handle');
        handle.setAttribute('aria-hidden', 'true');
        handle.append(spriteIcon(doc, 'grip'));
        row.append(handle);
      }
      for (const [label, prop, part] of [['Unit name', 'name', 'unit'], ['kcal', 'kcal', 'kcal'], ['Note', 'description', 'note']]) {
        const wrap = make(doc, 'div', `food-units__${part}`);
        const input = make(doc, 'input', 'field__control');
        input.setAttribute('aria-label', label);
        input.value = unit[prop] ?? '';
        if (prop === 'kcal') {
          input.type = 'number';
          input.min = '0';
          input.step = 'any';
        }
        if (prop === 'description') {
          input.placeholder = 'Note (optional)';
        }
        const error = make(doc, 'span', 'field__error');
        wrap.append(input, error);
        row.append(wrap);
        input.addEventListener('input', () => {
          unit[prop] = input.value;
          if (prop === 'name') {
            const label = `Remove ${input.value || 'unit'}`;
            remove.title = label;
            remove.setAttribute('aria-label', label);
          }
        });
        input.addEventListener('change', () => {
          unit[prop] = input.value;
          const clean = { ...unit, kcal: unit.kcal === '' || unit.kcal === null || unit.kcal === undefined ? NaN : Number(unit.kcal) };
          delete clean.saved;
          const prior = storedUnits();
          const savedIndex = units.slice(0, index).filter((item) => item.saved).length;
          if (unit.saved) {
            prior.splice(savedIndex, 1, clean);
          }
          else {
            prior.splice(savedIndex, 0, clean);
          }
          const errors = validateFood({ ...food, units: prior }).errors ?? {};
          unitsError.textContent = errors.units ?? '';
          for (const [position, element] of [...row.querySelectorAll('input')].entries()) {
            const key = ['name', 'kcal', 'description'][position];
            const message = errors[`units.${savedIndex}.${key}`] ?? '';
            element.nextElementSibling.textContent = message;
            element.setAttribute('aria-invalid', message ? 'true' : 'false');
          }
          if (!Object.keys(errors).length && persist({ ...food, units: prior })) {
            const wasSaved = Boolean(unit.saved);
            Object.assign(unit, clean, { saved: clean });
            if (!wasSaved) {
              drawUnits();
              area.querySelectorAll('.food-units__row')[index]?.querySelectorAll('input')[['name', 'kcal', 'description'].indexOf(prop)]?.focus();
            }
          }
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
  const danger = section('danger', 'Danger zone');
  danger.hidden = !id;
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
  body.replaceChildren(root);
  (name.value ? (url.value ? name : url) : name).focus();
  return { destroy() {
    destroyed = true;
    cancelProbe();
    reorder.destroy();
  } };
}
