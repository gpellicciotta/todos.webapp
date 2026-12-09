## Walkthrough & Validation

The add field opens a due picker (Date, Time, Set) above its suggestions after `[due: `.
Set or Enter writes `[due: yyyy-mm-dd hh:mm]` into the tag; Escape closes without writing.

Screenshots: [phone, 390 px](due-picker-390.png) and [desktop, 1280 px](due-picker-1280.png).

### Failing tests before the wiring (PowerShell)

Command: `npx vitest run tests/unit/due-picker.test.js`, exit code 1.

```
TypeError: Cannot read properties of null (reading 'querySelectorAll')
 ❯ tests/unit/due-picker.test.js:148:28
 FAIL  tests/unit/due-picker.test.js > the due picker in the add bar > does not open for a viewer
TypeError: Cannot read properties of null (reading 'hidden')
 Test Files  1 failed (1)
      Tests  8 failed | 5 passed (13)
```

The 5 passing tests cover the pure `dueTagText` helper and `createDuePicker`, which existed before the add bar used them.

### Unit tests (PowerShell)

Command: `npx vitest run`, exit code 0.

```
 Test Files  91 passed (91)
      Tests  2639 passed (2639)
```

Command: `npx eslint .`, exit code 0, no output.

Command: `node scripts/check-sw-version.mjs`, exit code 0.

```
OK: 183 precached files match VERSION 2026-12-08.16.
```

### Playwright (PowerShell)

Command: `npx playwright test tests/e2e/add-bar-lists.spec.js tests/e2e/wireframes.spec.js`, exit code 0.

```
  ✓  7 [chromium] › tests\e2e\add-bar-lists.spec.js:238:3 › opens a date and time picker after [due: and writes the tag at 390px
  ✓  8 [chromium] › tests\e2e\add-bar-lists.spec.js:238:3 › opens a date and time picker after [due: and writes the tag at 1280px
  [... 61 passing test lines omitted ...]
  63 passed (1.8m)
```

The new spec opens the picker by keyboard, asserts left alignment and stacking of the picker, suggestions, and field at both widths, covers Escape, chooses a date and time with Enter, adds, and compares the stored due time.

## Rework after review round 1

The picker is now as wide as its inputs and Set need, opens in an empty, partly typed, or complete `[due: …]` tag with the typed values, and opens as a date picker after `from`, `starting`, or `until` in a `[repeat: …]` tag.
Screenshots: [due picker, 390 px](due-picker-390.png), [due picker, 1280 px](due-picker-1280.png), [repeat date picker, 390 px](date-picker-390.png), [repeat date picker, 1280 px](date-picker-1280.png).

Command: `npx vitest run` (PowerShell), exit code 0.

```
 Test Files  91 passed (91)
      Tests  2652 passed (2652)
```

Command: `npx eslint .` (PowerShell), exit code 0, no output.

Command: `node scripts/check-sw-version.mjs`, exit code 0.

```
OK: 183 precached files match VERSION 2026-12-09.2.
```

Command: `npx playwright test tests/e2e/add-bar-lists.spec.js tests/e2e/wireframes.spec.js` (PowerShell), exit code 0.

```
  [... 66 passing test lines omitted ...]
  67 passed (2.2m)
```

Command: `npx playwright test tests/e2e/add-bar-lists.spec.js --repeat-each=3` (PowerShell), exit code 0, after fixing a race where a store update reopened the picker after Escape.

```
  36 passed (50.0s)
```
