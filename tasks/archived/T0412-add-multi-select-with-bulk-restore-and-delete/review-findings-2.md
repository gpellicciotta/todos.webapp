---
task: T0412
round: 2
verdict: rejected
blocking: 2
reviewer: "@gpellicciotta"
reviewed_at: 2026-12-08T17:31:36Z
---
# Review Findings: Task T0412 (Round 2)

Review by Claude at the owner's request.

## Summary
TL;DR: Round 1 is fixed, but the owner asks for two changes: align the Select all checkbox with the row checkboxes, and move Empty recycle bin into the view actions menu.

Checked live in the task worktree at 390 and 1280 px, by pointer and keyboard (`main` is one commit ahead; a trial merge conflicts only in `CHANGELOG.md`):
- The service worker `VERSION` is `2026-12-08.9` and `node scripts/check-sw-version.mjs` exits 0.
- Shift-click on the 44 px target selects a range and no page text, at both widths.
- The details line wraps to two lines at 390 px; no horizontal overflow, light or dark.
- `npx vitest run`: 2575 passed. `npx eslint .` exit 0. `bin-selection`, `bin-settings`, and `service-worker` e2e: 22 passed.

## Defects
1. **Blocking: the Select all checkbox is not in line with the row checkboxes.** Measured box centers: Select all at x 34 px (390 px) and 306 px (1280 px); row checkboxes at 42 px and 314 px, so every row box sits 8 px right of it.
   The row boxes are centered in a 44 px target that starts 4 px inside the list; the Select all label starts at the list edge with no such target.
   Give Select all the same 44 px target and one shared left edge, so its box center equals the row box center at both widths. Keep its tap target at least 44 px.
   Assert it with `expectCenterAligned` or an x comparison from [geometry.js](tests/e2e/geometry.js) at 390 and 1280 px, with and without a selection.
2. **Blocking: Empty recycle bin must be a view action in the three-dot menu, not a toolbar button.** The owner wants it hidden in the view actions menu, which the Recycle bin does not have yet.
   - Add the view actions button to the Recycle bin with `attachViewActions` and `attachMenu`, as `foods.js` does, named "Recycle bin actions". Its menu holds Empty recycle bin; the button and slot hide while the bin has no entries.
   - Choosing the item opens the same in-place question as today, with the count and Keep and Delete all; Keep or Escape closes it. Focus goes to Keep when it opens, and back to the menu button when it closes.
   - The toolbar shows only Restore {n} and Delete {n} permanently, for a filter or a selection (`BIN-9`, `BIN-10`); with neither it holds nothing and is hidden.
   - Update `docs/specs/ui-design.md`: the top bar text (line 165) and the "Lists, Recycle bin, Settings, and Sync log have no actions" decision (line 170), which must drop the Recycle bin. Add the menu to the Recycle bin section.
   - Update the Recycle bin wireframe: the top bar with the three-dot button, an open menu state, and the toolbar without Empty recycle bin. Keep `BIN-7` true (it still empties the bin after confirming) and reword it only if needed.
   - Update the unit and e2e tests that click Empty recycle bin (`tests/e2e/bin-settings.spec.js`, `tests/unit/recycle-bin.test.js`), and add pointer and keyboard checks of the menu at 390 and 1280 px, with the top bar button aligned beside the account button.
   - Bump the service worker `VERSION`, run `node scripts/check-sw-version.mjs --update`, and add the check to `validation-proof.md`.

## Process Gaps
- This task is already above the typical line (13 files, 662 lines measured against 8 and 380 estimated); the menu adds more. Record a size note, or split the menu into its own task if it crosses the large line (18 files or 1000 lines).
- Non-blocking: after a truncated list name a small gap precedes the comma ("s… , Zeta"), because the 12 rem inline-block keeps its width.
- Non-blocking: the type icons were missing from one 1280 px screenshot of the first probe run and never again in four reruns; treat it as a screenshot timing artifact unless it shows up for the owner.

## Required Rework
1. Align the Select all checkbox with the row checkboxes and assert it at 390 and 1280 px.
2. Move Empty recycle bin into a Recycle bin actions menu; update specs, wireframe, requirement, and tests.
3. Bump the service worker version and refresh the hashes.
4. Rerun the recycle bin unit and e2e tests, `bin-settings`, vitest, eslint, and `check:sw`, and record them in `validation-proof.md`.
