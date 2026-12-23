# DevOps
Development environment, planning workflow, and operational procedures for `todos.webapp`.

---

## Prerequisites
- Git, with access to the `gpellicciotta/todos.webapp` GitHub repository.
- The [plan](https://github.com/gpellicciotta/plan) CLI.
- Node.js 22.13 or later, with npm.
- Python 3.10 or later, with a `.venv` holding [requirements.txt](../scripts/requirements.txt): support-python 3.3.0, pytest, and Ruff 0.17.
- The GitHub CLI `gh`, logged in, for the GitHub release of `devops.py release`; pass `--skip-github-release` to go without.

Create the `.venv` once; `devops.py` then runs itself with that Python, from any Python:

```bash
python -m venv .venv
.venv/bin/python -m pip install -r scripts/requirements.txt          # Windows: .venv\Scripts\python.exe
```

---

## Web App
The app has no build step: [src](../src/) is the web root and the deployed folder.
Install the development tools once, plus the Chromium build that Playwright drives:

```bash
npm install
npx playwright install chromium
```

Day-to-day commands:

```bash
npm run serve        # serve src/ at http://127.0.0.1:8080/
npm test             # unit tests with Vitest, from tests/unit/, always in the UTC timezone
npm run test:contract # opt-in: the sync client against a real todos server; see Contract Tests
npm run lint         # ESLint, including Stroustrup brace style
npm run test:e2e     # Playwright end-to-end tests, from tests/e2e/
npm run test:perf    # Playwright performance spec with 5000 tasks, alone
npx playwright install firefox && npx playwright test --config playwright.browsers.config.js  # real notifications in Chrome and Firefox
```

[vitest.config.js](../vitest.config.js) sets `TZ=UTC` for the unit tests, since CI runs in UTC.
A test that needs another zone names it, such as `timezone: 'Europe/Brussels'`; the end-to-end tests keep the browser timezone.

[devops.py](../scripts/devops.py) wraps the same checks, and adds the release.
It is a support-python `DevopsCli` over a `NodeProject` subclass, so help, logging, and exit codes are the shared ones:

```bash
python scripts/devops.py lint      # ESLint, Ruff check, and Ruff format check
python scripts/devops.py format    # Ruff fixes and format, then ESLint --fix
python scripts/devops.py test      # Vitest, then pytest
python scripts/devops.py test tests/test_devops.py -k lint   # a .py selection runs pytest; any other runs Vitest
python scripts/devops.py e2e       # Playwright end-to-end tests; same as test --slow
python scripts/devops.py check     # everything the Pages test job runs, plus Ruff and pytest
python scripts/devops.py versions  # compare the package.json version with the CHANGELOG.md heading
python scripts/devops.py versions 1.5.0 [--dry-run]  # set 1.5.0-pre in every version file
python scripts/devops.py server start [--background] [--port 8080]  # serve src/
python scripts/devops.py server stop [--port 8080]                  # stop the server that start began
python scripts/devops.py review start [--background] [--port 8090] [--dataset FILE]  # serve src/ with review data
python scripts/devops.py review stop [--port 8090]                  # stop the review server
python scripts/devops.py release   # see Release Procedure
python scripts/devops.py help --verbose   # every action and option
```

- `build` does nothing, since the app has no build step; `clean` removes a stray `dist/`.
- `versions VERSION` renames the `-pre` development version, such as from `1.4.1-pre` to `1.5.0-pre`.
  It sets `VERSION-pre` in the `-pre` heading, `package.json`, `package-lock.json`, and `src/js/version.js`.
  When `version.js` changes, it also bumps the service worker `VERSION` and rewrites the hash manifest.
  `VERSION` takes an optional `-pre` and must be above the last release; `BUILD_DATE` keeps the release date.
  It commits nothing, and `--dry-run` only names the files it would change.

- [serve.mjs](../scripts/serve.mjs) uses Node.js built-ins only and disables caching; pass `--port` or `--root` to change them.
- `server start` runs serve.mjs in the foreground until Ctrl+C; with `--background` it detaches and prints the PID.
  It writes `work/server.pid` and, in the background, `work/server.log`.
  It refuses to start when something already answers on the port; `--port` (1 to 65535, default 8080) picks another.
- `server stop --port {{port}}` stops a server that `server start --port {{port}}` began.
- `server stop` creates `work/server.stop`, which serve.mjs polls, and waits up to 10 s for the port to close.
  It never kills a process; when the server stays up, it names the PID so you can end it with `processes kill`.
- This `server` is the dev server of the web app; the todos backend has its own devops.py.
- Playwright starts and stops its own server on port 8754; set `E2E_PORT` to use another port.
- `test:e2e` leaves out [performance.spec.js](../tests/e2e/performance.spec.js), since parallel tests skew its timings.
- `test:perf` runs it through [playwright.perf.config.js](../playwright.perf.config.js), in one worker.
  It asserts first rows within 400 ms and a one-task update within 200 ms, on desktop Chromium.

### Review Instance
`review start` serves the app preloaded with invented data, so a reviewer, human or agent, sees filled views at once.
- It runs `serve.mjs --review-data {{file}}`, by default [review-dataset.json](../tests/fixtures/review-dataset.json).
- The dataset is a format 4 backup: lists, tasks, entries, notes, foods, and recycle bin entries.
  All its content is invented; keep it free of real names, email addresses, and personal notes.
- It listens on port 8090 by default, so its browser storage stays apart from the dev server's on 8080.
- It writes `work/review.pid`, `work/review.stop`, and in the background `work/review.log`, like `server start`.
- `review stop` stops it through the stop file and never kills it, like `server stop`.
- In review mode serve.mjs answers three paths under `__review/`:
  - `dataset.json`, the dataset file.
  - `start.json`, `{"start-id": ...}`, a new identifier at every server start.
  - `review-data.js`, the loader, [review-data.mjs](../scripts/review-data.mjs).
- It also adds `<meta name="todos-review" content="__review/">` to the start page.
- At start, app.js imports the loader only when that marker is present, in local mode.
- The loader compares `start.json` with `todos.review-start` in localStorage, a device-only key.
  - On a new identifier, it moves every time in the dataset by whole days, so the export day becomes today.
  - It then imports the dataset with `importBackup` in overwrite mode, with data and settings.
  - Reloads during the same server run keep the reviewer's changes; the next start restores the dataset.
  - Overwrite moves the reviewer's own lists and tasks to the recycle bin; their own foods stay.
- Without `--review-data`, the review paths answer 404, and no page carries the marker.
  The dev server, Playwright's server, and the published site never request or load the dataset.
- The loader lives in `scripts/`, outside `src/`, so neither the service worker nor the site holds it.
- [review-instance.spec.js](../tests/e2e/review-instance.spec.js) checks the views at 390 and 1280 px.
  Set `T0452_SCREENSHOTS` to a folder to save their screenshots.

### Service Worker and Offline Use
[service-worker.js](../src/service-worker.js) precaches the app shell and serves it cache first.
- Keep its `PRECACHE` list complete: add every new file under `src/`, outside `src/demo/`.
- [precache.test.js](../tests/unit/precache.test.js) fails on a missing or a stale entry.
- Bump `VERSION` with every change to a precached file, or installed apps keep the old files.
- The new worker installs on the next visit, then deletes the old cache.
- [check-sw-version.mjs](../scripts/check-sw-version.mjs) enforces the bump in CI; see the next section.
- During development, the worker also serves stale files: tick Update on reload or Bypass for network.
  Both sit under Application, then Service workers, in Chrome DevTools.

Test offline use by hand:
1. Run `npm run serve` and open `http://127.0.0.1:8080/` once.
2. In DevTools, under Network, switch the throttling to Offline.
3. Reload; the app must start and navigate without network.

[pwa.spec.js](../tests/e2e/pwa.spec.js) runs the same check with `context.setOffline(true)`.
It also checks the manifest type and fields, and Chromium's installability errors.

### Help Files
The Help screen fetches the tutorial docs and the changelog from `help/` paths, which live outside `src/`.
[site-files.mjs](../scripts/site-files.mjs) lists them; the list is explicit, so no other repository file is served.

| Served path               | Repository source                                   |
| :------------------------ | :-------------------------------------------------- |
| `help/welcome.md`         | [welcome.md](tutorial/welcome.md)                   |
| `help/getting-started.md` | [getting-started.md](tutorial/getting-started.md)   |
| `help/faq.md`             | [faq.md](tutorial/faq.md)                           |
| `help/CHANGELOG.md`       | [CHANGELOG.md](../CHANGELOG.md)                     |
| `help/img/*.png`          | The screenshots listed in `HELP_SHOTS`              |

- `serve.mjs` maps these paths to the source files when it serves the default `src/` root; a custom `--root` does not.
- [stage-site.mjs](../scripts/stage-site.mjs) copies `src/` and the help files into a new folder, as Pages deploys them:
  `node scripts/stage-site.mjs _site`. The folder must not exist or must be empty; `_site/` is git-ignored.
- No copies are committed, so editing a doc or the changelog needs no sync step.
- The worker fetches help files network first and stores each OK answer, so Help works offline after one online visit.
  They are not precached, and a changed help file needs no `VERSION` bump.
- Take the screenshots again after changing a screen that the help shows, and check them:
  ```bash
  node scripts/capture-help-images.mjs
  ```
  [capture-help-images.mjs](../scripts/capture-help-images.mjs) writes `docs/tutorial/img`, in light and dark, from placeholder tasks.
  It also writes the icon files that the docs show, with [help-icons.mjs](../scripts/help-icons.mjs).
- A new screenshot joins `HELP_SHOTS` in [site-files.mjs](../scripts/site-files.mjs) and the script.

### Auth Integration
[auth.js](../src/js/sync/auth.js) holds the sign-in contract; [session.js](../src/js/sync/session.js) stores the session.
1. Sign in opens `https://auth.pellicciotta.com/sign-in?app-name=todos&app-redirect-url={{app}}/#/connect&app-state={{state}}`.
   The state is 16 random bytes in base64url, new for each sign-in, and stored with the pending sign-in on the device.
2. Auth returns to `{{app}}/#/connect?state={{state}}&authorization-code={{code}}`; the shell strips both before routing.
   The session rejects a return whose state is missing or differs, before any request, which stops login CSRF.
   A started sign-in is used up by its first return, matching or not.
3. `GET {{server}}/api/auth-token/callback?authorization-code={{code}}` answers JSON with `email` and `one-time-passcode`; older servers redirected to `/sign-in?opc=…&email=…`.
4. `POST {{server}}/api/auth-token` with `Basic {{email}}:{{opc}}` returns `bearer-token` and `expiration-time`.
5. `GET {{server}}/api/users/me` names the account; `DELETE {{server}}/api/auth-token` signs out.

Sources, read in the sibling repositories:
- Auth: `docs/web-api.md`, Authentication and Authorization, and `webapp/js/view/sign-in-view.mjs`.
- ToDo's: `TodosRestController.authCallback` and the `/api/auth-token` routes, and `clients/js/src/client.mjs`.
- support.js: `redirectToAuth` in `src/net.mjs`, which the legacy web app uses.

Before connecting works in production, the services need these changes:
- Auth must return `state` on every redirect to the app (auth T0206 does it for social sign-in; auth T0215 covers password, OTP, and cookie sign-in).
  Until then a sign-in without a returned state is rejected.
- Auth must accept `{{app}}/#/connect` as the `app-redirect-url` of the `todos` application.
- ToDo's sends CORS headers only in test mode; the app's origin needs them on the routes above.
  They include `/sign-in`, where the callback redirects, since the app's fetch follows that redirect.
- The callback should answer `403` for an account without an access grant; it answers `401` today.

The end-to-end tests mock Auth and ToDo's with Playwright routes on the app's own origin.
Playwright skips the request a mocked redirect leads to, so a cross-origin mock would reach a live host.
[playwright.config.js](../playwright.config.js) blocks every host but the local server; network-guard.spec.js proves it.

### Contract Tests
[sync.contract.test.js](../tests/contract/sync.contract.test.js) runs the sync client against a real todos server, so protocol drift shows before a release.
The mocked tests in `tests/unit` cannot see a change of the server; this suite can.

```bash
TODOS_SERVER_DIR=../todos npm run test:contract
```
```powershell
$env:TODOS_SERVER_DIR = "../todos"; npm run test:contract
```

- The suite is opt-in: without `TODOS_SERVER_DIR` it skips with one message. `npm test` and CI never run it.
- `TODOS_SERVER_DIR` names a todos checkout with a built server: `./gradlew :server:installDist` writes `output/server/install/todos`.
- The suite fails before the server starts when a file under `server/src/main` is newer than that jar.
  The error names the file; rebuild with `./gradlew :server:installDist --rerun`.
- [server.js](../tests/contract/server.js) runs that jar with Java on an in-memory database and a free port, as `devops.py server start --memory-db` does.
  `devops.py` takes no port or environment file, so the helper starts the jar itself.
  It passes a temporary environment file with no secrets, so the checkout needs no `.env`.
  The file lives in the checkout's git-ignored `.tmp/` folder, so a run writes and deletes nothing outside the checkout.
  It stops the server with `processes kill` from support.python, which must be on the `PATH`.
- The server signs users in through Auth, so the helper runs a local stand-in for Auth that grants two known codes: a user and an admin.
  The tests sign in through the real `/api/auth-token` routes of the server with the session code of the app.
- The environment file turns off the per-IP throttle and sets `TODOS_SYNC_MIN_CLIENT_VERSIONS=todos.webapp=0.1.0`.
  A client that reports version `0.0.1` then gets `426`.
- The tests use the sync modules directly on `fake-indexeddb`, with real `fetch` and no browser.
  They cover first-connect adoption with a note, same-named list merge, two-device merge, a purged-list tombstone, `410`, and `426`.
  They also tick a target-3 task three times through events, and see a `409` event rolled back.
  They patch, read, and conditionally read the user settings, so the server build needs the user settings routes.
- The `410` test forges a cursor above the newest revision. Only the purge job raises the tombstone floor, and a running server has no route for it; the todos tests cover that path.


### Service Worker Version Check
[sw-precache-hashes.json](../scripts/sw-precache-hashes.json) records `VERSION` and a SHA-256 hash per precached file.
`npm run check:sw` fails when a precached file changed but `VERSION` did not.
It also fails when `VERSION` moved but the manifest was not updated.
Text files hash with LF line endings, so Windows and CI checkouts agree.

After changing a precached file:
1. Bump `VERSION` in [service-worker.js](../src/service-worker.js).
2. Rewrite the manifest, then commit it with the change:

```bash
node scripts/check-sw-version.mjs --update
npm run check:sw
```

`--update` refuses to write while `VERSION` is unchanged, so the bump cannot be skipped.

### Vendored Design System
The styles build on [support.webapp](../../support.webapp/README.md), copied into [src/vendor/design/](../src/vendor/design/) by its `vendor` command.
[design.json](../design.json) pins the version and the `neutral` look, and lists `src/css` for the conformance check.
[.gitattributes](../.gitattributes) keeps the vendored bytes exact, so the manifest hashes match on every platform.
Never edit the copy by hand; the check fails on any changed, missing, or extra file:

```bash
node src/vendor/design/bin/check.mjs
```

It also scans `src/css` for raw colors outside token files and for private package tokens.
It warns on deprecated tokens, and on fixed or sticky positions outside the shell.

To move to another release, run `vendor` from the app root, then update the service worker precache:

```bash
npx @gpellicciotta/support.webapp@{{version}} vendor --look neutral --to src/vendor/design
```

The registry route needs a GitHub Packages token in `.npmrc`.
A checkout of support.webapp at the release tag runs the same command as `node {{checkout}}/bin/cli.mjs vendor` without one.
Export it with LF line endings, such as `git -c core.autocrlf=false archive v{{version}}`.
Since 0.5.0 text integrity hashes normalize CRLF to LF, so a CRLF checkout of the vendored copy passes the check.
An LF export still keeps the vendored bytes identical to the release.

### Service Worker Install Validation
The server answers an unknown path with the start page and status 200, so a missing file looks like a good one.
Install stores an entry only when the answer is OK, and, except for `./` and `index.html`, not `text/html`.
One bad entry fails the whole install, drops the partial cache, and the next visit retries.
The fetch handler also never answers a non-navigation request from a cached HTML response, except for the start page.
The bypass repairs nothing and has no offline fallback.
A device that already cached HTML heals only when its new worker activates, after the user accepts the Update toast.

### Service Worker Updates
A new worker precaches its files, then waits; it does not call `skipWaiting()` on install (`TEC-19`).
The page shows a lasting Update toast, "A new version is ready", through the vendored [sw-update.js](../src/vendor/design/js/sw-update.js).
- Update posts `{type: 'skip-waiting'}` to the waiting worker, which calls `skipWaiting()`.
  The page reloads once, when `controllerchange` fires after that click.
- The worker's `activate` handler deletes the previous cache, then claims every open page.
- An ignored toast leaves the app fully usable on the old version; the old worker and its cache keep serving.
- Dismissing the toast hides it until the next start; the waiting worker stays.
- The first install has no waiting worker and no toast: the page already runs the new files.
- Another tab that sees `controllerchange` without an Update click shows a lasting Reload toast.
- Benefit: no open page mixes old modules with new files, so a store migration can rely on one version per tab.
- Database upgrades: a tab closes its connection on `versionchange` and shows the reload banner.
  An upgrade that an old tab blocks fails with "Close other tabs of ToDo's to finish the update."
- Test it by hand: serve version A, load it, serve version B, reload, and confirm the toast appears while the page stays on A.

### App Icons
The icons are the shared todos hexagon of the support.webapp [app icons spec](https://github.com/gpellicciotta/support.webapp/blob/main/docs/specs/app-icons.md).
They are copies from support.webapp `src/img/app-icons/` at tag v0.2.0; never edit them here.
- `blue-flat`: [favicon.ico](../src/favicon.ico), the [SVG favicon](../src/img/todos-icon.svg), and `img/todos-icon-{128,192}.png`.
- The 192 px flat PNG is the sign-in logo and the reminder icon; todos.server uses the 128 px one in mail.
- `blue-dimensional`: [img/install/](../src/img/install/) holds the apple touch icon and the manifest's `any` and `maskable` PNGs.

To update them, copy the same files from a newer support.webapp tag, bump the service worker VERSION, and run `node scripts/check-sw-version.mjs --update`.
The checkbox glyph is Lucide's; [THIRD-PARTY-NOTICES.md](../THIRD-PARTY-NOTICES.md) keeps its ISC notice for the PNG and ICO copies.

---

## Deployment
[pages.yml](../.github/workflows/pages.yml) tests the app, then publishes [src](../src/) to GitHub Pages.
It runs on every push to `main`, and by hand from the Actions tab.
- The test job runs `npm ci`, `npm run check:sw`, the vendored design check, `npm test`, `npm run lint`, and `npm run test:e2e`.
- The deploy job runs only after the test job passes, in the `github-pages` environment.
- It runs `node scripts/stage-site.mjs _site` and uploads `_site/`: `src/` as committed, plus the help files; see Help Files.
- Only one deployment runs at a time; a newer run waits for the current one.

The site is served at the default address, `https://gpellicciotta.github.io/todos.webapp/`.
The app uses relative URLs, so it works under the `/todos.webapp/` sub-path.

### First-Time Setup
Do this once, before the first push of the workflow:
1. Open the repository on GitHub, then Settings, then Pages.
2. Under Build and deployment, set Source to GitHub Actions.
3. Push `main`; the Pages workflow deploys, and its summary shows the site URL.

Settings, then Environments, then `github-pages` limits which branches may deploy.
Keep it limited to `main`.

### Release Procedure
[devops.py](../scripts/devops.py) cuts a release from `main`; the sections above describe what it automates.
The flow is a `Project.release` override, not support-python's `ReleasePipeline`.
That pipeline has no hook for version.js, the service worker, or the lock file, no backend pin, and no atomic push.

```bash
python scripts/devops.py release 0.2.0 --dry-run --backend-dir ../todos   # run the checks, print the plan, change nothing
python scripts/devops.py release 0.2.0 --backend-dir ../todos             # the same, then ask y/N and release
```

1. Preconditions: on `main`, a clean tree, not behind `origin/main` or `origin/plan`, and the tag `v0.2.0` free locally and on `origin`.
   The changelog must start with one `-pre` heading, the version must exceed the last release,
   and every file the release rewrites must hold the text to replace.
2. Checks: the service worker check, the vendored design check, `npm test`, `npm run lint`, `npm run test:e2e`, Ruff, and pytest.
   A dry run runs them too; `--skip-checks` skips them.
3. The plan: the files, the local commits and tag, commits that the push publishes with them, and the exact publish commands.
   A dry run stops here.
   Otherwise the script asks `y/N`; a closed input counts as no. Nothing changes before a yes.
4. Release commit `Released v0.2.0.`, tagged `v0.2.0`: the `-pre` heading becomes `## v0.2.0 [released: {{date}}]`.
   `package.json`, `package-lock.json`, and [version.js](../src/js/version.js) take the version and the build date.
   The service worker `VERSION` and the hash manifest are bumped, then `check:sw` and `npm test` verify the commit.
5. Next commit `Opened v0.2.1-pre development after releasing v0.2.0.`: an empty `-pre` heading and `-pre` versions.
6. Publish: `git push --atomic origin main v0.2.0`, so the tag never reaches `origin` without `main`.
   Then `git push origin plan` and a GitHub release with the changelog entry.
7. With `--backend-dir`: once the tag is on `origin`, the `todosWebappVersion` pin in the todos repository's
   `gradle.properties` becomes `0.2.0`. The script commits it on the checked-out branch there and stops.
   Run it from the repository root, since a relative `--backend-dir` is resolved against the current folder.
   It never pushes that repository and never deploys the server.
8. Follow the Pages run in the Actions tab, then open the site, reload once, and check that the new worker is active.
   One push carries both commits, so the live site reports the next `-pre` version under Settings, About; the tag marks the release commit.

- Options: `--skip-checks` skips the check run and the unit tests of the release commit, `--yes` skips only the question,
  and `--skip-github-release` skips the GitHub release; `--no-github-release` remains as an alias.
- Without `VERSION`, the release takes the `-pre` heading without `-pre`.
- If editing or verifying fails, the script restores the edited files and prints the local state and how to undo it:
  `git tag -d v0.2.0` and `git reset --hard {{sha}}`. A rejected push leaves `origin` unchanged.
- If a step after the push fails, such as the `plan` push, the GitHub release, or the pin, the script finishes the others,
  lists what is left with the command to run, and exits with code 1.
- To redeploy without a new commit, run the Pages workflow by hand from the Actions tab.
- To deploy the server afterward, deploy it from the todos repository, then push its pin commit.

### Hosting Origins
`TEC-11` splits hosting across two origins:
- The Cloud Run server hosts the app at `https://todos.pellicciotta.com/`; the app and its API share that origin.
- GitHub Pages at `https://gpellicciotta.github.io/todos.webapp/` stays a bring-your-own-server copy.
  Its users set the server URL themselves.

Each origin has its own local data, so a copy at one address does not see the data of the other.
Export a backup at one address and import it at the other to move data.

The Pages workflow needs no custom domain, `CNAME` file, or DNS record.

---

## Wireframes
[ui-wireframes.html](design/ui-wireframes.html) previews the screens that [ui-design.md](specs/ui-design.md) describes.
Open the file in a browser; it needs no server or network.

- Change the page in the same commit as the screen it shows.
- Use the class names of the app, and no styles of its own in the previews.
- Copy the icons again after changing a sprite:
  ```bash
  node scripts/sync-wireframe-icons.mjs
  ```
- Check the page and every screen state:
  ```bash
  npx vitest run tests/unit/wireframes.test.js
  npx playwright test tests/e2e/wireframes.spec.js
  ```

The tests fail on errors, network requests, sideways scrolling, missing icons, and classes the app does not know.

---

## Plan Store
Tasks live on the `plan` branch, checked out at `.plan/`; [PLAN.md](../PLAN.md) is a link into that checkout.
A fresh clone has no `.plan/` until you attach the store:

```bash
git clone https://github.com/gpellicciotta/todos.webapp.git
cd todos.webapp
plan init --store branch
```

Publish both refs when pushing: `main` for code and `plan` for tasks.

---

## Task Coordination Protocol
Tasks are managed only through the `plan` CLI:
1. Create: `plan tasks create "{{description}}"`, adding `--protocol adhoc` for small changes.
2. Start: `plan tasks start {{task-id}} --owner @{{agent}}` provisions a branch and worktree for standard tasks.
3. Execute: Work in the resolved workspace, keeping the task file in `.plan/tasks/` current.
4. Finalize: Pass all checks, update `CHANGELOG.md` and documentation, then run `plan tasks stop {{task-id}} --status completed`.
