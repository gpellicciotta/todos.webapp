## Walkthrough & Validation

### Red Phase: New Tests Fail Before the Change

`npx vitest run tests/unit/sharing.test.js tests/unit/list-editor.test.js` (exit code 1)

```text
     × shows the owner Invite someone on a card, then People with access with the owner first 33ms
     × gives each person a labeled role drop-down with its explanation as a tooltip, and Stop sharing 8ms
     × says "Not shared with anyone yet." when only the owner has access 4ms
     × invites an email with a role 12ms
     × changes a role by replacing the rule 8ms
     × puts the old role back when the new one is refused 7ms
     × stops sharing with a person, saying so under People with access 6ms
     × says when the connection fails during a change 10ms
     × creates a valid draft only through Create, including its description (LST-1) 10ms
     × ends with a Danger zone whose note precedes Delete list 5ms
[... failure details omitted ...]
 FAIL  tests/unit/list-editor.test.js > mountListEditor > ends with a Danger zone whose note precedes Delete list
AssertionError: expected undefined to be 'danger' // Object.is equality
 FAIL  tests/unit/sharing.test.js > mountSharing > shows the owner Invite someone on a card, then People with access with the owner first
AssertionError: expected [] to deeply equal [ 'Invite someone', …(1) ]
 FAIL  tests/unit/sharing.test.js > mountSharing > says "Not shared with anyone yet." when only the owner has access
AssertionError: expected [] to deeply equal [ 'owner' ]
 Test Files  2 failed (2)
      Tests  10 failed | 26 passed (36)
```

`npx playwright test tests/e2e/sharing.spec.js tests/e2e/wireframes.spec.js` (exit code 1)

```text
  ✘   3 [chromium] › tests\e2e\sharing.spec.js:132:1 › the list editor ends with a Danger zone: its note above Delete list, which aligns right (LST-6) (11.6s)
  ✘   2 [chromium] › tests\e2e\sharing.spec.js:104:1 › an owner invites an email with a role, changes a role, and stops sharing with a person (SHR-1, SHR-2) (11.7s)
  ✘  23 [chromium] › tests\e2e\wireframes.spec.js:91:3 › list-editor draws every state on a phone and a desktop, in light and dark (2.0s)
[... 30 passing tests omitted ...]
    Error: expect(locator).toHaveText(expected) failed
    Locator: locator('[data-section="sharing"]').getByRole('heading', { level: 4 })
    - Array [
    -   "Invite someone",
    -   "People with access",
    - ]
    Error: expect(locator).toBeVisible() failed
    Locator: locator('.list-editor > [data-section="danger"]').getByRole('heading', { name: 'Danger zone' })
    Error: list-editor/unshared light 390 classes the app does not know
    - Array []
    + Array [
    +   "sharing__part",
    +   "sharing__part--invite",
    +   "sharing__part-title",
    + ]
  3 failed
  30 passed (28.1s)
```

## Passing verification

npx vitest run tests/unit/sharing.test.js tests/unit/list-editor.test.js (exit code 0)

```text

 RUN  v5.1.0 C:/Dev-Projects/todos.webapp/.plan/work/T0324-split-list-sharing-into-inviting-and-people-with


 Test Files  2 passed (2)
      Tests  36 passed (36)
   Start at  20:28:45
   Duration  1.89s (environment 63%, tests 21%, transform 8%, import 7%, setup 1%, worker 1%)

```

npx playwright test tests/e2e/sharing.spec.js tests/e2e/list.spec.js tests/e2e/wireframes.spec.js (exit code 0)

```text
  ✓  19 [chromium] › tests\e2e\list.spec.js:476:3 › List screen › a list of 300 tasks renders the rows in view, and moves and drags reach rows past them (TEC-16) (29.7s)
  ✓  54 [chromium] › tests\e2e\wireframes.spec.js:155:1 › links and tabs inside a preview move between the screens, like the app (1.5s)

  54 passed (47.8s)
```

npx playwright test tests/e2e/zz-shots.spec.js (exit code 0)

```text
(node:27436) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
  ✓  4 [chromium] › tests\e2e\zz-shots.spec.js:110:7 › shot unshared 1280 light (3.6s)
  ✓  3 [chromium] › tests\e2e\zz-shots.spec.js:110:7 › shot unshared 390 light (5.5s)
  ✓  1 [chromium] › tests\e2e\zz-shots.spec.js:110:7 › shot shared 1280 light (5.9s)
  ✓  2 [chromium] › tests\e2e\zz-shots.spec.js:110:7 › shot shared 390 light (6.0s)
  ✓  5 [chromium] › tests\e2e\zz-shots.spec.js:110:7 › shot shared 390 dark (5.3s)
  ✓  8 [chromium] › tests\e2e\zz-shots.spec.js:110:7 › shot unshared 1280 dark (2.9s)
  ✓  6 [chromium] › tests\e2e\zz-shots.spec.js:110:7 › shot unshared 390 dark (3.4s)
  ✓  7 [chromium] › tests\e2e\zz-shots.spec.js:110:7 › shot shared 1280 dark (3.2s)

  8 passed (10.9s)
```

