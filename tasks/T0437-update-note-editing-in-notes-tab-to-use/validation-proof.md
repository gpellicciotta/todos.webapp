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

### Screenshots
- Before, 1280 px: [before-1280.png](before-1280.png)
- Before, 390 px: [before-390.png](before-390.png)
- After, 1280 px: [after-1280.png](after-1280.png)
- After, 390 px: [after-390.png](after-390.png)
- After, Discard changes at 1280 px: [after-discard-1280.png](after-discard-1280.png)
- After, Discard changes at 390 px: [after-discard-390.png](after-discard-390.png)
