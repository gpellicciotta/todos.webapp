import { createFood, deleteFood, findFoods, getFood, listFoods, onFoodsChange, restoreFood, updateFood, validateFood } from '../core/foods.js';
import { foldText } from '../core/list-find.js';
import { applyFoodsImport, exportFoods, parseFoodsFile, planFoodsImport } from '../core/foods-file.js';
import { openDialog } from '../../vendor/design/js/dialog.js';
import { downloadBlob } from '../../vendor/design/js/file-download.js';
import { make } from '../ui/dom.js';
import { formatRoute } from '../ui/router.js';
import { attachMenu } from '../../vendor/design/js/menu.js';
import { attachViewActions } from '../ui/view-actions.js';
import { readEnterAdds } from '../core/preferences.js';
import { spriteIcon } from './task-list.js';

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
  function draw() {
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
      const row = make(doc, 'li', 'list-item');
      const link = make(doc, 'a', 'food-row__open');
      link.href = formatRoute('food', { foodId: entry.id });
      if (entry.id === selectedId) {
        link.setAttribute('aria-current', 'page');
      }
      const name = typeof entry.food?.name === 'string' ? entry.food.name : 'Invalid food';
      link.append(make(doc, 'span', 'food-row__name', name));
      if (entry.errors) {
        link.append(make(doc, 'span', 'badge', 'Warning'));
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
      link.append(unitLines);
      row.append(link);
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
    for (const link of rows.querySelectorAll('a')) {
      if (route?.params?.foodId && link.href.endsWith(formatRoute('food', { foodId: route.params.foodId }))) {
        link.setAttribute('aria-current', 'page');
      }
      else {
        link.removeAttribute('aria-current');
      }
    }
  }, destroy() {
    unsubscribe();
    root.querySelector('dialog[open]')?.close('cancel');
    actions.destroy();
    menuBehavior.destroy();
    block.remove();
  } };
}

/** Mount an explicit-save food editor. */
export function mountFoodEditor(panel, route, { toaster, navigate, getStorage } = {}) {
  const { body, document: doc } = panel;
  const id = route.params.foodId;
  const entry = id ? getFood(id, getStorage) : null;
  if (id && !entry) {
    toaster.show('That food was not found.');
    queueMicrotask(() => navigate(formatRoute('foods'), { replace: true }));
    return { destroy() {} };
  }
  const original = entry?.food && typeof entry.food === 'object' ? entry.food : {};
  panel.setTitle(id ? 'Edit food' : 'New food');
  const form = make(doc, 'form', 'foods-editor');
  form.noValidate = true;
  const fields = new Map();
  function field(parent, label, value, key, type = 'text') {
    const wrapper = make(doc, 'label', 'field');
    wrapper.append(make(doc, 'span', 'field__label', label));
    const control = make(doc, 'input', 'field__control');
    control.type = type;
    control.value = value ?? '';
    const error = make(doc, 'span', 'field__error');
    wrapper.append(control, error);
    parent.append(wrapper);
    fields.set(key, { control, error });
    return control;
  }
  const name = field(form, 'Name', original.name, 'name');
  const url = field(form, 'Info URL', original['info-url'], 'info-url');
  const table = make(doc, 'table', 'foods-editor__table');
  table.setAttribute('aria-label', 'Units');
  const unitsRoot = make(doc, 'tbody', 'foods-editor__units');
  table.append(unitsRoot);
  const unitsError = make(doc, 'p', 'field__error');
  form.append(table, unitsError);
  let units = Array.isArray(original.units) ? original.units.map((unit) => ({ ...unit })) : [{}];
  function drawUnits() {
    for (const key of fields.keys()) {
      if (key.startsWith('units.')) {
        fields.delete(key);
      }
    }
    unitsRoot.replaceChildren();
    units.forEach((unit, index) => {
      const row = make(doc, 'tr', 'foods-editor__unit');
      for (const [label, prop, type] of [['Unit name', 'name', 'text'], ['kcal', 'kcal', 'number'], ['Description', 'description', 'text']]) {
        const cell = make(doc, 'td', 'foods-editor__cell');
        row.append(cell);
        const control = field(cell, label, unit[prop], `units.${index}.${prop}`, type);
        control.addEventListener('input', () => {
          unit[prop] = control.value;
        });
      }
      const remove = make(doc, 'button', 'button button--secondary', 'Remove');
      remove.type = 'button';
      remove.dataset.removeUnit = '';
      remove.addEventListener('click', () => {
        units.splice(index, 1);
        drawUnits();
      });
      const cell = make(doc, 'td', 'foods-editor__cell');
      cell.append(remove);
      row.append(cell);
      unitsRoot.append(row);
    });
  }
  drawUnits();
  const add = make(doc, 'button', 'button button--secondary', 'Add unit');
  add.type = 'button';
  add.addEventListener('click', () => {
    units.push({});
    drawUnits();
  });
  const save = make(doc, 'button', 'button', 'Save');
  save.type = 'submit';
  const cancel = make(doc, 'button', 'button button--secondary', 'Cancel');
  cancel.type = 'button';
  cancel.addEventListener('click', () => panel.close());
  form.append(add, save, cancel);
  if (id) {
    const remove = make(doc, 'button', 'button button--danger', 'Delete food');
    remove.type = 'button';
    remove.addEventListener('click', () => {
      deleteFood(id, getStorage);
      if (!getFood(id, getStorage)) {
        navigate(formatRoute('foods'));
        toaster.show(`Deleted ${original.name ?? 'food'}.`, { undo: true, onAction: () => restoreFood(id, entry.food, getStorage) });
      }
    });
    form.append(remove);
  }
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const value = { ...original, name: name.value, 'info-url': url.value, units: units.map((unit, index) => ({
      ...unit, name: fields.get(`units.${index}.name`).control.value,
      kcal: fields.get(`units.${index}.kcal`).control.value === '' ? NaN : Number(fields.get(`units.${index}.kcal`).control.value),
      description: fields.get(`units.${index}.description`).control.value,
    })) };
    const errors = validateFood(value).errors ?? {};
    unitsError.textContent = errors.units ?? '';
    const duplicate = listFoods(getStorage).find((candidate) => candidate.id !== id && typeof candidate.food?.name === 'string'
      && foldText(candidate.food.name.trim()) === foldText(name.value.trim()));
    if (duplicate) {
      errors.name = `A food named ${name.value.trim()} already exists.`;
    }
    for (const [key, fieldValue] of fields) {
      fieldValue.error.textContent = errors[key] ?? '';
      fieldValue.control.setAttribute('aria-invalid', errors[key] ? 'true' : 'false');
    }
    if (duplicate) {
      const link = make(doc, 'a', 'link-button', 'Open food');
      link.href = formatRoute('food', { foodId: duplicate.id });
      fields.get('name').error.append(' ', link);
    }
    if (Object.keys(errors).length) {
      ([...fields].find(([key]) => errors[key])?.[1].control ?? add).focus();
      return;
    }
    const result = id ? updateFood(id, value, getStorage) : createFood(value, getStorage);
    if (result.errors) {
      toaster.show('Food could not be saved.');
      return;
    }
    navigate(formatRoute('foods'));
  });
  body.replaceChildren(form);
  name.focus();
  return { destroy() {} };
}
