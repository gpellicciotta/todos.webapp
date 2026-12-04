## Walkthrough & Validation

### Key Changes
- `push.js`: every tab announces `visibility` on `todos-sync`; the leader asks with `ask-visibility` before each run.
- `push.js`: `wakeLeader()` posts `kick` from a follower; `syncNow()` in a follower waits for the leader's `ran` reply.
- `engine.js`: the leader pulls when its page or another tab is visible; follower focus, online, and visibility wake it.
- `src/service-worker.js`: VERSION `2026-12-04.6`; `node scripts/check-sw-version.mjs --update` rewrote the hashes.

### Failing Tests Before the Fix
Command: `npx vitest run tests/unit/push.test.js tests/unit/engine.test.js` (exit code 1)

```text
 ❯ tests/unit/push.test.js (45 tests | 5 failed) 2808ms
     × wakes the leader within one run when a follower asks 105ms
     × wakes the leader when a visible follower starts 1079ms
     × runs a follower sync now in the leader and returns its result 59ms
     × asks every tab for its visibility when it leads, and the followers answer each run 1008ms
     × tells the leader which followers are visible, until they leave 60ms
 ❯ tests/unit/engine.test.js (17 tests | 4 failed) 4156ms
     × pulls while a follower is visible, and stops once that follower is hidden 1075ms
     × stops pulling for a follower silent for two poll intervals 150ms
     × wakes for a follower that goes online, gains focus, or becomes visible 1069ms
     × runs a follower Sync now in the leader, which pulls for it 1148ms
 FAIL  tests/unit/engine.test.js > a hidden leader > pulls while a follower is visible, and stops once that follower 
is hidden
AssertionError: expected [] to have a length of 1 but got +0
 FAIL  tests/unit/push.test.js > one tab syncs > wakes the leader within one run when a follower asks
TypeError: second.wakeLeader is not a function
 FAIL  tests/unit/push.test.js > one tab syncs > wakes the leader when a visible follower starts
AssertionError: expected 1 to be 2 // Object.is equality
 FAIL  tests/unit/push.test.js > one tab syncs > runs a follower sync now in the leader and returns its result
TypeError: second.syncNow is not a function
 FAIL  tests/unit/push.test.js > one tab syncs > asks every tab for its visibility when it leads, and the followers 
answer each run
AssertionError: expected [ { type: 'ask' } ] to deep equally contain { type: 'ask-visibility' }
 FAIL  tests/unit/push.test.js > one tab syncs > tells the leader which followers are visible, until they leave
TypeError: first.othersVisible is not a function
 Test Files  2 failed (2)
      Tests  9 failed | 53 passed (62)
```

Command: `E2E_PORT=8871 npx playwright test tests/e2e/sync.spec.js -g "hidden leader"` (exit code 1)

```text
    Error: element(s) not found

    Call log:
      - Expect "toBeVisible" locator('.task-row__description').filter({ hasText: 'Remote errand' }) with timeout 10000ms
      - waiting for locator('.task-row__description').filter({ hasText: 'Remote errand' })

      291 |   feed.tasks = [remote];
      292 |   await follower.evaluate(() => window.dispatchEvent(new Event('focus')));
    > 293 |   await expect(follower.locator('.task-row__description', { hasText: 'Remote errand' })).toBeVisible({ timeout: 10_000 });
  1 failed
    [chromium] › tests\e2e\sync.spec.js:246:1 › a hidden leader tab pulls for a visible follower tab, which shows a remote change without a reload
```

### Completion Check After the Fix
Command: `npx vitest run tests/unit/push.test.js tests/unit/engine.test.js` (exit code 0)

```text
 Test Files  2 passed (2)
      Tests  62 passed (62)
   Start at  09:16:02
   Duration  2.10s (tests 85%, import 9%, transform 5%, setup 1%, worker 1%)
```

Command: `E2E_PORT=8871 npx playwright test tests/e2e/sync.spec.js --reporter=line` (exit code 0)

