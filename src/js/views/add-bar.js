/**
 * Add bar: one text field that searches the view, and an Add button that creates a task (`TSK-1`, `VO-3`).
 *
 * Typing reports the text to `onSearch` once it pauses for 150 ms.
 * The Add button, Shift+Enter, or Alt+Enter creates the task, then clears the field and the filter,
 * and focuses the field again, so the next task can follow; the task editor of a wide screen leaves it there.
 * Enter adds too while the device's Make Enter add preference is on, its default; when it is off, or for a viewer,
 * Enter reports the search at once and never adds.
 * Below 64rem the button shows only its plus icon.
 * The button reads "Add anyway" while the typed text equals a known description, ignoring case and spaces.
 * A viewer, who cannot add tasks, sees "Search tasks" and no Add button (`VO-14`).
 * The field holds at most 500 characters; a counter appears from 450.
 * The field carries `data-shortcut="add search"`, so the `n` and `/` shortcuts both focus it.
 * Bracket tags typed in the field set the new task (`TSK-14`): `[list name]`, `[due: when]`, and `[repeat: rule]`.
 * Typing `[` suggests the addable lists and the keywords `due:`, `repeat:`, and `list:`; after a keyword it suggests values.
 * In a `[due: …]` tag the caret opens a due picker with a date and a time input, and in the date after `from`, `starting`, or
 * `until` of a `[repeat: …]` tag a picker with a date input; they open beside the suggestions, offer the typed values, and
 * choosing writes the date and time into the tag.
 * A preview line under the field names what they set and warns about each tag that stays text, and the search keeps
 * the raw text. After an add, one toast names the tags left as text.
 *
 * While Voice input is on and available, a microphone toggle sits at the trailing edge inside the field, also for a viewer
 * (`VOI-9`). One press listens for one utterance in the Voice input language, else the browser language (`VOI-12`);
 * the interim and final text stream into the field after the existing text, separated by one space, and search and
 * preview follow as for typed text; speech never adds a task (`VOI-11`). When the language starts with `en` and the
 * user can add tasks, trailing spoken `list`, `due`, and `repeat` clauses in final text become quick-add tags (`VOI-14`).
 * A second press, Escape, typing, a closed view, or a
 * hidden page stops listening, and the focus returns to the field. The toggle follows the setting and the availability at
 * once, and a denied microphone, a lost connection, and any other failure show a toast (`VOI-10`, `VOI-13`).
 */

import { readEnterAdds, readVoiceEnabled, readVoiceLanguage, readVoiceOnDevice } from '../core/preferences.js';
import { hidingFilters, normalizeDescription } from '../core/query.js';
import {
  describeLeftAsText, describeQuickAdd, describeWarnings, parseQuickAdd, pickerAt, suggestTags, tagExtent, writePick,
} from '../core/quick-add.js';
import { browserTimezone } from '../core/periods.js';
import { resolveVoiceLanguage, watchVoice } from '../core/voice.js';
import { voiceToQuickAdd } from '../core/voice-tags.js';
import { DESCRIPTION_MAX } from '../store/tasks.js';
import { createLiveRegion } from '../../vendor/design/js/live-region.js';
import { createDuePicker } from './due-picker.js';
import { spriteIcon } from './task-list.js';
import { describeFilters } from './view-controls.js';

const COUNTER_FROM = 450;
const SEARCH_DELAY_MS = 150;
/** The storage keys of the Voice input choices, which another tab can change. */
const VOICE_KEYS = new Set(['todos.voice.enabled', 'todos.voice.language', 'todos.voice.on-device']);
/** Below 64rem the task editor covers the add field, so an add opens no editor there (`TSK-13`). */
const COMPACT = '(width < 64rem)';
let instances = 0;

/** Add bar strings, for the strings module of TEC-13 to absorb. */
const STRINGS = Object.freeze({
  label: 'Search or add a task',
  viewerLabel: 'Search tasks',
  add: 'Add',
  addAnyway: 'Add anyway',
  addHint: 'Add (Shift+Enter or Alt+Enter)',
  addHintEnter: 'Add (Enter, Shift+Enter, or Alt+Enter)',
  added: (description) => `Added “${description}”.`,
  show: 'Show',
  noMatch: 'No task matches. Add creates it.',
  creates: (text) => `Add creates a new task “${text}”.`,
  hidden: (parts) => `Task added. ${parts} hides it.`,
  startVoice: 'Start voice input',
  stopVoice: 'Stop voice input',
  listening: 'Listening.',
  stoppedListening: 'Stopped listening.',
  voiceBlocked: 'The microphone is blocked. Allow it in the browser settings to use voice input.',
  voiceNetwork: 'Voice input needs a connection. Check it and try again.',
  voiceFailed: 'Voice input did not work. Try again.',
});

