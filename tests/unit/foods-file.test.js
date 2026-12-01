// @vitest-environment happy-dom
import { afterEach, describe, expect, it } from 'vitest';
import { createFood, listFoods } from '../../src/js/core/foods.js';
import { applyFoodsImport, exportFoods, parseFoodsFile, planFoodsImport } from '../../src/js/core/foods-file.js';

const food = (name, kcal = 10) => ({ name, 'info-url': null, units: [{ name: 'piece', kcal, description: null }] });
const bytes = (value) => new TextEncoder().encode(JSON.stringify(value));
afterEach(() => localStorage.clear());

describe('foods exchange', () => {
  it('round-trips unknown fields and exports only valid foods', () => {
    createFood({ ...food('Crème'), extra: true });
    const result = exportFoods({ now: new Date('2026-01-02T00:00:00Z') });
    expect(result.fileName).toBe('todos-foods-2026-01-02.json');
    expect(parseFoodsFile(new TextEncoder().encode(result.text)).items[0].extra).toBe(true);
  });
  it('reads counters exports and windows-1252', () => {
    const input = '{"food-items":[{"name":"Crème","units":[{"name":"piece","value":4}]},{"name":"Deleted","deletion-time":"now"}]}';
    const data = Uint8Array.from([...input].map((c) => c.charCodeAt(0)));
    expect(parseFoodsFile(data).items).toEqual([food('Crème', 4)]);
  });
  it('rejects wrong formats, versions, and arrays', () => {
    expect(() => parseFoodsFile(bytes({ format: 'wrong', version: 1, items: [] }))).toThrow(/format/i);
    expect(() => parseFoodsFile(bytes({ format: 'todos-foods', version: 2, items: [] }))).toThrow(/version/i);
    expect(() => parseFoodsFile(bytes([]))).toThrow(/object/i);
  });
  it('reports invalid and duplicate names', () => {
    const parsed = parseFoodsFile(bytes({ format: 'todos-foods', version: 1, items: [food('Apple'), food('apple'), { name: 'Bad' }] }));
    expect(parsed.items).toHaveLength(1);
    expect(parsed.invalid).toHaveLength(2);
  });
  it('merges by folded name without deleting and keeps IDs', () => {
    const id = createFood(food('aardappelen')).id;
    createFood(food('Keep'));
    const plan = planFoodsImport([food('Aardappelen', 20), food('New')]);
    expect([plan.add.length, plan.replace.length, plan.unchanged.length]).toEqual([1, 1, 0]);
    applyFoodsImport(plan);
    expect(listFoods()).toHaveLength(3);
    expect(listFoods().find((entry) => entry.id === id).food.units[0].kcal).toBe(20);
    expect(planFoodsImport([food('Aardappelen', 20)]).unchanged).toHaveLength(1);
  });
});
