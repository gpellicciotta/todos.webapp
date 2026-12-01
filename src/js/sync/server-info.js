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
      return { labelMax: 500, pendingInvitations: false };
    }
    const version = read()[session.serverUrl()]?.version;
    const match = typeof version === 'string' && /^(\d+)\.(\d+)\.(\d+)$/u.exec(version);
    const modern = Boolean(match && (Number(match[1]) > 0 || Number(match[2]) >= 23));
    return { labelMax: modern ? 500 : 100, pendingInvitations: modern };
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
          save({ ...read(), [server]: { ...read()[server], version: body['repository-version'] } });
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
