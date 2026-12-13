---
id: T0453
owner: "@claude"
session: claude-20261213-2eb855
needs: []
branch: task/T0453-start-every-field-hint-error-counter-and-status
worktree: .plan/work/T0453-start-every-field-hint-error-counter-and-status
status: active
started_at: "2026-12-13T07:35:47Z"
ended_at: —
review: agent
preview: none
protocol: standard
usage:
  worker: {turns: 2, duration_s: 1824.4, input: 12, output: 2303, cache_read: 906981, cache_write: 9871}
work_duration: 30.8
---
# T0453: Start every field hint, error, counter, and status line where the text inside its field starts

## Goals
Add the owner's rule to the visual style guide: text that relates to an editable field starts where the field's text starts.
Audit every hint, error, counter, and status line that sits outside a `.field` wrapper, and inset it to match.
Add a geometry assertion for text starts and use it in the browser tests of every fixed surface.
See [technical-spec.md](T0453-start-every-field-hint-error-counter-and-status/technical-spec.md).
Before and after screenshots: [validation-proof.md](T0453-start-every-field-hint-error-counter-and-status/validation-proof.md#screenshots).

## Task Execution Steps
- [x] **[Read]**      Read the field message inset rules in the vendored field.css and every listed surface.
- [x] **[Implement]** Add `expectTextStartAligned` to geometry.js with a unit test of its pure helper.
- [x] **[Implement]** Write failing browser assertions for each misaligned surface at 390 and 1280 px.
- [x] **[Verify]**    Run the new assertions and record their failure output.
- [ ] **[Implement]** Inset the misaligned message lines with the field text inset in app CSS.
- [ ] **[Verify]**    Run lint, unit tests, and the affected browser specs until all pass.
- [ ] **[Doc]**       Add the rule to the visual style guide and update CHANGELOG.md.
- [ ] **[Visual]**    Capture before and after screenshots of the fixed surfaces at both widths.
- [ ] **[Review]**    Obtain review approval of the finished work before completion.

## Execution Log
- [2026-12-12] **[Doc]**
  Companion task file scaffolded at task creation.

- [2026-12-12] **[Doc]**
  Specified from the owner's T0449 review remark that field error and hint text must start with the field's text.

- [2026-12-13] **[Read]**
  Audited every field message line; goal error, time target error, and quick-log comment counter are misaligned.
  - Goal error: 13 px left of the goal select text.
  - Time target error: 25 to 34 px left of the hours text.
  - Comment counter: 13 px past the text end; above Log at 1280.
  - Aligned via .field: server URL, import file, list counter, digest, foods.

- [2026-12-13] **[Decide]**
  Skipped lines that relate to no single editable field, keeping each surface's current inset.
  - Quick-log error: one line for amount, time, and comment errors.
  - Configuration save error: covers the whole draft.
  - Foods import error: dialog-level, no field.
  - Import no-settings hint: under radio choices, not a text field.
  - Add-bar counter: sits inside its control.

- [2026-12-13] **[Implement]**
  Inset the goal line, goal error, and time target error, and ended the comment counter under its text, with a new --field-text-inset token.
  - Goal line added: it serves as the Target field's hint.
  - Time target error now wraps under the hours and minutes pair.

