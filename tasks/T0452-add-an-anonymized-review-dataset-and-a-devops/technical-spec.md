## Technical Specifications

### Purpose
- Reviewers, human or agent, need a local instance with realistic data to check UI work at once.
- Today each review seeds its own data by script, and every view starts empty.
- One command starts an instance that already holds the review dataset, the same at every start.

### Dataset
- File: `tests/fixtures/review-dataset.json`, a valid backup in the current format of `docs/specs/backup-format.md`.
- `validateBackup` in `src/js/core/backup.js` must accept it.
- All content is invented: no real names, emails, addresses, or personal notes.
  Use generic names such as "Home", "Work", "Water the plants", and foods such as "Apple" or "Oat porridge".
- Coverage, so most views show something:
  - At least three lists, one with a description, and tasks in several lists and in none.
  - Plain to-do tasks, done tasks, and cancelled tasks.
  - Recurring tasks by day, week, and month, with goals of check count, time spent, and kcal amount.
  - Entry history over at least six past periods, with met and missed periods, so Stats and History have data.
  - Due dates in the past, today, and the future; a start time; and an overdue task.
  - Notes on several tasks, one long note with Markdown.
  - A food catalogue of at least eight foods with units, and kcal entries that use them.
  - One deleted task and one deleted list in the recycle bin.
- The backup's `export-time` is the anchor of all times in the file.
  At load, every time shifts by `now - export-time`, rounded to whole days, so recent data stays recent.
- Its `settings` turn on the food catalogue (`todos.food-catalogue`).
  If backup settings cannot carry the foods, add `tests/fixtures/review-foods.json` in `docs/specs/foods-format.md` and load it too.

### Loading
- `scripts/serve.mjs` gains `--review-data <file>`; without it, nothing changes.
- In review mode the server serves the dataset at a review-only path, such as `/__review/dataset.json`.
  It also serves a start identifier that changes at every server start.
- The app loads the dataset only when that path answers on the same origin.
  - On the first page load after a server start, it overwrites the local store with the shifted dataset.
  - Reloads during the same server run keep the reviewer's changes.
  - It never syncs or connects; the review instance stays in local mode.
- The precached service worker files and the published site never include the dataset or its loader trigger.
  The normal dev server (`devops server start`) never answers the review path.
- Reuse `importBackup` with overwrite mode, and the foods importer if needed; do not write a new importer.

### Command
- `python scripts/devops.py review start [--port PORT] [--background] [--dataset FILE]`
  - Default port 8090, separate from the dev server's 8080, so its storage is separate too.
  - Prints the URL, and the PID when started with `--background`.
- `python scripts/devops.py review stop [--port PORT]` stops a background review server through its stop file.
- Follow the existing `server start|stop` code and its PID and stop files; reuse its helpers.
- Add `review` to `devops help` and to `docs/devops.md`.

### Declared Files
- tests/fixtures/review-dataset.json (added; not counted)
- scripts/serve.mjs
- scripts/devops.py
- src/js/app.js, which boots the app; a new loader module may hold the review code
- src/js/core/backup.js, only if date shifting belongs there
- tests/test_devops.py
- tests/unit/review-dataset.test.js (added; not counted)
- tests/e2e/review-instance.spec.js (added; not counted)
- docs/devops.md
- docs/specs/backup-format.md

### Tests
- Unit: the dataset passes `validateBackup`, holds no email address or URL outside invented examples, and covers each listed item.
- Unit: date shifting moves every time by whole days and keeps their order; a fresh anchor shifts by zero.
- Unit: the loader overwrites once per start identifier and does nothing without the review path.
- Pytest: `devops review start --background` and `review stop` build the right serve.mjs command line and files.
- Integration: start serve.mjs with `--review-data` on a free port; at 390 and 1280 px, All tasks, Lists, Foods, Stats, and the recycle bin show dataset items.
- Integration: a reload keeps a change; a server restart restores the dataset; the dev server without the flag shows an empty store.

Completion check: `python scripts/devops.py test` passes, and `npx playwright test tests/e2e/review-instance.spec.js` passes.

Size estimate: 7 files, 380 lines
