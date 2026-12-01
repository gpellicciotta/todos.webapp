---
id: T0345
owner: "@codex"
session: codex-20261201-6f42a7
needs: []
branch: task/T0345-let-connected-users-copy-create-rotate-and-remove
worktree: .plan/work/T0345-let-connected-users-copy-create-rotate-and-remove
status: active
started_at: "2026-12-01T23:33:53Z"
ended_at: —
review: human
preview: none
protocol: standard
usage:
  worker: {turns: 1, duration_s: 57.0, input: 35053, output: 1599, cache_read: 304256, cache_write: 0}
work_duration: 68.7
---
# T0345: Let connected users copy, create, rotate, and remove private calendar feed links in Settings and the list editor

## Goals
Let connected users subscribe to their tasks or to an individual list from any calendar app.
Add a Calendar feed section in Settings for all tasks, and in the list editor for a saved list.
Keep the feed address re-copyable anytime, with actions to create, copy, reset, and remove the link.
Show a Connect prompt in local mode and disable mutations while offline, matching list sharing.
Depends on todos.server task T0328, which adds `/api/calendar-feeds` and the `.ics` feed endpoint.
UI behavior, layout checks, declared files, and tests live in [technical-spec.md](T0345-let-connected-users-copy-create-rotate-and-remove/technical-spec.md).

## Task Execution Steps
- [ ] **[Read]**      Read technical-spec.md, settings.js, list-editor.js, sharing.js, and the layout rules in visual-style-guide.md.
- [ ] **[Implement]** Author failing unit and Playwright browser tests for Settings and list-editor calendar feeds.
- [ ] **[Verify]**    Run the new tests and record their failure output in validation-proof.md.
- [ ] **[Implement]** Build the calendar feed controls in Settings and the list editor using semantic tokens.
- [ ] **[Verify]**    Run the affected unit tests, Playwright specs, and wireframes.spec.js until they pass.
- [ ] **[Visual]**    Capture before and after screenshots in light and dark themes at 390 and 1280 px.
- [ ] **[Doc]**       Update requirements.md, ui-design.md, ui-wireframes.html, and CHANGELOG.md.
- [ ] **[Verify]**    Bump the service worker VERSION, update its hashes, and confirm npm run check:sw passes.
- [ ] **[Review]**    Obtain review approval of the finished work before completion.

## Execution Log
- [2026-12-01] **[Doc]**
  Companion task file scaffolded at task creation.

- [2026-12-01] **[Review]**
  Review raised from agent to human.

- [2026-12-01] **[Blocked]**
  Server prerequisite T0328 is suspended before integration; its calendar feed API is absent from server main. Resume after T0328 integrates.

