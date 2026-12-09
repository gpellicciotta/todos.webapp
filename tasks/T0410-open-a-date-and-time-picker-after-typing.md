---
id: T0410
owner: "@claude"
session: claude-20261208-3a7f35
needs: []
branch: task/T0410-open-a-date-and-time-picker-after-typing
worktree: .plan/work/T0410-open-a-date-and-time-picker-after-typing
status: active
started_at: "2026-12-08T20:55:08Z"
ended_at: —
review: human
preview: none
protocol: standard
usage:
  worker: {turns: 1, duration_s: 684.9, input: 108, output: 30457, cache_read: 5156933, cache_write: 112319}
review_status: rejected
review_round: 1
review_requested_at: "2026-12-08T21:07:10Z"
work_duration: 725.0
reviewed_by: "@gpellicciotta"
---
# T0410: Open a date and time picker after typing a due tag in the add field

## Goals
Open a date and time picker under the add field after typing `[due: `, writing the chosen value into the tag.
Spec: [technical-spec.md](T0410-open-a-date-and-time-picker-after-typing/technical-spec.md).
Size estimate: 6 files, 350 lines
Screenshots: before ([390 px](T0410-open-a-date-and-time-picker-after-typing/before-390.png), [1280 px](T0410-open-a-date-and-time-picker-after-typing/before-1280.png)) and after ([390 px](T0410-open-a-date-and-time-picker-after-typing/due-picker-390.png), [1280 px](T0410-open-a-date-and-time-picker-after-typing/due-picker-1280.png)), and the repeat date picker ([390 px](T0410-open-a-date-and-time-picker-after-typing/date-picker-390.png), [1280 px](T0410-open-a-date-and-time-picker-after-typing/date-picker-1280.png)).

## Task Execution Steps
- [x] **[Implement]** Author failing unit and Playwright tests for the due picker.
- [x] **[Verify]**    Run the new tests and confirm they fail.
- [x] **[Implement]** Build the due picker popup and wire it to the due tag.
- [x] **[Visual]**    Capture screenshots and assert geometry at 390 and 1280 px.
- [x] **[Doc]**       Add the wireframe, update the help docs and CHANGELOG.md.
- [ ] **[Review]**    Obtain review approval of the finished work before completion.

## Execution Log
- [2026-12-08] **[Doc]**
  Companion task file scaffolded at task creation.

- [2026-12-08] **[Review]**
  Review raised from agent to human.

- [2026-12-08] **[Decided]**
  Picker opens above the suggestions, since the bottom action bar leaves no room below the field.

- [2026-12-08] **[Implement]**
  Added due-picker.js, add bar wiring, CSS, wireframe state, docs, and CHANGELOG entry.
  - Undeclared: quick-add.js, index.html, service-worker.js.
  - Undeclared: ui-design.md, faq.md, getting-started.md, hashes.

- [2026-12-08] **[Verify]**
  Size note: 10 counted files, about 160 lines; the docs and precache edits go with the one picker.

- [2026-12-08] **[Verify]**
  Recorded task outcomes.
  - Files touched: 10.
  - Lines touched: 160.
  - Reopenings: 0.

- [2026-12-08] **[Review]**
  Round 1 requested (mode: human).

- [2026-12-09] **[Review]**
  Round 1 rejected by @gpellicciotta: Review by Claude at the owner's request.
  - Findings: [review-findings-1.md](T0410-open-a-date-and-time-picker-after-typing/review-findings-1.md).

- [2026-12-09] **[Implement]**
  Reworked after review round 1: picker sized to its content, offered for filled due tags, and for repeat from, starting, until dates.
  - Escape now stays closed across store updates until the caret moves.
  - Updated design spec, wireframe states, tutorial, technical spec, CHANGELOG.

- [2026-12-09] **[Verify]**
  Reran the full suite, lint, and Playwright specs; all pass, with the add-bar spec stable over three repeats.
  - Files touched: 10.
  - Lines touched: 496.
  - Reopenings: 0.

- [2026-12-09] **[Verify]**
  Size note: 496 lines, over the 400 line line, after review added repeat dates, filled tags, and tests; one picker concern.

