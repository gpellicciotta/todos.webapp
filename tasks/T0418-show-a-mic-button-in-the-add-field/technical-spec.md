## Visibility
- Show the button only when the T0417 setting is on and the status is available.
- Hide or show it at once when the setting or the status changes.
- Viewers get it too, since they can search (`VO-14`).

## Behavior
- The button sits at the trailing edge inside the field.
- Click starts listening; click again or Escape stops it.
- One utterance per press: `continuous` is false and `interimResults` is true.
- `lang` is the T0417 language, else `navigator.language`.
- Interim text streams into the field after the existing text, separated by one space.
- Drop one trailing period from the final text, and respect the 500 character limit.
- Search and preview update as for typed text.
- Enter and the Add button behave as before. Speech never submits.
- After listening ends, focus returns to the field.
- Stop listening when the view closes or the page is hidden.

## Accessibility and Errors
- The button is a toggle with `aria-pressed`, named `Start voice input` or `Stop voice input`.
- Announce the start and end of listening politely.
- `not-allowed` and `service-not-allowed`: show a toast and recheck availability.
- `network`: show a toast. `no-speech` and `aborted`: stay silent.

### Declared Files
- src/js/views/add-bar.js
- src/css/views.css
- src/css/app-components.css
- src/img/icons.svg
- src/demo/visual-style-gallery.html
- src/service-worker.js
- scripts/sw-precache-hashes.json
- docs/requirements.md
- docs/specs/visual-style-guide.md
- docs/tutorial/faq.md
- tests/unit/add-bar.test.js
- tests/e2e/voice-input.spec.js

### Tests
- Unit: a fake recognition streams text, never adds, and each error behaves as specified.
- Integration: with a fake recognition, dictate, see the filter, then add; setting off hides the button.
- Geometry: assert alignment, icon edges, and proximity at 390 and 1280 px.
- Manual: playing back real speech cannot be automated; the reviewer tries Chrome and a phone.

Size estimate: 11 files, 450 lines

Size note: one button with its styles, gallery sample, and tests cannot merge in parts.

Completion check: npx vitest run tests/unit/add-bar.test.js && npx playwright test voice-input
