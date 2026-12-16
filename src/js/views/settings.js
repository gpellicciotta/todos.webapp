/**
 * Settings screen: Appearance, Adding tasks, Reminders, Voice input, Data, and Connection sections on one page.
 *
 * The theme choice applies at once and persists on this device (`todos.theme`).
 * The Make Enter add switch, on by default, sets whether Enter in the add field adds; it persists as `todos.enter-adds`,
 * which follows the account while connected (`SYN-13`), so a choice made on another device shows at once.
 * The Reminders switch is off by default; turning it on asks for notification permission, and a denial or missing
 * support leaves it off with the reason. The lead time persists as `todos.reminder-lead` (`REM-1` to `REM-3`).
 * The Voice input switch is off by default and persists, with its language, on this device only (`VOI-1`, `VOI-2`, `VOI-7`).
 * A status line names why voice input is unavailable here; without recognition or a secure context the switch is disabled (`VOI-3`, `VOI-4`).
 * Export backup saves the backup file at once and names it in a toast (`BAK-1`, `BAK-4`); Import backup opens its dialog.
 * In local mode the Connection section explains connected mode, and Connect opens the connect screen.
 * The server URL is kept per device and checked on change (`CON-12`); an empty field restores the default.
 * Escape in a changed text or time field restores its on-focus value, as in the editors (Rule 1).
 * Connected, the section names the account, its server, the sync state, and a Sync log link; the URL cannot change (`CON-11`).
 * Delete all data erases this device after an offer to export first and a typed DELETE; connected, it also erases the account's data (`BAK-15`).
 * Disconnect asks first; with pending changes it offers Sync and disconnect (`CON-7`, `CON-10`, `TEC-18`).
 * While a connect waits on a local Delete all data, the section asks whether to erase the account too (`BAK-15`).
 * The keyboard shortcuts, the add field syntax, the version, and the source link live on the Help screen (see views/help.js).
 */

import { backupFileName, exportBackup } from '../core/backup.js';
import { browserTimezone, isValidTimezone } from '../core/periods.js';
import {
  DAILY_DIGEST_TIME_RULE, DEFAULT_DAILY_DIGEST_TIME, DEFAULT_SERVER_URL, onSettingsChange, parseServerUrl,
  readAccountTimezone, readDailyDigest, readEnterAdds, readFoodCatalogue, readHideEmptyLists, readReminderLead,
  readReminders, readServerUrl, readTheme, readVoiceEnabled, readVoiceLanguage, readVoiceOnDevice, touchesSetting, writeAccountTimezone,
  writeDailyDigest, writeEnterAdds, writeFoodCatalogue, writeHideEmptyLists, writeReminderLead, writeReminders,
  writeServerUrl, writeTheme, writeVoiceEnabled, writeVoiceLanguage, writeVoiceOnDevice,
} from '../core/preferences.js';
import { VOICE_LANGUAGES, installVoiceLanguage, supportsOnDeviceVoice, watchVoice } from '../core/voice.js';
import { createSession } from '../sync/session.js';
import { confirmDialog } from '../../vendor/design/js/dialog.js';
import { downloadJson } from '../../vendor/design/js/file-download.js';
import { applyTheme } from '../ui/layout.js';
import { attachFieldRestore } from '../ui/field-restore.js';
import { VERSION } from '../version.js';
import { openImportDialog, plural } from './import-dialog.js';
import { SYNC_STRINGS } from './sync-indicator.js';
import { spriteIcon } from './task-list.js';
import { make, within } from '../ui/dom.js';
import { mountCalendarFeed } from './calendar-feed.js';

/** Event on the window that tells the reminders of this tab that a Reminders choice changed. */
export const REMINDERS_EVENT = 'todos-reminders-changed';

/** Screen strings, for the strings module of TEC-13 to absorb. */
const STRINGS = Object.freeze({
  appearance: 'Appearance',
  theme: 'Theme',
  themes: Object.freeze({ system: 'System', light: 'Light', dark: 'Dark' }),
  themeNotSaved: 'The theme could not be saved on this device. It applies until you reload.',
  adding: 'Adding tasks',
  enterAdds: 'Make Enter add',
  enterAddsHint: 'Shift+Enter and Alt+Enter always add. When this is off, Enter only searches.',
  enterAddsNotSaved: 'Make Enter add could not be saved on this device, so it stays as it was.',
  reminders: 'Reminders',
  remindersSwitch: 'Remind me when tasks come due',
  remindersHint: 'Notifies while ToDo\'s is open in a browser tab. A task with a date only reminds at 9:00 on that day.',
  remindWhen: 'Remind me',
  leadTime: (minutes) => (minutes === 0 ? 'When the task comes due' : `${minutes} minutes before`),
  remindersBlocked: 'Notifications are blocked for this site. Allow them in the browser settings, then turn reminders on again.',
  remindersUnsupported: 'This browser does not support notifications, so reminders cannot work.',
  remindersNotSaved: 'The reminder choice could not be saved on this device, so it stays as it was.',
  pushOn: 'While you are connected, reminders also arrive on this device with ToDo\'s closed, up to 1 hour before they are due.',
  pushUnavailable: 'The service cannot send reminders to a closed app right now. Reminders still work while ToDo\'s is open.',
  pushUnsupported: 'This browser cannot receive reminders while ToDo\'s is closed.',
  pushIos: 'On iPhone and iPad, reminders with ToDo\'s closed need ToDo\'s on the Home Screen: choose Share, then Add to Home Screen.',
  voice: 'Voice input',
  voiceHint: 'Your browser may send what you say to its speech service.',
  voiceLanguage: 'Language',
  voiceOnDevice: 'On this device only',
  voiceOnDeviceHint: 'Audio stays on this device and works offline.',
  voiceDownload: 'Download language',
  voiceInstallFailed: 'The language pack could not be downloaded. Try again.',
  voicePackStates: Object.freeze({
    available: 'Ready',
    downloading: 'Download in progress',
    unavailable: 'This language cannot run on this device',
  }),
  voiceNotSaved: 'The voice input choice could not be saved on this device, so it stays as it was.',
  voiceReasons: Object.freeze({
    unsupported: 'This browser does not support voice input.',
    insecure: 'Voice input needs a secure connection (https).',
    blocked: 'The microphone is blocked for this site. Allow it in the browser settings to use voice input.',
    offline: 'You are offline, and the browser needs a connection for voice input.',
  }),
  dailyDigest: 'Daily email digest',
  dailyDigestSwitch: 'Send a daily email digest',
  dailyDigestHint: 'Emails your overdue tasks and tasks due today, tomorrow, and within 7 days. Skips days with none.',
  dailyDigestLocalHint: 'Emails your overdue tasks and tasks due today, tomorrow, and within 7 days. The service sends the mail, so it needs an account.',
  dailyDigestConnect: 'Connect to turn on the daily email digest.',
  dailyDigestTime: 'Send around',
  dailyDigestTimeHint: 'Arrives within an hour after this time.',
  dailyDigestTimeError: 'Enter a time such as 07:30.',
  dailyDigestTimezone: 'Time zone',
  dailyDigestTimezoneHint: 'Sets your account time zone, used for the digest and date-only server reminders.',
  dailyDigestTimezoneError: 'Enter a timezone such as Europe/Brussels.',
  dailyDigestNotSaved: 'The daily email digest choice could not be saved on this device, so it stays as it was.',
  dailyDigestTimezoneNotSaved: 'The time zone could not be saved on this device, so it stays as it was.',
  data: 'Data',
  exportBackup: 'Export backup',
  importBackup: 'Import backup',
  exported: (name, lists, tasks) => `Saved ${name} with ${plural(lists, 'list')} and ${plural(tasks, 'task')}.`,
  exportFailed: 'The backup could not be saved. Try again.',
  deleteAll: 'Delete all data',
  deleteAllConnectedText: (lists, tasks) => `This permanently erases ${plural(lists, 'list')}, ${plural(tasks, 'task')}, including any in the recycle bin, and their notes. It cannot be undone.`,
  deleteAllAccountText: 'This also erases them from your account on every device. People you share lists with lose those lists. You leave lists others share with you.',
  deleteAllSharedWithYou: (count) => `${plural(count, 'list')} shared with you stay with their owners.`,
  deleteAllTitle: 'Delete all data?',
  deleteAllText: (lists, tasks) => `This permanently erases ${plural(lists, 'list')}, ${plural(tasks, 'task')}, including any in the recycle bin, and their notes on this device. It cannot be undone.`,
  deleteAllExportHint: 'Export a backup first if you may want this data again.',
  deleteAllLabel: 'Type DELETE to confirm',
  deleteAllWord: 'DELETE',
  deleteEverything: 'Delete everything',
  deletedAll: 'All data deleted.',
  deleteAllOpenFailed: 'The data could not be counted, so nothing was deleted. Try again.',
  deleteAllFailed: 'The data could not be deleted, and nothing changed. Try again.',
  connection: 'Connection',
  localState: 'Not connected. Your data stays on this device.',
  gains: 'Connecting syncs your data across devices and lets you share lists.',
  cost: 'It needs an account, so you are no longer anonymous. Access is by invitation.',
  signIn: 'Sign in',
  working: 'Signing in…',
  notInvited: 'Access to ToDo\'s is by invitation only.',
  notInvitedHint: 'Ask someone who uses ToDo\'s to invite you. Your data stays on this device.',
  failed: 'Sign-in did not finish.',
  reasons: Object.freeze({
    network: 'The server could not be reached. Check the connection and try again.',
    'not-started': 'Start the sign-in from this section, then try again.',
    'state-mismatch': 'The sign-in did not come from this section. Start it again from here.',
    rejected: 'The server did not accept the sign-in. Try again.',
  }),
  signedIn: (account) => (account.name ? `Signed in as ${account.name} (${account.email})` : `Signed in as ${account.email}`),
  server: (url) => `Server: ${url}`,
  syncState: (label) => `Sync state: ${label}`,
  eraseQuestion: (date, email) => `You deleted all data on this device on ${date}. Also erase the lists and tasks of ${email} created before then?`,
  erase: 'Erase',
  keep: 'Keep',
  answerFailed: 'Your answer could not be saved. Try again.',
  syncLog: 'Sync log',
  expired: 'Your session expired. Your changes stay on this device until you sign in again.',
  signInAgain: 'Sign in again',
  disconnect: 'Disconnect',
  disconnectTitle: 'Disconnect from your account?',
  disconnectText: 'Your own lists and tasks stay on this device. Lists that others shared with you leave it.',
  pending: (count) => `${plural(count, 'change')} did not sync yet.`,
  syncAndDisconnect: 'Sync and disconnect',
  disconnectAnyway: 'Disconnect anyway',
  cancel: 'Cancel',
  deleteAccount: 'Delete account',
  deleteAccountTitle: 'Delete your account?',
  deleteAccountText: (email) => `This marks ${email} for deletion. The service erases the account later, with all its lists and tasks. This cannot be undone from the app.`,
  deleteAccountKeep: 'You stay signed out afterwards, and your own lists and tasks stay on this device.',
  deleteAccountLabel: 'Type the account email to confirm',
  deleteAccountMarked: 'Account marked for deletion. You are disconnected, and your data stays on this device.',
  deleteAccountFailed: 'The account could not be marked for deletion, so you are still connected. Try again.',
  disconnected: 'Disconnected. Your data stays on this device.',
  syncFailed: 'The changes could not sync, so you are still connected. Try again.',
  countFailed: 'The pending changes could not be counted, so you are still connected. Try again.',
  serverUrl: 'Server URL',
  serverUrlError: `Enter an https address, or http on this computer, such as ${DEFAULT_SERVER_URL}.`,
});

