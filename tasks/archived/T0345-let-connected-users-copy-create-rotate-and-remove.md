---
id: T0345
owner: "@codex"
session: codex-20261201-6f42a7
needs: []
branch: task/T0345-let-connected-users-copy-create-rotate-and-remove
worktree: .plan/work/T0345-let-connected-users-copy-create-rotate-and-remove
status: completed
started_at: "2026-12-02T07:17:17Z"
ended_at: "2026-12-02T08:38:16Z"
review: human
preview: none
protocol: standard
usage:
  worker: {turns: 4, duration_s: 1785.8, input: 245071, output: 28907, cache_read: 15669248, cache_write: 0}
work_duration: 1785.8
size_status: approved
size_estimate: 10 files, 55 lines
size_approved: 10 files, 55 lines
size_approved_by: "@gpellicciotta"
size_approved_at: "2026-12-02T06:59:05Z"
review_status: approved
review_round: 1
review_requested_at: "2026-12-02T07:18:35Z"
reviewed_by: "@gpellicciotta"
completion-commit: d7d60b573d0b3588337b0e59cbc592dcffd4b72b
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
- [x] **[Read]**      Read technical-spec.md, settings.js, list-editor.js, sharing.js, and the layout rules in visual-style-guide.md.
- [x] **[Implement]** Author failing unit and Playwright browser tests for Settings and list-editor calendar feeds.
- [x] **[Verify]**    Run the new tests and record their failure output in validation-proof.md.
- [x] **[Implement]** Build the calendar feed controls in Settings and the list editor using semantic tokens.
- [x] **[Verify]**    Run the affected unit tests, Playwright specs, and wireframes.spec.js until they pass.
- [x] **[Visual]**    Capture before and after screenshots in light and dark themes at 390 and 1280 px.
- [x] **[Doc]**       Update requirements.md, ui-design.md, ui-wireframes.html, and CHANGELOG.md.
- [x] **[Verify]**    Bump the service worker VERSION, update its hashes, and confirm npm run check:sw passes.
- [x] **[Review]**    Obtain review approval of the finished work before completion.

## Execution Log
- [2026-12-01] **[Doc]**
  Companion task file scaffolded at task creation.

- [2026-12-01] **[Review]**
  Review raised from agent to human.

- [2026-12-01] **[Blocked]**
  Server prerequisite T0328 is suspended before integration; its calendar feed API is absent from server main. Resume after T0328 integrates.

- [2026-12-02] **[Implement]**
  Updated module preloading and existing settings and list editor tests for the new controls.
  - Undeclared files: src/index.html, tests/unit/settings.test.js, tests/unit/list-editor.test.js.
  - Size note: Both surfaces and their regression checks must ship together.

- [2026-12-02] **[Visual]**
  Captured both screens before and after in light and dark at 390 and 1280 pixels; inspected Settings and list editor captures.
  - Captures: T0345-let-connected-users-copy-create-rotate-and-remove/.

- [2026-12-02] **[Visual]**
  Reviewed [before Settings](T0345-let-connected-users-copy-create-rotate-and-remove/before-settings-light-390.png), [after Settings](T0345-let-connected-users-copy-create-rotate-and-remove/after-settings-light-390.png), [before list](T0345-let-connected-users-copy-create-rotate-and-remove/before-list-dark-1280.png), and [after list](T0345-let-connected-users-copy-create-rotate-and-remove/after-list-dark-1280.png).

- [2026-12-02] **[Verify]**
  Passed 2,320 unit tests, 27 browser checks, ESLint, and service-worker verification. Markdown lint reported seven pre-existing reference issues.
  - Files touched: 10.
  - Lines touched: 55.
  - Reopenings: 0.

- [2026-12-02] **[Read]**
  Read the technical specification, settings, list editor, sharing, and layout rules.

- [2026-12-02] **[Implement]**
  Authored failing unit and browser tests for Settings and list editor calendar feeds.

- [2026-12-02] **[Verify]**
  Ran the new tests before implementation and recorded their failures in validation proof.

- [2026-12-02] **[Implement]**
  Built shared calendar feed controls in Settings and the list editor using semantic tokens.

- [2026-12-02] **[Verify]**
  Ran affected unit tests, Playwright specs, and wireframe checks successfully.

- [2026-12-02] **[Doc]**
  Updated requirements, UI design, wireframes, and changelog.

- [2026-12-02] **[Verify]**
  Bumped the service worker version, refreshed hashes, and passed the service worker check.

- [2026-12-02] **[Size]**
  Size approval requested for 10 files, 55 lines.
  - Excluded from size: scripts/sw-precache-hashes.json (mechanical).

- [2026-12-02] **[Review]**
  Human size approval is needed for ten counted files; the combined Settings and list editor change exceeds the typical eight-file line.

- [2026-12-02] **[Size]**
  Size approved by @gpellicciotta for 10 files, 55 lines.

- [2026-12-02] **[Review]**
  Round 1 requested (mode: human).

- [2026-12-02] **[Review]**
  Round 1 approved by @gpellicciotta.

- [2026-12-02] **[Verify]**
  Merged main into the reviewed branch and verified 2,368 unit tests, 27 browser checks, lint, service-worker hashes, and task validation.

- [2026-12-02] **[Complete]**
  Task completed successfully.

