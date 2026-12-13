## Technical Specifications
The fix lives upstream in support.webapp T0313, released as 0.6.1.
Its `tooltip.js` retries `showPopover` once a running popover show or hide ends, instead of throwing.
This task vendors 0.6.1 and removes the error tolerances the T0423 and task editor tests carried.
0.6.1 also brings support.webapp T0311: hash-linked main area elements land clear of the bars and show a `:target` ground.

### Declared Files
- design.json
- tests/e2e/stats.spec.js
- tests/e2e/task-editor.spec.js
- tests/unit/design-system.test.js
- docs/specs/visual-style-guide.md
- src/service-worker.js

Mechanical command: `node {{support-webapp-v0.6.1-export}}/bin/cli.mjs vendor --look neutral --to src/vendor/design`
Mechanical files: src/vendor/design/**
Mechanical command: `node scripts/check-sw-version.mjs --update`
Mechanical files: scripts/sw-precache-hashes.json

### Tests
- Unit: `tests/unit/design-system.test.js` pins design.json to 0.6.1; the vendored check passes.
- Integration: the Stats actions and task editor More menu tests expect no page errors after keyboard closes.

Completion check: `npx playwright test tests/e2e/stats.spec.js tests/e2e/task-editor.spec.js` with no tolerated errors.
Size estimate: 6 files, 20 lines
