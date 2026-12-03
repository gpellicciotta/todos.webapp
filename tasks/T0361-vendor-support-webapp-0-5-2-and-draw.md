---
id: T0361
owner: "@codex"
session: codex-20261203-31f8b1
needs: []
branch: task/T0361-vendor-support-webapp-0-5-2-and-draw
worktree: .plan/work/T0361-vendor-support-webapp-0-5-2-and-draw
status: active
started_at: "2026-12-03T22:56:07Z"
ended_at: —
review: agent
preview: none
protocol: standard
usage:
  worker: {turns: 1, duration_s: 48.9, input: 29086, output: 1476, cache_read: 252032, cache_write: 0}
work_duration: 60.6
---
# T0361: Vendor support.webapp 0.6.0 and use its gray Cancelled status token for icons.

## Goals
support.webapp T0310 turns the neutral look's `--color-status-cancelled` gray, the muted text color.
The app currently draws Cancelled icons with `--color-text-muted` directly.
Vendor v0.6.0, point those rules back at `--color-status-cancelled`, and restore its gallery swatch role.
Completion check: `node src/vendor/design/bin/check.mjs`, `npx vitest run`, and `npx playwright test tests/e2e/gallery-app.spec.js tests/e2e/task-editor.spec.js -g "status icons take|Cancel task cancels"` pass.
Size estimate: 6 files, 60 lines plus the vendored copy

### Declared Files
- src/vendor/design/
- src/css/app-components.css
- src/css/views.css
- src/demo/visual-style-gallery.html
- docs/specs/visual-style-guide.md
- tests/e2e/gallery-app.spec.js

## Task Execution Steps
- [ ] **[Read]**      Read the vendoring steps in docs/devops.md and the support.webapp 0.6.0 changelog.
- [ ] **[Implement]** Vendor support.webapp 0.6.0 with the neutral look and update the service-worker precache.
- [ ] **[Implement]** Point the Cancelled icon rules back at `--color-status-cancelled`, and update the docs.
- [ ] **[Verify]**    Run the vendor check, the unit tests, and the status color e2e tests.
- [ ] **[Doc]**       Update CHANGELOG.md.
- [ ] **[Review]**    Obtain review approval of the finished work before completion.

## Execution Log
- [2026-12-03] **[Doc]**
  Companion task file scaffolded at task creation.

- [2026-12-03] **[Blocked]**
  Upstream skipped 0.5.2; its changelog places the required cancelled token change in released 0.6.0. The assigned release cannot be vendored.

- [2026-12-03] **[Decided]**
  Target support.webapp v0.6.0 as directed by the user. It contains the Cancelled token change.

