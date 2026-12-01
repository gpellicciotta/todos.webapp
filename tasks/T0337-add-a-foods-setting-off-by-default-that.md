---
id: T0337
owner: "@codex"
needs: []
branch: task/T0337-add-a-foods-setting-off-by-default-that
worktree: .plan/work/T0337-add-a-foods-setting-off-by-default-that
status: active
started_at: "2026-12-01T09:18:53Z"
ended_at: —
review: human
preview: none
protocol: standard
---
# T0337: Add a Foods setting, off by default, that shows Foods in the sidebar and bottom bar instead of the account menu

## Goals
Add a Foods setting, off by default, that syncs across devices like Enter adds.
When on, Foods shows in the sidebar, under the lists, and in the phone bottom bar after Tasks and Lists.
The account menu no longer holds Foods; the Food catalogue screen keeps its title.
When off, the entries, the routes, and the quick log food picker hide, and the foods stay stored.
The design is foods-proposal.html in this task's folder; see technical-spec.md.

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