```text
[1/10] [chromium] › tests\e2e\sync.spec.js:155:1 › local mode shows Local only and a Connect link in the popover
[2/10] [chromium] › tests\e2e\sync.spec.js:55:3 › applies schema 0.21.0 to log comments
[3/10] [chromium] › tests\e2e\sync.spec.js:164:1 › going offline with pending changes shows Offline · n pending, and going online syncs them
[4/10] [chromium] › tests\e2e\sync.spec.js:55:3 › applies schema 0.23.0 to log comments
[5/10] [chromium] › tests\e2e\sync.spec.js:178:1 › a failing service shows Sync error with Retry in the popover
[6/10] [chromium] › tests\e2e\sync.spec.js:192:1 › an overwritten value shows the dot; opening the Sync log clears it and lists the entry
[7/10] [chromium] › tests\e2e\sync.spec.js:215:1 › a 426 reply shows Update required; Check for update requests a worker update
[8/10] [chromium] › tests\e2e\sync.spec.js:235:1 › an expired session shows Sign in needed and a banner with Sign in
[9/10] [chromium] › tests\e2e\sync.spec.js:246:1 › a hidden leader tab pulls for a visible follower tab, which shows a remote change without a reload
[10/10] [chromium] › tests\e2e\sync.spec.js:296:1 › Empty recycle bin while connected purges at the service, so a fresh snapshot keeps the bin empty
  10 passed (27.3s)
```

### Full Suites, Lint, and Service Worker
Command: `E2E_PORT=8871 npx playwright test --reporter=dot` (exit code 0)

```text
Running 426 tests using 4 workers
[... 16 lines of NO_COLOR warnings and progress dots omitted ...]
  426 passed (9.2m)
```

Command: `npx vitest run` (exit code 1; the one failure predates this task, see below)

```text
 ❯ tests/unit/store-notes.test.js (31 tests | 1 failed) 375ms
     × upgrades version 1 with the notes store and positions, without losing lists, tasks, or memberships 41ms
 FAIL  tests/unit/store-notes.test.js > schema upgrade > upgrades version 1 with the notes store and positions, 
without losing lists, tasks, or memberships
 Test Files  1 failed | 86 passed (87)
      Tests  1 failed | 2411 passed (2412)
   Duration  88.48s (environment 42%, tests 41%, import 7%, transform 7%, worker 2%, setup 1%)
```

`tests/unit/store-notes.test.js:205` expects `DB_VERSION` 7, while the untouched `src/js/store/db.js:20` sets 8.
This task changes neither file; backlog task T0372 tracks the fix.

Commands: `npx eslint .` and `node scripts/check-sw-version.mjs` (both exit code 0)

```text
lint exit 0
OK: 178 precached files match VERSION 2026-12-04.6.
sw exit 0
```

### Review Round 1 Rework
Finding: a follower without a BroadcastChannel drained outside the lock.
`syncNow()` now drains in a follower only under `locks.request(..., {ifAvailable: true})`; otherwise it returns `retry`.
Service worker VERSION moved to `2026-12-04.7`, since `push.js` changed again.

Command: `npx vitest run tests/unit/push.test.js` before the fix (exit code 1)

```text
 ❯ tests/unit/push.test.js (46 tests | 1 failed) 1349ms
     × never drains outside the lock in a follower without a BroadcastChannel 75ms
 FAIL  tests/unit/push.test.js > one tab syncs > never drains outside the lock in a follower without a BroadcastChannel
AssertionError: expected 'synced' to be 'retry' // Object.is equality
Expected: "retry"
 Test Files  1 failed (1)
      Tests  1 failed | 45 passed (46)
```

Commands: `npx vitest run tests/unit/push.test.js tests/unit/engine.test.js` and `npx eslint .` after the fix (both exit code 0)

```text
 Test Files  2 passed (2)
      Tests  63 passed (63)
   Start at  09:20:40
   Duration  2.09s (tests 86%, import 7%, transform 6%, setup 1%)

exit 0
lint exit 0
```

Command: `node scripts/check-sw-version.mjs --update` then `node scripts/check-sw-version.mjs` (exit code 0)

```text
OK: wrote 178 hashes for VERSION 2026-12-04.7 to {{project-root}}/scripts/sw-precache-hashes.json
OK: 178 precached files match VERSION 2026-12-04.7.
exit 0
```

Command: `E2E_PORT=8873 npx playwright test tests/e2e/sync.spec.js tests/e2e/settings-sync.spec.js tests/e2e/connect.spec.js --reporter=dot` (exit code 0)

```text
························
  24 passed (34.2s)
```

Command: `npx vitest run` (exit code 1; only the pre-existing failure tracked by T0372)

```text
 ❯ tests/unit/store-notes.test.js (31 tests | 1 failed) 296ms
     × upgrades version 1 with the notes store and positions, without losing lists, tasks, or memberships 31ms
 Test Files  1 failed | 86 passed (87)
      Tests  1 failed | 2412 passed (2413)
   Duration  27.76s (tests 51%, environment 38%, import 8%, transform 2%, worker 1%, setup 1%)
```