/** The sections that a link such as `#/settings?section=data` may name. */
const SECTIONS = Object.freeze(['appearance', 'adding', 'sidebar', 'reminders', 'voice', 'daily-digest', 'foods', 'data', 'connection']);

/**
 * Create a settings section with its heading.
 * @param {Document} doc the document
 * @param {string} key the section key, used in identifiers
 * @param {string} title the heading text
 * @returns {HTMLElement} the section
 */
function section(doc, key, title) {
  const element = make(doc, 'section', 'settings__section');
  const heading = make(doc, 'h2', 'settings__title', title);
  heading.id = `settings-${key}`;
  element.setAttribute('aria-labelledby', heading.id);
  element.append(heading);
  return element;
}

/**
 * Create a button.
 * @param {Document} doc the document
 * @param {string} className the class
 * @param {string} text the label
 * @param {() => void} [onClick] the action
 * @returns {HTMLButtonElement} the button
 */
function button(doc, className, text, onClick) {
  const element = make(doc, 'button', className, text);
  element.type = 'button';
  if (onClick) {
    element.addEventListener('click', onClick);
  }
  return element;
}

/**
 * Format the day of a time in the device timezone, as in "4 Nov 2026" (`TEC-14`).
 * @param {string} iso the ISO time
 * @returns {string} the date
 */
function formatDay(iso) {
  return new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }).format(new Date(iso));
}

/**
 * Create the Appearance section: the theme as a segmented control that applies at once.
 * @param {Document} doc the document
 * @param {() => Storage} [getStorage] returns the storage of the preference
 * @param {{show: (message: string) => void}} [toaster] reports a theme that could not be saved
 * @returns {{element: HTMLElement, destroy: () => void}} the section and its listener cleanup
 */
function appearanceSection(doc, getStorage, toaster) {
  const element = section(doc, 'appearance', STRINGS.appearance);
  const fieldset = make(doc, 'fieldset', 'segmented');
  const options = make(doc, 'div', 'segmented__options');
  fieldset.append(make(doc, 'legend', 'visually-hidden', STRINGS.theme), options);
  const current = readTheme(getStorage);
  for (const [value, label] of Object.entries(STRINGS.themes)) {
    const option = make(doc, 'label', 'segmented__option');
    const input = doc.createElement('input');
    input.type = 'radio';
    input.name = 'theme';
    input.value = value;
    input.checked = value === current;
    input.addEventListener('change', () => {
      applyTheme(doc, value);
      if (!writeTheme(value, getStorage)) {
        toaster?.show(STRINGS.themeNotSaved);
      }
    });
    option.append(input, doc.createTextNode(label));
    options.append(option);
  }
  element.append(fieldset);
  const stop = onSettingsChange((names) => {
    if (touchesSetting(names, 'todos.theme')) {
      const currentTheme = readTheme(getStorage);
      options.querySelectorAll('input').forEach((input) => {
        input.checked = input.value === currentTheme;
      });
    }
  });
  return { element, destroy: stop };
}

/**
 * Create the Adding tasks section: the Make Enter add switch, which applies at once and follows the account while connected.
 * @param {Document} doc the document
 * @param {() => Storage} [getStorage] returns the storage of the preference
 * @param {{show: (message: string) => void}} [toaster] reports a choice that could not be saved
 * @returns {{element: HTMLElement, destroy: () => void}} the section, and how to stop following downloaded choices
 */
function addingSection(doc, getStorage, toaster) {
  const element = section(doc, 'adding', STRINGS.adding);
  const label = make(doc, 'label', 'switch');
  const control = doc.createElement('input');
  control.className = 'switch__control';
  control.type = 'checkbox';
  control.setAttribute('role', 'switch');
  control.checked = readEnterAdds(getStorage);
  const hint = make(doc, 'p', 'settings__hint', STRINGS.enterAddsHint);
  hint.id = 'settings-enter-adds-hint';
  control.setAttribute('aria-describedby', hint.id);
  control.addEventListener('change', () => {
    if (!writeEnterAdds(control.checked, getStorage)) {
      control.checked = !control.checked;
      toaster?.show(STRINGS.enterAddsNotSaved);
    }
  });
  // A choice downloaded from the account, or made in another tab, shows at once (`SYN-13`); closing the screen stops following.
  const stop = onSettingsChange((names) => {
    if (touchesSetting(names, 'todos.enter-adds')) {
      control.checked = readEnterAdds(getStorage);
    }
  });
  label.append(control, doc.createTextNode(STRINGS.enterAdds));
  element.append(label, hint);
  return { element, destroy: stop };
}

