## Walkthrough & Validation

### Changes
- task-history.js lists folding occurrences in a From and To date range, 20 per page, without the Events list.
- Each open occurrence lists its changes, live entries, and notes; each record has a time line, then indented contents.
- The author follows the time while connected; status icons name outcomes in their tooltips.
- **[Decided]** A closed "at most" period still open in status takes its verdict from its progress; T0356 fixes the store.
- The gallery specimen, the History spec, the tutorial line, and the service-worker version follow.

### Screenshots
- Before: [390 px](before-history-390.png), [1280 px](before-history-1280.png)
- After: [390 px](after-history-390.png), [1280 px](after-history-1280.png)
- After, two days open: [390 px](after-history-open-390.png), [1280 px](after-history-open-1280.png)
- After, day 1 open: [390 px](after-history-day-one-390.png), [1280 px](after-history-day-one-1280.png)

### Red: unit tests before the implementation
`npx vitest run tests/unit/task-editor.test.js` (exit 1)
```text
[... 30 lines omitted ...]
 FAIL  tests/unit/task-editor.test.js > task history of occurrences (TSK-17) > counts the live entries and the
occurrence shares in the summary
Received: "Created4 Nov 2026Last updated4 Nov 2026Occurrences5 · 3 (60%) completed · 1 (20%) failedEvents7 · 3 logs"
 FAIL  tests/unit/task-editor.test.js > task history paging (TSK-17) > reads one page of occurrences, and events until
they reach back to the oldest one shown
 Test Files  1 failed (1)
      Tests  18 failed | 130 passed (148)
```

### Red: e2e scenario before the implementation
`npx playwright test tests/e2e/task-editor.spec.js -g "History of a daily kcal task" --reporter=line` (exit 1)
```text
    Error: expect(locator).toHaveCount(expected) failed
    Expected: 0
    Received: 1
           - unexpected value "1"
  2 failed
```

### Green: all unit tests
`npx vitest run` (exit 0)
```text
 Test Files  87 passed (87)
      Tests  2372 passed (2372)
```

### Green: affected e2e suites, with geometry checks at 390 and 1280 px
`npx playwright test tests/e2e/gallery.spec.js tests/e2e/gallery-app.spec.js tests/e2e/gallery-chrome.spec.js tests/e2e/gallery-controls.spec.js tests/e2e/gallery-danger.spec.js tests/e2e/behaviors.spec.js tests/e2e/task-editor.spec.js tests/e2e/editor-spacing.spec.js tests/e2e/quick-log-food.spec.js tests/e2e/wireframes.spec.js --reporter=line` (exit 0)
```text
  136 passed (2.0m)
```

### Lint and service worker
`npm run lint` (exit 0)
```text
> todos-webapp@1.2.0-pre lint
> eslint .
```
`npm run check:sw` (exit 0)
```text
OK: 177 precached files match VERSION 2026-12-03.1.
```
