## Walkthrough & Validation

### Key Changes
- Note edits show a secondary `Cancel`, then a primary `Save` (was quiet `Cancel` and secondary `Save note`).
- Escape in the text, `Belongs to`, `Cancel`, or `Save` cancels the edit only; focus returns to More.
- Enter in `Belongs to` and Ctrl+Enter or Cmd+Enter in the text save; a plain Enter in the text adds a line.
- The thread reports `hasChanges()`; the task editor passes it to the panel.
- The editor panel asks "Discard changes?" (`Keep editing`, `Discard`) before Close or Escape drops a dirty edit.
- Programmatic closes, such as after Delete task, skip the question.

### Failing Tests Before the Change
Command: `npx vitest run tests/unit/notes.test.js tests/unit/task-editor.test.js -t "Rule 2|Discard changes"`
Exit code: 1

```text
 ❯ tests/unit/task-editor.test.js (181 tests | 1 failed | 180 skipped) 43ms
 ❯ tests/unit/notes.test.js (6 tests | 4 failed) 1142ms
⎯⎯⎯⎯⎯⎯⎯ Failed Tests 5 ⎯⎯⎯⎯⎯⎯⎯
 FAIL  tests/unit/notes.test.js > note edit commit controls (Rule 2) > offers a secondary Cancel, then a primary Save
AssertionError: expected [ 'Cancel', 'Save note' ] to deeply equal [ 'Cancel', 'Save' ]
 FAIL  tests/unit/notes.test.js > note edit commit controls (Rule 2) > cancels on Escape from Belongs to and from the buttons, as from the text
AssertionError: expected false to be true // Object.is equality
 FAIL  tests/unit/notes.test.js > note edit commit controls (Rule 2) > saves on Enter in Belongs to and on Ctrl+Enter or Cmd+Enter in the text
AssertionError: expected "vi.fn()" to be called with arguments: [ 'n1', { text: 'Two coats', …(1) } ]
 FAIL  tests/unit/notes.test.js > note edit commit controls (Rule 2) > reports changes of the open edit to the panel guard
TypeError: thread.hasChanges is not a function
 FAIL  tests/unit/task-editor.test.js > createEditorPanel > asks "Discard changes?" before closing an editor with changes, and closes an unchanged one at once
TypeError: Cannot read properties of null (reading 'open')
 Test Files  2 failed (2)
      Tests  5 failed | 2 passed | 180 skipped (187)
```

The two passing tests cover behavior that already held: Cancel restoring both fields, and a plain Enter adding a line.

### Targeted Tests After the Change
Command: `npx vitest run tests/unit/notes.test.js tests/unit/task-editor.test.js -t "Rule 2|Discard changes"`
Exit code: 0

```text
 Test Files  2 passed (2)
      Tests  7 passed | 180 skipped (187)
   Duration  1.34s (environment 62%, tests 15%, import 13%, transform 9%, setup 1%, worker 1%)
```

### Full Unit Suite
Command: `npx vitest run`
Exit code: 0

```text
 Test Files  95 passed (95)
      Tests  2745 passed (2745)
   Duration  26.88s (tests 51%, environment 37%, import 9%, transform 2%, worker 1%, setup 1%)
```

### Task Editor End-to-End Spec, Including Notes
Command: `npx playwright test tests/e2e/task-editor.spec.js --reporter=line`
Exit code: 0

```text
[63/64] [chromium] › tests\e2e\task-editor.spec.js:2563:3 › shows the task editor only once complete, with a loading
indicator meanwhile, at 390px
[64/64] [chromium] › tests\e2e\task-editor.spec.js:2563:3 › shows the task editor only once complete, with a loading
indicator meanwhile, at 1280px
  64 passed (1.2m)
```

The new scenario runs at 390 and 1280 px.
It asserts the top alignment of `Cancel` and `Save`, `Save` right-aligned with `Belongs to`, and the row below it.
It filters one known vendored tooltip error tracked by T0441.
The same error shows with the original `notes.js` when Edit is picked while More holds keyboard focus.

### Lint
Command: `npx eslint src/js/views/notes.js src/js/views/editor-panel.js src/js/views/task-editor.js tests/unit/notes.test.js tests/unit/task-editor.test.js tests/e2e/task-editor.spec.js`
Exit code: 0

```text
eslint exit 0
```

### Review Round 1 Rework
Blocking finding: `npm run check:sw` failed, since precached scripts changed without a `VERSION` bump.
Non-blocking finding: an edit of a note deleted elsewhere kept `hasChanges()` true.

Command before the rework: `npm run check:sw`
Exit code: 1

```text
ERROR: precached files changed but VERSION is still 2026-12-11.6:
  js/views/editor-panel.js
  js/views/notes.js
  js/views/task-editor.js
Bump VERSION in service-worker.js, then run: node scripts/check-sw-version.mjs --update
```

Command: `npx vitest run tests/unit/notes.test.js` with the new deleted-note test, before the fix.
Exit code: 1

```text
 FAIL  tests/unit/notes.test.js > note edit commit controls (Rule 2) > drops the edit of a note that a later render no longer holds, such as one deleted elsewhere
AssertionError: expected true to be false // Object.is equality
      Tests  1 failed | 6 passed (7)
```

Commands after the rework: `node scripts/check-sw-version.mjs --update`, then `npm run check:sw`
Exit code: 0

```text
OK: wrote 183 hashes for VERSION 2026-12-11.7 to {{project-root}}/scripts/sw-precache-hashes.json
OK: 183 precached files match VERSION 2026-12-11.7.
```

Command: `npx vitest run`
Exit code: 1, from one timing test under machine load; the run took 86 s instead of 27 s.

```text
 FAIL  tests/unit/query.test.js > performance > filters and sorts 5000 tasks in under 50 ms
 Test Files  1 failed | 94 passed (95)
      Tests  1 failed | 2745 passed (2746)
```

Command: `npx vitest run tests/unit/query.test.js tests/unit/notes.test.js tests/unit/task-editor.test.js`
Exit code: 0

```text
 Test Files  3 passed (3)
      Tests  259 passed (259)
```

Command: `npx playwright test tests/e2e/task-editor.spec.js -g "note|Rule 2|NOT-" --reporter=line` with `E2E_PORT=8837`
Exit code: 0; port 8754 was taken by another server.

```text
  10 passed (1.1m)
```

Command: `npx eslint src/js/views/notes.js tests/unit/notes.test.js src/service-worker.js`
Exit code: 0

```text
eslint exit 0
```

### Screenshots
- Before, 1280 px: [before-1280.png](before-1280.png)
- Before, 390 px: [before-390.png](before-390.png)
- After, 1280 px: [after-1280.png](after-1280.png)
- After, 390 px: [after-390.png](after-390.png)
- After, Discard changes at 1280 px: [after-discard-1280.png](after-discard-1280.png)
- After, Discard changes at 390 px: [after-discard-390.png](after-discard-390.png)
