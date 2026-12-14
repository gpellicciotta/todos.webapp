## Walkthrough & Validation
Root cause: each list view render called `setViewer`, which closed the suggestions and the due picker.
That render follows every search, 150 ms after typing pauses. `setViewer` now returns early for an unchanged role.

### Red phase
Command: `npx vitest run tests/unit/add-bar.test.js` (PowerShell) — exit 1. Full output: [red-unit.txt](red-unit.txt).

```text
⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯
 FAIL  tests/unit/add-bar.test.js > createAddBar > viewer mode (VO-14) > keeps the suggestions, the active option, and the due picker while the role stays the same
AssertionError: expected 'false' to be 'true' // Object.is equality
Expected: "true"
Received: "false"
 ❯ tests/unit/add-bar.test.js:695:51
    695|       expect(input.getAttribute('aria-expanded')).toBe('true');
      Tests  1 failed | 59 passed (60)
```

Command: `E2E_PORT=8761 npx playwright test tests/e2e/add-bar-lists.spec.js -g "after the search ran"` — exit 1. Full output: [red-browser.txt](red-browser.txt).

```text
  x  1 [chromium] › tests\e2e\add-bar-lists.spec.js:428:3 › keeps the suggestions and the picker open in a list view after the search ran at 390px (1.9s)
  x  2 [chromium] › tests\e2e\add-bar-lists.spec.js:428:3 › keeps the suggestions and the picker open in a list view after the search ran at 1280px (1.8s)
    Error: expect(received).toBe(expected) // Object.is equality
    Expected: true
    Received: false
    > 454 |       expect(await list.isVisible()).toBe(true);
    Error: expect(received).toBe(expected) // Object.is equality
    Expected: true
    Received: false
    > 454 |       expect(await list.isVisible()).toBe(true);
  2 failed
```

### Green phase
Command: `npx vitest run` (PowerShell) — exit 0.

```text
 Test Files  96 passed (96)
      Tests  2844 passed (2844)
   Start at  23:53:58
   Duration  60.99s (tests 57%, environment 29%, import 8%, transform 4%, setup 1%, worker 1%)

    Isolate  96 workers spawned · ~484ms startup each (spawn + environment, per file)
             at least ~22.74s faster with isolate: false — reuses workers across files instead of one per file
```

Command: `npx playwright test` with add-bar-lists, all-tasks, list, lists-find, lists-many-rows, lists, and long-list specs (`E2E_PORT=8761`) — exit 0.

```text
[... 122 lines of other specs and server warnings omitted; full output in green-browser.txt ...]
  ok   2 [chromium] › tests\e2e\add-bar-lists.spec.js:5:3 › completes list names at 390px (2.4s)
  ok   1 [chromium] › tests\e2e\add-bar-lists.spec.js:5:3 › completes list names at 1280px (2.7s)
  ok   3 [chromium] › tests\e2e\add-bar-lists.spec.js:86:3 › adds recurring and due tasks from bracket tags at 390px (1.5s)
  ok   4 [chromium] › tests\e2e\add-bar-lists.spec.js:86:3 › adds recurring and due tasks from bracket tags at 1280px (2.1s)
  ok   5 [chromium] › tests\e2e\add-bar-lists.spec.js:153:3 › suggests the due and repeat keywords and values at 390px (1.9s)
  ok   6 [chromium] › tests\e2e\add-bar-lists.spec.js:153:3 › suggests the due and repeat keywords and values at 1280px (2.1s)
  ok   7 [chromium] › tests\e2e\add-bar-lists.spec.js:272:3 › opens a date and time picker in a due tag and writes the tag at 390px (1.5s)
  ok   8 [chromium] › tests\e2e\add-bar-lists.spec.js:323:3 › offers the picker for a partly typed and a complete due tag at 390px (1.9s)
  ok   9 [chromium] › tests\e2e\add-bar-lists.spec.js:361:3 › opens a date picker for the date of a repeat rule at 390px (2.8s)
  ok  10 [chromium] › tests\e2e\add-bar-lists.spec.js:272:3 › opens a date and time picker in a due tag and writes the tag at 1280px (1.8s)
  ok  11 [chromium] › tests\e2e\add-bar-lists.spec.js:323:3 › offers the picker for a partly typed and a complete due tag at 1280px (2.0s)
  ok  12 [chromium] › tests\e2e\add-bar-lists.spec.js:361:3 › opens a date picker for the date of a repeat rule at 1280px (2.9s)
  ok  13 [chromium] › tests\e2e\add-bar-lists.spec.js:428:3 › keeps the suggestions and the picker open in a list view after the search ran at 390px (2.5s)
  ok  14 [chromium] › tests\e2e\add-bar-lists.spec.js:428:3 › keeps the suggestions and the picker open in a list view after the search ran at 1280px (2.4s)
  122 passed (2.4m)
```

Commands: `node scripts/check-sw-version.mjs` — exit 0; `npx eslint .` — exit 0.

```text
OK: 185 precached files match VERSION 2026-12-15.1.
```

### Visual check
The review dataset served by `serve.mjs --review-data` (HTTP 200), list Groceries, typing `Pay [due:` key by key.
Before, the popup was closed after one second at both widths and in both themes; after, it stays open.
Zero console errors, page errors, failed requests, and HTTP errors in each run.

| Width | Before                                                                                    | After                                                                                   |
| :---- | :---------------------------------------------------------------------------------------- | :-------------------------------------------------------------------------------------- |
| 390   | [light](before-390-light.png), [dark](before-390-dark.png)   | [light](after-390-light.png), [dark](after-390-dark.png)   |
| 1280  | [light](before-1280-light.png), [dark](before-1280-dark.png) | [light](after-1280-light.png), [dark](after-1280-dark.png) |
