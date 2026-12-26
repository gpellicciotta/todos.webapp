/**
 * Invitation view: the page an invitation email opens, `#/invitations/{{request-id}}?otp={{code}}` (`SHR-10` to `SHR-12`).
 *
 * It reads who shares which list in which role with the emailed code alone, so it also works before a sign-in.
 * Opening the page answers nothing. Accept needs the invited account: without a live session its button signs in,
 * and the session brings the browser back to this page. Deny needs only the code.
 * A device connected to another account cannot answer; it links to Settings, since switching accounts goes through Disconnect.
 * After Accept the page syncs and opens the list once the store holds it; a slow sync shows a link to Lists meanwhile.
 * An answered or closed invitation leaves the inbox at once, by loading the inbox again.
 * The details come from the service, so they render as text only.
 */

import { ROLE_HINTS, ROLE_LABELS } from '../core/permissions.js';
import { judge, SyncStop } from '../sync/api.js';
import { make, SERVER_WAIT } from '../ui/dom.js';

/** View strings, for the strings module of TEC-13 to absorb. */
const STRINGS = Object.freeze({
  title: (name) => `Join “${name}”`,
  from: (name, email) => (name && name !== email ? `${name} (${email}) shares this list with you.` : `${email} shares this list with you.`),
  role: (label, hint) => (hint ? `Your role: ${label}. ${hint}.` : `Your role: ${label}.`),
  accept: 'Accept', deny: 'Deny',
  signIn: 'Sign in to accept',
  signInHint: (email) => `Sign in as ${email} to accept. This connects the device: its lists and tasks sync with that account.`,
  working: 'Signing in…',
  otherAccount: (invited, current) => `This invitation is for ${invited}, but ${current} is connected on this device.`,
  otherAccountHint: 'Disconnect in Settings, then open the link in the email again.',
  settings: 'Open Settings',
  closedTitle: 'This invitation is no longer open',
  closedText: 'It was answered or cancelled, or it expired. Ask the person who shared the list to invite you again.',
  unreachableTitle: 'The invitation could not be loaded',
  unreachable: 'The service could not be reached. Check the connection and try again.',
  upgrade: 'Update the app, then open the invitation again.',
  refused: 'The service refused the answer.',
  retry: 'Try again',
  acceptedTitle: 'Invitation accepted',
  opening: 'Opening the list…',
  acceptedText: (name) => `You now have access to ${name}. It shows in Lists after the next sync.`,
  lists: 'Open Lists',
  deniedTitle: 'Invitation denied',
  deniedText: (name) => `You get no access to ${name}.`,
  allTasks: 'Go to All tasks',
  notInvited: 'Access to ToDo\'s is by invitation only, and this account has no access yet. Ask the person who shared the list.',
  signInFailed: 'Sign-in did not finish. Try again.',
});

const sameEmail = (one, other) => String(one ?? '').trim().toLowerCase() === String(other ?? '').trim().toLowerCase();

/**
 * Mount the invitation view into its view element.
 * @param {HTMLElement} view the `[data-view="invitation"]` element
 * @param {object} options the dependencies
 * @param {object} options.session the session
 * @param {{send: Function}} options.api the API client
 * @param {{getList: Function, subscribe: Function}} options.store the store facade
 * @param {{syncNow: () => Promise<string>}} [options.sync] the sync engine
 * @param {{refresh: () => Promise<void>}} [options.inbox] the inbox, which may hold a notification of the invitation
 * @param {(hash: string, settings?: {replace?: boolean}) => void} options.navigate opens a route
 * @param {(url: string) => void} [options.assign] opens the Auth URL, `location.assign` by default
 * @returns {{update: (route: object) => void, idle: () => Promise<void>, destroy: () => void}} the screen
 */
