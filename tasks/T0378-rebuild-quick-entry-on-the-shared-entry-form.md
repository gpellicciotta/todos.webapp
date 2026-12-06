---
id: T0378
owner: "@gemini"
needs: []
branch: task/T0378-rebuild-quick-entry-on-the-shared-entry-form
worktree: .plan/work/T0378-rebuild-quick-entry-on-the-shared-entry-form
status: active
started_at: "2026-12-06T16:29:53Z"
ended_at: —
review: human
preview: none
protocol: standard
---
# T0378: Rebuild quick entry on the shared entry form, with the period's entries, editing, and close after Log

## Goals
Build quick entry on the shared entry form that T0374 specified.
Each measure shows only its value and a comment; Log stays disabled until the value is filled in.
Quick entry dates the entry now, closes after Log with an Undo toast, and lists the current period's entries.
Each entry offers Edit and Remove; T0382 makes Edit save, so here Edit may open the form read-only or stay hidden.
Completion check: `npx vitest run tests/unit/quick-log.test.js` and `npx playwright test tests/e2e/quick-log-food.spec.js` pass.
Size estimate: 7 files, 400 lines

## Task Execution Steps
- [ ] **[Read]**      Read the approved T0374 entry form and Quick Log rules and wireframes, and quick-log.js.
- [ ] **[Implement]** Author failing unit tests and e2e scenarios for each measure, the disabled Log, closing, and the entries list.
- [ ] **[Verify]**    Run the new tests and confirm they fail for the expected reason.
- [ ] **[Implement]** Build the entry form as a shared module and rebuild quick entry on it.
- [ ] **[Verify]**    Run unit and e2e suites, geometry checks at 390 and 1280 px, lint, and the service-worker check.
- [ ] **[Doc]**       Update module headers, ui-design.md where the spec left gaps, and CHANGELOG.md.
- [ ] **[Visual]**    Screenshot the changed screens before and after at 390 and 1280 px in light and dark.
- [ ] **[Review]**    Obtain review approval of the finished work before completion.

## Execution Log
- [2026-12-06] **[Doc]**
  Companion task file scaffolded at task creation.

- [2026-12-06] **[Review]**
  Review raised from agent to human.

