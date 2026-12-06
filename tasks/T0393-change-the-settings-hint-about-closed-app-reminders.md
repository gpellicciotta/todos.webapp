---
id: T0393
owner: "@gemini"
needs: []
branch: task/T0393-change-the-settings-hint-about-closed-app-reminders
worktree: .plan/work/T0393-change-the-settings-hint-about-closed-app-reminders
status: active
started_at: "2026-12-06T22:05:23Z"
ended_at: —
review: agent
preview: none
protocol: standard
---
# T0393: Change the Settings hint about closed-app reminders from up to 4 hours to up to 1 hour

## Goals
Change the hint under Reminders that says closed-app reminders arrive up to 4 hours before they are due to say up to 1 hour.
The service runs its background job hourly from todos.server T0340 and T0341; change this text only when those ship.
Update the same text in the wireframes and docs.
Completion check: `npx vitest run` and `npx playwright test tests/e2e/reminders.spec.js` pass.
Size estimate: 4 files, 10 lines

## Task Execution Steps
- [ ] **[Read]**      Find every mention of the 4-hour lag in src, tests, docs, and the wireframes.
- [ ] **[Implement]** Add a failing test in reminders.spec.js that expects the 1-hour wording while connected.
- [ ] **[Verify]**    Run the new test and confirm it fails for the expected reason.
- [ ] **[Implement]** Change the pushOn hint in settings.js to say up to 1 hour.
- [ ] **[Verify]**    Run the unit suite and the reminders e2e spec.
- [ ] **[Doc]**       Fix the wording in ui-wireframes.html, the Help text if any, and CHANGELOG.md.
- [ ] **[Review]**    Obtain review approval of the finished work before completion.

## Execution Log
- [2026-12-06] **[Doc]**
  Companion task file scaffolded at task creation.

- [2026-12-06] **[Doc]**
  Filed from the daily email digest plan in todos.server (T0335 to T0341), at the owner's request on 2026-12-06. Start it only after the server's hourly job is deployed.
