/**
 * Hash router: the routes of docs/specs/ui-design.md, `hashchange` handling, and per-view memory.
 *
 * Routes live in the URL hash, such as `#/lists/{{list-id}}`, since GitHub Pages has no route rewrites.
 * Each route names its view, the screen in the main column, and its editor, the panel beside it.
 * Editor routes share the view key of their view, so opening an editor keeps the view and its scroll.
 * Each view key keeps its scroll position and a memory object for filters and sort (`TV-12`).
 */

export const DEFAULT_HASH = '#/tasks';

/** Route patterns, in match order; `:name` segments are identifiers. */
/** Frames a scroll restore keeps retrying while the browser clamps it below the target (about one second). */
const RESTORE_FRAMES = 60;

const ROUTES = [
  { name: 'tasks', path: 'tasks', view: 'tasks', editor: null },
  { name: 'view-options', path: 'tasks/view-options', view: 'tasks', editor: 'view-options' },
  { name: 'task', path: 'tasks/:taskId', view: 'tasks', editor: 'task' },
  { name: 'lists', path: 'lists', view: 'lists', editor: null },
  { name: 'list-new', path: 'lists/new', view: 'lists', editor: 'list' },
  { name: 'list', path: 'lists/:listId', view: 'list', editor: null },
  { name: 'list-edit', path: 'lists/:listId/edit', view: 'list', editor: 'list' },
  { name: 'list-share', path: 'lists/:listId/share', view: 'list', editor: 'list' },
  { name: 'list-view-options', path: 'lists/:listId/view-options', view: 'list', editor: 'view-options' },
  { name: 'list-task', path: 'lists/:listId/tasks/:taskId', view: 'list', editor: 'task' },
  { name: 'bin', path: 'bin', view: 'bin', editor: null },
  { name: 'foods', path: 'foods', view: 'foods', editor: null },
  { name: 'food-new', path: 'foods/new', view: 'foods', editor: 'food' },
  { name: 'food', path: 'foods/:foodId', view: 'foods', editor: 'food' },
  { name: 'settings', path: 'settings', view: 'settings', editor: null },
  { name: 'help', path: 'help', view: 'help', editor: null },
  { name: 'stats', path: 'stats', view: 'stats', editor: null },
  { name: 'stats-task', path: 'stats/:taskId', view: 'stats', editor: null },
  { name: 'sync-log', path: 'settings/sync-log', view: 'sync-log', editor: null },
  { name: 'inbox', path: 'inbox', view: 'inbox', editor: null },
  // The page an invitation email opens, with its one-time code in the query.
  { name: 'invitation', path: 'invitations/:invitationId', view: 'invitation', editor: null },
  // The alias of the Auth return: it opens Settings, which scrolls to the Connection section and replaces the address.
  { name: 'connect', path: 'connect', view: 'settings', editor: null },
].map((route) => ({ ...route, segments: route.path.split('/') }));

/**
 * Match path segments against a route pattern.
 * @param {string[]} pattern the pattern segments
 * @param {string[]} segments the decoded path segments
 * @returns {object|null} the identifiers by name, or null when the segments do not match
 */
function match(pattern, segments) {
  if (pattern.length !== segments.length) {
    return null;
  }
  const params = {};
  for (const [index, part] of pattern.entries()) {
    if (part.startsWith(':')) {
      if (!segments[index] || segments[index] === 'new') {
        return null;
      }
      params[part.slice(1)] = segments[index];
    }
    else if (part !== segments[index]) {
      return null;
    }
  }
  return params;
}

/**
 * Parse a URL hash into a route.
 * @param {string} hash the hash, such as `#/lists/{{list-id}}/edit`, or `#/help?q=shortcut` with a query
 * @returns {{name: string, params: object, view: string, editor: string|null, viewKey: string, hash: string, query: string}|null}
 *   the route, or null for an unknown route
 */
export function parseRoute(hash) {
  if (!hash.startsWith('#/')) {
    return null;
  }
  // A query after the path, such as `#/help?q=shortcut`, travels with the route and never changes which route it is.
  const queryAt = hash.indexOf('?');
  const path = queryAt >= 0 ? hash.slice(0, queryAt) : hash;
  const query = queryAt >= 0 ? hash.slice(queryAt + 1) : '';
  let segments;
  try {
    segments = path.slice(2).split('/').map(decodeURIComponent);
  }
  catch {
    return null;
  }
  for (const route of ROUTES) {
    const params = match(route.segments, segments);
    if (params) {
      // A list, and a screen of one task such as `#/stats/{{task-id}}`, is a view of its own; an editor keeps its view.
      const scope = params.listId ?? (route.editor ? undefined : params.taskId);
      const viewKey = scope ? `${route.view}/${scope}` : route.view;
      return { name: route.name, params, view: route.view, editor: route.editor, viewKey, hash, query };
    }
  }
  return null;
}

/**
 * Format a route as a URL hash.
 * @param {string} name the route name, such as `list-edit`
 * @param {object} [params] the identifiers, such as `{listId}`
 * @returns {string} the hash
 */
