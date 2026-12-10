// @vitest-environment happy-dom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { createFood, listFoods } from '../../src/js/core/foods.js';
import { mountFoodEditor, mountFoods } from '../../src/js/views/foods.js';

afterEach(() => {
  localStorage.clear();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  vi.useRealTimers();
});

describe('foods screen', () => {
  it('focuses the first empty field when a food has a name', () => {
    const body = document.createElement('div');
    document.body.append(body);
    const food = createFood({ name: 'Pear', units: [] });
    const editor = mountFoodEditor({ body, document, setTitle: vi.fn() }, { params: { foodId: food.id } }, { toaster: { show: vi.fn() }, navigate: vi.fn() });
    expect(document.activeElement).toBe(document.body);
    editor.reveal({ focus: true });
    expect(document.activeElement).toBe(body.querySelectorAll('.editor-columns input')[1]);
    editor.destroy();
    body.remove();
  });
  it('moves saved units with Alt keys and keeps focus on the moved control', () => {
    const body = document.createElement('div');
    document.body.append(body);
    const food = createFood({ name: 'Apple', units: [{ name: 'piece', kcal: 50 }, { name: 'slice', kcal: 20 }] });
    const editor = mountFoodEditor({ body, document, setTitle: vi.fn() }, { params: { foodId: food.id } }, { toaster: { show: vi.fn() }, navigate: vi.fn() });
    let input = body.querySelector('input[aria-label="Unit name"]');
    input.focus();
    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', altKey: true, bubbles: true }));
    expect(listFoods()[0].food.units.map((unit) => unit.name)).toEqual(['slice', 'piece']);
    expect(document.activeElement.value).toBe('piece');
    expect(body.textContent).toContain('Moved piece to position 2 of 2.');
    document.activeElement.dispatchEvent(new KeyboardEvent('keydown', { key: 'Home', altKey: true, bubbles: true }));
    expect(listFoods()[0].food.units.map((unit) => unit.name)).toEqual(['piece', 'slice']);
    body.querySelector('.food-units__header button').click();
    input = document.activeElement;
    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', altKey: true, bubbles: true }));
    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
    expect([...body.querySelectorAll('input[aria-label="Unit name"]')].map((element) => element.value)).toEqual(['', 'piece', 'slice']);
    editor.destroy();
    body.remove();
  });
  it('inserts a new unit first and focuses its name', () => {
    const body = document.createElement('div');
    document.body.append(body);
    const food = createFood({ name: 'Apple', units: [{ name: 'piece', kcal: 50 }] });
    const editor = mountFoodEditor({ body, document, setTitle: vi.fn() }, { params: { foodId: food.id } }, { toaster: { show: vi.fn() }, navigate: vi.fn() });
    body.querySelector('.food-units__header button').click();
    const names = body.querySelectorAll('input[aria-label="Unit name"]');
    expect([...names].map((input) => input.value)).toEqual(['', 'piece']);
    expect(document.activeElement).toBe(names[0]);
    editor.destroy();
    body.remove();
  });
  it('saves valid food changes without a save button', () => {
    const body = document.createElement('div');
    const food = createFood({ name: 'Apple', units: [] });
    mountFoodEditor({ body, document, setTitle: vi.fn() }, { params: { foodId: food.id } }, { toaster: { show: vi.fn() }, navigate: vi.fn() });
    const name = body.querySelector('input');
    name.value = 'Pear';
    name.dispatchEvent(new Event('change'));
    expect(listFoods()[0].food.name).toBe('Pear');
    expect([...body.querySelectorAll('button')].some((button) => button.textContent === 'Save')).toBe(false);
    const url = body.querySelectorAll('input')[1];
    url.value = 'invalid';
    url.dispatchEvent(new Event('change'));
    expect(body.textContent).toContain('Use an HTTP or HTTPS URL');
    expect(listFoods()[0].food['info-url']).toBeNull();
    const addUnit = body.querySelector('.food-units__header button');
    expect(addUnit.textContent).toBe('Add unit');
    expect(addUnit.querySelector('svg use').getAttribute('href')).toContain('#plus');
    expect(body.querySelector('.food-units__note')).toBeNull();
    expect(body.querySelector('input[aria-label="Note"]')).toBeNull();
    addUnit.click();
    expect(body.querySelectorAll('[data-remove-unit]')).toHaveLength(2);
  });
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
    expect(root.querySelector('.food-row__note')).toBeNull();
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

  it('rejects invalid changes, restores units in place, and restores a deleted food', () => {
    const body = document.createElement('div');
    document.body.append(body);
    const panel = { body, document, setTitle: vi.fn(), close: vi.fn() };
    const toaster = { show: vi.fn() };
    createFood({ name: 'Pear', units: [] });
    const existing = createFood({ name: 'Apple', units: [{ name: 'piece', kcal: 50 }, { name: 'slice', kcal: 20 }] });
    const editor = mountFoodEditor(panel, { params: { foodId: existing.id } }, { toaster, navigate: vi.fn() });
    const inputs = body.querySelectorAll('input');
    inputs[0].value = 'Pear';
    inputs[0].dispatchEvent(new Event('change'));
    expect(body.textContent).toContain('already exists');
    expect(listFoods().find((item) => item.id === existing.id).food.name).toBe('Apple');
    inputs[3].value = '-1';
    inputs[3].dispatchEvent(new Event('change'));
    expect(body.textContent).toContain('Calories must be');
    body.querySelector('[data-remove-unit]').click();
    expect(listFoods().find((item) => item.id === existing.id).food.units.map((unit) => unit.name)).toEqual(['slice']);
    toaster.show.mock.calls.at(-1)[1].onAction();
    expect(listFoods().find((item) => item.id === existing.id).food.units.map((unit) => unit.name)).toEqual(['piece', 'slice']);
    editor.destroy();
    [...body.querySelectorAll('button')].find((button) => button.textContent === 'Delete food').click();
    expect(listFoods().find((item) => item.id === existing.id)).toBeUndefined();
    toaster.show.mock.calls.at(-1)[1].onAction();
    expect(listFoods().find((item) => item.id === existing.id)).toBeDefined();
    body.remove();
  });

  it('renders a sibling info link icon with tooltip only for foods with an info link', () => {
    const root = document.createElement('div');
    document.body.append(root);
    createFood({ name: 'Potatoes', 'info-url': 'https://example.com/potatoes', units: [{ name: '100g baked', kcal: 122 }] });
    createFood({ name: 'Rice', units: [{ name: '100g cooked', kcal: 130 }] });
    const view = mountFoods(root, {});
    const rows = root.querySelectorAll('.lists-view__rows > li');
    expect(rows).toHaveLength(2);
    const openLink = rows[0].querySelector('.food-row__open');
    const infoLink = rows[0].querySelector('.food-row__link');
    expect(infoLink).not.toBeNull();
    expect(openLink.contains(infoLink)).toBe(false);
    expect(infoLink.tagName).toBe('A');
    expect(infoLink.getAttribute('href')).toBe('https://example.com/potatoes');
    expect(infoLink.getAttribute('target')).toBe('_blank');
    expect(infoLink.getAttribute('rel')).toBe('noopener noreferrer');
    expect(infoLink.getAttribute('aria-label')).toBe('Open the info link of Potatoes');
    expect(infoLink.querySelector('svg')?.classList.contains('icon--sm')).toBe(true);
    expect(infoLink.querySelector('svg use')?.getAttribute('href')).toContain('#link');
    const describedBy = infoLink.getAttribute('aria-describedby');
    expect(describedBy).toBeTruthy();
    const tooltip = document.getElementById(describedBy);
    expect(tooltip?.getAttribute('role')).toBe('tooltip');
    expect(tooltip?.classList.contains('food-row__tooltip')).toBe(true);
    expect(tooltip?.textContent).toBe('Open https://example.com/potatoes');
    expect(rows[1].querySelector('.food-row__link')).toBeNull();
    view.destroy();
    expect(document.getElementById(describedBy)).toBeNull();
    root.remove();
  });

  it('probes an edited info link and shows reachable, unreachable, and timeout results while keeping the link saved', async () => {
    vi.useFakeTimers();
    const body = document.createElement('div');
    document.body.append(body);
    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);
    const existing = createFood({ name: 'Apple', 'info-url': 'https://example.com/initial', units: [] });
    const editor = mountFoodEditor({ body, document, setTitle: vi.fn() }, { params: { foodId: existing.id } }, { toaster: { show: vi.fn() }, navigate: vi.fn() });
    // Opening an existing food probes nothing.
    expect(fetchMock).not.toHaveBeenCalled();

    const url = body.querySelectorAll('.editor-columns input')[1];
    const status = body.querySelector('.field__status');
    expect(status).not.toBeNull();
    expect(status.hidden).toBe(true);

    // Reachable host resolves.
    fetchMock.mockResolvedValueOnce(new Response(null, { status: 200 }));
    url.value = 'https://example.com/works';
    url.dispatchEvent(new Event('change'));
    expect(fetchMock).toHaveBeenCalledWith('https://example.com/works', expect.objectContaining({
      mode: 'no-cors',
      credentials: 'omit',
      cache: 'no-store',
    }));
    expect(status.hidden).toBe(true);
    await vi.waitFor(() => {
      expect(status.hidden).toBe(false);
    });
    expect(status.textContent).toContain('Link works');
    expect(status.querySelector('svg use')?.getAttribute('href')).toContain('#check');
    expect(url.getAttribute('aria-invalid')).toBe('false');
    await vi.advanceTimersByTimeAsync(150);
    expect(document.querySelector('[data-live-region="polite"]')?.textContent).toBe('Link works');

    // Rejecting probe shows saved-anyway text and keeps link stored.
    fetchMock.mockRejectedValueOnce(new TypeError('Failed to fetch'));
    url.value = 'https://example.com/broken';
    url.dispatchEvent(new Event('change'));
    await vi.waitFor(() => {
      expect(status.hidden).toBe(false);
    });
    expect(status.textContent).toBe('Could not reach this link. It is saved anyway.');
    expect(url.getAttribute('aria-invalid')).toBe('false');
    expect(listFoods()[0].food['info-url']).toBe('https://example.com/broken');

    // Timed-out probe (8 seconds) shows saved-anyway text and keeps link stored.
    fetchMock.mockImplementationOnce((_href, { signal }) => new Promise((_resolve, reject) => {
      signal.addEventListener('abort', () => reject(new DOMException('Aborted', 'AbortError')));
    }));
    url.value = 'https://example.com/slow';
    url.dispatchEvent(new Event('change'));
    expect(status.hidden).toBe(true);
    await vi.advanceTimersByTimeAsync(8000);
    await vi.waitFor(() => {
      expect(status.hidden).toBe(false);
    });
    expect(status.textContent).toBe('Could not reach this link. It is saved anyway.');
    expect(listFoods()[0].food['info-url']).toBe('https://example.com/slow');

    editor.destroy();
    body.remove();
  });

  it('aborts an earlier probe on a second edit and skips probing while offline', async () => {
    const body = document.createElement('div');
    document.body.append(body);
    const signals = [];
    const resolvers = [];
    const fetchMock = vi.fn((_href, { signal }) => {
      signals.push(signal);
      return new Promise((resolve, reject) => {
        resolvers.push({ resolve, reject });
        signal.addEventListener('abort', () => reject(new DOMException('Aborted', 'AbortError')));
      });
    });
    vi.stubGlobal('fetch', fetchMock);
    const existing = createFood({ name: 'Apple', units: [] });
    const editor = mountFoodEditor({ body, document, setTitle: vi.fn() }, { params: { foodId: existing.id } }, { toaster: { show: vi.fn() }, navigate: vi.fn() });
    const url = body.querySelectorAll('.editor-columns input')[1];
    const status = body.querySelector('.field__status');

    url.value = 'https://example.com/first';
    url.dispatchEvent(new Event('change'));
    expect(signals[0].aborted).toBe(false);

    url.value = 'https://example.com/second';
    url.dispatchEvent(new Event('change'));
    expect(signals[0].aborted).toBe(true);
    expect(signals[1].aborted).toBe(false);
    resolvers[1].resolve(new Response(null, { status: 200 }));
    await vi.waitFor(() => {
      expect(status.hidden).toBe(false);
    });
    expect(status.textContent).toContain('Link works');

    // Offline shows no result and does not probe.
    vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(false);
    fetchMock.mockClear();
    url.value = 'https://example.com/offline';
    url.dispatchEvent(new Event('change'));
    expect(fetchMock).not.toHaveBeenCalled();
    expect(status.hidden).toBe(true);
    expect(listFoods()[0].food['info-url']).toBe('https://example.com/offline');

    editor.destroy();
    body.remove();
  });
});
