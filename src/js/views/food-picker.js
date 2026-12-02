import { make } from '../ui/dom.js';
import { foldText } from '../core/list-find.js';
import { calculateFoodQuantity, parseFoodQuantity } from '../core/food-quantity.js';

export function growLogComment(comment) {
  comment.style.blockSize = 'auto';
  comment.style.blockSize = `${comment.scrollHeight + comment.offsetHeight - comment.clientHeight}px`;
}

export function createFoodPicker({ document: doc = globalThis.document, foods, amount, comment }) {
  const entries = foods.filter((entry) => entry.food?.units?.length);
  const root = make(doc, 'fieldset', 'food-picker');
  root.append(make(doc, 'legend', '', 'From food catalogue'));
  const fields = make(doc, 'div', 'food-picker__fields');
  function field(name, title, tag) {
    const wrap = make(doc, 'label', `food-picker__field food-picker__${name}`);
    const control = make(doc, tag, 'field__control');
    control.name = name === 'unit' ? 'food-unit' : name;
    wrap.append(make(doc, 'span', '', title), control);
    fields.append(wrap);
    return control;
  }
  const food = field('food', 'Food', 'input');
  food.placeholder = 'Find a food';
  food.autocomplete = 'off';
  const list = make(doc, 'div', 'food-picker__options');
  list.id = `food-options-${Math.random().toString(36).slice(2)}`;
  list.setAttribute('role', 'listbox');
  list.hidden = true;
  food.setAttribute('role', 'combobox');
  food.setAttribute('aria-autocomplete', 'list');
  food.setAttribute('aria-controls', list.id);
  food.setAttribute('aria-expanded', 'false');
  food.parentElement.append(list);
  const unit = field('unit', 'Unit', 'select');
  const quantity = field('quantity', 'Quantity', 'input');
  Object.assign(quantity, { type: 'text', value: '1', inputMode: 'text', autocomplete: 'off', placeholder: '1, 250 g, 120 kcal', title: 'Enter a count or fraction, with optional mg, g, kg, ml, cl, dl, l, or kcal.' });
  const sum = make(doc, 'div', 'food-picker__sum');
  const status = make(doc, 'p', 'food-picker__text');
  status.setAttribute('aria-live', 'polite');
  const add = make(doc, 'button', 'button button--secondary food-picker__apply', '↓ Add');
  add.type = 'button';
  add.title = 'Add to Amount and Comment';
  sum.append(status, add);
  root.append(fields, sum);
  let chosen = null;
  let active = -1;
  function closeOptions() {
    list.hidden = true;
    food.setAttribute('aria-expanded', 'false');
    food.removeAttribute('aria-activedescendant');
    active = -1;
  }
  function update() {
    const parsed = parseFoodQuantity(quantity.value);
    const selected = chosen?.units[Number(unit.value)];
    const result = selected && calculateFoodQuantity(quantity.value, selected);
    const max = amount.max ? Number(amount.max) : 999_999_999_999.999;
    const exceedsMax = result && (result.total > max || (Number(amount.value) || 0) + result.total > max);
    add.disabled = !result || exceedsMax;
    if (!chosen) {
      status.textContent = 'Choose a food to see its kcal.';
    }
    else if (!parsed) {
      status.textContent = 'Enter a quantity above 0, such as 2, 250 g, or 120 kcal.';
    }
    else if (!result) {
      status.textContent = `${selected.name} has no weight or volume; enter a count or kcal.`;
    }
    else if (exceedsMax) {
      status.textContent = 'Amount exceeds the maximum.';
    }
    else {
      status.textContent = result.prefix;
      status.append(make(doc, 'strong', '', `${result.total} kcal`));
    }
  }
  function clearUnit() {
    unit.replaceChildren(make(doc, 'option', '', 'Choose a food first'));
    unit.disabled = true;
  }
  function choose(entry) {
    chosen = entry.food;
    food.value = chosen.name;
    unit.replaceChildren();
    chosen.units.forEach((item, index) => {
      const option = make(doc, 'option', '', `${item.name} · ${item.kcal} kcal`);
      option.value = String(index);
      unit.append(option);
    });
    unit.disabled = false;
    closeOptions();
    update();
  }
  function showOptions() {
    list.replaceChildren();
    active = -1;
    entries.filter((entry) => foldText(entry.food.name).includes(foldText(food.value.trim()))).forEach((entry, index) => {
      const option = make(doc, 'div', 'food-picker__option');
      option.id = `${list.id}-${index}`;
      option.setAttribute('role', 'option');
      option.append(make(doc, 'span', '', entry.food.name), make(doc, 'small', '', entry.food.units.map((item) => `${item.name} ${item.kcal} kcal`).join(' · ')));
      option.addEventListener('pointerdown', (event) => event.preventDefault());
      option.addEventListener('click', (event) => {
        event.preventDefault();
        choose(entry);
      });
      list.append(option);
    });
    list.hidden = !list.children.length;
    food.setAttribute('aria-expanded', String(!list.hidden));
  }
  food.addEventListener('focus', showOptions);
  food.parentElement.addEventListener('focusout', (event) => {
    if (!food.parentElement.contains(event.relatedTarget)) {
      closeOptions();
    }
  });
  food.addEventListener('input', () => {
    chosen = null; clearUnit(); update(); showOptions(); 
  });
  food.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      if (list.hidden) {
        showOptions(); 
      }
      const options = [...list.children];
      if (!options.length) {
        return; 
      }
      active = event.key === 'ArrowDown' ? (active + 1) % options.length : (active <= 0 ? options.length - 1 : active - 1);
      options.forEach((option, index) => option.setAttribute('aria-selected', String(index === active)));
      food.setAttribute('aria-activedescendant', options[active].id);
    }
    else if (event.key === 'Enter' && !list.hidden && active >= 0) {
      event.preventDefault(); event.stopPropagation(); list.children[active].click();
    }
    else if (event.key === 'Escape' && !list.hidden) {
      event.stopPropagation(); closeOptions();
    }
  });
  unit.addEventListener('change', update);
  quantity.addEventListener('input', update);
  add.addEventListener('click', () => {
    if (add.disabled) {
      return; 
    }
    const selected = chosen.units[Number(unit.value)];
    const result = calculateFoodQuantity(quantity.value, selected);
    amount.value = String(Math.round(((Number(amount.value) || 0) + result.total) * 1000) / 1000);
    comment.value = [comment.value, `${result.text}${result.measured ? '' : ' ×'} ${chosen.name} (${selected.name})`].filter(Boolean).join('\n');
    comment.dispatchEvent(new Event('input', { bubbles: true }));
    chosen = null; food.value = ''; quantity.value = '1'; clearUnit(); update(); food.focus();
  });
  clearUnit(); update();
  return root;
}
