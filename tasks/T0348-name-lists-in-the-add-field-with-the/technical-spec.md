## Technical Specifications

### Background
- [quick-add.js](../../../src/js/core/quick-add.js) reads list tags as one word matching `#(\S+)`.
- `tagKey` drops case, accents, spaces, dashes, and underscores, then compares.
- A list such as "Dev & AI" therefore needs `#dev&ai`.
- `#Dev & AI` splits into three words, and `#devai` keeps no `&`, so neither matches.
- The user asked on 2026-12-01 for `[Dev & AI]`, the literal name in square brackets.

### Syntax
- `[name]` names a list, in any position, any number of times.
- The name may hold spaces and any character except a bare `]`; `\]` inside brackets is a literal `]`.
- Brackets need no surrounding spaces, so `Fix bug[Dev & AI]` also matches.
- **[Decided]** `#name` tags are removed, not kept beside brackets; `#` words stay description text.
- **[Decided]** No list name completion while typing; that can become a follow-up task.

### Matching
- Compare the trimmed bracket text with each list name.
- Before comparing, apply `foldText` to both and collapse each run of whitespace to one space.
- Punctuation, dashes, and underscores must match exactly, so `[Dev-AI]` does not name "Dev AI".
- Only lists the user may add tasks to match (`SHR-4`), as today.
- When two lists fold to the same key, the first in list order wins, as today.
- A list named twice joins once, in typed order.
- An unknown or empty bracket, such as `[Nope]` or `[]`, stays in the description as typed.

### Parse Order
- Read bracket groups first, then split the rest on whitespace for dates and times.
- Text inside a matched bracket is never read as a date or time.
- An unclosed `[`, such as `Buy [Home`, stays text and does not stop date and time reading.
- A backslash before `[` keeps the whole group as text and drops the backslash.
  For example, `Read \[Home] notes` gives the description `Read [Home] notes` and no list.
- Removing a matched group leaves one space between its neighbors; trim the result.
- Text with nothing else left still adds as typed and sets nothing.

### Examples
With addable lists "Dev & AI", "Home", and "Today list":

| Typed                         | Description            | Lists      | Due            |
| :---------------------------- | :--------------------- | :--------- | :------------- |
| `Fix bug [Dev & AI]`          | `Fix bug`              | Dev & AI   | none           |
| `Fix bug [dev  &  ai ]`       | `Fix bug`              | Dev & AI   | none           |
| `Fix bug [Dév & AI]`          | `Fix bug`              | Dev & AI   | none           |
| `Fix bug [Dev and AI]`        | `Fix bug [Dev and AI]` | none       | none           |
| `Paint [Home] tomorrow 18:00` | `Paint`                | Home       | tomorrow 18:00 |
| `Plan [Today list]`           | `Plan`                 | Today list | none           |
| `Dust [home] [Home]`          | `Dust`                 | Home       | none           |
| `Tag #home`                   | `Tag #home`            | none       | none           |
| `Read \[Home] notes`          | `Read [Home] notes`    | none       | none           |
| `Buy [Home`                   | `Buy [Home`            | none       | none           |
| `[Home]`                      | `[Home]`               | none       | none           |

### Preview and Other Surfaces
- The preview line keeps its form, such as "Due tomorrow 18:00 · List: Dev & AI".
- Search keeps the raw typed text, as today.
- The add hint and Add anyway use the parsed description, as today.
- Update doc comments in [add-bar.js](../../../src/js/views/add-bar.js) lines 14 and 247.

### Declared Files
- src/js/core/quick-add.js
- src/js/views/add-bar.js
- tests/unit/quick-add.test.js
- tests/unit/add-bar.test.js
- tests/unit/list.test.js
- tests/e2e/all-tasks.spec.js
- docs/specs/ui-design.md
- docs/tutorial/faq.md
- docs/tutorial/getting-started.md

Size estimate: 9 files, 180 lines

Size note: 9 counted files cross the typical line because the tutorial and tests name `#home`; leaving them would teach a removed syntax.

### Tests
- Unit: `quick-add.test.js` covers every row of the examples table.
  It also covers a non-addable list in brackets, `\]` inside a name, and two lists folding alike.
- Unit: `add-bar.test.js` and `list.test.js` replace `#home` and `#work` with `[Home]` and `[Work]`.
  The preview reads "Due tomorrow 18:00 · List: Home", and a list view keeps its own list plus tagged ones.
- Integration: `all-tasks.spec.js` creates a "Dev & AI" list and types `Fix bug tomorrow 18:00 [Dev & AI]`.
  It sees the preview, presses Add, and finds "Fix bug" due tomorrow 18:00 in "Dev & AI".

Completion check: `npm test`, `npm run test:e2e -- tests/e2e/all-tasks.spec.js`, and `npm run lint` all pass.
