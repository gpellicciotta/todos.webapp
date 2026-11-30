---
id: T0324
owner: "@codex"
session: codex-20261130-b2c85e
needs: []
branch: task/T0324-split-list-sharing-into-inviting-and-people-with
worktree: .plan/work/T0324-split-list-sharing-into-inviting-and-people-with
status: completed
started_at: "2026-11-30T18:06:06Z"
ended_at: "2026-11-30T19:33:36Z"
review: agent
preview: none
protocol: standard
usage:
  worker: {turns: 3, duration_s: 677.7, input: 64024, output: 40586, cache_read: 8033796, cache_write: 130241}
  review: {turns: 1, duration_s: 84.0, input: 28193, output: 1412, cache_read: 384256, cache_write: 0}
work_duration: 5249.9
contributors: "@claude"
review_status: approved
review_round: 1
review_requested_at: "2026-11-30T19:32:08Z"
reviewed_by: "@codex"
review_session: codex-20261130-b32827
completion-commit: 8a6e467e003c3aed24a45e04a297a8436a977009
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
- [x] **[Implement]** Rebuild the Sharing section and the Danger zone, and move their draft styles into src/css.
- [x] **[Verify]**    Run the affected unit tests, sharing.spec.js, list.spec.js, and wireframes.spec.js until they pass.
- [x] **[Visual]**    Capture before and after screenshots in light and dark, at 390 and 1280 px.
- [x] **[Doc]**       Update ui-design.md, the wireframe page, and CHANGELOG.md.
- [x] **[Review]**    Obtain review approval of the finished work before completion.

## Execution Log
- [2026-11-30] **[Doc]**
  Companion task file scaffolded at task creation.

- [2026-11-30] **[Visual]**
  Captured before shots of the list editor, shared and unshared, light and dark, at 390 and 1280 px.

- [2026-11-30] **[Verify]**
  Red phase: 10 unit tests and 3 browser tests failed before the change; output is in validation-proof.md.

- [2026-11-30] **[Verify]**
  Unit tests passed 36; browser suites passed 54; screenshot checks passed 8. ESLint passed. Markdown lint reported existing changelog issues and HTTP 429.

- [2026-11-30] **[Visual]**
  Captured shared and unshared list editors before and after, in light and dark at 390 and 1280 pixels.
  - [After shared phone](T0324-split-list-sharing-into-inviting-and-people-with/after-list-editor-shared-390-dark.png).
  - [After unshared desktop](T0324-split-list-sharing-into-inviting-and-people-with/after-list-editor-unshared-1280-light.png).
  - [Before shared phone](T0324-split-list-sharing-into-inviting-and-people-with/before-list-editor-shared-390-dark.png).
  - [Before unshared desktop](T0324-split-list-sharing-into-inviting-and-people-with/before-list-editor-unshared-1280-light.png).

- [2026-11-30] **[Implement]**
  Rebuilt the sharing controls and moved list deletion into the final Danger zone.

- [2026-11-30] **[Doc]**
  Updated the design specification, wireframe, and changelog.

- [2026-11-30] **[Verify]**
  Recorded command output in validation-proof.md; screenshot checks found no console or network errors.

- [2026-11-30] **[Review]**
  Round 1 requested (mode: agent).

- [2026-11-30] **[Review]**
  Round 1 approved by @codex: [Decided]** Approved.
  - Findings: [review-findings-1.md](T0324-split-list-sharing-into-inviting-and-people-with/review-findings-1.md).

- [2026-11-30] **[Complete]**
  Task completed successfully.

