/**
 * Service worker: precaches the app shell so the app starts and runs offline (`TEC-1`).
 *
 * Install caches every file of PRECACHE in a cache named after VERSION; activate deletes older caches.
 * A new worker waits after it installs; the page's Update toast sends `{type: 'skip-waiting'}` to activate it,
 * so open pages never mix old and new files (`TEC-19`). The first install has no page to protect and just claims it.
 * Install rejects a non-OK answer, and an HTML answer for any file but the start page: the server answers an unknown
 * path with the start page and status 200, and caching that as a stylesheet leaves the app unstyled until the next VERSION.
 * Same-origin GET requests are served cache first, except that cached HTML never answers a non-navigation request
 * for any file but the start page; page navigations fall back to the cached start page.
 * Help files (`help/*.md`, the tutorial docs and the changelog, and `help/img/*.png`, their screenshots) are served
 * network first instead: each OK answer is stored, and the stored copy answers when the network fails.
 * They are not precached, so Help works offline after one visit.
 * A pushed reminder (Web Push, while connected) shows as a notification with the tag of the local reminder of the same due time.
 * A clicked reminder notification focuses an open window and posts `{type: 'open-task', taskId}` to it, or opens one at the task.
 * Other origins and the server paths `/admin` and `/api` are never fetched or cached here (`LOC-3`):
 * a navigation to `/admin` reaches the server and never falls back to the app shell.
 * Bump VERSION with every change to a precached file, and keep PRECACHE complete:
 * tests/unit/precache.test.js fails when a file under src/, outside src/demo/, is missing;
 * of the vendored design system, it requires exactly the files that css/style.css and the app modules load.
 */

const VERSION = '2026-12-26.4';
const CACHE = `todos-shell-${VERSION}`;
const PREFIX = 'todos-shell-';
const HTML_ENTRIES = ['./', 'index.html'];

