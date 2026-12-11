/**
 * Editor panel: the frame of the editors and the view options in the shell's `[data-editor-slot]` element.
 *
 * An editor route mounts its editor into a panel with a title, a close button, an optional heading, and a scrolling body.
 * Wide layouts show the panel at the right of the rows; compact layouts show it over the main column.
 * Escape in a field changed since it got focus restores its on-focus value and keeps the panel open (Rule 1).
 * Escape elsewhere, or in an unchanged field, closes the panel (`TSK-1`).
 * Closing returns focus to the control that opened the panel, or to the editor's own return target.
 * Close and Escape first ask "Discard changes?" while the editor's `hasChanges` reports an unsaved edit (Rule 2).
 * A panel appears only once its editor is ready, so it never shows placeholder or late content.
 * One that takes longer than `INDICATOR_DELAY` shows a pulsing skeleton meanwhile, with a working Close;
 * while switching editors, the previous panel stays, inert, until that skeleton takes its place.
 * Editor fields come from the vendored field.js, whose errors also reach a polite live region.
 */

import { confirmDialog } from '../../vendor/design/js/dialog.js';
import { createField } from '../../vendor/design/js/field.js';
import { INDICATOR_DELAY, loadingStatus } from '../ui/dom.js';
import { attachFieldRestore } from '../ui/field-restore.js';
import { headingSkeleton, panelSkeleton } from '../ui/skeleton.js';
import { spriteIcon } from './task-list.js';

/** Panel strings, for the strings module of TEC-13 to absorb. */
const STRINGS = Object.freeze({
  close: { task: 'Close the task editor', list: 'Close the list editor', food: 'Close the food editor', 'view-options': 'Close the view options' },
  discardTitle: 'Discard changes?', keep: 'Keep editing', discard: 'Discard',
  discardText: { task: 'You have unsaved changes to this task. Closing discards them.' },
  discardTextOther: 'You have unsaved changes. Closing discards them.',
});

/**
 * Ask whether to discard the unsaved changes of an editor before its panel closes.
 * @param {HTMLElement} parent the panel, which holds the dialog while it is open
 * @param {string} name the editor name
 * @param {HTMLElement|null} opener gets focus back when the user keeps editing
 * @returns {Promise<boolean>} true to discard the changes and close
 */
async function confirmDiscard(parent, name, opener) {
  const doc = parent.ownerDocument;
  const id = `editor-discard-${(instances += 1)}`;
  const make = (tag, className, text = '') => Object.assign(doc.createElement(tag), { className, textContent: text });
  const dialog = make('dialog', 'dialog');
  dialog.setAttribute('aria-labelledby', `${id}-title`);
  const header = make('div', 'dialog__header');
  const title = make('h2', 'dialog__title', STRINGS.discardTitle);
  title.id = `${id}-title`;
  header.append(title);
  const body = make('div', 'dialog__body');
  body.append(make('p', '', STRINGS.discardText[name] ?? STRINGS.discardTextOther));
  const actions = make('div', 'dialog__actions');
  for (const [value, text, className] of [['cancel', STRINGS.keep, 'button button--secondary'], ['discard', STRINGS.discard, 'button button--danger']]) {
    const button = make('button', className, text);
    button.type = 'button';
    button.dataset.dialogClose = value;
    actions.append(button);
  }
  dialog.append(header, body, actions);
  parent.append(dialog);
  const discard = await confirmDialog(dialog, { opener: opener ?? undefined });
  dialog.remove();
  return discard;
}

let instances = 0;

/**
 * Create an editor field with the vendored `createField`, keeping the errors that the editor sets.
 * The editors validate on change and on save, so a blur or an edit re-shows the editor's error instead of clearing it;
 * native constraints, such as an email type, still apply first.
 * @param {Document} doc the document
 * @param {object} options the `createField` options, such as `label`, `name`, `tag`, `type`, and `hideLabel`
 * @returns {ReturnType<typeof createField>} the field controller, whose `setError` the editor calls
 */
export function createEditorField(doc, options) {
  let error = null;
  const field = createField(doc, { ...options, validate: () => error });
  const setError = field.setError;
  field.setError = (message) => {
    error = message || null;
    setError(message);
  };
  return field;
}

