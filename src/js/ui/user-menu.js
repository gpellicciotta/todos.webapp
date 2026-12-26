/**
 * User menu: the vendored account menu at the end of the top bar, kept current with the session.
 *
 * The menu holds the account, Stats, Recycle bin, Settings, and Help; Foods lives in the navigation when its setting is on.
 * An administrator also sees Admin Console above Help: a plain link to `/admin/` on the account's server, never current.
 * It follows the session's role, so it shows once a sync learns the role and goes on disconnect, without a reload.
 * Local mode shows the person icon named Local User. A connected account shows its initials and its name.
 * The button's hover text and accessible name are the user name. The menu shows the name, then five items,
 * each with its icon: the connection state, which opens Connect, then Stats, Recycle bin, Settings, and Help.
 * The items carry `data-nav`, so the shell marks the current route.
 * An expired session says Sign in needed; the Sign in button sits in the session banner (see views/sync-indicator.js).
 * The menu re-reads the session when it changes and each time it opens; what stays the same keeps its nodes,
 * since a new or moved icon is blank until the browser has loaded its sprite again.
 */

import { attachAccountMenu, initialsOf } from '../../vendor/design/js/account-menu.js';
import { createIcon } from '../../vendor/design/js/icon.js';
import { make } from './dom.js';

export { initialsOf };

/** User menu strings, for the strings module of TEC-13 to absorb. */
export const USER_STRINGS = Object.freeze({
  localUser: 'Local User',
  localOnly: 'Local only',
  connected: 'Connected',
  signInNeeded: 'Sign in needed',
  stats: 'Stats',
  bin: 'Recycle bin',
  foods: 'Foods',
  settings: 'Settings',
  adminConsole: 'Admin Console',
  help: 'Help',
});

/** The sprite of the app's own icons, for items whose glyph the look sprite lacks. */
const APP_ICONS = 'img/icons.svg';
const SVG = 'http://www.w3.org/2000/svg';

/** Menu items after the status item: the route, the navigation key the shell marks, the icon, and the label. */
const LINKS = [
  { hash: '#/stats', nav: 'stats', app: 'stats', label: USER_STRINGS.stats },
  { hash: '#/bin', nav: 'bin', icon: 'bin', label: USER_STRINGS.bin },
  { hash: '#/settings', nav: 'settings', icon: 'settings', label: USER_STRINGS.settings },
  { hash: '#/help', nav: 'help', icon: 'help', label: USER_STRINGS.help },
];

/**
 * Create a menu item link.
 * @param {Document} doc the document
 * @param {string} hash the route
 * @param {string} nav the navigation key the shell marks
 * @returns {HTMLAnchorElement} the item
 */
function item(doc, hash, nav) {
  const link = make(doc, 'a', 'menu__item');
  link.setAttribute('role', 'menuitem');
  link.href = hash;
  link.dataset.nav = nav;
  return link;
}

/**
 * Create an icon from the app's own sprite, with the look of the icons of the look sprite.
 * @param {Document} doc the document
 * @param {string} id the symbol id in the app sprite
 * @returns {SVGSVGElement} the decorative icon
 */
function appIcon(doc, id) {
  const svg = doc.createElementNS(SVG, 'svg');
  svg.setAttribute('class', 'icon');
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('focusable', 'false');
  const use = doc.createElementNS(SVG, 'use');
  use.setAttribute('href', `${APP_ICONS}#${id}`);
  svg.append(use);
  return svg;
}

/**
 * Describe what the user menu shows for the session state.
 * @param {object} session the session
 * @returns {{account: {name: string}|null, status: string, icon: string, admin: string|null}} the view, with the Admin Console URL for an administrator
 */
function describe(session) {
  const state = session.state();
  const account = session.account();
  if (state === 'local' || !account) {
    return { account: null, status: USER_STRINGS.localOnly, icon: 'sync-local', admin: null };
  }
  const isConnected = state === 'connected';
  return {
    account: { name: account.name?.trim() || account.email },
    status: isConnected ? USER_STRINGS.connected : USER_STRINGS.signInNeeded,
    icon: isConnected ? 'sync-synced' : 'sync-sign-in',
    // An expired session keeps the link, since the Admin Console has its own sign-in.
    admin: account.isAdmin ? `${account.server.replace(/\/+$/, '')}/admin/` : null,
  };
}

/**
 * Build the user menu into a slot and keep it current with the session.
 * @param {HTMLElement} slot the element that holds the menu, such as the end of the top bar
 * @param {object} options menu options
 * @param {object} options.session the session
 * @returns {{refresh: () => void, destroy: () => void}} the controller
 */
export function attachUserMenu(slot, { session }) {
  const doc = slot.ownerDocument;
  slot.classList.add('user-menu');

  const root = make(doc, 'div', 'account-menu');
  root.dataset.accountMenu = '';
  const button = make(doc, 'button', 'account-menu__button');
  button.type = 'button';
  const panel = make(doc, 'div', 'menu account-menu__panel');
  panel.id = 'user-panel';
  panel.setAttribute('role', 'menu');
  panel.popover = 'auto';
  const name = make(doc, 'p', 'account-menu__name');
  name.id = 'user-panel-name';
  name.dataset.accountMenuName = '';
  name.setAttribute('aria-hidden', 'true');
  const status = item(doc, '#/connect', 'connect');
  const links = LINKS.map(({ hash, nav, icon, app, label }) => {
    const link = item(doc, hash, nav);
    link.append(app ? appIcon(doc, app) : createIcon(doc, icon), doc.createTextNode(label));
    return link;
  });
  // Admin Console carries no `data-nav`: it leaves the app, so it is never the current item.
  const admin = make(doc, 'a', 'menu__item');
  admin.setAttribute('role', 'menuitem');
  admin.append(appIcon(doc, 'admin'), doc.createTextNode(USER_STRINGS.adminConsole));
  const help = links.at(-1);
  panel.append(name, status, ...links);
  root.append(button, panel);
  slot.append(root);

  let face = null;
  let shownStatus = null;
  let menu = null;

  /** Show the name, the face, and the connection state the session asks for. */
  function refresh() {
    const view = describe(session);
    // Keep the face while it is the same, so the icon does not reload on every open.
    const key = view.account?.name ?? '';
    if (key !== face) {
      face = key;
      menu?.setAccount(view.account);
    }
    if (view.status !== shownStatus) {
      shownStatus = view.status;
      status.replaceChildren(createIcon(doc, view.icon), doc.createTextNode(view.status));
    }
    if (view.admin) {
      admin.href = view.admin;
      if (admin.parentNode !== panel) {
        help.before(admin);
      }
    }
    else {
      admin.remove();
    }
  }

  refresh();
  menu = attachAccountMenu(root, { account: describe(session).account, signedOutLabel: USER_STRINGS.localUser, onOpen: refresh });
  const stopListening = session.subscribe(refresh);

  return {
    refresh,

    /** Stop following the session and remove the menu. */
    destroy() {
      stopListening();
      menu.destroy();
      root.remove();
      slot.classList.remove('user-menu');
    },
  };
}
