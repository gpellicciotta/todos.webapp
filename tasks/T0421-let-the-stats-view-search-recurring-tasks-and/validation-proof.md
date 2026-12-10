## Walkthrough & Validation

### What changed
- The Stats overview has a search field and a "No matching tasks." line.
- A row opens `#/stats/{{task-id}}`: back link, heading, `Open task`, and the existing task stats.
- A table period or Enter on a chart column opens the editor through `?period={{occurrence}}`.

### Failing first
The `stats` filter also matched the worktree path, so Playwright ran the whole browser suite.
Only the 9 new tests failed.

`npx vitest run tests/unit/router.test.js` (exit 1)

```text
 FAIL  tests/unit/router.test.js > parseRoute and formatRoute > keys the Stats screen of one task apart from the overview, so each keeps its scroll position
AssertionError: expected null to match object { name: 'stats-task', …(3) }
[... 20 lines omitted ...]
 Test Files  1 failed (1)
      Tests  1 failed | 39 passed (40)
```

`npx playwright test stats` (exit 1)

```text
  9 failed
    [chromium] › tests\e2e\stats.spec.js:329:1 › the search field filters the rows by description, ignoring case, and keeps its text and focus 
    [chromium] › tests\e2e\stats.spec.js:375:1 › a row opens the stats of its task, which the back link and Open task leave 
    [chromium] › tests\e2e\stats.spec.js:404:1 › a table period, or Enter on a chart column, opens the editor on Status at that period 
    [chromium] › tests\e2e\stats.spec.js:429:1 › a one-off, cancelled, deleted, or unknown task leads to the overview 
    [chromium] › tests\e2e\stats.spec.js:455:1 › Close Stats and Escape leave the view from one task's stats 
    [chromium] › tests\e2e\stats.spec.js:473:5 › the search field and one task's stats keep their geometry at 390 px in the light theme 
    [chromium] › tests\e2e\stats.spec.js:473:5 › the search field and one task's stats keep their geometry at 390 px in the dark theme 
    [chromium] › tests\e2e\stats.spec.js:473:5 › the search field and one task's stats keep their geometry at 1280 px in the light theme 
    [chromium] › tests\e2e\stats.spec.js:473:5 › the search field and one task's stats keep their geometry at 1280 px in the dark theme 
  563 passed (18.2m)
```

The screenshots showed the range control wrapping at 390 px, so an assertion was added first.

`npx playwright test tests/e2e/stats.spec.js -g "keep their geometry at 390 px in the light"` (exit 1)

```text
    Error: Expected the three ranges on one line within 2px, got 369px vs 421px (delta 52px).
  1 failed
  1 passed (3.6s)
```

### Passing on the final code
`npx vitest run` (exit 0)

```text
 Test Files  93 passed (93)
      Tests  2684 passed (2684)
   Start at  20:50:08
   Duration  25.42s (tests 52%, environment 36%, import 9%, transform 2%, worker 1%, setup 1%)
```

`npm run -s lint` (exit 0, no output)

```text
lint exit 0
```

`npm run -s check:sw` (exit 0)

```text
OK: 183 precached files match VERSION 2026-12-10.5.
```

`npx playwright test tests/e2e/stats.spec.js tests/e2e/wireframes.spec.js tests/e2e/task-editor.spec.js tests/e2e/gallery tests/e2e/shell.spec.js tests/e2e/pwa.spec.js tests/e2e/service-worker.spec.js tests/e2e/network-guard.spec.js` (exit 0)

```text
Running 279 tests using 2 workers

  279 passed (4.6m)
```

### Screenshots
- The task file links them under its `[Visual]` log entry.
- The "before" captures served `src/` from commit `f793235c`, with service workers blocked.
- The temporary capture spec was removed after use.
