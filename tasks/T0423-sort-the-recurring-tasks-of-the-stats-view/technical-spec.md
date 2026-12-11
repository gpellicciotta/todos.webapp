## Decisions
- **[Decided]** Four sort keys match the columns:

| Column          | Sorts by                          |
| :-------------- | :-------------------------------- |
| Task            | Description                       |
| Last 12         | Completed periods among the dots  |
| Completion rate | Rate                              |
| Streak          | Current streak                    |

- **[Decided]** From 40rem of list width, a header row names the columns; each header is a sort button.
- **[Decided]** Narrower lists have no columns, so show a `Sort by` select with a direction button.
- **[Decided]** A new key starts ascending; choosing the active header again reverses it.
- **[Decided]** Ended series stay last under every sort.
- **[Decided]** Rows without enough history follow valued rows under rate and streak sorting.
- **[Decided]** Ties go by description. The choice lasts for the session.
- The info line names the active order instead of always "weakest first".
- The active header shows an arrow and sets `aria-sort` or an equivalent accessible name.
- Sorting works together with the search of T0421.
- Requirement `STAT-8`: Users sort the overview by any column. Reword `STAT-5` to "the weakest first by default".

### Declared Files
- src/js/core/stats.js
- src/js/views/stats.js
- src/css/app-components.css
- docs/specs/ui-design.md
- docs/requirements.md
- docs/design/ui-wireframes.html
- tests/unit/stats.test.js
- tests/e2e/stats.spec.js
- tests/e2e/wireframes.spec.js

### Tests
- Unit: each key in both directions, with ties, rows without history, and ended series.
- Integration: headers sort at 1280 px, the select sorts at 390 px, and the choice survives leaving the view.
- Geometry: assert headers align with their columns, using `tests/e2e/geometry.js`.

Size estimate: 9 files, 300 lines

Size note: the sort order and its two controls cannot merge usefully apart.

Completion check: npx vitest run tests/unit/stats.test.js && npx playwright test stats wireframes

Mechanical command: node scripts/check-sw-version.mjs --update

Mechanical files: scripts/sw-precache-hashes.json
