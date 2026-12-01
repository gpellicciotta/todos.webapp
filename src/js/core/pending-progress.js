/** Share temporary occurrence projections while log removals await their Undo toast. */
export function createPendingProgress() {
  const values = new Map();
  const listeners = new Set();
  const notify = () => listeners.forEach((listener) => listener());
  return {
    get: (id) => values.get(id),
    project(task) {
      const occurrence = values.get(task.id);
      return occurrence && occurrence.occurrence === task['current-occurrence'].occurrence
        ? { ...task, 'current-occurrence': occurrence } : task;
    },
    set(id, occurrence) {
      values.set(id, occurrence);
      notify();
    },
    clear(id) {
      if (values.delete(id)) {
        notify();
      }
    },
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
}
