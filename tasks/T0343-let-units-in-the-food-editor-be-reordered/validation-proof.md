## Walkthrough & Validation

Red phase: `npx vitest run tests/unit/foods-view.test.js` (exit 1)

```text
AssertionError: expected [ 'piece', 'slice' ] to deeply equal [ 'slice', 'piece' ]
```

The initial browser red phase failed: the keyboard move did not focus the first row and the handle was missing.
The initial fast suite timed out in the site-staging test; four workers passed all 2,275 tests.
Before screenshots use the original Git version of the editor and stylesheet, served through Playwright routing.
The first screenshot run blocked service workers and produced a service-worker error; normal service-worker settings passed.

`npm test -- --maxWorkers=4` (exit 0)

```text
 Test Files  82 passed (82)
      Tests  2275 passed (2275)
   Start at  15:55:10
   Duration  33.60s (tests 46%, environment 41%, import 9%, transform 2%, worker 1%, setup 1%)
```

`npx playwright test tests/e2e/foods.spec.js tests/e2e/wireframes.spec.js --workers=2` (exit 0)

```text
  41 passed (35.7s)
```

`npm run check:sw` (exit 0)

```text
> todos-webapp@0.7.3-pre check:sw
> node scripts/check-sw-version.mjs

OK: 172 precached files match VERSION 2026-12-01.25.
```

`npx eslint src/js/views/foods.js src/js/views/reorder.js tests/unit/foods-view.test.js tests/e2e/foods.spec.js` (exit 0; no output).

`lint-markdown check CHANGELOG.md docs/specs/ui-design.md` (exit 1): five pre-existing issues in the changelog.
