---
id: T0393
owner: "@gemini"
session: antigravity-20261206-dac647
needs: []
branch: task/T0393-change-the-settings-hint-about-closed-app-reminders
worktree: .plan/work/T0393-change-the-settings-hint-about-closed-app-reminders
status: completed
started_at: "2026-12-07T10:53:16Z"
ended_at: "2026-12-07T11:34:15Z"
review: agent
preview: none
protocol: standard
size_status: approved
size_estimate: 8 files, 70 lines
usage:
  worker: {turns: 3, duration_s: 843.0, input: 387938, output: 39928, cache_read: 8996692}
  review: {turns: 1, duration_s: 77.5, input: 12, output: 2178, cache_read: 265921, cache_write: 59910}
work_duration: 271.6
size_approved: 8 files, 70 lines
size_approved_by: "@gpellicciotta"
size_approved_at: "2026-12-07T08:35:45Z"
review_status: approved
review_round: 1
review_requested_at: "2026-12-07T11:32:51Z"
reviewed_by: "@claude"
review_session: claude-20261207-b4fadd
completion-commit: 6a4686237f6e3730ee3e8367fb639933b2699400
---
# T0393: Change the Settings hint about closed-app reminders from up to 4 hours to up to 1 hour

## Goals
Change the hint under Reminders that says closed-app reminders arrive up to 4 hours before they are due to say up to 1 hour.
The service runs its background job hourly from todos.server T0340 and T0341; change this text only when those ship.
Update the same text in the wireframes and docs.
Completion check: `npx vitest run` and `npx playwright test tests/e2e/reminders.spec.js` pass.
Size estimate: 4 files, 10 lines

## Task Execution Steps
- [x] **[Read]**      Find every mention of the 4-hour lag in src, tests, docs, and the wireframes.
- [x] **[Implement]** Add a failing test in reminders.spec.js that expects the 1-hour wording while connected.
- [x] **[Verify]**    Run the new test and confirm it fails for the expected reason.
- [x] **[Implement]** Change the pushOn hint in settings.js to say up to 1 hour.
- [x] **[Verify]**    Run the unit suite and the reminders e2e spec.
- [x] **[Doc]**       Fix the wording in ui-wireframes.html, the Help text if any, and CHANGELOG.md.
- [x] **[Review]**    Obtain review approval of the finished work before completion.

## Execution Log
- [2026-12-06] **[Doc]**
  Companion task file scaffolded at task creation.

- [2026-12-06] **[Doc]**
  Filed from the daily email digest plan in todos.server (T0335 to T0341), at the owner's request on 2026-12-06. Start it only after the server's hourly job is deployed.

- [2026-12-06] **[Read]**
  Found five 4-hour closed-app reminder lag mentions across src and docs.
  - src/js/views/settings.js:56 and docs/design/ui-wireframes.html:1245.
  - docs/tutorial/faq.md:75, docs/specs/ui-design.md:1270, docs/requirements.md:190.

- [2026-12-06] **[Verify]**
  Confirmed new reminders e2e test fails with 4-hour wording before implementation.

- [2026-12-06] **[Implement]**
  Updated Settings pushOn hint, docs, wireframes, CHANGELOG, and service worker VERSION; added reminders e2e test.
  - Undeclared files: faq.md, ui-design.md, requirements.md, service-worker.js, sw-precache-hashes.json.
  - Recounted size: 8 counted files, 70 changed lines, within typical line.

- [2026-12-06] **[Visual]**
  Verified Settings Reminders before and after captures at 1280 px light and 390 px dark.
  - Light 1280 px: [before](T0393-change-the-settings-hint-about-closed-app-reminders/before-light-1280.png) and [after](T0393-change-the-settings-hint-about-closed-app-reminders/after-light-1280.png).
  - Dark 390 px: [before](T0393-change-the-settings-hint-about-closed-app-reminders/before-dark-390.png) and [after](T0393-change-the-settings-hint-about-closed-app-reminders/after-dark-390.png).

- [2026-12-06] **[Verify]**
  Passed unit suite (2484 tests), reminders e2e spec (4 tests), ESLint, and check:sw; recorded outcomes.
  - Files touched: 8.
  - Lines touched: 70.
  - Reopenings: 0.

- [2026-12-06] **[Size]**
  Size approval requested by the work loop: 8 files, 70 lines exceeds 5x the approved 4 files, 10 lines.

- [2026-12-07] **[Size]**
  Size approved by @gpellicciotta for 8 files, 70 lines.

- [2026-12-07] **[Verify]**
  Rebased onto main (3f59b2b), bumped service worker to 2026-12-07.5, and re-verified all checks.
  - Vitest: 2495 passed; reminders e2e: 4 passed; wireframes e2e: 47 passed.
  - ESLint and check:sw passed; 8 files, 70 lines unchanged.

- [2026-12-07] **[Verify]**
  Rebased onto main (701ce17c), bumped service worker to 2026-12-07.6, and re-verified all checks.
  - Vitest: 2506 passed; reminders e2e: 4 passed; daily-digest e2e: 4 passed.
  - ESLint and check:sw passed; 8 files, 70 lines unchanged.

- [2026-12-07] **[Review]**
  Round 1 requested (mode: agent).

- [2026-12-07] **[Review]**
  Round 1 approved by @claude: The closed-app reminder hint now says "up to 1 hour" in Settings, the wireframes, the FAQ, `ui-design.md`, `requirements.md` (REM-12), and.
  - Findings: [review-findings-1.md](T0393-change-the-settings-hint-about-closed-app-reminders/review-findings-1.md).

- [2026-12-07] **[Complete]**
  Task completed successfully.

