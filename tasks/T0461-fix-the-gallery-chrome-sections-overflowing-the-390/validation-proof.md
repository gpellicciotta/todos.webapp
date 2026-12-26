## Walkthrough & Validation

Reproduction attempts on 2026-12-26 at main `89d098ed`; none showed an overflow.

### Existing spec, headless Chromium
`npx playwright test tests/e2e/gallery-chrome.spec.js -g "chrome sections render" --reporter=line` (exit 0)

```
Running 4 tests using 2 workers

[1/4] [chromium] › tests\e2e\gallery-chrome.spec.js:64:5 › chrome sections render at 390 px in the dark theme
[2/4] [chromium] › tests\e2e\gallery-chrome.spec.js:64:5 › chrome sections render at 390 px in the light theme
[3/4] [chromium] › tests\e2e\gallery-chrome.spec.js:64:5 › chrome sections render at 1440 px in the light theme
[4/4] [chromium] › tests\e2e\gallery-chrome.spec.js:64:5 › chrome sections render at 1440 px in the dark theme
  4 passed (14.1s)
```

### Flakiness under load
`PW_WORKERS=6 npx playwright test tests/e2e/gallery-chrome.spec.js -g "chrome sections render at 390" --repeat-each=15 --reporter=line` (exit 0)

```
Running 30 tests using 6 workers

  30 passed (1.4m)
```

### Temporary probe, since removed
The probe listed every descendant past each section's content box and every inner horizontal scroller.
It ran in headless Chromium, with `*.woff2` requests aborted, and in the Chrome and Edge channels.
Every run printed `"past":[]` for all eight sections and a document width of 390.
The only inner overflow is the task editor tab strip's intended `TSK-18` bleed (`views.css`, negative inline margin).

Probe excerpt, headless Chromium, light theme (dark theme identical):

```
Light {"scroll":390,"client":390}
Light {"id":"user-menu","box":"[16.0..374.0] scroll=358 client=358","past":[],"scrollers":[]}
Light {"id":"floating-button","box":"[16.0..374.0] scroll=358 client=358","past":[],"scrollers":[]}
Light {"id":"note-thread","box":"[16.0..374.0] scroll=358 client=358","past":[],"scrollers":[]}
Light {"id":"empty-state","box":"[16.0..374.0] scroll=358 client=358","past":[],"scrollers":[]}
Light {"id":"task-editor","box":"[16.0..374.0] scroll=358 client=358","past":[],"scrollers":["span.task-editor__heading-text scroll=264 client=236 ovx=clip","div.tabs task-editor__tabs scroll=324 client=308 ovx=visible"]}
```

Chrome and Edge channels, probe plus the existing spec (exit 0):

```
Light {"scroll":390,"client":390}
Dark {"scroll":390,"client":390}
Light {"scroll":390,"client":390}
Dark {"scroll":390,"client":390}
  12 passed (32.9s)
```

### CI history
`gh run view 49776143276 --log` (main `6b8992c7`, the main head when the task was filed):

```
✓  216 [chromium] › tests/e2e/gallery-chrome.spec.js:64:5 › chrome sections render at 390 px in the light theme (891ms)
✓  217 [chromium] › tests/e2e/gallery-chrome.spec.js:64:5 › chrome sections render at 390 px in the dark theme (891ms)
```

Run 51331278218 (main `5b4135b4`, 2026-12-23) passed the same two tests.
