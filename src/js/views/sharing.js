/**
 * Sharing section of the list editor: invite people, change their role, and stop sharing (`SHR-1` to `SHR-3`).
 *
 * The owner sees two parts: Invite someone, on a sunken card, then People with access. That list names the owner
 * first, then each person with a role drop-down and Stop sharing, or says the list is not shared with anyone yet.
 * Other users see the owner and their own role, read-only. Offline, every control is disabled and a banner says
 * sharing needs a connection (`SHR-6`). In local mode the section only links to the connect flow.
 * Calls: the service's REST API, List Sharing & Collaboration. An invitation is a sharing request, which also
 * reaches an address without an account; the person gets access once they accept it. The service has no call
 * that changes a role, so a change replaces the rule: delete it, then add it back with the new role.
 */

import { can, listRole, ROLE_HINTS, ROLE_LABELS, ROLES } from '../core/permissions.js';
import { judge, SyncStop } from '../sync/api.js';
import { createEditorField } from './editor-panel.js';
import { make as el, spriteIcon } from './task-list.js';

/** Section strings, for the strings module of TEC-13 to absorb. */
const STRINGS = Object.freeze({
  connect: 'Connect to share this list',
  needsConnection: 'Sharing needs a connection.',
  signIn: 'Sign in again to change sharing.',
  upgrade: 'Update the app to change sharing.',
  unreachable: 'The service could not be reached. Try again.',
  refused: 'The service refused that change.',
  owner: 'Owner: ', you: ' (you)', ownRole: 'Your role: ', ownerRole: 'Owner',
  invitePart: 'Invite someone', accessPart: 'People with access', notShared: 'Not shared with anyone yet.',
  pendingPart: 'Pending invitations', noPending: 'No pending invitations.', cancel: 'Cancel invitation',
  email: 'Email address', role: 'Role', invite: 'Invite', roleOf: 'Role of ',
  stop: 'Stop sharing', stopLabel: (email) => `Stop sharing with ${email}`,
  invalidEmail: 'Enter a valid email address.',
  invited: (email) => `Invitation sent to ${email}. Access starts when they accept.`,
  removed: (email) => `${email} no longer has access.`,
  changed: (email, role) => `${email} is now ${ROLE_LABELS[role].toLowerCase()}.`,
});

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/u;
const SHAREABLE = ROLES.filter((role) => role !== 'owner');
const DEFAULT_ROLE = 'task-editor';
let instances = 0;

/**
 * Read a rule of the service as the section shows it.
 * @param {object} rule a `SharingRule`
 * @returns {{id: number, email: string, role: string}} the person
 */
const toPerson = (rule) => ({ id: rule.id, email: rule['shared-with-email'] ?? '', role: rule['shared-role'] });

/**
 * Tell why a reply or a failure stopped a change, as one sentence.
 * @param {unknown} error the failure
 * @returns {string} the sentence
 */
function explain(error) {
  if (error instanceof SyncStop) {
    if (error.kind === 'auth') {
      return STRINGS.signIn;
    }
    if (error.kind === 'upgrade') {
      return STRINGS.upgrade;
    }
    return error.offline ? STRINGS.needsConnection : STRINGS.unreachable;
  }
  return error?.message || STRINGS.refused;
}

/**
 * Send one request and return its JSON body.
 * @param {object} api the API client
 * @param {string} method the HTTP method
 * @param {string} path the path
 * @param {object} [body] the JSON body
 * @returns {Promise<any>} the body
 * @throws {SyncStop} when the service cannot be reached or asks for a sign-in or an upgrade
 * @throws {Error} with the service's message when it refuses the change
 */
async function call(api, method, path, body) {
  const reply = await api.send(method, path, body === undefined ? {} : { body });
  if (judge(reply) !== 'done') {
    throw new Error(reply.body?.message ?? reply.body?.error ?? reply.body?.detail ?? STRINGS.refused);
  }
  return reply.body;
}

/**
 * Create a select of the roles an owner may grant, each with its one-line explanation.
 * @param {Document} doc the document
 * @param {string} name the control name
 * @param {string} role the selected role
 * @param {{short?: boolean}} [options] `short` leaves the explanation out, for the narrow rows of the people
 * @returns {HTMLSelectElement} the select
 */
