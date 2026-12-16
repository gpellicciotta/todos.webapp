## Walkthrough & Validation

### Summary
- Added pure spoken-clause converter `src/js/core/voice-tags.js` (`voiceToQuickAdd`) converting trailing English `list`, `due`, and `repeat` clauses into quick-add bracket tags validated through `parseQuickAdd`.
- Wired `voiceToQuickAdd` into final voice results in `src/js/views/add-bar.js`, preserving raw interim text, viewer mode search, non-English dictation, and existing field text.
- Registered `js/core/voice-tags.js` in `src/index.html` (`modulepreload`) and `src/service-worker.js` (`PRECACHE`, bumped `VERSION` to `2026-12-16.3`), and updated `scripts/sw-precache-hashes.json`.
- Updated `docs/requirements.md` (`VOI-14`), `docs/tutorial/faq.md`, and `CHANGELOG.md`.

### Affected Unit Tests
Command: `npx vitest run tests/unit/voice-tags.test.js tests/unit/add-bar.test.js tests/unit/precache.test.js tests/unit/modulepreload.test.js tests/unit/help-docs.test.js`
Exit code: `0`

```text
 RUN  v5.1.0 C:/Dev-Projects/todos.webapp/.plan/work/T0420-turn-spoken-english-phrases-into-quick-add-tags

 ✓ tests/unit/precache.test.js (5 tests) 132ms
 ✓ tests/unit/help-docs.test.js (7 tests) 32ms
 ✓ tests/unit/modulepreload.test.js (2 tests) 40ms
 ✓ tests/unit/voice-tags.test.js (12 tests) 25ms
 ✓ tests/unit/add-bar.test.js (106 tests) 1525ms

 Test Files  5 passed (5)
      Tests  132 passed (132)
   Start at  07:56:51
   Duration  2.71s (tests 59%, environment 25%, import 7%, transform 6%, setup 2%, worker 1%)

    Isolate  5 workers spawned · ~303ms startup each (spawn + environment, per file)
             at least ~454ms faster with isolate: false — reuses workers across files instead of one per file
```

### Playwright Integration Tests
Command: `npx playwright test voice-input`
Exit code: `0`

```text
Running 8 tests using 2 workers

  ✓  2 [chromium] › tests\e2e\voice-input.spec.js:125:1 › dictate English spoken clauses into quick-add tags and add a task with those values (1.8s)
  ✓  1 [chromium] › tests\e2e\voice-input.spec.js:93:1 › dictate, see the filter and the preview, then add by hand (1.9s)
  ✓  4 [chromium] › tests\e2e\voice-input.spec.js:186:1 › a denied microphone shows a toast and hides the button (1.3s)
  ✓  3 [chromium] › tests\e2e\voice-input.spec.js:172:1 › Escape stops listening and keeps the text; a second Escape clears it (1.4s)
  ✓  6 [chromium] › tests\e2e\voice-input.spec.js:223:1 › without voice input on, the add field has no button (1.2s)
  ✓  5 [chromium] › tests\e2e\voice-input.spec.js:204:1 › turning voice input off in Settings hides the button, and turning it on shows it (1.3s)
  ✓  7 [chromium] › tests\e2e\voice-input.spec.js:231:3 › the microphone lines up with the field and the Add button at 390px (1.5s)
  ✓  8 [chromium] › tests\e2e\voice-input.spec.js:231:3 › the microphone lines up with the field and the Add button at 1280px (1.4s)

  8 passed (7.3s)
```

### Lint
Command: `npm run lint`
Exit code: `0`

```text
> todos-webapp@1.4.1-pre lint
> eslint .
```

### Service Worker Check
Command: `npm run check:sw`
Exit code: `0`

```text
> todos-webapp@1.4.1-pre check:sw
> node scripts/check-sw-version.mjs

OK: 187 precached files match VERSION 2026-12-16.3.
```
