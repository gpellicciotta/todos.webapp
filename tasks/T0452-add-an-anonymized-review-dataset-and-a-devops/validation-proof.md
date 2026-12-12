## Walkthrough & Validation

### Red Phase
The new tests fail before any implementation: the loader, the dataset, and the review command are missing.

`npx vitest run tests/unit/review-dataset.test.js tests/unit/serve.test.js` (exit code 1):

```text
 ❯ tests/unit/serve.test.js (36 tests | 3 failed) 457ms
⎯⎯⎯⎯⎯⎯ Failed Suites 1 ⎯⎯⎯⎯⎯⎯⎯
 FAIL  tests/unit/review-dataset.test.js [ tests/unit/review-dataset.test.js ]
Error: Failed to resolve import "../../scripts/review-data.mjs" from "tests/unit/review-dataset.test.js". Does the 
file exist?
⎯⎯⎯⎯⎯⎯⎯ Failed Tests 3 ⎯⎯⎯⎯⎯⎯⎯
 FAIL  tests/unit/serve.test.js > review mode > serves the dataset, a start identifier, and the loader at the review 
paths
AssertionError: expected 404 to be 200 // Object.is equality
 FAIL  tests/unit/serve.test.js > review mode > marks the start page as a review page
AssertionError: expected '<!doctype html><title>Root</title>' to contain '<meta name="todos-review" content="__…'
 FAIL  tests/unit/serve.test.js > review mode > gives each server start a new start identifier
AssertionError: expected undefined not to be undefined // Object.is equality
 Test Files  2 failed (2)
      Tests  3 failed | 33 passed (36)
   Duration  1.09s (environment 59%, tests 34%, import 3%, transform 2%, setup 1%, worker 1%)
```

`python -m pytest tests/test_devops.py -q -k review` (exit code 1):

```text
FAILED tests/test_devops.py::test_review_start_builds_the_serve_command_line_with_the_review_data
FAILED tests/test_devops.py::test_review_start_defaults_to_the_review_dataset_and_its_own_port
FAILED tests/test_devops.py::test_review_start_refuses_a_missing_dataset - At...
FAILED tests/test_devops.py::test_review_start_in_the_background_serves_the_dataset_and_stop_ends_it
FAILED tests/test_devops.py::test_review_stop_when_nothing_runs_succeeds_and_clears_a_stale_pid_file
FAILED tests/test_devops.py::test_cli_review_options_reach_review_start_and_review_stop
FAILED tests/test_devops.py::test_cli_help_lists_the_review_action - Assertio...
ERROR tests/test_devops.py::test_review_start_in_the_background_serves_the_dataset_and_stop_ends_it
ERROR tests/test_devops.py::test_review_stop_when_nothing_runs_succeeds_and_clears_a_stale_pid_file
7 failed, 1 passed, 89 deselected, 2 errors in 1.78s
```

`npx playwright test tests/e2e/review-instance.spec.js` (exit code 1):

```text
  11 | const SERVE = fileURLToPath(new URL('../../scripts/serve.mjs', import.meta.url));
  12 | const DATASET = fileURLToPath(new URL('../fixtures/review-dataset.json', import.meta.url));
> 13 | const DATA = JSON.parse(readFileSync(DATASET, 'utf8'));
     |                         ^
  14 | const WIDTHS = [390, 1280];
  15 |
  16 | /** Names of dataset records that each view must show. */
    at C:\Dev-Projects\todos.webapp\.plan\work\T0452-add-an-anonymized-review-dataset-and-a-devops\tests\e2e\review-instance.spec.js:13:25
Error: No tests found.
```

### Green Phase
Runs on the code of commit `3db49494`.
The full `devops test` ran before `ruff format` changed only the layout of two Python files.
The review and server pytest cases, Vitest, and the e2e specs ran again after it.

`python scripts/devops.py lint` (exit code 0, after `ruff format` of devops.py and test_devops.py):

```text
> todos-webapp@1.4.0-pre lint
> eslint .
Command: C:\Users\giova\AppData\Local\Programs\Python\Python315\python.exe -m ruff check scripts tests
Process ID: 37752
All checks passed!
Command: C:\Users\giova\AppData\Local\Programs\Python\Python315\python.exe -m ruff format --check scripts tests
Process ID: 6568
2 files already formatted
```

