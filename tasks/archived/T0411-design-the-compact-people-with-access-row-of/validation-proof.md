# T0411 validation proof

## Failing first
Excerpts of the first runs, before the Sharing states and SHR-9 existed:

```text
$ npx vitest run tests/unit/wireframes.test.js
 FAIL  tests/unit/wireframes.test.js > the UI wireframe page > specifies the compact People with access row, its edit and stop-sharing states, and requirement SHR-9
AssertionError: list-editor state editing: expected 'id: \'list-editor\', caption: ...' to contain 'state(\'editing\','
 Test Files  1 failed (1)
      Tests  1 failed | 14 passed (15)
```

```text
$ npx playwright test tests/e2e/wireframes.spec.js -g "People with access"
    Call log:
      - waiting for locator('iframe[title="Phone preview"]').contentFrame().locator('.sharing__people').first().locator('.sharing__person').nth(1).locator('.sharing__group')
  1 failed
    [chromium] › tests\e2e\wireframes.spec.js:997:1 › People with access rows are one compact row, aligned and in proximity, at a phone and a desktop width (SHR-9)
```

## Passing after the change

```text
$ npx vitest run tests/unit/wireframes.test.js
 Test Files  1 passed (1)
      Tests  15 passed (15)
```

```text
$ npx playwright test tests/e2e/wireframes.spec.js --reporter=line
[51/52] [chromium] › tests\e2e\wireframes.spec.js:939:1 › Stats tiles, chart, table, and rows align at a phone and a desktop width
[52/52] [chromium] › tests\e2e\wireframes.spec.js:997:1 › People with access rows are one compact row, aligned and in proximity, at a phone and a desktop width (SHR-9)
  52 passed (1.3m)
```

```text
$ npx eslint .
Exit code: 0
```

The full unit suite also passed (`npx vitest run`): 90 files, 2549 tests.

## Visual check
Before and after screenshots of the list editor's Sharing section are linked in the task file.
I viewed before and after Shared at 390 px, After Editing at 1280 px in dark, After Confirming at 390 px in light and dark, and After Long address at 390 px and 1280 px.
The geometry spec covers every state in light and dark at both widths: top alignment, the glyph at the right edge, proximity, 44 px targets, and the ellipsis tooltip.
