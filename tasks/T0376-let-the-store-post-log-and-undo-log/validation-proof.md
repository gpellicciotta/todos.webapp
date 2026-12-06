## Walkthrough & Validation

### Red-phase failure before implementing connected-mode lookup, reading carry-forward, and 409 rollback
Command: `npx vitest run tests/unit/store-tasks.test.js`
Exit code: `1`

```text
 RUN  v5.1.0 C:/Dev-Projects/todos.webapp/.plan/work/T0376-let-the-store-post-log-and-undo-log

 ❯ tests/unit/store-tasks.test.js (72 tests | 3 failed) 1795ms
   ❯ log entries (20)
     × carries a reading logged or undone in an earlier occurrence forward until an occurrence with its own reading 18ms
     × queues late logs and undos while connected even when the earlier occurrence is not cached locally 12ms
     × rolls a queued late log back on 409, logs it as rejected, and leaves the queue 12ms

[... 58 lines omitted ...]

 Test Files  1 failed (1)
      Tests  3 failed | 69 passed (72)
   Start at  13:20:55
   Duration  2.26s (tests 85%, transform 8%, import 6%, setup 1%)
```

### Completion check
Command: `npx vitest run tests/unit/store-tasks.test.js`
Exit code: `0`

```text
 RUN  v5.1.0 C:/Dev-Projects/todos.webapp/.plan/work/T0376-let-the-store-post-log-and-undo-log


 Test Files  1 passed (1)
      Tests  72 passed (72)
   Start at  13:23:46
   Duration  2.10s (tests 90%, import 6%, transform 3%, setup 1%)
```

### Full unit test suite
Command: `npm test`
Exit code: `0`

```text
> todos-webapp@1.2.0-pre test
> vitest run


 RUN  v5.1.0 C:/Dev-Projects/todos.webapp/.plan/work/T0376-let-the-store-post-log-and-undo-log


 Test Files  87 passed (87)
      Tests  2428 passed (2428)
   Start at  13:23:12
   Duration  25.40s (tests 50%, environment 36%, import 8%, transform 5%, worker 1%, setup 1%)

    Isolate  87 workers spawned · ~903ms startup each (spawn + environment, per file)
             at least ~10.32s faster with isolate: false — reuses workers across files instead of one per file
```

### Lint
Command: `npm run lint`
Exit code: `0`

```text
> todos-webapp@1.2.0-pre lint
> eslint .
```

### Service worker precache check
Command: `npm run check:sw`
Exit code: `0`

```text
> todos-webapp@1.2.0-pre check:sw
> node scripts/check-sw-version.mjs

OK: 178 precached files match VERSION 2026-12-06.1.
```
