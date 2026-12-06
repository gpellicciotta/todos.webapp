---
task: T0381
round: 1
verdict: rejected
blocking: 2
reviewer: "@gemini"
reviewed_at: 2026-12-06T20:35:38Z
reviewed_commit: "7232b82"
base_commit: "68d9215"
branch: task/T0381-replace-the-status-log-form-with-an-add
session: antigravity-20261206-2df624
session_agent: antigravity
session_created_at: 2026-12-06T20:25:44Z
---
# Review Findings: Task T0381 (Round 1)

## Summary
**Verdict: Rejected (2 blocking defects).**
The Status Add entry box layout, period-titled header, focus management, Escape hierarchy, Times checkbox labels, optional Time spent, `When` popover presets, and geometry checks at 390 and 1280 px are solid, and all automated checks ran clean (`eslint`, `check-sw-version.mjs`, targeted Vitest suites, and 54 Playwright E2E tests). However, two functional defects block approval:
1. Comment-only entries on Reading (and unchecked Times) are enabled by the form UI and tested only against a mocked store, but unconditionally rejected by the real `store.logEntry` validation (`ValidationError: An entry needs a check, a time spent, or an amount.`).
2. Selecting the `Now` preset in `When` while viewing a past recurring period logs the entry into the past period instead of logging into the current period and switching Status to Today.

## Defects
1. **[Blocking] Comment-only entries on Reading (and unchecked Times) fail against the real store (`store.logEntry`) — human decision needed on schema conflict.**
   - **Locations:** `src/js/views/entry-form.js` (`parseEntry` lines 186–196, `hasRequiredValue` lines 588–601), `src/js/views/task-editor.js` (`openAddEntry` line 1696), `src/js/store/tasks.js` (`checkEntry` lines 940–942), `tests/unit/task-editor.test.js` (lines 1789–1806).
   - **Details:** T0381 requires *"Status allows an entry with only a comment on Amount and Reading tasks,"* and `docs/specs/ui-design.md` (lines 455, 999–1000) specifies comment-only entries on Reading (*"Reading submits no zero reading"*) and unchecked Times (*"An unchecked entry can record time or a comment without counting"*). In `entry-form.js`, `hasRequiredValue()` enables `Log` for comment-only Reading and unchecked Times entries, and `parseEntry()` emits `{ label }` with no `checked`, `amount`, or `time-spent-seconds`. The real `store.logEntry` calls `checkEntry()`, which rejects any entry missing all three fields with `ValidationError('entry', 'required', 'An entry needs a check, a time spent, or an amount.')`. The unit test passed only because `store.logEntry` is mocked (`vi.fn()`).
   - **Decision needed from a human:** Because `docs/specs/local-store.md` (lines 64, 282), `src/js/core/backup.js` (line 270), and `todos.server` (`ADR-0006` line 151, `rest-api-spec.md` lines 423 & 445) forbid a `log` event without `checked: true`, `time-spent-seconds`, or `amount`, Reading cannot store a comment-only entry without either:
     - **(A)** Amending ADR-0006 / `local-store.md` / `store/tasks.js` / `backup.js` / `todos.server` to accept label-only `log` events, or
     - **(B)** Deferring Reading and unchecked-Times comment-only entries (keeping `Log` disabled when only a comment is entered on those measures and updating T0381 / `ui-design.md` to scope comment-only to Amount via `amount: 0` for now).

2. **[Blocking] Selecting `Now` in `When` while viewing a past recurring period logs into the past period instead of Today.**
   - **Locations:** `src/js/views/entry-form.js` (lines 406–409, 636–641) and `src/js/views/task-editor.js` (`submitAddEntry` lines 1603–1641).
   - **Details:** On a past recurring period (e.g., `Mon 16 Nov`), opening `Add entry on Mon 16 Nov` defaults `When` to `Mon 16 Nov, 12:00` (`whenMode = 'custom'`). If the user explicitly chooses `Now` in the `When` popover, `entry-form.js` sets `whenMode = 'now'` and `whenIso = null` and calls `submit(nextEntry)` with no `meta.when`. `submitAddEntry` then falls into `else if (recurring && !shownIsCurrent && shownOccurrence)` (lines 1637–1639) and passes `{ occurrence: shownOccurrence.occurrence }`, silently logging into the past period (clamped to `due - 1`) instead of logging at `Now` in the current period and switching Status to Today (contrary to `docs/specs/ui-design.md` line 996).
   - In addition, `submitAddEntry` mutates `viewedOccurrence` (lines 1629–1631) before `await store.logEntry(...)` succeeds; if `store.logEntry` rejects, `viewedOccurrence` is left pointing at the other period.

## Process Gaps
- **Orphaned JSDoc block:** `src/js/views/task-editor.js` (lines 1556–1560) retains the removed `showLogForm` JSDoc directly above `closeAddEntry`.
- **Stale CSS selectors:** `src/css/views.css` (line 563) and `src/css/app-components.css` (line 745) still reference the removed `.task-editor__log` class.
- **One-off `When` before `start-time`:** In `submitAddEntry`, choosing a `When` timestamp before `occurrence['start-time']` on a one-off task (e.g., clicking `Yesterday` on a task created today) hits `refuseBeforeStart` in `store/tasks.js` (a `StoreError`), producing a generic save-failure toast instead of an inline `ValidationError` as recurring tasks do.
- **Missing store unit coverage for `logEntry(..., { time })`:** The new `customTime` clamping and validation paths in `src/js/store/tasks.js` lack dedicated unit tests in `tests/unit/store-tasks.test.js`.

## Required Rework
1. **Resolve the Reading / unchecked-Times comment-only contract** per the human decision above:
   - Either implement label-only `log` support end-to-end in the store/fold/backup (and coordinate with `todos.server` if required), or disable `Log` for comment-only Reading and unchecked Times entries and align `docs/specs/ui-design.md` accordingly.
   - Add an integration/real-store test (not mocked `store.logEntry`) verifying that every comment-only entry the UI enables actually persists through `store.logEntry` without throwing `ValidationError`.
2. **Fix `Now` selection from a past recurring period and `viewedOccurrence` mutation timing:**
   - When `When` is explicitly set to `Now` (`whenIso === null`) on a past recurring period, log into the current period (`now()`) and switch `viewedOccurrence` to `null` (Today), rather than forcing `opts = { occurrence: shownOccurrence.occurrence }`.
   - Update `viewedOccurrence` only after `await store.logEntry(...)` resolves.
   - Add unit coverage in `tests/unit/task-editor.test.js` for switching from a past period to `Now` and from the current period to `Yesterday` (including verifying `viewedOccurrence` stays unchanged on failure).
3. Clean up the orphaned `showLogForm` JSDoc in `src/js/views/task-editor.js` and re-run lint, unit tests, E2E tests, and `node scripts/check-sw-version.mjs` (updating the service worker hashes if shipped files change).
