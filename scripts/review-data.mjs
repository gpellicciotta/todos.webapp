/**
 * Review data loader: fills a review instance with the review dataset at the first page load after each server start.
 *
 * Only `serve.mjs --review-data` serves this module, at `__review/review-data.js`, and marks its start page
 * with `<meta name="todos-review" content="__review/">`. The app imports it only when that marker is present,
 * so the published site and the precached files never hold it (see docs/devops.md, Review Instance).
 * It imports nothing: the app hands it `importBackup`, so it runs from the review path and from Node tests alike.
 */

/** The device-only storage key that holds the start identifier of the last load; never synced or exported. */
export const REVIEW_START_KEY = 'todos.review-start';

const DAY_MS = 86_400_000;
const TIME = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?Z$/;
const LOCAL_DATE = /^\d{4}-\d{2}-\d{2}$/;

/**
 * Count the whole calendar days, in the local timezone, from the export time to now.
 * @param {string} exportTime the ISO export time of the backup
 * @param {Date} now the current time
 * @returns {number} the day count, negative when now lies before the export day
 */
export function shiftDays(exportTime, now) {
  const from = new Date(exportTime);
  const day = (date) => Date.UTC(date.getFullYear(), date.getMonth(), date.getDate());
  return Math.round((day(now) - day(from)) / DAY_MS);
}

/**
 * Return a copy of a backup with every time and local date moved by whole days, so its export day becomes today.
 * Settings keep their values; the original backup stays unchanged.
 * @param {object} backup the parsed backup
 * @param {Date} [now] the current time
 * @returns {object} the shifted copy
 */
export function shiftBackup(backup, now = new Date()) {
  const offset = shiftDays(backup['export-time'], now) * DAY_MS;
  const shift = (value) => {
    if (typeof value === 'string' && TIME.test(value)) {
      return new Date(Date.parse(value) + offset).toISOString();
    }
    if (typeof value === 'string' && LOCAL_DATE.test(value)) {
      return new Date(Date.parse(`${value}T00:00:00Z`) + offset).toISOString().slice(0, 10);
    }
    if (Array.isArray(value)) {
      return value.map(shift);
    }
    if (value && typeof value === 'object') {
      return Object.fromEntries(Object.entries(value).map(([key, part]) => [key, shift(part)]));
    }
    return value;
  };
  return Object.fromEntries(Object.entries(backup).map(([key, part]) => [key, key === 'settings' ? structuredClone(part) : shift(part)]));
}

/**
 * Fetch JSON from a review path, bypassing the HTTP cache and the service worker.
 * @param {typeof fetch} get the fetch function
 * @param {string} url the URL
 * @returns {Promise<unknown|null>} the parsed body, or null when the path does not answer
 */
async function fetchJson(get, url) {
  const response = await get(url, { cache: 'no-store' });
  return response.ok ? response.json() : null;
}

/**
 * Overwrite the local store and settings with the review dataset, once per review server start.
 * Without the review marker it fetches nothing; reloads during the same server run keep the reviewer's changes.
 * The import runs in local mode through `importBackup` with overwrite mode, data and settings.
 * @param {object} options the store, the backup importer, and replaceable browser globals for tests
 * @param {object} options.store the store facade
 * @param {Function} options.importBackup `importBackup` of core/backup.js
 * @param {Document} [options.doc] the document that may carry the review marker
 * @param {typeof fetch} [options.fetch] the fetch function
 * @param {() => Storage} [options.getStorage] returns the storage of the settings and the start identifier
 * @param {() => Date} [options.now] the clock
 * @returns {Promise<boolean>} true when the dataset was loaded
 */
export async function loadReviewData({
  store,
  importBackup,
  doc = globalThis.document,
  fetch = globalThis.fetch,
  getStorage = () => globalThis.localStorage,
  now = () => new Date(),
}) {
  const base = doc?.querySelector('meta[name="todos-review"]')?.content;
  if (!base) {
    return false;
  }
  const root = new URL(base, doc.baseURI);
  const start = await fetchJson(fetch, new URL('start.json', root));
  const startId = start?.['start-id'];
  if (typeof startId !== 'string' || !startId || getStorage().getItem(REVIEW_START_KEY) === startId) {
    return false;
  }
  const dataset = await fetchJson(fetch, new URL('dataset.json', root));
  if (!dataset) {
    return false;
  }
  await importBackup(store, shiftBackup(dataset, now()), 'overwrite', { choice: 'both', getStorage });
  getStorage().setItem(REVIEW_START_KEY, startId);
  return true;
}
