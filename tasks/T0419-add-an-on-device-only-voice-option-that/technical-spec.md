## Decisions
- The Settings switch `On this device only` is stored as `todos.voice.on-device`, off by default and not synced.
- Hide the switch where `SpeechRecognition.available` does not exist.
- When on, set `processLocally` to true. Never fall back to a server service.
- The microphone shows only when `available()` answers `available` for the chosen language.
- On-device recognition works offline, so `offline` no longer hides the microphone.

## Language Pack States
| `available()` | Settings shows                                  |
| :------------ | :---------------------------------------------- |
| `available`   | Ready                                           |
| `downloadable`| A `Download language` button calling `install()` |
| `downloading` | Download in progress                            |
| `unavailable` | This language cannot run on this device         |

## Reference
- https://developer.mozilla.org/docs/Web/API/SpeechRecognition
- Research on 2026-12-08 found conflicting browser support data, so verify before implementing.

### Declared Files
- src/js/core/voice.js
- src/js/core/preferences.js
- src/js/views/settings.js
- src/js/views/add-bar.js
- src/service-worker.js
- scripts/sw-precache-hashes.json
- docs/requirements.md
- docs/tutorial/faq.md
- tests/unit/voice.test.js
- tests/unit/settings.test.js
- tests/e2e/voice-settings.spec.js

### Tests
- Unit: each `available()` answer, a failed `install()`, and `processLocally` on the recognizer.
- Integration: with a fake recognition, download a language, then dictate while offline.

Size estimate: 9 files, 250 lines

Size note: the option is useless without its availability rule and recognizer flag.

Completion check: npx vitest run tests/unit/voice.test.js tests/unit/settings.test.js && npx playwright test voice-settings