/** Create the account-synced sidebar visibility switch. */
function sidebarSection(doc, getStorage, toaster) {
  const element = section(doc, 'sidebar', 'Sidebar');
  const label = make(doc, 'label', 'switch');
  const control = doc.createElement('input');
  control.className = 'switch__control';
  control.type = 'checkbox';
  control.setAttribute('role', 'switch');
  control.checked = readHideEmptyLists(getStorage);
  control.addEventListener('change', () => {
    if (!writeHideEmptyLists(control.checked, getStorage)) {
      control.checked = !control.checked;
      toaster?.show('Hide lists without open tasks could not be saved on this device, so it stays as it was.');
    }
  });
  const stop = onSettingsChange((names) => {
    if (touchesSetting(names, 'todos.sidebar.hide-empty')) {
      control.checked = readHideEmptyLists(getStorage);
    }
  });
  label.append(control, doc.createTextNode('Hide lists without open tasks'));
  element.append(label);
  return { element, destroy: stop };
}

/** Create the account-synced food catalogue switch. */
function foodsSection(doc, getStorage, toaster) {
  const element = section(doc, 'foods', 'Food catalogue');
  const label = make(doc, 'label', 'switch');
  const control = doc.createElement('input');
  control.className = 'switch__control';
  control.type = 'checkbox';
  control.setAttribute('role', 'switch');
  control.checked = readFoodCatalogue(getStorage);
  const hint = make(doc, 'p', 'settings__hint', 'Shows Foods in the sidebar and the bottom bar. The Food catalogue keeps foods with their kcal per unit. Logging calories can then fill in the amount from a food.');
  hint.id = 'settings-foods-hint';
  control.setAttribute('aria-describedby', hint.id);
  control.addEventListener('change', () => {
    if (!writeFoodCatalogue(control.checked, getStorage)) {
      control.checked = !control.checked;
      toaster?.show('The food catalogue choice could not be saved on this device, so it stays as it was.');
    }
  });
  const stop = onSettingsChange((names) => {
    if (touchesSetting(names, 'todos.food-catalogue')) {
      control.checked = readFoodCatalogue(getStorage);
    }
  });
  label.append(control, doc.createTextNode('Use a food catalogue'));
  element.append(label, hint);
  return { element, destroy: stop };
}

/**
 * Create the Reminders section: an opt-in switch that asks for notification permission, and the lead time.
 * @param {Document} doc the document
 * @param {() => Storage} [getStorage] returns the storage of the preferences
 * @param {{show: (message: string) => void}} [toaster] reports a choice that could not be saved
 * @param {{permission: string, requestPermission: () => Promise<string>}|null} notification the Notification API, or null
 * @param {() => number} now the clock in Unix milliseconds
 * @param {{status: () => string, subscribe: Function}|null} push the push subscription, which says whether reminders reach a closed app
 * @returns {{element: HTMLElement, destroy: () => void}} the section, and how to stop following the push status
 */
function remindersSection(doc, getStorage, toaster, notification, now, push) {
  const element = section(doc, 'reminders', STRINGS.reminders);
  const label = make(doc, 'label', 'switch');
  const control = doc.createElement('input');
  control.className = 'switch__control';
  control.type = 'checkbox';
  control.setAttribute('role', 'switch');
  control.dataset.reminders = 'switch';
  const hint = make(doc, 'p', 'settings__hint', STRINGS.remindersHint);
  hint.id = 'settings-reminders-hint';
  control.setAttribute('aria-describedby', hint.id);
  label.append(control, doc.createTextNode(STRINGS.remindersSwitch));

  const lead = doc.createElement('select');
  lead.className = 'field__control';
  lead.dataset.reminders = 'lead';
  lead.id = 'settings-reminder-lead';
  for (const minutes of [0, 5, 15, 30, 60]) {
    const option = doc.createElement('option');
    option.value = String(minutes);
    option.textContent = STRINGS.leadTime(minutes);
    lead.append(option);
  }
  lead.value = String(readReminderLead(getStorage));
  const leadLabel = make(doc, 'label', 'field__label', STRINGS.remindWhen);
  leadLabel.htmlFor = lead.id;
  const problem = make(doc, 'p', 'settings__hint');
  problem.dataset.reminders = 'problem';
  problem.setAttribute('role', 'status');
  problem.hidden = true;

  const showProblem = (text) => {
    problem.textContent = text ?? '';
    problem.hidden = !text;
  };
  const sync = () => {
    lead.disabled = !control.checked;
    doc.defaultView?.dispatchEvent(new Event(REMINDERS_EVENT));
  };
  control.checked = Boolean(notification) && notification.permission === 'granted' && readReminders(getStorage);
  if (!notification) {
    control.disabled = true;
    showProblem(STRINGS.remindersUnsupported);
  }
  else if (notification.permission === 'denied') {
    showProblem(STRINGS.remindersBlocked);
  }
  sync();

  control.addEventListener('change', async () => {
    showProblem(null);
    if (!control.checked) {
      if (!writeReminders(false, getStorage)) {
        control.checked = true;
        toaster?.show(STRINGS.remindersNotSaved);
      }
      sync();
      return;
    }
    control.checked = false;
    let permission = notification.permission;
    if (permission !== 'granted') {
      try {
        permission = await notification.requestPermission();
      }
      catch {
        permission = 'denied';
      }
    }
    if (permission !== 'granted') {
      showProblem(STRINGS.remindersBlocked);
      sync();
      return;
    }
    if (writeReminders(true, getStorage, now())) {
      control.checked = true;
    }
    else {
      toaster?.show(STRINGS.remindersNotSaved);
    }
    sync();
  });
  lead.addEventListener('change', () => {
    if (!writeReminderLead(Number(lead.value), getStorage)) {
      lead.value = String(readReminderLead(getStorage));
      toaster?.show(STRINGS.remindersNotSaved);
    }
    // The push registration carries the lead time, so it follows the change.
    doc.defaultView?.dispatchEvent(new Event(REMINDERS_EVENT));
  });
  const field = make(doc, 'div', 'field');
  field.append(leadLabel, lead);
  const pushLine = make(doc, 'p', 'settings__hint');
  pushLine.dataset.reminders = 'push';
  pushLine.setAttribute('role', 'status');
  const showPush = (status) => {
    const text = { on: STRINGS.pushOn, unavailable: STRINGS.pushUnavailable, unsupported: STRINGS.pushUnsupported, 'unsupported-ios': STRINGS.pushIos }[status] ?? '';
    pushLine.textContent = text;
    pushLine.hidden = !text;
  };
  showPush(push?.status());
  element.append(label, hint, field, problem, pushLine);
  return { element, destroy: push?.subscribe(showPush) ?? (() => {}) };
}

/**
 * Create the Voice input section: an opt-in switch, the language, and the reason when this device cannot use voice input.
 * Turning the switch on asks for nothing; the browser asks for the microphone on first use.
 * @param {Document} doc the document
 * @param {() => Storage} [getStorage] returns the storage of the preferences
 * @param {{show: (message: string) => void}} [toaster] reports a choice that could not be saved
 * @param {object} voiceEnv the window that offers speech recognition, the connection, and the permission query
 * @returns {{element: HTMLElement, destroy: () => void}} the section, and how to stop following the availability
 */
