import { describe, expect, it } from 'vitest';

describe('unit test timezone', () => {
  // CI runs in UTC; pinning it here keeps a local run, the release checks, and CI on the same clock.
  it('runs every unit test in the UTC timezone, whatever the host timezone', () => {
    expect(Intl.DateTimeFormat().resolvedOptions().timeZone).toBe('UTC');
    expect(new Date(2026, 5, 15, 12).getTimezoneOffset()).toBe(0);
    expect(new Date(2026, 11, 15, 12).getTimezoneOffset()).toBe(0);
  });
});
