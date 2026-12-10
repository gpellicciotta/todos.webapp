// @vitest-environment happy-dom
import { expect, it, vi } from 'vitest';
import { createFoodPicker } from '../../src/js/views/food-picker.js';

it.each([
  ['2', '100g', '2 × 77 kcal = 154 kcal', 154, 'Bread · 2 × 100g', 2],
  ['250g', '100g', '250 g ÷ 100 g × 77 kcal = 192.5 kcal', 192.5, 'Bread · 250 g (100g)', 2.5],
  ['250 ml', '100g', '250 ml ≈ 250 g ÷ 100 g × 77 kcal = 192.5 kcal', 192.5, 'Bread · 250 ml (100g)', 2.5],
  ['1/3 l', '100 g', '1/3 l ≈ 333.333 g ÷ 100 g × 77 kcal = 256.667 kcal', 256.667, 'Bread · 1/3 l (100 g)', 3.333],
  ['1/2', 'piece', '1/2 × 77 kcal = 38.5 kcal', 38.5, 'Bread · 1/2 × piece', 0.5],
  ['1  1/2 kg', '100g', '1 1/2 kg ÷ 100 g × 77 kcal = 1155 kcal', 1155, 'Bread · 1 1/2 kg (100g)', 15],
  ['120 kcal', '100g', '120 kcal', 120, 'Bread · 120 kcal (100g)', 1.558],
  ['250 g', '1 slice', '1 slice has no weight or volume; enter a count or kcal.', null, null, null],
])('handles quantity %s for %s', (value, name, status, expectedAmount, expectedLabel, expectedQty) => {
  const picker = createFoodPicker({ document, foods: [{ food: { name: 'Bread', units: [{ name, kcal: 77 }] } }] });
  const food = picker.element.querySelector('[name="food"]');
  food.value = 'Bread';
  food.dispatchEvent(new Event('input'));
  picker.element.querySelector('[role="option"]').click();
  const quantity = picker.element.querySelector('[name="quantity"]');
  quantity.value = value;
  quantity.dispatchEvent(new Event('input'));
  expect(picker.element.querySelector('[aria-live]').textContent).toBe(status);
  const result = picker.read();
  expect(result.invalid).toBe(expectedAmount === null);
  expect(result.entry).toEqual(expectedAmount === null ? null : {
    amount: expectedAmount, label: expectedLabel, food: { name: 'Bread', unit: name, 'unit-kcal': 77, quantity: expectedQty },
  });
});

it('lists one option per unit for "pota" in saved order without Unit or Add', () => {
  const picker = createFoodPicker({ document, foods: [
    { food: { name: 'Potatoes', units: [{ name: '100g baked', kcal: 122 }, { name: '100g boiled', kcal: 77 }, { name: '1 medium', kcal: 130 }] } },
    { food: { name: 'Sweet potato', units: [{ name: '100g baked', kcal: 90 }] } },
    { food: { name: 'Empty potato', units: [] } },
  ] });
  expect([picker.element.querySelector('legend'), picker.element.querySelector('select'), picker.element.querySelector('button')]).toEqual([null, null, null]);
  const food = picker.element.querySelector('[name="food"]');
  food.value = 'pota';
  food.dispatchEvent(new Event('input'));
  expect([...picker.element.querySelectorAll('[role="option"]')].map((n) => [n.querySelector('span').textContent, n.querySelector('small').textContent])).toEqual([
    ['Potatoes, 100g baked', '122 kcal'], ['Potatoes, 100g boiled', '77 kcal'],
    ['Potatoes, 1 medium', '130 kcal'], ['Sweet potato, 100g baked', '90 kcal'],
  ]);
  expect(picker.read()).toEqual({ entry: null, invalid: true, error: 'Choose a food or enter kcal.' });
});

