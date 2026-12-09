---
id: T0387
owner: "@claude"
needs: []
branch: —
worktree: —
status: completed
started_at: "2026-12-06T13:09:51Z"
ended_at: "2026-12-06T13:34:12Z"
review: human
preview: human
protocol: standard
preview_status: approved
preview_requested_at: "2026-12-06T10:30:28Z"
work_duration: 0.5
previewed_by: "@gpellicciotta"
size_status: approved
size_approved: unestimated
size_approved_by: "@gpellicciotta"
size_approved_at: "2026-12-06T13:08:15Z"
review_status: approved
review_round: 1
review_requested_at: "2026-12-06T13:10:03Z"
reviewed_by: "@gpellicciotta"
completion-commit: 2a5ffc79c78592d8ead4e83627016a4a3b553459
---
# T0387: List every task to migrate to a Times or Time spent goal, from the 2026-12-04 backup

## Goals
Investigation only: list every task the service should migrate, from the backup at `{{project-root}}/cache/todos-backup-2026-12-04.json` in the primary checkout.
Amount goals whose entries only ever add 1 become Times goals; amount goals in minutes or hours become Time spent goals.
Start from the owner's candidates: the coffee count, Italian, Walking, and Sport 30 a day; confirm or drop each.
Write the list to `migration-list.md` in this task's folder: task, list, goal, recurrence, entry count, evidence, and proposal.
Completion check: the owner approves the list in review.

## Task Execution Steps
- [x] **[Preview]**   Obtain preview approval of the task definition before work starts.
- [x] **[Read]**      Read the backup format in docs/specs/backup-format.md and the backup file.
- [x] **[Decide]**    Classify every amount goal: Times, Time spent, stays Amount, or unsure, with evidence.
- [x] **[Doc]**       Write migration-list.md with one table per proposal and the unsure cases last.
- [x] **[Review]**    Obtain review approval of the finished work before completion.

## Execution Log
- [2026-12-06] **[Doc]**
  Companion task file scaffolded at task creation.

- [2026-12-06] **[Preview]**
  Preview raised from none to human.

- [2026-12-06] **[Review]**
  Review raised from agent to human.

- [2026-12-06] **[Preview]**
  Preview requested (mode: human).

- [2026-12-06] **[Size]**
  Size approved by @gpellicciotta for unestimated.

- [2026-12-06] **[Preview]**
  Preview approved by @gpellicciotta.

- [2026-12-06] **[Doc]**
  Wrote migration-list.md from the owner's decisions and the 2026-12-04 backup; no comments or notes copied.
  - Server migration: G&H and the sick-day task (todos.server T0334).
  - Owner goal changes: Koffies and four Italiano tasks.
  - Seven dropped tasks already ended; two need Cancel task.

- [2026-12-06] **[Review]**
  Round 1 requested (mode: human).

- [2026-12-06] **[Review]**
  Round 1 approved by @gpellicciotta.

- [2026-12-06] **[Decided]**
  Owner decided: G&H and the sick-day task migrate on the server; goal changes and two cancellations happen in the app.

- [2026-12-06] **[Complete]**
  Task completed successfully.

