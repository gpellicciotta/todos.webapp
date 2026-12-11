## Walkthrough & Validation

### Key Changes
- `docs/design/ui-wireframes.html`: new Loading skeletons screen with eight states, phone and desktop, light and dark.
- `docs/specs/ui-design.md`: new Loading Skeletons section; the App Shell spinner rules point to it.
- `docs/specs/visual-style-guide.md`: proposed `.skeleton` pattern entry and its deviation from the vendored `.loading` pattern.
- `tests/e2e/wireframes.spec.js`: three skeleton tests, plus the screen in the proposal allowlists.

### Red Phase
Run before the wireframe screen existed; all three new tests failed waiting for the screen.
Port 8754 was taken by another session, so `E2E_PORT` moved the test server.

Command: `$env:E2E_PORT = '8833'; npx playwright test tests/e2e/wireframes.spec.js -g "T0433" --reporter=line 2>&1 | Select-Object -Last 25`
Exit code: 1

```text
      602 |     location.hash = hash;
      603 |   }, `#${screen}/${state}`);
    > 604 |   await expect(page.locator('html')).toHaveAttribute('data-wf-ready', `${screen}/${state}/${theme}`);
          |                                      ^
      605 | }
      606 |
      607 | /**
        at show (C:\Dev-Projects\todos.webapp\.plan\work\T0433-wireframe-and-specify-pulsing-skeleton-placeholders-that-replace\tests\e2e\wireframes.spec.js:604:38)
        at C:\Dev-Projects\todos.webapp\.plan\work\T0433-wireframe-and-specify-pulsing-skeleton-placeholders-that-replace\tests\e2e\wireframes.spec.js:1270:5

    Error Context: test-results\wireframes-loading-skeleto-6aefb-under-reduced-motion-T0433--chromium\error-context.md

    attachment #2: trace (application/zip) ─────────────────────────────────────────────────────────
    test-results\wireframes-loading-skeleto-6aefb-under-reduced-motion-T0433--chromium\trace.zip
    Usage:

        npx playwright show-trace test-results\wireframes-loading-skeleto-6aefb-under-reduced-motion-T0433--chromium\trace.zip

    ────────────────────────────────────────────────────────────────────────────────────────────────


  3 failed
    [chromium] › tests\e2e\wireframes.spec.js:1202:1 › loading skeletons show the frame and pulsing placeholder rows, with a hidden status and no empty state (T0433) 
    [chromium] › tests\e2e\wireframes.spec.js:1234:1 › loading skeleton rows align and keep their lines together, where the real rows start, at a phone and a desktop width (T0433) 
    [chromium] › tests\e2e\wireframes.spec.js:1265:1 › loading skeletons hold still under reduced motion (T0433)
```

### Green Phase: New Tests and the Screen's Render Test
Command: `$env:E2E_PORT = '8833'; $env:FORCE_COLOR = $null; npx playwright test tests/e2e/wireframes.spec.js -g "T0433|loading-skeletons draws" --reporter=line 2>&1 | Select-String -Pattern "Error:|Expected|Received|passed|failed|^\s+\d+\)" | Select-Object -First 30`
Exit code: 0

```text
  4 passed (21.9s)
```

### Green Phase: Whole Wireframe Suite
Command: `$env:E2E_PORT = '8833'; $env:FORCE_COLOR = $null; npx playwright test tests/e2e/wireframes.spec.js --reporter=line 2>&1 | Select-String -Pattern "Error:|passed|failed|flaky|^\s+\d+\) " | Select-Object -First 30; "exit: $LASTEXITCODE"`
Exit code: 0

```text
[36/80] [chromium] › tests\e2e\wireframes.spec.js:655:1 › the view options wireframe draws a curly brace from 
Completed, Failed, and Cancelled to Finished today only (TV-14)
  80 passed (1.8m)
exit: 0
```

### Lint
Command: `npx eslint tests/e2e/wireframes.spec.js 2>&1 | Select-Object -Last 15; "eslint exit: $LASTEXITCODE"`
Exit code: 0

```text
eslint exit: 0
```

The project configures no Markdown linter, and its ESLint config ignores `docs/design`.
The wireframe tests cover the page: no console errors, no requests, no sideways scrolling, and only known or proposed classes.

### Screenshots
Captured from the wireframe page at 1440 × 900, with both previews, under reduced motion; the capture script logged no console errors.
No loading wireframe existed before, so the before shot is the All tasks screen the skeleton stands in for.

- Before: [All tasks](before-all-tasks-light.png)
- After, light: [All tasks](after-tasks-light.png), [List](after-list-light.png), [Lists](after-lists-light.png), [Settings](after-settings-light.png), [Stats](after-stats-light.png)
- After, light: [Task editor](after-task-editor-light.png), [List editor](after-list-editor-light.png), [Switching tasks](after-switching-light.png)
- After, dark: [All tasks](after-tasks-dark.png), [Task editor](after-task-editor-dark.png)
