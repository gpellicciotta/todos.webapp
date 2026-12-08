---
task: T0412
round: 1
verdict: rejected
blocking: 2
reviewer: "@gpellicciotta"
reviewed_at: 2026-12-08T11:58:03Z
---
# Review Findings: Task T0412 (Round 1)

Review by Claude at the owner's request.

## Summary
TL;DR: Selection, bulk actions, and the status and lists line work and match the wireframe, but the service worker VERSION was not bumped and Shift-click fails anywhere except on the 16 px box.

Checked live in the task worktree at 390 and 1280 px (`main` is unchanged since the branch point `a1d93110`), by pointer and keyboard:
- Down from the find field focuses the first checkbox; Space toggles and keeps focus on the same checkbox; Tab moves on; Select all shows the tri-state; a filter change drops hidden rows from the selection.
- Restore 2 and Delete 2 permanently share one line; Delete asks in place; Escape returns focus to the bulk bar; a selected row hides its own actions; no horizontal overflow at either width.
- The status line reads "To do · In: Home, Old plans", "Cancelled · In no list", and "+2 more" after three alphabetical names; a list in the bin carries the bin glyph and its tooltip.
- The build matches the Recycle bin wireframe, including its truncated details line at phone width, and the refreshed tutorial screenshots look right.
- `npx vitest run`: 2566 passed. `npx eslint .` exit 0. `bin-selection`, `bin-settings`, `help`, and `wireframes` e2e: 81 passed, 1 failed; the failure (`entry form keeps labels unbroken`) passed on rerun.

## Defects
1. **Blocking: the service worker VERSION is not bumped.** `node scripts/check-sw-version.mjs` exits 1: "precached files changed but VERSION is still 2026-12-08.4: css/views.css, js/store/bin.js, js/views/recycle-bin.js".
   `src/service-worker.js` and `scripts/sw-precache-hashes.json` are untouched, so installed apps would keep serving the old recycle bin. `validation-proof.md` never runs `npm run check:sw`.
   Bump `VERSION`, run `node scripts/check-sw-version.mjs --update`, and add the check to the proof. T0405 and T0406 also bump `VERSION` and the hashes; whichever lands last reconciles them.
2. **Blocking: Shift-click selects text instead of a range when it lands on the 44 px target around the box.** `select()` reads `event.shiftKey` from the click on the input, but Shift plus a click on the label outside the 16 px box never reaches it.
   Measured at 1280 px with five tasks: a plain click on the label selects the row (1 selected); Shift-click on the label of row 4 leaves "1 selected" and selects 278 characters of page text. Shift-click on the box itself selects the range (4 selected), which is the only case the e2e test covers.
   Make Shift work on the whole target, for example by handling the label's `mousedown` and setting `user-select: none` on `.bin-row__select`, and extend the e2e test to click the label area with Shift.

## Process Gaps
- At 390 px, a task with a list in the bin or with two or more lists shows "To do · In: …": the single `nowrap` line cuts every list name. The spec and wireframe accept this, but it hides what BIN-11 adds. Allowing the line to wrap to a second line would fix it (non-blocking; your call).
- `docs/specs/ui-design.md` gained a stray blank line after `### Stats` (non-blocking).
- The Execution Log repeats the Read, Doc, and Visual entries, and the size note appears twice (non-blocking).
- The completion check and the e2e port: `E2E_PORT=8761` was used because 8754 was busy; the run is still valid (non-blocking).
- The full vitest run and the quick-entry wireframe tests flaked under load, as on other branches; neither is caused by this task.

## Required Rework
1. Bump `VERSION`, refresh the hashes, run `check:sw`, and record it in `validation-proof.md`.
2. Fix Shift-click on the whole target and test it by clicking the label area with Shift at 390 and 1280 px.
3. Rerun the recycle bin unit and e2e tests, vitest, and eslint.
