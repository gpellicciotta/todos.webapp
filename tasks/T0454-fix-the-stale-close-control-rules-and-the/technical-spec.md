## Technical Specifications

### Findings
On 2026-12-12 an audit of `docs/specs/visual-style-guide.md` found three problems.

1. Stale close-control rules, the first three bullets of `## Layout and Alignment Rules`:
   - "Place utility view close controls in a compact top-end row inside `.app__view`, above the content."
   - "Top-align the row and align the close glyph with the content's right edge using the trailing icon margin below."
   - "Keep the control clear of cards, search controls, and the Inbox sticky toolbar at phone and desktop widths."
   T0440 (commit `e7c98946`, 2026-12-11) moved the button into the top bar, right before the account button.
   The User menu entry of the same guide already describes the new place.
2. Contradiction: the Decisions entry "Component styles never scale a token by a bare number, such as `* 2` or `/ 2`" conflicts with the rule
   "Apply `margin-inline-end: calc((var(--icon-md) - var(--target-min)) / 2)` on trailing borderless icon buttons".
   The formula appears at least six times in `app-components.css` and `views.css`; `tokens.test.js` checks `app-chrome.css` only.
3. Duplicates: these `## Accessibility Rules` bullets repeat `dev-guidelines/guidelines/ui-guidelines.md`:
   focus after Add, WCAG 2.2 AA contrast, touch targets, `prefers-color-scheme` with `data-theme`, and 360 to 1440 px layouts.

### Changes
1. Replace the three stale bullets with one bullet that matches the code and the User menu entry:
   a utility view's close button sits in the top bar right before the account button, and primary views hide it.
   Check `src/js/ui/layout.js` and `src/css/app-chrome.css` before writing it.
2. Keep the bare-number decision, and add one documented exception to it:
   the glyph inset `(var(--target-min) - var(--icon-md)) / 2` may halve, until support.webapp ships a public glyph inset token (support.webapp T0317).
   Reword the icon-button rule to name that exception. Do not change CSS in this task.
3. Replace the five duplicated accessibility bullets with one line linking the shared UI guidelines.
   Keep the app-specific bullets: the add bar keeps focus in its add field, the `TEC-15` contrast requirement ID, 3:1 for the signal color and icons, and real elements.
   Link with a relative path to `../../../dev-guidelines/guidelines/ui-guidelines.md`, the sibling repo convention.

Keep every other rule. Moving the generic layout rules out waits for dev-guidelines T0202 and support.webapp T0314 to T0317.

### Declared Files
- docs/specs/visual-style-guide.md

### Tests
- Unit test: none (documentation-only task).
- Integration test: none (documentation-only task).

Completion check: review of the diff; every changed relative link resolves (`Test-Path` on each target), and no rule names a class missing from `src/`.

Size estimate: 1 file, 25 lines
