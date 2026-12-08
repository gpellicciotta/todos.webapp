## Walkthrough & Validation

### Failing tests before the implementation (step 2)
Command: `npx vitest run tests/unit/add-bar.test.js tests/unit/help-docs.test.js` (PowerShell), exit code 1.
```
 Test Files  2 failed (2)
      Tests  10 failed | 45 passed (55)
```
The failures are the new preview, recurrence, toast, `newTaskInput`, and help-example tests.

### Unit tests after the implementation
Command: `npx vitest run` (PowerShell), exit code 0.
```
 Test Files  90 passed (90)
      Tests  2594 passed (2594)
```

### Playwright at 390 and 1280 px
Command: `npx playwright test tests/e2e/add-bar-lists.spec.js tests/e2e/all-tasks.spec.js tests/e2e/list.spec.js tests/e2e/help.spec.js tests/e2e/service-worker.spec.js`, exit code 0.
```
  ✓  1 [chromium] › tests\e2e\add-bar-lists.spec.js:86:3 › adds recurring and due tasks from bracket tags at 390px
  ✓  2 [chromium] › tests\e2e\add-bar-lists.spec.js:86:3 › adds recurring and due tasks from bracket tags at 1280px
  95 passed (1.9m)
```
The new spec adds `Water plants [repeat: every 2 weeks] [Home]`, `Pay [due: tomorrow 9am]`, and `Call [due: soon]`.
It asserts the preview texts, the stored rules, the row repeat text, the warning toast, and the geometry rules.

### Other checks
Command: `node scripts/check-sw-version.mjs`, exit code 0.
```
OK: 182 precached files match VERSION 2026-12-08.10.
```
Command: `npx eslint src tests scripts`, exit code 0, no output.

### Open item for human review
`img/add-task.png` and `img/add-task-dark.png` still show the old bare-word text. A human must capture them with
`node scripts/capture-help-images.mjs`, which now types `Buy brushes [due: tomorrow 18:00] [Home]`.
