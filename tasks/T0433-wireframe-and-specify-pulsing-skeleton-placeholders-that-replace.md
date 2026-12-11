---
id: T0433
owner: "@gemini"
session: antigravity-20261211-0aff0f
needs: []
branch: task/T0433-wireframe-and-specify-pulsing-skeleton-placeholders-that-replace
worktree: .plan/work/T0433-wireframe-and-specify-pulsing-skeleton-placeholders-that-replace
status: completed
started_at: "2026-12-11T01:49:03Z"
ended_at: "2026-12-11T07:38:29Z"
review: human
preview: none
protocol: standard
usage:
  worker: {turns: 2, duration_s: 1582.6, input: 247219, output: 73030, cache_read: 15663982, cache_write: 156214}
work_duration: 1605.9
contributors: "@claude"
review_status: approved
review_round: 1
review_requested_at: "2026-12-11T02:15:47Z"
reviewed_by: "@gpellicciotta"
completion-commit: 4caada29b0d73c5928787b67652e9ab606901ab5
---
# T0433: Wireframe and specify pulsing skeleton placeholders that replace the loading spinner in views and editor panels

## Goals
Wireframe and specify pulsing skeleton placeholders that replace the loading spinner in views and editor panels.
Show the screen's frame and placeholder rows, never empty-state text.
Keep the 300 ms delay, the hidden "Loading…" status, and still placeholders under reduced motion.
Propose what switching editor panels shows, and which screens need their own shape.

### Declared Files
- docs/design/ui-wireframes.html
- docs/specs/ui-design.md
- docs/specs/visual-style-guide.md

Completion check: the owner approves the wireframe and specification, and the wireframe tests pass.
Size estimate: 3 files, 150 lines

## Task Execution Steps
- [x] **[Read]**      Read the loading rules of T0430 and T0431 and the vendored loading component.
- [x] **[Doc]**       Wireframe skeletons for views and editor panels at phone and desktop widths.
- [x] **[Doc]**       Specify delay, animation, reduced motion, status text, and screen shapes.
- [x] **[Verify]**    Run the wireframe browser tests.
- [x] **[Review]**    Obtain review approval of the finished work before completion.

## Execution Log
- [2026-12-11] **[Doc]**
  Companion task file scaffolded at task creation.

- [2026-12-11] **[Review]**
  Review raised from agent to human.

- [2026-12-11] **[Read]**
  Read the T0430 and T0431 spinner rules, app-chrome.css waits, and the vendored loading pattern, which keeps skeletons static.

- [2026-12-11] **[Doc]**
  Added the Loading skeletons wireframe screen and the Loading Skeletons section, with a visual style guide entry.
  - States: All tasks, List, Lists, Settings, Stats.
  - Panels: task editor, list editor, switching tasks.

- [2026-12-11] **[Visual]**
  Captured before and after screenshots of the wireframe; see validation-proof.md in the companion directory.
  - after-tasks-light.png, after-task-editor-light.png, after-tasks-dark.png.

- [2026-12-11] **[Verify]**
  Three new wireframe tests failed first, then passed with the whole wireframe suite: 80 passed.

- [2026-12-11] **[Doc]**
  Size note: touched undeclared tests/e2e/wireframes.spec.js for the skeleton tests, giving 4 counted files and 256 lines.

- [2026-12-11] **[Review]**
  Open questions for the owner: switching editors shows the next skeleton after 300 ms; pulse stays app-local versus the static vendored pattern.
  - Both marked Feedback Needed in ui-design.md Loading Skeletons.

- [2026-12-11] **[Verify]**
  Recorded task outcomes.
  - Files touched: 4.
  - Lines touched: 256.
  - Reopenings: 0.

- [2026-12-11] **[Implement]**
  Fixed collapsed list description skeleton bar in ui-wireframes.html and registered loading-skeletons in wireframes.test.js.
  - Asserted positive placeholder bounds across all states.
  - Recaptured after-list-light.png.

- [2026-12-11] **[Verify]**
  Verified fast unit tests, wireframe Playwright suite, and ESLint after follow-up fixes.
  - Vitest: 93 files, 2719 passed.
  - Playwright wireframes: 80 passed.
  - ESLint: exit 0.

- [2026-12-11] **[Doc]**
  Size note: also touched undeclared tests/unit/wireframes.test.js, giving 5 counted files and 263 lines.

- [2026-12-11] **[Verify]**
  Recorded task outcomes.
  - Files touched: 5.
  - Lines touched: 263.
  - Reopenings: 0.

- [2026-12-11] **[Review]**
  Round 1 requested (mode: human).

- [2026-12-11] **[Review]**
  Round 1 approved by @gpellicciotta.

- [2026-12-11] **[Complete]**
  Task completed successfully.