function voiceSection(doc, getStorage, toaster, voiceEnv) {
  const element = section(doc, 'voice', STRINGS.voice);
  const label = make(doc, 'label', 'switch');
  const control = doc.createElement('input');
  control.className = 'switch__control';
  control.type = 'checkbox';
  control.setAttribute('role', 'switch');
  control.dataset.voice = 'switch';
  control.checked = readVoiceEnabled(getStorage);
  const hint = make(doc, 'p', 'settings__hint', STRINGS.voiceHint);
  hint.id = 'settings-voice-hint';
  control.setAttribute('aria-describedby', hint.id);
  label.append(control, doc.createTextNode(STRINGS.voice));

  const language = doc.createElement('select');
  language.className = 'field__control';
  language.dataset.voice = 'language';
  language.id = 'settings-voice-language';
  for (const { code, label: text } of VOICE_LANGUAGES) {
    const option = doc.createElement('option');
    option.value = code;
    option.textContent = text;
    language.append(option);
  }
  language.value = readVoiceLanguage(getStorage);
  const languageLabel = make(doc, 'label', 'field__label', STRINGS.voiceLanguage);
  languageLabel.htmlFor = language.id;
  const field = make(doc, 'div', 'field');
  field.append(languageLabel, language);

  const onDeviceSupported = supportsOnDeviceVoice(voiceEnv);
  let onDeviceControl = null;
  let onDeviceParts = [];
  let packStatus = null;
  let downloadRow = null;
  let downloadButton = null;
  let installing = false;
  let installRun = 0;
  let destroyed = false;

  if (onDeviceSupported) {
    const onDeviceLabel = make(doc, 'label', 'switch');
    onDeviceControl = doc.createElement('input');
    onDeviceControl.className = 'switch__control';
    onDeviceControl.type = 'checkbox';
    onDeviceControl.setAttribute('role', 'switch');
    onDeviceControl.dataset.voice = 'on-device';
    onDeviceControl.checked = readVoiceOnDevice(getStorage);
    const onDeviceHint = make(doc, 'p', 'settings__hint', STRINGS.voiceOnDeviceHint);
    onDeviceHint.id = 'settings-voice-on-device-hint';
    onDeviceControl.setAttribute('aria-describedby', onDeviceHint.id);
    onDeviceLabel.append(onDeviceControl, doc.createTextNode(STRINGS.voiceOnDevice));

    packStatus = make(doc, 'p', 'settings__hint');
    packStatus.dataset.voice = 'pack-status';
    packStatus.setAttribute('role', 'status');
    packStatus.hidden = true;

    downloadRow = make(doc, 'div', 'settings__actions');
    downloadRow.hidden = true;
    downloadButton = button(doc, 'button button--secondary', STRINGS.voiceDownload);
    downloadButton.dataset.voice = 'download';
    downloadRow.append(downloadButton);
    onDeviceParts = [onDeviceLabel, onDeviceHint, packStatus, downloadRow];
  }

  const problem = make(doc, 'p', 'settings__hint');
  problem.dataset.voice = 'status';
  problem.setAttribute('role', 'status');
  problem.hidden = true;

  let watcher = null;
  const renderPack = () => {
    if (!onDeviceSupported) {
      return;
    }
    if (!control.checked || !onDeviceControl.checked) {
      packStatus.textContent = '';
      packStatus.hidden = true;
      downloadRow.hidden = true;
      return;
    }
    const state = installing ? 'downloading' : watcher?.pack();
    const text = STRINGS.voicePackStates[state] ?? '';
    packStatus.textContent = text;
    packStatus.hidden = !text;
    downloadRow.hidden = installing || state !== 'downloadable';
  };

  // Without recognition or a secure context nothing can turn it on; a device that stored it on can still turn it off.
  const show = (status) => {
    const text = status.reason ? (STRINGS.voiceReasons[status.reason] ?? '') : '';
    problem.textContent = text;
    problem.hidden = !text;
    control.disabled = (status.reason === 'unsupported' || status.reason === 'insecure') && !control.checked;
    language.disabled = !control.checked;
    if (onDeviceControl) {
      onDeviceControl.disabled = !control.checked;
    }
    renderPack();
  };

  const restartWatcher = () => {
    watcher?.stop();
    const onDevice = onDeviceSupported && onDeviceControl.checked;
    watcher = watchVoice(show, voiceEnv, { onDevice, language: language.value });
    show(watcher.status());
  };
  restartWatcher();

  control.addEventListener('change', () => {
    if (!writeVoiceEnabled(control.checked, getStorage)) {
      control.checked = !control.checked;
      toaster?.show(STRINGS.voiceNotSaved);
    }
    if (!control.checked) {
      installing = false;
      installRun += 1;
    }
    show(watcher.status());
  });
  language.addEventListener('change', () => {
    if (!writeVoiceLanguage(language.value, getStorage)) {
      language.value = readVoiceLanguage(getStorage);
      toaster?.show(STRINGS.voiceNotSaved);
      return;
    }
    if (onDeviceSupported && onDeviceControl.checked) {
      installing = false;
      installRun += 1;
      restartWatcher();
    }
  });
  if (onDeviceSupported) {
    onDeviceControl.addEventListener('change', () => {
      if (!writeVoiceOnDevice(onDeviceControl.checked, getStorage)) {
        onDeviceControl.checked = !onDeviceControl.checked;
        toaster?.show(STRINGS.voiceNotSaved);
        return;
      }
      installing = false;
      installRun += 1;
      restartWatcher();
    });
    downloadButton.addEventListener('click', async () => {
      if (installing) {
        return;
      }
      const run = (installRun += 1);
      installing = true;
      renderPack();
      const ok = await installVoiceLanguage(language.value, voiceEnv);
      if (destroyed || run !== installRun) {
        return;
      }
      if (!ok) {
        toaster?.show(STRINGS.voiceInstallFailed);
      }
      await watcher.recheck();
      if (destroyed || run !== installRun) {
        return;
      }
      installing = false;
      renderPack();
    });
  }
  element.append(label, hint, field, ...onDeviceParts, problem);
  return {
    element,
    destroy() {
      destroyed = true;
      watcher?.stop();
    },
  };
}

/**
 * Create the Daily email digest section: connected-only switch, Send around time, and account Time zone (`DIG-1` to `DIG-6`).
 * Local mode shows a hint and a Connect link without controls or network calls (`LOC-3`).
 * @param {Document} doc the document
 * @param {object} options the preference storage, the session, the toaster, and the device timezone reader
 * @returns {{element: HTMLElement, destroy: () => void}} the section and its listener cleanup
 */
