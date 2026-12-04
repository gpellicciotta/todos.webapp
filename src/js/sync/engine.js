/**
 * Sync engine: the state machine and the scheduler of syncing (`SYN-3`, `SYN-4`, `SYN-11`, `SYN-12`).
 *
 * It joins push.js (the upload of the change queue) and pull.js (the download of the change feed).
 * Only the tab that holds the Web Lock `todos-sync` syncs. Its run replays the queue, pulls the feed, then syncs the settings (`SYN-13`).
 * The leader runs again every 30 seconds, after going online, gaining focus, becoming visible, and after local changes,
 * including edits of synced settings.
 * It pulls only while its page or another tab's page is visible; with every page hidden it still replays the queue.
 * A follower tab reports its visibility to the leader, and wakes it on going online, gaining focus, or becoming visible.
 * The state is `local-only`, `synced`, `syncing`, `offline`, `sign-in-needed`, `question`, `error`, or `update-required`.
 * `question` waits for the user to answer whether a local Delete all data also erases the account (see adopt.js).
 * A queued `erase` entry blocks the pull: the pull runs only once the queue is empty, so it follows the erase.
 * Disconnecting leaves the account's data behind (`CON-8`, `CON-9`): see pull.js.
 */

import { onSettingEdit } from '../core/preferences.js';
import { createApi } from './api.js';
import { createPull } from './pull.js';
import { createPush } from './push.js';
import { createSettingsSync } from './settings.js';

/**
 * List every list the store holds, recycle bin included, so only purged lists lose their synced view options.
 * @param {{listLists: Function, listBin: Function}} store the store facade
 * @returns {Promise<string[]>} the list identifiers
 */
async function allListIds(store) {
  const [live, bin] = await Promise.all([store.listLists(), store.listBin()]);
  return [...live, ...bin.filter((entry) => entry.type === 'list')].map((list) => list.id);
}

/**
 * Create the engine of a session.
 * @param {object} options the dependencies
 * @param {object} options.store the store facade, opened with `tracking`
 * @param {object} options.session the session
 * @param {Function} [options.fetch] the fetch function
 * @param {object} [options.api] the API client, built from `session` and `fetch` by default
 * @param {{request: Function}|null} [options.locks] the Web Locks manager; without one this tab always leads
 * @param {(ms: number) => Promise<void>} [options.wait] waits between runs; stopped early by `kick`
 * @param {string} [options.channelName] the BroadcastChannel name
 * @param {EventTarget|null} [options.win] the window, which reports `online` and `focus`
 * @param {(EventTarget & {visibilityState: string})|null} [options.doc] the document, which reports visibility
 * @param {number} [options.pageSize] the page size of the feed calls
 * @param {Function} [options.onRejected] called with `{entry, status, message}` after a rollback
 * @param {Function} [options.onLostAccess] called with `{list, undone, message}` when a list was lost
 * @param {{run: Function, disconnect: Function}} [options.settings] the settings sync, built from `session` and `api` by default
 * @param {() => number} [options.now] the clock, in milliseconds, which ages the visibility reports of other tabs
 * @returns {object} the engine: `start`, `stop`, `kick`, `syncNow`, `pendingCount`, `state`, `subscribe`, `isLeader`
 */
export function createEngine({
  store,
  session,
  fetch = (...args) => globalThis.fetch(...args),
  api = createApi({ session, fetch }),
  locks,
  wait,
  channelName,
  win = globalThis.window ?? null,
  doc = globalThis.document ?? null,
  pageSize,
  onRejected,
  onLostAccess,
  settings = createSettingsSync({ session, api, listIds: () => allListIds(store) }),
  now,
}) {
  const pull = createPull({ store, session, api, onLostAccess, pageSize });
  const visible = () => (doc?.visibilityState ?? 'visible') !== 'hidden';
  const push = createPush({
    store,
    session,
    fetch,
    api,
    locks,
    wait,
    channelName,
    onRejected,
    visible,
    now,
    afterDrain: async () => {
      // Settings follow the pull, so the lists their view options name are in the store; a failed step never fails the run.
      // A hidden leader still pulls while a follower is visible, since only the leader pulls (`SYN-12`).
      if (visible() || push.othersVisible()) {
        await pull.pullOnce();
        await settings.run();
      }
    },
  });
  let off = [];

  /**
   * Listen to an event target, and remember how to stop.
   * @param {EventTarget|null} target the target
   * @param {string} type the event type
   * @param {() => void} listener the listener
   */
  function listen(target, type, listener) {
    target?.addEventListener(type, listener);
    off.push(() => target?.removeEventListener(type, listener));
  }

  const engine = {
    /** Join the tabs, and run again on the events that can bring changes. */
    start() {
      push.start();
      listen(win, 'online', () => push.wakeLeader());
      listen(win, 'focus', () => push.wakeLeader());
      listen(win, 'pagehide', () => push.announce(false));
      listen(doc, 'visibilitychange', () => {
        push.announce();
        if (visible()) {
          push.wakeLeader();
        }
      });
      off.push(onSettingEdit(() => push.kick()));
      off.push(session.subscribe((state) => {
        if (state === 'local') {
          settings.disconnect();
          pull.disconnect().catch((error) => console.error('Leaving the account data failed:', error));
        }
      }));
    },

    /** Leave: stop leading, which hands the lock to another tab. */
    stop() {
      off.forEach((undo) => undo());
      off = [];
      push.stop();
    },

    /** Run again soon, as after a local change. */
    kick: () => push.kick(),

    /**
     * Run once now: replay the queue, then pull the feed. A follower tab has the leader run, and waits for that run.
     * @returns {Promise<'synced'|'retry'|'paused'|'stopped'|'idle'>} how the run ended; `retry` when no leader answered in time
     */
    syncNow: () => push.syncNow(),

    /** @returns {Promise<number>} the count of changes not uploaded yet */
    pendingCount: () => store.queue.count(),

    /** @returns {{status: string, pending: number, minimum: string|null, progress: object|null, leader: boolean}} the sync state */
    state() {
      const current = push.state();
      if (session.state() === 'local') {
        return { ...current, status: 'local-only' };
      }
      return { ...current, status: current.status === 'idle' ? 'syncing' : current.status };
    },

    /** @returns {boolean} true while this tab syncs */
    isLeader: () => push.isLeader(),

    /**
     * Listen to state changes, including those another tab reports.
     * @param {(state: object) => void} listener called with the new state
     * @returns {() => void} stops listening
     */
    subscribe: (listener) => push.subscribe(() => listener(engine.state())),
  };
  return engine;
}
