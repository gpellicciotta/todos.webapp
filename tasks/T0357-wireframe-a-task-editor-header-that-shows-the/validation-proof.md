## Walkthrough & Validation

### Changes
- A new wireframe screen, "Task editor · Header proposal", shows the current header and alternatives A and B.
- The heading sits in the header beside Close; views.css holds the proposal styles under `.task-editor__header`.
- Tabs top at 390 px: 133 px now, 78 px in A, 56 px in B; at 1280 px: 189, 134, and 112 px.

### Red: e2e test before the screen existed
`npx playwright test tests/e2e/wireframes.spec.js -g "header proposals" --reporter=line` (exit 1)
```text
    Error: expect(locator).toHaveAttribute(expected) failed
    Expected: "task-editor-header/current/light"
    Received: "first-launch/empty/light"
  1 failed
```

### Green: all unit tests
`npx vitest run` (exit 0)
```text
 Test Files  87 passed (87)
      Tests  2372 passed (2372)
```

### Green: wireframe and editor e2e suites
`npx playwright test tests/e2e/wireframes.spec.js tests/e2e/gallery.spec.js tests/e2e/task-editor.spec.js tests/e2e/editor-spacing.spec.js --reporter=line` (exit 0)
```text
  67 passed (1.2m)
```
`npx playwright test tests/e2e/wireframes.spec.js -g "task-editor|header proposals|links and tabs" --reporter=line` (exit 0), after the spec link
```text
  7 passed (9.6s)
```

### Lint and service worker
`npm run lint` (exit 0)
```text
> eslint .
```
`npm run check:sw` (exit 0)
```text
OK: 177 precached files match VERSION 2026-12-03.2.
```
