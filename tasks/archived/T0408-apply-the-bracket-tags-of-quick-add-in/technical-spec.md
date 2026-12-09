## Technical Specifications

Design: [Search and Add](../../../../docs/specs/ui-design.md#search-and-add), requirement `TSK-14`. Needs T0407.

- `add-bar.js` passes `recurrence` with the tagged lists to `onAdd`; All tasks and list views create the task with
  `lifecycle-rules` of `recurrence-unit`, `recurrence-interval`, optional `recurrence-end-date`, `recurrence-end-count`, and the browser timezone.
  A start date becomes `start-time`, the local midnight of that date in the browser timezone.
- A recurring add sets no `due-time` (see local-store.md, Goals).
- The preview line shows "Repeats every 2 weeks" and "Repeats weekly until Mar 1, 2027", and one warning line per parser warning,
  such as "Can't read “[due: soon]”", in the muted style of the preview; the field's `aria-describedby` names it.
- On Add, a warning toast names each tag left as text, such as "Left as text: “[due: soon]”", and the task is still added.
- Help describes the syntax with examples. Update [getting-started.md](../../../../docs/tutorial/getting-started.md) section 2
  and the FAQ entry "What can I type in the add field?", and mention repeat in [welcome.md](../../../../docs/tutorial/welcome.md).
  Cover `[Home]`, `[list: due: tax]`, `[due: tomorrow 18:00]`, `[due: 2026-12-24]`, `[repeat: weekly]`,
  `[repeat: every 2 weeks from 2027-01-04 until 2027-06-30]`, `[repeat: monthly for 12 times]`, the escape `\[`, the 23:59 rule,
  the preview line, the warnings, and that a repeating task has no due time.
- Replace the screenshot `img/add-task.png` with one showing the bracket syntax and its preview; a human captures it at review.
- Remove every use of the bare words in tests and fixtures.

### Declared Files
- src/js/views/add-bar.js
- src/js/views/all-tasks.js
- src/js/views/list.js
- docs/tutorial/faq.md
- docs/tutorial/getting-started.md
- docs/tutorial/welcome.md
- tests/unit/help-docs.test.js
- tests/unit/add-bar.test.js
- tests/e2e/add-bar-lists.spec.js

### Tests
- Unit: preview line text for due, repeat, list, warning, and conflict; `onAdd` receives the recurrence and the warning toast shows once per tag.
- Unit: the help docs hold every example above and each example parses without a warning.
- Integration: Playwright adds `Water plants [repeat: every 2 weeks] [Home]` and `Pay [due: tomorrow 9am]` at 390 and 1280 px.
  It asserts the stored rules, the row repeat text, the preview, and the geometry rules of AGENTS.md.

Completion check: `npx vitest run` and the add-bar Playwright spec (tests/e2e/add-bar-lists.spec.js), in PowerShell
