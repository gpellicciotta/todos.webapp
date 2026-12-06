---
id: T0387
owner: ~
needs: []
branch: —
worktree: —
status: suspended
started_at: —
ended_at: —
review: human
preview: human
protocol: standard
preview_status: pending
preview_requested_at: "2026-12-06T10:30:28Z"
work_duration: 0.5
---
# T0387: List every task to migrate to a Times or Time spent goal, from the 2026-12-04 backup

## Goals
Investigation only: list every task the service should migrate, from the backup at `{{project-root}}/cache/todos-backup-2026-12-04.json` in the primary checkout.
Amount goals whose entries only ever add 1 become Times goals; amount goals in minutes or hours become Time spent goals.
Start from the owner's candidates: the coffee count, Italian, Walking, and Sport 30 a day; confirm or drop each.
Write the list to `migration-list.md` in this task's folder: task, list, goal, recurrence, entry count, evidence, and proposal.
Completion check: the owner approves the list in review.

## Task Execution Steps
- [ ] **[Preview]**   Obtain preview approval of the task definition before work starts.
- [ ] **[Read]**      Read the backup format in docs/specs/backup-format.md and the backup file.
- [ ] **[Decide]**    Classify every amount goal: Times, Time spent, stays Amount, or unsure, with evidence.
- [ ] **[Doc]**       Write migration-list.md with one table per proposal and the unsure cases last.
- [ ] **[Review]**    Obtain review approval of the finished work before completion.

## Execution Log
- [2026-12-06] **[Doc]**
  Companion task file scaffolded at task creation.

- [2026-12-06] **[Preview]**
  Preview raised from none to human.

- [2026-12-06] **[Review]**
  Review raised from agent to human.

- [2026-12-06] **[Preview]**
  Preview requested (mode: human).

