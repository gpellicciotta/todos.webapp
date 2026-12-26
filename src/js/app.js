/**
 * App entry point: theme, service worker, local store, start-up maintenance, shell, routes, and shortcuts.
 *
 * On start the app purges expired recycle bin entries, then starts the overdue timer,
 * whose first run cancels overdue `cancel` tasks (`OVD-4`, `OVD-5`, `BIN-5`) and, in local mode, rolls recurring tasks over.
 * A new service worker waits for the Update toast (`TEC-19`); a worker activated in another tab shows a lasting Reload toast,
 * and a newer store version in another tab shows a lasting banner with Reload.
 * The vendored components draw their icons from the look sprite, which the app names once at start.
 * A start-up failure shows an error banner.
 * A view shows once its screen has its first data; Help shows at once with its own loading cards.
 * Moving to another view moves focus to the main column, which the route title labels, unless an editor opens.
 * Shortcuts, outside text fields: `n` focuses the shell's `[data-shortcut~="add"]` element and `/` its
 * `[data-shortcut~="search"]` element, each a no-op while the view has none; Escape closes an open editor.
 * The sync indicator shows the sync state beside the user button (see views/sync-indicator.js).
 * While connected, the inbox shows a bell and the broadcast banners of the service (see sync/inbox.js).
 * With Reminders on in Settings, one tab notifies when a task comes due; a click opens its editor (core/reminders.js).
 * While connected, this device also subscribes to Web Push, so reminders arrive with the app closed (sync/push-subscription.js).
 * The toaster adds Ctrl+Z or Cmd+Z, which runs the Undo of the newest toast.
 * A start page that `serve.mjs --review-data` marked loads the review dataset before the first view (see docs/devops.md).
 */

import { setSpriteUrl } from '../vendor/design/js/icon.js';
import { watchWorkerUpdates } from '../vendor/design/js/sw-update.js';
import { createToast } from '../vendor/design/js/toast.js';
import { createListSnapshot } from './core/list-snapshot.js';
import { createPendingProgress } from './core/pending-progress.js';
import { startOverdueTimer } from './core/overdue.js';
import { onSettingsChange, readFoodCatalogue, readPreference, readReminderLead, readReminders, readRemindersSince, touchesSetting, writePreference } from './core/preferences.js';
import { createReminders } from './core/reminders.js';
import { openStore } from './store/db.js';
import { createApi } from './sync/api.js';
import { createEngine } from './sync/engine.js';
import { createInbox } from './sync/inbox.js';
import { createPushSubscription } from './sync/push-subscription.js';
import { createSession } from './sync/session.js';
import { createServerInfo } from './sync/server-info.js';
import { mountInbox } from './ui/inbox.js';
import { applyTheme, readThemePreference, renderShell, STRINGS } from './ui/layout.js';
import { createRouter, DEFAULT_HASH, formatRoute, parseRoute, shouldFocusMain } from './ui/router.js';
import { INDICATOR_DELAY } from './ui/dom.js';
import { mountAllTasks } from './views/all-tasks.js';
import { createEditorPanel } from './views/editor-panel.js';
import { mountFoodEditor, mountFoods } from './views/foods.js';
import { mountHelp } from './views/help.js';
import { mountInvitation } from './views/invitation.js';
import { mountList } from './views/list.js';
import { mountListEditor } from './views/list-editor.js';
import { mountLists } from './views/lists.js';
import { mountRecycleBin } from './views/recycle-bin.js';
import { mountSettings, REMINDERS_EVENT } from './views/settings.js';
import { mountStats, statsExit } from './views/stats.js';
import { createSeenMarker, mountSyncLog } from './views/sync-log.js';
import { mountTaskEditor } from './views/task-editor.js';
import { createViewModel, mountViewOptions } from './views/view-controls.js';

/** Start-up strings, for the strings module of TEC-13 to absorb. */
const MESSAGES = Object.freeze({
  updated: 'ToDo\'s was updated in another tab. Reload to continue.',
  reload: 'Reload',
  updateReady: 'A new version is ready',
  update: 'Update',
  storeFailed: 'The local data could not be opened. Reload to try again.',
  startFailed: 'ToDo\'s could not start. Reload to try again.',
});

