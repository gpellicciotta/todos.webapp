// @vitest-environment happy-dom
import { expect, it } from 'vitest';
import { createFoodPicker } from '../../src/js/views/food-picker.js';

it.each([
  ['2', '100g', '2 × 77 kcal = 154 kcal', '154', '2 × Bread (100g)'],
  ['250g', '100g', '250 g ÷ 100 g × 77 kcal = 192.5 kcal', '192.5', '250 g Bread (100g)'],
  ['250 ml', '100g', '250 ml ≈ 250 g ÷ 100 g × 77 kcal = 192.5 kcal', '192.5', '250 ml Bread (100g)'],
  ['1/3 l', '100 g', '1/3 l ≈ 333.333 g ÷ 100 g × 77 kcal = 256.667 kcal', '256.667', '1/3 l Bread (100 g)'],
  ['1/2', 'piece', '1/2 × 77 kcal = 38.5 kcal', '38.5', '1/2 × Bread (piece)'],
  ['1  1/2 kg', '100g', '1 1/2 kg ÷ 100 g × 77 kcal = 1155 kcal', '1155', '1 1/2 kg Bread (100g)'],
  ['120 kcal', '100g', '120 kcal', '120', '120 kcal Bread (100g)'],
  ['250 g', '1 slice', '1 slice has no weight or volume; enter a count or kcal.', '', ''],
])('handles quantity %s for %s', (value, name, status, expectedAmount, expectedComment) => {
  const amount = document.createElement('input');
  const comment = document.createElement('textarea');
  const picker = createFoodPicker({ document, amount, comment, foods: [
    { food: { name: 'Bread', units: [{ name, kcal: 77 }] } },
  ] });
  const food = picker.querySelector('[name="food"]');
  food.value = 'Bread';
  food.dispatchEvent(new Event('input'));
  picker.querySelector('[role="option"]').click();
  const quantity = picker.querySelector('[name="quantity"]');
  quantity.value = value;
  quantity.dispatchEvent(new Event('input'));
  expect(picker.querySelector('[aria-live]').textContent).toBe(status);
  expect(picker.querySelector('button').disabled).toBe(!expectedAmount);
  picker.querySelector('button').click();
  expect(amount.value).toBe(expectedAmount);
  expect(comment.value).toBe(expectedComment);
});

it('adds a chosen food only when Add is pressed', () => {
  const amount = document.createElement('input');
  const comment = document.createElement('textarea');
  amount.value = '10';
  comment.value = 'Lunch';
  const picker = createFoodPicker({ document, amount, comment, foods: [
    { food: { name: 'Potatoes', units: [{ name: '100g baked', kcal: 122 }] } },
    { food: { name: 'Empty', units: [] } },
  ] });
  document.body.append(picker);
  const food = picker.querySelector('[name="food"]');
  food.value = 'pot';
  food.dispatchEvent(new Event('input'));
  picker.querySelector('[role="option"]').click();
  const quantity = picker.querySelector('[name="quantity"]');
  quantity.value = '1.5';
  quantity.dispatchEvent(new Event('input'));
  expect(amount.value).toBe('10');
  expect(comment.value).toBe('Lunch');
  picker.querySelector('button').click();
  expect(amount.value).toBe('193');
  expect(comment.value).toBe('Lunch\n1.5 × Potatoes (100g baked)');
  expect(document.activeElement).toBe(food);
  expect(food.value).toBe('');
  expect(quantity.value).toBe('1');
});

it('filters accents and excludes foods without units, then updates the selected unit sum', () => {
  const amount = document.createElement('input');
  const comment = document.createElement('textarea');
  const picker = createFoodPicker({ document, amount, comment, foods: [
    { food: { name: 'Café', units: [{ name: 'cup', kcal: 4 }, { name: 'mug', kcal: 6 }] } },
    { food: { name: 'Cafe empty', units: [] } },
  ] });
  const food = picker.querySelector('[name="food"]');
  const unit = picker.querySelector('[name="food-unit"]');
  expect(unit.disabled).toBe(true);
  food.value = 'cafe';
  food.dispatchEvent(new Event('input'));
  expect(picker.querySelectorAll('[role="option"]')).toHaveLength(1);
  picker.querySelector('[role="option"]').click();
  expect(unit.options[1].textContent).toBe('mug · 6 kcal');
  unit.value = '1';
  unit.dispatchEvent(new Event('change'));
  expect(picker.querySelector('[aria-live]').textContent).toContain('1 × 6 kcal = 6 kcal');
  expect(amount.value).toBe('');
  expect(comment.value).toBe('');
});

it('shows each suggested unit with its calories', () => {
  const picker = createFoodPicker({ document, amount: document.createElement('input'), comment: document.createElement('textarea'), foods: [
    { food: { name: 'Potatoes', units: [{ name: '100g baked', kcal: 122 }, { name: '100g boiled', kcal: 93 }] } },
  ] });
  const food = picker.querySelector('[name="food"]');
  food.value = 'pot';
  food.dispatchEvent(new Event('input'));
  expect(picker.querySelector('[role="option"] small').textContent).toBe('100g baked 122 kcal · 100g boiled 93 kcal');
});

it('closes suggestions on a pointer choice, focus loss, and Escape', () => {
  document.body.innerHTML = '';
  const picker = createFoodPicker({ document, amount: document.createElement('input'), comment: document.createElement('textarea'), foods: [
    { food: { name: 'Potatoes', units: [{ name: '100g baked', kcal: 122 }] } },
  ] });
  document.body.append(picker);
  const food = picker.querySelector('[name="food"]');
  const unit = picker.querySelector('[name="food-unit"]');
  const list = picker.querySelector('[role="listbox"]');
  food.focus();
  picker.querySelector('[role="option"]').click();
  expect(food.value).toBe('Potatoes');
  expect(unit.value).toBe('0');
  expect(picker.querySelector('[aria-live]').textContent).toContain('122 kcal');
  expect(list.hidden).toBe(true);
  expect(food.getAttribute('aria-expanded')).toBe('false');
  food.focus();
  food.blur();
  food.focus();
  food.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
  unit.focus();
  expect(list.hidden).toBe(true);
  expect(food.getAttribute('aria-expanded')).toBe('false');
  expect(food.hasAttribute('aria-activedescendant')).toBe(false);
  food.focus();
  food.value = 'Pot';
  food.dispatchEvent(new Event('input'));
  food.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
  food.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
  expect(list.hidden).toBe(true);
  expect(food.value).toBe('Pot');
  expect(food.hasAttribute('aria-activedescendant')).toBe(false);
});