it('offers "250 kcal as a plain amount" for "250" and disables Quantity', () => {
  const onChange = vi.fn();
  const picker = createFoodPicker({ document, onChange, foods: [{ food: { name: 'Croissant', units: [{ name: '1 piece', kcal: 230 }] } }] });
  const food = picker.element.querySelector('[name="food"]');
  const quantity = picker.element.querySelector('[name="quantity"]');
  food.value = '250';
  food.dispatchEvent(new Event('input'));
  const option = picker.element.querySelector('[role="option"]');
  expect(option.querySelector('span').textContent).toBe('250 kcal as a plain amount');
  expect([quantity.disabled, quantity.value, picker.element.querySelector('[aria-live]').textContent]).toEqual([true, '', '= 250 kcal']);
  expect(picker.read()).toEqual({ entry: { amount: 250 }, invalid: false, error: null });
  option.click();
  expect([picker.element.querySelector('[role="listbox"]').hidden, food.value, quantity.disabled]).toEqual([true, '250', true]);
  expect(onChange).toHaveBeenCalled();
  food.value = 'Croi';
  food.dispatchEvent(new Event('input'));
  expect([quantity.disabled, quantity.value, picker.element.querySelector('[aria-live]').textContent]).toEqual([false, '1', '']);
});

it('filters accents, defaults Quantity to 1 on choice, and formats Croissant comment', () => {
  const picker = createFoodPicker({ document, foods: [
    { food: { name: 'Café', units: [{ name: 'cup', kcal: 4 }, { name: 'mug', kcal: 6 }] } },
    { food: { name: 'Croissant', units: [{ name: '1 piece', kcal: 230 }] } },
  ] });
  const food = picker.element.querySelector('[name="food"]');
  const quantity = picker.element.querySelector('[name="quantity"]');
  food.value = 'cafe';
  food.dispatchEvent(new Event('input'));
  const options = picker.element.querySelectorAll('[role="option"]');
  expect(options).toHaveLength(2);
  options[1].click();
  expect([food.value, quantity.value, picker.element.querySelector('[aria-live]').textContent]).toEqual(['Café, mug', '1', '1 × 6 kcal = 6 kcal']);
  quantity.value = '2';
  food.value = 'Croissant';
  food.dispatchEvent(new Event('input'));
  picker.element.querySelector('[role="option"]').click();
  expect(quantity.value).toBe('1');
  quantity.value = '2';
  quantity.dispatchEvent(new Event('input'));
  expect(picker.read().entry).toEqual({
    amount: 460, label: 'Croissant · 2 × 1 piece', food: { name: 'Croissant', unit: '1 piece', 'unit-kcal': 230, quantity: 2 },
  });
});

it('shows suggestions only after typing or ArrowDown, not on focus', () => {
  document.body.innerHTML = '';
  const picker = createFoodPicker({ document, foods: [
    { food: { name: 'Potatoes', units: [{ name: '100g baked', kcal: 122 }, { name: '100g boiled', kcal: 77 }] } },
    { food: { name: 'Croissant', units: [{ name: '1 piece', kcal: 230 }] } },
  ] });
  document.body.append(picker.element);
  const food = picker.element.querySelector('[name="food"]');
  const quantity = picker.element.querySelector('[name="quantity"]');
  const list = picker.element.querySelector('[role="listbox"]');

  // Focusing an empty field shows no suggestions, and ArrowUp keeps them closed.
  food.focus();
  expect([list.hidden, food.getAttribute('aria-expanded')]).toEqual([true, 'false']);
  food.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowUp', bubbles: true }));
  expect([list.hidden, food.getAttribute('aria-expanded')]).toEqual([true, 'false']);

  // ArrowDown in an empty field opens the full catalogue and activates the first option.
  food.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
  expect([list.hidden, food.getAttribute('aria-expanded'), list.querySelectorAll('[role="option"]').length]).toEqual([false, 'true', 3]);
  expect(food.getAttribute('aria-activedescendant')).toBe(list.children[0].id);
  food.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
  expect([list.hidden, food.getAttribute('aria-expanded'), food.hasAttribute('aria-activedescendant')]).toEqual([true, 'false', false]);

  // Typing opens filtered suggestions; clearing the field closes them again.
  food.value = 'Pot';
  food.dispatchEvent(new Event('input'));
  expect([list.hidden, food.getAttribute('aria-expanded'), list.querySelectorAll('[role="option"]').length]).toEqual([false, 'true', 2]);
  food.value = '';
  food.dispatchEvent(new Event('input'));
  expect([list.hidden, food.getAttribute('aria-expanded'), food.hasAttribute('aria-activedescendant')]).toEqual([true, 'false', false]);
  food.value = '   ';
  food.dispatchEvent(new Event('input'));
  expect([list.hidden, food.getAttribute('aria-expanded')]).toEqual([true, 'false']);

  // A field that already holds a chosen food opens nothing on focus; typing reopens the list.
  food.value = 'Croi';
  food.dispatchEvent(new Event('input'));
  list.querySelector('[role="option"]').click();
  expect([food.value, list.hidden]).toEqual(['Croissant, 1 piece', true]);
  quantity.focus();
  food.focus();
  expect([list.hidden, food.getAttribute('aria-expanded')]).toEqual([true, 'false']);
  food.value = 'Crois';
  food.dispatchEvent(new Event('input'));
  expect([list.hidden, food.getAttribute('aria-expanded'), list.querySelectorAll('[role="option"]').length]).toEqual([false, 'true', 1]);
});

