import { describe, expect, it, vi } from 'vitest';
import { createPendingProgress } from '../../src/js/core/pending-progress.js';

describe('pending progress', () => {
  it('projects only the matching occurrence and restores the original on clear', () => {
    const pending = createPendingProgress();
    const listener = vi.fn();
    const stop = pending.subscribe(listener);
    const task = { id: 'one', 'current-occurrence': { occurrence: 2, progress: 10 } };
    const projected = { occurrence: 2, progress: 4 };
    pending.set('one', projected);
    expect(pending.project(task)['current-occurrence']).toBe(projected);
    expect(pending.project({ ...task, 'current-occurrence': { occurrence: 3 } })['current-occurrence'].occurrence).toBe(3);
    expect(pending.project({ ...task, id: 'two' })).toEqual({ ...task, id: 'two' });
    pending.clear('one');
    expect(pending.project(task)).toBe(task);
    expect(listener).toHaveBeenCalledTimes(2);
    stop();
    pending.set('one', projected);
    expect(listener).toHaveBeenCalledTimes(2);
  });
});
