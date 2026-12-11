---
id: T0446
owner: ~
needs: []
branch: —
worktree: —
status: cancelled
started_at: —
ended_at: "2026-12-11T08:32:59Z"
review: agent
preview: none
protocol: standard
---
# T0446: Fix the console error when a top bar actions menu opened by keyboard closes or chooses an item

## Goals
A top bar actions menu opened by keyboard logs a console error when it closes.
Found on 2026-12-11 while pre-reviewing T0423; `main` shows it on the All tasks actions menu too.

- Error: `Failed to execute 'showPopover' on 'HTMLElement': Invalid to show a popover during another show operation`.
- Repro at 390 px on All tasks, with tasks present:
  - Focus the three-dot actions button and press Enter; then press Escape. The error logs.
  - Or press Space to open, then ArrowDown and Enter to choose an item. The error logs.
- Opening and closing by pointer logs nothing.
- Suspect: focus returns to the button while the menu hides, and the shell tooltip shows its popover meanwhile.
- Fix it in the shared menu or tooltip code, so every menu built on `attachMenu` benefits.

## Task Execution Steps
- [ ] **[Verify]**    Write a failing e2e test that opens a view actions menu by keyboard, closes it, and expects no console error.
- [ ] **[Implement]** Find the second show and fix it in the shared menu or tooltip code.
- [ ] **[Verify]**    Run the unit, lint, and full Playwright suites.
- [ ] **[Doc]**       Update documentation and CHANGELOG.md.
- [ ] **[Review]**    Obtain review approval of the finished work before completion.

## Execution Log
- [2026-12-11] **[Doc]**
  Companion task file scaffolded at task creation.

- [2026-12-11] **[Cancelled]**
  Duplicate of T0441, which T0423 filed for the same keyboard menu popover error.