`python scripts/devops.py test` (exit code 0; Vitest, then pytest):

```text
> todos-webapp@1.4.0-pre test
> vitest run
 RUN  v5.1.0 C:/Dev-Projects/todos.webapp/.plan/work/T0452-add-an-anonymized-review-dataset-and-a-devops
 Test Files  96 passed (96)
      Tests  2820 passed (2820)
   Start at  11:08:58
   Duration  59.16s (tests 58%, environment 29%, import 8%, transform 4%, setup 1%, worker 1%)
Command: C:\Users\giova\AppData\Local\Programs\Python\Python315\python.exe -m pytest -q tests
Process ID: 28896
........................................................................ [ 74%]
.........................                                                [100%]
97 passed in 120.02s (0:02:00)
```

`npx vitest run` after the docs change (exit code 0):

```text
 Test Files  96 passed (96)
      Tests  2820 passed (2820)
   Duration  57.92s (tests 59%, environment 30%, import 8%, transform 2%, setup 1%, worker 1%)
```

`python -m pytest tests/test_devops.py -q -k "review or server"` after formatting (exit code 0):

```text
..................                                                       [100%]
18 passed, 79 deselected in 16.64s
```

`npx playwright test tests/e2e/review-instance.spec.js` (exit code 0):

```text
  ✓  1 [chromium] › tests\e2e\review-instance.spec.js:103:3 › at 390 px, All tasks, Lists, Foods, Stats, and the 
recycle bin show dataset items (2.0s)
  ✓  2 [chromium] › tests\e2e\review-instance.spec.js:103:3 › at 1280 px, All tasks, Lists, Foods, Stats, and the 
recycle bin show dataset items (2.0s)
  ✓  4 [chromium] › tests\e2e\review-instance.spec.js:176:1 › the dev server without the flag shows an empty store and 
never asks for the review paths (1.4s)
  ✓  3 [chromium] › tests\e2e\review-instance.spec.js:143:1 › a reload keeps a change, and a server restart restores 
the dataset (2.8s)
  4 passed (6.2s)
```

Affected e2e specs: review-instance, service-worker, pwa, index, network-guard, backup (exit code 0):

```text
  29 passed (29.7s)
```

### Real Command
`python scripts/devops.py review start --background`, two probes, then `python scripts/devops.py review stop` (exit code 0):

```text
[*] C:\Program Files\nodejs\node.EXE ...\scripts\serve.mjs --port 8090 --host 127.0.0.1 --pid-file ...\work\review.pid --stop-file ...\work\review.stop --review-data ...\tests\fixtures\review-dataset.json > ...\work\review.log
Review server started in the background at http://127.0.0.1:8090/ (PID 8848); log: ...\work\review.log
Stop it with: python scripts/devops.py review stop
{"start-id":"2026-12-12T11:12:04.523Z-d8560968-2791-4bb2-bde9-37fadc92365f"}
<!doctype html>
<html lang="en">
  <head>
    <meta name="todos-review" content="__review/">
    <meta charset="utf-8">
[... 128 lines of the start page omitted ...]
Review server stopped (PID 8848).
```

The `...` replaces the worktree path. The stop file ended the server; `processes list --cwd` afterwards showed no node process.

### Screenshots
The review spec saved these with `T0452_SCREENSHOTS` set; every view shows dataset items, with no console error or HTTP error.
- Before, the dev server with an empty store: [1280](screenshots/before-dev-server-1280.png), [390](screenshots/before-dev-server-390.png).
- All tasks: [1280](screenshots/tasks-1280.png), [390](screenshots/tasks-390.png).
- Lists: [1280](screenshots/lists-1280.png), [390](screenshots/lists-390.png).
- Foods: [1280](screenshots/foods-1280.png), [390](screenshots/foods-390.png).
- Stats: [1280](screenshots/stats-1280.png), [390](screenshots/stats-390.png).
- Recycle bin: [1280](screenshots/bin-1280.png), [390](screenshots/bin-390.png).
