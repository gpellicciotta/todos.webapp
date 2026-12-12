## Walkthrough & Validation

### Summary
- `tests/unit/tokens.test.js` now flags any token or parenthesized term scaled by a bare number, minus the two glyph inset forms.
- Six `--target-offset-*` and `--target-inset-*` tokens in `src/css/tokens.css` replace nine halvings in the app stylesheets.
- No element overrides a token these substitute at `:root`, so computed values stay the same; no screenshots apply.

### Red phase: the widened check flags the nine halvings
Command: `npx vitest run tests/unit/tokens.test.js` (exit code 1, before the stylesheet change)

```text
 ❯ tests/unit/tokens.test.js (221 tests | 3 failed) 192ms
   ❯ stylesheets outside tokens.css (7)
     × scale no token by a bare number in app-components.css, using size tokens instead 12ms
     × scale no token by a bare number in app-chrome.css, using size tokens instead 2ms
     × scale no token by a bare number in views.css, using size tokens instead 3ms
[... 9 lines omitted ...]
- []
+ [
+   "margin-block-start: calc((var(--row-height) - var(--border-width) - var(--target-min)) / 2);",
+   ".entry__edit, .entry__remove { grid-row: 1 / span 2; margin-block: calc((1em * var(--leading-normal) - var(--target-min)) / 2); color: var(--color-text-muted); }",
+   "inset-block-start: calc((1em * var(--leading-normal) - var(--target-min)) / 2);",
+ ]
[... 17 lines omitted ...]
- []
+ [
+   "margin: calc((var(--target-min) - var(--space-6)) / 2);",
+   "padding-block: calc((var(--target-min) - var(--space-6)) / 2) var(--space-3);",
+ ]
[... 17 lines omitted ...]
- []
+ [
+   "padding-block-start: calc((var(--target-min) - var(--text-lg) * var(--leading-normal)) / 2);",
+   ".task-editor__panel .chip__remove::after { content: ''; position: absolute; inset: calc((var(--space-6) - var(--target-min)) / 2); }",
+   "margin-block: calc((1em * var(--leading-normal) - var(--target-min)) / 2);",
+   "inset: calc((var(--icon-sm) - var(--target-min)) / 2);",
+ ]
[... 12 lines omitted ...]
 Test Files  1 failed (1)
      Tests  3 failed | 218 passed (221)
```

### Green phase: tokens test
Command: `npx vitest run tests/unit/tokens.test.js` (exit code 0)

```text
 RUN  v5.1.0 C:/Dev-Projects/todos.webapp/.plan/work/T0455-replace-the-non-glyph-halvings-in-app-stylesheets


 Test Files  1 passed (1)
      Tests  221 passed (221)
   Start at  16:40:09
   Duration  382ms (tests 77%, import 8%, transform 6%, setup 5%, worker 3%)
```

### Fast suite
Command: `npx vitest run` (exit code 0)

```text
 Test Files  96 passed (96)
      Tests  2821 passed (2821)
   Duration  58.50s (tests 59%, environment 30%, import 8%, transform 2%, setup 1%, worker 1%)
```

### Lint
Command: `npx eslint .` (exit code 0, no output)

```text
```

### Affected browser specs
Command: `npx playwright test tests/e2e/task-editor.spec.js tests/e2e/foods.spec.js tests/e2e/quick-log-food.spec.js tests/e2e/sharing.spec.js tests/e2e/shell.spec.js tests/e2e/wireframes.spec.js tests/e2e/gallery-controls.spec.js tests/e2e/list.spec.js tests/e2e/editor-spacing.spec.js --reporter=line` (exit code 0)

```text
[WebServer] (node:29756) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
[WebServer] (Use `node --trace-warnings ...` to show where the warning was created)

Running 291 tests using 2 workers
[... 306 lines omitted ...]
[290/291] [chromium] › tests\e2e\wireframes.spec.js:1297:1 › loading skeleton rows align and keep their lines together, where the real rows start, at a phone and a desktop width (T0433)
[291/291] [chromium] › tests\e2e\wireframes.spec.js:1330:1 › loading skeletons hold still under reduced motion (T0433)
  291 passed (5.4m)
```
