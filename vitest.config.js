import { defineConfig } from 'vitest/config';

// Unit tests run in UTC, like CI, so a test cannot pass on a machine in another timezone and fail in CI.
// The workers inherit this variable; a test that needs another zone names it.
process.env.TZ = 'UTC';

// Unit tests live in tests/unit; Playwright owns tests/e2e.
export default defineConfig({
  test: {
    include: ['tests/unit/**/*.test.js'],
    environment: 'node',
    setupFiles: ['tests/unit/setup.js'],
    // Two workers keep CPU and memory in check when several projects test at once; VITEST_MAX_WORKERS overrides it.
    maxWorkers: 2,
  },
});
