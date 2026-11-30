---
id: T0325
owner: "@codex"
session: codex-20261130-74b286
needs: []
branch: task/T0325-list-pending-sharing-invitations-in-the-list-editor
worktree: .plan/work/T0325-list-pending-sharing-invitations-in-the-list-editor
status: suspended
started_at: "2026-11-30T19:33:55Z"
ended_at: —
review: agent
preview: none
protocol: standard
---
# T0325: List pending sharing invitations in the list editor, with Cancel invitation, once the service supports it

## Goals
Add a Pending invitations part under People with access in the list editor's Sharing section, for the list owner.
Show each open invitation's email, role, and sending day, with a Cancel invitation button.
Show "No pending invitations." when there are none.
A sent invitation appears there at once, and moves to People with access when accepted.
This needs service routes to list and cancel a list's open sharing requests; todos.server has neither today.
The design is in T0320's proposal page; see technical-spec.md.

## Task Execution Steps
- [x] **[Read]**      Confirm the service routes exist, then read technical-spec.md and the proposal page's List editor screen.
- [ ] **[Implement]** Author failing unit and browser tests for listing, adding, and cancelling pending invitations.
- [ ] **[Verify]**    Run the new tests and record their failure output in validation-proof.md.
- [ ] **[Implement]** Build the Pending invitations part in sharing.js against the new routes and the fake service.
- [ ] **[Verify]**    Run the affected unit tests, sharing.spec.js, the contract tests, and wireframes.spec.js until they pass.
- [ ] **[Visual]**    Capture before and after screenshots in light and dark, at 390 and 1280 px.
- [ ] **[Doc]**       Update ui-design.md, the wireframe page, and CHANGELOG.md.
- [ ] **[Review]**    Obtain review approval of the finished work before completion.

## Execution Log
- [2026-11-30] **[Doc]**
  Companion task file scaffolded at task creation.

- [2026-11-30] **[Verify]**
  Unit tests passed (17 tests); sharing and wireframe browser tests passed (33 tests). Contract and visual verification remain incomplete.

- [2026-11-30] **[Blocked]**
  Contract harness recursively deletes its temporary directory outside the workspace; safe execution requires adapting the harness. Visual evidence and remaining coverage are incomplete.