/** Screens that fill a view, by view name. */
const SCREENS = {
  tasks: mountAllTasks, lists: mountLists, list: mountList, bin: mountRecycleBin, foods: mountFoods, settings: mountSettings, help: mountHelp, 'sync-log': mountSyncLog, inbox: mountInbox, stats: mountStats, invitation: mountInvitation,
};

/** Editors of the editor panel, by the editor name of their routes. */
const EDITORS = { task: mountTaskEditor, list: mountListEditor, food: mountFoodEditor, 'view-options': mountViewOptions };

let shell = null;

const LEDGER_KEY = 'reminders-notified';

/**
 * The tags of notified reminders, kept on this device so a due time notifies once across reloads and tabs.
 * It has no size cap: the reminders prune the tags of tasks whose due time changed or that left the store.
 * @returns {{read: () => Set<string>, add: (tags: string[]) => void, prune: (keep: Set<string>) => void}} the ledger
 */
function createLedger() {
  const read = () => new Set(readPreference(LEDGER_KEY, []));
  return {
    read,
    add: (tags) => writePreference(LEDGER_KEY, [...new Set([...read(), ...tags])]),
    prune: (keep) => writePreference(LEDGER_KEY, [...read()].filter((tag) => keep.has(tag))),
  };
}

/**
 * Show a reminder through the service worker, so a click reaches its `notificationclick` handler.
 * @param {{title: string, body: string, tag: string, taskId?: string}} reminder the reminder
 * @returns {Promise<void>} resolves once shown
 */
async function showReminder({ title, body, tag, taskId }) {
  const registration = await navigator.serviceWorker.ready;
  await registration.showNotification(title, { body, tag, data: taskId ? { taskId } : {}, icon: 'img/todos-icon-192.png' });
}

/**
 * Run reminders while the preference is on and notifications are allowed; follow changes of the choice in any tab.
 * @param {object} store the store facade
 * @param {(hash: string) => void} navigate opens a route
 */
function startReminders(store, navigate, push, session) {
  if (!('Notification' in window) || !navigator.serviceWorker) {
    return;
  }
  const reminders = createReminders({
    store,
    notify: showReminder,
    lead: () => readReminderLead(),
    since: () => readRemindersSince(),
    ledger: createLedger(),
    locks: navigator.locks ?? null,
    win: window,
    doc: document,
  });
  let on = false;
  const follow = () => {
    const wanted = readReminders() && Notification.permission === 'granted';
    // While connected, the same choice also subscribes this device to Web Push, so reminders arrive with every tab closed.
    push.sync().catch((error) => console.error('Push subscription failed:', error));
    if (wanted && !on) {
      on = true;
      reminders.start().catch((error) => console.error('Reminders failed:', error));
    }
    else if (!wanted && on) {
      on = false;
      reminders.stop();
    }
    else if (wanted) {
      reminders.tick();
    }
  };
  window.addEventListener(REMINDERS_EVENT, follow);
  window.addEventListener('storage', follow);
  session.subscribe(follow);
  // A click on a notification reaches the page as a message from the worker (see service-worker.js).
  navigator.serviceWorker.addEventListener('message', (event) => {
    if (event.data?.type === 'open-task' && event.data.taskId) {
      navigate(`#/tasks/${encodeURIComponent(event.data.taskId)}`);
    }
  });
  follow();
}

/**
 * Show the lasting banner that another tab updated the app, with Reload.
 */
function showUpdatedNotice() {
  shell.showNotice(MESSAGES.updated, { actionLabel: MESSAGES.reload, onAction: () => location.reload() });
}

/** Ask the browser for a new service worker; the Update toast appears when one is waiting (`TEC-19`, `SYN-11`). */
function checkForUpdate() {
  navigator.serviceWorker?.getRegistration()
    .then((registration) => registration?.update())
    .catch((error) => console.error('Checking for an update failed:', error));
}

/**
 * Tell whether a key event comes from a text field, where shortcuts never fire.
 * @param {KeyboardEvent} event the key event
 * @returns {boolean} true inside inputs, textareas, selects, and editable content
 */
