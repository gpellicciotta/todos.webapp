## Walkthrough & Validation

### Failing tests before implementation

Command: `npx vitest run tests/unit/voice.test.js tests/unit/preferences.test.js tests/unit/settings.test.js`
Exit code: 1

```text
 ❯ tests/unit/preferences.test.js (28 tests | 4 failed) 100ms
   ❯ voice input preferences (4)
     × is off by default, with the browser language, when storage is empty, throws, or holds junk 6ms
     × round-trips the switch and each listed language under todos.voice keys 1ms
     × refuses an unlisted language and reports a failed write 0ms
     × keeps both keys on this device, out of the account sync 1ms
 ❯ tests/unit/voice.test.js (0 test)
 ❯ tests/unit/settings.test.js (88 tests | 14 failed) 1619ms
[... 14 lines omitted ...]
 FAIL  tests/unit/settings.test.js > Voice input in Settings > names the reason and disables the switch when voice input is unsupported
AssertionError: expected null not to be null
 FAIL  tests/unit/settings.test.js > Connection section phases > scrolls to the section that a link names, such as voice, and replaces the address
TypeError: Cannot read properties of null (reading 'closest')

 Test Files  3 failed (3)
      Tests  18 failed | 98 passed (116)
```

Command: `npx playwright test voice-settings --reporter=line`
Exit code: 1

```text
Running 6 tests using 2 workers
  1) [chromium] › tests\e2e\voice-settings.spec.js:60:1 › Voice input is off by default, with the language disabled and no status line
    Error: expect(locator).toBeVisible() failed
    Locator: locator('section[aria-labelledby="settings-voice"]')
    Expected: visible
    Error: element(s) not found
[... 5 more failures with the same cause: the Voice input section does not exist yet ...]
  6 failed
```

### Passing tests after implementation

Command: `npx vitest run tests/unit/voice.test.js tests/unit/preferences.test.js tests/unit/settings.test.js`
Exit code: 0

```text
 ✓ tests/unit/settings.test.js (88 tests) 1808ms

 Test Files  3 passed (3)
      Tests  131 passed (131)
```

Command: `npx playwright test voice-settings --reporter=line`
Exit code: 0

```text
Running 6 tests using 2 workers
  6 passed (5.5s)
```

Command: `npx vitest run`
Exit code: 0

```text
 Test Files  97 passed (97)
      Tests  2877 passed (2877)
```

Command: `npx eslint .`
Exit code: 0

```text
(no output)
```

Command: `node scripts/check-sw-version.mjs`
Exit code: 0

```text
OK: 186 precached files match VERSION 2026-12-15.2.
```

Command: `npx playwright test voice-settings bin-settings settings-sync reminders.spec shell.spec wireframes help --reporter=line`
Exit code: 0

```text
[... 159 lines omitted ...]
[161/161] [chromium] › tests\e2e\wireframes.spec.js:1331:1 › loading skeletons hold still under reduced motion (T0433)
  161 passed (3.2m)
```

Geometry (390 and 1280 px) is asserted in `tests/e2e/voice-settings.spec.js`: stacking, left edges, status alignment, and switch/hint proximity.

### Review round 1 rework: wireframe

Command: `npx playwright test wireframes -g "Voice input section" --reporter=line` (before the wireframe change)
Exit code: 1

```text
Running 4 tests using 2 workers
    Error: Phone preview: after Reminders
    Expected: 4
    Received: -1
    Error: expect(locator).toHaveAttribute(expected) failed
    Expected: "settings/voice-on/light"
    Received: "settings/local/light"
    Error: expect(locator).toHaveAttribute(expected) failed
    Expected: "settings/voice-unsupported/dark"
[... filtered to the error lines; the Voice input section did not exist yet ...]
```

Command: `npx playwright test wireframes -g "Voice input section" --reporter=line` (after)
Exit code: 0

```text
Running 4 tests using 2 workers
  4 passed (5.5s)
```

Command: `npx playwright test wireframes --reporter=line` (whole wireframe suite, after shortening the Settings caption)
Exit code: 0

```text
[84/84] [chromium] › tests\e2e\wireframes.spec.js:1375:1 › loading skeletons hold still under reduced motion (T0433)
  84 passed (2.0m)
```

The first whole-suite run failed one existing test, because the longer Settings caption pushed the phone preview down; shortening the caption fixed it.

Command: `npx eslint .`
Exit code: 0

```text
(no output)
```

Screenshots (390 and 1280 px, light and dark) and the review page are in `review/` of this folder; the page is `review/index.html`.

### Review round 2 rework: add bar microphone wireframe

Command: `npx playwright test wireframes -g "add bar microphone|no microphone" --reporter=line` (before the wireframe change)
Exit code: 1

```text
    Error: expect(locator).toHaveAttribute(expected) failed
    Expected: "all-tasks/mic-listening/light"
    Received: "all-tasks/rows/light"
    Expected: "all-tasks/mic-idle/light"
    Received: "all-tasks/rows/light"
[... filtered to the error lines ...]
```

Command: `npx vitest run tests/unit/wireframes.test.js` (before)
Exit code: 1

```text
 ❯ tests/unit/wireframes.test.js (19 tests | 1 failed) 144ms
     × specifies the add bar microphone: idle, listening, and result states, with proposal-only styles (T0418) 15ms
AssertionError: all-tasks state mic-idle: expected 'id: \'all-tasks\', caption: \'Rows sh…' to contain 'state(\'mic-idle\','
```

Command: `npx eslint .; npx vitest run tests/unit/wireframes.test.js tests/unit/precache.test.js; npx playwright test wireframes --reporter=line` (after)
Exit code: 0

```text
eslint exit: 0
 Test Files  2 passed (2)
      Tests  24 passed (24)
  89 passed (2.1m)
pw exit: 0
```

The new geometry test measures each preview at its own scale. It asserts the toggle's touch size, its place inside the field, the glyph inset against the text inset, the text stopping before the button, and shared center lines with the field and Add.
