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

 ✓ tests/unit/wireframes.test.js (17 tests) 113ms

 Test Files  1 passed (1)
      Tests  17 passed (17)
   Start at  02:23:44
   Duration  366ms (tests 55%, transform 28%, import 8%, setup 6%, worker 3%)
```

### Wireframe Browser Tests (Playwright)
Command: `$env:NO_PROXY = '127.0.0.1,localhost'; $env:no_proxy = '127.0.0.1,localhost'; $env:E2E_PORT = '18754'; npx playwright test tests/e2e/wireframes.spec.js` (exit code: 0)
```text
Running 76 tests using 2 workers
[... 47 lines omitted ...]
  ✓  49 [chromium] › tests\e2e\wireframes.spec.js:704:3 › task-editor-notes draws every state on a phone and a desktop, in light and dark (1.6s)
  ✓  50 [chromium] › tests\e2e\wireframes.spec.js:704:3 › task-editor-configuration draws every state on a phone and a desktop, in light and dark (889ms)
  ✓  48 [chromium] › tests\e2e\wireframes.spec.js:704:3 › task-editor draws every state on a phone and a desktop, in light and dark (5.5s)
  ✓  51 [chromium] › tests\e2e\wireframes.spec.js:704:3 › task-editor-history draws every state on a phone and a desktop, in light and dark (2.3s)
  ✓  53 [chromium] › tests\e2e\wireframes.spec.js:704:3 › task-editor-header draws every state on a phone and a desktop, in light and dark (1.2s)
  ✓  52 [chromium] › tests\e2e\wireframes.spec.js:704:3 › task-editor-stats draws every state on a phone and a desktop, in light and dark (2.6s)
  ✓  54 [chromium] › tests\e2e\wireframes.spec.js:704:3 › row-clicks draws every state on a phone and a desktop, in light and dark (1.6s)
  ✓  56 [chromium] › tests\e2e\wireframes.spec.js:704:3 › foods draws every state on a phone and a desktop, in light and dark (3.0s)
  ✓  55 [chromium] › tests\e2e\wireframes.spec.js:704:3 › quick-entry draws every state on a phone and a desktop, in light and dark (4.5s)
  ✓  57 [chromium] › tests\e2e\wireframes.spec.js:704:3 › list-editor draws every state on a phone and a desktop, in light and dark (2.7s)
[... 18 lines omitted ...]
  ✓  76 [chromium] › tests\e2e\wireframes.spec.js:1177:1 › the view options offer Calendar day after Due date, keep Sort by on, and name the grouping on the info line (VO-9, VO-17) (1.0s)

  76 passed (1.7m)
```

### ESLint
Command: `npm run lint` (exit code: 0)
```text
> todos-webapp@1.4.0-pre lint
> eslint .
```

### Wireframe Screenshots
- [task-editor-notes-editing-light.png](task-editor-notes-editing-light.png)
- [task-editor-notes-editing-dark.png](task-editor-notes-editing-dark.png)
- [foods-draft-light.png](foods-draft-light.png)
- [foods-draft-dark.png](foods-draft-dark.png)
