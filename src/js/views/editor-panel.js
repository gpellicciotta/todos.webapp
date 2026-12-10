/**
 * Editor panel: the frame of the editors and the view options in the shell's `[data-editor-slot]` element.
 *
 * An editor route mounts its editor into a panel with a title, a close button, an optional heading, and a scrolling body.
 * Wide layouts show the panel at the right of the rows; compact layouts show it over the main column.
 * Escape closes the panel, also from a text field, after that field's change saves (`TSK-1`).
 * Closing returns focus to the control that opened the panel, or to the editor's own return target.
 * A panel appears only once its editor is ready, so it never shows placeholder or late content; the previous panel
 * stays, inert, until then. A loading indicator floats in once that takes longer than `INDICATOR_DELAY`.
 * Editor fields come from the vendored field.js, whose errors also reach a polite live region.
 */

import { createField } from '../../vendor/design/js/field.js';
import { spriteIcon } from './task-list.js';

/** Panel strings, for the strings module of TEC-13 to absorb. */
const STRINGS = Object.freeze({
  loading: 'Loading…',
  close: { task: 'Close the task editor', list: 'Close the list editor', food: 'Close the food editor', 'view-options': 'Close the view options' },
});

/** A panel that is ready within this many milliseconds shows no loading indicator. */
const INDICATOR_DELAY = 300;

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
 *   each gets the panel, the route, and the context, and returns `{destroy, returnFocus?, ready?, reveal?}`.
 *   An editor with a `ready` promise stays out of the slot until it resolves, and for good when it resolves to `false`.
 *   `reveal({focus})` runs once the panel shows, so initial focus, scrolling, and sizing belong there.
 * @param {() => void} options.close leaves the editor route, which then calls `update` again
 * @param {object} [options.context] passed to every mount function, such as the store and the toaster
 * @param {() => HTMLElement|null} [options.fallbackFocus] gets focus on close when no return target is left
 * @returns {{update: (route: object) => void, destroy: () => void}} the controller
 */
export function createEditorPanel({ slot, editors, close, context = {}, fallbackFocus = () => null }) {
  const doc = slot.ownerDocument;
  /** The shown editor, and the one that is not ready yet. */
  let open = null;
  let pending = null;
  let timer = null;
  // Editors mount here until they are ready, so the slot holds only what shows.
  const stage = doc.createElement('div');
  stage.hidden = true;
  const wait = doc.createElement('div');
  wait.className = 'editor-wait';
  wait.setAttribute('role', 'status');
  slot.after(stage, wait);

  /** Hide the loading indicator, or keep it from showing. */
  function stopWaiting() {
    clearTimeout(timer);
    wait.replaceChildren();
  }

  /** Float the loading indicator: over the previous panel, or else over the main column. */
  function showWaiting() {
    wait.classList.toggle('editor-wait--panel', Boolean(open));
    const spinner = doc.createElement('span');
    spinner.className = 'spinner';
    spinner.setAttribute('aria-hidden', 'true');
    const text = doc.createElement('span');
    text.className = 'visually-hidden';
    text.textContent = STRINGS.loading;
    wait.replaceChildren(spinner, text);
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
    const leave = () => {
      if (element === (pending ?? open)?.element) {
        close();
      }
    };
    button.addEventListener('click', leave);
    header.append(title, button);
    const body = doc.createElement('div');
    body.className = 'editor-panel__body';
    element.append(header, body);
    element.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && !event.defaultPrevented) {
        event.preventDefault();
        // Blurring a text field fires its change event, which saves it before the panel closes.
        doc.activeElement?.blur?.();
        leave();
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
      close: leave,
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
      const entry = { key, opener, element: panel.element, focused: doc.activeElement, controller: null };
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
