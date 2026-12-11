---
id: T0441
owner: "@claude"
session: claude-20261211-24435e
needs: []
branch: task/T0441-stop-the-label-tooltip-throwing-when-a-keyboard
worktree: .plan/work/T0441-stop-the-label-tooltip-throwing-when-a-keyboard
status: suspended
started_at: "2026-12-11T09:26:20Z"
ended_at: —
review: agent
preview: none
protocol: standard
usage:
  worker: {turns: 1, duration_s: 127.3, input: 42, output: 8365, cache_read: 1291125, cache_write: 60655}
work_duration: 127.3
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
- [ ] **[Implement]** Implement required changes for T0441.
- [ ] **[Verify]**    Verify implementation with automated test suites.
- [ ] **[Doc]**       Update documentation and CHANGELOG.md.
- [ ] **[Review]**    Obtain review approval of the finished work before completion.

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

