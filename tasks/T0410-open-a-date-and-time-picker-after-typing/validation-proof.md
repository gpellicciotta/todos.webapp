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
