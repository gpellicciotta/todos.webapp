# T0427 Agent Review
Reviewer: Claude Code, separate session review-T0427-2, commit 0feb47a4.
Codex (review-T0427-1) was out of quota and reviewed nothing.

Findings, most severe first. I found no blocking defects.

I ran the following:
- `npx eslint .` was clean.
- `npm run check:sw` passed.
- `npx vitest run` passed except `stage-site.test.js` ("stages the real repository"). That test timed out at about 115 s while Playwright was running. It passed (11/11) when I re-ran it alone, so I count it as load flakiness unrelated to the change.

I did not run the Playwright tests. The task folder has only the "before" screenshots, so I could not check layout and alignment against screenshots. I only read the CSS. The `.quick-log__head` negative margins were written for the quick-entry panel and now also sit inside `.entry-edit`. The e2e geometry assertions have to confirm that.

1. **Minor, `tests/unit/task-editor.test.js:2970`.**
   - **Problem:** The spec's unit tests list "the close button and Escape cancel only the inline edit, in quick entry and Status (CL-1 to CL-3)". The Status test only clicks the button.
   - **Scenario:** Someone removes `stopPropagation` from `head`'s keydown handler in `records.js:228` (the one `entryEditHead` attaches to `head`). Pressing Escape on the Status close button then bubbles up and may close the whole task panel, and no test notices. The quick-log test does cover this case.
   - **Fix:** Add an Escape dispatch on `[aria-label="Close entry editor"]` in the Status test. Assert `closePanel` was not called and focus returned to Edit.

2. **Minor, `src/js/views/food-picker.js:406`.**
   - **Problem:** The click handler runs `food.select()` on every click while a food is chosen, not only the click that focuses the field.
   - **Scenario:** The user taps or clicks inside "Potatoes, 100g baked" to put the caret before "baked", or drags to select part of it. Each click re-selects everything. On touch this makes caret placement impossible.
   - **Fix:** Select only when the click gives the field focus. Record `food !== doc.activeElement` on `pointerdown` and select on the following click only if it was true. Keep FQ-5 wording ("clicking a chosen food selects all") consistent in the spec.

3. **Minor, `src/js/views/records.js:213-227`.**
   - **Problem:** "Edit entry" is a `<p>`, and the editor wrapper has no accessible name. The spec says "heading".
   - **Scenario:** A screen-reader user tabbing in lands on "Close entry editor" with no context saying which region opened. Quick entry gets this through `role="group"` and an `aria-label`.
   - **Fix:** Give the wrapper (`.entry-edit`) `role="group"` and `aria-labelledby` pointing at the title's id. Alternatively make the title a heading with a unique id. The wireframe `quickEdit` has the same gap, so change both.

4. **Minor, `tests/e2e/quick-log-food.spec.js:~770`.**
   - **Problem:** The spec's integration item says "log a food by keyboard". The test uses `fill` and then `option.click()`. No test chooses a food with ArrowDown and Enter, which goes through `list.children[active].click()` and then `chooseFood`.
   - **Scenario:** A regression in the Enter path, for example the `stopPropagation` on Enter or the focus call ordering, would not be caught. FQ-2 (a plain amount keeps focus on Food) also has no test.
   - **Fix:** Add `ArrowDown` then `Enter` to the e2e test, and a unit test that `choosePlain` leaves focus on Food.

5. **Minor, `src/js/views/food-picker.js:303`.**
   - **Problem:** Choosing a food always resets Quantity to '1'. This is existing behavior and the spec states it.
   - **Scenario:** The new e2e flow of typing 3 and then replacing the food silently drops the 3. The edit now starts on Quantity, so the user is more likely to have changed it first.
   - **Fix:** None required. Optionally keep the typed Quantity when the user replaces a food in edit mode, or leave as is and note it in the spec.

Verdict: pass
