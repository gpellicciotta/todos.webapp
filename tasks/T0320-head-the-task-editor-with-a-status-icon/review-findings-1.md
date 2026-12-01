---
task: T0320
round: 1
verdict: approved
blocking: 0
reviewer: "@claude"
reviewed_at: 2026-12-01T00:08:33Z
reviewed_commit: "8973aad"
base_commit: "7b35938"
branch: task/T0320-head-the-task-editor-with-a-status-icon
session: claude-20261201-430034
session_agent: claude-code
session_created_at: 2026-12-01T00:05:12Z
---
# Review Findings: Task T0320 (Round 1)

## Summary
Approved. Commit 8973aad meets every goal and the completion check passes.

- Heading: the row's status icon precedes the medium-weight description, with muted status words under it.
  Upcoming tasks show the upcoming icon and "Upcoming", matching the row.
- Status tab: the status line is gone, and the tab now starts with the window line.
- Tab strip: a sunken band stays pinned while the tab scrolls, with a surface-colored selected tab.
  Panels start `--space-3` under it, and the CSS matches the proposal's `PROPOSED_CSS`.
- Day names: the new shared `src/js/views/editor-day.js` names days in the task timezone, with exact-time tooltips.
  It covers entries, window lines, notes, Configuration's start text, History details, occurrences, and events.
  Its unit test covers midnight in Brussels and a DST change.
- The offline shell adds the new module to `service-worker.js`, the precache hashes, and `index.html`.
- Docs: `ui-design.md`, the wireframes, the style gallery, and `CHANGELOG.md` are updated.

Verification I ran in the worktree:
- `npx vitest run`: 77 files, 2211 tests passed.
- `npx playwright test tests/e2e/task-editor.spec.js tests/e2e/wireframes.spec.js`: 48 passed.
- `npx eslint` on the changed JS and test files: clean.

## Defects
None.

## Process Gaps
Non-blocking:
1. Note actions lose unique accessible names.
   `src/js/views/notes.js:286,339,343` build labels from the day name.
   Two notes from the same day both read "More actions for your note of Today".
   The name is also capitalized mid-sentence, against the spec's lowercase rule.
2. `occurrenceLabel` (`src/js/views/task-history.js:67`) gives "from Yesterday", capitalized mid-sentence.
   A one-day occurrence reads "Yesterday – Yesterday"; `ui-design.md` now documents that form.
3. Hard-coded copy skips the `STRINGS` tables: `'Upcoming'` at `task-editor.js:1310` and `'Starts '` at `task-editor.js:1565`.
4. `dayFormat` in `src/js/views/task-history.js:76` has no callers left.
5. `tests/unit/design-system.test.js` now expects a sticky-position conformance warning instead of none.
   The spec asks for sticky positioning, so this is justified.
   It still deserves a `**[Decided]**` log entry, not just an `[Implement]` note.
6. The app screenshots show only the Status tab of a task with no dates.
   They give no visual proof of day names or tooltips in the app.
   The e2e note-time check and the gallery screenshots partly cover this.
7. The focus fallback still moves focus to the status line, which now sits in the heading.
   The focused element holds the description but not the status words.
8. The heading icon offset uses `--space-1`, not the proposal's computed line-height offset.

## Required Rework
None.
