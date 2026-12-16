## Walkthrough & Validation

### Key Changes
- Added `todos.voice.on-device` preference (`readVoiceOnDevice`, `writeVoiceOnDevice`), off by default and excluded from account sync.
- Added on-device speech helpers (`supportsOnDeviceVoice`, `resolveVoiceLanguage`, `onDeviceAvailability`, `installVoiceLanguage`) and extended `voiceStatus`/`watchVoice` to ignore `offline` and require `available` pack state when on-device mode is active.
- Added the **On this device only** switch, language pack states (`Ready`, **Download language** button calling `install()`, `Download in progress`, `This language cannot run on this device`), and failed-download toast to Settings (hidden where `SpeechRecognition.available` is absent).
- Updated the add bar to set `recognition.processLocally = true` without server fallback when on-device mode is enabled, showing the microphone offline once the language pack is ready.
- Updated `src/service-worker.js` (`VERSION = '2026-12-16.4'`), `scripts/sw-precache-hashes.json`, `docs/requirements.md` (`VOI-15`), `docs/tutorial/faq.md`, and `CHANGELOG.md`.

### Visual Verification
- Before (light, 1280px): [before-voice-settings.png](before-voice-settings.png)
- After (light, 1280px): [after-voice-settings.png](after-voice-settings.png)
- After (dark, 390px): [after-voice-settings-dark-390.png](after-voice-settings-dark-390.png)

### Red Phase (Before Implementation)

Command: `npx.cmd vitest run tests/unit/voice.test.js tests/unit/settings.test.js` (exit code 1)

```text
 RUN  v5.1.0 C:/Dev-Projects/todos.webapp/.plan/work/T0419-add-an-on-device-only-voice-option-that

 ❯ tests/unit/voice.test.js (26 tests | 11 failed) 140ms
[... 46 lines omitted ...]
 ❯ tests/unit/settings.test.js (97 tests | 8 failed) 1862ms
[... 140 lines omitted ...]
 Test Files  2 failed (2)
      Tests  19 failed | 104 passed (123)
   Start at  08:07:10
   Duration  3.79s (tests 39%, environment 31%, transform 23%, import 6%)
```

Command: `npx.cmd playwright test voice-settings` (exit code 1)

```text
Running 10 tests using 2 workers

  ✓   2 [chromium] › tests\e2e\voice-settings.spec.js:60:1 › Voice input is off by default, with the language disabled and no status line (1.5s)
  ✓   1 [chromium] › tests\e2e\voice-settings.spec.js:76:1 › the switch and the language persist after a reload, and stay on this device (2.0s)
  ✓   3 [chromium] › tests\e2e\voice-settings.spec.js:96:1 › a browser without speech recognition shows the section, the reason, and a disabled switch (1.1s)
  ✓   4 [chromium] › tests\e2e\voice-settings.spec.js:106:1 › going offline names the reason, and coming back online clears it (861ms)
  ✓   5 [chromium] › tests\e2e\voice-settings.spec.js:119:3 › Voice input lines up its switch, hint, status, and language at 390px (1.4s)
  ✓   6 [chromium] › tests\e2e\voice-settings.spec.js:119:3 › Voice input lines up its switch, hint, status, and language at 1280px (1.2s)
  ✓   7 [chromium] › tests\e2e\voice-settings.spec.js:194:1 › hides On this device only when SpeechRecognition.available is absent (894ms)
  ✘   8 [chromium] › tests\e2e\voice-settings.spec.js:202:1 › downloads a language pack in Settings, then dictates on device while offline (6.1s)
  ✘   9 [chromium] › tests\e2e\voice-settings.spec.js:252:3 › On this device only controls align at 390px (30.2s)
  ✘  10 [chromium] › tests\e2e\voice-settings.spec.js:252:3 › On this device only controls align at 1280px (30.2s)
[... 72 lines omitted ...]
  3 failed
    [chromium] › tests\e2e\voice-settings.spec.js:202:1 › downloads a language pack in Settings, then dictates on device while offline 
    [chromium] › tests\e2e\voice-settings.spec.js:252:3 › On this device only controls align at 390px 
    [chromium] › tests\e2e\voice-settings.spec.js:252:3 › On this device only controls align at 1280px 
  7 passed (43.3s)
```

### Green Phase (After Final Edit)