function dailyDigestSection(doc, { getStorage, session, toaster, deviceTimezone = browserTimezone }) {
  const element = section(doc, 'daily-digest', STRINGS.dailyDigest);
  const body = make(doc, 'div', 'settings__body');
  element.append(body);
  let wasLocal = null;
  let controls = null;

  /**
   * Show or clear an inline error on one of the digest fields.
   * @param {HTMLInputElement} input the control
   * @param {HTMLElement} hint the persistent hint element
   * @param {HTMLElement} error the error element
   * @param {boolean} show whether the error is visible
   */
  function setFieldError(input, hint, error, show) {
    error.hidden = !show;
    if (show) {
      input.setAttribute('aria-invalid', 'true');
      input.setAttribute('aria-describedby', `${hint.id} ${error.id}`);
    }
    else {
      input.removeAttribute('aria-invalid');
      input.setAttribute('aria-describedby', hint.id);
    }
  }

  /** Sync the connected controls from storage. */
  function syncFields() {
    if (!controls) {
      return;
    }
    const digest = readDailyDigest(getStorage);
    const storedZone = readAccountTimezone(getStorage);
    controls.toggle.checked = digest.enabled;
    controls.time.value = digest.time;
    controls.time.disabled = !digest.enabled;
    controls.zone.disabled = !digest.enabled;
    controls.zone.value = storedZone ?? (digest.enabled ? 'UTC' : deviceTimezone());
    setFieldError(controls.time, controls.timeHint, controls.timeError, false);
    setFieldError(controls.zone, controls.zoneHint, controls.zoneError, false);
  }

  /** Render local or connected controls when the mode changes. */
  function render() {
    const isLocal = session.state() === 'local';
    if (isLocal === wasLocal) {
      return;
    }
    wasLocal = isLocal;
    if (isLocal) {
      controls = null;
      const hint = make(doc, 'p', 'settings__hint', STRINGS.dailyDigestLocalHint);
      const link = make(doc, 'a', 'sharing__connect', STRINGS.dailyDigestConnect);
      link.href = '#/connect';
      body.replaceChildren(hint, link);
      return;
    }

    const label = make(doc, 'label', 'switch');
    const toggle = doc.createElement('input');
    toggle.className = 'switch__control';
    toggle.type = 'checkbox';
    toggle.setAttribute('role', 'switch');
    toggle.dataset.dailyDigest = 'switch';
    const hint = make(doc, 'p', 'settings__hint', STRINGS.dailyDigestHint);
    hint.id = 'settings-daily-digest-hint';
    toggle.setAttribute('aria-describedby', hint.id);
    label.append(toggle, doc.createTextNode(STRINGS.dailyDigestSwitch));

    const timeField = make(doc, 'div', 'field');
    const timeLabel = make(doc, 'label', 'field__label', STRINGS.dailyDigestTime);
    timeLabel.htmlFor = 'settings-daily-digest-time';
    const time = make(doc, 'input', 'field__control');
    Object.assign(time, { id: timeLabel.htmlFor, name: 'daily-digest-time', type: 'time' });
    time.dataset.dailyDigest = 'time';
    const timeHint = make(doc, 'p', 'field__hint', STRINGS.dailyDigestTimeHint);
    timeHint.id = 'settings-daily-digest-time-hint';
    const timeError = make(doc, 'p', 'field__error');
    timeError.id = 'settings-daily-digest-time-error';
    timeError.hidden = true;
    timeError.append(spriteIcon(doc, 'alert'), doc.createTextNode(STRINGS.dailyDigestTimeError));
    timeField.append(timeLabel, time, timeHint, timeError);

    const zoneField = make(doc, 'div', 'field');
    const zoneLabel = make(doc, 'label', 'field__label', STRINGS.dailyDigestTimezone);
    zoneLabel.htmlFor = 'settings-daily-digest-timezone';
    const zone = make(doc, 'input', 'field__control');
    Object.assign(zone, { id: zoneLabel.htmlFor, name: 'daily-digest-timezone', type: 'text', autocomplete: 'off', spellcheck: false });
    zone.setAttribute('autocorrect', 'off');
    zone.setAttribute('autocapitalize', 'none');
    zone.dataset.dailyDigest = 'timezone';
    const zones = doc.createElement('datalist');
    zones.id = 'settings-daily-digest-zones';
    zones.append(...(Intl.supportedValuesOf?.('timeZone') ?? []).map((name) => Object.assign(doc.createElement('option'), { value: name })));
    zone.setAttribute('list', zones.id);
    const zoneHint = make(doc, 'p', 'field__hint', STRINGS.dailyDigestTimezoneHint);
    zoneHint.id = 'settings-daily-digest-timezone-hint';
    const zoneError = make(doc, 'p', 'field__error');
    zoneError.id = 'settings-daily-digest-timezone-error';
    zoneError.hidden = true;
    zoneError.append(spriteIcon(doc, 'alert'), doc.createTextNode(STRINGS.dailyDigestTimezoneError));
    zoneField.append(zoneLabel, zone, zones, zoneHint, zoneError);

    toggle.addEventListener('change', () => {
      if (toggle.checked) {
        const chosenTime = DAILY_DIGEST_TIME_RULE.test(time.value) ? time.value : DEFAULT_DAILY_DIGEST_TIME;
        if (!writeDailyDigest({ enabled: true, time: chosenTime }, getStorage)) {
          toggle.checked = false;
          toaster?.show(STRINGS.dailyDigestNotSaved);
          syncFields();
          return;
        }
        if (readAccountTimezone(getStorage) === null) {
          const detected = deviceTimezone();
          const accountZone = isValidTimezone(detected) ? detected : 'UTC';
          if (!writeAccountTimezone(accountZone, getStorage)) {
            toaster?.show(STRINGS.dailyDigestTimezoneNotSaved);
          }
        }
        syncFields();
        return;
      }
      const savedTime = readDailyDigest(getStorage).time;
      if (!writeDailyDigest({ enabled: false, time: savedTime }, getStorage)) {
        toggle.checked = true;
        toaster?.show(STRINGS.dailyDigestNotSaved);
        syncFields();
        return;
      }
      syncFields();
    });

    time.addEventListener('input', () => {
      if (!timeError.hidden && DAILY_DIGEST_TIME_RULE.test(time.value)) {
        setFieldError(time, timeHint, timeError, false);
      }
    });
    time.addEventListener('change', () => {
      if (!DAILY_DIGEST_TIME_RULE.test(time.value)) {
        setFieldError(time, timeHint, timeError, true);
        return;
      }
      setFieldError(time, timeHint, timeError, false);
      if (!writeDailyDigest({ enabled: toggle.checked, time: time.value }, getStorage)) {
        time.value = readDailyDigest(getStorage).time;
        toaster?.show(STRINGS.dailyDigestNotSaved);
      }
    });

    zone.addEventListener('input', () => {
      if (!zoneError.hidden && isValidTimezone(zone.value.trim())) {
        setFieldError(zone, zoneHint, zoneError, false);
      }
    });
    zone.addEventListener('change', () => {
      const value = zone.value.trim();
      if (!isValidTimezone(value)) {
        setFieldError(zone, zoneHint, zoneError, true);
        return;
      }
      setFieldError(zone, zoneHint, zoneError, false);
      zone.value = value;
      if (!writeAccountTimezone(value, getStorage)) {
        zone.value = readAccountTimezone(getStorage) ?? 'UTC';
        toaster?.show(STRINGS.dailyDigestTimezoneNotSaved);
      }
    });

    controls = { toggle, time, timeHint, timeError, zone, zoneHint, zoneError };
    body.replaceChildren(label, hint, timeField, zoneField);
    syncFields();
  }

  render();
  const stopSession = session.subscribe(render);
  const stopSettings = onSettingsChange((names) => {
    if (controls && (touchesSetting(names, 'todos.daily-digest') || touchesSetting(names, 'timezone'))) {
      syncFields();
    }
  });
  return {
    element,
    destroy() {
      stopSession?.();
      stopSettings();
    },
  };
}

/**
 * Save the backup of every stored record as `todos-backup-{{yyyy-mm-dd}}.json`, then name it in a toast.
 * @param {Document} doc the document
 * @param {object} store the store facade
 * @param {{show: (message: string) => void}} [toaster] shows the confirmation
 * @param {{createObjectURL: (blob: Blob) => string, revokeObjectURL: (url: string) => void}} [url] the URL API, global `URL` by default
 * @returns {Promise<void>}
 */
async function saveBackup(doc, store, toaster, url) {
  const now = new Date();
  const backup = await exportBackup(store, { now, appVersion: VERSION });
  const name = backupFileName(now);
  downloadJson(backup, name, { document: doc, url });
  toaster?.show(STRINGS.exported(name, backup.lists.length, backup.tasks.length));
}

/**
 * Ask before erasing all data: counts, an Export backup button, and a field that must hold DELETE.
 * The dialog stays open when erasing fails, so the user can try again.
 * @param {Document} doc the document
 * @param {HTMLElement} parent the element that holds the dialog while open
 * @param {HTMLElement} opener the Delete all data button
 * @param {object} store the store facade
 * @param {{show: (message: string) => void}} [toaster] shows the confirmations
 * @param {{state: () => string, subscribe: Function}} [session] the session; the dialog closes when it leaves local mode
 * @param {{createObjectURL: Function, revokeObjectURL: Function}} [url] the URL API for the backup, global `URL` by default
 * @returns {Promise<void>}
 */
