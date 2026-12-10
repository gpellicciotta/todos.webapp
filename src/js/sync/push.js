/**
 * Push: uploads the change queue to the service, one request per change, in order (`SYN-1`, `SYN-2`, `SYN-9`, `SYN-12`).
 *
 * Only one tab uploads: the tab that holds the Web Lock `todos-sync` is the leader and drains the queue.
 * The other tabs read its state through a BroadcastChannel, and take over when the leader closes.
 * Every tab reports its visibility on the channel, so a hidden leader still pulls for a visible follower.
 * A follower that needs fresh data, or runs Sync now, wakes the leader through the channel instead of draining itself.
 * Replies map to outcomes (docs/specs/local-store.md, Sync Queue):
 * - 2xx: the entry is done; fields the merge overwrote go to the sync log, and the value the service kept applies locally.
 * - 400, 403, 404, 409, 412: the change is rolled back locally and logged, except a 404 on a delete, remove, or purge.
 * - A refused purge rolls nothing back: a 409 reads the row back and stores it, any other refusal is logged and dropped.
 * - An `erase` entry sends `DELETE /api/users/{{user-id}}/data?before={{time}}`; a refusal is logged and dropped, like a purge.
 * - 401: pause and report Sign in needed; the queue keeps its entries.
 * - 426: stop all syncing and report Update required.
 * - No network or 5xx: try the same entry again with backoff.
 * Before the first entry of a newly connected account, the local data is adopted (see adopt.js).
 * A Delete all data done in local mode settles first; for another account the state is `question` until the user answers.
 */

import { adopt, findUser, settlePendingErase } from './adopt.js';
import { rulesToWire } from '../core/occurrences.js';
import { createApi, judge, SyncStop } from './api.js';
import { planConflicts, planPage } from './merge.js';

export const LOCK_NAME = 'todos-sync';
const POLL_MS = 30_000;
// A follower that has not reported within two runs counts as gone, so a crashed tab costs at most a few pulls.
const STALE_MS = 2 * POLL_MS;
// A follower's Sync now gives up after this long without an answer, as when the leader runs an older app version.
const REPLY_MS = 2 * POLL_MS;
const BACKOFF_MS = [1000, 2000, 5000, 15_000, 30_000, 60_000];
const DONE_ON_404 = new Set(['delete-list', 'delete-task', 'delete-note', 'remove-membership', 'purge', 'empty-bin']);
const PURGES = new Set(['purge', 'empty-bin']);
const LABELS = {
  'create-list': 'a new list', 'update-list': 'a list change', 'delete-list': 'a list deletion', 'restore-list': 'a list restore',
  'create-task': 'a new task', 'update-task': 'a task change', 'delete-task': 'a task deletion', 'restore-task': 'a task restore',
  'post-event': 'a status change', 'update-rules': 'a goal or schedule change',
  'add-membership': 'adding a task to a list', 'move-membership': 'a task move', 'remove-membership': 'removing a task from a list',
  'create-note': 'a new note', 'edit-note': 'a note change', 'delete-note': 'a note deletion',
  purge: 'a permanent deletion', 'empty-bin': 'emptying the recycle bin', erase: 'erasing the account data',
};

/**
 * Describe an entry for people.
 * @param {object} entry the queue entry
 * @returns {string} a short label, such as `a task change`
 */
export function describeEntry(entry) {
  return LABELS[entry.operation] ?? entry.operation;
}

/**
 * Build the request of an entry.
 * @param {object} entry the queue entry
 * @param {(id: string) => string} mapList turns a local list id into the account's
 * @returns {[string, string, {body?: object, editTime?: string}]} the method, path, and options
 */
