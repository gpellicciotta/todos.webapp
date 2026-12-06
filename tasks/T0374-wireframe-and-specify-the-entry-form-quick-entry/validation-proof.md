## Walkthrough & Validation

### Verification Runs (Round 4)

Command: `npx vitest run tests/unit/wireframes.test.js tests/unit/geometry.test.js`

Exit code: 0

```text
 RUN  v5.1.0 C:/Dev-Projects/todos.webapp/.plan/work/T0374-wireframe-and-specify-the-entry-form-quick-entry


 Test Files  2 passed (2)
      Tests  17 passed (17)
   Start at  15:42:30
   Duration  911ms (tests 33%, import 23%, transform 23%, setup 11%, worker 10%)
```

Command: `$env:NO_PROXY='127.0.0.1,localhost'; $env:no_proxy='127.0.0.1,localhost'; $env:E2E_PORT='8874'; npx playwright test tests/e2e/wireframes.spec.js`

Exit code: 0

```text
Running 41 tests using 4 workers
[... 14 lines omitted ...]
  ok 17 [chromium] › tests\e2e\wireframes.spec.js:425:3 › lists draws every state on a phone and a desktop, in light and dark (1.9s)
  ok 16 [chromium] › tests\e2e\wireframes.spec.js:425:3 › view-options draws every state on a phone and a desktop, in light and dark (4.3s)
  ok 18 [chromium] › tests\e2e\wireframes.spec.js:425:3 › lists-many draws every state on a phone and a desktop, in light and dark (3.2s)
  ok 21 [chromium] › tests\e2e\wireframes.spec.js:425:3 › task-editor-notes draws every state on a phone and a desktop, in light and dark (2.1s)
  ok 19 [chromium] › tests\e2e\wireframes.spec.js:425:3 › lists-find draws every state on a phone and a desktop, in light and dark (3.6s)
  ok 22 [chromium] › tests\e2e\wireframes.spec.js:425:3 › task-editor-configuration draws every state on a phone and a desktop, in light and dark (1.5s)
  ok 20 [chromium] › tests\e2e\wireframes.spec.js:425:3 › task-editor draws every state on a phone and a desktop, in light and dark (4.4s)
  ok 24 [chromium] › tests\e2e\wireframes.spec.js:425:3 › task-editor-header draws every state on a phone and a desktop, in light and dark (2.1s)
  ok 25 [chromium] › tests\e2e\wireframes.spec.js:425:3 › row-clicks draws every state on a phone and a desktop, in light and dark (2.5s)
  ok 23 [chromium] › tests\e2e\wireframes.spec.js:425:3 › task-editor-history draws every state on a phone and a desktop, in light and dark (3.4s)
  ok 28 [chromium] › tests\e2e\wireframes.spec.js:425:3 › list-editor draws every state on a phone and a desktop, in light and dark (2.3s)
  ok 29 [chromium] › tests\e2e\wireframes.spec.js:425:3 › recycle-bin draws every state on a phone and a desktop, in light and dark (2.3s)
  ok 31 [chromium] › tests\e2e\wireframes.spec.js:425:3 › help draws every state on a phone and a desktop, in light and dark (1.3s)
  ok 27 [chromium] › tests\e2e\wireframes.spec.js:425:3 › foods draws every state on a phone and a desktop, in light and dark (5.4s)
  ok 30 [chromium] › tests\e2e\wireframes.spec.js:425:3 › settings draws every state on a phone and a desktop, in light and dark (3.0s)
  ok 26 [chromium] › tests\e2e\wireframes.spec.js:425:3 › quick-entry draws every state on a phone and a desktop, in light and dark (7.1s)
  ok 32 [chromium] › tests\e2e\wireframes.spec.js:425:3 › sync-log draws every state on a phone and a desktop, in light and dark (2.2s)
  ok 33 [chromium] › tests\e2e\wireframes.spec.js:425:3 › connect draws every state on a phone and a desktop, in light and dark (2.0s)
  ok 34 [chromium] › tests\e2e\wireframes.spec.js:425:3 › import draws every state on a phone and a desktop, in light and dark (1.9s)
  ok 35 [chromium] › tests\e2e\wireframes.spec.js:425:3 › nav-rail draws every state on a phone and a desktop, in light and dark (1.9s)
  ok 36 [chromium] › tests\e2e\wireframes.spec.js:457:1 › the page itself fits a phone and a desktop, and its size switch shows one preview (1.2s)
  ok 37 [chromium] › tests\e2e\wireframes.spec.js:474:1 › a link to a screen shows the top of the page on a desktop, and the screen itself on a phone (1.5s)
  ok 38 [chromium] › tests\e2e\wireframes.spec.js:490:1 › links and tabs inside a preview move between the screens, like the app (1.9s)
  ok 40 [chromium] › tests\e2e\wireframes.spec.js:562:1 › the inbox fills the main column as a view of its own, which the bell opens (4.7s)
  ok 41 [chromium] › tests\e2e\wireframes.spec.js:610:1 › the broadcast bar spans the screen under the top bar, with the most severe broadcast and View all for several (6.0s)
  ok 39 [chromium] › tests\e2e\wireframes.spec.js:511:1 › the task editor header names the task beside Close in one line over its status, on every tab (8.0s)

  41 passed (48.6s)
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

OK: 178 precached files match VERSION 2026-12-06.1.
```

