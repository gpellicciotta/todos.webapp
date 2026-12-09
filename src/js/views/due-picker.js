/**
 * Due picker: the small popup of the add field with a date input and a time input, opened in a `[due: ` tag (`TSK-14`).
 * In the date of a repeat rule's `from`, `starting`, or `until` clause it has a date input alone.
 *
 * Set (or Enter in either input) hands the chosen date and time, as `yyyy-mm-dd` and `hh:mm` or empty, to `onChoose`;
 * the add bar writes them into the tag. Escape calls `onCancel` and writes nothing. The typed tag stays the single
 * source of the due time, so the picker offers the values the tag holds and only chooses text the parser reads back.
 * The picker is as wide as its inputs and Set need, and never wider than the field.
 */

/** Picker strings, for the strings module of TEC-13 to absorb. */
const STRINGS = Object.freeze({
  groups: Object.freeze({ due: 'Due date and time', date: 'Repeat date' }),
  date: 'Date',
  time: 'Time',
  set: 'Set',
});

/**
 * Create the due picker.
 * @param {object} options picker options
 * @param {Document} [options.document] the document
 * @param {(chosen: {date: string, time: string}) => void} options.onChoose receives the chosen date and time, each maybe empty
 * @param {() => void} options.onCancel is called on Escape
 * @returns {{element: HTMLElement, open: Function, close: Function, isOpen: Function}} the picker
 */
export function createDuePicker({ document: doc = globalThis.document, onChoose, onCancel }) {
  const element = doc.createElement('div');
  element.className = 'due-picker';
  element.setAttribute('role', 'group');
  element.hidden = true;
  const dateInput = doc.createElement('input');
  const timeInput = doc.createElement('input');
  const set = doc.createElement('button');
  let timeField = null;
  for (const [input, type, text] of [[dateInput, 'date', STRINGS.date], [timeInput, 'time', STRINGS.time]]) {
    const field = doc.createElement('label');
    field.className = 'due-picker__field';
    const caption = doc.createElement('span');
    caption.className = 'due-picker__label';
    caption.textContent = text;
    input.type = type;
    input.className = 'field__control due-picker__control';
    input.autocomplete = 'off';
    field.append(caption, input);
    element.append(field);
    timeField = field;
  }
  set.type = 'button';
  set.className = 'button due-picker__set';
  set.textContent = STRINGS.set;
  element.append(set);

  /** Hand over the chosen values; the add bar writes them, or keeps the picker open when they hold nothing valid. */
  function choose() {
    onChoose({ date: dateInput.value, time: timeInput.value });
  }

  set.addEventListener('click', choose);
  element.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      onCancel();
    }
    // Enter would submit the add form around the picker, which adds the task.
    else if (event.key === 'Enter' && event.target !== set) {
      event.preventDefault();
      choose();
    }
  });
  // Keep the focus where it is on a press that lands on the panel itself, so the field's caret survives.
  element.addEventListener('pointerdown', (event) => {
    if (!event.target.closest('input, button')) {
      event.preventDefault();
    }
  });

  return {
    element,

    /**
     * Show the picker with the values the typed tag holds; a date picker has no time input.
     * @param {{kind: 'due'|'date', date: string, time: string}} found the kind and the values to offer
     */
    open({ kind, date, time }) {
      element.setAttribute('aria-label', STRINGS.groups[kind]);
      timeField.hidden = kind === 'date';
      dateInput.value = date;
      timeInput.value = time;
      element.hidden = false;
    },

    /** Hide the picker. */
    close() {
      element.hidden = true;
    },

    /** @returns {boolean} whether the picker is showing */
    isOpen() {
      return !element.hidden;
    },
  };
}
