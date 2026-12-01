## Walkthrough & Validation

Round 1 rework: `npm run check:sw` (exit 1, before the cache version update)

```text
> todos-webapp@1.0.1-pre check:sw
> node scripts/check-sw-version.mjs

ERROR: precached files changed but VERSION is still 2026-12-01.37:
  js/core/quick-add.js
  js/views/add-bar.js
Bump VERSION in service-worker.js, then run: node scripts/check-sw-version.mjs --update
```

Round 1 rework: `node scripts/check-sw-version.mjs --update` (exit 0)

```text
OK: wrote 175 hashes for VERSION 2026-12-01.38 to C:\Dev-Projects\todos.webapp\.plan\work\T0348-name-lists-in-the-add-field-with-the\scripts\sw-precache-hashes.json
```

Round 1 rework: `npm test` (exit 0)

```text
 Test Files  85 passed (85)
      Tests  2312 passed (2312)
   Start at  00:24:47
   Duration  32.42s (tests 54%, environment 35%, import 7%, transform 2%, worker 1%, setup 1%)

    Isolate  85 workers spawned · ~1.20s startup each (spawn + environment, per file)
             at least ~13.34s faster with isolate: false — reuses workers across files instead of one per file
```

Round 1 rework: `npm run lint` (exit 0)

```text
> todos-webapp@1.0.1-pre lint
> eslint .
```

Round 1 rework: `npm run check:sw` (exit 0)

```text
> todos-webapp@1.0.1-pre check:sw
> node scripts/check-sw-version.mjs

OK: 175 precached files match VERSION 2026-12-01.38.
```

Command: `npx vitest run tests/unit/quick-add.test.js tests/unit/add-bar.test.js tests/unit/list.test.js` (exit 1, red phase)

```text
[... 320 lines omitted ...]
 Test Files  3 failed (3)
      Tests  14 failed | 65 passed (79)
   Start at  00:12:17
   Duration  6.47s (environment 43%, tests 32%, transform 18%, import 5%, setup 1%, worker 1%)
```

Command: `npm test` (exit 0)

```text
 Test Files  85 passed (85)
      Tests  2312 passed (2312)
   Start at  00:15:34
   Duration  35.65s (tests 56%, environment 33%, import 7%, transform 2%, worker 1%, setup 1%)

    Isolate  85 workers spawned · ~1.28s startup each (spawn + environment, per file)
             at least ~14.31s faster with isolate: false — reuses workers across files instead of one per file
```

Command: `npm run test:e2e -- tests/e2e/all-tasks.spec.js` (exit 0)

```text
[... 48 lines omitted ...]
  37 passed (1.0m)
```

Command: `npm run lint` (exit 0)

```text
> todos-webapp@1.0.1-pre lint
> eslint .
```

Command: `node scripts/capture-help-images.mjs` (exit 0; recursive icon deletion temporarily disabled)

```text
Wrote 20 screenshots and 11 icons into C:\Dev-Projects\todos.webapp\.plan\work\T0348-name-lists-in-the-add-field-with-the\docs\tutorial\img
```

Command: `npx vitest run tests/unit/quick-add.test.js tests/unit/add-bar.test.js tests/unit/list.test.js` (exit 0)

```text
 RUN  v5.1.0 C:/Dev-Projects/todos.webapp/.plan/work/T0348-name-lists-in-the-add-field-with-the


 Test Files  3 passed (3)
      Tests  79 passed (79)
   Start at  00:12:43
   Duration  3.40s (environment 54%, tests 31%, import 7%, transform 6%, setup 1%, worker 1%)
```
