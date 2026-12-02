---
task: T0341
round: 1
verdict: rejected
blocking: 6
reviewer: "@giova"
reviewed_at: 2026-12-01T10:11:28Z
---
# Review Findings: Task T0341 (Round 1)

## Summary
Rejected during human review for layout, alignment, component, state-projection, and hygiene defects across Quick Log, Task Editor, gallery, and wireframes.

## Defects
- Quick Log duration inputs fail to match the Task Editor `Time spent` control in [quick-log.js](../../../../src/js/views/quick-log.js) and [app-components.css](../../../../src/css/app-components.css).
  - Narrow layout ([quick-light-390.png](after/quick-light-390.png)) stacks `Hours` and `Minutes` above two left-aligned `6rem` inputs instead of using `.duration-field`.
  - Narrow layout must align compact fields at the right with trailing `h` and `min` units, placing `Comment` underneath.
  - Reuse `.duration-field` so Quick Log and the Task Editor Status tab share one consistent duration control.

- Quick Log wide layout misplaces `Comment` beside shorter measure controls in [app-components.css](../../../../src/css/app-components.css) ([quick-dark-1280.png](after/quick-dark-1280.png), [gallery-light-1440.png](after/gallery-light-1440.png)).
  - `.quick-log` uses `align-items: flex-end`, pushing shorter time or amount controls to the bottom of the two-row `Comment` textarea.
  - Top-align the Quick Log fields so labels and first control lines share one top baseline across wide viewports.
  - Style `.quick-log__unit` and check `Amount` and `Reading` goals in Quick Log so unit labels align cleanly too.
  - Replace `.quick-log__part [name='label']` with `.quick-log__wide .field__control` so gallery specimens without `name="label"` span full width instead of `6rem`.

- Entry rows misalign text, spacing, and the remove button in [app-components.css](../../../../src/css/app-components.css) ([editor-light-390.png](after/editor-light-390.png), [editor-light-1280.png](after/editor-light-1280.png)).
  - `.task-editor__entries > li` sets `align-items: center`, while `.task-editor__entry-remove` is a `44px` `.icon-button`.
  - Centering against the `44px` button leaves `Today` vertically centered instead of top-aligned and inflates line-one height.
  - That opens ~`12px` above the entry's own comment, wider than the `8px` `--space-2` gap between separate entries.
  - Top-align entry time, value, and comment, and keep intra-entry spacing tighter than inter-entry spacing.
  - `.task-editor__entry-remove` lacks `margin-inline-end: calc((var(--icon-md) - var(--target-min)) / 2)`, leaving the `×` glyph inset past the `Log` button edge.

- Gallery and capture fixtures force an artificial mid-sentence line break in [visual-style-gallery.html](../../../../src/demo/visual-style-gallery.html) and [list.spec.js](../../../../tests/e2e/list.spec.js).
  - Both hard-code `Morning run` and `In the park` on separate lines (`<br>` in the gallery, `\n` in the test).
  - Wide containers therefore split a 23-character phrase across two lines despite ample horizontal room ([gallery-light-1440.png](after/gallery-light-1440.png)).
  - Keep single-sentence comments on one line so wide views stay single-line, and test explicit multi-line comments with realistic paragraphs.
  - Avoid `<br>` inside `.task-editor__entry-label` gallery specimens; rely on `white-space: pre-line` as the app does.

- Pending entry removal leaves occurrence status and rounding stale in [task-editor.js](../../../../src/js/views/task-editor.js).
  - `fillStatus` subtracts pending removals from `occurrence.progress` manually without updating `occurrence.status` or `occurrence['close-time']`.
  - Removing the completing entry of a finished one-off goal shows `0` progress while keeping `Completed` and disabled inputs.
  - Raw float subtraction (`value - sum`) also risks IEEE-754 precision drift on three-decimal amounts before toast dismissal.
  - Recompute the displayed occurrence through event folding in [occurrences.js](../../../../src/js/core/occurrences.js), and guard `submitLog(true)` when `checkLog.disabled` is true.

- Wireframes, stylesheets, tests, and companion files leave stale or inconsistent artifacts behind.
  - [ui-wireframes.html](../../../../docs/design/ui-wireframes.html) still renders Task Editor `Comment` as `<input>` while Quick Log uses `<textarea>` with the broken layout.
  - [app-components.css](../../../../src/css/app-components.css) retains dead selectors (`.task-editor__log > .button`, `.task-editor__log .checkbox`, `.task-editor__log-add`, `.task-editor__entry-text`) and a stale Undo comment.
  - [list.spec.js](../../../../tests/e2e/list.spec.js) commits a skipped `T0341_CAPTURE` screenshot helper inside the permanent browser test suite.
  - Seven temporary `.txt` scratch logs (`green-*.txt`, `red-*.txt`, `lint.txt`, `sw.txt`) remain in the companion task directory.

## Required Rework
- Switch Quick Log duration entry to `.duration-field` (`h` and `min` suffixes, right-aligned in narrow layout, `Comment` below).
- Fix Quick Log wide alignment (`align-items: start`), `.quick-log__wide .field__control` sizing, and `Amount`/`Reading` unit alignment.
- Top-align entry rows, tighten intra-entry comment spacing below inter-entry spacing, and align `.task-editor__entry-remove` optically with `Log`.
- Replace the artificial `Morning run` line break in the gallery and screenshot fixtures with natural text.
- Project pending entry removals through [occurrences.js](../../../../src/js/core/occurrences.js) so status, `close-time`, and three-decimal rounding update immediately, and check `checkLog.disabled`.
- Sync [ui-wireframes.html](../../../../docs/design/ui-wireframes.html) and [visual-style-gallery.html](../../../../src/demo/visual-style-gallery.html), remove dead CSS, remove `T0341_CAPTURE` from [list.spec.js](../../../../tests/e2e/list.spec.js), and delete the scratch `.txt` files.
- Add Playwright geometry assertions covering Quick Log field alignment, entry top-alignment, and entry `×` right-edge alignment, then recapture screenshots.