export function mountInvitation(view, { session, api, store, sync, inbox, navigate, assign }) {
  const doc = view.ownerDocument;
  const root = make(doc, 'section', 'invitation');
  root.setAttribute('aria-labelledby', 'invitation-title');
  const title = make(doc, 'h2', 'invitation__title');
  title.id = 'invitation-title';
  title.tabIndex = -1;
  const body = make(doc, 'div', 'invitation__body');
  // The region stays in place, so each new message is announced once.
  const message = make(doc, 'p', 'invitation__message');
  message.setAttribute('role', 'status');
  const actions = make(doc, 'div', 'invitation__actions');
  root.append(title, body, message, actions);
  view.replaceChildren(root);

  let route = null;
  let details = null;
  /** What the page shows: `open`, `closed`, `unreachable`, `accepted`, or `denied`. */
  let phase = 'open';
  let busy = false;
  let signingIn = false;
  let problem = '';
  let loading = Promise.resolve();
  let destroyed = false;
  let stopWaiting = () => {};

  /**
   * Create a button.
   * @param {string} label the text
   * @param {() => void} onClick the action
   * @param {string} [variant] the class of a variant
   * @returns {HTMLButtonElement} the button
   */
  function button(label, onClick, variant = '') {
    const element = make(doc, 'button', `button ${variant}`.trim(), label);
    element.type = 'button';
    element.disabled = busy;
    element.addEventListener('click', onClick);
    return element;
  }

  /**
   * Create a link that looks like a button.
   * @param {string} label the text
   * @param {string} href the route
   * @returns {HTMLAnchorElement} the link
   */
  function link(label, href) {
    const element = make(doc, 'a', 'button button--secondary', label);
    element.href = href;
    return element;
  }

  /**
   * Show a title, its lines, a message, and the actions.
   * @param {string} heading the title
   * @param {string[]} lines the text lines
   * @param {string} note the message, such as a problem
   * @param {HTMLElement[]} controls the actions
   * @param {boolean} [isError] whether the message is a problem
   */
  function show(heading, lines, note, controls, isError = false) {
    title.textContent = heading;
    body.replaceChildren(...lines.map((line) => make(doc, 'p', 'invitation__text', line)));
    message.textContent = note;
    message.hidden = !note;
    message.classList.toggle('invitation__message--error', isError);
    actions.replaceChildren(...controls);
    actions.hidden = controls.length === 0;
  }

  /** Show an open invitation with the answers this device can give. */
  function renderOpen() {
    const invited = details['target-user-email'];
    const role = details['target-user-role'];
    const lines = [
      STRINGS.from(details['requester-name'], details['requester-email']),
      STRINGS.role(ROLE_LABELS[role] ?? role, ROLE_HINTS[role]),
    ];
    const heading = STRINGS.title(details['list-name']);
    const account = session.account();
    if (signingIn) {
      show(heading, lines, STRINGS.working, []);
      return;
    }
    if (account && !sameEmail(account.email, invited)) {
      show(heading, [...lines, STRINGS.otherAccountHint], STRINGS.otherAccount(invited, account.email), [link(STRINGS.settings, '#/settings?section=connection')], true);
      return;
    }
    const deny = button(STRINGS.deny, () => answer(false), 'button--secondary');
    if (session.state() === 'connected') {
      show(heading, lines, problem, [deny, button(STRINGS.accept, () => answer(true))], Boolean(problem));
      return;
    }
    show(heading, [...lines, STRINGS.signInHint(invited)], problem, [deny, button(STRINGS.signIn, signIn)], Boolean(problem));
  }

  /** Show the current phase. */
  function render() {
    if (destroyed) {
      return;
    }
    if (phase === 'closed') {
      show(STRINGS.closedTitle, [STRINGS.closedText], '', [link(STRINGS.allTasks, '#/tasks')]);
    }
    else if (phase === 'unreachable') {
      show(STRINGS.unreachableTitle, [], problem, [button(STRINGS.retry, retry)], true);
    }
    else if (phase === 'denied') {
      show(STRINGS.deniedTitle, [STRINGS.deniedText(details['list-name'])], '', [link(STRINGS.allTasks, '#/tasks')]);
    }
    else if (phase === 'accepted') {
      show(STRINGS.acceptedTitle, [], STRINGS.opening, []);
    }
    else if (details) {
      renderOpen();
    }
  }

  /**
   * Name the problem of a request that did not go through.
   * @param {unknown} error the error
   * @returns {string} the text
   */
  function describe(error) {
    if (error instanceof SyncStop) {
      return error.kind === 'upgrade' ? STRINGS.upgrade : STRINGS.unreachable;
    }
    console.error('Invitation failed:', error);
    return STRINGS.unreachable;
  }

  /**
   * Build the path of the invitation with its code.
   * @param {object} [params] more query parameters, before the code
   * @returns {string} the path
   */
  function linkPath(params = {}) {
    const otp = new URLSearchParams(route.query).get('otp') ?? '';
    return `/api/sharing-requests/${encodeURIComponent(route.params.invitationId)}?${new URLSearchParams({ ...params, otp })}`;
  }

  /**
   * Read the details of the invitation in the address.
   * @returns {Promise<void>}
   */
  async function load() {
    const wanted = route;
    let next;
    let loaded = null;
    let trouble;
    try {
      const reply = await api.send('GET', linkPath(), { anonymous: true });
      // A wrong code answers 401: to its holder, the link is as dead as one that is gone.
      next = [400, 401, 404].includes(reply.status) ? 'closed' : judge(reply) === 'done' ? 'open' : 'unreachable';
      loaded = next === 'open' ? reply.body : null;
      trouble = next === 'unreachable' ? STRINGS.unreachable : '';
    }
    catch (error) {
      next = 'unreachable';
      trouble = describe(error);
    }
    if (wanted !== route) {
      return;
    }
    phase = next;
    details = loaded;
    problem = trouble || (phase === 'open' ? problem : '');
    render();
    if (phase === 'closed') {
      inbox?.refresh();
    }
  }

  /** Read the details again after a failure. */
  async function retry() {
    problem = '';
    loading = load();
    await loading;
    title.focus();
  }

  /** Send the browser to Auth, which returns it to this invitation. */
  function signIn() {
    const win = doc.defaultView;
    const returnUrl = new URL('#/connect', win.location.href).href;
    const logoUrl = new URL('img/todos-icon-192.png', win.location.href).href;
    (assign ?? ((url) => win.location.assign(url)))(session.start({ returnUrl, logoUrl, next: route.hash }));
  }

  /**
   * Open a list once the store holds it. A sync that takes longer leaves a link to Lists, and the list still opens when it arrives.
   * @param {string} listId the list
   * @returns {Promise<void>}
   */
  async function openList(listId) {
    let opened = false;
    const check = async () => {
      if (!opened && !destroyed && await store.getList(listId) && !opened && !destroyed) {
        opened = true;
        stopWaiting();
        navigate(`#/lists/${encodeURIComponent(listId)}`, { replace: true });
      }
    };
    const follow = () => check().catch((error) => console.error('Opening the shared list failed:', error));
    const unsubscribe = store.subscribe(follow);
    const timer = setTimeout(() => {
      show(STRINGS.acceptedTitle, [STRINGS.acceptedText(details['list-name'])], '', [link(STRINGS.lists, '#/lists')]);
    }, SERVER_WAIT);
    stopWaiting = () => {
      clearTimeout(timer);
      unsubscribe();
    };
    try {
      await sync?.syncNow();
    }
    catch (error) {
      console.error('Sync after accepting failed:', error);
    }
    await follow();
  }

  /**
   * Answer the invitation.
   * @param {boolean} accept true for Accept
   * @returns {Promise<void>}
   */
  async function answer(accept) {
    if (busy) {
      return;
    }
    busy = true;
    problem = '';
    render();
    let listId = null;
    try {
      const reply = accept
        ? await api.send('PUT', `/api/sharing-requests/${encodeURIComponent(route.params.invitationId)}`, { body: { accept: true } })
        : await api.send('GET', linkPath({ accept: 'false' }), { anonymous: true });
      // 400: the list was deleted meanwhile. 401 on the link: its code stopped working.
      if ([400, 404].includes(reply.status) || (!accept && reply.status === 401)) {
        phase = 'closed';
      }
      else if (judge(reply) === 'done') {
        phase = accept ? 'accepted' : 'denied';
        listId = reply.body?.['list-id'] ?? null;
      }
      else {
        problem = STRINGS.refused;
      }
    }
    catch (error) {
      if (error instanceof SyncStop && error.kind === 'auth') {
        session.expire();
      }
      else {
        problem = describe(error);
      }
    }
    busy = false;
    render();
    if (phase !== 'open') {
      inbox?.refresh();
    }
    if (destroyed) {
      return;
    }
    title.focus();
    if (phase === 'accepted') {
      if (listId) {
        await openList(listId);
      }
      else {
        navigate('#/lists', { replace: true });
      }
    }
  }

  /** Finish an Auth return captured by the shell; the invitation shows Signing in until it settles. */
  function finishReturn() {
    const finishing = session.finish?.();
    if (!finishing) {
      return;
    }
    signingIn = true;
    finishing.catch((error) => {
      if (error?.name !== 'AuthError') {
        console.error('Sign-in failed:', error);
      }
      problem = { 'not-invited': STRINGS.notInvited, network: STRINGS.unreachable }[error?.reason] ?? STRINGS.signInFailed;
    }).then(() => {
      signingIn = false;
      render();
    });
  }

  finishReturn();
  const unsubscribe = session.subscribe(() => {
    if (phase === 'open' && !busy) {
      render();
    }
  });
  return {
    /**
     * Follow the route; another invitation loads its own details.
     * @param {object} next the route
     */
    update(next) {
      if (next.hash === route?.hash) {
        return;
      }
      stopWaiting();
      route = next;
      details = null;
      phase = 'open';
      loading = load();
    },
    idle: () => loading,
    destroy() {
      destroyed = true;
      stopWaiting();
      unsubscribe();
    },
  };
}
