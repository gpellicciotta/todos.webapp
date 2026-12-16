## Proposed Phrase Rules (awaiting owner preview)
- Apply only when the voice language starts with `en`, since quick-add keywords are English.
- Read clauses from the end of the text: `list <name>`, `due <when>`, and `repeat <rule>`.
- Convert a clause only when `parseQuickAdd` can read the resulting tag.
- A list clause must name an existing list that allows adding tasks.
- Any other clause stays as spoken words.
- Normalize `a.m.` and `p.m.`, drop `at`, and read the number words one to twelve.
- Ignore commas and periods around clauses.
- Interim text stays raw; convert the final text only.
- The converted text stays editable, and the preview shows what it sets.

## Examples
| Spoken                                          | Field text                                   |
| :---------------------------------------------- | :------------------------------------------- |
| Water plants list home due tomorrow at 9 a.m.   | `Water plants [Home] [due: tomorrow 9am]`    |
| Take out the trash repeat weekly                | `Take out the trash [repeat: weekly]`        |
| Pay the amount due                              | `Pay the amount due`                         |
| Check the list of invoices                      | `Check the list of invoices`                 |

### Declared Files
- src/js/core/voice-tags.js
- src/js/views/add-bar.js
- src/index.html
- src/service-worker.js
- scripts/sw-precache-hashes.json
- docs/requirements.md
- docs/tutorial/faq.md
- tests/unit/voice-tags.test.js
- tests/e2e/voice-input.spec.js

### Tests
- Unit: every example, unreadable clauses, viewer-only lists, and a non-English language.
- Integration: with a fake recognition, dictate the first example and add a task with those values.

Size estimate: 7 files, 250 lines

Completion check: npx vitest run tests/unit/voice-tags.test.js && npx playwright test voice-input
