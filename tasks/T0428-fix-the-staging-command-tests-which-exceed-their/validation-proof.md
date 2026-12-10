# T0428 validation proof

Load test: six `npx vitest run --reporter=verbose` processes started together on an 8-core Windows machine, in the task worktree.

## Before the change (failing)

Each of the six runs failed 2 to 4 staging tests; the other failures in those runs (`serve`, `query`, `check-sw-version`) are out of scope.

```text
before-run1: stage-site failed=2 (accepts an existing empty output folder 37764ms, stages the real repository and exits 0 31018ms)
before-run2: stage-site failed=4 (HELP_FILES names sources: Hook timed out in 10000ms; copies src/... 12742ms; empty output folder 39765ms; --help 14728ms)
before-run3: stage-site failed=3
before-run4: stage-site failed=2 (empty output folder 31142ms; real repository 33982ms)
before-run5: stage-site failed=2
before-run6: stage-site failed=2
```

Causes: `beforeEach` wrote 33 files one at a time before every test, hitting the 10 s hook timeout; the CLI tests used the 5 s default; `stageSite` and Node's `cp` walked 245 files one call at a time.

## After the change (passing)

```text
last-run1: stage-site tests=11 failed=0 slowest=7804ms
last-run2: stage-site tests=11 failed=0 slowest=7032ms
last-run3: stage-site tests=11 failed=0 slowest=5920ms
last-run4: stage-site tests=11 failed=0 slowest=7160ms
last-run5: stage-site tests=11 failed=0 slowest=6588ms
last-run6: stage-site tests=11 failed=0 slowest=5552ms
```

Final file-only load run (six concurrent `vitest run tests/unit/stage-site.test.js`): `Tests  11 passed (11)` in all six.

Unloaded full suite: `Test Files  93 passed (93)`, `Tests  2681 passed (2681)`. `npx eslint .` exits 0.

Output check: `node scripts/stage-site.mjs <dir>` staged 212 `src/` files with hashes identical to the source, plus 30 help files.
