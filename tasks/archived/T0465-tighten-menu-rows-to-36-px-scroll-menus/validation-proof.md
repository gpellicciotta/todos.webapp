## Walkthrough & Validation
Measured in Playwright WebKit 18.2 at iPhone 13 mini size (375 x 629), signed in as an administrator; not on a real iPhone.

Before (exit 0):
```text
"menu": "167,54,192,629",
"rows": "89.28125px 88.28125px 88.28125px 88.28125px 88.28125px 88.28125px 88.28125px",
```
After (exit 0):
```text
"menu": "167,54,192,319",
"rows": "45px 44px 44px 44px 44px 44px 44px",
```
- iPhone 13 mini: [before](before-mini.png) and [after](after-mini.png).
- Low window, 700 x 260: [after](after-land.png).

Red phase: `npx playwright test tests/e2e/shell.spec.js -g "menus and popovers|low window"` (exit 1)
```text
+   "menu: fit-content",
+   "popover: fit-content",
+   "popover sync-panel: fit-content",
Expected: <= 260
Received:    328.5
2 failed
```
`npx vitest run tests/unit/user-menu.test.js` (exit 1)
```text
Tests  1 failed | 24 passed (25)
```
A first version without `inset-block-end: auto` broke the Lists Sort wireframe test; the end-to-end test now covers that.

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