async function askDeleteAll(doc, parent, opener, store, toaster, session, url) {
  const isLocal = () => (session?.state() ?? 'local') === 'local';
  const startedLocal = isLocal();
  const snapshot = await store.snapshot();
  const userId = startedLocal ? null : await store.queue?.getState?.('user-id') ?? null;
  // Connected, the erase takes only what the user owns; lists and tasks of others stay with them.
  const lists = startedLocal ? snapshot.lists : snapshot.lists.filter((list) => (list.role ?? 'owner') === 'owner');
  const tasks = startedLocal ? snapshot.tasks : snapshot.tasks.filter((task) => {
    const owner = task['owner-id'];
    return userId === null || owner === null || owner === undefined || String(owner) === String(userId);
  });
  const sharedWithUser = snapshot.lists.length - lists.length;
  const dialog = make(doc, 'dialog', 'dialog');
  dialog.setAttribute('aria-labelledby', 'settings-delete-all-title');
  const header = make(doc, 'div', 'dialog__header');
  const title = make(doc, 'h2', 'dialog__title', STRINGS.deleteAllTitle);
  title.id = 'settings-delete-all-title';
  header.append(title);
  const body = make(doc, 'div', 'dialog__body settings__delete-all');
  const exportButton = button(doc, 'button button--secondary', STRINGS.exportBackup, async () => {
    exportButton.disabled = true;
    try {
      await saveBackup(doc, store, toaster, url);
    }
    catch (error) {
      console.error('Export failed:', error);
      toaster?.show(STRINGS.exportFailed);
    }
    finally {
      exportButton.disabled = false;
    }
  });
  const field = make(doc, 'div', 'field');
  const label = make(doc, 'label', 'field__label', STRINGS.deleteAllLabel);
  label.htmlFor = 'settings-delete-all-word';
  const input = make(doc, 'input', 'field__control');
  Object.assign(input, { id: label.htmlFor, type: 'text', autocomplete: 'off', spellcheck: false });
  field.append(label, input);
  body.append(make(doc, 'p', '', startedLocal
    ? STRINGS.deleteAllText(lists.length, tasks.length)
    : `${STRINGS.deleteAllConnectedText(lists.length, tasks.length)} ${STRINGS.deleteAllAccountText}`));
  if (sharedWithUser > 0) {
    body.append(make(doc, 'p', '', STRINGS.deleteAllSharedWithYou(sharedWithUser)));
  }
  body.append(make(doc, 'p', 'settings__hint', STRINGS.deleteAllExportHint), exportButton, field);
  const actions = make(doc, 'div', 'dialog__actions');
  const cancel = button(doc, 'button button--secondary', STRINGS.cancel);
  cancel.dataset.dialogClose = 'cancel';
  const confirm = button(doc, 'button button--danger', STRINGS.deleteEverything);
  confirm.disabled = true;
  let busy = false;
  const typedWord = () => input.value === STRINGS.deleteAllWord;
  input.addEventListener('input', () => {
    confirm.disabled = busy || !typedWord();
  });
  actions.append(cancel, confirm);
  dialog.append(header, body, actions);
  parent.append(dialog);
  const closed = confirmDialog(dialog, { opener, initialFocus: input });
  // Connecting or disconnecting while the dialog is open ends the offer: its text and counts no longer match what an erase does.
  const stop = session?.subscribe?.(() => {
    if (isLocal() !== startedLocal && !busy) {
      dialog.close('cancel');
    }
  });
  confirm.addEventListener('click', async () => {
    if (busy || !typedWord() || isLocal() !== startedLocal) {
      return;
    }
    busy = true;
    for (const control of [confirm, input, cancel]) {
      control.disabled = true;
    }
    try {
      await store.deleteAllData();
    }
    catch (error) {
      console.error('Deleting all data failed:', error);
      toaster?.show(STRINGS.deleteAllFailed);
      busy = false;
      for (const control of [input, cancel]) {
        control.disabled = false;
      }
      confirm.disabled = !typedWord();
      (confirm.disabled ? input : confirm).focus();
      return;
    }
    toaster?.show(STRINGS.deletedAll);
    dialog.close('delete');
  });
  await closed;
  stop?.();
  dialog.remove();
}

/**
 * Create the Data section: Export backup, Import backup, and Delete all data.
 * Delete all data is on in every mode; connected, it also erases the account's data through the queue.
 * @param {Document} doc the document
 * @param {object} store the store facade
 * @param {{show: (message: string) => void}} [toaster] shows the confirmations
 * @param {{session: object, sync?: object}} [connection] the session and the sync engine, for importing while connected
 * @param {{createObjectURL: Function, revokeObjectURL: Function}} [url] the URL API for the backup, global `URL` by default
 * @returns {{element: HTMLElement, destroy: () => void}} the section
 */
function dataSection(doc, store, toaster, connection = {}, url) {
  const element = section(doc, 'data', STRINGS.data);
  const actions = make(doc, 'div', 'settings__actions');
  const exportButton = make(doc, 'button', 'button button--secondary', STRINGS.exportBackup);
  exportButton.type = 'button';
  exportButton.addEventListener('click', async () => {
    exportButton.disabled = true;
    try {
      await saveBackup(doc, store, toaster, url);
    }
    catch (error) {
      console.error('Export failed:', error);
      toaster?.show(STRINGS.exportFailed);
    }
    finally {
      exportButton.disabled = false;
    }
  });
  const importButton = make(doc, 'button', 'button button--secondary', STRINGS.importBackup);
  importButton.type = 'button';
  importButton.addEventListener('click', () => openImportDialog(doc, { store, toaster, opener: importButton, ...connection }));
  let opening = false;
  const deleteButton = button(doc, 'button button--secondary button--danger', STRINGS.deleteAll, async () => {
    if (opening) {
      return;
    }
    opening = true;
    try {
      await askDeleteAll(doc, element, deleteButton, store, toaster, connection.session, url);
    }
    catch (error) {
      console.error('Opening Delete all data failed:', error);
      toaster?.show(STRINGS.deleteAllOpenFailed);
    }
    finally {
      opening = false;
    }
  });
  actions.append(exportButton, importButton, deleteButton);
  element.append(actions);
  return { element, destroy: () => {} };
}

/**
 * Create the server URL field of local mode.
 * @param {Document} doc the document
 * @param {() => Storage} [getStorage] returns the storage of the preference
 * @returns {HTMLElement} the field
 */
function serverField(doc, getStorage) {
  const field = make(doc, 'div', 'field');
  const label = make(doc, 'label', 'field__label', STRINGS.serverUrl);
  label.htmlFor = 'settings-server-url';
  const input = make(doc, 'input', 'field__control');
  Object.assign(input, { id: label.htmlFor, type: 'url', autocomplete: 'url', spellcheck: false, value: readServerUrl(getStorage) });
  const error = make(doc, 'p', 'field__error');
  error.id = 'settings-server-url-error';
  error.hidden = true;
  error.append(spriteIcon(doc, 'alert'), doc.createTextNode(STRINGS.serverUrlError));
  input.addEventListener('change', () => {
    const text = input.value.trim() || DEFAULT_SERVER_URL;
    const url = parseServerUrl(text);
    error.hidden = url !== null;
    if (url === null) {
      input.setAttribute('aria-invalid', 'true');
      input.setAttribute('aria-describedby', error.id);
      return;
    }
    input.removeAttribute('aria-invalid');
    input.removeAttribute('aria-describedby');
    input.value = url;
    writeServerUrl(url, getStorage);
  });
  field.append(label, input, error);
  return field;
}

/**
 * Ask before disconnecting; with pending changes, offer to sync first.
 * @param {Document} doc the document
 * @param {HTMLElement} parent the element that holds the dialog while open
 * @param {HTMLElement} opener the Disconnect button
 * @param {number} pending the count of changes not synced yet
 * @returns {Promise<'sync'|'disconnect'|null>} the choice, or null for Cancel
 */
async function askDisconnect(doc, parent, opener, pending) {
  const dialog = make(doc, 'dialog', 'dialog');
  dialog.setAttribute('aria-labelledby', 'settings-disconnect-title');
  const header = make(doc, 'div', 'dialog__header');
  const title = make(doc, 'h2', 'dialog__title', STRINGS.disconnectTitle);
  title.id = 'settings-disconnect-title';
  header.append(title);
  const body = make(doc, 'div', 'dialog__body');
  body.append(make(doc, 'p', '', STRINGS.disconnectText));
  const actions = make(doc, 'div', 'dialog__actions');
  const choices = [['button--secondary', STRINGS.cancel, 'cancel']];
  if (pending > 0) {
    body.append(make(doc, 'p', '', STRINGS.pending(pending)));
    choices.push(['button--secondary', STRINGS.disconnectAnyway, 'disconnect'], ['', STRINGS.syncAndDisconnect, 'sync']);
  }
  else {
    choices.push(['', STRINGS.disconnect, 'disconnect']);
  }
  for (const [variant, text, value] of choices) {
    const choice = button(doc, `button ${variant}`.trim(), text);
    choice.dataset.dialogClose = value;
    actions.append(choice);
  }
  dialog.append(header, body, actions);
  parent.append(dialog);
  await confirmDialog(dialog, { opener });
  const answer = dialog.returnValue;
  dialog.remove();
  return answer === 'sync' || answer === 'disconnect' ? answer : null;
}

/**
 * Ask before marking the account for deletion; the confirm button needs the account email typed.
 * The dialog stays open when the request fails, so the user can try again.
 * @param {Document} doc the document
 * @param {HTMLElement} parent the element that holds the dialog while open
 * @param {HTMLElement} opener the Delete account button
 * @param {string} email the account email
 * @param {() => Promise<void>} mark marks the account and disconnects; rejects when that fails
 * @param {{show: (message: string) => void}} [toaster] shows the problems
 * @returns {Promise<void>}
 */