/**
 * Create the editor panel controller of a slot.
 * @param {object} options panel options
 * @param {HTMLElement} options.slot the `[data-editor-slot]` element
 * @param {Object<string, Function>} options.editors mount functions by editor name, such as `task`;
 *   each gets the panel, the route, and the context, and returns `{destroy, returnFocus?, ready?, reveal?, hasChanges?}`.
 *   An editor with a `ready` promise stays out of the slot until it resolves, and for good when it resolves to `false`.
 *   `reveal({focus})` runs once the panel shows, so initial focus, scrolling, and sizing belong there.
 * @param {() => void} options.close leaves the editor route, which then calls `update` again
 * @param {object} [options.context] passed to every mount function, such as the store and the toaster
 * @param {() => HTMLElement|null} [options.fallbackFocus] gets focus on close when no return target is left
 * @returns {{update: (route: object) => void, destroy: () => void}} the controller
 */
export function createEditorPanel({ slot, editors, close, context = {}, fallbackFocus = () => null }) {
  const doc = slot.ownerDocument;
  /** The shown editor, the one that is not ready yet, and the skeleton that stands in for it. */
  let open = null;
  let pending = null;
  let skeleton = null;
  let timer = null;
  // Editors mount here until they are ready, so the slot holds only what shows.
  const stage = doc.createElement('div');
  stage.hidden = true;
  const wait = doc.createElement('div');
  wait.className = 'editor-wait visually-hidden';
  wait.setAttribute('role', 'status');
  slot.after(stage, wait);

  /** Drop the skeleton, putting the previous panel back, or keep the skeleton from showing. */
  function stopWaiting() {
    clearTimeout(timer);
    wait.replaceChildren();
    if (!skeleton) {
      return;
    }
    skeleton = null;
    slot.replaceChildren(...(open ? [open.element] : []));
    slot.hidden = !open;
  }

  /** Put the skeleton of the pending editor in the slot, in the place of the previous panel, without taking focus. */
  function showWaiting() {
    const entry = pending;
    const title = entry.element.querySelector('.editor-panel__header > .editor-panel__title')?.textContent;
    const element = doc.createElement('aside');
    element.className = 'editor-panel editor-panel--skeleton';
    element.setAttribute('aria-label', title || 'Task');
    const header = doc.createElement('div');
    header.className = 'editor-panel__header';
    if (title && entry.name !== 'task') {
      const heading = doc.createElement('h2');
      heading.className = 'editor-panel__title';
      heading.textContent = title;
      header.append(heading);
    }
    else {
      // The task editor's own header class, so the placeholder heading and Close sit where the real ones will.
      header.classList.add('task-editor__header');
      header.append(headingSkeleton(doc));
    }
    const button = doc.createElement('button');
    button.className = 'icon-button';
    button.type = 'button';
    button.setAttribute('aria-label', STRINGS.close[entry.name] ?? STRINGS.close.task);
    button.append(spriteIcon(doc, 'close'));
    button.addEventListener('click', () => {
      if (pending === entry) {
        close();
      }
    });
    header.append(button);
    const body = doc.createElement('div');
    body.className = 'editor-panel__body';
    body.setAttribute('aria-busy', 'true');
    body.append(...panelSkeleton(doc, entry.name === 'task'));
    element.append(header, body);
    skeleton = element;
    slot.replaceChildren(element);
    slot.hidden = false;
    wait.replaceChildren(loadingStatus(doc));
  }

  /** Drop the editor that is not ready yet. */
  function discard() {
    if (!pending) {
      return;
    }
    const { controller, element } = pending;
    pending = null;
    stopWaiting();
    controller.destroy();
    element.remove();
  }

  /** Put the ready editor in the place of the shown one. */
  function reveal() {
    const next = pending;
    pending = null;
    stopWaiting();
    // Focus that the user moved elsewhere while waiting stays there.
    const focus = doc.activeElement === doc.body || doc.activeElement === next.focused;
    open?.controller.destroy();
    open = next;
    slot.replaceChildren(next.element);
    slot.hidden = false;
    next.controller.reveal?.({ focus });
  }

  /**
   * Close the shown and the pending editor, and empty the slot.
   * @param {boolean} refocus whether focus returns to the opener
   */
  function unmount(refocus) {
    const last = open ?? pending;
    if (!last) {
      return;
    }
    const hadFocus = slot.contains(doc.activeElement) || doc.activeElement === doc.body;
    const target = last.controller.returnFocus?.() ?? (last.opener?.isConnected ? last.opener : null) ?? fallbackFocus();
    discard();
    open?.controller.destroy();
    open = null;
    slot.replaceChildren();
    slot.hidden = true;
    if (refocus && hadFocus) {
      target?.focus();
    }
  }

  /**
   * Build an empty panel for an editor.
   * @param {string} name the editor name
   * @returns {{element: HTMLElement, body: HTMLElement, document: Document, setTitle: Function, setHeading: Function, close: Function}} the panel
   */
  function buildPanel(name) {
    const id = `editor-panel-${(instances += 1)}`;
    const element = doc.createElement('aside');
    element.className = 'editor-panel';
    element.setAttribute('aria-labelledby', `${id}-title`);
    const header = doc.createElement('div');
    header.className = 'editor-panel__header';
    const title = doc.createElement('h2');
    title.className = 'editor-panel__title';
    title.id = `${id}-title`;
    const button = doc.createElement('button');
    button.className = 'icon-button';
    button.type = 'button';
    button.setAttribute('aria-label', STRINGS.close[name] ?? STRINGS.close.task);
    button.append(spriteIcon(doc, 'close'));
    // An editor that a newer one replaced, or is about to, no longer closes the route.
    const current = () => {
      const entry = pending ?? open;
      return entry?.element === element ? entry : null;
    };
    let asking = false;
    const leave = async (opener = doc.activeElement) => {
      const entry = current();
      if (!entry || asking) {
        return;
      }
      if (entry.controller?.hasChanges?.()) {
        asking = true;
        const discard = await confirmDiscard(element, name, opener);
        asking = false;
        if (!discard || current() !== entry) {
          return;
        }
      }
      close();
    };
    button.addEventListener('click', () => leave(button));
    header.append(title, button);
    const body = doc.createElement('div');
    body.className = 'editor-panel__body';
    element.append(header, body);
    const fields = attachFieldRestore(element);
    element.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && !event.defaultPrevented) {
        event.preventDefault();
        // A field changed since it got focus takes back its on-focus value, and the panel stays (Rule 1).
        if (fields.restore(event.target)) {
          return;
        }
        // Leaving the focus saves edits that wait for it, such as a due date typed before moving to the due time.
        const from = doc.activeElement;
        from?.blur?.();
        leave(from);
      }
    });
    return {
      element, body, document: doc,
      setTitle: (text) => {
        title.textContent = text;
      },
      /**
       * Put a heading in place of the title, beside Close, where it stays in view while the body scrolls (`TSK-23`).
       * @param {HTMLElement} node the heading
       * @param {{labelId?: string, headerClass?: string}} [options] the element that names the panel, and a header class
       */
      setHeading: (node, { labelId, headerClass } = {}) => {
        title.replaceWith(node);
        if (labelId) {
          element.setAttribute('aria-labelledby', labelId);
        }
        if (headerClass) {
          header.classList.add(headerClass);
        }
      },
      // An editor closes its own panel after a change that ends the edit, such as a delete, so it does not ask.
      close: () => {
        if (current()) {
          close();
        }
      },
    };
  }

  return {
    /**
     * Follow a route: mount its editor, keep an editor whose route did not change, or close it.
     * @param {object} route the route, from the router
     */
    update(route) {
      const mount = route.editor ? editors[route.editor] : null;
      const key = mount ? `${route.name}:${JSON.stringify(route.params)}` : null;
      if ((pending ?? open)?.key === key) {
        return;
      }
      if (!mount) {
        unmount(true);
        return;
      }
      const active = doc.activeElement;
      const opener = slot.contains(active) || active === doc.body ? (pending ?? open)?.opener ?? active : active;
      discard();
      if (open?.key === key) {
        open.element.inert = false;
        return;
      }
      if (open) {
        // Leaving a text field saves it, before the shown editor stops taking input.
        if (slot.contains(doc.activeElement)) {
          doc.activeElement.blur();
        }
        open.element.inert = true;
      }
      const panel = buildPanel(route.editor);
      stage.append(panel.element);
      const entry = { key, name: route.editor, opener, element: panel.element, focused: doc.activeElement, controller: null };
      pending = entry;
      try {
        entry.controller = mount(panel, route, context);
      }
      catch (error) {
        pending = null;
        panel.element.remove();
        throw error;
      }
      const { ready } = entry.controller;
      if (!ready) {
        reveal();
        return;
      }
      timer = setTimeout(showWaiting, INDICATOR_DELAY);
      const settle = (shows) => {
        if (pending !== entry) {
          return;
        }
        if (shows === false) {
          stopWaiting();
          return;
        }
        reveal();
      };
      ready.then(settle, (error) => {
        console.error('Editor failed to load:', error);
        settle();
      });
    },

    /** Close the open editor without moving focus. */
    destroy() {
      unmount(false);
      stage.remove();
      wait.remove();
    },
  };
}
