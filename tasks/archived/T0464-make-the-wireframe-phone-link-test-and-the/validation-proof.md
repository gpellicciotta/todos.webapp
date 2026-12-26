## Walkthrough & Validation
Red phase: CI run 51967750079 failed on both tests, on the first attempt and on the retry.

`gh run view 51967750079 --log-failed` (exit 0, excerpt)
```text
Error: 390px listening: pressed hover distinct from pressed base
Expected: not "rgb(241, 245, 249)"
Error: expect(locator).toBeInViewport() failed
Received: viewport ratio 0.46987324953079224
```

Reproduced on Windows with temporary copies of the tests: Verdana gives ratio 0.469873250851451, and a 3 s fade gives the equal fills.

Green phase, with Courier New and a 3 s fade injected into temporary copies, since removed (exit code not captured, 3 of 3 passed):
```text
ok 2 a link to a screen shows the top of the page on a desktop, and the screen itself on a phone (3.2s)
ok 1 the microphone lines up with the field and the Add button at 390px (4.1s)
ok 3 the microphone lines up with the field and the Add button at 1280px (2.5s)
3 passed (11.2s)
```

Full end-to-end suite on the final code, with three workers: `npx playwright test` (exit 1)
```text
10 failed
676 passed (25.0m)
```
All ten failures were timeouts of long tests under load. Rerun alone with two workers (exit 0):
```text
10 passed (2.2m)
```
The original code (89d098ed) needs about the same time for them.

`npx vitest run`, `npx eslint .`, and `npm run check:sw` (exit 0 each)
```text
Test Files  99 passed (99)
     Tests  2988 passed (2988)
OK: 188 precached files match VERSION 2026-12-26.7.
```
