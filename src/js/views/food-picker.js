/**
 * Food entry parts shared by quick entry and the Status Log form (`FOOD-3`).
 * One Food combobox lists each food and unit (or a plain kcal amount, disabling Quantity),
 * followed by Quantity and a live kcal sum; Log records one entry with no separate Add step.
 * See docs/specs/ui-design.md, Food Parts.
 */

import { make } from '../ui/dom.js';
import { foldText } from '../core/list-find.js';
import { calculateFoodQuantity, parseFoodQuantity } from '../core/food-quantity.js';

const MAX_AMOUNT = 999_999_999_999.999;
let nextFoodId = 0;

/** Resize a comment textarea to fit its text without scrollbars. */
export function growLogComment(comment) {
  comment.style.blockSize = 'auto';
  comment.style.blockSize = `${comment.scrollHeight + comment.offsetHeight - comment.clientHeight}px`;
}

function parsePlainAmount(raw, maxAmount) {
  const trimmed = raw.trim();
  if (!/^\d+(?:[.,]\d{1,3})?$/.test(trimmed)) {
    return null;
  }
  const value = Number(trimmed.replace(',', '.'));
  return Number.isFinite(value) && value <= maxAmount ? value : null;
}

/**
 * Create the Food combobox, Quantity field, and live kcal sum for kcal Amount forms.
 * @param {{document?: Document, foods?: object[], action?: HTMLElement|null, onChange?: (state: object) => void, maxAmount?: number}} [options]
 * @returns {{element: HTMLDivElement, foodInput: HTMLInputElement, quantityInput: HTMLInputElement, sum: HTMLParagraphElement, read: () => object, reset: () => void, focus: () => void, setDisabled: (disabled: boolean) => void}}
 */