it('closes suggestions on a pointer choice, focus loss, and Escape', () => {
  document.body.innerHTML = '';
  const picker = createFoodPicker({ document, foods: [{ food: { name: 'Potatoes', units: [{ name: '100g baked', kcal: 122 }] } }] });
  document.body.append(picker.element);
  const food = picker.element.querySelector('[name="food"]');
  const quantity = picker.element.querySelector('[name="quantity"]');
  const list = picker.element.querySelector('[role="listbox"]');
  food.focus();
  food.value = 'Pot';
  food.dispatchEvent(new Event('input'));
  picker.element.querySelector('[role="option"]').click();
  expect([food.value, picker.element.querySelector('[aria-live]').textContent, list.hidden, food.getAttribute('aria-expanded')])
    .toEqual(['Potatoes, 100g baked', '1 × 122 kcal = 122 kcal', true, 'false']);
  food.focus();
  food.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
  expect([list.hidden, food.hasAttribute('aria-activedescendant')]).toEqual([false, true]);
  quantity.focus();
  expect([list.hidden, food.getAttribute('aria-expanded'), food.hasAttribute('aria-activedescendant')]).toEqual([true, 'false', false]);
  food.focus();
  food.value = 'Pot';
  food.dispatchEvent(new Event('input'));
  food.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
  food.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
  expect([list.hidden, food.value, food.hasAttribute('aria-activedescendant')]).toEqual([true, 'Pot', false]);
});

it('moves focus to Quantity and selects it once a food is chosen, and selects the chosen food on click', () => {
  const picker = createFoodPicker({ document, foods: [{ food: { name: 'Bread', units: [{ name: 'slice', kcal: 77 }] } }] });
  document.body.replaceChildren(picker.element);
  const { foodInput: food, quantityInput: quantity } = picker;
  picker.focus();
  expect(document.activeElement).toBe(food);
  food.value = 'Bread';
  food.dispatchEvent(new Event('input'));
  picker.element.querySelector('[role="option"]').click();
  expect(document.activeElement).toBe(quantity);
  expect([quantity.selectionStart, quantity.selectionEnd]).toEqual([0, 1]);
  // The click that gives the field the focus selects all; a click in the focused field places the caret.
  const press = () => {
    food.dispatchEvent(new Event('pointerdown'));
    food.focus();
    food.setSelectionRange(2, 2);
    food.click();
    return [food.selectionStart, food.selectionEnd];
  };
  expect(press()).toEqual([0, 'Bread, slice'.length]);
  expect(press()).toEqual([2, 2]);
});

it('keeps the focus on Food once a plain amount is chosen', () => {
  const picker = createFoodPicker({ document });
  document.body.replaceChildren(picker.element);
  picker.focus();
  picker.foodInput.value = '250';
  picker.foodInput.dispatchEvent(new Event('input'));
  picker.element.querySelector('[role="option"]').click();
  expect(document.activeElement).toBe(picker.foodInput);
});

it.each([
  ['a food', { kind: 'food', name: 'Bread', unit: 'slice', unitKcal: 77, quantityText: '2.5', missing: false }, 'quantity', '2.5'],
  ['a plain amount', { kind: 'plain', amount: 250 }, 'food', '250'],
])('focuses and selects the field to change when it holds %s', (_label, initial, name, value) => {
  const picker = createFoodPicker({ document, initial });
  document.body.replaceChildren(picker.element);
  picker.focus();
  const input = picker.element.querySelector(`[name="${name}"]`);
  expect(document.activeElement).toBe(input);
  expect([input.selectionStart, input.selectionEnd]).toEqual([0, value.length]);
});
