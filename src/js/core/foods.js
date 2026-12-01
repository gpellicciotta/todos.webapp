import { foldText } from './list-find.js';
import { onSettingEdit, onSettingsChange, readPreference, removePreference, touchesSetting, writePreference } from './preferences.js';
import { uuid7 } from '../lib/uuid7.js';

export const FOOD_PREFIX = 'todos.food.';
const defaultStorage = () => globalThis.localStorage;
const object = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);
const key = (id) => `food.${id}`;

/** Validate and normalize a food while retaining fields from newer clients. */
export function validateFood(value) {
  const errors = {};
  const source = object(value) ? value : {};
  const name = typeof source.name === 'string' ? source.name.trim() : '';
  if (!name || name.length > 100) {
    errors.name = 'Name must contain 1 to 100 characters.';
  }
  const url = typeof source['info-url'] === 'string' ? source['info-url'].trim() : source['info-url'];
  if (url !== null && url !== undefined && url !== '') {
    try {
      if (typeof url !== 'string' || url.length > 500 || !['http:', 'https:'].includes(new URL(url).protocol)) {
        errors['info-url'] = 'Use an HTTP or HTTPS URL of at most 500 characters.';
      }
    }
    catch {
      errors['info-url'] = 'Use an HTTP or HTTPS URL of at most 500 characters.';
    }
  }
  const units = source.units;
  if (!Array.isArray(units) || units.length < 1 || units.length > 20) {
    errors.units = 'Provide 1 to 20 units.';
  }
  const seen = new Set();
  const normalized = Array.isArray(units) ? units.map((item, index) => {
    const unit = object(item) ? item : {};
    const unitName = typeof unit.name === 'string' ? unit.name.trim() : '';
    const folded = foldText(unitName);
    if (!unitName || unitName.length > 100 || seen.has(folded)) {
      errors[`units.${index}.name`] = 'Unit names must be unique and contain 1 to 100 characters.';
    }
    seen.add(folded);
    if (typeof unit.kcal !== 'number' || !Number.isFinite(unit.kcal) || unit.kcal < 0 || unit.kcal > 99999
      || Math.abs(unit.kcal * 1000 - Math.round(unit.kcal * 1000)) > 1e-8) {
      errors[`units.${index}.kcal`] = 'Calories must be between 0 and 99999 with at most three decimals.';
    }
    const description = typeof unit.description === 'string' ? unit.description.trim() : unit.description;
    if (description !== null && description !== undefined && (typeof description !== 'string' || description.length > 200)) {
      errors[`units.${index}.description`] = 'Description must contain at most 200 characters.';
    }
    return { ...unit, name: unitName, description: description || null };
  }) : [];
  return Object.keys(errors).length ? { errors } : { food: { ...source, name, 'info-url': url || null, units: normalized } };
}

/** Read one stored food, including invalid values for repair. */
export function getFood(id, getStorage = defaultStorage) {
  let raw;
  try {
    raw = getStorage()?.getItem(FOOD_PREFIX + id);
  }
  catch {
    return null;
  }
  if (raw === null || raw === undefined) {
    return null;
  }
  const value = readPreference(key(id), null, getStorage);
  const result = validateFood(value);
  return { id, food: result.food ?? value, errors: result.errors ?? null };
}

/** List all foods, sorted by name. */
export function listFoods(getStorage = defaultStorage) {
  const entries = [];
  try {
    const storage = getStorage();
    for (let i = 0; i < (storage?.length ?? 0); i += 1) {
      const name = storage.key(i);
      if (name?.startsWith(FOOD_PREFIX) && name.length > FOOD_PREFIX.length) {
        entries.push(getFood(name.slice(FOOD_PREFIX.length), getStorage));
      }
    }
  }
  catch {
    return entries.filter(Boolean);
  }
  return entries.filter(Boolean).sort((a, b) => String(a.food?.name ?? '').localeCompare(String(b.food?.name ?? '')));
}

/** Find names ignoring case and accents. */
export function findFoods(text, getStorage = defaultStorage) {
  const needle = foldText(text.trim());
  return listFoods(getStorage).filter(({ food }) => foldText(typeof food?.name === 'string' ? food.name : '').includes(needle));
}

function save(id, value, getStorage) {
  const result = validateFood(value);
  if (result.errors) {
    return result;
  }
  if (listFoods(getStorage).some((entry) => entry.id !== id && typeof entry.food?.name === 'string'
    && foldText(entry.food.name.trim()) === foldText(result.food.name))) {
    return { errors: { name: 'A food with this name already exists.' } };
  }
  return writePreference(key(id), result.food, getStorage) ? { id } : { errors: { storage: 'Could not save food.' } };
}

export function createFood(value, getStorage = defaultStorage) {
  return save(uuid7(), value, getStorage);
}

export function updateFood(id, value, getStorage = defaultStorage) {
  return save(id, value, getStorage);
}

export function deleteFood(id, getStorage = defaultStorage) {
  const entry = getFood(id, getStorage);
  return entry && removePreference(key(id), getStorage) ? entry.food : null;
}

export function restoreFood(id, value, getStorage = defaultStorage) {
  return writePreference(key(id), value, getStorage) ? { id } : { errors: { storage: 'Could not save food.' } };
}

/** Follow local edits, downloads, and changes from other tabs. */
export function onFoodsChange(listener) {
  const local = onSettingEdit((name) => {
    if (name.startsWith(FOOD_PREFIX)) {
      listener();
    }
  });
  const remote = onSettingsChange((names) => {
    if (names === null || names.some((name) => name.startsWith(FOOD_PREFIX) && touchesSetting(names, name))) {
      listener();
    }
  });
  return () => {
    local();
    remote();
  };
}
