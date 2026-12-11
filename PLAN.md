# Project Planning
An overview of all tasks and their planning, possibly split by milestone.

## Next Milestone
- [x] T0422 Replace the editor's Stats tab with a Stats link in History, restoring the tab font.
- [x] T0423 Sort the recurring tasks of the Stats view by any of its columns.
- [x] T0431 Show views only once their first data is ready, without premature empty states.
- [x] T0433 Wireframe and specify pulsing skeleton placeholders that replace the loading spinner in views and editor panels.
- [!] T0434 [reason: awaiting human review] [owner: @claude] Show pulsing skeleton placeholders instead of the spinner while views and editor panels load.
- [!] T0435 [reason: awaiting human review] [owner: @gemini] Audit Save buttons across forms and specify one rule for when a form shows Save.
- [x] T0436 Research and wireframe a utility view close control that is easy to find, such as in the top bar.
- [x] T0428 Fix the staging command tests, which exceed their 30 second timeout under load.
- [x] T0425 Fix the failing owner invitation contract test, which reads an empty sharing requests reply.
- [x] T0432 Fix the wireframe entry form tests that exceed 30 seconds under parallel load.
- [x] T0416 Run the unit tests in the UTC timezone, so local runs, release checks, and CI agree.
- [x] T0421 Let the Stats view search recurring tasks and show the selected task's stats.
- [x] T0429 Keep the time target fields on one row when their error message shows.
- [x] T0430 Show editor panels only once fully initialized, without placeholder banners, empty entries, or late content.
- [x] T0427 Started food entries on Quantity and gave every inline entry edit a close button.
- [x] T0426 Count 60 or more entered minutes as hours when the hours field is blank.
- [x] T0424 Sync every locally editable field to the service, so no edit silently reverts.
- [ ] T0437 [needs: T0435] Update note editing in Notes tab to use primary Save and secondary Cancel buttons.
- [-] T0438 [reason: Role changes are one field that picking the old role reverts, so Rule 1 allows saving on change.] Implement inline role editing with Save and Cancel in the list Sharing section.
- [ ] T0439 [needs: T0435] Add an explicit Create button for new food drafts on the new food route.
- [!] T0440 [reason: awaiting human review] [owner: @claude] Move the utility view close button into the top bar before the account button (T0436 Option A).
- [-] T0446 [reason: Duplicate of T0441, which T0423 filed for the same keyboard menu popover error.] Fix the console error when a top bar actions menu opened by keyboard closes or chooses an item.
- [!] T0441 [reason: needs decision: fix lives in vendored support.webapp tooltip.js; choose upstream fix, vendored patch, or app-side guard] [owner: @claude] Stop the label tooltip throwing when a keyboard-closed view actions menu returns focus to its button.
- [ ] T0442 [needs: T0435] Restore on-focus field values on Escape and ask Discard changes on dirty panel close.
- [ ] T0443 [needs: T0435] Add Save and Cancel buttons to Goal and Recurrence in Task Configuration.
- [ ] T0444 [needs: T0435] Add Cancel to Add entry and due picker forms and guard dirty entry edits on panel close.
- [ ] T0445 [needs: T0435] Ask to confirm before sending a sharing invitation or stopping sharing in list Sharing.

## Backlog
- [ ] T0417 Add voice input settings, off by default, with a language choice and availability detection.
- [ ] T0418 [needs: T0417] Show a mic button in the add field when voice input is on and available.
- [ ] T0419 [needs: T0418] Add an on-device only voice option that downloads the language pack.
- [ ] T0420 [needs: T0418] Turn spoken English phrases into quick-add tags during voice input.