Command: `npm.cmd test` (exit code 0)

```text
> todos-webapp@1.4.1-pre test
> vitest run

 RUN  v5.1.0 C:/Dev-Projects/todos.webapp/.plan/work/T0419-add-an-on-device-only-voice-option-that
[... 245 lines omitted ...]
 ✓ tests/unit/voice.test.js (26 tests) 143ms
 ✓ tests/unit/settings.test.js (97 tests) 1942ms
 ✓ tests/unit/add-bar.test.js (106 tests) 1800ms
 ✓ tests/unit/help-docs.test.js (7 tests) 35ms
 ✓ tests/unit/precache.test.js (5 tests) 116ms
 ✓ tests/unit/check-sw-version.test.js (14 tests) 109ms

 Test Files  98 passed (98)
      Tests  2956 passed (2956)
   Start at  08:10:31
   Duration  72.52s (tests 61%, environment 27%, import 7%, transform 3%, setup 1%, worker 1%)
```

Command: `npx.cmd playwright test voice-settings voice-input` (exit code 0)

```text
Running 18 tests using 2 workers

  ✓   2 [chromium] › tests\e2e\voice-input.spec.js:93:1 › dictate, see the filter and the preview, then add by hand (2.3s)
  ✓   1 [chromium] › tests\e2e\voice-input.spec.js:125:1 › dictate English spoken clauses into quick-add tags and add a task with those values (2.4s)
  ✓   4 [chromium] › tests\e2e\voice-input.spec.js:186:1 › a denied microphone shows a toast and hides the button (1.4s)
  ✓   3 [chromium] › tests\e2e\voice-input.spec.js:172:1 › Escape stops listening and keeps the text; a second Escape clears it (1.6s)
  ✓   6 [chromium] › tests\e2e\voice-input.spec.js:223:1 › without voice input on, the add field has no button (1.0s)
  ✓   5 [chromium] › tests\e2e\voice-input.spec.js:204:1 › turning voice input off in Settings hides the button, and turning it on shows it (1.7s)
  ✓   7 [chromium] › tests\e2e\voice-input.spec.js:231:3 › the microphone lines up with the field and the Add button at 390px (1.5s)
  ✓   8 [chromium] › tests\e2e\voice-input.spec.js:231:3 › the microphone lines up with the field and the Add button at 1280px (2.0s)
  ✓   9 [chromium] › tests\e2e\voice-settings.spec.js:60:1 › Voice input is off by default, with the language disabled and no status line (1.2s)
  ✓  11 [chromium] › tests\e2e\voice-settings.spec.js:96:1 › a browser without speech recognition shows the section, the reason, and a disabled switch (1.5s)
  ✓  10 [chromium] › tests\e2e\voice-settings.spec.js:76:1 › the switch and the language persist after a reload, and stay on this device (1.9s)
  ✓  12 [chromium] › tests\e2e\voice-settings.spec.js:106:1 › going offline names the reason, and coming back online clears it (1.4s)
  ✓  13 [chromium] › tests\e2e\voice-settings.spec.js:119:3 › Voice input lines up its switch, hint, status, and language at 390px (1.6s)
  ✓  15 [chromium] › tests\e2e\voice-settings.spec.js:194:1 › hides On this device only when SpeechRecognition.available is absent (1.3s)
  ✓  14 [chromium] › tests\e2e\voice-settings.spec.js:119:3 › Voice input lines up its switch, hint, status, and language at 1280px (1.7s)
  ✓  17 [chromium] › tests\e2e\voice-settings.spec.js:252:3 › On this device only controls align at 390px (1.6s)
  ✓  16 [chromium] › tests\e2e\voice-settings.spec.js:202:1 › downloads a language pack in Settings, then dictates on device while offline (1.8s)
  ✓  18 [chromium] › tests\e2e\voice-settings.spec.js:252:3 › On this device only controls align at 1280px (1.4s)

  18 passed (17.4s)
```

Command: `npm.cmd run lint` (exit code 0)

```text
> todos-webapp@1.4.1-pre lint
> eslint .
```

Command: `npm.cmd run check:sw` (exit code 0)

```text
> todos-webapp@1.4.1-pre check:sw
> node scripts/check-sw-version.mjs

OK: 187 precached files match VERSION 2026-12-16.4.
```
