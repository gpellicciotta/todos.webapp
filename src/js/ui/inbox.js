/**
 * Inbox: the bell link and the broadcast banner of the shell, and the inbox view at `#/inbox` (`NTF-1` to `NTF-5`).
 *
 * Both build on the vendored package: `createUnreadButton` draws the bell, `createInbox` the view's rows,
 * and `attachNotices` the broadcast banner. sync/inbox.js stays the service adapter; the view answers the package's
 * `inbox:action` events with its requests.
 * The bell sits before the user button, shows the unread count in a badge, and appears only while connected,
 * so local mode shows nothing of it (`LOC-1`). It links to the inbox view, and is the current page there.
 * The view lists the notifications, most recent first, under the unread and total summary, each with Open
 * for a safe action link. Checked rows take Mark read and Discard from the toolbar, one request each;
 * Discard with every row checked clears the inbox in one request. The top bar names the view, so it has no heading.
 * Until the first load of a connection settles, the view is not ready; after `SERVER_WAIT` it shows the package's
 * loading status, never the empty state.
 * An unread notification that asks for a banner also shows as a banner with Dismiss, which marks it read.
 * The banner, in the shell's full-width broadcast bar, shows the most severe, then newest, one;
 * with more, its "View all" link opens the inbox view.
 * A change the service does not accept leaves the view as it was and shows a toast.
 * All texts come from the service, so they render as text only.
 */

import { actionLink } from '../sync/inbox.js';
import { createInbox, createUnreadButton, INBOX_ACTION_EVENT } from '../../vendor/design/js/inbox.js';
import { attachNotices } from '../../vendor/design/js/notices.js';
import { make, within } from './dom.js';

/** The route of the inbox view. */
export const INBOX_HASH = '#/inbox';

/** Inbox strings, for the strings module of TEC-13 to absorb. */
export const INBOX_STRINGS = Object.freeze({
  button: 'Inbox',
  buttonUnread: (count) => `Inbox, ${count} unread`,
  title: 'Inbox',
  empty: 'No notifications',
  emptyText: 'Announcements and messages from the service show here.',
  offline: 'Offline. Showing the last inbox.',
  open: 'Open',
  markRead: 'Mark read',
  discard: 'Discard',
  selectAll: 'Select all',
  dismiss: 'Dismiss',
  viewAll: (count) => `View all ${count} alerts`,
  failed: 'The service could not be reached. Try again.',
});

/** The package inbox and bell labels, taken from the app strings. */
const INBOX_LABELS = Object.freeze({
  title: INBOX_STRINGS.title,
  listLabel: INBOX_STRINGS.title,
  emptyTitle: INBOX_STRINGS.empty,
  emptyText: INBOX_STRINGS.emptyText,
  open: INBOX_STRINGS.open,
  markRead: INBOX_STRINGS.markRead,
  discard: INBOX_STRINGS.discard,
  selectAll: INBOX_STRINGS.selectAll,
  unreadButton: INBOX_STRINGS.button,
  unreadButtonCount: (count) => INBOX_STRINGS.buttonUnread(count),
});

/** The package banner labels, taken from the app strings. */
const NOTICE_LABELS = Object.freeze({
  dismiss: INBOX_STRINGS.dismiss,
  open: INBOX_STRINGS.open,
  viewAll: INBOX_STRINGS.viewAll,
});

/**
 * Turn an app notification into the record shape of the package.
 * The package tells read from unread by a set read time; the app keeps only the flag.
 * The action address is already resolved against the server, and null when it is not safe (`NTF-7`).
 * @param {object} item the notification of sync/inbox.js
 * @param {string|undefined} server the server URL
 * @returns {object} the package notification
 */
function toPackage(item, server) {
  return {
    id: item.id,
    title: item.title,
    message: item.message,
    type: item.type,
    banner: item.banner,
    'creation-time': item.creationTime,
    'read-time': item.read ? 'read' : null,
    'action-url': actionLink(item, server),
  };
}

/**
 * Make the matching links open in a new tab, without access to this page.
 * A link to a view of this app, such as an invitation, keeps only its route, so it opens in place without a reload.
 * @param {HTMLElement} root the element holding the links
 * @param {string} selector the links
 */
function setLinkTargets(root, selector) {
  const { origin, pathname } = root.ownerDocument.defaultView.location;
  for (const link of root.querySelectorAll(selector)) {
    const url = new URL(link.href);
    if (url.origin === origin && url.pathname === pathname && url.hash.startsWith('#/')) {
      link.setAttribute('href', url.hash);
      continue;
    }
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
  }
}

/**
 * Run a change for each notification in order.
 * @param {Array<number>} ids the notification identifiers
 * @param {(id: number) => Promise<boolean>} change the change of one notification
 * @returns {Promise<boolean>} true when the service accepted every change
 */
