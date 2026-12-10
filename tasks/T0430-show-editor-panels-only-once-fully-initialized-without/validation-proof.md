## Walkthrough & Validation

Editor panels now stay outside the slot until their editor reports `ready`.

### Key Changes
- `editor-panel.js` stages the next editor, keeps the previous one inert, and floats the spinner after 300 ms.
- The task, list, food, and view options editors report `ready` and focus in `reveal`.
- `within()` in `dom.js` bounds the server reads of the task, list, and stats content to 5 seconds.

### Failing Tests Before Implementation
Command: `npx vitest run tests/unit/task-editor.test.js tests/unit/list-editor.test.js tests/unit/view-controls.test.js tests/unit/foods-view.test.js`
(failing exit; output filtered to failing lines)

```text
 ❯ tests/unit/foods-view.test.js (11 tests | 1 failed) 343ms
     × focuses the first empty field when a food has a name 45ms
 ❯ tests/unit/list-editor.test.js (22 tests | 22 failed) 201ms
[... 22 lines omitted ...]
 ❯ tests/unit/view-controls.test.js (61 tests | 1 failed) 1998ms
     × is ready only once the Lists choices and the counts are there 16ms
 ❯ tests/unit/task-editor.test.js (177 tests | 7 failed) 13132ms
     × shows the panel only once ready, and then focuses it 36ms
     × keeps the previous panel inert until the next is ready, and never shows a superseded one 4ms
     × stays closed for an editor with nothing to show 2ms
     × shows the loading indicator after 300 ms, until the panel shows 4ms
     × never shows the indicator for a fast panel, and drops it with a discarded one 4ms
     × never shows the recycle bin banner of a live task, not even before it loaded 68ms
     × shows local data after 5 seconds of an unanswered server read, and applies a late reply in place 46ms
```

### Unit Tests and Lint
Command: `npx vitest run; npx eslint .` (vitest exit 0, eslint exit 0, no lint output)

```text
vitest exit 0
 Test Files  93 passed (93)
      Tests  2695 passed (2695)
   Duration  25.25s (tests 53%, environment 35%, import 8%, transform 2%, worker 1%, setup 1%)
eslint exit 0
```

### Full Browser Suite, in Three Shards
Command: `npx playwright test --shard={{n}}/3`, each exit 1 on its first run

```text
shard 1/3:   2 failed   188 passed (2.5m)
shard 2/3:   2 failed   187 passed (3.2m)
shard 3/3:   1 failed   188 passed (3.7m)
```

- Four failures matched `getByLabel('Description')` twice while the next editor got ready; they now query the slot.
- One asserted a tab chosen before the first read; it now asserts that focus moved while waiting stays.

### Changed Browser Specs and Integration Scenario
Command: `npx playwright test tests/e2e/task-editor.spec.js tests/e2e/all-tasks.spec.js tests/e2e/list.spec.js` (exit 0, filtered)

```text
playwright exit 0
  ✓  140 [chromium] › tests\e2e\task-editor.spec.js:2708:3 › shows the task editor only once complete, with a loading indicator meanwhile, at 390px (2.2s)
  ✓  141 [chromium] › tests\e2e\task-editor.spec.js:2708:3 › shows the task editor only once complete, with a loading indicator meanwhile, at 1280px (2.0s)
  141 passed (2.4m)
```

### Service Worker Precache
Command: `npm run -s check:sw` (exit 0)

```text
OK: 183 precached files match VERSION 2026-12-10.6.
check:sw exit 0
```

### Screenshots
The server holds the task events back. Before shows the old source (`c31e986c`) under the same scenario.

| Width | Before                              | After, waiting                    | After, switching editors              |
| :---- | :---------------------------------- | :-------------------------------- | :------------------------------------ |
| 390   | [before](before-loading-390.png)    | [waiting](after-loading-390.png)  | [switching](after-switching-390.png)  |
| 1280  | [before](before-loading-1280.png)   | [waiting](after-loading-1280.png) | [switching](after-switching-1280.png) |

### Merge of main After Approval
Merged `main` (`9c1b2c68`); only the service worker `VERSION` and its manifest conflicted, resolved as `2026-12-11.1`.

Command: `npx vitest run; npx eslint .; npm run -s check:sw`

```text
vitest exit 0
 Test Files  93 passed (93)
      Tests  2701 passed (2701)
eslint exit 0
OK: 183 precached files match VERSION 2026-12-11.1.
check:sw exit 0
```

Command: `npx playwright test --shard={{n}}/3`, each exit 0

```text
shard 1/3:   190 passed (2.4m)
shard 2/3:   190 passed (3.2m)
shard 3/3:   190 passed (3.6m)
```
