## Walkthrough & Validation

### Verification Runs

Command: `npx vitest run tests/unit/wireframes.test.js`

Exit code: 0

```text
 RUN  v5.1.0 C:/Dev-Projects/todos.webapp/.plan/work/T0374-wireframe-and-specify-the-entry-form-quick-entry


 Test Files  1 passed (1)
      Tests  11 passed (11)
   Start at  13:09:43
   Duration  282ms (tests 37%, transform 34%, import 14%, setup 10%, worker 5%)
```

Command: `$env:NO_PROXY='127.0.0.1,localhost'; $env:no_proxy='127.0.0.1,localhost'; $env:E2E_PORT='8874'; npx playwright test tests/e2e/wireframes.spec.js`

Exit code: 0

```text
Running 38 tests using 4 workers
[... 10 lines omitted ...]
  ok 14 [chromium] › tests\e2e\wireframes.spec.js:253:3 › lists draws every state on a phone and a desktop, in light and dark (1.8s)
  ok  1 [chromium] › tests\e2e\wireframes.spec.js:12:1 › quick entry presents measure-specific fields and right-aligned Log (14.6s)
  ok 13 [chromium] › tests\e2e\wireframes.spec.js:253:3 › view-options draws every state on a phone and a desktop, in light and dark (3.7s)
  ok 15 [chromium] › tests\e2e\wireframes.spec.js:253:3 › lists-many draws every state on a phone and a desktop, in light and dark (3.0s)
  ok 16 [chromium] › tests\e2e\wireframes.spec.js:253:3 › lists-find draws every state on a phone and a desktop, in light and dark (2.8s)
  ok 19 [chromium] › tests\e2e\wireframes.spec.js:253:3 › task-editor-configuration draws every state on a phone and a desktop, in light and dark (1.6s)
  ok 18 [chromium] › tests\e2e\wireframes.spec.js:253:3 › task-editor-notes draws every state on a phone and a desktop, in light and dark (2.2s)
  ok 17 [chromium] › tests\e2e\wireframes.spec.js:253:3 › task-editor draws every state on a phone and a desktop, in light and dark (4.2s)
  ok 21 [chromium] › tests\e2e\wireframes.spec.js:253:3 › task-editor-header draws every state on a phone and a desktop, in light and dark (2.0s)
  ok 22 [chromium] › tests\e2e\wireframes.spec.js:253:3 › row-clicks draws every state on a phone and a desktop, in light and dark (2.5s)
  ok 20 [chromium] › tests\e2e\wireframes.spec.js:253:3 › task-editor-history draws every state on a phone and a desktop, in light and dark (3.6s)
  ok 26 [chromium] › tests\e2e\wireframes.spec.js:253:3 › recycle-bin draws every state on a phone and a desktop, in light and dark (2.1s)
  ok 25 [chromium] › tests\e2e\wireframes.spec.js:253:3 › list-editor draws every state on a phone and a desktop, in light and dark (2.2s)
  ok 24 [chromium] › tests\e2e\wireframes.spec.js:253:3 › foods draws every state on a phone and a desktop, in light and dark (4.3s)
  ok 28 [chromium] › tests\e2e\wireframes.spec.js:253:3 › help draws every state on a phone and a desktop, in light and dark (1.4s)
  ok 27 [chromium] › tests\e2e\wireframes.spec.js:253:3 › settings draws every state on a phone and a desktop, in light and dark (3.0s)
  ok 23 [chromium] › tests\e2e\wireframes.spec.js:253:3 › quick-entry draws every state on a phone and a desktop, in light and dark (6.5s)
  ok 30 [chromium] › tests\e2e\wireframes.spec.js:253:3 › connect draws every state on a phone and a desktop, in light and dark (1.7s)
  ok 29 [chromium] › tests\e2e\wireframes.spec.js:253:3 › sync-log draws every state on a phone and a desktop, in light and dark (2.1s)
  ok 34 [chromium] › tests\e2e\wireframes.spec.js:285:1 › the page itself fits a phone and a desktop, and its size switch shows one preview (1.3s)
  ok 33 [chromium] › tests\e2e\wireframes.spec.js:302:1 › a link to a screen shows the top of the page on a desktop, and the screen itself on a phone (1.4s)
  ok 31 [chromium] › tests\e2e\wireframes.spec.js:253:3 › import draws every state on a phone and a desktop, in light and dark (1.9s)
  ok 32 [chromium] › tests\e2e\wireframes.spec.js:253:3 › nav-rail draws every state on a phone and a desktop, in light and dark (2.0s)
  ok 35 [chromium] › tests\e2e\wireframes.spec.js:318:1 › links and tabs inside a preview move between the screens, like the app (1.7s)
  ok 37 [chromium] › tests\e2e\wireframes.spec.js:390:1 › the inbox fills the main column as a view of its own, which the bell opens (4.2s)
  ok 38 [chromium] › tests\e2e\wireframes.spec.js:438:1 › the broadcast bar spans the screen under the top bar, with the most severe broadcast and View all for several (5.4s)
  ok 36 [chromium] › tests\e2e\wireframes.spec.js:339:1 › the task editor header names the task beside Close in one line over its status, on every tab (6.8s)

  38 passed (35.9s)
```

