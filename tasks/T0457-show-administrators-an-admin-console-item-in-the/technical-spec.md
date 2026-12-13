## Technical Specifications
This is an owner request from 2026-12-13.
The general rule: an app with an Admin Console and a user menu shows administrators an `Admin Console` item.
It comes last, or directly above Help when the menu has Help (dev-guidelines T0202).

### Who Sees It
- The server already names the role: the user object of `GET /api/users/me` has `realms`, which holds `admin` for an administrator.
- `exchangeCode` in `auth.js` reads that object at sign-in but keeps only `name` and `email`; keep whether the user is an administrator too.
- `session.account()` exposes it, such as `isAdmin`; a stored session without it counts as no administrator.
- A session saved before this change has no role. Read `GET /api/users/me` once for it, the next time the app syncs.
- Local mode shows no item and sends no request (`LOC-1`, `LOC-3`).
- An expired session keeps the item, since the Admin Console has its own sign-in.
- This only hides a link: the server checks the role on every admin endpoint.

### Menu Item
- Label `Admin Console`, placed between Settings and Help.
- It links to `/admin/` on the server of the account (`session.account().server`), since the app can connect to another server.
- It is a plain link outside the app's routes, so it never becomes the current item.
- The service worker already leaves `/admin` to the server.
- Icon: the shield with a check mark of Auth, copied into `src/img/icons.svg` from `icon-admin` in `auth/webapp/img/app-icons.svg`:

  ```xml
  <symbol id="admin" viewBox="0 0 24 24">
    <path d="M12 3l8 3v6c0 4.5-3.4 8.2-8 9-4.6-.8-8-4.5-8-9V6Z"/>
    <path d="M9 12l2 2 4-4"/>
  </symbol>
  ```

- Show the item as soon as the session says so, and remove it on disconnect, without reloading the page.

### Documentation
- `requirements.md`: a requirement for the item, and `HLP-1`, which places Help after Settings.
- `ui-design.md`: the User Menu section.
- `ui-wireframes.html` and the user menu specimen of the gallery.

### Declared Files
- `src/js/ui/user-menu.js`
- `src/js/sync/auth.js`
- `src/js/sync/session.js`
- `src/js/sync/pull.js`
- `src/img/icons.svg`
- `src/service-worker.js`
- `tests/unit/user-menu.test.js`
- `tests/unit/session.test.js`
- `tests/e2e/connect.spec.js`
- `docs/requirements.md`
- `docs/specs/ui-design.md`
- `docs/design/ui-wireframes.html`
- `src/demo/visual-style-gallery.html`

### Tests
- Unit: `user-menu.test.js` checks the item, its place above Help, its link, and its icon for an administrator.
  It checks that a normal user, a local user, and a session without the role get no item.
- Unit: `session.test.js` checks that the role is kept, read once for an older session, and dropped on disconnect.
- Integration: `connect.spec.js` signs in as an administrator and as a normal user against the mocked server and opens the menu.

Completion check: npx playwright test connect.spec.js
Size estimate: 13 files, 200 lines
Size note: the role has to travel from the sign-in to the menu; the rest is tests and documentation.
Mechanical command: node scripts/check-sw-version.mjs --update
Mechanical files: scripts/sw-precache-hashes.json
