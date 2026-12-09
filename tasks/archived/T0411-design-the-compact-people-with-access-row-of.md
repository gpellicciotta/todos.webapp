---
id: T0411
owner: "@claude"
session: claude-20261208-3ed783
needs: []
branch: task/T0411-design-the-compact-people-with-access-row-of
worktree: .plan/work/T0411-design-the-compact-people-with-access-row-of
status: completed
started_at: "2026-12-08T08:05:22Z"
ended_at: "2026-12-08T08:51:14Z"
review: human
preview: none
protocol: standard
usage:
  worker: {turns: 1, duration_s: 981.6, input: 136, output: 47000, cache_read: 7112665, cache_write: 131523}
review_status: approved
review_round: 1
review_requested_at: "2026-12-08T08:21:57Z"
work_duration: 996.2
reviewed_by: "@gpellicciotta"
completion-commit: a1d931106466ffdbdfc6259bb9985a396ced1cf1
---
# T0411: Design the compact People with access row of the list Sharing section as wireframes, spec text, and requirement

## Goals
Design a one-row People with access entry for the list editor's Sharing section as wireframes, so a human can review it before any build task exists.
Each person shows email, role as plain text, then a pencil and an x. The pencil turns the role into a select and itself into Save; the x then cancels. Otherwise the x asks "Stop sharing" or "Keep" in the row.
Draw all states at 390 and 1280 px, record the design in ui-design.md, and add requirement SHR-9.
Follow the proposal and open points in technical-spec.md.
Completion check: `npx vitest run tests/unit/wireframes.test.js; npx playwright test tests/e2e/wireframes.spec.js`
Size estimate: 5 files, 220 lines

### Screenshots
- Before: [390](T0411-design-the-compact-people-with-access-row-of/before-shared-390.png), [1280](T0411-design-the-compact-people-with-access-row-of/before-shared-1280.png).
- After: [390](T0411-design-the-compact-people-with-access-row-of/after-shared-390.png), [1280](T0411-design-the-compact-people-with-access-row-of/after-shared-1280.png).
- After, editing a role: [390](T0411-design-the-compact-people-with-access-row-of/after-editing-390.png), [1280](T0411-design-the-compact-people-with-access-row-of/after-editing-1280.png).
- After, Stop sharing question: [390](T0411-design-the-compact-people-with-access-row-of/after-confirming-390.png), [1280](T0411-design-the-compact-people-with-access-row-of/after-confirming-1280.png).
- After, long address: [390](T0411-design-the-compact-people-with-access-row-of/after-long-email-390.png), [1280](T0411-design-the-compact-people-with-access-row-of/after-long-email-1280.png).

## Task Execution Steps
- [x] **[Read]**      Read technical-spec.md, the Sharing Section of ui-design.md, sharing.js, and the Layout and Alignment Rules.
- [x] **[Implement]** Author failing wireframe tests for the Sharing states, row geometry at 390 and 1280 px, and SHR-9.
- [x] **[Verify]**    Run the new tests and confirm they fail because the states and requirement are missing.
- [x] **[Implement]** Draw the Sharing states in the listEditor function of ui-wireframes.html, with proposal-only CSS.
- [x] **[Visual]**    Screenshot every state in light and dark at 390 and 1280 px; check alignment and tooltips.
- [x] **[Doc]**       Add SHR-9 to requirements.md, rewrite the Sharing Section of ui-design.md, and add a CHANGELOG.md entry.
- [x] **[Verify]**    Run the wireframe unit and e2e tests and confirm they pass.
- [x] **[Review]**    Obtain review approval of the finished work before completion.

## Execution Log
- [2026-12-08] **[Doc]**
  Companion task file scaffolded at task creation.

- [2026-12-08] **[Review]**
  Review raised from agent to human.

- [2026-12-08] **[Verify]**
  Failing tests written first. Unit test fails on missing editing state; e2e SHR-9 spec fails on missing .sharing__group. Commands: npx vitest run tests/unit/wireframes.test.js; npx playwright test tests/e2e/wireframes.spec.js -g 'People with access'.

- [2026-12-08] **[Visual]**
  Screenshotted shared, editing, confirming, and long-email in light and dark at 390 and 1280 px (kept in test-results/shots, untracked). Checked email/role/actions alignment, glyph at the right edge, 44 px targets, and the ellipsis tooltip.

- [2026-12-08] **[Read]**
  Read technical-spec.md, the Sharing Section of ui-design.md, listEditor in ui-wireframes.html, the existing sharing CSS, and the Layout and Alignment Rules.

- [2026-12-08] **[Implement]**
  Wrote the unit test (states, labels, SHR-9) and the e2e row-geometry spec for 390 and 1280 px, light and dark, before the wireframe change.

- [2026-12-08] **[Implement]**
  Drew Shared, Editing a role, Stop sharing question, and Long address in listEditor, with proposal-only SHARING_CSS loaded on the list editor.

- [2026-12-08] **[Doc]**
  Added SHR-9, rewrote the Sharing Section of ui-design.md with open points marked Feedback Needed, and added a CHANGELOG entry.

- [2026-12-08] **[Verify]**
  Wireframe unit (15 passed), wireframe e2e (52 passed), full vitest (2549 passed), and eslint pass; proof is in validation-proof.md.

- [2026-12-08] **[Review]**
  Round 1 requested (mode: human).

- [2026-12-08] **[Review]**
  Round 1 approved by @gpellicciotta.

- [2026-12-08] **[Complete]**
  Task completed successfully.

