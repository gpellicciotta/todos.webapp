## Walkthrough & Validation

### Key Changes
- `docs/design/ui-wireframes.html`: new Loading skeletons screen with eight states, phone and desktop, light and dark.
- `docs/specs/ui-design.md`: new Loading Skeletons section; the App Shell spinner rules point to it.
- `docs/specs/visual-style-guide.md`: proposed `.skeleton` pattern entry and its deviation from the vendored `.loading` pattern.
- `tests/e2e/wireframes.spec.js`: three skeleton tests (including visible bounds for all placeholders), plus the screen in the proposal allowlists.
- `tests/unit/wireframes.test.js`: registered `loading-skeletons` in the static `SCREENS` allowlist.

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

### Follow-up Fix: List Description Placeholder Width
Visual inspection of `after-list-light.png` showed the list description bar collapsed to 0 px width inside `.view-header` (flex container).

Red phase (new visible-size assertion failed on `list`):

Command: `$env:NO_PROXY = '127.0.0.1,localhost'; $env:E2E_PORT = '18833'; $env:FORCE_COLOR = $null; npx playwright test tests/e2e/wireframes.spec.js -g "T0433" --reporter=line 2>&1; "exit: $LASTEXITCODE"`
Exit code: 1

```text
  1) [chromium] › tests\e2e\wireframes.spec.js:1202:1 › loading skeletons show the frame and pulsing placeholder rows, with a hidden status and no empty state (T0433) 

    Error: list Phone preview every placeholder has visible size

    expect(received).toBe(expected) // Object.is equality

    Expected: 0
    Received: 1
[... 18 lines omitted ...]
  1 failed
    [chromium] › tests\e2e\wireframes.spec.js:1202:1 › loading skeletons show the frame and pulsing placeholder rows, with a hidden status and no empty state (T0433) 
  2 passed (6.9s)
exit: 1
```

Green phase after adding `flex: 1 1 auto; min-inline-size: 0;` to `.skeleton--bar`:

Command: `$env:NO_PROXY = '127.0.0.1,localhost'; $env:E2E_PORT = '18834'; $env:FORCE_COLOR = $null; npx playwright test tests/e2e/wireframes.spec.js --reporter=line 2>&1; "exit: $LASTEXITCODE"`
Exit code: 0

```text
Running 80 tests using 2 workers
[... 77 lines omitted ...]
[78/80] [chromium] › tests\e2e\wireframes.spec.js:1202:1 › loading skeletons show the frame and pulsing placeholder rows, with a hidden status and no empty state (T0433)
[79/80] [chromium] › tests\e2e\wireframes.spec.js:1243:1 › loading skeleton rows align and keep their lines together, where the real rows start, at a phone and a desktop width (T0433)
[80/80] [chromium] › tests\e2e\wireframes.spec.js:1276:1 › loading skeletons hold still under reduced motion (T0433)
  80 passed (2.3m)
exit: 0
```

### Unit Tests (Fast Suite)
Red phase (`loading-skeletons` missing from `SCREENS` in `tests/unit/wireframes.test.js`):

Command: `npx vitest run tests/unit/wireframes.test.js 2>&1; "exit: $LASTEXITCODE"`
Exit code: 1

```text
 FAIL  tests/unit/wireframes.test.js > the UI wireframe page > lists every screen once, with an anchor that specifications can link to
AssertionError: expected [ 'first-launch', 'all-tasks', …(27) ] to deeply equal [ 'first-launch', 'all-tasks', …(26) ]
[... 24 lines omitted ...]
 FAIL  tests/unit/wireframes.test.js > the UI wireframe page > is the target of every wireframe link in the docs, each to a screen that exists
AssertionError: expected [ 'loading-skeletons' ] to deeply equal []
[... 14 lines omitted ...]
 Test Files  1 failed (1)
      Tests  2 failed | 15 passed (17)
exit: 1
```

Green phase (full fast suite after adding `loading-skeletons` to `SCREENS`):

Command: `npm test -- --reporter=dot 2>&1 | Select-Object -Last 15; "vitest exit: $LASTEXITCODE"`
Exit code: 0

```text
 ✓ tests/unit/notes-markdown.test.js (15 tests) 48ms
 ✓ tests/unit/list-find.test.js (11 tests) 21ms
 ✓ tests/unit/geometry.test.js (6 tests) 19ms
 ✓ tests/unit/pending-progress.test.js (1 test) 10ms
 ✓ tests/unit/list-sort.test.js (17 tests) 33ms
 ✓ tests/unit/dom.test.js (12 tests) 21ms

 Test Files  93 passed (93)
      Tests  2719 passed (2719)
   Start at  02:14:16
   Duration  32.47s (tests 50%, environment 37%, import 8%, transform 2%, worker 1%, setup 1%)

vitest exit: 0
```

### Lint
Command: `npm run lint 2>&1; "lint exit: $LASTEXITCODE"`
Exit code: 0

```text
> todos-webapp@1.4.0-pre lint
> eslint .

lint exit: 0
```

The project configures no Markdown linter, and its ESLint config ignores `docs/design`.
`lint-markdown check docs/specs/ui-design.md docs/specs/visual-style-guide.md CHANGELOG.md` reported 0 issues on T0433 additions (6 pre-existing issues elsewhere).
The wireframe tests cover the page: no console errors, no requests, no sideways scrolling, and only known or proposed classes.

### Screenshots
Captured from the wireframe page at 1440 × 900, with both previews, under reduced motion; the capture script logged HTTP 200 and no console errors.
No loading wireframe existed before, so the before shot is the All tasks screen the skeleton stands in for.
Recaptured `after-list-light.png` after fixing `.skeleton--bar` and confirmed the description bar renders at both 390 px and 1280 px.

- Before: [All tasks](before-all-tasks-light.png)
- After, light: [All tasks](after-tasks-light.png), [List](after-list-light.png), [Lists](after-lists-light.png), [Settings](after-settings-light.png), [Stats](after-stats-light.png)
- After, light: [Task editor](after-task-editor-light.png), [List editor](after-list-editor-light.png), [Switching tasks](after-switching-light.png)
- After, dark: [All tasks](after-tasks-dark.png), [Task editor](after-task-editor-dark.png)
