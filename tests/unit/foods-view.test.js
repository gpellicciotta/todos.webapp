// @vitest-environment happy-dom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { createFood, listFoods } from '../../src/js/core/foods.js';
import { mountFoodEditor, mountFoods } from '../../src/js/views/foods.js';

afterEach(() => localStorage.clear());

describe('foods screen', () => {
  it('uses the outlined empty icon only when the catalogue is empty', () => {
    const root = document.createElement('div');
    const view = mountFoods(root, {});
    const icon = root.querySelector('.empty-state__icon');
    expect(icon.classList.contains('icon')).toBe(true);
    expect(icon.hasAttribute('hidden')).toBe(false);
    createFood({ name: 'Apple', units: [] });
    const input = root.querySelector('input[aria-label="Search or add a food"]');
    expect(input.type).toBe('text');
    input.value = 'Pear';
    input.dispatchEvent(new Event('input'));
    expect(icon.hasAttribute('hidden')).toBe(true);
    view.destroy();
  });
  it('renders aligned unit lines and creates a food from search', () => {
    const root = document.createElement('div');
    const navigate = vi.fn();
    createFood({ name: 'Éclair', units: [{ name: 'piece', kcal: 100, description: 'fresh' }] });
    const view = mountFoods(root, { navigate });
    expect(root.querySelector('.food-row__kcal').textContent).toBe('100 kcal');
    expect(root.querySelector('.food-row__unit').textContent).toBe('piece');
    expect(root.querySelector('.food-row__note').textContent).toBe('fresh');
    const input = root.querySelector('input[aria-label="Search or add a food"]');
    input.value = 'Pear';
    input.dispatchEvent(new Event('input'));
    expect(root.textContent).toContain('No food matches "Pear".');
    root.querySelector('form').dispatchEvent(new Event('submit', { cancelable: true }));
    expect(listFoods().find(({ food }) => food.name === 'Pear').food.units).toEqual([]);
    expect(navigate).toHaveBeenCalled();
    expect(root.textContent).toContain('No units yet');
    input.value = 'eclair';
    input.dispatchEvent(new Event('input'));
    expect(root.textContent).toContain('1 of 2 foods');
    root.querySelector('form').dispatchEvent(new Event('submit', { cancelable: true }));
    expect(listFoods()).toHaveLength(2);
    expect(navigate).toHaveBeenCalledTimes(2);
    view.destroy();
  });
  it('lists, finds, and shows the empty state', () => {
    const root = document.createElement('div');
    const view = mountFoods(root, {});
    expect(root.textContent).toContain('No foods yet.');
    expect(root.querySelectorAll('button').length).toBeGreaterThanOrEqual(2);
    expect([...root.querySelectorAll('button')].find((button) => button.textContent === 'Export foods').disabled).toBe(true);
    createFood({ name: 'Éclair', units: [{ name: 'piece', kcal: 100 }] });
    createFood({ name: 'Apple', units: [{ name: 'piece', kcal: 50 }] });
    const input = root.querySelector('input[aria-label="Search or add a food"]');
    input.value = 'eclair';
    input.dispatchEvent(new Event('input'));
    expect(root.textContent).toContain('Éclair');
    expect(root.textContent).not.toContain('Apple');
    view.destroy();
  });

  it('validates fields and restores a deleted food', () => {
    const body = document.createElement('div');
    document.body.append(body);
    const panel = { body, document, setTitle: vi.fn(), close: vi.fn() };
    const toaster = { show: vi.fn() };
    const existing = createFood({ name: 'Apple', units: [{ name: 'piece', kcal: 50 }] });
    const editor = mountFoodEditor(panel, { params: {} }, { toaster, navigate: vi.fn() });
    body.querySelector('form').dispatchEvent(new Event('submit', { cancelable: true }));
    expect(body.textContent).toContain('Name must contain');
    const inputs = body.querySelectorAll('input');
    inputs[0].value = 'Apple';
    inputs[2].value = 'piece';
    inputs[3].value = '-1';
    body.querySelector('form').dispatchEvent(new Event('submit', { cancelable: true }));
    expect(body.textContent).toContain('already exists');
    expect(body.textContent).toContain('Calories must be');
    expect(document.activeElement).toBe(inputs[0]);
    body.querySelector('[data-remove-unit]').click();
    expect(body.querySelectorAll('[data-remove-unit]')).toHaveLength(0);
    editor.destroy();
    mountFoodEditor(panel, { params: { foodId: existing.id } }, { toaster, navigate: vi.fn() });
    [...body.querySelectorAll('button')].find((button) => button.textContent === 'Delete food').click();
    expect(listFoods()).toHaveLength(0);
    toaster.show.mock.calls.at(-1)[1].onAction();
    expect(listFoods()[0].id).toBe(existing.id);
    body.remove();
  });
});