const PRECACHE = [
  './',
  'index.html',
  'manifest.webmanifest',
  'css/style.css',
  'css/tokens.css',
  'css/app-components.css',
  'css/app-chrome.css',
  'css/views.css',
  'img/icons.svg',
  'favicon.ico',
  'img/todos-icon.svg',
  'img/todos-icon-128.png',
  'img/todos-icon-192.png',
  'img/install/todos-apple-touch-icon.png',
  'img/install/todos-icon-192.png',
  'img/install/todos-icon-512.png',
  'img/install/todos-icon-maskable-192.png',
  'img/install/todos-icon-maskable-512.png',
  'js/app.js',
  'js/core/backup.js',
  'js/core/backup-settings.js',
  'js/core/foods.js',
  'js/core/foods-file.js',
  'js/core/list-counts.js',
  'js/core/list-snapshot.js',
  'js/core/pending-progress.js',
  'js/core/list-find.js',
  'js/core/list-order.js',
  'js/core/list-sort.js',
  'js/core/occurrences.js',
  'js/core/periods.js',
  'js/core/overdue.js',
  'js/core/permissions.js',
  'js/core/progress.js',
  'js/core/preferences.js',
  'js/core/query.js',
  'js/core/stats.js',
  'js/core/quick-add.js',
  'js/core/reminders.js',
  'js/core/voice.js',
  'js/core/voice-tags.js',
  'js/lib/fractional-index.js',
  'js/lib/uuid7.js',
  'js/store/bin.js',
  'js/store/bulk.js',
  'js/store/db.js',
  'js/store/idb.js',
  'js/store/lists.js',
  'js/store/migrate.js',
  'js/store/notes.js',
  'js/store/tasks.js',
  'js/sync/adopt.js',
  'js/sync/api.js',
  'js/sync/auth.js',
  'js/sync/engine.js',
  'js/sync/inbox.js',
  'js/sync/merge.js',
  'js/sync/pull.js',
  'js/sync/push-subscription.js',
  'js/sync/push.js',
  'js/sync/queue.js',
  'js/sync/server-info.js',
  'js/sync/session.js',
  'js/sync/settings.js',
  'js/sync/sync-log.js',
  'js/ui/dom.js',
  'js/ui/field-restore.js',
  'js/ui/inbox.js',
  'js/ui/layout.js',
  'js/ui/markdown.js',
  'js/ui/panel-resize.js',
  'js/ui/router.js',
  'js/ui/skeleton.js',
  'js/ui/user-menu.js',
  'js/ui/view-actions.js',
  'js/views/add-bar.js',
  'js/views/due-picker.js',
  'js/views/calendar-feed.js',
  'js/views/all-tasks.js',
  'js/views/editor-panel.js',
  'js/views/editor-day.js',
  'js/views/help.js',
  'js/views/import-dialog.js',
  'js/views/invitation.js',
  'js/views/list-actions.js',
  'js/views/list-editor.js',
  'js/views/foods.js',
  'js/views/list.js',
  'js/views/lists.js',
  'js/views/notes.js',
  'js/views/food-picker.js',
  'js/core/food-quantity.js',
  'js/views/entry-form.js',
  'js/views/quick-log.js',
  'js/views/recycle-bin.js',
  'js/views/reorder.js',
  'js/views/settings.js',
  'js/views/sharing.js',
  'js/views/stats.js',
  'js/views/sync-indicator.js',
  'js/views/sync-log.js',
  'js/views/task-editor.js',
  'js/views/records.js',
  'js/views/task-history.js',
  'js/views/task-stats.js',
  'js/views/task-list.js',
  'js/views/view-controls.js',
  'vendor/design/css/base.css',
  'vendor/design/css/components/account-menu.css',
  'vendor/design/css/components/avatar.css',
  'vendor/design/css/components/badge.css',
  'vendor/design/css/components/banner.css',
  'vendor/design/css/components/button.css',
  'vendor/design/css/components/card.css',
  'vendor/design/css/components/checkbox.css',
  'vendor/design/css/components/chip.css',
  'vendor/design/css/components/collapsible.css',
  'vendor/design/css/components/detail-panel.css',
  'vendor/design/css/components/dialog.css',
  'vendor/design/css/components/empty-state.css',
  'vendor/design/css/components/entry-list.css',
  'vendor/design/css/components/error-summary.css',
  'vendor/design/css/components/fab.css',
  'vendor/design/css/components/field-group.css',
  'vendor/design/css/components/field.css',
  'vendor/design/css/components/form.css',
  'vendor/design/css/components/help-page.css',
  'vendor/design/css/components/icon-button.css',
  'vendor/design/css/components/icon-tile.css',
  'vendor/design/css/components/icon.css',
  'vendor/design/css/components/inbox.css',
  'vendor/design/css/components/inline-confirm.css',
  'vendor/design/css/components/link-button.css',
  'vendor/design/css/components/list.css',
  'vendor/design/css/components/loading.css',
  'vendor/design/css/components/menu.css',
  'vendor/design/css/components/pager.css',
  'vendor/design/css/components/popover.css',
  'vendor/design/css/components/progress.css',
  'vendor/design/css/components/radio.css',
  'vendor/design/css/components/release-notes.css',
  'vendor/design/css/components/row.css',
  'vendor/design/css/components/segmented.css',
  'vendor/design/css/components/selection.css',
  'vendor/design/css/components/spinner.css',
  'vendor/design/css/components/switch.css',
  'vendor/design/css/components/table.css',
  'vendor/design/css/components/tabs.css',
  'vendor/design/css/components/toast.css',
  'vendor/design/css/components/toolbar.css',
  'vendor/design/css/components/tooltip.css',
  'vendor/design/css/components/view-header.css',
  'vendor/design/css/deprecated.css',
  'vendor/design/css/page.css',
  'vendor/design/css/reset.css',
  'vendor/design/css/shell.css',
  'vendor/design/css/style.css',
  'vendor/design/js/account-menu.js',
  'vendor/design/js/anchor.js',
  'vendor/design/js/app-nav.js',
  'vendor/design/js/collapsible.js',
  'vendor/design/js/dialog.js',
  'vendor/design/js/dom-builders.js',
  'vendor/design/js/field.js',
  'vendor/design/js/file-download.js',
  'vendor/design/js/focus.js',
  'vendor/design/js/help-page.js',
  'vendor/design/js/icon.js',
  'vendor/design/js/inbox.js',
  'vendor/design/js/inline-confirm.js',
  'vendor/design/js/live-region.js',
  'vendor/design/js/menu.js',
  'vendor/design/js/notices.js',
  'vendor/design/js/popover.js',
  'vendor/design/js/release-notes.js',
  'vendor/design/js/selection.js',
  'vendor/design/js/sw-update.js',
  'vendor/design/js/tabs.js',
  'vendor/design/js/theme-boot.js',
  'vendor/design/js/toast.js',
  'vendor/design/js/tooltip.js',
  'vendor/support-js/changelog-parser.mjs',
  'vendor/design/looks/neutral/fonts.css',
  'vendor/design/looks/neutral/fonts/InterVariable.woff2',
  'vendor/design/looks/neutral/icons.svg',
  'vendor/design/looks/neutral/index.css',
  'vendor/design/looks/neutral/look.css',
  'vendor/design/looks/neutral/primitives.css',
  'js/version.js',
];