function roleSelect(doc, name, role, { short = false } = {}) {
  const select = el(doc, 'select', 'field__control');
  select.name = name;
  for (const value of SHAREABLE) {
    const option = doc.createElement('option');
    option.value = value;
    option.textContent = short ? ROLE_LABELS[value] : `${ROLE_LABELS[value]}: ${ROLE_HINTS[value]}`;
    select.append(option);
  }
  select.value = role;
  return select;
}

/**
 * Mount the Sharing section content into its section element.
 * @param {HTMLElement} parent the section element, which already has its title
 * @param {object} options the section options
 * @param {object} options.list the list, with `role`, `owner`, and `sharing`
 * @param {{send: Function}} options.api the API client
 * @param {{state: () => string, account?: Function, subscribe?: Function}} options.session the session
 * @param {{state: () => {status: string}, subscribe: Function, kick?: Function}} [options.sync] the sync engine, which
 *   tells when the connection is lost
 * @returns {{update: (list: object) => void, idle: () => Promise<void>, destroy: () => void}} the section
 */
export function mountSharing(parent, { list: initial, api, session, sync }) {
  const doc = parent.ownerDocument;
  const win = doc.defaultView;
  const id = `sharing-${(instances += 1)}`;
  let list = initial;
  let revision = initial.revision;
  let people = (initial.sharing ?? []).map(toPerson);
  let pending = [];
  let mode = null;
  // The status line of the part where the last change ran: `status` under Invite, `access` under People with access.
  let message = { text: '', part: 'status' };
  let busy = false;
  let chain = Promise.resolve();
  let destroyed = false;
  let expiryTimer = null;
  const root = el(doc, 'div', 'sharing');
  parent.append(root);
  let parts = null;

  /** @returns {boolean} true while the device is connected to the service */
  const online = () => win?.navigator?.onLine !== false && sync?.state?.().status !== 'offline';

  /** Show the message in the status line of its part, clearing the other one. */
  function showMessage() {
    if (!parts) {
      return;
    }
    const target = parts[message.part] ?? parts.status;
    for (const line of [parts.status, parts.access, parts.pendingStatus]) {
      if (line) {
        line.textContent = line === target ? message.text : '';
        line.hidden = !line.textContent;
      }
    }
  }

  /**
   * Set the status line of a part.
   * @param {string} text the sentence
   * @param {'status'|'access'} part the part where the change ran
   */
  function setMessage(text, part) {
    message = { text, part };
    showMessage();
  }

  /** Disable every control while offline or while a change runs, and show the offline banner. */
  function lock() {
    if (!parts) {
      return;
    }
    const offline = !online();
    parts.offline.hidden = !offline;
    for (const control of root.querySelectorAll('button, select, input')) {
      control.disabled = offline || busy;
    }
  }

  /**
   * Run one change after the earlier ones, with the controls locked; a failure goes to the status line of its part.
   * @param {() => Promise<void>} task the change
   * @param {'status'|'access'} [part] the part where the change runs
   * @returns {Promise<void>} resolves once it ran
   */
  function run(task, part = 'access') {
    chain = chain.then(async () => {
      if (destroyed) {
        return;
      }
      busy = true;
      lock();
      try {
        await task();
      }
      catch (error) {
        setMessage(explain(error), part);
      }
      finally {
        busy = false;
        draw();
      }
    });
    return chain;
  }

  /** Read the people from the service; the owner is the only one who may. */
  async function reload() {
    if (session.state() === 'local' || !can(listRole(list), 'share-list') || !online()) {
      return;
    }
    try {
      people = (await call(api, 'GET', `/api/lists/${list.id}/sharing`)).map(toPerson);
    }
    catch {
      // The people of the last sync stay on screen.
    }
    if (session.serverInfo?.capabilities().pendingInvitations ?? true) {
      try {
        pending = await call(api, 'GET', `/api/lists/${list.id}/sharing-requests`);
      }
      catch {
        // Keep the last successful read while disconnected.
      }
    }
  }

  /**
   * Change the role of a person: the service has no change call, so the rule goes and comes back with the new role.
   * A refused new role puts the old one back.
   * @param {{id: number, email: string, role: string}} person the person
   * @param {string} role the new role
   */
  function change(person, role) {
    return run(async () => {
      const grant = (granted) => call(api, 'POST', `/api/lists/${list.id}/sharing`, { 'target-user-email': person.email, 'target-user-role': granted });
      await call(api, 'DELETE', `/api/lists/${list.id}/sharing/${person.id}`);
      try {
        await grant(role);
        setMessage(STRINGS.changed(person.email, role), 'access');
      }
      catch (error) {
        await grant(person.role).catch(() => {});
        setMessage(explain(error), 'access');
      }
      await reload();
      sync?.kick?.();
    });
  }

  /**
   * Stop sharing the list with a person.
   * @param {{id: number, email: string}} person the person
   */
  function stopSharing(person) {
    return run(async () => {
      await call(api, 'DELETE', `/api/lists/${list.id}/sharing/${person.id}`);
      setMessage(STRINGS.removed(person.email), 'access');
      await reload();
      sync?.kick?.();
    });
  }

  /** Ask before sending the invitation. */
  function invite() {
    if (parts.form.nextElementSibling?.getAttribute('aria-label') === 'Confirm invitation') {
      return;
    }
    const { email, role } = parts;
    const address = email.control.value.trim();
    if (!EMAIL.test(address)) {
      email.setError(STRINGS.invalidEmail);
      return chain;
    }
    email.setError(null);
    const chosenRole = role.value;
    const button = parts.form.querySelector('[data-sharing="invite"]');
    button.hidden = true;
    const close = () => {
      question.remove();
      button.hidden = false;
      button.focus();
    };
    const question = confirmation('Confirm invitation', `Send an invitation email to ${address} as ${ROLE_LABELS[chosenRole]}?`, 'Cancel', 'Invite', close, () => {
      question.remove();
      button.hidden = false;
      sendInvitation(address, chosenRole);
    }, 'confirm-invite');
    parts.form.after(question);
    question.querySelector('button').focus();
  }

  /** Send the confirmed invitation. */
  function sendInvitation(address, chosenRole) {
    const { email } = parts;
    return run(async () => {
      await call(api, 'POST', '/api/sharing-requests', { 'list-id': list.id, 'target-user-email': address, 'target-user-role': chosenRole });
      await reload();
      email.control.value = '';
      setMessage(STRINGS.invited(address), 'status');
    }, 'status');
  }

  /** Build a keyboard-accessible inline question. */
  function confirmation(label, text, cancelText, confirmText, cancel, confirm, action, danger = false) {
    const group = el(doc, 'div', 'inline-confirm');
    group.setAttribute('role', 'group');
    group.setAttribute('aria-label', label);
    const actions = el(doc, 'div', 'inline-confirm__actions');
    const keep = el(doc, 'button', 'button button--secondary', cancelText);
    const accept = el(doc, 'button', danger ? 'button button--danger' : 'button', confirmText);
    keep.type = accept.type = 'button';
    accept.dataset.sharing = action;
    keep.addEventListener('click', cancel);
    accept.addEventListener('click', confirm);
    group.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') {
        event.stopPropagation();
        cancel();
      }
    });
    actions.append(keep, accept);
    group.append(el(doc, 'p', 'inline-confirm__text', text), actions);
    return group;
  }

  /** Create an invitation row with its local sending day and cancellation action. */
  function pendingRow(request) {
    const email = request['target-user-email'];
    const date = new Date(request['created-at']);
    const today = new Date();
    const day = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    const sent = new Date(date.getFullYear(), date.getMonth(), date.getDate());
    const yesterday = new Date(day);
    yesterday.setDate(yesterday.getDate() - 1);
    const label = sent.getTime() === day.getTime() ? 'Today' : sent.getTime() === yesterday.getTime() ? 'Yesterday' : date.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
    const row = el(doc, 'li', 'sharing__person');
    const details = el(doc, 'span', 'sharing__role', `Invited as ${ROLE_LABELS[request['target-user-role']] ?? request['target-user-role']} · ${label}`);
    details.title = date.toLocaleString();
    const button = el(doc, 'button', 'button button--secondary', STRINGS.cancel);
    button.type = 'button';
    button.setAttribute('aria-label', `Cancel the invitation of ${email}`);
    button.addEventListener('click', () => run(async () => {
      await call(api, 'DELETE', `/api/sharing-requests/${request.id}`);
      pending = pending.filter((item) => item.id !== request.id);
      setMessage(`Invitation to ${email} cancelled.`, 'pendingStatus');
    }, 'pendingStatus'));
    row.append(el(doc, 'span', 'sharing__email', email), details, button);
    return row;
  }

  /**
   * Create one person's row for the owner.
   * @param {{id: number, email: string, role: string}} person the person
   * @returns {HTMLLIElement} the row
   */
  function personRow(person) {
    const row = el(doc, 'li', 'sharing__person');
    row.dataset.sharing = 'person';
    const select = roleSelect(doc, 'role', person.role, { short: true });
    select.classList.add('sharing__role-select');
    select.title = ROLE_HINTS[person.role] ?? '';
    select.setAttribute('aria-label', `${STRINGS.roleOf}${person.email}`);
    select.addEventListener('change', () => change(person, select.value));
    const button = el(doc, 'button', 'button button--secondary', STRINGS.stop);
    button.type = 'button';
    button.setAttribute('aria-label', STRINGS.stopLabel(person.email));
    button.addEventListener('click', () => {
      button.hidden = true;
      select.hidden = true;
      const close = () => {
        question.remove();
        button.hidden = false;
        select.hidden = false;
        button.focus();
      };
      const question = confirmation(STRINGS.stopLabel(person.email), 'Stop sharing this list?', 'Keep', STRINGS.stop, close, () => {
        question.remove();
        button.hidden = false;
        select.hidden = false;
        stopSharing(person);
      }, 'confirm-stop', true);
      question.classList.add('sharing__confirm');
      row.append(question);
      question.querySelector('button').focus();
    });
    row.append(el(doc, 'span', 'sharing__email', person.email), select, button);
    return row;
  }

  /**
   * Create one part of the owner's section, under its title.
   * @param {string} title the part title
   * @param {string} [modifier] the part modifier class
   * @returns {HTMLDivElement} the part
   */
  function part(title, modifier) {
    const element = el(doc, 'div', modifier ? `sharing__part ${modifier}` : 'sharing__part');
    element.append(el(doc, 'h4', 'sharing__part-title', title));
    return element;
  }

  /**
   * Build the controls of a connected list; `draw` fills them. Only the owner gets the invite card and the people.
   * @param {boolean} owns whether the user owns the list
   */
  function build(owns) {
    const owner = owns ? el(doc, 'li', 'sharing__person') : el(doc, 'p', 'sharing__owner');
    owner.dataset.sharing = 'owner';
    const ownRole = el(doc, 'p', 'sharing__role');
    ownRole.dataset.sharing = 'own-role';
    const offline = el(doc, 'div', 'banner');
    offline.dataset.sharing = 'offline';
    offline.setAttribute('role', 'status');
    offline.hidden = true;
    offline.append(spriteIcon(doc, 'alert', 'icon banner__icon'), el(doc, 'p', 'banner__text', STRINGS.needsConnection));
    const status = el(doc, 'p', 'sharing__status');
    status.dataset.sharing = 'status';
    status.setAttribute('role', 'status');
    status.hidden = true;
    parts = { offline, owner, ownRole, status };
    if (!owns) {
      root.replaceChildren(offline, owner, ownRole, status);
      return;
    }
    const ownerName = el(doc, 'span', 'sharing__email');
    owner.append(ownerName, el(doc, 'span', 'sharing__role', STRINGS.ownerRole));
    const rows = el(doc, 'ul', 'sharing__people');
    const notShared = el(doc, 'p', 'sharing__status', STRINGS.notShared);
    notShared.dataset.sharing = 'empty';
    const access = el(doc, 'p', 'sharing__status');
    access.dataset.sharing = 'access-status';
    access.setAttribute('role', 'status');
    access.hidden = true;
    const form = el(doc, 'div', 'sharing__invite');
    const email = createEditorField(doc, { label: STRINGS.email, name: 'email', type: 'email', messages: { typeMismatch: STRINGS.invalidEmail } });
    email.control.autocomplete = 'off';
    const roleField = el(doc, 'div', 'field');
    const roleLabel = el(doc, 'label', 'field__label', STRINGS.role);
    const role = roleSelect(doc, 'invite-role', DEFAULT_ROLE);
    role.id = `${id}-role`;
    roleLabel.htmlFor = role.id;
    roleField.append(roleLabel, role);
    const button = el(doc, 'button', 'button', STRINGS.invite);
    button.type = 'button';
    button.dataset.sharing = 'invite';
    button.addEventListener('click', invite);
    email.control.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' && !event.isComposing) {
        event.preventDefault();
        invite();
      }
    });
    form.append(email.element, roleField, button);
    const invitePart = part(STRINGS.invitePart, 'sharing__part--invite');
    invitePart.append(form, status);
    const accessPart = part(STRINGS.accessPart);
    accessPart.append(rows, notShared, access);
    const pendingPart = part(STRINGS.pendingPart);
    const pendingRows = el(doc, 'ul', 'sharing__people');
    const noPending = el(doc, 'p', 'sharing__status', STRINGS.noPending);
    const pendingStatus = el(doc, 'p', 'sharing__status');
    pendingStatus.setAttribute('role', 'status');
    pendingPart.append(pendingRows, noPending, pendingStatus);
    root.replaceChildren(offline, invitePart, accessPart, pendingPart);
    Object.assign(parts, { ownerName, rows, notShared, access, form, email, role, pendingPart, pendingRows, noPending, pendingStatus });
  }

  /** Show the section for the current list, session, and connection. */
  function draw() {
    if (destroyed) {
      return;
    }
    const connected = session.state() !== 'local';
    if (!connected) {
      if (mode !== 'local') {
        const link = el(doc, 'a', 'sharing__connect', STRINGS.connect);
        link.href = '#/connect';
        root.replaceChildren(link);
        parts = null;
        mode = 'local';
      }
      return;
    }
    const role = listRole(list);
    const owns = can(role, 'share-list');
    if (mode !== (owns ? 'owner' : 'member')) {
      build(owns);
      mode = owns ? 'owner' : 'member';
    }
    const name = list.owner?.name || list.owner?.email || session.account?.()?.name || session.account?.()?.email || '';
    parts.owner.hidden = !name;
    if (owns) {
      parts.pendingPart.hidden = !(session.serverInfo?.capabilities().pendingInvitations ?? true);
      parts.ownerName.textContent = `${name}${STRINGS.you}`;
      // Rows change only with the people: a row that a sync state change replaced would drop a click in flight.
      const shownPeople = JSON.stringify(people);
      if (parts.shownPeople !== shownPeople) {
        parts.shownPeople = shownPeople;
        parts.rows.replaceChildren(parts.owner, ...people.map(personRow));
      }
      parts.notShared.hidden = people.length > 0;
      const open = pending.filter((request) => new Date(request['expires-at']) > new Date());
      win.clearTimeout(expiryTimer);
      const nextExpiry = Math.min(...open.map((request) => new Date(request['expires-at']).getTime()));
      if (Number.isFinite(nextExpiry)) {
        expiryTimer = win.setTimeout(draw, Math.min(2147483647, Math.max(1, nextExpiry - Date.now())));
      }
      const shownPending = JSON.stringify(open);
      if (parts.shownPending !== shownPending) {
        parts.shownPending = shownPending;
        parts.pendingRows.replaceChildren(...open.map(pendingRow));
      }
      parts.noPending.hidden = open.length > 0;
    }
    else {
      parts.owner.textContent = `${STRINGS.owner}${name}`;
      parts.ownRole.textContent = `${STRINGS.ownRole}${ROLE_LABELS[role] ?? role}${ROLE_HINTS[role] ? `. ${ROLE_HINTS[role]}.` : ''}`;
    }
    showMessage();
    lock();
  }

  const stops = [];
  let wasOnline = online();
  let hadPending = session.serverInfo?.capabilities().pendingInvitations ?? true;

  /** Show the section for the connection as it is now; reading the people again once it came back. */
  const follow = () => {
    draw();
    const now = online();
    const hasPending = session.serverInfo?.capabilities().pendingInvitations ?? true;
    if (now && (!wasOnline || (hasPending && !hadPending))) {
      run(reload);
    }
    wasOnline = now;
    hadPending = hasPending;
  };
  for (const source of [sync, session]) {
    if (source?.subscribe) {
      stops.push(source.subscribe(follow));
    }
  }
  win?.addEventListener('online', follow);
  win?.addEventListener('offline', follow);
  draw();
  run(reload);

  return {
    /**
     * Follow a change of the list, such as another role or other people after a sync.
     * @param {object} next the list
     */
    update(next) {
      const changed = next.revision !== revision;
      revision = next.revision;
      list = next;
      if (changed && can(listRole(next), 'share-list') && !busy) {
        people = (next.sharing ?? []).map(toPerson);
        run(reload);
      }
      draw();
    },
    idle: () => chain,
    destroy() {
      destroyed = true;
      win.clearTimeout(expiryTimer);
      stops.forEach((stop) => stop());
      win?.removeEventListener('online', follow);
      win?.removeEventListener('offline', follow);
      root.remove();
    },
  };
}
