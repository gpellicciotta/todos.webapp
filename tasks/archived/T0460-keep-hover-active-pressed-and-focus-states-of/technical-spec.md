# T0460 Technical Specification

## Technical Specifications
### Observed Overlaps
- `.add-bar__mic` in [app-components.css](../../../../src/css/app-components.css) insets `::before` only for `[aria-pressed='true']`.
  Idle `:hover` and `:active` paint its `44x44 px` box over `input.field__control`'s top and bottom `1 px` borders.
  Its `:focus-visible` glow overhangs the field by `5 px`, and `[aria-pressed='true']` suppresses hover and press feedback.
- `.entry__edit` and `.entry__remove` in [app-components.css](../../../../src/css/app-components.css) apply `margin-block: var(--target-offset-line)` (`-11.5 px`) inside `38 px` single-line `li.entry` rows.
  Their `44x44 px` `:hover` and `:active` fills overhang `3.5 px` and paint over `li.entry`'s bottom divider.
- `.info-line__reset` in [app-components.css](../../../../src/css/app-components.css) applies `margin: calc(0px - var(--space-3)) 0` (`-12 px`) across the `4 px` gap below `.add-bar`.
  Its `:hover` and `:active` fills extend `8 px` upward over the bottom and right border of `Add` or `Sort`.
- `.quick-log__close` in [app-components.css](../../../../src/css/app-components.css) touches `.quick-log`'s top border at `0 px` clearance and overhangs `4 px` on `:focus-visible`.

### CSS Changes
- Keep the outer `--target-min` hit box of `.add-bar__mic`, `.entry__edit`, `.entry__remove`, `.info-line__reset`, and `.quick-log__close` transparent in every state.
- Paint `:hover` (`.is-hover`), `:active` (`.is-active`), `[aria-pressed='true']`, pressed hover/active, and `:focus-visible` (`.is-focus`) on an inset `::before` pseudo-element.
- Preserve forced-colors focus and pressed borders on the inset `::before` box, and keep semantic tokens only.
- Update [visual-style-gallery.html](../../../../src/demo/visual-style-gallery.html), [visual-style-guide.md](../../../../docs/specs/visual-style-guide.md), [service-worker.js](../../../../src/service-worker.js), and [sw-precache-hashes.json](../../../../scripts/sw-precache-hashes.json).

### Global Geometry Check
- Add pure `assertNoBorderOverlap(paintedBox, borderBands, options)` and async `expectNoBorderOverlap(root, options)` to [geometry.js](../../../../tests/e2e/geometry.js).
- Measure each visible interactive control's painted box from its own background/border, or from `::before`/`::after` when the element itself is transparent.
- Check default, `.is-hover`, `.is-active`, and `.is-focus` states under reduced motion against visible border bands in the same stacking layer.
- Skip distinct overlay layers (`[popover]`, `.menu`, `.add-bar__popup`, `.combo-box__list`, `.toast`, `<dialog>`, sticky bars over scrolled content) and intentional corner badges (`.sync-indicator`).

### Declared Files
- src/css/app-components.css
- src/demo/visual-style-gallery.html
- src/service-worker.js
- scripts/sw-precache-hashes.json
- docs/specs/visual-style-guide.md
- tests/e2e/geometry.js
- tests/unit/geometry.test.js
- tests/e2e/gallery.spec.js
- tests/e2e/voice-input.spec.js
- tests/e2e/wireframes.spec.js

### Tests
- Unit: `assertNoBorderOverlap` rejects top, right, bottom, and left border overlaps and accepts inset `::before` boxes with positive clearance.
- Integration: `expectNoBorderOverlap` passes at `390` and `1440 px` (light and dark) in [gallery.spec.js](../../../../tests/e2e/gallery.spec.js), at `390` and `1280 px` in [voice-input.spec.js](../../../../tests/e2e/voice-input.spec.js), and on `all-tasks`, `task-editor`, `quick-entry`, and `lists-many` in [wireframes.spec.js](../../../../tests/e2e/wireframes.spec.js).

Size estimate: 10 files, 180 lines

Size note: ten files combine one CSS inset fix, its precache update, its style-guide rule, and the shared geometry check.

Completion check: npx vitest run tests/unit/geometry.test.js tests/unit/tokens.test.js && npx playwright test gallery.spec voice-input wireframes