/**
 * Tell whether a URL belongs to the server, not the app: `/admin` and `/api`, at the site root or under the worker's base path.
 * @param {URL} url the request URL
 * @returns {boolean} true when the worker must leave the request alone
 */
function isServerPath(url) {
  const base = new URL('./', self.location.href).pathname;
  if (!url.pathname.startsWith(base)) {
    return false;
  }
  const [first] = url.pathname.slice(base.length).split('/');
  return first === 'admin' || first === 'api';
}

/**
 * Tell whether a response is an HTML page.
 * @param {Response} response the response to inspect
 * @returns {boolean} true when its content type is text/html
 */
function isHtml(response) {
  return (response.headers?.get('content-type') ?? '').startsWith('text/html');
}

/**
 * Tell whether a URL is a help file: a Markdown file under `help/`, or a screenshot under `help/img/`,
 * at the site root or under the worker's base path.
 * @param {URL} url the request URL
 * @returns {boolean} true for `help/*.md` and `help/img/*.png`
 */
function isHelpFile(url) {
  const base = new URL('./', self.location.href).pathname;
  const isDoc = url.pathname.startsWith(`${base}help/`) && url.pathname.endsWith('.md');
  return isDoc || (url.pathname.startsWith(`${base}help/img/`) && url.pathname.endsWith('.png'));
}

/**
 * Answer from the network and keep the answer, or fall back to the copy kept from an earlier load.
 * Help files stay out of PRECACHE, so Help works offline after its first online visit.
 * An HTML answer is the server's start page for an unknown path, and is never stored.
 * @param {Cache} cache the current cache
 * @param {Request} request the help file request
 * @returns {Promise<Response>} the network answer, or the cached copy when the network fails
 */
async function networkFirst(cache, request) {
  try {
    const response = await fetch(request);
    if (response.ok && !isHtml(response)) {
      await cache.put(request, response.clone());
    }
    return response;
  }
  catch (error) {
    const cached = await cache.match(request);
    if (cached) {
      return cached;
    }
    throw error;
  }
}

/**
 * Fetch one precache entry and store it, or throw when the server answered wrongly.
 * @param {Cache} cache the cache to fill
 * @param {string} path the entry, relative to the worker
 * @returns {Promise<void>} resolves once the entry is stored
 */
async function precacheEntry(cache, path) {
  // `cache: 'reload'` skips the HTTP cache, so a new VERSION never stores files cached before the deploy.
  const request = new Request(new URL(path, self.location.href), { cache: 'reload' });
  const response = await fetch(request);
  if (!response.ok) {
    throw new Error(`Precache failed: ${path} answered ${response.status}`);
  }
  if (!HTML_ENTRIES.includes(path) && isHtml(response)) {
    throw new Error(`Precache failed: ${path} answered HTML`);
  }
  await cache.put(request, response);
}

/**
 * Tell whether a URL is one of the HTML entries of the app shell.
 * @param {URL} url the request URL
 * @returns {boolean} true for the start URL and index.html
 */
