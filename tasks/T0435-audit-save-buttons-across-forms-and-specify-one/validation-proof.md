## Walkthrough & Validation

### Markdown Lint (`docs/specs/ui-design.md`)
Command: `lint-markdown check docs/specs/ui-design.md` (exit code: 0)
```text
All 1 markdown files passed linting.
```

### Wireframe Unit Tests
Command: `npx vitest run tests/unit/wireframes.test.js` (exit code: 0)
```text
 RUN  v5.1.0 C:/Dev-Projects/todos.webapp/.plan/work/T0435-audit-save-buttons-across-forms-and-specify-one

 ✓ tests/unit/wireframes.test.js (17 tests) 118ms

 Test Files  1 passed (1)
      Tests  17 passed (17)
   Start at  08:22:45
   Duration  400ms (tests 64%, transform 15%, import 9%, setup 8%, worker 4%)
```

### Wireframe Browser Tests (Playwright)
Command: `$env:NO_PROXY = '127.0.0.1,localhost'; $env:no_proxy = '127.0.0.1,localhost'; $env:E2E_PORT = '18755'; npx playwright test tests/e2e/wireframes.spec.js` (exit code: 0)
```text
Running 76 tests using 2 workers
[... 47 lines omitted ...]
  ✓  49 [chromium] › tests\e2e\wireframes.spec.js:704:3 › task-editor-notes draws every state on a phone and a desktop, in light and dark (1.9s)
  ✓  50 [chromium] › tests\e2e\wireframes.spec.js:704:3 › task-editor-configuration draws every state on a phone and a desktop, in light and dark (2.0s)
  ✓  48 [chromium] › tests\e2e\wireframes.spec.js:704:3 › task-editor draws every state on a phone and a desktop, in light and dark (6.4s)
  ✓  51 [chromium] › tests\e2e\wireframes.spec.js:704:3 › task-editor-history draws every state on a phone and a desktop, in light and dark (2.6s)
  ✓  53 [chromium] › tests\e2e\wireframes.spec.js:704:3 › task-editor-header draws every state on a phone and a desktop, in light and dark (1.3s)
  ✓  52 [chromium] › tests\e2e\wireframes.spec.js:704:3 › task-editor-stats draws every state on a phone and a desktop, in light and dark (2.9s)
  ✓  54 [chromium] › tests\e2e\wireframes.spec.js:704:3 › row-clicks draws every state on a phone and a desktop, in light and dark (1.8s)
  ✓  55 [chromium] › tests\e2e\wireframes.spec.js:704:3 › quick-entry draws every state on a phone and a desktop, in light and dark (5.0s)
  ✓  56 [chromium] › tests\e2e\wireframes.spec.js:704:3 › foods draws every state on a phone and a desktop, in light and dark (3.4s)
  ✓  58 [chromium] › tests\e2e\wireframes.spec.js:704:3 › recycle-bin draws every state on a phone and a desktop, in light and dark (2.8s)
  ✓  57 [chromium] › tests\e2e\wireframes.spec.js:704:3 › list-editor draws every state on a phone and a desktop, in light and dark (3.6s)
[... 17 lines omitted ...]
  ✓  76 [chromium] › tests\e2e\wireframes.spec.js:1177:1 › the view options offer Calendar day after Due date, keep Sort by on, and name the grouping on the info line (VO-9, VO-17) (1.1s)

  76 passed (1.8m)
```

### ESLint
Command: `npm run lint` (exit code: 0)
```text
> todos-webapp@1.4.0-pre lint
> eslint .
```

### Wireframe Screenshots
- [task-editor-configuration-editing-light.png](task-editor-configuration-editing-light.png)
- [task-editor-configuration-discard-light.png](task-editor-configuration-discard-light.png)
- [task-editor-configuration-discard-dark.png](task-editor-configuration-discard-dark.png)
- [task-editor-notes-editing-light.png](task-editor-notes-editing-light.png)
- [task-editor-notes-editing-dark.png](task-editor-notes-editing-dark.png)
- [foods-draft-light.png](foods-draft-light.png)
- [foods-draft-dark.png](foods-draft-dark.png)
- [list-editor-invite-confirm-light.png](list-editor-invite-confirm-light.png)
- [all-tasks-due-picker-light.png](all-tasks-due-picker-light.png)
