## Walkthrough & Validation
Administrators see Admin Console between Settings and Help; it links to `/admin/` on the account's server.
`exchangeCode` keeps `isAdmin` from the `realms` of `GET /api/users/me`, and the session stores it as `admin`.
A live session without `admin` reads the account once on the next pull, then the menu updates without a reload.

### Red Phase
Command: `npx vitest run tests/unit/session.test.js tests/unit/user-menu.test.js` (exit code 1, filtered to results)

```text
 ❯ tests/unit/session.test.js (26 tests | 7 failed) 123ms
     × stores the token and the account after sign-in, and reads them back in a new session 24ms
     × keeps the role of an administrator from the sign-in, also in a new session 4ms
     × tells the Auth adapter result whether the user is an administrator 3ms
     × counts a normal user, local mode, and a stored session without the role as no administrator 1ms
     × learns the role of an older session from the account, and tells the listeners 1ms
     × reads the account once for an older session, on the next sync, even with a known user 14ms
     × keeps the role while sign in is needed, and drops it on disconnect 9ms
 ❯ tests/unit/user-menu.test.js (24 tests | 4 failed) 484ms
     × shows Admin Console directly above Help, linking to the Admin Console of the account server 22ms
     × keeps Admin Console while sign in is needed, since the Admin Console has its own sign-in 4ms
     × adds Admin Console once the session learns the role, and removes it on disconnect, without a reload 5ms
     × reaches Admin Console with the arrow keys 17ms
[... 22 lines omitted ...]
 Test Files  2 failed (2)
      Tests  11 failed | 39 passed (50)
```

Command: `npx playwright test connect.spec.js -g "Admin Console|learns it" --reporter=line` (exit code 1, tail)

```text
  2 failed
    [chromium] › tests\e2e\connect.spec.js:125:1 › an administrator sees Admin Console above Help, linking to the server Admin Console 
    [chromium] › tests\e2e\connect.spec.js:135:1 › a session saved before the role learns it on the next sync, and shows Admin Console without a reload 
  1 passed (16.3s)
```

The normal-user scenario passed before the change, as a guard against showing the item to everyone.

### Green Phase
Command: `npx vitest run tests/unit/session.test.js tests/unit/user-menu.test.js tests/unit/pull.test.js` (exit code 0, tail)

```text
 Test Files  3 passed (3)
      Tests  73 passed (73)
```

Command: `npx playwright test connect.spec.js --reporter=line` (exit code 0, tail)

```text
[16/17] [chromium] › tests\e2e\connect.spec.js:356:1 › Erase in the connect question erases the account before the local data uploads
[17/17] [chromium] › tests\e2e\connect.spec.js:369:1 › an expired session asks to sign in again and keeps local work going
  17 passed (28.7s)
```

Command: `npx vitest run` (exit code 0, summary)

```text
 Test Files  96 passed (96)
      Tests  2842 passed (2842)
   Duration  218.88s (environment 44%, tests 41%, import 10%, transform 3%, worker 1%, setup 1%)
```

Command: `npx eslint .` (exit code 0, no output)

```text
eslint exit 0
```

Command: `npm run check:sw` (exit code 0, tail), after `node scripts/check-sw-version.mjs --update` for VERSION `2026-12-13.2`

```text
OK: 185 precached files match VERSION 2026-12-13.2.
```

Command: `plan tasks supervise T0457 --timeout 1h -- "C:/Program Files/nodejs/node.exe" C:/Dev-Projects/todos.webapp/node_modules/@playwright/test/cli.js test --reporter=line` (verification `20261213T092624-10940-63feda`, exit code 1)

```text
  1) [chromium] › tests\e2e\wireframes.spec.js:1056:1 › People with access rows are one compact row, aligned and in proximity, at a phone and a desktop width (SHR-9) 

    Test timeout of 30000ms exceeded.

    Error: locator.boundingBox: Test timeout of 30000ms exceeded.
    Call log:
      - waiting for locator('iframe[title="Phone preview"]').contentFrame().locator('.sharing__people').first()


       at geometry.js:18
[... 33 lines omitted ...]
  1 failed
    [chromium] › tests\e2e\wireframes.spec.js:1056:1 › People with access rows are one compact row, aligned and in proximity, at a phone and a desktop width (SHR-9) 
  639 passed (14.6m)
```

The one failure waited for the sharing wireframe, which this task did not change, late in a 14.6-minute run.
Rerun alone, it passed, so it is a load-dependent timeout, not a regression.

Command: `npx playwright test wireframes.spec.js -g "People with access rows" --reporter=line` (exit code 0, tail)

```text
[1/1] [chromium] › tests\e2e\wireframes.spec.js:1056:1 › People with access rows are one compact row, aligned and in proximity, at a phone and a desktop width (SHR-9)
  1 passed (11.9s)
```

### Visual Verification
A temporary capture spec seeded an administrator session and opened the menu; it failed on console errors, page errors, and HTTP 400 or higher.

```text
[1/4] [chromium] › tests\e2e\zz-t0457-shots.spec.js:11:5 › menu 390 light
[2/4] [chromium] › tests\e2e\zz-t0457-shots.spec.js:11:5 › menu 390 dark
[3/4] [chromium] › tests\e2e\zz-t0457-shots.spec.js:11:5 › menu 1280 light
[4/4] [chromium] › tests\e2e\zz-t0457-shots.spec.js:11:5 › menu 1280 dark
  4 passed (5.8s)
```

| Width   | Before                                                                     | After                                                                    |
| :------ | :------------------------------------------------------------------------- | :----------------------------------------------------------------------- |
| 390 px  | [light](before-menu-390-light.png), [dark](before-menu-390-dark.png)       | [light](after-menu-390-light.png), [dark](after-menu-390-dark.png)       |
| 1280 px | [light](before-menu-1280-light.png), [dark](before-menu-1280-dark.png)     | [light](after-menu-1280-light.png), [dark](after-menu-1280-dark.png)     |

Geometry: `connect.spec.js` asserts, at 390 and 1280 px, that the Admin Console icon and item edges line up with Settings and Help.
It also asserts the icon centers on its item, the text start matches Help, and both gaps and heights match.
