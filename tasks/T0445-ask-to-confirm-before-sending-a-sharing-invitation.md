---
id: T0445
owner: "@codex"
session: codex-20261211-a23bce
needs: []
branch: task/T0445-ask-to-confirm-before-sending-a-sharing-invitation
worktree: .plan/work/T0445-ask-to-confirm-before-sending-a-sharing-invitation
status: completed
started_at: "2026-12-11T15:50:01Z"
ended_at: "2026-12-11T19:36:51Z"
review: human
preview: none
protocol: standard
usage:
  worker: {turns: 2, duration_s: 828.2, input: 142933, output: 17305, cache_read: 8303104, cache_write: 0}
review_status: approved
review_round: 1
review_requested_at: "2026-12-11T16:00:43Z"
work_duration: 645.0
reviewed_by: "@gpellicciotta"
completion-commit: 80ba45c992180fbc6d07a8dd90a78bdd131c1ba4
---
# T0445: Ask to confirm before sending a sharing invitation or stopping sharing in list Sharing

## Goals
Update `src/js/views/sharing.js` to follow Rule 1 in `docs/specs/ui-design.md`: ask to confirm before sending an invitation email (irreversible email send) and before stopping sharing (revokes access with no Undo), while keeping single-field role changes saving on change.

## Task Execution Steps
- [x] **[Implement]** Add failing unit and e2e tests for Invite and Stop sharing confirmations.
- [x] **[Verify]**    Run Sharing unit tests and confirm the new tests fail.
- [x] **[Implement]** Add in-place confirmations for Invite and Stop sharing in `src/js/views/sharing.js`.
- [x] **[Verify]**    Run Sharing unit and e2e tests at 390 and 1280 px with screenshots.
- [x] **[Doc]**       Update `docs/specs/ui-design.md` and `CHANGELOG.md`.
- [x] **[Review]**    Obtain review approval of the finished work before completion.

## Execution Log
- [2026-12-11] **[Doc]**
  Companion task file scaffolded at task creation.

- [2026-12-11] **[Review]**
  Review raised from agent to human.

- [2026-12-11] **[Implement]**
  Test cases: invitation confirms address and role before posting; cancellation prevents writes; stopping sharing confirms before deletion; role changes save immediately. E2E checks focus and alignment at 390 and 1280 pixels.

- [2026-12-11] **[Verify]**
  Ran npm test synchronously; process 27780. Output recorded in companion full-output.txt.

- [2026-12-11] **[Verify]**
  Unit suite passed 2771 tests; Sharing browser suite passed 15 tests. ESLint passed. Markdown lint reported five pre-existing changelog issues. Visual captures cover both themes at 390 and 1280 pixels; see companion PNGs and validation-proof.md.

- [2026-12-11] **[Verify]**
  Visual examples: [Before](T0445-ask-to-confirm-before-sending-a-sharing-invitation/before-light-390.png), [Invite](T0445-ask-to-confirm-before-sending-a-sharing-invitation/invite-light-390.png), and [Stop](T0445-ask-to-confirm-before-sending-a-sharing-invitation/stop-light-390.png).

- [2026-12-11] **[Verify]**
  Screenshots: [Before](T0445-ask-to-confirm-before-sending-a-sharing-invitation/before-light-390.png) and [After](T0445-ask-to-confirm-before-sending-a-sharing-invitation/invite-light-390.png).

- [2026-12-11] **[Review]**
  Round 1 requested (mode: human).

- [2026-12-11] **[Review]**
  Round 1 approved by @gpellicciotta: Invite and Stop sharing now ask first; role changes still save on change.

- [2026-12-11] **[Verify]**
  Merged main into the reviewed branch; 2786 unit tests, 15 Sharing browser tests, and service worker hash verification passed.

- [2026-12-11] **[Complete]**
  Task completed successfully.

