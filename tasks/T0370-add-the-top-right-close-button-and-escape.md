---
id: T0370
owner: "@codex"
needs: []
branch: task/T0370-add-the-top-right-close-button-and-escape
worktree: .plan/work/T0370-add-the-top-right-close-button-and-escape
status: active
started_at: "2026-12-04T06:25:44Z"
ended_at: —
review: human
preview: none
protocol: standard
---
# T0370: Add the top-right close button and Escape exit to Settings, Help, Recycle bin, Inbox, and Sync log

## Goals
Build the top-right `.app__view` close button and `Escape` exit across all five utility views as T0369 approved them.
Settings, Help, Recycle bin, Inbox, and Sync log show the button; primary views including Foods do not.
Activating close or pressing `Escape` returns to the last primary view visited in the session, defaulting to `#/tasks`.
Update the `Escape` shortcut entry in [faq.md](../../docs/tutorial/faq.md) and assert layout alignment at 390 and 1280 px.
Completion check: `npx vitest run tests/unit/layout.test.js` and `npx playwright test tests/e2e/shell.spec.js tests/e2e/focus.spec.js` pass.
Size estimate: 8 files, 240 lines

## Task Execution Steps
- [ ] **[Read]**      Read the approved T0369 wireframes and rules, [app.js](../../src/js/app.js), [layout.js](../../src/js/ui/layout.js), and the five utility views.
- [ ] **[Implement]** Author failing unit and e2e tests for close buttons, primary-view return targets, and `Escape` precedence.
- [ ] **[Verify]**    Run the new tests and confirm they fail for the expected reason.
- [ ] **[Implement]** Render the `.app__view` close button on utility views and wire close and `Escape` navigation.
- [ ] **[Verify]**    Run unit and e2e suites, [geometry.js](../../tests/e2e/geometry.js) checks at 390 and 1280 px, lint, and service-worker check.
- [ ] **[Doc]**       Update [faq.md](../../docs/tutorial/faq.md), [ui-design.md](../../docs/specs/ui-design.md) if needed, and [CHANGELOG.md](../../CHANGELOG.md).
- [ ] **[Visual]**    Screenshot the five utility views before and after at 390 and 1280 px.
- [ ] **[Review]**    Obtain review approval of the finished work before completion.

## Execution Log
- [2026-12-04] **[Doc]**
  Companion task file scaffolded at task creation.

- [2026-12-04] **[Review]**
  Review raised from agent to human.

