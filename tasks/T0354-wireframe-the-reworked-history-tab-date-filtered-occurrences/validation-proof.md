## Walkthrough & Validation

### Changes
- The History wireframe shows folding occurrences in a date range, with changes, live entries, and notes.
- States: Daily goal, Weekly goal (periods name their days, entries their weekday), and Long range.
- The user chose the folded alternative; the all-open alternative was dropped.
- The Summary's occurrence total now shares its text line with the status counts.
- Round 2: status icons replace outcome words; records take a time line, then indented contents.
- Round 2: authors sit in the time tooltip; changes also show the author after the time.

### Screenshots
- [Daily, 390 px](after-history-daily-390.png), [Daily, 1280 px](after-history-daily-1280.png)
- [Weekly, 390 px](after-history-weekly-390.png), [Weekly, 1280 px](after-history-weekly-1280.png)
- [Long range, 390 px](after-history-long-390.png), [Long range, 1280 px](after-history-long-1280.png)

### Wireframe unit tests
`npx vitest run tests/unit/wireframes.test.js` (exit 0)
```text
 Test Files  1 passed (1)
      Tests  7 passed (7)
```

### Wireframe e2e tests
`npx playwright test tests/e2e/wireframes.spec.js -g "task-editor-history|links and tabs" --reporter=line` (exit 0)
```text
[1/2] [chromium] › tests\e2e\wireframes.spec.js:91:3 › task-editor-history draws every state on a phone and a desktop, in light and dark
[2/2] [chromium] › tests\e2e\wireframes.spec.js:155:1 › links and tabs inside a preview move between the screens, like the app
  2 passed (5.6s)
```

### Summary alignment: failing first, on the old CSS
`npx playwright test tests/e2e/editor-spacing.spec.js -g "History sections"` with views.css stashed (exit 1)
```text
    Error: Occurrences total and counts on one text line
    Expected: <= 0.5
    Received:    2.5
```

### Summary alignment: passing with the fix
`npx playwright test tests/e2e/editor-spacing.spec.js --reporter=line` (exit 0)
```text
[5/5] [chromium] › tests\e2e\editor-spacing.spec.js:64:3 › the action bar and the History sections have room above and below at 1280 px
  5 passed (11.0s)
```

### App History e2e tests
`npx playwright test tests/e2e/task-editor.spec.js tests/e2e/editor-spacing.spec.js -g "istory" --reporter=line` (exit 0)
```text
[10/10] [chromium] › tests\e2e\task-editor.spec.js:989:3 › note links in local mode › a note on a daily task shows on its occurrence in the history, and can be made global
  10 passed (18.0s)
```

### Markdown lint
The project has no Markdown lint configuration or script; markdownlint-cli2 defaults already fail on the unchanged files.

### Round 2: wireframe and spacing tests
`npx playwright test tests/e2e/wireframes.spec.js tests/e2e/editor-spacing.spec.js -g "task-editor-history|links and tabs|History sections" --reporter=line` (exit 0)
```text
[4/4] [chromium] › tests\e2e\wireframes.spec.js:91:3 › task-editor-history draws every state on a phone and a desktop, in light and dark
  4 passed (6.6s)
```
`npx vitest run tests/unit/wireframes.test.js` (exit 0)
```text
      Tests  7 passed (7)
```