Command: `lint-markdown check --offline docs/requirements.md docs/specs/ui-design.md`

Exit code: 0

```text
All 2 markdown files passed linting.
```

### Visual Verification
Side-by-side review page: [review.html](review.html)

Before and after captures at 340, 360, 390, and 1280 px in light and dark themes:
- Row clicks (before): [390 light](before-all-tasks-rows-390-light.png), [390 dark](before-all-tasks-rows-390-dark.png), [1280 light](before-all-tasks-rows-1280-light.png), [1280 dark](before-all-tasks-rows-1280-dark.png)
- Row clicks (after): [390 light](after-row-clicks-list-390-light.png), [390 dark](after-row-clicks-list-390-dark.png), [1280 light](after-row-clicks-list-1280-light.png), [1280 dark](after-row-clicks-list-1280-dark.png), [logged 390 dark](after-row-clicks-logged-390-dark.png)
- Quick entry time (before): [390 light](before-quick-log-form-390-light.png), [390 dark](before-quick-log-form-390-dark.png), [1280 light](before-quick-log-form-1280-light.png), [1280 dark](before-quick-log-form-1280-dark.png)
- Quick entry time (after): [340 light](after-quick-entry-time-340-light.png), [360 light](after-quick-entry-time-360-light.png), [390 light](after-quick-entry-time-390-light.png), [390 dark](after-quick-entry-time-390-dark.png), [1280 light](after-quick-entry-time-1280-light.png), [1280 dark](after-quick-entry-time-1280-dark.png), [reading 390 light](after-quick-entry-reading-390-light.png)
- Quick entry food (before): [390 light](before-quick-log-food-390-light.png), [390 dark](before-quick-log-food-390-dark.png), [1280 light](before-quick-log-food-1280-light.png), [1280 dark](before-quick-log-food-1280-dark.png)
- Quick entry food (after): [390 light](after-quick-entry-food-390-light.png), [390 dark](after-quick-entry-food-390-dark.png), [1280 light](after-quick-entry-food-1280-light.png), [1280 dark](after-quick-entry-food-1280-dark.png), [food-search 1280 light](after-quick-entry-food-search-1280-light.png), [food-amount 1280 light](after-quick-entry-food-amount-1280-light.png)
- Quick entry inline edit (after): [390 light](after-quick-entry-edit-inline-390-light.png), [1280 dark](after-quick-entry-edit-inline-1280-dark.png)
