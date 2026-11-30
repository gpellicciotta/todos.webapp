---
id: T0324
owner: "@codex"
session: codex-20261130-b2c85e
needs: []
branch: task/T0324-split-list-sharing-into-inviting-and-people-with
worktree: .plan/work/T0324-split-list-sharing-into-inviting-and-people-with
status: active
started_at: "2026-11-30T18:06:06Z"
ended_at: —
review: agent
preview: none
protocol: standard
usage:
  worker: {turns: 1, duration_s: 437.2, input: 112, output: 35845, cache_read: 5577476, cache_write: 130241}
work_duration: 448.6
contributors: "@claude"
---
# T0324: Split list sharing into inviting and people with access, and move Delete list into a Danger zone

## Goals
Split the list editor's Sharing section into two parts: Invite someone first, on a sunken card, then People with access.
List the owner first, then each person with a role drop-down and a Stop sharing button, replacing Remove.
Show "Not shared with anyone yet." when only the owner has access.
Move Delete list into a Danger zone section, with its note above the button, in both editors.
Leave pending invitations to T0325, which needs new service routes.
The design is in T0320's proposal page; see technical-spec.md.

## Task Execution Steps
- [x] **[Read]**      Read technical-spec.md, the proposal page's List editor screen, and sharing.js.
- [x] **[Implement]** Author failing unit and browser tests for the two sharing parts, Stop sharing, and the Danger zone.
- [x] **[Verify]**    Run the new tests and record their failure output in validation-proof.md.
- [ ] **[Implement]** Rebuild the Sharing section and the Danger zone, and move their draft styles into src/css.
- [ ] **[Verify]**    Run the affected unit tests, sharing.spec.js, list.spec.js, and wireframes.spec.js until they pass.
- [ ] **[Visual]**    Capture before and after screenshots in light and dark, at 390 and 1280 px.
- [ ] **[Doc]**       Update ui-design.md, the wireframe page, and CHANGELOG.md.
- [ ] **[Review]**    Obtain review approval of the finished work before completion.

## Execution Log
- [2026-11-30] **[Doc]**
  Companion task file scaffolded at task creation.

- [2026-11-30] **[Visual]**
  Captured before shots of the list editor, shared and unshared, light and dark, at 390 and 1280 px.

- [2026-11-30] **[Verify]**
  Red phase: 10 unit tests and 3 browser tests failed before the change; output is in validation-proof.md.