async function askDeleteAccount(doc, parent, opener, email, mark, toaster) {
  const dialog = make(doc, 'dialog', 'dialog');
  dialog.setAttribute('aria-labelledby', 'settings-delete-account-title');
  const header = make(doc, 'div', 'dialog__header');
  const title = make(doc, 'h2', 'dialog__title', STRINGS.deleteAccountTitle);
  title.id = 'settings-delete-account-title';
  header.append(title);
  const body = make(doc, 'div', 'dialog__body settings__delete-all');
  const field = make(doc, 'div', 'field');
  const label = make(doc, 'label', 'field__label', STRINGS.deleteAccountLabel);
  label.htmlFor = 'settings-delete-account-email';
  const input = make(doc, 'input', 'field__control');
  Object.assign(input, { id: label.htmlFor, type: 'text', autocomplete: 'off', spellcheck: false });
  field.append(label, input);
  body.append(make(doc, 'p', '', STRINGS.deleteAccountText(email)), make(doc, 'p', 'settings__hint', STRINGS.deleteAccountKeep), field);
  const actions = make(doc, 'div', 'dialog__actions');
  const cancel = button(doc, 'button button--secondary', STRINGS.cancel);
  cancel.dataset.dialogClose = 'cancel';
  const confirm = button(doc, 'button button--danger', STRINGS.deleteAccount);
  confirm.disabled = true;
  let busy = false;
  const typed = () => input.value === email;
  input.addEventListener('input', () => {
    confirm.disabled = busy || !typed();
  });
  actions.append(cancel, confirm);
  dialog.append(header, body, actions);
  parent.append(dialog);
  const closed = confirmDialog(dialog, { opener, initialFocus: input });
  confirm.addEventListener('click', async () => {
    if (busy || !typed()) {
      return;
    }
    busy = true;
    for (const control of [confirm, input, cancel]) {
      control.disabled = true;
    }
    try {
      await mark();
    }
    catch (error) {
      console.error('Marking the account for deletion failed:', error);
      toaster?.show(STRINGS.deleteAccountFailed);
      busy = false;
      for (const control of [input, cancel]) {
        control.disabled = false;
      }
      confirm.disabled = !typed();
      (confirm.disabled ? input : confirm).focus();
      return;
    }
    toaster?.show(STRINGS.deleteAccountMarked);
    dialog.close('delete');
  });
  await closed;
  dialog.remove();
}

/**
 * Fill the Connection section for the session state, and refill it when the state changes.
 * @param {Document} doc the document
 * @param {object} options the session, the sync hook, the preference storage, the toaster, and `navigate`
 * @returns {{element: HTMLElement, destroy: () => void}} the section
 */
function connectionSection(doc, { getStorage, session, sync, toaster, assign, store, api }) {
  const element = section(doc, 'connection', STRINGS.connection);
  const heading = element.firstChild;
  heading.tabIndex = -1;
  // The polite live region stays in place, so each phase message is announced once as its text changes.
  const live = make(doc, 'div', 'settings__live');
  live.setAttribute('aria-live', 'polite');
  // Render replaces the body only, so the heading keeps the focus the #/connect route gave it.
  const body = make(doc, 'div', 'settings__body');
  element.append(live, body);
  let alive = true;
  /** The sign-in phase that overrides the session state: `working`, `not-invited`, `error`, or null. */
  let phase = null;
  let reason = null;

  /** Send the browser to Auth, after remembering the sign-in on this device. */
  function signIn() {
    const win = doc.defaultView;
    const returnUrl = new URL('#/connect', win.location.href).href;
    const logoUrl = new URL('img/todos-icon-192.png', win.location.href).href;
    (assign ?? ((url) => win.location.assign(url)))(session.start({ returnUrl, logoUrl }));
  }

  /**
   * Create a status line with an icon.
   * @param {'check'|'alert'} icon the icon
   * @param {string} text the text
   * @param {boolean} [isError] whether the line shows a problem
   * @returns {HTMLElement} the line
   */
  function status(icon, text, isError = false) {
    const line = make(doc, 'p', `settings__text connect__status${isError ? ' connect__status--error' : ''}`);
    line.append(spriteIcon(doc, icon), doc.createTextNode(text));
    return line;
  }

  /**
   * Ask, optionally sync, then disconnect.
   * @param {HTMLElement} opener the Disconnect button
   * @returns {Promise<void>}
   */
  async function disconnect(opener) {
    let pending;
    try {
      pending = (await sync?.pendingCount()) ?? 0;
    }
    catch (error) {
      console.error('Counting pending changes failed:', error);
      toaster?.show(STRINGS.countFailed);
      return;
    }
    const choice = await askDisconnect(doc, element, opener, pending);
    try {
      if (choice === 'sync') {
        await sync.syncNow();
      }
      if (choice) {
        await session.disconnect();
        toaster?.show(STRINGS.disconnected);
      }
    }
    catch (error) {
      console.error('Sync before disconnect failed:', error);
      toaster?.show(STRINGS.syncFailed);
    }
  }

  /**
   * Ask, mark the account for deletion on the service, then disconnect as Disconnect does.
   * @param {HTMLElement} opener the Delete account button
   * @returns {Promise<void>}
   */
  async function deleteAccount(opener) {
    const email = session.account()?.email ?? '';
    await askDeleteAccount(doc, element, opener, email, async () => {
      const userId = await store.queue.getState('user-id');
      if (userId === null || userId === undefined) {
        throw new Error('The user ID is not known yet');
      }
      const reply = await api.markAccountDeleted(userId);
      if (!reply.ok) {
        throw new Error(`The service answered ${reply.status}`);
      }
      await session.disconnect();
    }, toaster);
  }

  /**
   * Answer the erase question of a connect (`BAK-15`): Erase names the connected account in the pending erase,
   * so the engine erases it before adoption; Keep drops the pending erase. Either way syncing resumes.
   * @param {boolean} erase true for Erase
   * @param {HTMLButtonElement[]} controls the answer buttons, off while the answer is saved
   * @returns {Promise<void>}
   */
  async function answerErase(erase, controls) {
    controls.forEach((control) => {
      control.disabled = true;
    });
    try {
      const pending = await store.queue.getState('pending-erase');
      if (pending) {
        const { email, server } = session.account();
        await store.queue.setState('pending-erase', erase ? { ...pending, account: { email, server } } : null);
      }
    }
    catch (error) {
      console.error('Saving the erase answer failed:', error);
      toaster?.show(STRINGS.answerFailed);
      controls.forEach((control) => {
        control.disabled = false;
      });
      return;
    }
    try {
      await sync?.syncNow?.();
    }
    catch (error) {
      console.error('Sync after the erase answer failed:', error);
    }
  }

  /**
   * Create the status line and hint of a failed sign-in.
   * @returns {HTMLElement[]} the lines
   */
  function failureParts() {
    return phase === 'not-invited'
      ? [status('alert', STRINGS.notInvited, true), make(doc, 'p', 'settings__hint connect__hint--error', STRINGS.notInvitedHint)]
      : [status('alert', STRINGS.failed, true), make(doc, 'p', 'settings__hint connect__hint--error', STRINGS.reasons[reason] ?? STRINGS.reasons.rejected)];
  }

  /** Show the controls of the current state. */
  function render() {
    const state = session.state();
    const account = session.account();
    const actions = make(doc, 'div', 'settings__actions');
    const justFinished = phase !== 'working' && live.dataset.phase === 'working';
    // The sign-in phase lasts until its promise settles, whatever the session notifies meanwhile: `save()` notifies
    // a connected state before the code exchange resolves, and an expired session stays expired while a return fails.
    if (phase === 'working') {
      live.dataset.phase = 'working';
      live.replaceChildren(make(doc, 'p', 'settings__text', STRINGS.working));
      body.replaceChildren();
      return;
    }
    if (state === 'local') {
      const parts = phase === 'not-invited' || phase === 'error'
        ? failureParts()
        : [make(doc, 'p', 'settings__text', STRINGS.localState), make(doc, 'p', 'settings__text', STRINGS.gains), make(doc, 'p', 'settings__text', STRINGS.cost)];
      live.dataset.phase = phase ?? 'intro';
      live.replaceChildren(...parts);
      actions.append(button(doc, 'button', STRINGS.signIn, signIn));
      body.replaceChildren(make(doc, 'p', 'settings__hint', STRINGS.server(session.serverUrl())), actions, serverField(doc, getStorage));
      if (justFinished) {
        actions.firstElementChild.focus();
      }
      return;
    }
    const syncState = sync?.state?.();
    const syncStatus = syncState?.status;
    const failure = phase === 'not-invited' || phase === 'error';
    // The engine waits on this question before it uploads anything for a newly connected account.
    const question = state === 'connected' && syncStatus === 'question' && syncState.erase && store?.queue ? syncState.erase : null;
    live.dataset.phase = failure ? phase : state === 'sign-in-needed' ? 'expired' : 'signed-in';
    if (failure) {
      live.replaceChildren(...failureParts());
    }
    else {
      live.replaceChildren(state === 'sign-in-needed' ? make(doc, 'p', 'settings__text', STRINGS.expired) : status('check', STRINGS.signedIn(account)));
    }
    const parts = [];
    if (question) {
      live.append(make(doc, 'p', 'settings__text settings__question', STRINGS.eraseQuestion(formatDay(question.time), account.email)));
      const answers = make(doc, 'div', 'settings__actions');
      const keep = button(doc, 'button button--secondary', STRINGS.keep, () => answerErase(false, [keep, erase]));
      const erase = button(doc, 'button button--danger', STRINGS.erase, () => answerErase(true, [keep, erase]));
      answers.append(keep, erase);
      parts.push(answers);
    }
    if (state === 'sign-in-needed') {
      parts.push(make(doc, 'p', 'settings__text', STRINGS.signedIn(account)));
      actions.append(button(doc, 'button', STRINGS.signInAgain, signIn));
    }
    parts.push(make(doc, 'p', 'settings__hint', STRINGS.server(account.server)));
    if (syncStatus) {
      parts.push(make(doc, 'p', 'settings__hint settings__sync-state', STRINGS.syncState(SYNC_STRINGS.labels[state === 'sign-in-needed' ? 'sign-in-needed' : syncStatus] ?? syncStatus)));
    }
    const leave = button(doc, 'button button--secondary', STRINGS.disconnect, () => disconnect(leave));
    const log = make(doc, 'a', 'button button--secondary', STRINGS.syncLog);
    log.href = '#/settings/sync-log';
    actions.append(log, leave);
    if (state === 'connected' && store && api) {
      actions.append(button(doc, 'button button--danger', STRINGS.deleteAccount, (event) => deleteAccount(event.currentTarget)));
    }
    body.replaceChildren(...parts, actions);
    if (justFinished) {
      body.querySelector('.settings__actions').firstElementChild.focus();
    }
  }

  /**
   * Finish an Auth return captured by the shell, showing Signing in until the sign-in settles.
   * @returns {void}
   */
  function finishReturn() {
    const finishing = session.finish?.();
    if (!finishing) {
      return;
    }
    phase = 'working';
    finishing.then(() => {
      phase = null;
    }, (error) => {
      if (error?.name !== 'AuthError') {
        console.error('Sign-in failed:', error);
      }
      phase = error?.reason === 'not-invited' ? 'not-invited' : 'error';
      reason = error?.reason;
    }).then(() => {
      if (alive) {
        render();
      }
    });
  }

  finishReturn();
  render();
  const stops = [session.subscribe(render), sync?.subscribe?.(render)];
  return {
    element,
    heading,
    destroy() {
      alive = false;
      stops.forEach((stop) => stop?.());
    },
  };
}

