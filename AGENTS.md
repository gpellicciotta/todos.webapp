This project tracks its work with plan in `PLAN.md` and `.plan/tasks/`.
Load the `plan-task-usage-guidelines` skill before creating, starting, or changing tasks.
Change `PLAN.md` and task frontmatter only through `plan` commands.
Give every task that adds a new UI element or view human review: `plan tasks update {{task-id}} --review human`.
Follow the Layout and Alignment Rules in [visual-style-guide.md](docs/specs/visual-style-guide.md#layout-and-alignment-rules) on every UI change.
Assert top alignment, optical icon edges, and item proximity at 390 and 1280 px with [geometry.js](tests/e2e/geometry.js).
After an Add or + button adds a row, field, or form, move the focus to its first or most important field.
Tooltips never break inside a word; a word or link too long for the widest tooltip ends in an ellipsis (…).
