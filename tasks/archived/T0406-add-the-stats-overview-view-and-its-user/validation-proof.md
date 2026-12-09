## Walkthrough & Validation

### Red phase: the route is missing

Command: `npx playwright test tests/e2e/stats.spec.js --reporter=line`
Exit code: 1

```text
  8 failed
    [chromium] › tests\e2e\stats.spec.js:160:1 › the user menu opens Stats, marks it as the current route, and Close Stats returns to All tasks
    [chromium] › tests\e2e\stats.spec.js:184:1 › rows list the recurring tasks, the weakest first, then those without history, then ended series
    [chromium] › tests\e2e\stats.spec.js:215:1 › a row opens its task on the Stats tab, and closing the editor shows All tasks
    [chromium] › tests\e2e\stats.spec.js:229:1 › a task that is not recurring leaves Stats empty, and the empty state names what makes a task appear
    [chromium] › tests\e2e\stats.spec.js:245:5 › rows keep their geometry at 390 px in the light theme
    [chromium] › tests\e2e\stats.spec.js:245:5 › rows keep their geometry at 390 px in the dark theme
    [chromium] › tests\e2e\stats.spec.js:245:5 › rows keep their geometry at 1280 px in the light theme
    [chromium] › tests\e2e\stats.spec.js:245:5 › rows keep their geometry at 1280 px in the dark theme
```

Failure cause, from the geometry test: `waiting for locator('.stats-row').first().locator('.stats-row__open')` timed out, since `#/stats` is an unknown route.

### Green phase: the completion check

Command: `npx playwright test tests/e2e/stats.spec.js --reporter=list`
Exit code: 0

```text
  ✓  3 [chromium] › tests\e2e\stats.spec.js:219:1 › a row opens its task on the Stats tab, and closing the editor shows All tasks (3.3s)
  ✓  4 [chromium] › tests\e2e\stats.spec.js:188:1 › rows list the recurring tasks, the weakest first, then those without history, then ended series (4.3s)
  ✓  2 [chromium] › tests\e2e\stats.spec.js:233:1 › a task that is not recurring leaves Stats empty, and the empty state names what makes a task appear (4.7s)
  ✓  1 [chromium] › tests\e2e\stats.spec.js:161:1 › the user menu opens Stats, marks it as the current route, and Close Stats returns to All tasks (6.8s)
  ✓  5 [chromium] › tests\e2e\stats.spec.js:249:5 › rows keep their geometry at 390 px in the light theme (3.9s)
  ✓  6 [chromium] › tests\e2e\stats.spec.js:249:5 › rows keep their geometry at 390 px in the dark theme (3.0s)
  ✓  7 [chromium] › tests\e2e\stats.spec.js:249:5 › rows keep their geometry at 1280 px in the light theme (3.3s)
  ✓  8 [chromium] › tests\e2e\stats.spec.js:249:5 › rows keep their geometry at 1280 px in the dark theme (2.3s)
  8 passed (12.0s)
```

### Shell, menu, and wireframe e2e suites

Command: `npx playwright test tests/e2e/stats.spec.js tests/e2e/shell.spec.js tests/e2e/wireframes.spec.js --reporter=line`
Exit code: 0

```text
  95 passed (2.0m)
```

An earlier run with six specs in parallel (adding service-worker, pwa, settings-sync) failed two `quick entry presents measure-specific fields` wireframe tests under load; they passed alone and in the run above. The same run's two shell failures were the menu test's old ArrowDown order, since fixed.

### Unit suite

Command: `npx vitest run`
Exit code: 0

```text
 Test Files  90 passed (90)
      Tests  2555 passed (2555)
```

### Lint and service worker version

Command: `npx eslint .`
Exit code: 0 (no output)

Command: `node scripts/check-sw-version.mjs`
Exit code: 0

```text
OK: 181 precached files match VERSION 2026-12-08.6.
```

### Visual check

Screenshots, in this folder, at 390 and 1280 px in both themes:
- [rows 390 light](after-stats-rows-390-light.png), [rows 390 dark](after-stats-rows-390-dark.png)
- [rows 1280 light](after-stats-rows-1280-light.png), [rows 1280 dark](after-stats-rows-1280-dark.png)
- [empty 390 light](after-stats-empty-390-light.png), [empty 390 dark](after-stats-empty-390-dark.png), [empty 1280 light](after-stats-empty-1280-light.png), [empty 1280 dark](after-stats-empty-1280-dark.png)
- [menu 390](after-stats-menu-390.png), [menu 1280](after-stats-menu-1280.png)
- Wireframe for comparison: [wireframe 1280](wireframe-stats-1280.png), [wireframe 390](wireframe-stats-390.png)

The running rows match the wireframe, including the wrapped meta line at 1280 px. There is no before image, since Stats is a new view.

## Rework after review round 1

Findings fixed: the meta line baseline, the strip label plural, and the missing icon-edge and proximity assertions. The three non-blocking gaps (misplaced comment, size note, unpruned `recorded`, wrapping streak slot) are fixed as well.

### Red phase

The new baseline assertion failed on the old markup, with `.stats-row__meta` holding an inline-flex repeat group and a bare text node.

Command: `npx playwright test tests/e2e/stats.spec.js --reporter=line`
Exit code: 1

```text
  1) [chromium] › tests\e2e\stats.spec.js:281:5 › rows keep their geometry at 390 px in the light theme
    Error: Expected meta baselines within 0.5px, got 239px vs 241.5px (delta 2.5px).
  3) [chromium] › tests\e2e\stats.spec.js:281:5 › rows keep their geometry at 1280 px in the light theme
    Error: Expected meta baselines within 0.5px, got 221px vs 223.5px (delta 2.5px).
```

The one-period label test failed with the old pluralization, restored after the check:

Command: `npx playwright test tests/e2e/stats.spec.js -g "strip label" --reporter=line`
Exit code: 1

```text
    Expected: "Last 1 day: 0 completed, 1 open"
    Received: "Last 1 days: 0 completed, 1 open"
  1 failed
```

### Green phase

Command: `npx playwright test tests/e2e/stats.spec.js --reporter=line`
Exit code: 0

```text
  9 passed (10.6s)
```

Command: `npx playwright test tests/e2e/stats.spec.js tests/e2e/shell.spec.js tests/e2e/wireframes.spec.js tests/e2e/gallery.spec.js tests/e2e/gallery-app.spec.js --reporter=line`
Exit code: 0

```text
  138 passed (2.7m)
```

Command: `npx vitest run`
Exit code: 0

```text
 Test Files  90 passed (90)
      Tests  2556 passed (2556)
```

Command: `npx eslint .`
Exit code: 0 (no output)

Command: `node scripts/check-sw-version.mjs`
Exit code: 0

```text
OK: 181 precached files match VERSION 2026-12-08.7.
```

The `after-stats-rows-*` screenshots were taken again from the fixed build; the meta line now sits on one baseline and "Not enough history yet." wraps inside its 8rem slot.
