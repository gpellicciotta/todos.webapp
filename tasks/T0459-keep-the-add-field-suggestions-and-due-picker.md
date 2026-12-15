---
id: T0459
owner: "@claude-code"
needs: []
branch: —
worktree: —
status: completed
started_at: "2026-12-14T23:51:48Z"
ended_at: "2026-12-15T00:00:26Z"
review: agent
preview: none
protocol: standard
review_status: approved
review_round: 1
review_requested_at: "2026-12-14T23:58:01Z"
reviewed_by: "@gemini"
review_session: antigravity-20261215-3a9870
completion-commit: eb10e3bec08284ebe67fe55ebb6b5a0c65e185f1
---
# T0459: Keep the add field suggestions and due picker open in a list view when the search runs

## Goals
In a list view, the popup of the add field closes 150 ms after typing pauses, before the user can click it.
This hits the list names, the `due:` and `repeat:` suggestions, and the due picker.
Keep the popup open while the search runs, until the user chooses, presses Escape, or leaves the field.

## Task Execution Steps
- [x] **[Implement]** Author a failing unit test and a failing list view browser test at 390 and 1280 px.
- [x] **[Verify]**    Run both tests and confirm that they fail because the popup closes.
- [x] **[Implement]** Let `setViewer` close the popups only when the role changes.
- [x] **[Verify]**    Run the unit suite, the add bar browser tests, and the linter.
- [x] **[Visual]**    Capture the list view popup before and after at 390 and 1280 px.
- [x] **[Doc]**       Update ui-design.md and CHANGELOG.md.
- [x] **[Review]**    Obtain review approval of the finished work before completion.

## Execution Log
- [2026-12-15] **[Doc]**
  Companion task file scaffolded at task creation.

- [2026-12-15] **[Decided]**
  Work happens in the worktree work/T0459-keep-the-add-field-suggestions-and-due-picker on branch task/T0459-keep-the-add-field-suggestions-and-due-picker, which keeps the primary checkout free for other sessions.

- [2026-12-15] **[Implement]**
  Fixed on branch task/T0459-keep-the-add-field-suggestions-and-due-picker, commit e285ae77, in worktree work/T0459-keep-the-add-field-suggestions-and-due-picker; reviewers read the work there.
  - Root cause: list renders call setViewer, which closed the popup.
  - Fix: setViewer returns early for an unchanged role.

- [2026-12-15] **[Verify]**
  Recorded red and green runs, lint, service worker check, and before and after screenshots in validation-proof.md.
  - Files touched: 4.
  - Lines touched: 73.
  - Reopenings: 0.

- [2026-12-15] **[Review]**
  Round 1 requested (mode: agent).

- [2026-12-15] **[Review]**
  Round 1 approved by @gemini: Approved.
  - Findings: [review-findings-1.md](T0459-keep-the-add-field-suggestions-and-due-picker/review-findings-1.md).

- [2026-12-15] **[Complete]**
  Task completed successfully.

