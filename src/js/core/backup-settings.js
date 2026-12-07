import { validateFood } from './foods.js';
import { isValidTimezone } from './periods.js';
import { announceSettings, isSyncedSetting, isValidDailyDigest, readTheme, writeAccountTimezone, writePreference, writeTheme } from './preferences.js';
import { LIST_SORTS } from './list-sort.js';
import { sanitizeViewState } from '../views/view-controls.js';
import { applyTheme } from '../ui/layout.js';

const object = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);
const storage = () => globalThis.localStorage;
const equal = (a, b) => {
  if (Array.isArray(a) && Array.isArray(b)) {
    return a.length === b.length && a.every((value, i) => equal(value, b[i]));
  }
  if (object(a) && object(b)) {
    const keys = Object.keys(a);
    return keys.length === Object.keys(b).length && keys.every((key) => Object.hasOwn(b, key) && equal(a[key], b[key]));
  }
  return a === b;
};

/** Validate a backed-up setting using the same rules as its reader. */
export function validBackupSetting(name, value) {
  if (name === 'todos.theme') {
    return ['system', 'light', 'dark'].includes(value);
  }
  if (!isSyncedSetting(name)) {
    return false;
  }
  if (name === 'todos.enter-adds' || name === 'todos.food-catalogue' || name === 'todos.sidebar.hide-empty') {
    return typeof value === 'boolean';
  }
  if (name === 'todos.daily-digest') {
    return isValidDailyDigest(value);
  }
  if (name === 'timezone') {
    return typeof value === 'string' && isValidTimezone(value);
  }
  if (name === 'todos.lists.order') {
    return Array.isArray(value) && value.every((id) => typeof id === 'string' && id !== '');
  }
  if (name.startsWith('todos.food.')) {
    return !validateFood(value).errors;
  }
  if (name === 'todos.view.lists') {
    return object(value) && (value.sort === undefined || LIST_SORTS.includes(value.sort))
      && (value.shared === undefined || typeof value.shared === 'boolean');
  }
  if (name === 'todos.view.tasks' || name.startsWith('todos.view.list.')) {
    if (!object(value)) {
      return false;
    }
    const clean = sanitizeViewState(value, name === 'todos.view.tasks' ? 'tasks' : 'list');
    if (typeof value.order === 'string' && !value.filter) {
      const field = value.order === 'last-activity-time' ? 'last-update-time' : value.order;
      return clean.order.field === field && (value.statuses === undefined || (Array.isArray(value.statuses)
        && equal(clean.filter.statuses, [...new Set(value.statuses.map((status) => status === 'todo' ? 'ready' : status))])));
    }
    return Object.entries(value).every(([key, part]) => key in clean && equal(part, clean[key]));
  }
  return false;
}

/** Collect stored settings, excluding device-only keys and unreadable values. */
export function exportSettings(getStorage = storage) {
  const result = { 'todos.theme': readTheme(getStorage) };
  let source;
  try {
    source = getStorage();
  }
  catch {
    return result;
  }
  if (!source) {
    return result;
  }
  for (let i = 0; i < source.length; i += 1) {
    const name = source.key(i);
    if (name === 'todos.theme') {
      result[name] = readTheme(getStorage);
    }
    else if (isSyncedSetting(name)) {
      let value;
      try {
        value = JSON.parse(source.getItem(name));
      }
      catch {
        throw new Error(`Could not export invalid setting ${name}.`);
      }
      if (!validBackupSetting(name, value)) {
        throw new Error(`Could not export invalid setting ${name}.`);
      }
      result[name] = value;
    }
  }
  return result;
}

/** Return changed settings, skipping list views whose lists are absent. */
export function changedSettings(settings, lists, getStorage = storage) {
  const ids = new Set(lists.map((list) => String(list.id)));
  return Object.entries(settings ?? {}).filter(([name, value]) => {
    if (name.startsWith('todos.view.list.') && !ids.has(name.slice('todos.view.list.'.length))) {
      return false;
    }
    try {
      const old = name === 'todos.theme' ? readTheme(getStorage) : JSON.parse(getStorage().getItem(name));
      return !equal(old, value);
    }
    catch {
      return true;
    }
  });
}

/** Apply settings through preference writers and notify views. */
export function importSettings(entries, getStorage = storage) {
  const changed = [];
  for (const [name, value] of entries) {
    const ok = name === 'todos.theme'
      ? writeTheme(value, getStorage)
      : name === 'timezone'
        ? writeAccountTimezone(value, getStorage)
        : writePreference(name.slice(6), value, getStorage);
    if (!ok) {
      throw new Error(`Could not store ${name}.`);
    }
    if (name === 'todos.theme' && globalThis.document) {
      applyTheme(globalThis.document, value);
    }
    changed.push(name);
  }
  announceSettings(changed);
}