async function each(ids, change) {
  let accepted = true;
  for (const id of ids) {
    accepted = (await change(id)) && accepted;
  }
  return accepted;
}

/**
 * Describe the focused control of a row, so the same control can take focus after a rebuild.
 * @param {HTMLElement|null} control the focused element
 * @returns {string|null} the selector of the control within its row
 */
function controlSelector(control) {
  if (control?.dataset.inboxAction) {
    return `[data-inbox-action="${control.dataset.inboxAction}"]`;
  }
  return control?.hasAttribute('data-selection-item') ? '[data-selection-item]' : null;
}

/**
 * The address of the inbox view, as an absolute path the package accepts as a safe link.
 * @param {Document} doc the document
 * @returns {string} the path and the inbox route, such as `/#/inbox`
 */
function inboxHref(doc) {
  return `${doc.defaultView?.location?.pathname || '/'}${INBOX_HASH}`;
}

/**
 * Build the bell and the broadcast banner, and keep them current with the inbox and the session.
 * @param {HTMLElement} slot the element the bell goes into, such as the end of the top bar
 * @param {object} options the dependencies
 * @param {object} options.inbox the inbox
 * @param {object} options.session the session
 * @param {HTMLElement} options.banners the element the broadcast banner goes into
 * @param {{show: (message: string) => void}} options.toaster the toaster
 * @param {(message: string) => void} options.announce speaks a message through the polite live region
 * @param {(hash: string) => void} [options.navigate] opens a route in place, by setting the hash by default
 * @returns {{setCurrent: (current: boolean) => void, destroy: () => void}} the controller
 */
export function attachInbox(slot, { inbox, session, banners, toaster, announce, navigate }) {
  const doc = slot.ownerDocument;
  const open = navigate ?? ((hash) => {
    doc.defaultView.location.hash = hash;
  });
  const announced = new Set();
  const connected = () => session.state() === 'connected';
  const href = inboxHref(doc);

  const bell = createUnreadButton(doc, { labels: INBOX_LABELS, href });
  const button = bell.element;
  slot.prepend(button);

  const notices = attachNotices(banners, {
    document: doc,
    toaster,
    labels: NOTICE_LABELS,
    // A modified click on "View all" opens the inbox in a new tab; a plain click opens it here.
    inboxHref: href,
    isSignedIn: connected,
    onDiscardInbox: async (id) => {
      if (!(await inbox.markRead(id))) {
        toaster.show(INBOX_STRINGS.failed);
      }
    },
    onNavigate: (target, { kind }) => {
      if (kind === 'all') {
        open(INBOX_HASH);
      }
    },
  });

  /** Show the unread count on the bell, and hide the bell without a connection. */
  function renderButton() {
    button.hidden = !connected();
    bell.setCount(button.hidden ? 0 : inbox.unreadCount());
    // The title only repeats the name, which the shell label tooltip shows on hover and focus.
    button.removeAttribute('title');
  }

  /**
   * Show the banner of the unread notifications that ask for one, announcing a newly shown one.
   * @param {string|undefined} server the server URL
   */
  function renderBanners(server) {
    const items = connected() ? inbox.banners() : [];
    notices.setInboxNotifications(items.map((item) => toPackage(item, server)));
    setLinkTargets(banners, '[data-notices-action]');
    const shownId = banners.querySelector('[data-notices-source="inbox"]')?.dataset.noticesId;
    const shown = items.find((item) => String(item.id) === shownId);
    if (shown && !announced.has(shown.id)) {
      announced.add(shown.id);
      announce(shown.title ? `${shown.title}. ${shown.message}` : shown.message);
    }
  }

  /** Bring the bell and the banner up to date. */
  function render() {
    renderButton();
    renderBanners(session.account()?.server);
  }

  const stopInbox = inbox.subscribe(render);
  const stopSession = session.subscribe(render);
  render();

  return {
    /**
     * Mark the bell as the current page while the inbox view shows.
     * @param {boolean} current true on the inbox view
     */
    setCurrent(current) {
      if (current) {
        button.setAttribute('aria-current', 'page');
      }
      else {
        button.removeAttribute('aria-current');
      }
    },

    /** Stop following the inbox and remove the bell and the banners. */
    destroy() {
      stopInbox();
      stopSession();
      bell.destroy();
      notices.destroy();
      button.remove();
      banners.replaceChildren();
    },
  };
}

/**
 * Mount the inbox view: the package inbox without its heading, with the offline note under the summary.
 * A toolbar heads the rows, and stays at the top of the main column while they scroll: Select all,
 * the selected count, and, while rows are checked, Mark read and Discard. It sits inside the selection fieldset,
 * whose controls the package's selection.js follows, so it hides with the rows when the inbox is empty.
 * The rows keep only their Open links: the package's row Mark read and Discard, its Clear selection,
 * and its Discard all footer are left out, as Select all and the toolbar cover them.
 * @param {HTMLElement} view the view element of the main column
 * @param {object} options the dependencies
 * @param {object} options.inbox the inbox
 * @param {{show: (message: string) => void}} options.toaster the toaster
 * @param {object} [options.session] the session, for the server of relative action links
 * @returns {{update: () => void, idle: () => Promise<unknown>, destroy: () => void}} the screen controller
 */