function toRequest(entry, mapList) {
  const { target, fields } = entry;
  const times = entry['edit-times'];
  const editTime = Object.values(times).sort().at(-1);
  const list = mapList(target['list-id'] ?? target.id);
  switch (entry.operation) {
    case 'create-list':
      return ['POST', '/api/lists', { body: fields }];
    case 'update-list':
      return ['PUT', `/api/lists/${list}`, { body: { ...fields, 'edit-times': times } }];
    case 'delete-list':
      return ['PUT', `/api/lists/${list}`, { body: { delete: true }, editTime }];
    case 'restore-list':
      return ['PUT', `/api/lists/${list}`, { body: { 'undo-delete': true }, editTime }];
    case 'create-task':
      return ['POST', '/api/tasks', { body: { ...fields, 'lifecycle-rules': rulesToWire(fields['lifecycle-rules'] ?? {}), lists: fields.lists.map(mapList) } }];
    case 'update-task':
      return ['PUT', `/api/tasks/${target.id}`, { body: { ...fields, 'edit-times': times } }];
    case 'delete-task':
      return ['DELETE', `/api/tasks/${target.id}`, { editTime }];
    case 'restore-task':
      return ['POST', `/api/tasks/${target.id}/restore`, { editTime }];
    case 'purge':
      return ['DELETE', `/api/recycle-bin/${target.type === 'list' ? `lists/${list}` : `tasks/${target.id}`}`, {}];
    case 'empty-bin':
      return ['DELETE', '/api/recycle-bin', {}];
    case 'update-rules':
      return ['PATCH', `/api/tasks/${target.id}/lifecycle-rules`, { body: { ...rulesToWire(fields), 'edit-times': rulesToWire(times) } }];
    case 'post-event':
      return ['POST', `/api/tasks/${target['task-id']}/events`, { body: fields }];

    case 'add-membership':
    case 'move-membership':
      return ['PUT', `/api/lists/${list}/tasks/${target.id}`, { body: fields, editTime }];
    case 'remove-membership':
      return ['DELETE', `/api/lists/${list}/tasks/${target.id}`, { editTime }];
    case 'create-note':
      return ['POST', `/api/tasks/${target['task-id']}/notes`, { body: fields }];
    case 'edit-note':
      return ['PUT', `/api/tasks/${target['task-id']}/notes/${target.id}`, { body: { ...fields, 'edit-times': times }, editTime }];
    case 'delete-note':
      return ['DELETE', `/api/tasks/${target['task-id']}/notes/${target.id}`, { editTime }];
    default:
      throw new Error(`Unknown queue operation: ${entry.operation}`);
  }
}

/**
 * Describe a stop that is neither a sign-in nor an upgrade, for people.
 * @param {Error} error the stop
 * @returns {string} a short sentence
 */
function describeStop(error) {
  return error.kind === 'retry' ? 'The service is unavailable.' : error.message;
}

/**
 * Tell whether an entry builds on a row, so it cannot upload once the row's creation was rejected.
 * @param {object} entry the queue entry
 * @param {string} id the row identifier
 * @returns {boolean} true when the entry refers to the row
 */
function refersTo(entry, id) {
  const { target, fields } = entry;
  return target.id === id || target['list-id'] === id || target['task-id'] === id
    || fields.lists?.includes(id) || fields.before === id || fields.after === id;
}

/**
 * Create the push engine of a session.
 * @param {object} options the dependencies
 * @param {object} options.store the store facade, opened with `tracking`
 * @param {object} options.session the session
 * @param {Function} [options.fetch] the fetch function
 * @param {object} [options.api] the API client, built from `session` and `fetch` by default
 * @param {{request: Function}|null} [options.locks] the Web Locks manager; without one this tab always leads
 * @param {(ms: number) => Promise<void>} [options.wait] waits; stopped early by `kick`
 * @param {string} [options.channelName] the BroadcastChannel name
 * @param {(info: {entry: object, status: number, message: string}) => void} [options.onRejected] called after a rollback
 * @param {() => Promise<void>} [options.afterDrain] runs once the queue is empty, as the pull does; its stops and failures count as the run's
 * @param {() => boolean} [options.visible] tells whether this tab's page is visible
 * @param {() => number} [options.now] the clock, in milliseconds, which ages the visibility reports of other tabs
 * @param {string} [options.tabId] this tab's identifier on the channel
 * @returns {object} the engine: `start`, `stop`, `kick`, `wakeLeader`, `announce`, `othersVisible`, `drainOnce`, `syncNow`,
 *   `state`, `subscribe`, `isLeader`
 */
