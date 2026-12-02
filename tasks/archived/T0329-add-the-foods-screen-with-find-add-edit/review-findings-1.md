---
task: T0329
round: 1
verdict: rejected
blocking: 1
reviewer: "@claude"
reviewed_at: 2026-12-01T01:01:20Z
reviewed_commit: "8555bc5"
base_commit: "3d6bc82"
branch: task/T0329-add-the-foods-screen-with-find-add-edit
session: claude-20261201-165c24
session_agent: claude-code
session_created_at: 2026-12-01T00:57:39Z
---
# Review Findings: Task T0329 (Round 1)

## Summary
Rejected for one blocking defect: adding the Foods menu item broke two existing e2e tests in `tests/e2e/shell.spec.js`.

Otherwise the feature meets the goals and technical spec:
- Routes `#/foods`, `#/foods/new`, and `#/foods/{{food-id}}` work, with `food-new` matched before `food`.
- The list sorts by name, finds with `findFoods`, announces the count politely, shows the empty state, and badges invalid foods.
- The editor validates by field, flags duplicates with a link, refuses removing the last unit, and closes on Cancel and Escape.
- Delete shows an Undo toast that calls `restoreFood` with the same ID.
- The menu item sits between Recycle bin and Settings and is marked current on Foods routes.
- Shell title, service worker precache, modulepreload, and changelog are updated.

Reviewer runs on `8555bc5`:
- `npm test`: 79 files, 2233 tests passed.
- `npm run lint`: exit 0.
- `$env:E2E_PORT='8791'; npx playwright test tests/e2e/foods.spec.js tests/e2e/shell.spec.js tests/e2e/help.spec.js tests/e2e/behaviors.spec.js tests/e2e/gallery-chrome.spec.js`: 68 passed, 2 failed (exit 1).

The worker's validation proof is accurate for the commands it ran. The proof ran only `foods.spec.js`, so it missed the regression.

## Defects
1. **[Blocking]** Two existing e2e tests in `tests/e2e/shell.spec.js` fail because they expect the old four-item menu.
   - `shell.spec.js:567` (test at line 547, "a connected account shows its initials and name, and Connected in the panel") expects `['Connected', 'Recycle bin', 'Settings', 'Help']`.
   - `shell.spec.js:584` (test at line 571, "an expired session shows a banner with Sign in that opens Settings at the Connection section") expects `['Sign in needed', 'Recycle bin', 'Settings', 'Help']`.
   - Playwright reports that the locator resolved to 5 menu items: the new Foods item is now in the menu.
   - The commit already updated the matching unit tests in `user-menu.test.js` and `layout.test.js`, but not these e2e tests.

## Process Gaps
Non-blocking:
- Stale doc comments still list the menu without Foods: `src/js/ui/layout.js:11`, `src/js/ui/layout.js:104`, `src/js/ui/user-menu.js:4`, and `src/js/ui/user-menu.js:7`.
- Unit coverage gaps against the Tests section:
  - "lists foods by name" has no sort-order check.
  - The invalid-food warning badge, the unknown food ID path, and focus on the first error have no tests.
- The e2e spec never checks that the food leaves the list after Delete, before Undo.
- Focus order: if the name is a duplicate and a unit field also has an error, `errors.name` is added last, so focus goes to the unit field instead of Name (`src/js/views/foods.js`, submit handler).
- Each error `<span>` sits inside its `<label>`, so error text becomes part of the field's accessible name. Using `aria-describedby` would be cleaner.
- Rows put the name and units summary on two lines. `ui-design.md` says "one truncated line"; the technical spec allows a one-line summary.
- The empty state also shows the find field and "0 foods". The wireframe's empty state shows only the empty-state block.
- The failing-test evidence covers only `foods-view.test.js`. There is no failure output for the router and menu test changes.
- `src/css/views.css:1432`: the new rules have no blank line after the previous rule block.

## Required Rework
1. Add `'Foods'` between `'Recycle bin'` and `'Settings'` in the expected arrays at `tests/e2e/shell.spec.js:567` and `:584`.
2. Re-run the e2e specs that check user-menu contents (at least `shell.spec.js` and `foods.spec.js`, or the full default Playwright suite). Record their passing output in validation-proof.md.
