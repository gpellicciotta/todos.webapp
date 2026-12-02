---
task: T0342
round: 1
verdict: rejected
blocking: 2
reviewer: "@gemini"
reviewed_at: 2026-12-01T15:18:43Z
reviewed_commit: "8e29f5d"
base_commit: "3afbc72"
branch: task/T0342-move-the-focus-to-the-first-field-of
session: antigravity-20261201-23a912
session_agent: antigravity
session_created_at: 2026-12-01T15:10:27Z
---
# Review Findings: Task T0342 (Round 1)

## Summary
Rejected with 2 blocking defects. The fixes for `Add note` (`src/js/views/notes.js`) and food creation from search (`src/js/views/foods.js`) work and pass lint, service worker hash verification, all 2,276 unit tests, and the 44 Playwright browser tests run. However, independent browser verification of all `src/js/views/` controls found two controls that still lose focus when activated: `Create list` from Lists search (`src/js/views/lists.js` via `src/js/app.js`, falsely marked as already met in `validation-proof.md`) and `+ More` in Quick Log (`src/js/views/quick-log.js`, omitted from the audit).

## Defects
1. **[Blocking] `Create list` from Lists search moves focus to `<main>` instead of the list editor (wrong behavior + false audit evidence).**
   - `validation-proof.md` records `Lists | Create list from search | Name in list editor | Yes`, claiming the rule is already met.
   - In Chromium at both 390 px and 1280 px, clicking `Create list "Garden"` on `#/lists` navigates from `viewKey: "lists"` to `#/lists/:listId/edit` (`viewKey: "list/<listId>"`). In `src/js/app.js:280-288`, `editorPanel.update(route)` mounts `mountListEditor` (which focuses `name.control`), then `await screen.controller?.idle?.()` finishes `mountList`, and `app.js:285-287` calls `shell.main.focus({ preventScroll: true })` because `shownViewKey !== route.viewKey`.
   - Observed `document.activeElement` after clicking `Create list "Garden"` at both 390 px and 1280 px: `<main id="main" class="app__main">`.
2. **[Blocking] Quick Log `+ More` button hides itself without moving focus, dropping focus to `document.body` (unmet goal + audit omission).**
   - `src/js/views/quick-log.js:30, 175, 390-396` defines a `+ More` button (`STRINGS.more = '+ More'`) that reveals the remaining form fields (`Amount`, `Check`, `Label` for time goals; `Hours`/`Minutes`, `Check`, `Label` for amount/reading goals) and hides itself (`more.hidden = true`) without focusing the first newly revealed field.
   - Observed `document.activeElement` in Chromium after clicking `+ More` for both time and amount goals: `<body>`.
   - `quick-log.js` (`+ More`) was omitted from the `src/js/views/` audit table in `validation-proof.md`.

## Process Gaps
- In `validation-proof.md`, the audit row `List editor | Create | No new editable field; returns to list | Yes` inaccurately says `Create` returns to the list; in `src/js/views/list-editor.js:285-324`, `Create` stays in the list editor, hides `Create`, and reveals Details, Sharing, and Danger zone (non-blocking, since `Create` is a draft submission control rather than an `Add`/`+`/`New` control).

## Required Rework
1. **Fix focus on `Create list` from Lists search (`src/js/app.js`, and `src/js/views/list-editor.js` if needed):**
   - Prevent `src/js/app.js:285-287` from calling `shell.main.focus({ preventScroll: true })` when opening an editor route (`route.editor`), so `mountListEditor` keeps focus on the list editor's target field (`Name`, or `Description` if aligning with first-empty-field behavior — keep `validation-proof.md` and `docs/specs/ui-design.md` consistent with the chosen field).
   - Add unit and Playwright tests (at 390 px and 1280 px) asserting the focused field after clicking `Create list "..."` in Lists.
2. **Fix focus on Quick Log `+ More` (`src/js/views/quick-log.js`):**
   - After revealing the hidden fields and hiding `more`, focus the first newly revealed field (`own === 'time' ? amount.control : hours.control`).
   - Add unit tests in `tests/unit/quick-log.test.js` (covering both time and amount/reading goals) and Playwright tests at 390 px and 1280 px asserting the focus target after clicking `+ More`.
3. **Update audit, docs, and service worker precache hashes:**
   - Update the audit table and test proof in `validation-proof.md` (including `quick-log.js` `+ More`, corrected status for `Lists | Create list from search`, and accurate description for `List editor | Create`).
   - Update `docs/specs/ui-design.md` and `CHANGELOG.md` for the additional focus fixes.
   - Bump `VERSION` in `src/service-worker.js`, run `node scripts/check-sw-version.mjs --update`, and re-verify `npm run lint`, `npm run check:sw`, `npx vitest run`, and the affected Playwright specs.
