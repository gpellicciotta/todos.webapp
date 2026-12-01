---
id: T0326
owner: "@codex"
session: codex-20261201-cba340
needs: []
branch: task/T0326-let-a-log-entry-comment-hold-up-to
worktree: .plan/work/T0326-let-a-log-entry-comment-hold-up-to
status: active
started_at: "2026-12-01T02:27:28Z"
ended_at: —
review: agent
preview: none
protocol: standard
usage:
  worker: {turns: 1, duration_s: 32.9, input: 28332, output: 826, cache_read: 214656, cache_write: 0}
work_duration: 43.1
---
# T0326: Let a log entry comment hold up to 500 characters over several lines

## Goals
Turn the Log form's Comment into a multi-line text area that holds up to 500 characters, keeping line breaks.
Raise the same limit from 100 to 500 in the store, the backup format, and the quick log.
Show comments with their line breaks in Status entries and History events.
Update TSK-21 in requirements.md and the specs that state 100 characters.
This needs todos.server T0321, which raises the service limit; until then the service would refuse longer comments.

## Task Execution Steps
- [ ] **[Read]**      Confirm todos.server accepts 500-character labels, then read technical-spec.md.
- [ ] **[Implement]** Author failing tests for 500 and 501 characters and for line breaks in the store, backup, and form.
- [ ] **[Verify]**    Run the new tests and record their failure output in validation-proof.md.
- [ ] **[Implement]** Raise the limits, make Comment a text area, and keep line breaks where comments show.
- [ ] **[Verify]**    Run the affected unit tests, task-editor.spec.js, and backup.spec.js until they pass.
- [ ] **[Visual]**    Capture before and after screenshots of the Log form and an entry with a long comment.
- [ ] **[Doc]**       Update requirements.md, ui-design.md, backup-format.md, and CHANGELOG.md.
- [ ] **[Review]**    Obtain review approval of the finished work before completion.

## Execution Log
- [2026-11-30] **[Doc]**
  Companion task file scaffolded at task creation.

- [2026-12-01] **[Read]**
  Server T0321 is complete, but release T0325 remains ready; version 5.1.0 and schema 0.23 are not yet deployed.

- [2026-12-01] **[Decided]**
  Build now: merging locally ships nothing. The webapp release carrying T0326 must wait until todos.server 5.1.0 with schema 0.23 is deployed.
  - Server T0325, the release and deploy, needs the owner's go-ahead.
  - Never push or release the webapp before that deploy.