export function formatRoute(name, params = {}) {
  const route = ROUTES.find((candidate) => candidate.name === name);
  if (!route) {
    throw new Error(`Unknown route: ${name}`);
  }
  const path = route.segments.map((part) => (part.startsWith(':') ? encodeURIComponent(params[part.slice(1)]) : part));
  return `#/${path.join('/')}`;
}

/**
 * Tell whether a route change should move focus to the main column: only when changing views without opening an editor.
 * @param {string|null} previousViewKey the view key shown before this route, or null on first render
 * @param {{viewKey: string, editor: string|null}} route the next route
 * @returns {boolean} true when main should take focus
 */
export function shouldFocusMain(previousViewKey, route) {
  return previousViewKey !== null && previousViewKey !== route.viewKey && !route.editor;
}

/**
 * Create a router that renders the route of the URL hash.
 * @param {object} options router options
 * @param {(route: object) => Promise<boolean|void>|boolean|void} options.onRoute renders a route; scroll restores once it
 *   settles. `false` means a newer route replaced the view before it showed, so its scroll position stays as saved.
 * @param {(hash: string) => void} [options.onUnknown] called with an unknown hash before All tasks opens
 * @param {{scrollTop: number}} options.scroller the scroll container of the views
 * @param {Window} [options.window] the window, the global one by default
 * @returns {{start: () => void, navigate: (hash: string, settings?: {replace?: boolean}) => void,
 *   current: () => object|null, memory: () => object, idle: () => Promise<void>, destroy: () => void}} the router
 */
export function createRouter({ onRoute, onUnknown = () => {}, scroller, window: win = globalThis.window }) {
  const scrolls = new Map();
  const memories = new Map();
  let current = null;
  let shown = true;
  let queue = Promise.resolve();
  let cancelRestore = () => {};

  /**
   * Render the route of the current hash, after saving the scroll position of the view it leaves.
   * @returns {Promise<void>} resolves once the route rendered and its scroll restored
   */
  async function handle() {
    const hash = win.location.hash;
    const route = parseRoute(hash);
    if (!route) {
      if (!['', '#', '#/'].includes(hash)) {
        onUnknown(hash);
      }
      win.location.replace(DEFAULT_HASH);
      return;
    }
    const sameView = current?.viewKey === route.viewKey;
    if (current && !sameView && shown) {
      scrolls.set(current.viewKey, scroller.scrollTop);
    }
    current = route;
    shown = (await onRoute(route)) !== false;
    if (!sameView && shown) {
      restoreScroll(scrolls.get(route.viewKey) ?? 0);
    }
  }

  /**
   * Set the scroll position, then keep setting it in the background while the browser clamps it below the target.
   * Rows off screen with `content-visibility: auto` count at their estimated height until they render, so the scroll
   * height grows over the next frames. The retries never block the route queue; user input, a hash change, or
   * the end of the frames cancels them, so a paused frame loop cannot hold up navigation.
   * @param {number} target the scroll position to restore
   */
  function restoreScroll(target) {
    cancelRestore();
    scroller.scrollTop = target;
    if (!win.requestAnimationFrame || Math.abs(scroller.scrollTop - target) < 1) {
      return;
    }
    // Scroll anchoring also moves the position as rows render, so only the user's own input ends the retries.
    const inputs = ['wheel', 'touchstart', 'pointerdown', 'keydown'];
    let attempts = 0;
    let stopped = false;
    const stop = () => {
      inputs.forEach((type) => scroller.removeEventListener?.(type, stop));
      if (cancelRestore === stop) {
        cancelRestore = () => {};
      }
      stopped = true;
    };
    const step = () => {
      if (stopped) {
        return;
      }
      scroller.scrollTop = target;
      attempts += 1;
      if (attempts >= RESTORE_FRAMES || Math.abs(scroller.scrollTop - target) < 1) {
        stop();
      }
      else {
        win.requestAnimationFrame(step);
      }
    };
    cancelRestore = stop;
    inputs.forEach((type) => scroller.addEventListener?.(type, stop, { passive: true }));
    win.requestAnimationFrame(step);
  }

  /** Queue a render, so routes render in order; a newer navigation ends a pending scroll restore at once. */
  function onHashChange() {
    cancelRestore();
    queue = queue.then(handle).catch((error) => console.error('Route failed:', error));
  }

  return {
    start() {
      if ('scrollRestoration' in win.history) {
        win.history.scrollRestoration = 'manual';
      }
      win.addEventListener('hashchange', onHashChange);
      onHashChange();
    },
    navigate(hash, { replace = false } = {}) {
      if (replace) {
        win.location.replace(hash);
      }
      else {
        win.location.hash = hash;
      }
    },
    current: () => current,
    memory() {
      const key = current?.viewKey ?? '';
      if (!memories.has(key)) {
        memories.set(key, {});
      }
      return memories.get(key);
    },
    async idle() {
      let last;
      do {
        last = queue;
        await last;
      } while (last !== queue);
    },
    destroy() {
      cancelRestore();
      win.removeEventListener('hashchange', onHashChange);
    },
  };
}
