## Walkthrough & Validation

Run in the task worktree, branch `task/T0358-wireframe-the-inbox-as-a-full-view-at`, rebased on main `d094113`.

### Failing first

Round 1: before the screens existed, both new e2e tests failed waiting for their screen:

```text
$ npx playwright test tests/e2e/wireframes.spec.js -g "inbox|broadcast"
    Error: expect(locator).toHaveAttribute(expected) failed
    Expected: "inbox/unread/light"
    Received: "first-launch/empty/light"
  2 failed
```

Round 2: the full-width bar test failed while the banner still sat above the main column:

```text
$ npx playwright test tests/e2e/wireframes.spec.js -g "broadcast bar"
    Error: error Phone preview no banner in the main column
    Expected: 0
    Received: 1
```

Round 3: the inset test failed while the banner still ran edge to edge:

```text
$ npx playwright test tests/e2e/wireframes.spec.js -g "broadcast bar"
    Error: Expected error Phone preview edge under the title within 1px, got 273px vs 257px (delta 16px).
  1 failed
```

### Unit

```text
$ npx vitest run tests/unit/wireframes.test.js
 Test Files  1 passed (1)
      Tests  7 passed (7)
exit 0
```

### End to end

First full run: one T0357 test timed out under load; alone it passed three of three, then the full set passed.

```text
$ npx playwright test tests/e2e/wireframes.spec.js tests/e2e/shell.spec.js tests/e2e/inbox.spec.js --reporter=list
    Test timeout of 30000ms exceeded.
    Error: locator.boundingBox: Test timeout of 30000ms exceeded.
  1 failed
  68 passed (1.7m)
$ npx playwright test tests/e2e/wireframes.spec.js -g "task editor" --repeat-each=3
  3 passed (17.0s)
$ npx playwright test tests/e2e/wireframes.spec.js tests/e2e/shell.spec.js tests/e2e/inbox.spec.js --reporter=list
  ok 42 [chromium] › tests\e2e\wireframes.spec.js:92:3 › inbox draws every state on a phone and a desktop, in light and dark (4.6s)
  ok 43 [chromium] › tests\e2e\wireframes.spec.js:92:3 › broadcast-banners draws every state on a phone and a desktop, in light and dark (4.9s)
  ok 68 [chromium] › tests\e2e\wireframes.spec.js:228:1 › the inbox fills the main column as a view of its own, which the bell opens (5.4s)
  ok 69 [chromium] › tests\e2e\wireframes.spec.js:268:1 › the broadcast bar spans the screen under the top bar, with the most severe broadcast and View all for several (8.1s)
  69 passed (1.3m)
exit 0
```

### Lint and service worker

```text
$ npx eslint tests/e2e/wireframes.spec.js tests/unit/wireframes.test.js
exit 0
$ npm run check:sw
OK: 177 precached files match VERSION 2026-12-03.8.
exit 0
```