/**
 * Create an add bar.
 * @param {object} options add bar options
 * @param {Document} [options.document] the document
 * @param {(description: string, extra: {due: string|null, listIds: string[], recurrence: object|null}) => Promise<void>} options.onAdd
 *   stores a task with the trimmed description, the typed due time, the tagged lists, and the typed recurrence, and
 *   reports its own failures; the field clears once it resolves and keeps its text when it rejects
 * @param {{show: Function}} [options.toaster] shows the toast that names the tags left as text
 * @param {(text: string) => void} [options.onSearch] receives the search text once typing pauses, on Enter, and when
 *   the field clears
 * @param {string} [options.text] the starting text
 * @param {boolean} [options.viewer] whether the user cannot add tasks (`VO-14`)
 * @param {() => Date} [options.now] the clock, for typed dates and times
 * @param {() => Storage} [options.getStorage] returns the storage of the Make Enter add preference and of Voice input
 * @param {object} [options.voiceEnv] the window that offers speech recognition, the connection, and the microphone
 *   permission, `globalThis` by default
 * @returns {{element: HTMLFormElement, input: HTMLInputElement, setText: Function, setKnown: Function,
 *   setViewer: Function, setLists: Function, descriptionOf: Function, destroy: Function}} the add bar
 */
export function createAddBar({
  document: doc = globalThis.document, onAdd, onSearch = () => {}, text = '', viewer = false, now = () => new Date(), toaster = null,
  getStorage = () => globalThis.localStorage, voiceEnv = globalThis,
}) {
  const id = `add-bar-${(instances += 1)}`;
  const element = doc.createElement('form');
  element.className = 'add-bar';
  element.noValidate = true;
  element.innerHTML = `<div class="field add-bar__field">
      <label class="field__label visually-hidden" for="${id}"></label>
      <input class="field__control" id="${id}" type="text" maxlength="${DESCRIPTION_MAX}"
        autocomplete="off" enterkeyhint="done" data-shortcut="add search" aria-describedby="${id}-counter ${id}-preview"
        role="combobox" aria-autocomplete="list" aria-controls="${id}-options" aria-expanded="false">
      <div class="add-bar__popup"><div class="add-bar__options" id="${id}-options" role="listbox" hidden></div></div>
      <p class="field__counter add-bar__counter" id="${id}-counter" hidden></p>
    </div>
    <button class="button" type="submit"></button>
    <p class="add-bar__preview" id="${id}-preview" hidden></p>`;
  const input = element.querySelector('input');
  const label = element.querySelector('label');
  const counter = element.querySelector('.field__counter');
  const button = element.querySelector('button[type="submit"]');
  const preview = element.querySelector('.add-bar__preview');
  const field = element.querySelector('.add-bar__field');
  // The microphone toggle joins the field only while voice input is on and available.
  const mic = doc.createElement('button');
  mic.className = 'icon-button add-bar__mic';
  mic.type = 'button';
  mic.append(spriteIcon(doc, 'mic'));
  let watcher = null;
  let watcherConfig = null;
  // The listening session, `{recognition, base}`, or null while idle; `base` is the field text before the speech.
  let session = null;
  let announcer = null;
  // Compact layouts hide the text visually, leaving a square plus button that keeps it as its name.
  const buttonText = doc.createElement('span');
  buttonText.className = 'add-bar__label';
  button.append(spriteIcon(doc, 'plus'), buttonText);
  input.value = text;
  let busy = false;
  let timer = null;
  let known = new Set();
  let readOnly = viewer;
  let lists = [];
  const options = element.querySelector('.add-bar__options');
  let active = -1;
  // What the open picker was found for, in the text it was found in.
  let found = null;
  // Whether Escape closed the suggestions and the picker, until the user types or moves the caret.
  let dismissed = false;
  const picker = createDuePicker({
    document: doc,
    onChoose(chosen) {
      const written = found && writePick(input.value, found, chosen);
      if (!written) {
        return;
      }
      apply(written.value, written.caret, false);
    },
    onCancel() {
      picker.close();
      dismissed = true;
      input.focus();
    },
  });
  options.before(picker.element);

  function closeOptions() {
    options.hidden = true;
    active = -1;
    input.setAttribute('aria-expanded', 'false');
    input.removeAttribute('aria-activedescendant');
  }

  /**
   * Apply a suggestion: replace the tag before the caret with its text, and keep the focus in the field.
   * A list or a value that needs no more text closes the tag and moves past it; a keyword, or a value that needs a date,
   * leaves the tag open and the caret in it, and a keyword keeps the options open for its values.
   * @param {{text: string, open: boolean}} option the suggestion from `suggestTags`
   */
  function choose(option) {
    const caret = input.selectionStart;
    const extent = tagExtent(input.value, caret);
    if (!extent) {
      return;
    }
    const { start, close } = extent;
    let tail = close >= 0 ? input.value.slice(close + 1) : input.value.slice(caret);
    let position = start + option.text.length;
    if (option.open) {
      tail = close >= 0 ? input.value.slice(close) : input.value.slice(caret);
    }
    else {
      const space = tail.startsWith(' ') ? '' : ' ';
      tail = space + tail;
      position += 1;
    }
    apply(input.value.slice(0, start) + option.text + tail, position, option.open);
  }

  /**
   * Put new text in the field with the caret, keep the focus there, and report the change like typing does.
   * @param {string} value the text
   * @param {number} position the caret position
   * @param {boolean} more whether the tag stays open, so its suggestions or picker show again
   */
  function apply(value, position, more) {
    input.value = value;
    input.focus();
    input.setSelectionRange(position, position);
    dismissed = false;
    if (more) {
      showOptions();
    }
    else {
      closeOptions();
      picker.close();
    }
    updateCounter();
    updateLabels();
    clearTimeout(timer);
    timer = setTimeout(emit, SEARCH_DELAY_MS);
  }

  /** Open the picker the caret calls for, with the values the typed tag holds; close it anywhere else. */
  function syncPicker() {
    found = !readOnly && doc.activeElement === input ? pickerAt(input.value, input.selectionStart, { now: now() }) : null;
    if (found) {
      picker.open(found);
    }
    else {
      picker.close();
    }
  }

  /** Show the suggestions and the picker again after the user typed or moved the caret, ending an Escape. */
  function reopen() {
    dismissed = false;
    showOptions();
  }

  function showOptions() {
    if (readOnly || doc.activeElement === input) {
      syncPicker();
    }
    const suggested = !readOnly && doc.activeElement === input && suggestTags(input.value, input.selectionStart, { now: now(), lists });
    if (!suggested || suggested.options.length === 0) {
      closeOptions();
      return;
    }
    // A list update from the store re-runs this with the same suggestions; keep the user's choice then.
    const same = !options.hidden && options.children.length === suggested.options.length
      && suggested.options.every((suggestion, index) => options.children[index].textContent === suggestion.label);
    if (same) {
      return;
    }
    options.replaceChildren();
    suggested.options.forEach((suggestion, index) => {
      const option = doc.createElement('div');
      option.className = 'add-bar__option';
      option.id = `${id}-option-${index}`;
      option.setAttribute('role', 'option');
      option.setAttribute('aria-selected', 'false');
      option.textContent = suggestion.label;
      option.addEventListener('pointerdown', (event) => event.preventDefault());
      option.addEventListener('click', () => choose(suggestion));
      options.append(option);
    });
    active = -1;
    options.hidden = false;
    input.setAttribute('aria-expanded', 'true');
    input.removeAttribute('aria-activedescendant');
  }

  /**
   * Parse typed text against the current lists and time.
   * @param {string} value the text
   * @returns {object} the result of `parseQuickAdd`
   */
  function parse(value) {
    return parseQuickAdd(value, { now: now(), lists });
  }

  /** Show the counter from 450 characters. */
  function updateCounter() {
    const length = input.value.length;
    counter.hidden = length < COUNTER_FROM;
    counter.textContent = counter.hidden ? '' : `${length} / ${DESCRIPTION_MAX}`;
  }

  /** Name the field and the button for the typed text and the role, and preview what the typed syntax sets. */
  function updateLabels() {
    const name = readOnly ? STRINGS.viewerLabel : STRINGS.label;
    label.textContent = name;
    input.placeholder = name;
    button.hidden = readOnly;
    const parsed = parse(input.value);
    buttonText.textContent = parsed.description && known.has(normalizeDescription(parsed.description)) ? STRINGS.addAnyway : STRINGS.add;
    const lines = readOnly ? [] : [describeQuickAdd(parsed, now()), ...describeWarnings(parsed)].filter(Boolean);
    preview.replaceChildren(...lines.map((line) => {
      const row = doc.createElement('span');
      row.className = 'add-bar__line';
      row.textContent = line;
      return row;
    }));
    preview.hidden = lines.length === 0;
  }

  /**
   * Name the keys that add, on the field and in the Add button tooltip, for the stored Make Enter add choice.
   * A viewer's field only searches, so it names none (`VO-14`).
   */
  function updateShortcuts() {
    if (readOnly) {
      input.removeAttribute('aria-keyshortcuts');
      return;
    }
    const enterAdds = readEnterAdds(getStorage);
    input.setAttribute('aria-keyshortcuts', enterAdds ? 'Enter Shift+Enter Alt+Enter' : 'Shift+Enter Alt+Enter');
    button.title = enterAdds ? STRINGS.addHintEnter : STRINGS.addHint;
  }

  /** Report the text now, and drop a report still waiting. */
  function emit() {
    clearTimeout(timer);
    timer = null;
    onSearch(input.value);
  }

  /** Empty the field after an add or Escape, and remove the filter at once. */
  function clear() {
    closeOptions();
    picker.close();
    input.value = '';
    updateCounter();
    updateLabels();
    emit();
  }

  /**
   * Put dictated text in the field and report it like typing does, without the suggestions, which belong to a caret.
   * @param {string} value the whole text
   */
  function show(value) {
    input.value = value.slice(0, DESCRIPTION_MAX);
    closeOptions();
    picker.close();
    updateCounter();
    updateLabels();
    clearTimeout(timer);
    timer = setTimeout(emit, SEARCH_DELAY_MS);
  }

  /**
   * Announce the start or the end of listening politely, since the focus sits on the toggle or the field.
   * @param {string} message the message
   */
  function say(message) {
    announcer ??= createLiveRegion({ document: doc });
    announcer.announce(message);
  }

  /** Name the microphone toggle for what a press does, and show whether it listens. */
  function updateMic() {
    const on = session !== null;
    mic.setAttribute('aria-pressed', String(on));
    mic.setAttribute('aria-label', on ? STRINGS.stopVoice : STRINGS.startVoice);
    mic.title = on ? STRINGS.stopVoice : STRINGS.startVoice;
  }

  /**
   * Bring the microphone in line with the setting and the availability: follow the status while the setting is on, and
   * show the toggle only while it is available; listening ends with the toggle.
   */
  function syncVoice() {
    const enabled = readVoiceEnabled(getStorage);
    const onDevice = readVoiceOnDevice(getStorage);
    const language = readVoiceLanguage(getStorage);
    const sameConfig = watcherConfig !== null
      && watcherConfig.onDevice === onDevice
      && watcherConfig.language === language;
    if (enabled && (!watcher || !sameConfig)) {
      watcher?.stop();
      watcherConfig = { onDevice, language };
      watcher = watchVoice(syncVoice, voiceEnv, watcherConfig);
    }
    else if (!enabled && watcher) {
      watcher.stop();
      watcher = null;
      watcherConfig = null;
    }
    if (watcher?.status().available) {
      if (!mic.isConnected) {
        field.append(mic);
        field.classList.add('add-bar__field--voice');
      }
      updateMic();
      return;
    }
    stopListening({ abort: true });
    mic.remove();
    field.classList.remove('add-bar__field--voice');
  }

  /** Ask the browser again whether voice input can work, after it refused the microphone. */
  function recheckVoice() {
    if (watcher) {
      watcher.stop();
      watcher = null;
      watcherConfig = null;
      syncVoice();
    }
  }

  /**
   * Name what ended a listening session in a toast; a silence or a stop of our own says nothing.
   * @param {string} error the `error` of the recognition error event
   */
  function reportVoiceError(error) {
    if (error === 'no-speech' || error === 'aborted') {
      return;
    }
    if (error === 'not-allowed' || error === 'service-not-allowed') {
      toaster?.show(STRINGS.voiceBlocked);
      recheckVoice();
    }
    else {
      toaster?.show(error === 'network' ? STRINGS.voiceNetwork : STRINGS.voiceFailed);
    }
  }

  /**
   * Take the end of a listening session: show the idle toggle, announce it, and give the focus back to the field.
   * @param {object} ended the session that ended
   * @param {boolean} refocus whether the field takes the focus, which a closed view must not do
   */
  function endSession(ended, refocus) {
    if (session !== ended) {
      return;
    }
    session = null;
    updateMic();
    say(STRINGS.stoppedListening);
    if (refocus) {
      input.focus();
      input.setSelectionRange(input.value.length, input.value.length);
    }
  }

  /**
   * Stop listening. A stop lets the engine finish what it heard and report the end itself; an abort ends at once.
   * @param {{abort?: boolean}} [how] `abort` drops what the engine has not reported, and leaves the focus alone
   */
  function stopListening({ abort = false } = {}) {
    const stopping = session;
    if (!stopping) {
      return;
    }
    // An abort ends the session first, so the engine's own end event, which may follow at once, takes no focus.
    if (abort) {
      endSession(stopping, false);
    }
    try {
      stopping.recognition[abort ? 'abort' : 'stop']();
    }
    catch {
      // The engine already ended; its end event finishes the session.
    }
  }

  /** Listen for one utterance and stream it into the field, after the text already there. */
  function startListening() {
    const onDevice = readVoiceOnDevice(getStorage);
    const Recognition = onDevice
      ? voiceEnv.SpeechRecognition
      : (voiceEnv.SpeechRecognition ?? voiceEnv.webkitSpeechRecognition);
    if (!Recognition || session) {
      return;
    }
    const started = { recognition: null, base: input.value };
    try {
      const recognition = new Recognition();
      started.recognition = recognition;
      recognition.continuous = false;
      recognition.interimResults = true;
      recognition.lang = resolveVoiceLanguage(readVoiceLanguage(getStorage), voiceEnv);
      if (onDevice) {
        recognition.processLocally = true;
      }
      recognition.onresult = (event) => {
        if (session !== started) {
          return;
        }
        let heard = '';
        let final = true;
        for (let index = 0; index < event.results.length; index += 1) {
          heard += event.results[index][0].transcript;
          final &&= event.results[index].isFinal;
        }
        const head = started.base.trimEnd();
        let spoken = heard.trim();
        if (final) {
          if (!readOnly && spoken !== '') {
            spoken = voiceToQuickAdd(spoken, { language: recognition.lang, lists, now: now(), base: head });
          }
          spoken = spoken.replace(/\.$/, '');
        }
        show(spoken === '' ? started.base : (head === '' ? spoken : `${head} ${spoken}`));
      };
      recognition.onerror = (event) => {
        if (session === started) {
          reportVoiceError(event.error);
        }
      };
      recognition.onend = () => endSession(started, true);
      session = started;
      recognition.start();
    }
    catch {
      session = null;
      return;
    }
    updateMic();
    say(STRINGS.listening);
  }

  mic.addEventListener('click', () => {
    if (session) {
      stopListening();
    }
    else {
      startListening();
    }
  });
  // Escape ends listening first, before it can clear the field or close anything around the add bar.
  element.addEventListener('keydown', (event) => {
    if (session && event.key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      stopListening();
    }
  }, true);
  // A hidden page cannot hear, and the browser would end the session unannounced.
  const onVisibility = () => {
    if (doc.hidden) {
      stopListening();
    }
  };
  doc.addEventListener('visibilitychange', onVisibility);
  // The setting lives in the storage, so another tab changes it through the storage event.
  const onStorage = (event) => {
    if (event.key === null || VOICE_KEYS.has(event.key)) {
      syncVoice();
    }
  };
  voiceEnv.addEventListener?.('storage', onStorage);

  /** Create the task from the parsed text, once at a time; the Add button and its shortcuts share this path. */
  async function add() {
    const parsed = parse(input.value);
    const { description, due, lists: tagged, recurrence } = parsed;
    if (!description || busy || readOnly) {
      return;
    }
    // A session still running would refill the field once the task is added.
    stopListening({ abort: true });
    busy = true;
    try {
      await onAdd(description, { due, listIds: tagged.map((list) => list.id), recurrence });
      clear();
      const left = describeLeftAsText(parsed);
      if (left) {
        toaster?.show(left);
      }
    }
    catch {
      // onAdd reports the failure; the text stays for another try.
    }
    finally {
      busy = false;
      input.focus();
    }
  }

  element.addEventListener('submit', (event) => {
    event.preventDefault();
    add();
  });
  // Typing reports the text once it pauses, so a word runs one query, not one per key (`TEC-16`).
  input.addEventListener('input', () => {
    // Typing while listening ends the session at once, so a trailing result never overwrites the typing.
    stopListening({ abort: true });
    updateCounter();
    updateLabels();
    reopen();
    clearTimeout(timer);
    timer = setTimeout(emit, SEARCH_DELAY_MS);
  });
  // Settings may change the choice while this view stays mounted, so focus reads it again.
  input.addEventListener('focus', () => {
    updateShortcuts();
    syncVoice();
  });
  input.addEventListener('click', reopen);
  input.addEventListener('keyup', (event) => {
    if (['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) {
      reopen();
    }
  });
  input.addEventListener('blur', () => closeOptions());
  // The picker stays open while the focus moves inside the add bar, and closes when it leaves.
  element.addEventListener('focusout', (event) => {
    if (!event.relatedTarget || !element.contains(event.relatedTarget)) {
      picker.close();
    }
  });
  input.addEventListener('keydown', (event) => {
    if (event.isComposing) {
      return;
    }
    if (!options.hidden && (event.key === 'ArrowDown' || event.key === 'ArrowUp')) {
      event.preventDefault();
      active = event.key === 'ArrowDown' ? (active + 1) % options.children.length : (active <= 0 ? options.children.length - 1 : active - 1);
      [...options.children].forEach((option, index) => option.setAttribute('aria-selected', String(index === active)));
      input.setAttribute('aria-activedescendant', options.children[active].id);
      // Eight repeat values outgrow the list on a compact screen, so the active one scrolls into view.
      options.children[active].scrollIntoView?.({ block: 'nearest' });
      return;
    }
    if (!options.hidden && active >= 0 && (event.key === 'Tab' || (event.key === 'Enter' && !event.shiftKey && !event.altKey))) {
      event.preventDefault();
      options.children[active].click();
      return;
    }
    if ((!options.hidden || picker.isOpen()) && event.key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      closeOptions();
      picker.close();
      dismissed = true;
      return;
    }
    // Shift+Enter and Alt+Enter add, like the Add button; Enter does too while Make Enter add is on.
    const enterAdds = event.key === 'Enter' && !readOnly && Boolean(parse(input.value).description) && readEnterAdds(getStorage);
    if (event.key === 'Enter' && (event.shiftKey || event.altKey || enterAdds)) {
      event.preventDefault();
      add();
    }
    // Otherwise Enter applies the search; without this, the form would submit and add the task.
    else if (event.key === 'Enter') {
      event.preventDefault();
      if (timer !== null) {
        emit();
      }
    }
    else if (event.key === 'Escape' && input.value !== '') {
      event.preventDefault();
      clear();
    }
  });
  updateCounter();
  updateLabels();
  updateShortcuts();
  syncVoice();

  return {
    element, input,

    /**
     * Show text set from outside, such as Reset, without reporting it.
     * @param {string} next the text
     */
    setText(next) {
      clearTimeout(timer);
      timer = null;
      if (input.value !== next) {
        // A session still running would write its old text over the new one.
        stopListening({ abort: true });
        input.value = next;
        updateCounter();
        updateLabels();
      }
    },

    /**
     * Set the descriptions that turn Add into Add anyway.
     * @param {Set<string>} next the normalized descriptions of the tasks the view options show
     */
    setKnown(next) {
      known = next;
      updateLabels();
    },

    /**
     * Switch between the add bar and the search-only field of a viewer (`VO-14`).
     * A list view repeats the role on every render, so an unchanged role leaves the popup open.
     * @param {boolean} next whether the user cannot add tasks
     */
    setViewer(next) {
      if (next === readOnly) {
        return;
      }
      readOnly = next;
      closeOptions();
      picker.close();
      updateLabels();
      updateShortcuts();
    },

    /**
     * Set the lists that bracketed names can name.
     * @param {object[]} next the live lists
     */
    setLists(next) {
      lists = next;
      updateLabels();
      // A store update must not bring back what Escape closed.
      if (!dismissed) {
        showOptions();
      }
    },

    /**
     * Read the description that Add would create from a text, without its typed syntax.
     * @param {string} value the text
     * @returns {string} the description
     */
    descriptionOf(value) {
      return parse(value).description;
    },

    /** Report text still waiting, so the session keeps it. */
    destroy() {
      stopListening({ abort: true });
      watcher?.stop();
      watcher = null;
      watcherConfig = null;
      doc.removeEventListener('visibilitychange', onVisibility);
      voiceEnv.removeEventListener?.('storage', onStorage);
      announcer?.destroy();
      announcer = null;
      if (timer !== null) {
        emit();
      }
    },
  };
}

/**
 * Build the task that an add creates: the description, then the due time or, for a recurring task, its rules.
 * A recurring task has no due time (`TSK-16`); a start date becomes the local midnight of that date, in the browser's timezone.
 * @param {string} description the trimmed description
 * @param {{due?: string|null, recurrence?: object|null}} [extra] the typed due time and recurrence
 * @returns {object} the input of `store.createTask`
 */
export function newTaskInput(description, { due = null, recurrence = null } = {}) {
  if (!recurrence) {
    return { description, ...(due ? { 'due-time': due } : {}) };
  }
  const start = recurrence.startDate?.split('-').map(Number);
  return {
    description,
    'lifecycle-rules': {
      'recurrence-unit': recurrence.unit,
      'recurrence-interval': recurrence.interval,
      ...(recurrence.endDate ? { 'recurrence-end-date': recurrence.endDate } : {}),
      ...(recurrence.endCount ? { 'recurrence-end-count': recurrence.endCount } : {}),
      timezone: browserTimezone(),
      ...(start ? { 'start-time': new Date(start[0], start[1] - 1, start[2]).toISOString() } : {}),
    },
  };
}

/**
 * Tell whether an add opens the new task's editor: only on a wide screen, where the editor sits beside the add field
 * and leaves it the focus; on a compact screen it would cover the field (`TSK-13`).
 * @param {Document} doc the document
 * @returns {boolean} true to open the editor
 */
export function editorOpensAfterAdd(doc) {
  return !doc.defaultView?.matchMedia?.(COMPACT).matches;
}

/** The route query that opens the editor of a task just added on Configuration, where the user sets it up. */
export const NEW_TASK_QUERY = '?tab=configuration';

/**
 * Name a new task for the polite live region, since the focus stays in the add field.
 * @param {string} description the description
 * @returns {string} the message
 */
export function addedMessage(description) {
  return STRINGS.added(description);
}

/**
 * Tell the user when a new task is hidden by the view options, with a Show action that resets those options.
 * @param {object} options the new task and its view
 * @param {object} options.task the stored task
 * @param {string[]} options.listIds the lists the task joined
 * @param {object} options.filter the filter of the view
 * @param {object[]} options.lists the live lists
 * @param {Set<string>} [options.sharedListIds] the identifiers of the shared lists, for the Shared filter
 * @param {Date} options.now the current time
 * @param {{show: Function}} options.toaster the toaster
 * @param {(keys: string[]) => void} options.onShow resets the filters that hide the task
 */
export function notifyIfHidden({ task, listIds, filter, lists, sharedListIds, now, toaster, onShow }) {
  const keys = hidingFilters(task, filter, { now, listsByTask: new Map([[task.id, listIds]]), sharedListIds });
  if (keys.length === 0) {
    return;
  }
  const parts = describeFilters(Object.fromEntries(keys.map((key) => [key, filter[key]])), lists).join(' and ');
  toaster.show(STRINGS.hidden(parts), { actionLabel: STRINGS.show, onAction: () => onShow(keys) });
}

/**
 * Create the muted line under the rows that says what Add creates (`VO-3`).
 * @param {object} options line options
 * @param {Document} [options.document] the document
 * @param {(text: string) => string} [options.describe] reads the description Add creates from the typed text
 * @returns {{element: HTMLElement, update: (view: {text: string, shown: number, viewer: boolean}) => boolean}} the line;
 *   `update` returns true when nothing matches and the line replaces the rows' empty state
 */
export function createAddHint({ document: doc = globalThis.document, describe = (text) => text }) {
  const element = doc.createElement('p');
  element.className = 'add-hint';
  element.hidden = true;
  return {
    element,

    update({ text, shown, viewer }) {
      const typed = text.trim();
      element.hidden = !typed || viewer;
      element.textContent = element.hidden ? '' : (shown === 0 ? STRINGS.noMatch : STRINGS.creates(describe(typed)));
      return !element.hidden && shown === 0;
    },
  };
}
