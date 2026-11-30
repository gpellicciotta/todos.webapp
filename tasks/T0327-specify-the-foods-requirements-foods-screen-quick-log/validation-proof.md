## Walkthrough & Validation

`python scripts/devops.py check` — exit 1.
```text
Command: "C:\Program Files\nodejs\node.EXE" scripts/check-sw-version.mjs
Process ID: 26476
ERROR: precached files changed but VERSION is still 2026-11-30.1:
  css/app-chrome.css
  css/views.css
  js/views/list-editor.js
  js/views/sharing.js
Bump VERSION in service-worker.js, then run: node scripts/check-sw-version.mjs --update
**[ERROR]** Finished devops check in 0.2s with status: failed
```

`lint-markdown check docs/specs/foods-format.md docs/specs/ui-design.md` — exit 0.
```text
All 2 markdown files passed linting.
```

`npm test -- tests/unit/wireframes.test.js` — exit 0.
```text
> todos-webapp@0.7.3-pre test
> vitest run tests/unit/wireframes.test.js


 RUN  v5.1.0 C:/Dev-Projects/todos.webapp/.plan/work/T0327-specify-the-foods-requirements-foods-screen-quick-log


 Test Files  1 passed (1)
      Tests  7 passed (7)
   Start at  22:26:02
   Duration  277ms (tests 40%, transform 31%, import 13%, setup 11%, worker 6%)
```

`npm run test:e2e -- tests/e2e/wireframes.spec.js` — exit 0.
```text
[... 43 lines omitted ...]
  25 passed (16.6s)
```
