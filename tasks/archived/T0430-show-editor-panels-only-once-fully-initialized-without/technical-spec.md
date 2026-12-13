### Behavior
- A panel appears only once filled from local data and server reads, including list Sharing and Calendar feed sections.
- Banners, entries, and lists never show placeholder content.
- No partial panel shows while waiting.
- A small loading indicator appears when a panel is not ready after 300 ms.
  It hides when the panel reveals or the pending editor is discarded; faster panels never show it.
- **[Decided]** It is the vendored `spinner` component with a visually hidden "Loading…" status for screen readers.
- **[Decided]** It floats without shifting the layout or taking focus, at the top of the area being loaded.
  That is over the previous panel when switching editors.
  Otherwise it is at the right of the main column when wide, and at its top center when compact.
- **[Decided]** Server reads wait at most 5 seconds; then local data shows, and a late reply updates it in place.
  `api.send` has no timeout, so without a bound a hanging server would keep the panel closed.
- **[Decided]** Switching editors keeps the previous panel, inert, until the next one is ready; its pending saves still happen.
- A navigation or Close before ready discards the pending editor.
- Initial focus and scrolling happen after reveal, since hidden elements cannot take focus.
  Focus the user moved while waiting stays where it is.
- Layout-dependent sizing, such as growing text areas, runs after reveal.
- History and Stats content loaded on a later tab switch is out of scope.

### Declared Files
- src/js/views/editor-panel.js
- src/js/views/task-editor.js
- src/js/views/list-editor.js
- src/js/views/foods.js
- src/js/views/view-controls.js
- src/js/ui/dom.js
- src/css/app-chrome.css
- tests/unit/task-editor.test.js
- tests/unit/list-editor.test.js
- tests/unit/view-controls.test.js
- tests/unit/foods-view.test.js
- tests/e2e/task-editor.spec.js
- docs/specs/ui-design.md

### Tests
- Unit: the panel stays hidden until the editor is ready, then focuses; superseded editors never show.
- Unit: switching editors keeps the previous panel inert until the next is ready.
- Unit: an unanswered server read releases the task editor after 5 seconds with local data.
- Unit: the task editor of a live task never exposes the recycle bin banner.
- Unit: the indicator appears at 300 ms, not earlier, and hides on reveal and on discard.
- Integration: with delayed server replies, the task editor first appears complete, with entries and without the banner.
- Integration: during that delay the indicator shows, placed correctly at 390 and 1280 px per geometry.js.

Completion check: the affected unit tests and the task editor end-to-end scenario pass.
Size estimate: 13 files, 360 lines
Size note: one panel contract spans all editors; splitting would leave editors on two contracts.
