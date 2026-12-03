## Walkthrough & Validation

### Changes
- `setHeading` in editor-panel.js puts the heading in place of the title and lets it name the panel.
- The task editor's description, now inside an `h2`, names the panel; the header gets `.task-editor__header`.
- views.css drops the three-line clamp: the description keeps to one ellipsized line, centered on Close.
- The gallery specimen, the visual style guide, ui-design.md, and the service-worker version follow.

### Red: unit tests before the implementation
`npx vitest run tests/unit/task-editor.test.js` (exit 1)
```text
 FAIL  tests/unit/task-editor.test.js > createEditorPanel > puts a heading in place of the title, which then names the 
panel (TSK-23)
AssertionError: expected <h2 …(2)></h2> to be null
 FAIL  tests/unit/task-editor.test.js > mountTaskEditor > tabs > names the panel with the description in its header, 
beside Close, on every tab, and follows a change of it (TSK-23)
TypeError: Cannot read properties of null (reading 'querySelector')
 Test Files  1 failed (1)
      Tests  2 failed | 147 passed (149)
```

### Red: e2e scenario before the implementation
`npx playwright test tests/e2e/task-editor.spec.js -g "header names the task" --reporter=line` (exit 1)
```text
    Error: expect(locator).toHaveAccessibleName(expected) failed
    Expected: "Calories: stay under the daily limit, and log every meal and snack with its portion right after eating"
    Received: "Task"
  2 failed
```

### Green: all unit tests
`npx vitest run` (exit 0)
```text
 Test Files  87 passed (87)
      Tests  2373 passed (2373)
```

### Green: affected e2e suites, with geometry checks at 390 and 1280 px
`npx playwright test tests/e2e/gallery.spec.js tests/e2e/gallery-app.spec.js tests/e2e/gallery-chrome.spec.js tests/e2e/gallery-controls.spec.js tests/e2e/gallery-danger.spec.js tests/e2e/behaviors.spec.js tests/e2e/task-editor.spec.js tests/e2e/editor-spacing.spec.js tests/e2e/quick-log-food.spec.js tests/e2e/wireframes.spec.js tests/e2e/lists.spec.js --reporter=line` (exit 0)
```text
  153 passed (2.4m)
```

### Lint and service worker
`npm run lint` (exit 0)
```text
> eslint .
```
`npm run check:sw` (exit 0)
```text
OK: 177 precached files match VERSION 2026-12-03.4.
```
