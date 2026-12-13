## Decisions
- **[Decided]** The editor has four tabs again: Status, Notes, Configuration, and History.
- **[Decided]** Remove the `font-size: var(--text-sm)` and hidden-tab rules that commit b9a271f0 added to `src/css/views.css`.
- **[Decided]** The History tab of a recurring task starts with a two-tab strip: `History` (current) and `Stats`.
  - `Stats` opens `#/stats/{{task-id}}`, the Stats view with this task selected.
  - Because it navigates, build it as links in a `nav` with `aria-current`, not as ARIA tabs.
  - It looks like a tab strip, and each target is at least 44 px tall.
- **[Decided]** One-off tasks show no strip, since stats cover recurring tasks only.
- **[Decided]** An old `?tab=stats` link opens Status, like any unknown tab.
- Viewers and deleted tasks see the strip, since stats change nothing.
- Move the still valid Stats tab tests of `task-editor.spec.js` to `stats.spec.js`; delete the rest.
- Reword `STAT-1` to "Users see a recurring task's stats in the Stats view", keeping its list of figures.
- Update the Task Editor decisions in `ui-design.md` that describe the fifth tab and the small font.

### Declared Files
- src/js/views/task-editor.js
- src/css/views.css
- src/css/app-components.css
- docs/specs/ui-design.md
- docs/requirements.md
- docs/design/ui-wireframes.html
- tests/unit/task-editor.test.js
- tests/unit/wireframes.test.js
- tests/e2e/task-editor.spec.js
- tests/e2e/stats.spec.js
- tests/e2e/wireframes.spec.js

### Tests
- Unit: the editor builds four tabs for one-off and recurring tasks.
- Integration: History's `Stats` opens the task's stats by pointer and keyboard; one-off tasks show no strip.
- Integration: the four tabs fit 390 px without horizontal scrolling, at `--text-base`.
- Geometry: assert alignment and proximity with `tests/e2e/geometry.js` at 390 and 1280 px.

Size estimate: 11 files, 600 lines

Size note: removing the tab and adding its History link must merge together, or stats lose their editor path.

Completion check: npx vitest run tests/unit/task-editor.test.js tests/unit/wireframes.test.js && npx playwright test task-editor stats wireframes