function isShellPage(url) {
  return HTML_ENTRIES.some((path) => new URL(path, self.location.href).href === url.href);
}

self.addEventListener('install', (event) => {
  // One bad entry fails the install and drops the partial cache, so the next visit starts clean.
  event.waitUntil(caches.open(CACHE)
    .then((cache) => Promise.all(PRECACHE.map((path) => precacheEntry(cache, path))))
    .catch(async (error) => {
      await caches.delete(CACHE);
      throw error;
    }));
});

self.addEventListener('message', (event) => {
  if (event.data?.type === 'skip-waiting') {
    self.skipWaiting();
  }
});

/**
 * Bring the app forward for a clicked notification: focus an open window and tell it which task to open,
 * or open a window at the task (`REM-6`). A notification without a task, the summary, only opens the app.
 * @param {string|null} taskId the task of the notification, if any
 * @returns {Promise<void>} resolves once the window is handled
 */
async function openApp(taskId) {
  const windows = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
  if (windows.length > 0) {
    const [client] = windows;
    await client.focus();
    if (taskId) {
      client.postMessage({ type: 'open-task', taskId });
    }
    return;
  }
  const path = taskId ? `./#/tasks/${encodeURIComponent(taskId)}` : './';
  await self.clients.openWindow(new URL(path, self.location.href).href);
}

/**
 * Build the notification of a pushed reminder from the service's payload (`REM-12`).
 * A task reminder carries the tag the app uses for its local reminder, so a push replaces a local one for the same due time.
 * A payload that cannot be read still shows a generic notification, since a push that shows nothing can cost the subscription.
 * @param {object|null} payload `{type: 'task-due', tag, 'task-id', description, 'due-time'}`, `{type: 'tasks-due', tag, count}`, or null
 * @returns {{title: string, options: object}} the notification
 */
function pushedReminder(payload) {
  const icon = new URL('img/todos-icon-192.png', self.location.href).href;
  if (payload?.type === 'task-due' && payload['task-id'] && payload.description) {
    const due = new Date(payload['due-time']);
    const body = Number.isNaN(due.getTime()) ? '' : `Due ${due.toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })}`;
    return { title: String(payload.description), options: { body, tag: payload.tag ?? `task-due:${payload['task-id']}:${payload['due-time']}`, data: { taskId: payload['task-id'] }, icon } };
  }
  if (payload?.type === 'tasks-due') {
    return { title: `${payload.count} tasks came due`, options: { body: 'Open ToDo\'s to see them.', tag: payload.tag ?? 'tasks-due', data: {}, icon } };
  }
  return { title: 'A task came due', options: { body: 'Open ToDo\'s to see it.', tag: 'task-due-unknown', data: {}, icon } };
}

self.addEventListener('push', (event) => {
  let payload = null;
  try {
    payload = event.data?.json() ?? null;
  }
  catch {
    // An unreadable payload shows the generic reminder.
  }
  const { title, options } = pushedReminder(payload);
  event.waitUntil(self.registration.showNotification(title, options));
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  event.waitUntil(openApp(event.notification.data?.taskId ?? null));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(caches.keys()
    .then((keys) => Promise.all(keys.filter((key) => key.startsWith(PREFIX) && key !== CACHE).map((key) => caches.delete(key))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin || isServerPath(url) || request.cache === 'no-store') {
    return;
  }
  if (isHelpFile(url)) {
    event.respondWith(caches.open(CACHE).then((cache) => networkFirst(cache, request)));
    return;
  }
  event.respondWith(caches.open(CACHE).then(async (cache) => {
    const cached = await cache.match(request, { ignoreSearch: request.mode === 'navigate' });
    if (cached && !(request.mode !== 'navigate' && isHtml(cached) && !isShellPage(url))) {
      return cached;
    }
    try {
      return await fetch(request);
    }
    catch (error) {
      const start = request.mode === 'navigate' ? await cache.match('./') : null;
      if (start) {
        return start;
      }
      throw error;
    }
  }));
});
