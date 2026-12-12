---
id: T0452
owner: "@claude"
session: claude-20261212-720995
needs: []
branch: task/T0452-add-an-anonymized-review-dataset-and-a-devops
worktree: .plan/work/T0452-add-an-anonymized-review-dataset-and-a-devops
status: completed
started_at: "2026-12-12T10:57:38Z"
ended_at: "2026-12-12T11:34:19Z"
review: human
preview: none
protocol: standard
usage:
  worker: {turns: 1, duration_s: 1196.2, input: 204, output: 78261, cache_read: 17078397, cache_write: 225082}
review_status: approved
review_round: 1
review_requested_at: "2026-12-12T11:17:47Z"
work_duration: 1211.4
reviewed_by: "@gpellicciotta"
completion-commit: 23fb68dc14005c9ad42f83abb3ee237fa6eace91
---
# T0452: Add an anonymized review dataset and a devops review command that starts a local instance preloaded with it

## Goals
Add an invented, anonymized review dataset of lists, tasks, entries, notes, and foods in the backup format.
Add `python scripts/devops.py review start|stop`, which serves the app on its own port and loads the dataset at every start.
Production and the normal dev server never fetch or load the dataset.
Combined task: the dataset, its loader, and the command only make sense together and cannot merge separately.
See the technical spec for the design, tests, and files.

## Task Execution Steps
- [x] **[Read]**      Read the technical spec, `backup-format.md`, `backup.js`, `serve.mjs`, `devops.py`, and `docs/devops.md`.
- [x] **[Implement]** Add failing unit, pytest, and e2e tests for the dataset, the loader, and the review command.
- [x] **[Verify]**    Run the new tests and confirm they fail.
- [x] **[Implement]** Write the dataset, the date-shifting loader, the serve.mjs review mode, and the devops review command.
- [x] **[Verify]**    Start a review instance, check it at 390 and 1280 px with screenshots, and run all tests.
- [x] **[Doc]**       Update `docs/devops.md`, `backup-format.md` if needed, and `CHANGELOG.md`.
- [x] **[Review]**    Obtain review approval of the finished work before completion.

## Execution Log
- [2026-12-12] **[Doc]**
  Companion task file scaffolded at task creation.

- [2026-12-12] **[Doc]**
  Specified from the owner's 2026-12-12 request for a preloaded local instance to review UI work.

- [2026-12-12] **[Review]**
  Review raised from agent to human.

- [2026-12-12] **[Verify]**
  Confirmed the new unit, pytest, and e2e tests fail before implementation; output in validation-proof.md.

- [2026-12-12] **[Implement]**
  Added the generated review dataset, scripts/review-data.mjs, serve.mjs --review-data, the app.js hook, and devops review start|stop.
  - Generator kept in review-dataset-generator.mjs in the companion folder.

- [2026-12-12] **[Decided]**
  The loader lives in scripts/, served only at __review/review-data.js; app.js imports it only under the injected todos-review meta.
  - Probing the path would 404 on every published page.
  - Keeps service-worker.js and index.html unchanged.

- [2026-12-12] **[Verify]**
  Lint, devops test, the review spec, and affected e2e specs pass; screenshots at 390 and 1280 px in validation-proof.md.

- [2026-12-12] **[Doc]**
  Size note: 7 counted files, 467 lines, above the typical line; tests take 213 lines and the combined task cannot split.
  - Undeclared counted file: tests/unit/serve.test.js, for serve.mjs review mode.

- [2026-12-12] **[Verify]**
  Recorded task outcomes.
  - Files touched: 7.
  - Lines touched: 467.
  - Reopenings: 0.

- [2026-12-12] **[Visual]**
  Screenshots: [before](T0452-add-an-anonymized-review-dataset-and-a-devops/screenshots/before-dev-server-1280.png), [after](T0452-add-an-anonymized-review-dataset-and-a-devops/screenshots/after-review-instance-1280.png), [Stats](T0452-add-an-anonymized-review-dataset-and-a-devops/screenshots/stats-390.png); the full set is in validation-proof.md.

- [2026-12-12] **[Review]**
  Round 1 requested (mode: human).

- [2026-12-12] **[Review]**
  Round 1 approved by @gpellicciotta: devops review start serves a local instance preloaded with an invented dataset that restores at each server start.

- [2026-12-12] **[Complete]**
  Task completed successfully.

