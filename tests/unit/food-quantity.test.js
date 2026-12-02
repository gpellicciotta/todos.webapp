import { expect, it } from 'vitest';
import { calculateFoodQuantity } from '../../src/js/core/food-quantity.js';

it.each([
  ['2', '1 piece', 89, 178], ['250 kcal', 'slice', 77, 250],
  ['500 g', '1 kg', 2000, 1000], ['250 ml', '1 l', 600, 150],
  ['250g', '100g baked', 77, 192.5], ['250 ml', '100 g', 77, 192.5],
  ['2,5', 'piece', 10, 25], ['2 cl', '1 dl', 100, 20],
  ['500 mg', 'g', 20, 10], ['1 g', '3 g', 1, 0.333],
  ['1/2', 'piece', 77, 38.5], ['1 1/2', 'piece', 10, 15],
  ['1 / 2', 'piece', 10, 5], ['½', 'piece', 10, 5],
  ['1½ kg', '100g', 77, 1155], ['1/3', 'piece', 1, 0.333],
  ['¼', 'piece', 8, 2], ['¾', 'piece', 8, 6], ['⅓', 'piece', 3, 1],
  ['⅔', 'piece', 3, 2], ['⅛', 'piece', 8, 1],
])('converts %s against %s', (input, name, kcal, total) => {
  expect(calculateFoodQuantity(input, { name, kcal }).total).toBe(total);
});

it.each(['0', '-1', '1.2345', 'abc', '250 oz', '1/0', '1.5/2', '0/2'])('rejects %s', (input) => {
  expect(calculateFoodQuantity(input, { name: '100g', kcal: 77 })).toBeNull();
});

it('rejects measures without a reference', () => {
  expect(calculateFoodQuantity('1 g', { name: 'slice', kcal: 77 })).toBeNull();
});

it.each(['1/3', '⅓'])('rounds the approximate equivalent for %s l', (fraction) => {
  const result = calculateFoodQuantity(`${fraction} l`, { name: '100 g', kcal: 77 });
  expect(result.prefix).toBe(`${fraction} l ≈ 333.333 g ÷ 100 g × 77 kcal = `);
  expect(result.total).toBe(256.667);
});
