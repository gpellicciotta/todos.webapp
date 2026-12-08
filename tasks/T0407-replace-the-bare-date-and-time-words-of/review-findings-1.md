---
task: T0407
round: 1
verdict: rejected
blocking: 1
reviewer: "@claude"
reviewed_at: 2026-12-08T17:10:16Z
reviewed_commit: "fef3da74"
base_commit: "8b70ea5"
branch: task/T0407-replace-the-bare-date-and-time-words-of
session: claude-20261208-3f3a9c
session_agent: claude-code
session_created_at: 2026-12-08T17:07:53Z
---
# Review Findings: Task T0407 (Round 1)

## Summary
The rewrite of `parseQuickAdd` meets nearly every goal and spec point. I ran the quick-add, add-bar, and list unit tests (109 passed) and eslint (clean).

Spot probes behaved as specified:
- Bare words such as `tomorrow 18:00 daily` stay in the description.
- `[Due : Tomorrow 9am]` is case-insensitive and tolerates spaces around the colon.
- Conflicting tags, an inverted `from`/`until`, and repeated tags stay text and warn.
- Repeat clauses work in any order.

One real defect remains: a `[repeat: ...]` tag reads inherited `Object.prototype` names as valid units. The fix is small.

## Defects
1. **Blocking.** `src/js/core/quick-add.js`, `readRecurrence`: the unit lookups `WORDS.rules[first]` and `WORDS.units[words[index]]` index plain frozen objects.
   - `Object.freeze` does not remove the inherited prototype keys, so `constructor` and `__proto__` resolve to truthy non-string values.
   - Probes with `now` fixed to 2026-12-08:
     - `x [repeat: constructor]` returns `recurrence: {interval: 1, ...}`, with a function as `unit` (it vanishes in JSON), and no warning.
     - `x [repeat: every 2 constructor]` behaves the same.
     - `x [repeat: __proto__]` returns `unit: {}`.
   - The spec says an unreadable tag stays in the description with a warning, and `unit` must be one of day, week, month, year.
   - Instead the tag is stripped from the description and a bogus recurrence is returned.
   - The unit tests have no `constructor` or `__proto__` case.

## Process Gaps
- The validation proof lists the Playwright e2e run under "Not run". The `all-tasks.spec.js` input was edited but not executed. This is acceptable since T0408 owns the end-to-end scenario, but the edited spec is unverified.
- The task's Declared Files name only `quick-add.js` and `quick-add.test.js`. The commit also edits `add-bar.test.js`, `list.test.js`, `all-tasks.spec.js`, and `CHANGELOG.md`. The edits are needed because the old bare-word inputs no longer parse, and the Execution Log mentions them.

## Required Rework
1. Make the word-table lookups in `readRecurrence` own-property only. Options:
   - Build `rules` and `units` with `Object.hasOwn` guards.
   - Use `Map`s.
   - Create the tables with `Object.create(null)`.
2. Check the other table lookups for the same hazard: `keywords`, which already goes through `isWord`, looks safe.
3. Add unit tests that `[repeat: constructor]`, `[repeat: every constructor]`, `[repeat: every 2 __proto__]`, and `[repeat: __proto__]` stay in the description, return `recurrence: null`, and add an `unreadable` warning.
4. Re-run `npx vitest run tests/unit/quick-add.test.js` in PowerShell and update `validation-proof.md`.
