---
id: T0380
owner: "@gemini"
needs: []
branch: task/T0380-add-period-navigation-to-the-status-tab-showing
worktree: .plan/work/T0380-add-period-navigation-to-the-status-tab-showing
status: active
started_at: "2026-12-06T18:25:28Z"
ended_at: —
review: human
preview: none
protocol: standard
---
# T0380: Add period navigation to the Status tab, showing each period's progress and entries with Remove and Select

## Goals
Build the Status tab's period navigation that T0375 specified.
‹, ›, and Today move between periods; each period shows its progress, verdict, and entries.
Entries offer Remove, and Select removes several at once; the Total line goes.
Read past periods from the service while connected and from the local stores in local mode.
Completion check: `npx vitest run tests/unit/task-editor.test.js` and `npx playwright test tests/e2e/task-editor.spec.js` pass.
Size estimate: 7 files, 400 lines

## Task Execution Steps
- [ ] **[Read]**      Read the approved T0375 Status rules and wireframes, task-editor.js, task-history.js, and the history data path.
- [ ] **[Implement]** Author failing unit tests and e2e scenarios for moving between periods, past progress, and Remove selected.
- [ ] **[Verify]**    Run the new tests and confirm they fail for the expected reason.
- [ ] **[Implement]** Build period navigation, past entries, and Select on the Status tab.
- [ ] **[Verify]**    Run unit and e2e suites, geometry checks at 390 and 1280 px, lint, and the service-worker check.
- [ ] **[Doc]**       Update module headers, ui-design.md where the spec left gaps, and CHANGELOG.md.
- [ ] **[Visual]**    Screenshot the changed screens before and after at 390 and 1280 px in light and dark.
- [ ] **[Review]**    Obtain review approval of the finished work before completion.

## Execution Log
- [2026-12-06] **[Doc]**
  Companion task file scaffolded at task creation.

- [2026-12-06] **[Review]**
  Review raised from agent to human.

