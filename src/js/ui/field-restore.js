/**
 * Escape restore of one-field edits, after Rule 1 of the Form Commit Controls in `docs/specs/ui-design.md`.
 *
 * Escape in a text, number, date, or time field restores the value the field had on focus, and keeps the focus there.
 * The field gets an `input` event, so counters and drafts follow; it gets a `change` event too only when a change
 * already saved the newer value during the same focus, such as a time field that saves each typed segment.
 * Comboboxes keep their own Escape, and a field marked `data-escape-keeps` keeps its typed text, such as a note draft.
 */

/** Input types without typed text, which revert by toggling or picking again. */
const UNTYPED = new Set(['button', 'checkbox', 'color', 'file', 'hidden', 'image', 'radio', 'range', 'reset', 'submit']);

/**
 * Tell whether Escape restores a control.
 * @param {EventTarget|null} control the control
 * @returns {boolean} true for an enabled, editable text field
 */
function restorable(control) {
  if (!control || control.readOnly || control.disabled || control.getAttribute('role') === 'combobox' || control.hasAttribute('data-escape-keeps')) {
    return false;
  }
  return control.localName === 'textarea' || (control.localName === 'input' && !UNTYPED.has(control.type));
}

/**
 * Remember the on-focus values of the fields in a root, so Escape can restore them.
 * @param {HTMLElement} root the element whose fields to follow
 * @returns {{restore: (control: EventTarget|null) => boolean, destroy: () => void}}
 *   `restore` puts the on-focus value back and returns true, or returns false when the control is unchanged or not a field
 */
export function attachFieldRestore(root) {
  /** The on-focus value of each field, and whether a change event saved a newer value since. */
  const focused = new WeakMap();
  // A repeated focusin without a focusout, such as from a script's focus call, keeps the first on-focus value.
  const onFocus = (event) => {
    if (restorable(event.target) && !focused.has(event.target)) {
      focused.set(event.target, { value: event.target.value, committed: false });
    }
  };
  const onBlur = (event) => {
    focused.delete(event.target);
  };
  const onChange = (event) => {
    const entry = focused.get(event.target);
    if (entry) {
      entry.committed = true;
    }
  };
  root.addEventListener('focusin', onFocus);
  root.addEventListener('focusout', onBlur);
  root.addEventListener('change', onChange);
  return {
    restore(control) {
      const entry = focused.get(control);
      if (!entry || !restorable(control) || control.value === entry.value) {
        return false;
      }
      control.value = entry.value;
      control.dispatchEvent(new Event('input', { bubbles: true }));
      if (entry.committed) {
        control.dispatchEvent(new Event('change', { bubbles: true }));
        entry.committed = false;
      }
      return true;
    },
    destroy() {
      root.removeEventListener('focusin', onFocus);
      root.removeEventListener('focusout', onBlur);
      root.removeEventListener('change', onChange);
    },
  };
}
