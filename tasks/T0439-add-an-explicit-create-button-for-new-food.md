---
id: T0439
owner: "@claude"
session: claude-20261211-572807
needs: []
branch: task/T0439-add-an-explicit-create-button-for-new-food
worktree: .plan/work/T0439-add-an-explicit-create-button-for-new-food
status: completed
started_at: "2026-12-11T12:12:52Z"
ended_at: "2026-12-11T15:02:05Z"
review: human
preview: none
protocol: standard
usage:
  worker: {turns: 2, duration_s: 2181.8, input: 200, output: 75355, cache_read: 14274415, cache_write: 366087}
review_status: approved
review_round: 2
review_requested_at: "2026-12-11T14:39:02Z"
work_duration: 2181.8
reviewed_by: "@gpellicciotta"
completion-commit: 533ea3ad1599a24a0379ab565917533007038239
---
# T0439: Add an explicit Create button for new food drafts on the new food route

## Goals
Update `src/js/views/foods.js` to follow Rules 2 and 3 in `docs/specs/ui-design.md`: secondary `Cancel` and primary `Create` on `#/foods/new` for a new food with its units, secondary `Cancel` and primary `Save` on coupled unit edits (`Unit name` and `kcal`), Enter/Escape handling, and "Discard changes?" on dirty panel close.

## Task Execution Steps
- [x] **[Implement]** Add failing unit and e2e tests for explicit Create on `#/foods/new`.
- [x] **[Verify]**    Run Foods tests and confirm the new tests fail before implementation.
- [x] **[Implement]** Add draft mode with Create button to `mountFoodEditor` in `src/js/views/foods.js`.
- [x] **[Verify]**    Run Foods unit and e2e tests at 390 and 1280 px with screenshots.
- [x] **[Doc]**       Update `docs/specs/ui-design.md` and `CHANGELOG.md`.
- [x] **[Review]**    Obtain review approval of the finished work before completion.

## Execution Log
- [2026-12-11] **[Doc]**
  Companion task file scaffolded at task creation.

- [2026-12-11] **[Review]**
  Review raised from agent to human.

- [2026-12-11] **[Verify]**
  Red phase: 5 new unit tests and 8 Foods e2e tests failed before implementation.

- [2026-12-11] **[Implement]**
  Added draft mode with Cancel and Create, unit Save and Cancel, Enter and Escape handling, and hasChanges for the Discard changes question.
  - Unit errors show only on the changed field.
  - Fixes Save moving away under the pointer on blur.

- [2026-12-11] **[Decide]**
  Decided: one Cancel and Save pair below the units covers all unit edits; Escape in a draft closes like the close button, asking when changed.

- [2026-12-11] **[Verify]**
  Foods unit and e2e tests pass at 390 and 1280 px, with screenshots in validation-proof.md.
  - Full unit suite: 2752 passed.
  - Affected e2e specs: 128 passed.

- [2026-12-11] **[Doc]**
  Updated ui-design.md Foods rules and audit rows, the foods wireframe Unit edit state, and CHANGELOG.md.

- [2026-12-11] **[Verify]**
  Size note: 589 counted lines exceed the typical line; tests add 251, and draft and unit commits share one editor's Rule 2 state.
  - Files touched: 7.
  - Lines touched: 589.
  - Reopenings: 0.

- [2026-12-11] **[Review]**
  Round 1 requested (mode: human).

- [2026-12-11] **[Review]**
  Round 1 rejected by @gpellicciotta: One Escape must cancel unit edits while the field still holds unsaved typing.
  - Findings: [review-findings-1.md](T0439-add-an-explicit-create-button-for-new-food/review-findings-1.md).

- [2026-12-11] **[Implement]**
  Round 1 rework: one Escape now cancels typed unit edits; unit inputs ignore events during redraw and once detached.
  - Cause: removing the focused input fired change.
  - That change wrote the typed value back.

- [2026-12-11] **[Verify]**
  Added one-Escape e2e at 390 and 1280 px and a unit test; both failed first, then passed.
  - Full unit suite: 2770 passed.
  - Foods e2e passed; 3 slow wireframe tests timed out.
  - Dark mode 390 px screenshot added.

- [2026-12-11] **[Verify]**
  Recorded rework outcomes; still above the typical line for the reason in the earlier size note.
  - Files touched: 7.
  - Lines touched: 656.
  - Reopenings: 0.

- [2026-12-11] **[Review]**
  Round 2 requested (mode: human).

- [2026-12-11] **[Review]**
  Round 2 approved by @gpellicciotta: One Escape now cancels typed unit edits; the draft Create flow holds.

- [2026-12-11] **[Complete]**
  Task completed successfully.

