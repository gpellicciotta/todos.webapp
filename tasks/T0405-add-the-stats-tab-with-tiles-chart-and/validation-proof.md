## Walkthrough & Validation

Stats tab for recurring tasks: `src/js/views/task-stats.js`, wired in `task-editor.js`; the tab strip uses `--text-sm`.

### Failing tests first
The new `Stats tab of a daily kcal task` tests failed before the tab existed: four tabs found instead of five, and the Stats tab was not found.

### Lint
`npx eslint src tests` exit 0, no output.

### Service worker precache
`npm run check:sw` exit 0
```

OK: 181 precached files match VERSION 2026-12-08.5.
```

### Unit suite
`npx vitest run` exit 0
```
Test Files  90 passed (90)
Tests  2549 passed (2549)
Duration  35.23s (tests 52%, environment 37%, import 7%, transform 2%, worker 1%, setup 1%)
```

### Task editor, service worker, and PWA e2e (completion check included)
`E2E_PORT=8771 npx playwright test tests/e2e/task-editor.spec.js tests/e2e/service-worker.spec.js tests/e2e/pwa.spec.js --reporter=dot` exit 0
```
···································································
  67 passed (1.5m)
```

### Wireframe e2e
`E2E_PORT=8771 npx playwright test tests/e2e/wireframes.spec.js --reporter=dot` exit 0
```
····················································
  52 passed (1.5m)
```
A combined run of all four specs had 8 wireframe failures, all `ENOENT` on Playwright artifact files under `test-results`. No other Playwright process ran in this worktree. The wireframe spec passed on its own, as shown above.

### Screenshots
Before (editor tab strip, four tabs): [light 390](before-editor-tabs-light-390.png), [dark 390](before-editor-tabs-dark-390.png), [light 1280](before-editor-tabs-light-1280.png), [dark 1280](before-editor-tabs-dark-1280.png).
After (Stats tab): [weekly 390 light](after-stats-weekly-390-light.png), [weekly 1280 dark](after-stats-weekly-1280-dark.png), [tooltip 390 light](after-stats-tooltip-390-light.png), [table 390 dark](after-stats-table-390-dark.png), [new 1280 light](after-stats-new-1280-light.png).
