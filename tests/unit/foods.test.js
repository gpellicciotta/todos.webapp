import { describe, expect, it, vi } from 'vitest';
import { announceSettings, isSyncedSetting, readPendingSettings } from '../../src/js/core/preferences.js';
import { createFood, deleteFood, findFoods, getFood, listFoods, onFoodsChange, restoreFood, updateFood, validateFood } from '../../src/js/core/foods.js';

function storage() {
  const data = new Map();
  return { get length() {
    return data.size;
  }, key: (i) => [...data.keys()][i] ?? null,
  getItem: (key) => data.get(key) ?? null, setItem: (key, value) => data.set(key, String(value)), removeItem: (key) => data.delete(key) };
}
const food = (name = 'Potatoes') => ({ name, 'info-url': null, units: [{ name: '100g baked', kcal: 122, description: null }] });

describe('food store', () => {
  it('normalizes valid values and preserves unknown fields', () => {
    expect(validateFood({ ...food(' Potatoes '), extra: 1, 'info-url': '  ', units: [{ name: ' bowl ', kcal: 0, description: ' ' , extra: true }] }).food)
      .toEqual({ name: 'Potatoes', extra: 1, 'info-url': null, units: [{ name: 'bowl', kcal: 0, description: null, extra: true }] });
  });

  it('reports invalid fields and duplicate units by path', () => {
    for (const [value, path] of [
      [null, 'name'], [{ ...food(''), 'info-url': 'ftp://example.com' }, 'info-url'],
      [food('x'.repeat(101)), 'name'],
      [{ ...food(), units: Array(21).fill(food().units[0]) }, 'units'],
      [{ ...food(), units: [{ name: '', kcal: -1, description: 'x'.repeat(201) }] }, 'units.0.name'],
      [{ ...food(), units: [{ name: 'a', kcal: 1.0001, description: null }] }, 'units.0.kcal'],
      [{ ...food(), units: [{ name: 'a', kcal: 100000, description: null }] }, 'units.0.kcal'],
      [{ ...food(), units: [{ name: 'Crème', kcal: 1 }, { name: 'creme', kcal: 1 }] }, 'units.1.name'],
      [{ ...food(), units: [{ name: 'a', kcal: 1, description: 5 }] }, 'units.0.description'],
    ]) {
      expect(Object.keys(validateFood(value).errors)).toContain(path);
    }
  });

  it('accepts a food without units', () => {
    expect(validateFood({ ...food(), units: [] }).food.units).toEqual([]);
  });

  it('writes, finds, updates, deletes and restores synced foods', () => {
    const store = storage(); const get = () => store;
    const { id } = createFood(food('Crème'), get);
    expect(id).toMatch(/^[0-9a-f-]{14}7[0-9a-f-]+$/);
    expect(isSyncedSetting(`todos.food.${id}`)).toBe(true);
    expect(readPendingSettings(get)).toContain(`todos.food.${id}`);
    expect(createFood(food('creme'), get).errors).toHaveProperty('name');
    const other = createFood(food('Aardappelen'), get).id;
    expect(listFoods(get).map((entry) => entry.food.name)).toEqual(['Aardappelen', 'Crème']);
    expect(findFoods('aardap', get).map((entry) => entry.id)).toEqual([other]);
    expect(findFoods('creme', get).map((entry) => entry.id)).toEqual([id]);
    expect(updateFood(other, food('CREME'), get).errors).toHaveProperty('name');
    updateFood(id, food('Cream'), get);
    const removed = deleteFood(id, get);
    expect(removed.name).toBe('Cream');
    expect(getFood(id, get)).toBeNull();
    expect(readPendingSettings(get)).toContain(`todos.food.${id}`);
    restoreFood(id, removed, get);
    expect(getFood(id, get).food).toEqual(removed);
  });

  it('lists malformed and invalid stored values without throwing', () => {
    const store = storage(); const get = () => store;
    store.setItem('todos.food.bad', '{');
    store.setItem('todos.food.invalid', JSON.stringify(food('')));
    expect(listFoods(get)).toHaveLength(2);
    expect(getFood('bad', get).errors).toBeDefined();
    expect(getFood('invalid', get).errors).toBeDefined();
  });

  it('notifies for local and downloaded foods only, and unsubscribes', () => {
    const get = () => storage(); const listener = vi.fn();
    const off = onFoodsChange(listener);
    createFood(food(), get);
    announceSettings(['todos.view.tasks']);
    announceSettings(['todos.food.remote']);
    expect(listener).toHaveBeenCalledTimes(2);
    off();
    announceSettings(['todos.food.remote']);
    expect(listener).toHaveBeenCalledTimes(2);
  });
});
