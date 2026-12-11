---
id: T0441
owner: "@claude"
session: claude-20261211-24435e
needs: []
branch: task/T0441-stop-the-label-tooltip-throwing-when-a-keyboard
worktree: .plan/work/T0441-stop-the-label-tooltip-throwing-when-a-keyboard
status: completed
started_at: "2026-12-11T09:26:20Z"
ended_at: "2026-12-11T14:30:54Z"
review: agent
preview: none
protocol: standard
usage:
  worker: {turns: 1, duration_s: 127.3, input: 42, output: 8365, cache_read: 1291125, cache_write: 60655}
work_duration: 139.5
review_status: approved
review_round: 1
review_requested_at: "2026-12-11T12:34:19Z"
reviewed_by: "@codex"
review_session: codex-20261211-18132d
completion-commit: a586c829dbef39134dd45e67ea013660e4870335
---
# T0441: Stop the label tooltip throwing when a keyboard-closed view actions menu returns focus to its button

## Goals
Stop the label tooltip throwing when a keyboard-closed view actions menu returns focus to its button.
Repro at 390 px: focus a list's `Home actions` button, press Enter, then Escape or Enter on an item.
The page logs `InvalidStateError: Failed to execute 'showPopover' ... during another show operation`.
Stack: `menu.js` select, `popover.js` close calls `hidePopover`, which restores focus; `tooltip.js` focusin calls `showPopover`.
Found by T0423, whose Stats actions test tolerates only this error until the fix lands.
Remove that tolerance in `tests/e2e/stats.spec.js` once fixed.

## Task Execution Steps
- [x] **[Decided]**   The owner chose A: fix support.webapp upstream, release 0.6.1, and vendor it here.
- [x] **[Implement]** Fix tooltip.js upstream in support.webapp T0313, with failing-first e2e tests there.
- [x] **[Implement]** Vendor support.webapp 0.6.1 and drop both error tolerances in stats and task editor specs.
- [x] **[Verify]**    Run the design, service worker, unit, lint, and full browser checks.
- [x] **[Doc]**       Update the pinned version in the style guide and CHANGELOG.md.
- [x] **[Review]**    Obtain review approval of the finished work before completion.

## Execution Log
- [2026-12-11] **[Doc]**
  Companion task file scaffolded at task creation.

- [2026-12-11] **[Read]**
  Reproduced at 390 px: popover.js close calls hidePopover; its focus restoration fires the label tooltip focusin, whose synchronous showPopover throws InvalidStateError.
  - Fails on keyboard select and on Escape.
  - Upstream support.webapp tooltip.js is identical and unfixed.

- [2026-12-11] **[Decide]**
  Blocked on a human decision: the faulty code is vendored support.webapp 0.6.0, hash-checked by design check, and fixing upstream needs consent to modify a sibling repository.
  - A: fix upstream, release 0.6.1, re-vendor here.
  - B: patch vendored tooltip.js and its manifest hash.
  - C: app-side guard wrapping the tooltip element's showPopover.

- [2026-12-11] **[Implement]**
  Owner chose A; fixed upstream in support.webapp T0313, released 0.6.1, vendored it, and dropped both error tolerances; 607 browser tests pass.
  - Files touched: 6.
  - Lines touched: 15.
  - Reopenings: 0.

- [2026-12-11] **[Review]**
  Round 1 requested (mode: agent).

- [2026-12-11] **[Review]**
  Round 1 approved by @codex: [Decided]** Approved.
  - Findings: [review-findings-1.md](T0441-stop-the-label-tooltip-throwing-when-a-keyboard/review-findings-1.md).

- [2026-12-11] **[Complete]**
  Task completed successfully.

