---
id: T0353
owner: "@claude-code"
needs: []
branch: —
worktree: —
status: completed
started_at: "2026-12-03T07:20:12Z"
ended_at: "2026-12-03T07:40:31Z"
review: agent
preview: none
protocol: standard
review_status: approved
review_round: 2
review_requested_at: "2026-12-03T07:36:50Z"
review_session: antigravity-20261203-1bb3b6
reviewed_by: "@gemini"
completion-commit: 8ec3ea6825e62a1b508ee7fd76c31cc8812628bb
---
# T0353: Read goal units from the task rules, trimmed, so synced kcal goals show their unit and Food picker

## Goals
Show the goal unit of every occurrence from the task's current rules, trimmed, as the server spec requires.
Synced amount goals then show their unit in rows, the editor, and history, and kcal goals show the Food picker.
Occurrence records keep their stored fields; only readers change.
The behavior and test plan are in [technical-spec.md](T0353-read-goal-units-from-the-task-rules-trimmed/technical-spec.md).

## Task Execution Steps
- [x] **[Read]**      Read progress.js, task-list.js, task-editor.js, task-history.js, and the server data model spec.
- [x] **[Visual]**    Capture before screenshots of a synced kcal row and quick log at 390 and 1280 px.
- [x] **[Implement]** Write unit tests for progressOf with rules and for trimmed units.
- [x] **[Implement]** Write the e2e scenario with a synced kcal task whose occurrence has no unit.
- [x] **[Verify]**    Run the new tests and record their failure output.
- [x] **[Implement]** Pass task rules to progressOf in the list, editor, and history, and trim units.
- [x] **[Doc]**       Update ui-design.md, the implementor FAQ, and CHANGELOG.md.
- [x] **[Verify]**    Run unit, affected e2e, and lint suites; capture after screenshots at 390 and 1280 px.
- [x] **[Review]**    Obtain review approval of the finished work before completion.

## Execution Log
- [2026-12-03] **[Doc]**
  Companion task file scaffolded at task creation.

- [2026-12-03] **[Implement]**
  Passed the task rules to progressOf in the list, editor, and history; progressOf trims the unit and prefers the rules.

- [2026-12-03] **[Verify]**
  Unit suite, new and affected e2e specs, and lint pass; screenshots show kcal and the Food picker.
  - Size note: 9 counted files, one small fix across readers.
  - Files touched: 9.
  - Lines touched: 128.
  - Reopenings: 0.

- [2026-12-03] **[Review]**
  Round 1 requested (mode: agent).

- [2026-12-03] **[Review]**
  Round 1 approved by @gemini: Approved.
  - Findings: [review-findings-1.md](T0353-read-goal-units-from-the-task-rules-trimmed/review-findings-1.md).

- [2026-12-03] **[Implement]**
  Trimmed the stored unit in the editor's unit field and goal line, after a round 1 review observation.
  - Files touched: 10.
  - Lines touched: 151.
  - Reopenings: 0.

- [2026-12-03] **[Review]**
  Round 2 requested (mode: agent); the work changed after the round 1 approval of commit 4b9e28b.

- [2026-12-03] **[Review]**
  Round 2 approved by @gemini: Approved.
  - Findings: [review-findings-2.md](T0353-read-goal-units-from-the-task-rules-trimmed/review-findings-2.md).

- [2026-12-03] **[Complete]**
  Synced goals read their trimmed unit from the task rules, so kcal goals show the unit and the Food picker.