export function createPush({
  store,
  session,
  fetch = (...args) => globalThis.fetch(...args),
  api = createApi({ session, fetch }),
  locks = globalThis.navigator?.locks ?? null,
  wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms)),
  channelName = 'todos-sync',
  onRejected = () => {},
  afterDrain = async () => {},
  serverInfo = session.serverInfo,
  visible = () => (globalThis.document?.visibilityState ?? 'visible') !== 'hidden',
  now = () => Date.now(),
  tabId = globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random()}`,
}) {
  const listeners = new Set();
  const queue = store.queue;
  let current = { status: 'idle', pending: 0, minimum: null, progress: null, lastSync: null, error: null };
  let leader = false;
  let running = false;
  let stopped = null;
  let draining = null;
  let channel = null;
  let wake = null;
  let woken = false;
  let unsubscribe = [];
  let lastError = null;
  // The visible other tabs, by identifier, with the time of their last report.
  const visibleTabs = new Map();
  // The Sync now requests the next run answers, from any tab; this tab's own wait in `replies`.
  const requests = new Set();
  const replies = new Map();
  let requestCount = 0;

  /**
   * Replace the state, then tell the listeners and the other tabs.
   * @param {object} next the changed parts of the state
   * @param {boolean} [share] false when the state came from the leader
   */
  async function publish(next, share = true) {
    current = { ...current, ...next };
    if (share) {
      current.pending = await queue.count();
      channel?.postMessage({ type: 'state', state: current });
    }
    for (const listener of listeners) {
      listener(push.state());
    }
  }

  /**
   * Roll back a rejected change, and the changes that build on it, then report it.
   * @param {object} entry the entry
   * @param {number} status the HTTP status
   */
  async function reject(entry, status) {
    await queue.undo(store, entry);
    const dependents = entry.operation.startsWith('create-')
      ? (await queue.all()).filter((other) => other.seq !== entry.seq && refersTo(other, entry.target.id))
      : [];
    await queue.remove([entry.seq, ...dependents.map((other) => other.seq)]);
    const message = `The service refused ${describeEntry(entry)}, so it was undone.`;
    await queue.appendLog([{ kind: 'rejected', operation: entry.operation, target: entry.target, fields: entry.fields, status, message }]);
    onRejected({ entry, status, message });
  }

  /**
   * Settle a purge the service refused. The row is gone locally, so nothing rolls back.
   * A `409` on one entry means it was restored elsewhere: the app reads the row back, stores it, and logs it.
   * Any other refusal drops the entry and logs a sync error.
   * @param {object} entry the purge entry
   * @param {number} status the HTTP status
   */
  async function settleRefusedPurge(entry, status) {
    if (status === 409 && entry.operation === 'purge') {
      // The entry stays queued until the whole recovery is done: a failing read (a stop thrown by `judge`) retries the purge,
      // which answers 409 again, so an interrupted recovery never gets lost.
      const { type, id } = entry.target;
      const response = await api.send('GET', `/api/${type}s/${id}`);
      if (judge(response) === 'done' && response.body) {
        const pending = (await queue.all()).filter((other) => other.seq !== entry.seq);
        await store.applyChanges((data, now) => ({
          changes: planPage(data, { [`${type}s`]: [response.body] }, { pending, final: false, now }).changes,
          result: null,
        }));
      }
      await queue.setState('cursor', null);
      await queue.appendLog([{ kind: 'error', target: entry.target, message: 'Not deleted: it was restored on another device.', detail: `HTTP ${status}` }]);
      await queue.remove([entry.seq]);
      return;
    }
    await queue.remove([entry.seq]);
    await queue.appendLog([{ kind: 'error', target: entry.target, message: `The service refused ${describeEntry(entry)}, so it was dropped.`, detail: `HTTP ${status}` }]);
  }

  /**
   * Upload an erase entry: the service erases what the account owned before the entry's time.
   * A refusal drops the entry and logs a sync error; nothing rolls back, since the data is already gone locally.
   * @param {object} entry the erase entry
   */
  async function uploadErase(entry) {
    const userId = await findUser(queue, api);
    const before = encodeURIComponent(entry.fields.time);
    const response = await api.send('DELETE', `/api/users/${encodeURIComponent(userId)}/data?before=${before}`);
    const outcome = judge(response);
    await queue.remove([entry.seq]);
    if (outcome === 'done') {
      const { lists = 0, tasks = 0, notes = 0 } = response.body ?? {};
      await queue.appendLog([{ kind: 'erased', lists, tasks, notes, message: 'Erased the data of your account.' }]);
      return;
    }
    const message = `The service refused ${describeEntry(entry)}, so it was dropped.`;
    await queue.appendLog([{ kind: 'error', target: entry.target, message, detail: `HTTP ${response.status}` }]);
    onRejected({ entry, status: response.status, message });
  }

  /**
   * Upload the first entry.
   * @param {object} entry the entry
   * @param {Record<string, string>} listMap the local-to-account list ids
   */
  async function upload(entry, listMap) {
    if (entry.operation === 'erase') {
      await uploadErase(entry);
      return;
    }
    const capabilities = serverInfo?.capabilities() ?? {};
    const max = capabilities.labelMax ?? 500;
    const supportsFood = capabilities.foodValues ?? true;
    const isLog = entry.operation === 'post-event' && entry.fields.type === 'log';
    const label = isLog ? entry.fields.label : null;
    const shortened = typeof label === 'string' && [...label].length > max;
    const dropFood = isLog && !supportsFood && 'food' in entry.fields;
    let fields = entry.fields;
    if (shortened || dropFood) {
      fields = { ...entry.fields };
      if (shortened) {
        fields.label = `${[...label].slice(0, max - 1).join('')}…`;
      }
      if (dropFood) {
        delete fields.food;
      }
    }
    const outgoing = fields === entry.fields ? entry : { ...entry, fields };
    const [method, path, options] = toRequest(outgoing, (id) => listMap[id] ?? id);
    const response = await api.send(method, path, options);
    if (judge(response) === 'done') {
      if (shortened) {
        const task = await store.getTask(entry.target['task-id']);
        await queue.appendLog([{ kind: 'shortened', target: entry.target, message: `The comment for ${task?.description ?? 'a task'} was shortened to ${max} characters.` }]);
      }
      const conflicts = response.body?.conflicts ?? [];
      if (conflicts.length > 0) {
        await queue.appendLog(conflicts.map((conflict) => ({ kind: 'overwritten', target: entry.target, ...conflict })));
        const pending = await queue.all();
        await store.applyChanges((data) => ({ changes: planConflicts(data, entry, conflicts, pending), result: null }));
      }
      await queue.remove([entry.seq]);
    }
    else if (response.status === 404 && DONE_ON_404.has(entry.operation)) {
      await queue.remove([entry.seq]);
    }
    else if (PURGES.has(entry.operation)) {
      await settleRefusedPurge(entry, response.status);
    }
    else {
      await reject(entry, response.status);
    }
  }

  /**
   * Settle a pending local erase, then adopt the local data when this account has not had it yet.
   * @returns {Promise<object|null>} the pending erase when the user must answer first; nothing uploads meanwhile
   */
  async function ensureAdopted() {
    const { email, server } = session.account();
    const question = await settlePendingErase({ store, api, account: { email, server } });
    if (question) {
      return question;
    }
    const capabilities = serverInfo?.capabilities() ?? {};
    await adopt({
      store,
      api,
      account: { email, server },
      labelMax: capabilities.labelMax ?? 500,
      foodValues: capabilities.foodValues ?? true,
      onProgress: (progress) => publish({ status: 'syncing', progress }),
    });
    return null;
  }

  /** @returns {Promise<'synced'|'retry'|'paused'|'stopped'|'idle'>} how the run ended */
  async function drain() {
    if (stopped) {
      return 'stopped';
    }
    const connection = session.state();
    if (connection === 'local') {
      await publish({ status: 'idle', progress: null });
      return 'idle';
    }
    if (connection === 'sign-in-needed') {
      await publish({ status: 'sign-in-needed' });
      return 'paused';
    }
    try {
      await publish({ status: 'syncing', progress: null });
      await serverInfo?.refresh();
      const question = await ensureAdopted();
      if (question) {
        await publish({ status: 'question', progress: null, erase: { time: question.time, account: question.account } });
        return 'paused';
      }
      const listMap = await queue.getState('list-map', {});
      for (let entry = await queue.first(); entry; entry = await queue.first()) {
        await upload(entry, listMap);
      }
      await afterDrain();
      lastError = null;
      await publish({ status: 'synced', progress: null, lastSync: new Date().toISOString(), error: null });
      return 'synced';
    }
    catch (error) {
      if (!(error instanceof SyncStop)) {
        console.error('Sync failed:', error);
        if (lastError !== error.message) {
          lastError = error.message;
          await queue.appendLog([{ kind: 'error', message: 'Syncing failed. It will try again.', detail: error.message }]).catch(() => {});
        }
        await publish({ status: 'error', error: error.message });
        return 'retry';
      }
      if (error.kind === 'auth') {
        session.expire();
        await publish({ status: 'sign-in-needed' });
        return 'paused';
      }
      if (error.kind === 'upgrade') {
        stopped = { minimum: error.minimum };
        await publish({ status: 'update-required', minimum: error.minimum });
        return 'stopped';
      }
      await publish({ status: error.offline ? 'offline' : 'error', error: error.offline ? null : describeStop(error) });
      return 'retry';
    }
  }

  /** Sleep until the time passes or a change calls `kick`. */
  function sleep(ms) {
    if (woken) {
      woken = false;
      return Promise.resolve();
    }
    return new Promise((resolve) => {
      wake = resolve;
      wait(ms).then(resolve);
    });
  }

  /**
   * Settle the Sync now requests a run answers: this tab's own, and the others' through the channel.
   * @param {string[]} ids the request identifiers
   * @param {string} result how the run ended
   */
  function answer(ids, result) {
    if (ids.length === 0) {
      return;
    }
    channel?.postMessage({ type: 'ran', requests: ids, result });
    ids.forEach((id) => replies.get(id)?.(result));
  }

  /**
   * Handle a message of another tab.
   * @param {object} data the message
   */
  function receive(data) {
    switch (data?.type) {
      case 'state':
        if (!leader) {
          publish(data.state, false);
        }
        break;
      case 'ask':
        if (leader) {
          channel.postMessage({ type: 'state', state: current });
        }
        break;
      case 'ask-visibility':
        push.announce();
        break;
      case 'visibility':
        if (data.visible) {
          visibleTabs.set(data.tab, now());
        }
        else {
          visibleTabs.delete(data.tab);
        }
        break;
      case 'kick':
        if (leader && data.request) {
          requests.add(data.request);
        }
        push.kick();
        break;
      case 'ran':
        data.requests?.forEach((id) => replies.get(id)?.(data.result));
        break;
      default:
        break;
    }
  }

  /** Lead: drain the queue whenever there is something to do, until stopped. */
  async function lead() {
    leader = true;
    channel?.postMessage({ type: 'state', state: current });
    // Requests this tab sent while it followed may never have reached the old leader: this tab answers them now.
    replies.forEach((_, id) => requests.add(id));
    let attempt = 0;
    while (running) {
      // Each run asks the other tabs to report their visibility again, so silent ones age out.
      channel?.postMessage({ type: 'ask-visibility' });
      const answering = [...requests];
      requests.clear();
      const result = await drain();
      answer(answering, result);
      attempt = result === 'retry' ? attempt + 1 : 0;
      await sleep(result === 'retry' ? BACKOFF_MS[Math.min(attempt, BACKOFF_MS.length) - 1] : POLL_MS);
      woken = false;
    }
    leader = false;
  }

  const push = {
    /**
     * Drain the queue once: adopt local data if needed, then upload until the queue is empty or a stop.
     * @returns {Promise<'synced'|'retry'|'paused'|'stopped'|'idle'>} how the run ended
     */
    drainOnce() {
      draining ??= drain().finally(() => {
        draining = null;
      });
      return draining;
    },

    /** Join the tabs: take the lead when the lock is free, otherwise read the leader's state. */
    start() {
      running = true;
      if (typeof BroadcastChannel === 'function') {
        channel = new BroadcastChannel(channelName);
        channel.onmessage = ({ data }) => receive(data);
        channel.postMessage({ type: 'ask' });
        push.announce();
        if (visible()) {
          push.wakeLeader();
        }
      }
      unsubscribe = [store.subscribe(() => push.kick()), session.subscribe(() => push.kick())];
      if (locks) {
        locks.request(LOCK_NAME, () => (running ? lead() : undefined)).catch((error) => console.error('Sync lock failed:', error));
      }
      else {
        lead();
      }
    },

    /** Leave: stop leading, which hands the lock to another tab. */
    stop() {
      push.announce(false);
      running = false;
      wake?.();
      unsubscribe.forEach((off) => off());
      unsubscribe = [];
      channel?.close();
      channel = null;
    },

    /** Look at the queue again soon, as after a local change, going online, or a sign-in. */
    kick() {
      if (leader) {
        woken = true;
        wake?.();
      }
    },

    /**
     * Run soon in whichever tab leads, as after going online, gaining focus, or becoming visible.
     * Local changes use `kick`: the leader hears of them through the store.
     * @param {string} [request] a Sync now request, which the leader answers once its next run ends
     */
    wakeLeader(request) {
      if (leader) {
        push.kick();
      }
      else {
        channel?.postMessage(request ? { type: 'kick', request } : { type: 'kick' });
      }
    },

    /**
     * Tell the other tabs whether this tab is visible.
     * @param {boolean} [shown] the visibility to report; the page's by default, false when the page goes away
     */
    announce(shown = visible()) {
      channel?.postMessage({ type: 'visibility', tab: tabId, visible: shown });
    },

    /** @returns {boolean} true while another tab reported itself visible within two poll intervals */
    othersVisible() {
      const oldest = now() - STALE_MS;
      for (const [tab, time] of visibleTabs) {
        if (time < oldest) {
          visibleTabs.delete(tab);
        }
      }
      return visibleTabs.size > 0;
    },

    /**
     * Run once now. The leader drains here; a follower has the leader run, and waits for that run.
     * Without a channel to reach the leader, a tab drains only when it gets the lock at once, so never beside the leader.
     * @returns {Promise<'synced'|'retry'|'paused'|'stopped'|'idle'>} how the run ended;
     *   `retry` when no leader answered in time, or another tab holds the lock and no channel reaches it
     */
    syncNow() {
      if (leader || !locks) {
        return push.drainOnce();
      }
      if (!running || !channel) {
        return Promise.resolve(locks.request(LOCK_NAME, { ifAvailable: true }, (lock) => (lock ? push.drainOnce() : 'retry')));
      }
      const id = `${tabId}:${requestCount++}`;
      return new Promise((resolve) => {
        const timer = setTimeout(() => settle('retry'), REPLY_MS);
        /** @param {string} result how the run ended */
        function settle(result) {
          clearTimeout(timer);
          replies.delete(id);
          resolve(result);
        }
        replies.set(id, settle);
        push.wakeLeader(id);
      });
    },

    /** @returns {{status: string, pending: number, minimum: string|null, progress: object|null, lastSync: string|null, error: string|null, leader: boolean}} the sync state */
    state: () => ({ ...current, leader }),

    /** @returns {boolean} true while this tab holds the lead */
    isLeader: () => leader,

    /**
     * Listen to state changes, including those another tab reports.
     * @param {(state: object) => void} listener called with the new state
     * @returns {() => void} stops listening
     */
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
  return push;
}
