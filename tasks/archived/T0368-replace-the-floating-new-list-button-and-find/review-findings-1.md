---
task: T0368
round: 1
verdict: rejected
blocking: 1
reviewer: "@gemini"
reviewed_at: 2026-12-04T08:26:50Z
reviewed_commit: "0b7a135"
base_commit: "b6471b4"
branch: task/T0368-replace-the-floating-new-list-button-and-find
session: antigravity-20261204-bec209
session_agent: antigravity
session_created_at: 2026-12-04T08:18:08Z
---
# Review Findings: Task T0368 (Round 1)

## Summary
The Search or add a list bar matches the T0367 wireframes, removes the floating New list button, the 12-list threshold, and Create list, and passes unit tests (`lists.test.js`, `lists-many-rows.test.js`: 53/53), ESLint, and the service-worker precache check.
Note: Playwright e2e specs could not be executed in this review environment because the harness sets `http_proxy=http://127.0.0.1:58866` without loopback bypass, causing Playwright's `webServer` health check on `127.0.0.1` to report every port as already used; e2e changes were verified by code inspection and the recorded proof/screenshots.

Rejected for one blocking defect in `src/js/views/lists.js`: when a colliding list is renamed or purged while its name remains in the field, the info line stays stuck on the stale duplicate error even after Add becomes enabled.

## Defects
1. **[Blocking]** Stale duplicate-name error stays on the info line after the collision clears (`src/js/views/lists.js:641-677`).
   - In `render()`, `renderBar()` writes the normal count/sort/shared summary to `find.infoText.textContent`, and then `judgeName()` runs.
   - When the typed name was previously refused (`verdict.key === key` and `verdict.reason !== ''`) and a store update clears the collision (e.g., renaming the colliding list or purging it from the Recycle bin while the text stays in the field), `judgeName()` first calls `showVerdict(verdict.reason)`, overwriting `find.infoText.textContent` with the old refusal reason.
   - Once `await refusal(name)` resolves to `''`, `showVerdict('')` enables Add and updates `emptyText` to `"No list matches. Add creates it."`, but `if (reason)` skips updating `find.infoText.textContent`.
   - Result: Add is enabled and the screen says `"No list matches. Add creates it."` while the info line still displays `"A list named \"...\" exists."` (or `"already exists in the recycle bin."`).

## Process Gaps
- **[Non-blocking]** `src/css/views.css:1296` keeps a stale comment referring to the removed floating New list button (`The shell pads the main column while the floating New list button shows, so the rows scroll clear of it.`).

## Required Rework
1. In `src/js/views/lists.js`, preserve the normal info-line summary computed by `renderBar()` and restore it in `showVerdict(reason)` when `reason === ''` (e.g., `find.infoText.textContent = reason || infoSummary;`), so clearing a name collision clears the stale error message from the info line.
2. Add a regression unit test in `tests/unit/lists.test.js` verifying that when a colliding list is renamed (or removed from the Recycle bin) while its name is in the field, Add becomes enabled and the info line returns to the match count instead of keeping the old duplicate message.
3. Re-run `node scripts/check-sw-version.mjs --update` (if `src/js/views/lists.js` hash changes), `npx eslint .`, and the completion-check unit and e2e suites.
