## Walkthrough & Validation

Time style comes from the shape of the period (`periodDays().style`), rendered by `recordTime`.
Before and after screenshots, 390 and 1280 px, shared task with authors:

- Weekly: [before, 1280 px](before-weekly-status-1280.png), [after, 1280 px](after-weekly-status-1280.png), [before, 390 px](before-weekly-quick-390.png), [after, 390 px](after-weekly-quick-390.png)
- Two-week: [before, 1280 px](before-biweekly-status-1280.png), [after, 1280 px](after-biweekly-status-1280.png), [before, 390 px](before-biweekly-quick-390.png), [after, 390 px](after-biweekly-quick-390.png)

### Red phase

Command: `npx vitest run tests/unit/records.test.js` (PowerShell, before the change)
Exit code: 1

```text
 Test Files  1 failed (1)
      Tests  8 failed | 2 passed (10)
[... 32 lines omitted ...]
 FAIL  tests/unit/records.test.js > recordTime > renders each style
AssertionError: expected '12:05' to be 'Mon, 12:05' // Object.is equality
```

### Green phase

Command: `npx vitest run 2>&1 | Select-String -Pattern "FAIL|Tests |Test Files"` (PowerShell)
Exit code: 0

```text
 Test Files  89 passed (89)
      Tests  2516 passed (2516)
```

Command: `npx playwright test tests/e2e/daily-digest.spec.js tests/e2e/long-list.spec.js tests/e2e/quick-log-food.spec.js tests/e2e/settings-sync.spec.js tests/e2e/sharing.spec.js tests/e2e/task-editor.spec.js tests/e2e/wireframes.spec.js`, filtered to failures and the summary
Exit code: 0

```text
  134 passed (2.8m)
```

Command: `npx eslint src/js/views/records.js src/js/views/quick-log.js src/js/views/task-editor.js src/js/views/task-history.js src/js/views/task-list.js tests/unit/records.test.js tests/unit/quick-log.test.js tests/unit/task-editor.test.js tests/e2e/sharing.spec.js tests/e2e/wireframes.spec.js tests/e2e/task-editor.spec.js`
Exit code: 0

```text
(no output)
```

Command: `node scripts/check-sw-version.mjs`
Exit code: 0

```text
OK: 179 precached files match VERSION 2026-12-07.10.
```

`npm run lint` reports 163 errors, all in the ignored tool cache `.github/modernize/.runtime`, which this task does not touch.
The new Playwright test `a two-week period shows full-date entry times unclipped` failed once at 1280 px (228 px needed, 224 px available).
That widened `--entry-time` to 8.5rem and 15rem; the test then passed.