export function mountInbox(view, { inbox, toaster, session }) {
  const doc = view.ownerDocument;
  const list = createInbox(doc, { labels: INBOX_LABELS, showHeader: false });
  list.element.classList.add('inbox-view');
  const note = make(doc, 'p', 'inbox-view__note', INBOX_STRINGS.offline);
  list.element.querySelector('[data-inbox-summary]').after(note);
  const selection = list.element.querySelector('[data-inbox-selection]');
  const toolbar = make(doc, 'div', 'inbox-view__toolbar');
  toolbar.append(selection.querySelector('[data-selection-all]').closest('label'), selection.querySelector('[data-selection-count]'),
    selection.querySelector('[data-selection-bar]'));
  selection.querySelector('[data-inbox-list]').before(toolbar);
  toolbar.querySelector('[data-selection-clear]').remove();
  list.element.querySelector('[data-inbox-discard-all]').parentElement.remove();
  view.append(list.element);

  /** Leave out the package's row Mark read and Discard, which the toolbar's bulk actions replace, and empty action groups. */
  function dropRowActions() {
    for (const button of list.element.querySelectorAll('[data-inbox-item] :is([data-inbox-action="mark-read"], [data-inbox-action="discard"])')) {
      button.remove();
    }
    for (const actions of list.element.querySelectorAll('[data-inbox-item] .inbox__actions:empty')) {
      actions.remove();
    }
  }

  /**
   * Run a change; a refusal shows a toast.
   * @param {Promise<boolean>} change the change
   * @returns {Promise<void>} resolves once the change settled
   */
  async function settle(change) {
    if (!(await change)) {
      toaster.show(INBOX_STRINGS.failed);
    }
  }

  /**
   * Keep focus inside the view when a rebuild removed, hid, or disabled the focused control.
   * @param {string|null} id the identifier of the row that held focus
   * @param {string|null} control the selector of the focused control within its row
   */
  function restoreFocus(id, control) {
    const row = id ? [...list.element.querySelectorAll('[data-inbox-item]')].find((item) => item.dataset.inboxItem === id) : null;
    const target = (row && ((control && row.querySelector(control)) ?? row.querySelector('[data-selection-item]')))
      ?? list.element.querySelector('[data-inbox-item] [data-selection-item]');
    if (target) {
      target.focus();
    }
    else {
      list.element.tabIndex = -1;
      list.element.focus();
    }
  }

  /** @returns {boolean} true while the connection has not answered yet */
  const waiting = () => inbox.status() === 'idle' && session?.state() === 'connected';
  const ready = waiting() ? within(inbox.settled()) : Promise.resolve();

  /** Rebuild the rows, keeping the focus on the same control or its nearest neighbor. */
  function render() {
    const focused = doc.activeElement && list.element.contains(doc.activeElement) ? doc.activeElement : null;
    const id = focused?.closest('[data-inbox-item]')?.dataset.inboxItem ?? null;
    const control = controlSelector(focused);
    if (waiting()) {
      list.setLoading(true);
    }
    else {
      list.setNotifications(inbox.list().map((item) => toPackage(item, session?.account()?.server)));
    }
    dropRowActions();
    setLinkTargets(list.element, '[data-inbox-action="open"]');
    note.hidden = inbox.status() !== 'offline';
    if (focused && (!focused.isConnected || focused.disabled || focused.closest('[hidden]'))) {
      restoreFocus(id, control);
    }
  }

  list.element.addEventListener(INBOX_ACTION_EVENT, (event) => {
    const { action, ids } = event.detail;
    const items = inbox.list();
    const checked = new Set(ids.map(String));
    if (action === 'mark-read') {
      settle(each(items.filter((item) => !item.read && checked.has(String(item.id))).map((item) => item.id), inbox.markRead));
    }
    else if (action === 'discard' && items.length > 0 && items.every((item) => checked.has(String(item.id)))) {
      settle(inbox.clearAll());
    }
    else if (action === 'discard') {
      settle(each(ids, inbox.discard));
    }
  });
  const stop = inbox.subscribe(render);
  render();

  return {
    /** Routes within the view change nothing. */
    update() {},

    /**
     * Wait for the first answer of the service, at most `SERVER_WAIT`.
     * @returns {Promise<unknown>} resolves once the view may show
     */
    idle: () => ready,

    /** Stop following the inbox and empty the view. */
    destroy() {
      stop();
      list.destroy();
      view.replaceChildren();
    },
  };
}