/**
 * Mount the Settings screen into its view element.
 * @param {HTMLElement} view the `[data-view="settings"]` element
 * @param {object} [options] screen options
 * @param {() => Storage} [options.getStorage] returns the storage of the per-device preferences
 * @param {object} [options.store] the store facade, for the backups
 * @param {{show: (message: string) => void}} [options.toaster] shows confirmations and problems
 * @param {object} [options.session] the session, for the Connection section
 * @param {{pendingCount: () => Promise<number>, syncNow: () => Promise<void>, state: () => object, subscribe: Function}} [options.sync] the sync engine
 * @param {(hash: string, settings?: {replace?: boolean}) => void} [options.navigate] opens a route, setting the location hash by default
 * @param {{markAccountDeleted: (userId: number|string) => Promise<{ok: boolean, status: number}>}} [options.api] the API client, for Delete account
 * @param {(url: string) => void} [options.assign] opens the Auth URL, `location.assign` by default
 * @param {{permission: string, requestPermission: () => Promise<string>}|null} [options.notification] the Notification API, which `globalThis.Notification` supplies by default
 * @param {() => number} [options.now] the clock in Unix milliseconds
 * @param {{status: () => string, subscribe: Function}|null} [options.push] the push subscription, for the reminder state with the app closed
 * @param {object} [options.voiceEnv] the window that offers speech recognition for Voice input, `globalThis` by default
 * @param {{createObjectURL: Function, revokeObjectURL: Function}} [options.url] the URL API for the backup, global `URL` by default
 * @returns {{update: (route?: object) => void, destroy: () => void}} the screen
 */
export function mountSettings(view, {
  getStorage, store, toaster, session = createSession({ getStorage }), sync, assign, api, url, push = null,
  notification = globalThis.Notification ?? null, now = Date.now, deviceTimezone = browserTimezone, voiceEnv = globalThis,
  navigate = (hash, { replace = false } = {}) => {
    const { location } = view.ownerDocument.defaultView;
    if (replace) {
      location.replace(hash);
    }
    else {
      location.hash = hash;
    }
  },
} = {}) {
  const doc = view.ownerDocument;
  const root = make(doc, 'div', 'settings');
  const connection = connectionSection(doc, { getStorage, session, sync, toaster, assign, store, api });
  const data = dataSection(doc, store, toaster, { session, sync }, url);
  const adding = addingSection(doc, getStorage, toaster);
  const sidebar = sidebarSection(doc, getStorage, toaster);
  const reminders = remindersSection(doc, getStorage, toaster, notification, now, push);
  const voice = voiceSection(doc, getStorage, toaster, voiceEnv);
  const dailyDigest = dailyDigestSection(doc, { getStorage, session, toaster, deviceTimezone });
  const appearance = appearanceSection(doc, getStorage, toaster);
  const foods = foodsSection(doc, getStorage, toaster);
  const calendar = section(doc, 'calendar-feed', 'Calendar feed');
  const calendarFeed = mountCalendarFeed(calendar, { session, sync, api, toaster });
  root.append(appearance.element, adding.element, sidebar.element, reminders.element, voice.element, dailyDigest.element, calendar, foods.element, data.element, connection.element);
  // Escape in a changed text or time field restores its on-focus value (Rule 1); dialogs keep their own Escape.
  const fields = attachFieldRestore(root);
  root.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !event.defaultPrevented && fields.restore(event.target)) {
      event.preventDefault();
    }
  });
  view.replaceChildren(root);
  // The calendar link is the one part that comes from the service.
  const ready = within(calendarFeed.idle());
  return {
    /**
     * Follow a route of this view. A link that names a section, `#/settings?section=data`, or `#/connect`, the Auth return
     * alias, scrolls that section into view, focuses its heading, and replaces the address with `#/settings`,
     * so Back never returns to the link.
     * @param {{name?: string, query?: string}} [route] the route
     */
    update(route) {
      const key = route?.name === 'connect' ? 'connection' : new URLSearchParams(route?.query ?? '').get('section');
      const heading = SECTIONS.includes(key) ? root.querySelector(`#settings-${key}`) : null;
      if (heading) {
        navigate('#/settings', { replace: true });
        // The view reveals, the router restores the scroll position, and the shell focuses the main area first; go after all.
        ready.then(() => setTimeout(() => {
          heading.tabIndex = -1;
          heading.closest('section').scrollIntoView?.({ block: 'start' });
          heading.focus({ preventScroll: true });
        }, 0));
      }
    },

    /**
     * Wait for the calendar link, at most `SERVER_WAIT`.
     * @returns {Promise<unknown>} resolves once the view may show
     */
    idle: () => ready,

    /** Stop following the session; the controls go with the view. */
    destroy() {
      appearance.destroy();
      adding.destroy();
      sidebar.destroy();
      reminders.destroy();
      voice.destroy();
      dailyDigest.destroy();
      calendarFeed.destroy();
      foods.destroy();
      connection.destroy();
      data.destroy();
    },
  };
}
