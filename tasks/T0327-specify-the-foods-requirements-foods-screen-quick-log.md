---
id: T0327
owner: "@codex"
session: codex-20261130-80f714
needs: []
branch: task/T0327-specify-the-foods-requirements-foods-screen-quick-log
worktree: .plan/work/T0327-specify-the-foods-requirements-foods-screen-quick-log
status: active
started_at: "2026-11-30T21:23:47Z"
ended_at: —
review: agent
preview: none
protocol: standard
usage:
  worker: {turns: 3, duration_s: 1016.3, input: 100942, output: 13542, cache_read: 7743872, cache_write: 0}
work_duration: 542.8
review_status: pending
review_round: 1
review_requested_at: "2026-12-01T00:20:20Z"
---
# T0327: Specify the Foods requirements, Foods screen, quick log food picker, and foods file format, with wireframes

## Goals
Turn [design.md](T0327-specify-the-foods-requirements-foods-screen-quick-log/design.md) into the project specifications, so T0328 to T0331 can build from them.
Add a `### Foods` section with `FOOD-*` requirements to `docs/requirements.md`, and extend `SYN-13` to foods.
Add the Foods screen, its routes, the user menu item, and the quick log food picker to `docs/specs/ui-design.md`.
Add `docs/specs/foods-format.md` for the food value and the foods file, and link it from `docs/index.md`.
Add Foods and quick log picker wireframes to `docs/design/ui-wireframes.html`.
Size estimate: 5 files, 260 lines.

### Declared Files
- docs/requirements.md
- docs/specs/ui-design.md
- docs/specs/foods-format.md
- docs/index.md
- docs/design/ui-wireframes.html

Completion check: `python scripts/devops.py check` passes, including the Markdown linter and the wireframes test.

## Task Execution Steps
- [x] **[Read]**      Read design.md, the Settings, Quick Log, and Routes sections, and the wireframes file.
- [x] **[Doc]**       Add the Foods requirements and extend SYN-13 in requirements.md.
- [x] **[Doc]**       Add the Foods screen, routes, user menu item, and quick log picker to ui-design.md.
- [x] **[Doc]**       Write foods-format.md and link it from docs/index.md.
- [x] **[Doc]**       Add the Foods screen and quick log picker wireframes.
- [x] **[Verify]**    Run the devops check, including Markdown lint and the wireframes test.
- [x] **[Doc]**       Update CHANGELOG.md.
- [ ] **[Review]**    Obtain review approval of the finished work before completion.

## Execution Log
- [2026-11-30] **[Doc]**
  Companion task file scaffolded at task creation.

- [2026-11-30] **[Doc]**
  Added design.md, which carries the decisions agreed with the project owner in the planning session.

- [2026-11-30] **[Verify]**
  The full check stops on a pre-existing service-worker manifest mismatch. Focused wireframe tests pass; visual screenshot inspection remains outstanding.

- [2026-12-01] **[Blocked]**
  Unblocked: T0332 on main fixed the service worker manifest mismatch. Merge main into this branch before rerunning the full check.

- [2026-12-01] **[Verify]**
  Running python scripts/devops.py check synchronously; spawned check processes report their PIDs in terminal output.

- [2026-12-01] **[Read]**
  Read the agreed design, existing navigation and quick log specifications, and wireframe patterns.

- [2026-12-01] **[Verify]**
  Rebased onto main and reran the full check: 2,214 unit tests and 340 browser tests passed; two unrelated layout tests failed. Inspected foods-after.png.

- [2026-12-01] **[Blocked]**
  Unblocked: T0334 on main fixed both failing browser tests: a midnight-dependent overdue row and separators that T0323 now extends to the window bottom. Merge main and rerun the check.

- [2026-12-01] **[Verify]**
  The devops check passed: 2,218 unit tests, 343 browser tests, and 89 Python tests. Inspected before and after screenshots.

- [2026-12-01] **[Review]**
  Round 1 requested (mode: agent).

