## Walkthrough & Validation

The add bar now suggests `due:`, `repeat:`, and `list:` after `[`, then due and repeat values after a keyword.
`suggestTags` in `quick-add.js` builds the options from the parser's word table; `add-bar.js` shows and applies them.

Screenshots after the change, with the suggestions open:
- [Keywords at 390 px](after-keywords-390.png)
- [Keywords at 1280 px](after-keywords-1280.png)
- [Repeat values at 390 px](after-repeat-values-390.png)
- [Repeat values at 1280 px](after-repeat-values-1280.png)

### Failing tests before the implementation

`npx vitest run tests/unit/add-bar.test.js` in PowerShell, exit code 1:

```text
 FAIL  tests/unit/add-bar.test.js > createAddBar > tag suggestions (TSK-14) > names the suggestions with the same words as the parser
TypeError: suggestTags is not a function
 ❯ tests/unit/add-bar.test.js:651:14
 Test Files  1 failed (1)
      Tests  10 failed | 48 passed (58)
```

### Unit tests, lint, and the service worker check after the implementation

`npx vitest run`, exit code 0:

```text
 Test Files  90 passed (90)
      Tests  2626 passed (2626)
```

`npx eslint .`, exit code 0, no output.

`node scripts/check-sw-version.mjs`, exit code 0:

```text
OK: 182 precached files match VERSION 2026-12-08.14.
```

### Playwright spec at 390 and 1280 px

`npx playwright test tests/e2e/add-bar-lists.spec.js`, exit code 0:

```text
  ✓  3 [chromium] › tests\e2e\add-bar-lists.spec.js:5:3 › completes list names at 390px (5.9s)
  ✓  1 [chromium] › tests\e2e\add-bar-lists.spec.js:86:3 › adds recurring and due tasks from bracket tags at 390px (5.9s)
  ✓  2 [chromium] › tests\e2e\add-bar-lists.spec.js:5:3 › completes list names at 1280px (7.3s)
  ✓  4 [chromium] › tests\e2e\add-bar-lists.spec.js:86:3 › adds recurring and due tasks from bracket tags at 1280px (7.1s)
  ✓  5 [chromium] › tests\e2e\add-bar-lists.spec.js:153:3 › suggests the due and repeat keywords and values at 390px (3.2s)
  ✓  6 [chromium] › tests\e2e\add-bar-lists.spec.js:153:3 › suggests the due and repeat keywords and values at 1280px (3.3s)
  6 passed (12.9s)
```

`npx playwright test tests/e2e/add-bar-lists.spec.js --repeat-each=8`, after the flake fixes below:

```text
  48 passed (1.3m)
```

### Flaky tests found and fixed on the way

- A list update from the store re-rendered the options and reset the active one, so a following Enter added the half-typed task.
  Before the fix, "completes list names at 390px" failed 1 of 8 runs on untouched `HEAD`, and 2 of 10 in a second run.
  `showOptions` now keeps the active option while the suggestions stay the same; a unit test covers it.
- The test of the "Left as text" toast matched the toast and the live region (strict mode violation), failing about 1 run in 10.
  It now names `.toast__text`.
