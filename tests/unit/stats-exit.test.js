import { describe, expect, it } from 'vitest';
import { parseRoute } from '../../src/js/ui/router.js';
import { statsCloseName, statsExit } from '../../src/js/views/stats.js';

// The one way out of a task's stats: the close button and Escape lead back to where the screen opened from (STAT-7).

const LIST = '0192f1a2-0000-7000-8000-000000000001';
const TASK = '0192f1a2-0000-7000-8000-000000000002';
const OTHER = '0192f1a2-0000-7000-8000-000000000003';
const back = (hash) => `?back=${encodeURIComponent(hash)}`;

describe('the exit of the Stats view', () => {
  it('leaves the overview by the utility view exit, under Close Stats', () => {
    const route = parseRoute('#/stats');
    expect(statsExit(route)).toBeNull();
    expect(statsCloseName(route)).toBe('Close Stats');
  });

  it('returns a task opened from its editor to that editor, on History with focus on Stats', () => {
    const route = parseRoute(`#/stats/${TASK}${back(`#/tasks/${TASK}`)}`);
    expect(statsExit(route)).toBe(`#/tasks/${TASK}?tab=history&focus=stats`);
    expect(statsCloseName(route)).toBe('Back to the task');
  });

  it('returns a task opened from its editor in a list to that list editor', () => {
    const route = parseRoute(`#/stats/${TASK}${back(`#/lists/${LIST}/tasks/${TASK}`)}`);
    expect(statsExit(route)).toBe(`#/lists/${LIST}/tasks/${TASK}?tab=history&focus=stats`);
    expect(statsCloseName(route)).toBe('Back to the task');
  });

  it('returns a task opened from the overview, or any other way, to the overview', () => {
    for (const hash of [`#/stats/${TASK}`, `#/stats/${TASK}${back('#/settings')}`, `#/stats/${TASK}${back(`#/tasks/${OTHER}`)}`,
      `#/stats/${TASK}${back('https://example.com/')}`, `#/stats/${TASK}${back(`#/stats/${TASK}`)}`]) {
      const route = parseRoute(hash);
      expect(statsExit(route), hash).toBe('#/stats');
      expect(statsCloseName(route), hash).toBe('Back to Stats');
    }
  });

  it('has no exit for a route outside Stats', () => {
    expect(statsExit(parseRoute('#/tasks'))).toBeNull();
    expect(statsExit(null)).toBeNull();
  });
});
