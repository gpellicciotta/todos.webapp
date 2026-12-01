---
id: T0341
owner: "@codex"
session: codex-20261201-2fbe1a
needs: []
branch: task/T0341-close-the-quick-log-with-an-x-add
worktree: .plan/work/T0341-close-the-quick-log-with-an-x-add
status: suspended
started_at: "2026-12-01T09:16:43Z"
ended_at: —
review: human
preview: none
protocol: standard
---
# T0341: Close the quick log with an X, add Check and Log, drop More, and show entries on two lines with remove and Undo

## Goals
Close the quick log with an × at the top right of its card, in every state, instead of Cancel.
Drop + More: the quick log shows its goal's field and Comment; the task editor's Log form keeps every field.
Replace the Check checkbox with a Check & Log button beside Log, in both forms.
Show each entry on two lines, with its comment under its value, and replace Undo with × and an Undo toast.

## Task Execution Steps
- [ ] **[Read]**      Read technical-spec.md and the proposal screens it names.
- [ ] **[Implement]** Author failing unit and browser tests for the behavior in technical-spec.md.
- [ ] **[Verify]**    Run the new tests and record their failure output in validation-proof.md.
- [ ] **[Implement]** Build the change and move its proposal styles into src/css.
- [ ] **[Verify]**    Run the affected unit tests and browser specs, and wireframes.spec.js, until they pass.
- [ ] **[Visual]**    Capture before and after screenshots in light and dark, at 390 and 1280 px.
- [ ] **[Doc]**       Update the specs, the wireframe page, and CHANGELOG.md, as technical-spec.md lists.
- [ ] **[Verify]**    Bump the service worker VERSION, update its hashes, and confirm npm run check:sw passes.
- [ ] **[Review]**    Obtain review approval of the finished work before completion.

## Execution Log
- [2026-12-01] **[Doc]**
  Companion task file scaffolded at task creation.

- [2026-12-01] **[Review]**
  Review raised from agent to human.

- [2026-12-01] **[Implement]**
  Test cases: close in both states, comment visibility, checked submissions, deferred removal and Undo. Browser scenarios cover entry restoration and mobile alignment.

- [2026-12-01] **[Verify]**
  A preliminary quick-log regression failed because the close button is absent. Implementation and required browser verification remain incomplete; no code changes retained.

