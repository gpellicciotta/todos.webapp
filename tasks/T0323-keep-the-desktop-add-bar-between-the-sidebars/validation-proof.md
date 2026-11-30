## Walkthrough & Validation

`npx vitest run tests/unit/sync-log-view.test.js` (exit 1)
```text
 ❯ tests/unit/sync-log-view.test.js (12 tests | 1 failed) 159ms
   ❯ the Sync log screen (11)
     × heads an empty log with sync state, last sync and an action 31ms

 FAIL  tests/unit/sync-log-view.test.js > the Sync log screen > heads an empty log with sync state, last sync and an action
TypeError: Cannot read properties of null (reading 'getAttribute')
 ❯ tests/unit/sync-log-view.test.js:53:19
```

`npx playwright test tests/e2e/shell.spec.js -g 'desktop add bar'` (exit 1)
```text
    Error: expect(received).toBeGreaterThanOrEqual(expected)

    Expected: >= 255
    Received:    0
```

### Red Phase Recheck
The final form of the add bar test, with the override changed back to the vendored `'action action action'` row (exit 1):
```text
    Error: expect(received).toBeGreaterThanOrEqual(expected)

    Expected: >= 255
    Received:    0

      13 |   await expect(page.locator('.app__side-panel .editor-panel')).toBeVisible();
```

### Green Phase
`npx vitest run tests/unit/sync-log-view.test.js` (exit 0)
```text
 Test Files  1 passed (1)
      Tests  13 passed (13)
   Start at  18:55:03
   Duration  1.19s (environment 69%, import 10%, transform 10%, tests 10%, setup 1%, worker 1%)
```

`npx playwright test tests/e2e/shell.spec.js tests/e2e/settings-sync.spec.js tests/e2e/wireframes.spec.js` (exit 0)
```text

Running 58 tests using 4 workers

[... 54 lines omitted ...]
  ✓  56 [chromium] › tests\e2e\wireframes.spec.js:122:1 › the page itself fits a phone and a desktop, and its size switch shows one preview (3.3s)
  ✓  57 [chromium] › tests\e2e\wireframes.spec.js:139:1 › a link to a screen shows the top of the page on a desktop, and the screen itself on a phone (2.4s)
  ✓  55 [chromium] › tests\e2e\wireframes.spec.js:91:3 › nav-rail draws every state on a phone and a desktop, in light and dark (4.6s)
  ✓  58 [chromium] › tests\e2e\wireframes.spec.js:155:1 › links and tabs inside a preview move between the screens, like the app (2.9s)

  58 passed (46.1s)
```

`npx vitest run` (exit 0)
```text

 RUN  v5.1.0 C:/Dev-Projects/todos.webapp/.plan/work/T0323-keep-the-desktop-add-bar-between-the-sidebars


 Test Files  77 passed (77)
      Tests  2209 passed (2209)
   Start at  18:55:29
   Duration  26.97s (tests 48%, environment 39%, import 9%, transform 2%, worker 1%, setup 1%)

    Isolate  77 workers spawned · ~1.22s startup each (spawn + environment, per file)
             at least ~12.19s faster with isolate: false — reuses workers across files instead of one per file
```

`npx eslint src tests/unit tests/e2e/shell.spec.js` (exit 0)
```text
```

### Visual Verification
A scratch Playwright spec captured each shot, then was deleted.
It asserted HTTP 200 for `/` and failed on console errors, page errors, failed requests, and responses of 400 or more.
All 12 captures passed that gate. The "before" list shots ran with the override reverted to the vendored row.
The Sync log shots show the Local only state, since the test app has no server; unit tests and the wireframe cover Synced, Syncing, and errors.

| Screen          | Before                                                       | After                                                      |
| :-------------- | :----------------------------------------------------------- | :--------------------------------------------------------- |
| List, 1280 light | [before](before-list-1280-light.png)                        | [after](after-list-1280-light.png)                         |
| List, 1280 dark  | [before](before-list-1280-dark.png)                         | [after](after-list-1280-dark.png)                          |
| List, 390 light  | [before](before-list-390-light.png)                         | [after](after-list-390-light.png)                          |
| List, 390 dark   | [before](before-list-390-dark.png)                          | [after](after-list-390-dark.png)                           |
| Sync log, 1280 light | [before](before-sync-log-1280-light.png)                | [after](after-sync-log-1280-light.png)                     |
| Sync log, 1280 dark  | [before](before-sync-log-1280-dark.png)                 | [after](after-sync-log-1280-dark.png)                      |
| Sync log, 390 light  | [before](before-sync-log-390-light.png)                 | [after](after-sync-log-390-light.png)                      |
| Sync log, 390 dark   | [before](before-sync-log-390-dark.png)                  | [after](after-sync-log-390-dark.png)                       |

### Review Round 1 Rework
`npm run check:sw` before the bump (exit 1)
```text
ERROR: precached files changed but VERSION is still 2026-11-28.33:
  css/views.css
  js/views/sync-log.js
  js/views/task-editor.js
Bump VERSION in service-worker.js, then run: node scripts/check-sw-version.mjs --update
```

`node scripts/check-sw-version.mjs --update` after setting `VERSION` to `2026-11-30.1` (exit 0)
```text
OK: wrote 167 hashes for VERSION 2026-11-30.1 to {{project-root}}/scripts/sw-precache-hashes.json
```

`npm run check:sw` (exit 0)
```text
> todos-webapp@0.7.3-pre check:sw
> node scripts/check-sw-version.mjs

OK: 167 precached files match VERSION 2026-11-30.1.
```

`npx vitest run` (exit 0)
```text

 RUN  v5.1.0 {{project-root}}/.plan/work/T0323-keep-the-desktop-add-bar-between-the-sidebars


 Test Files  77 passed (77)
      Tests  2209 passed (2209)
   Start at  19:02:58
   Duration  27.39s (tests 50%, environment 38%, import 8%, transform 2%, worker 1%, setup 1%)

    Isolate  77 workers spawned · ~1.18s startup each (spawn + environment, per file)
             at least ~11.76s faster with isolate: false — reuses workers across files instead of one per file
```
