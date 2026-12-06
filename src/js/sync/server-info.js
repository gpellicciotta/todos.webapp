/**
 * Tell whether a server release string is at least the given major, minor, and patch,
 * accepting an optional `-pre` suffix and `+build` metadata.
 * @param {unknown} value the release version from `/api/status`
 * @param {[number, number, number]} min the minimum version tuple
 * @returns {boolean} true when the release meets or exceeds `min`
 */
function atLeast(value, [major, minor, patch]) {
  const match = typeof value === 'string' && /^(\d+)\.(\d+)\.(\d+)(?:-pre)?(?:\+[0-9A-Za-z.-]+)?$/u.exec(value);
  if (!match) {
    return false;
  }
  const [a, b, c] = [Number(match[1]), Number(match[2]), Number(match[3])];
  return a > major || (a === major && (b > minor || (b === minor && c >= patch)));
}

/** Server capabilities, cached per server for offline use. */
export function createServerInfo({ session, getStorage = () => globalThis.localStorage, fetch = (...args) => globalThis.fetch(...args), now = Date.now }) {
  const key = 'todos.server-info';
  const lastAttempt = new Map();
  const inFlight = new Map();
  let memory = {};
  const read = () => {
    try {
      const stored = getStorage()?.getItem(key);
      return stored ? JSON.parse(stored) : memory;
    }
    catch {
      return memory;
    }
  };
  const save = (data) => {
    memory = data;
    try {
      getStorage()?.setItem(key, JSON.stringify(data));
    }
    catch {
      // The in-memory copy remains usable if storage is unavailable.
    }
  };
  const capabilities = () => {
    if (session.state() === 'local') {
      return { labelMax: 500, pendingInvitations: false, foodValues: true };
    }
    const saved = read()[session.serverUrl()];
    const version = saved?.version;
    const match = typeof version === 'string' && /^(\d+)\.(\d+)\.(\d+)$/u.exec(version);
    const modern = Boolean(match && (Number(match[1]) > 0 || Number(match[2]) >= 23));
    return { labelMax: modern ? 500 : 100, pendingInvitations: modern, foodValues: atLeast(saved?.release, [5, 1, 2]) };
  };
  const refresh = async () => {
    // Only a connected session reads the status: local has no server, and an expired session sends no requests.
    if (session.state() !== 'connected') {
      return;
    }
    const server = session.serverUrl();
    if (inFlight.has(server)) {
      return inFlight.get(server);
    }
    const saved = read()[server];
    const attempted = lastAttempt.get(server) ?? saved?.attempted;
    if (typeof attempted === 'number' && now() - attempted < 60_000 && now() >= attempted) {
      return;
    }
    lastAttempt.set(server, now());
    save({ ...read(), [server]: { ...saved, attempted: now() } });
    const request = (async () => {
      try {
        const response = await fetch(`${server}/api/status`);
        if (response.ok) {
          const body = await response.json();
          save({ ...read(), [server]: { ...read()[server], version: body['repository-version'], release: body.version } });
        }
      }
      catch {
        // Keep the last successful read when offline.
      }
    })();
    inFlight.set(server, request);
    try {
      await request;
    }
    finally {
      inFlight.delete(server);
    }
  };
  return { capabilities, refresh };
}