function inTextField(event) {
  return Boolean(event.target.closest?.('input, textarea, select, [contenteditable]:not([contenteditable="false"])'));
}

/**
 * Wait for a view to show, unless another view takes over first, so a slow view never delays the next route.
 * @param {Promise<unknown>} shown resolves once the view shows
 * @param {{viewKey: string}} route the route of the view
 * @returns {Promise<boolean>} false when another view took over
 */
function showsBeforeLeaving(shown, route) {
  return new Promise((resolve, reject) => {
    const leave = () => {
      if (parseRoute(location.hash)?.viewKey !== route.viewKey) {
        window.removeEventListener('hashchange', leave);
        resolve(false);
      }
    };
    window.addEventListener('hashchange', leave);
    // The hash may have changed while the route rendered, before this listener.
    leave();
    shown.finally(() => window.removeEventListener('hashchange', leave)).then(() => resolve(true), reject);
  });
}

/**
 * Load the review dataset when a review server marked the start page; published pages carry no marker and load nothing.
 * The loader comes from the review path only, and runs in local mode only, so a review instance never syncs it.
 * @param {object} store the store facade
 * @param {object} session the session
 * @returns {Promise<void>} resolves once loaded, or at once without the marker
 */
async function loadReview(store, session) {
  const marker = document.querySelector('meta[name="todos-review"]');
  if (!marker || session.state() !== 'local') {
    return;
  }
  try {
    const loader = new URL('review-data.js', new URL(marker.content, document.baseURI)).href;
    const [{ loadReviewData }, { importBackup }] = await Promise.all([import(loader), import('./core/backup.js')]);
    await loadReviewData({ store, importBackup });
  }
  catch (error) {
    console.error('Review data failed:', error);
  }
}

/**
 * Start the app.
 * @returns {Promise<void>} resolves once the first route rendered
 */
