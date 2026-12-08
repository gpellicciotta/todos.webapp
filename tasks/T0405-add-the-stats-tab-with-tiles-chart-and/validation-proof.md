## Walkthrough & Validation

Stats tab for recurring tasks: `src/js/views/task-stats.js`, wired in `task-editor.js`; the tab strip uses `--text-sm`. Rework round 1 keeps the chart tooltip inside the panel and the screen and adds geometry and tooltip containment assertions.

### Failing tests first (round 1 rework)
`E2E_PORT=8771 npx playwright test tests/e2e/task-editor.spec.js -g "Stats tab" --reporter=line` exit 1, before the tooltip fix
```
  1) [chromium] › tests\e2e\task-editor.spec.js:2417:5 › Stats tab of a daily kcal task › keeps the tooltip of the first, middle, and last column inside the panel and the screen at 390 px
    Error: hover column 1: tooltip left edge in the panel
    expect(received).toBeGreaterThanOrEqual(expected)
    Expected: >= 15.5
    Received:    4.0625
  2) [chromium] › tests\e2e\task-editor.spec.js:2417:5 › Stats tab of a daily kcal task › keeps the tooltip of the first, middle, and last column inside the panel and the screen at 1280 px
    Error: hover column 1: tooltip left edge in the panel
    expect(received).toBeGreaterThanOrEqual(expected)
    Expected: >= 896.5
    Received:    885.40625
  3) [chromium] › tests\e2e\task-editor.spec.js:2454:3 › Stats tab of a daily kcal task › keeps the tooltip of the last column inside the screen on tap
    Error: expect(received).toBeLessThanOrEqual(expected)
    Expected: <= 390
    Received:    467.5
```

### After the fix: Stats tab tests
`E2E_PORT=8771 npx playwright test tests/e2e/task-editor.spec.js -g "Stats tab" --reporter=line` exit 0
```
10 passed (23.6s)
```

### Lint
`npx eslint src tests` exit 0, no output.

### Service worker precache
`npm run check:sw` exit 0
```
OK: 181 precached files match VERSION 2026-12-08.6.
```

### Unit suite
`npx vitest run` exit 0
```
Test Files  90 passed (90)
Tests  2549 passed (2549)
Duration  36.96s (tests 50%, environment 38%, import 8%, transform 2%, worker 1%, setup 1%)
```

### Task editor, service worker, and PWA e2e (completion check included)
`E2E_PORT=8771 npx playwright test tests/e2e/task-editor.spec.js tests/e2e/service-worker.spec.js tests/e2e/pwa.spec.js --reporter=dot` exit 0
```
70 passed (1.5m)
```

### Wireframe e2e
Not rerun in the rework: no wireframe, CSS, or `ui-wireframes.html` change since the round 1 run, where `E2E_PORT=8771 npx playwright test tests/e2e/wireframes.spec.js --reporter=dot` exited 0 with `52 passed (1.5m)`.
An earlier combined run of four specs had 8 wireframe `ENOENT` failures on Playwright artifact files under `test-results`; the cause is unknown, and the spec passed on its own.

### Screenshots
Before (editor tab strip, four tabs): [light 390](before-editor-tabs-light-390.png), [dark 390](before-editor-tabs-dark-390.png), [light 1280](before-editor-tabs-light-1280.png), [dark 1280](before-editor-tabs-dark-1280.png).
After (retaken at the top of the tab, range control whole): [weekly 390 light](after-stats-weekly-390-light.png), [weekly 1280 dark](after-stats-weekly-1280-dark.png), [daily 390 dark](after-stats-daily-390-dark.png), [tooltip 390 light](after-stats-tooltip-390-light.png), [table 390 dark](after-stats-table-390-dark.png), [new 1280 light](after-stats-new-1280-light.png).
