## Decisions
- Voice input is off by default (`todos.voice.enabled`).
- The language key is `todos.voice.language`; empty means the browser language.
- Both keys stay on the device, since availability differs per device. Do not add them to `SYNCED_SETTINGS`.
- Languages: Browser default, `en-US`, `en-GB`, `nl-BE`, `nl-NL`, `fr-FR`, `de-DE`, `it-IT`, `es-ES`.
  Browsers offer no list of supported recognition languages.
- Engine: the Web Speech API only. No third-party service, API key, or model download.

## Availability
`src/js/core/voice.js` returns `{ available, reason }` and lets callers follow changes.

| Reason        | Condition                                                  |
| :------------ | :--------------------------------------------------------- |
| `unsupported` | No `SpeechRecognition` or `webkitSpeechRecognition`        |
| `insecure`    | `isSecureContext` is false                                 |
| `blocked`     | Microphone permission is `denied`                          |
| `offline`     | `navigator.onLine` is false                                |

- A permission of `prompt`, or an unsupported permission query, counts as available.
- Recheck on `online`, `offline`, and permission change events.
- A present constructor can still fail at runtime. T0418 handles those errors.

## Settings Section
- Section key `voice`, so `#/settings?section=voice` opens it.
- A switch `Voice input`, with the hint: "Your browser may send what you say to its speech service."
- A `Language` select, disabled while the switch is off.
- A status line names why voice input is unavailable.
- With `unsupported` or `insecure`, the switch is disabled and the section stays visible.
- Turning the switch on asks for no permission; the browser asks on first use.

### Declared Files
- src/js/core/voice.js
- src/js/core/preferences.js
- src/js/views/settings.js
- src/index.html
- src/service-worker.js
- scripts/sw-precache-hashes.json
- docs/requirements.md
- docs/tutorial/faq.md
- tests/unit/voice.test.js
- tests/unit/preferences.test.js
- tests/unit/settings.test.js
- tests/e2e/voice-settings.spec.js

### Tests
- Unit: each reason, the preference defaults, and neither key counting as synced.
- Integration: toggle and language persist after reload; a browser without recognition shows the reason.
- Geometry: assert alignment with `tests/e2e/geometry.js` at 390 and 1280 px.

Size estimate: 9 files, 350 lines

Size note: preferences, availability, and their one Settings section cannot merge usefully apart.

Completion check: npx vitest run tests/unit/voice.test.js tests/unit/settings.test.js && npx playwright test voice-settings