async function start() {
  let router;
  let lastPrimary = DEFAULT_HASH;
  // A task's stats close back to the editor or the overview that opened them; other utility views to the last primary view.
  const closeView = () => router.navigate(statsExit(router.current())
    ?? (lastPrimary === '#/foods' && !readFoodCatalogue() ? DEFAULT_HASH : lastPrimary));
  setSpriteUrl('vendor/design/looks/neutral/icons.svg');
  // An Auth return carries its code in the hash; take it out before the router reads the route.
  const session = createSession();
  session.serverInfo = createServerInfo({ session });
  session.serverInfo.refresh();
  session.subscribe(() => session.serverInfo.refresh());
  session.capture(window);
  shell = renderShell(document.getElementById('app'), { session, closeView });
  const toaster = createToast({ region: shell.toastRegion, undoShortcut: true });
  // The inbox loads only while connected; local mode sends no request (`LOC-3`).
  const inbox = createInbox({ session });
  shell.showInbox({ inbox, toaster });
  // Registers the worker that precaches the app shell, so the app starts offline (`TEC-1`); a new one waits for Update.
  watchWorkerUpdates({
    script: 'service-worker.js',
    toaster,
    messages: { ready: MESSAGES.updateReady, action: MESSAGES.update, reload: MESSAGES.reload },
  }).catch((error) => console.error('Service worker failed:', error));
  inbox.start();
  let store;
  try {
    store = await openStore({
      broadcast: true,
      onVersionChange: showUpdatedNotice,
      // While connected, every change also joins the queue that the push engine uploads (`SYN-1`).
      tracking: () => session.state() !== 'local',
      labelMax: () => session.serverInfo.capabilities().labelMax,
    });
  }
  catch (error) {
    console.error('Store failed:', error);
    shell.showBanner(error?.code === 'blocked' ? error.message : MESSAGES.storeFailed);
    return;
  }
  await loadReview(store, session);
  // One tab uploads the queue and pulls the change feed; the others follow its state (`SYN-12`).
  // A rejected change is undone and reported (`SYN-9`), and so is the loss of access to a list (`SHR-8`).
  const engine = createEngine({
    store,
    session,
    onRejected: ({ message }) => toaster.show(message),
    onLostAccess: ({ message }) => toaster.show(message),
  });
  engine.start();
  // The indicator follows the engine and the session; its dot marks sync log entries newer than the last visit (`SYN-4`, `SYN-8`).
  const seen = createSeenMarker();
  shell.showSync({ engine, readLog: () => store.queue.log(), seen, checkForUpdate });
  let screen = null;
  let shownViewKey = null;
  // The sidebar and the Lists screen share one read of the lists and counts; made before any screen subscribes (`TEC-16`).
  const listSnapshot = createListSnapshot(store);
  const pendingProgress = createPendingProgress();
  // The screens and the View options panel share these, so the rows, the info line, and the panel follow one state.
  const viewModels = { tasks: createViewModel('tasks'), list: createViewModel('list') };
  // Web Push for reminders with the app closed: only while connected; a disconnect deletes the registration first (`REM-13`).
  const push = createPushSubscription({
    session,
    api: createApi({ session }),
    wanted: () => 'Notification' in window && readReminders() && Notification.permission === 'granted',
    lead: () => readReminderLead(),
  });
  session.beforeDisconnect(() => push.unregister());
  const editorPanel = createEditorPanel({
    slot: shell.editor, editors: EDITORS,
    context: { store, toaster, session, api: createApi({ session }), sync: engine, viewModels, pendingProgress, navigate: (hash) => router.navigate(hash) },
    close: () => router.navigate(formatRoute(router.current().view, router.current().params)),
    fallbackFocus: () => document.getElementById('app').querySelector('[data-shortcut~="add"]') ?? shell.main,
  });

  /**
   * Show the lists and open counts in the sidebar, and keep the title of a renamed list current.
   * @returns {Promise<void>}
   */
  async function refreshNav() {
    const { lists, counts } = await listSnapshot.read();
    shell.setLists(lists, counts);
    const current = router.current();
    const list = current?.params.listId && lists.find((candidate) => candidate.id === current.params.listId);
    if (list) {
      shell.update(current, list.name);
    }
  }

  /**
   * Render a route; a list that does not exist opens All tasks with a toast.
   * @param {object} route the route
   * @returns {Promise<boolean|void>} false when another view took over before this one showed
   */
  async function onRoute(route) {
    // Without a connection the inbox has nothing to show and sends no request (`LOC-3`, `NTF-6`).
    if ((route.view === 'foods' && !readFoodCatalogue()) || (route.view === 'inbox' && session.state() !== 'connected')) {
      router.navigate(DEFAULT_HASH, { replace: true });
      return;
    }
    let title = route.name === 'list-new' ? STRINGS.newList : STRINGS.titles[route.view];
    if (route.params.listId) {
      const list = await store.getList(route.params.listId);
      if (!list || list['deletion-time']) {
        toaster.show('That list was not found. Showing All tasks.');
        router.navigate(DEFAULT_HASH, { replace: true });
        return;
      }
      title = list.name;
    }
    if (['tasks', 'lists', 'list', 'foods'].includes(route.view)) {
      lastPrimary = formatRoute(route.view, route.params);
    }
    const element = shell.update(route, title);
    const mounted = screen?.element !== element;
    if (mounted) {
      screen?.controller?.destroy();
      const mount = SCREENS[route.view];
      const options = {
        store, toaster, session, inbox, api: createApi({ session }), push, sync: engine, seen, viewModels, pendingProgress, memory: router.memory(), readSnapshot: listSnapshot.read, readRecords: listSnapshot.readData, actionBar: shell.actionBar, actionsSlot: shell.actionsSlot, overlays: shell.overlays,
        navigate: (hash, settings) => router.navigate(hash, settings),
      };
      screen = { element, controller: mount ? mount(element, options) : null };
    }
    screen.controller?.update(route);
    editorPanel.update(route);
    // Focus that the user moves elsewhere while the view loads stays there.
    const focused = document.activeElement;
    let shows = true;
    const ready = mounted ? screen.controller?.idle?.() : null;
    if (ready) {
      // The router restores the scroll position once this settles, so the rows must show by then.
      // Help shows its page at once, with a loading state on each card.
      shows = await showsBeforeLeaving(route.view === 'help' ? ready : shell.holdView(ready), route);
    }
    if (shows && shouldFocusMain(shownViewKey, route) && [focused, document.body].includes(document.activeElement)) {
      shell.main.focus({ preventScroll: true });
    }
    shownViewKey = route.viewKey;
    return shows;
  }

  router = createRouter({
    scroller: shell.main,
    onRoute,
    onUnknown: (hash) => toaster.show(`Nothing found at ${hash}. Showing All tasks.`),
  });
  onSettingsChange((names) => {
    if (touchesSetting(names, 'todos.food-catalogue') && !readFoodCatalogue() && router.current()?.view === 'foods') {
      router.navigate(DEFAULT_HASH, { replace: true });
    }
  });
  let refreshing = null;
  store.subscribe(() => {
    refreshing ??= Promise.resolve().then(() => {
      refreshing = null;
      return refreshNav();
    }).catch((error) => console.error('Navigation refresh failed:', error));
  });

  // The open counts follow the clock too: a recurring task past its period end counts as open (the display rule).
  setInterval(() => {
    listSnapshot.invalidate();
    return refreshNav().catch((error) => console.error('Navigation refresh failed:', error));
  }, 60_000);

  document.addEventListener('keydown', (event) => {
    const textEntry = event.target.closest?.('textarea, select, [contenteditable]:not([contenteditable="false"]), input:not([type="checkbox"]):not([type="radio"])');
    if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey
      || (event.key === 'Escape' ? textEntry : inTextField(event))
      || document.querySelector('dialog[open], .menu:popover-open, .popover:popover-open, .app__sidebar:popover-open')) {
      return;
    }
    const route = router.current();
    if (event.key === 'l') {
      // The sidebar find field shows from 12 lists on wide layouts; without a field to focus, `l` opens Lists.
      const field = document.getElementById('app').querySelector('[data-shortcut~="find-list"]');
      if (field && !field.closest('[hidden]') && field.getClientRects().length > 0) {
        event.preventDefault();
        field.focus();
      }
      else if (route?.view !== 'lists') {
        event.preventDefault();
        router.navigate(formatRoute('lists', {}));
      }
    }
    else if (event.key === 'n' || event.key === '/') {
      const target = document.getElementById('app').querySelector(`[data-shortcut~="${event.key === 'n' ? 'add' : 'search'}"]`);
      if (target) {
        event.preventDefault();
        target.focus();
      }
    }
    else if (event.key === 'Escape' && route?.editor) {
      event.preventDefault();
      router.navigate(formatRoute(route.view, route.params));
    }
    else if (event.key === 'Escape' && ['settings', 'help', 'bin', 'inbox', 'sync-log', 'stats', 'invitation'].includes(route?.view)) {
      event.preventDefault();
      closeView();
    }
  });

  // The first view paints before the sidebar and the start-up maintenance read the store, so the view opens sooner (`TEC-16`).
  router.start();
  const firstView = router.idle().then(() => screen?.controller?.idle?.());
  // A view that waits for the service must not hold back the sidebar and the maintenance.
  await Promise.race([firstView, new Promise((resolve) => setTimeout(resolve, INDICATOR_DELAY))]);
  await new Promise((resolve) => requestAnimationFrame(() => setTimeout(resolve)));
  try {
    await refreshNav();
    await store.purgeExpired();
    // In local mode the same timer rolls recurring tasks over; while connected the service does (`LOC-2`).
    await startOverdueTimer({ store, rollOver: () => session.state() === 'local' }).idle();
    // After the overdue run, so a task it expires never reminds; scheduling runs off the first paint (`TEC-16`).
    startReminders(store, (hash) => router.navigate(hash), push, session);
  }
  catch (error) {
    console.error('Store failed:', error);
    shell.showBanner(MESSAGES.storeFailed);
    return;
  }
  await firstView;
  document.documentElement.dataset.shell = 'ready';
}

applyTheme(document, readThemePreference());
start().catch((error) => {
  console.error('Start-up failed:', error);
  if (shell) {
    shell.showBanner(MESSAGES.startFailed);
  }
  else {
    document.getElementById('app').textContent = MESSAGES.startFailed;
  }
});