Command: `npm run lint`

Exit code: 0

```text
> todos-webapp@1.2.0-pre lint
> eslint .
```

Command: `npm run check:sw`

Exit code: 0

```text
> todos-webapp@1.2.0-pre check:sw
> node scripts/check-sw-version.mjs

OK: 178 precached files match VERSION 2026-12-04.10.
```

Command: `lint-markdown check --offline docs/requirements.md docs/specs/ui-design.md`

Exit code: 0

```text
All 2 markdown files passed linting.
```

Note on `CHANGELOG.md` and `docs/specs/visual-style-guide.md`: `lint-markdown check --offline` reports only pre-existing issues on untouched finalized `CHANGELOG.md` lines (112, 126, 158, 167) and the worktree-relative sibling repo link on line 9 of `docs/specs/visual-style-guide.md`. Zero issues exist on edited lines.

### Visual Verification
Side-by-side review page: [review.html](review.html)

Before and after captures at 390 px and 1280 px in light and dark themes:
- Row clicks (before): [390 light](before-all-tasks-rows-390-light.png), [390 dark](before-all-tasks-rows-390-dark.png), [1280 light](before-all-tasks-rows-1280-light.png), [1280 dark](before-all-tasks-rows-1280-dark.png)
- Row clicks (after): [390 light](after-row-clicks-list-390-light.png), [390 dark](after-row-clicks-list-390-dark.png), [1280 light](after-row-clicks-list-1280-light.png), [1280 dark](after-row-clicks-list-1280-dark.png), [logged 390 dark](after-row-clicks-logged-390-dark.png)
- Quick entry time (before): [390 light](before-quick-log-form-390-light.png), [390 dark](before-quick-log-form-390-dark.png), [1280 light](before-quick-log-form-1280-light.png), [1280 dark](before-quick-log-form-1280-dark.png)
- Quick entry time (after): [390 light](after-quick-entry-time-390-light.png), [390 dark](after-quick-entry-time-390-dark.png), [1280 light](after-quick-entry-time-1280-light.png), [1280 dark](after-quick-entry-time-1280-dark.png), [time-empty 1280 light](after-quick-entry-time-empty-1280-light.png)
- Quick entry food (before): [390 light](before-quick-log-food-390-light.png), [390 dark](before-quick-log-food-390-dark.png), [1280 light](before-quick-log-food-1280-light.png), [1280 dark](before-quick-log-food-1280-dark.png)
- Quick entry food (after): [390 light](after-quick-entry-food-390-light.png), [390 dark](after-quick-entry-food-390-dark.png), [1280 light](after-quick-entry-food-1280-light.png), [1280 dark](after-quick-entry-food-1280-dark.png), [food-search 390 light](after-quick-entry-food-search-390-light.png), [food-amount 1280 light](after-quick-entry-food-amount-1280-light.png)
- Quick entry inline edit (after): [1280 dark](after-quick-entry-edit-inline-1280-dark.png)
