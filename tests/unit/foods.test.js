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
const food = (name = 'Potatoes') => ({ name, 'info-url': null, units: [{ name: '100g baked', kcal: 122 }] });

describe('food store', () => {
  it('normalizes valid values, drops description, and preserves unknown fields', () => {
    const normalized = validateFood({
      ...food(' Potatoes '),
      extra: 1,
      'info-url': '  ',
      units: [{ name: ' bowl ', kcal: 0, description: 'old note', extra: true }],
    }).food;
    expect(normalized).toEqual({ name: 'Potatoes', extra: 1, 'info-url': null, units: [{ name: 'bowl', kcal: 0, extra: true }] });
    expect('description' in normalized.units[0]).toBe(false);
  });

  it('drops description when loading or saving legacy stored foods', () => {
    const store = storage(); const get = () => store;
    store.setItem('todos.food.legacy', JSON.stringify({
      name: 'Apple',
      'info-url': null,
      units: [{ name: 'piece', kcal: 50, description: 'crisp' }],
    }));
    const loaded = getFood('legacy', get);
    expect(loaded.errors).toBeNull();
    expect(loaded.food).toEqual({ name: 'Apple', 'info-url': null, units: [{ name: 'piece', kcal: 50 }] });
    expect('description' in loaded.food.units[0]).toBe(false);
    const { id } = createFood({ name: 'Pear', 'info-url': null, units: [{ name: 'piece', kcal: 60, description: 'sweet' }] }, get);
    expect('description' in JSON.parse(store.getItem(`todos.food.${id}`)).units[0]).toBe(false);
  });

  it('reports invalid fields and duplicate units by path', () => {
    for (const [value, path] of [
      [null, 'name'], [{ ...food(''), 'info-url': 'ftp://example.com' }, 'info-url'],
      [food('x'.repeat(101)), 'name'],
      [{ ...food(), units: Array(21).fill(food().units[0]) }, 'units'],
      [{ ...food(), units: [{ name: '', kcal: -1 }] }, 'units.0.name'],
      [{ ...food(), units: [{ name: 'a', kcal: 1.0001 }] }, 'units.0.kcal'],
      [{ ...food(), units: [{ name: 'a', kcal: 100000 }] }, 'units.0.kcal'],
      [{ ...food(), units: [{ name: 'Crème', kcal: 1 }, { name: 'creme', kcal: 1 }] }, 'units.1.name'],
    ]) {
      expect(Object.keys(validateFood(value).errors)).toContain(path);
    }
    expect(validateFood({ ...food(), units: [{ name: 'a', kcal: 1, description: 5 }] }).errors).toBeUndefined();
    expect(validateFood({ ...food(), units: [{ name: 'a', kcal: 1, description: 'x'.repeat(201) }] }).errors).toBeUndefined();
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
