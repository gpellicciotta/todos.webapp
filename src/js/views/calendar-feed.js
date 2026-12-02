import { judge } from '../sync/api.js';
import { make } from '../ui/dom.js';
import { confirmDialog } from '../../vendor/design/js/dialog.js';

/** Mount private calendar feed controls for one account or list scope. */
export function mountCalendarFeed(parent, { listId = null, api, session, sync, toaster } = {}) {
  const doc = parent.ownerDocument;
  const win = doc.defaultView;
  const root = make(doc, 'div', 'calendar-feed');
  parent.append(root);
  let feed = null;
  let loaded = false;
  let busy = false;
  let destroyed = false;
  let chain = Promise.resolve();
  let message = '';
  let previousLocal = session.state() === 'local';
  let previousOnline = online();
  let openDialog = null;

  function online() {
    return win.navigator.onLine !== false && sync?.state?.().status !== 'offline';
  }

  async function call(method, path, body) {
    const reply = await api.send(method, path, body === undefined ? {} : { body });
    if (judge(reply) !== 'done') {
      throw new Error('The calendar link could not be updated. Try again.');
    }
    return reply.body;
  }

  function run(action) {
    chain = chain.then(async () => {
      if (destroyed) {
        return;
      }
      busy = true;
      draw();
      try {
        await action();
        message = '';
      }
      catch {
        message = 'The calendar link could not be loaded or updated. Try again.';
      }
      finally {
        busy = false;
        draw();
      }
    });
    return chain;
  }

  async function load() {
    if (!online() || session.state() === 'local' || !api) {
      return;
    }
    const feeds = await call('GET', '/api/calendar-feeds');
    feed = feeds.find((item) => (item['list-id'] ?? null) === listId) ?? null;
    loaded = true;
  }

  function action(label, callback, disabled = false) {
    const button = make(doc, 'button', 'button button--secondary', label);
    button.type = 'button';
    button.disabled = disabled;
    button.addEventListener('click', callback);
    return button;
  }

  async function confirmChange(opener, kind) {
    const dialog = make(doc, 'dialog', 'dialog');
    const header = make(doc, 'div', 'dialog__header');
    const title = make(doc, 'h2', 'dialog__title', `${kind} calendar link?`);
    title.id = `calendar-${kind.toLowerCase()}-title`;
    dialog.setAttribute('aria-labelledby', title.id);
    header.append(title);
    const body = make(doc, 'div', 'dialog__body');
    body.append(make(doc, 'p', '', 'Calendar apps using the current link will stop updating.'));
    const actions = make(doc, 'div', 'dialog__actions');
    const cancel = action('Cancel', () => {});
    cancel.dataset.dialogClose = 'cancel';
    const confirm = action(`${kind} link`, () => {});
    confirm.dataset.dialogClose = 'confirm';
    actions.append(cancel, confirm);
    dialog.append(header, body, actions);
    parent.append(dialog);
    openDialog = dialog;
    const accepted = await confirmDialog(dialog, { opener });
    openDialog = null;
    dialog.remove();
    if (!accepted || !online() || destroyed) {
      return;
    }
    await run(async () => {
      if (kind === 'Reset') {
        feed = await call('POST', `/api/calendar-feeds/${feed.id}/rotate`);
        toaster?.show('Calendar link reset.');
      }
      else {
        await call('DELETE', `/api/calendar-feeds/${feed.id}`);
        feed = null;
      }
    });
  }

  function draw() {
    if (destroyed) {
      return;
    }
    root.replaceChildren();
    if (session.state() === 'local') {
      const link = make(doc, 'a', 'sharing__connect', 'Connect to create a calendar link.');
      link.href = '#/connect';
      root.append(link);
      return;
    }
    root.append(make(doc, 'p', 'settings__hint', 'Subscribe to your tasks in a calendar app with a private link.'));
    if (!online()) {
      const offline = make(doc, 'p', 'settings__hint', 'Connect to the internet to change this link.');
      offline.setAttribute('role', 'status');
      root.append(offline);
    }
    if (message) {
      const status = make(doc, 'p', 'settings__hint', message);
      status.setAttribute('role', 'status');
      root.append(status);
    }
    if (feed) {
      const input = make(doc, 'input', 'field__control');
      input.type = 'text';
      input.readOnly = true;
      input.value = feed.url;
      input.setAttribute('aria-label', 'Calendar link');
      root.append(input);
      const actions = make(doc, 'div', 'calendar-feed__actions');
      actions.append(action('Copy link', () => run(async () => {
        await win.navigator.clipboard.writeText(feed.url);
        toaster?.show('Calendar link copied.');
      }), busy));
      for (const kind of ['Reset', 'Remove']) {
        actions.append(action(`${kind} link`, (event) => confirmChange(event.currentTarget, kind), busy || !online()));
      }
      root.append(actions);
    }
    else {
      if (message && online() && !loaded) {
        root.append(action('Retry', () => run(load), busy));
      }
      root.append(action('Create calendar link', () => run(async () => {
        feed = await call('POST', '/api/calendar-feeds', { 'list-id': listId });
        loaded = true;
      }).then(() => root.querySelector('input')?.focus()), busy || !online() || !loaded));
    }
  }

  function follow() {
    const local = session.state() === 'local';
    const nowOnline = online();
    if (local === previousLocal && nowOnline === previousOnline) {
      return;
    }
    if (local && !previousLocal) {
      feed = null;
      loaded = false;
    }
    if (!local && nowOnline && (previousLocal || !previousOnline)) {
      run(load);
    }
    previousLocal = local;
    previousOnline = nowOnline;
    draw();
  }
  const stops = [session, sync].filter((source) => source?.subscribe).map((source) => source.subscribe(follow));
  win.addEventListener('online', follow);
  win.addEventListener('offline', follow);
  draw();
  if (!previousLocal) {
    run(load);
  }
  return {
    idle: () => chain,
    destroy() {
      destroyed = true;
      openDialog?.close('cancel');
      stops.forEach((stop) => stop());
      win.removeEventListener('online', follow);
      win.removeEventListener('offline', follow);
      root.remove();
    },
  };
}