export function createFoodPicker({ document: doc = globalThis.document, foods = [], action = null, onChange = null, maxAmount = MAX_AMOUNT } = {}) {
  const uid = ++nextFoodId;
  const items = foods.flatMap((entry) => (entry.food?.units ?? []).map((unit) => ({
    food: entry.food, unit, text: `${entry.food.name}, ${unit.name}`, kcalText: `${unit.kcal} kcal`,
  })));

  const root = make(doc, 'div', 'food-parts');
  const fields = make(doc, 'div', 'entry-form__fields entry-form__fields--food');
  const foodWrap = make(doc, 'div', 'entry-form__food');
  const foodId = `food-input-${uid}`;
  const listId = `food-options-${uid}`;
  const foodLabel = make(doc, 'label', 'field__label entry-form__label', 'Food');
  foodLabel.htmlFor = foodId;
  const food = make(doc, 'input', 'field__control');
  Object.assign(food, { id: foodId, name: 'food', type: 'text', autocomplete: 'off', placeholder: 'Find a food or enter kcal' });
  food.setAttribute('role', 'combobox');
  food.setAttribute('aria-autocomplete', 'list');
  food.setAttribute('aria-controls', listId);
  food.setAttribute('aria-expanded', 'false');
  const list = make(doc, 'div', 'food-picker__options');
  list.id = listId;
  list.setAttribute('role', 'listbox');
  list.hidden = true;
  foodWrap.append(foodLabel, food, list);

  const qtyRow = make(doc, 'div', 'entry-form__value-row');
  const qtyId = `food-qty-${uid}`;
  const qtyLabel = make(doc, 'label', 'field__label entry-form__label', 'Quantity');
  qtyLabel.htmlFor = qtyId;
  const qtyControls = make(doc, 'span', 'entry-form__controls entry-form__value-control');
  const qtyPair = make(doc, 'span', 'entry-form__unit-pair');
  const quantity = make(doc, 'input', 'field__control');
  Object.assign(quantity, {
    id: qtyId, name: 'quantity', type: 'text', value: '1', inputMode: 'text', autocomplete: 'off',
    title: 'Enter a count or fraction, with optional mg, g, kg, ml, cl, dl, l, or kcal.',
  });
  qtyPair.append(quantity);
  qtyControls.append(qtyPair);
  if (action) {
    const qtyGroup = make(doc, 'span', 'entry-form__value-group');
    qtyGroup.append(qtyControls, action);
    qtyRow.append(qtyLabel, qtyGroup);
  }
  else {
    qtyRow.append(qtyLabel, qtyControls);
  }

  const sum = make(doc, 'p', 'entry-form__sum');
  sum.setAttribute('aria-live', 'polite');
  fields.append(foodWrap, qtyRow);
  root.append(fields, sum);

  let chosen = null;
  let plainAmount = null;
  let disabled = false;
  let active = -1;
  let currentRead = { entry: null, invalid: false, error: null };

  function closeOptions() {
    list.hidden = true;
    food.setAttribute('aria-expanded', 'false');
    food.removeAttribute('aria-activedescendant');
    active = -1;
  }

  function update(notify = false) {
    if (plainAmount !== null) {
      sum.textContent = '= ';
      sum.append(make(doc, 'strong', '', `${plainAmount} kcal`));
      currentRead = { entry: { amount: plainAmount }, invalid: false, error: null };
    }
    else if (chosen) {
      const parsed = parseFoodQuantity(quantity.value);
      const result = calculateFoodQuantity(quantity.value, chosen.unit);
      if (!parsed || !result || result.total > maxAmount) {
        const error = !parsed ? 'Enter a quantity above 0, such as 2, 250 g, or 120 kcal.'
          : !result ? `${chosen.unit.name} has no weight or volume; enter a count or kcal.`
            : 'Amount exceeds the maximum.';
        sum.textContent = error;
        currentRead = { entry: null, invalid: true, error };
      }
      else {
        sum.textContent = result.prefix;
        sum.append(make(doc, 'strong', '', `${result.total} kcal`));
        const rawUnits = !parsed.measure ? parsed.number : (chosen.unit.kcal > 0 ? result.total / chosen.unit.kcal : 0);
        const units = Math.round(rawUnits * 1000) / 1000;
        const label = result.measured ? `${chosen.food.name} · ${result.text} (${chosen.unit.name})` : `${chosen.food.name} · ${result.text} × ${chosen.unit.name}`;
        const entry = { amount: result.total, label };
        if (units > 0 && units <= maxAmount) {
          entry.food = { name: chosen.food.name, unit: chosen.unit.name, 'unit-kcal': chosen.unit.kcal, quantity: units };
        }
        currentRead = { entry, invalid: false, error: null };
      }
    }
    else {
      sum.textContent = '';
      currentRead = food.value.trim() ? { entry: null, invalid: true, error: 'Choose a food or enter kcal.' } : { entry: null, invalid: false, error: null };
    }
    if (notify) {
      onChange?.(currentRead);
    }
  }

  function chooseFood(item) {
    chosen = item;
    plainAmount = null;
    food.value = item.text;
    quantity.disabled = disabled;
    quantity.value = '1';
    closeOptions();
    update(true);
  }

  function choosePlain(value) {
    chosen = null;
    plainAmount = value;
    food.value = String(value);
    quantity.disabled = true;
    quantity.value = '';
    closeOptions();
    update(true);
  }

  function showOptions({ allowEmpty = false } = {}) {
    const raw = food.value.trim();
    if (disabled || (!allowEmpty && !raw)) {
      closeOptions();
      return;
    }
    list.replaceChildren();
    active = -1;
    food.removeAttribute('aria-activedescendant');
    const folded = foldText(raw);
    const plain = parsePlainAmount(raw, maxAmount);
    const addOption = (main, detail, onChoose) => {
      const option = make(doc, 'div', 'food-picker__option');
      option.id = `${listId}-${list.children.length}`;
      option.setAttribute('role', 'option');
      option.append(make(doc, 'span', '', main), make(doc, 'small', '', detail));
      option.addEventListener('pointerdown', (event) => event.preventDefault());
      option.addEventListener('click', (event) => {
        event.preventDefault();
        onChoose();
      });
      list.append(option);
    };
    if (plain !== null) {
      addOption(`${plain} kcal as a plain amount`, '', () => choosePlain(plain));
    }
    for (const item of items) {
      if (!folded || foldText(item.food.name).includes(folded) || foldText(item.text).includes(folded)) {
        addOption(item.text, item.kcalText, () => chooseFood(item));
      }
    }
    list.hidden = !list.children.length;
    food.setAttribute('aria-expanded', String(!list.hidden));
  }

  foodWrap.addEventListener('focusout', (event) => {
    if (!foodWrap.contains(event.relatedTarget)) {
      closeOptions();
    }
  });
  food.addEventListener('input', () => {
    chosen = null;
    const plain = parsePlainAmount(food.value, maxAmount);
    const wasPlain = plainAmount !== null;
    plainAmount = plain;
    quantity.disabled = disabled || plain !== null;
    if (plain !== null) {
      quantity.value = '';
    }
    else if (wasPlain && quantity.value === '') {
      quantity.value = '1';
    }
    update(true);
    showOptions();
  });
  food.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowDown' || (event.key === 'ArrowUp' && !list.hidden)) {
      event.preventDefault();
      if (list.hidden) {
        showOptions({ allowEmpty: true });
      }
      if (list.hidden) {
        return;
      }
      const options = [...list.children];
      if (!options.length) {
        return;
      }
      active = event.key === 'ArrowDown' ? (active + 1) % options.length : (active <= 0 ? options.length - 1 : active - 1);
      options.forEach((option, idx) => option.setAttribute('aria-selected', String(idx === active)));
      food.setAttribute('aria-activedescendant', options[active].id);
      options[active].scrollIntoView?.({ block: 'nearest' });
    }
    else if (event.key === 'Enter' && !event.isComposing && !list.hidden && active >= 0) {
      event.preventDefault();
      event.stopPropagation();
      list.children[active].click();
    }
    else if (event.key === 'Escape' && !list.hidden) {
      event.preventDefault();
      event.stopPropagation();
      closeOptions();
    }
  });
  quantity.addEventListener('input', () => update(true));
  update(false);

  return {
    element: root, foodInput: food, quantityInput: quantity, sum,
    read: () => currentRead,
    focus: () => food.focus(),
    reset() {
      chosen = null;
      plainAmount = null;
      food.value = '';
      quantity.disabled = disabled;
      quantity.value = '1';
      closeOptions();
      update(true);
    },
    setDisabled(next) {
      disabled = Boolean(next);
      food.disabled = disabled;
      quantity.disabled = disabled || plainAmount !== null;
      if (disabled) {
        closeOptions();
      }
    },
  };
}
