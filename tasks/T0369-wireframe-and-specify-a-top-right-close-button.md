---
id: T0369
owner: "@codex"
needs: []
branch: task/T0369-wireframe-and-specify-a-top-right-close-button
worktree: .plan/work/T0369-wireframe-and-specify-a-top-right-close-button
status: active
started_at: "2026-12-03T23:23:15Z"
ended_at: —
review: human
preview: none
protocol: standard
---
# T0369: Wireframe and specify a top-right close button and Escape exit for the five utility views

## Goals
Wireframe and specify a top-right close button inside `.app__view` for the five utility views; implement nothing in the app.
Cover Settings, Help, Recycle bin, Inbox, and Sync log, leaving primary navigation views like Foods unchanged.
Closing or pressing `Escape` returns to the last visited primary view, falling back to All tasks.
Update [requirements.md](../../docs/requirements.md), [ui-design.md](../../docs/specs/ui-design.md), and [visual-style-guide.md](../../docs/specs/visual-style-guide.md); T0370 builds the app behavior.
Completion check: `npx vitest run tests/unit/wireframes.test.js` and `npx playwright test tests/e2e/wireframes.spec.js` pass.
Size estimate: 8 files, 200 lines

## Task Execution Steps
- [ ] **[Read]**      Read utility view rules in [ui-design.md](../../docs/specs/ui-design.md), [visual-style-guide.md](../../docs/specs/visual-style-guide.md), and [ui-wireframes.html](../../docs/design/ui-wireframes.html).
- [ ] **[Implement]** Author failing wireframe unit and e2e tests for the five utility view close buttons.
- [ ] **[Verify]**    Run the wireframe tests and confirm they fail for the expected reason.
- [ ] **[Implement]** Draw and style the top-right `.app__view` close button on all five utility wireframes.
- [ ] **[Doc]**       Update [requirements.md](../../docs/requirements.md), [ui-design.md](../../docs/specs/ui-design.md), [visual-style-guide.md](../../docs/specs/visual-style-guide.md), and [CHANGELOG.md](../../CHANGELOG.md).
- [ ] **[Verify]**    Run wireframe unit and e2e tests, geometry checks, lint, and the service-worker check.
- [ ] **[Visual]**    Screenshot the five changed utility wireframes at 390 and 1280 px in light and dark.
- [ ] **[Review]**    Obtain review approval of the finished work before completion.

## Execution Log
- [2026-12-04] **[Doc]**
  Companion task file scaffolded at task creation.

- [2026-12-04] **[Review]**
  Review raised from agent to human.

