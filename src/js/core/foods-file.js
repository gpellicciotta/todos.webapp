import { createFood, listFoods, updateFood, validateFood } from './foods.js';
import { foldText } from './list-find.js';

export class FoodsFileError extends Error {}

export function exportFoods({ now = new Date(), getStorage } = {}) {
  const date = now.toISOString();
  const items = listFoods(getStorage).filter((entry) => !entry.errors).map((entry) => entry.food);
  return { fileName: `todos-foods-${date.slice(0, 10)}.json`, text: `${JSON.stringify({ format: 'todos-foods', version: 1, 'exported-at': date, items }, null, 2)}\n` };
}

export function parseFoodsFile(bytes) {
  let text;
  try {
    text = new TextDecoder('utf-8', { fatal: true }).decode(bytes);
  }
  catch {
    text = new TextDecoder('windows-1252').decode(bytes);
  }
  let data;
  try {
    data = JSON.parse(text);
  }
  catch {
    throw new FoodsFileError('The file is not valid JSON.');
  }
  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    throw new FoodsFileError('The file must contain an object.');
  }
  let items;
  if (Array.isArray(data['food-items'])) {
    items = data['food-items'].filter((item) => item?.['deletion-time'] === null || item?.['deletion-time'] === undefined).map((item) => ({
      name: item?.name, 'info-url': item?.['info-url'], units: Array.isArray(item?.units) ? item.units.map((unit) => ({
        name: unit?.name, kcal: unit?.value, description: unit?.description,
      })) : item?.units,
    }));
  }
  else {
    if (data.format !== 'todos-foods') {
      throw new FoodsFileError('The file has an unsupported format.');
    }
    if (data.version !== 1) {
      throw new FoodsFileError('The file has an unsupported version.');
    }
    if (!Array.isArray(data.items)) {
      throw new FoodsFileError('The file must contain an items array.');
    }
    items = data.items;
  }
  const valid = [];
  const invalid = [];
  const names = new Set();
  for (const item of items) {
    const result = validateFood(item);
    if (result.food && names.has(foldText(result.food.name))) {
      invalid.push({ name: result.food.name, errors: { name: 'This name appears more than once in the file.' } });
      continue;
    }
    if (result.errors) {
      invalid.push({ name: item?.name ?? 'Unnamed food', errors: result.errors });
    }
    else {
      valid.push(result.food);
      names.add(foldText(result.food.name));
    }
  }
  return { items: valid, invalid };
}

function canonical(value) {
  if (Array.isArray(value)) {
    return value.map(canonical);
  }
  if (value && typeof value === 'object') {
    return Object.fromEntries(Object.keys(value).sort().map((key) => [key, canonical(value[key])]));
  }
  return value;
}

export function planFoodsImport(items, getStorage) {
  const existing = listFoods(getStorage);
  const plan = { add: [], replace: [], unchanged: [] };
  for (const food of items) {
    const match = existing.find((entry) => typeof entry.food?.name === 'string' && foldText(entry.food.name.trim()) === foldText(food.name));
    if (!match) {
      plan.add.push(food);
    }
    else if (JSON.stringify(canonical(match.food)) === JSON.stringify(canonical(food))) {
      plan.unchanged.push(food);
    }
    else {
      plan.replace.push({ id: match.id, food });
    }
  }
  return plan;
}

export function applyFoodsImport(plan, getStorage) {
  for (const food of plan.add) {
    const result = createFood(food, getStorage);
    if (result.errors) {
      throw new FoodsFileError(Object.values(result.errors).join(' '));
    }
  }
  for (const { id, food } of plan.replace) {
    const result = updateFood(id, food, getStorage);
    if (result.errors) {
      throw new FoodsFileError(Object.values(result.errors).join(' '));
    }
  }
  return plan.add.length + plan.replace.length;
}
