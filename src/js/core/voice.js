/**
 * Voice input availability: whether this device can use speech recognition now, and why not (`VOI-3` to `VOI-6`).
 *
 * The engine is the browser's Web Speech API alone (`VOI-8`); this module adds no service, key, or model download.
 * A present constructor can still fail at runtime, which the microphone button handles when it exists.
 * Browsers offer no list of the languages they recognize, so `VOICE_LANGUAGES` is a fixed choice.
 */

/** The languages Settings offers; the empty code follows the browser language. */
export const VOICE_LANGUAGES = Object.freeze([
  { code: '', label: 'Browser default' },
  { code: 'en-US', label: 'English (United States)' },
  { code: 'en-GB', label: 'English (United Kingdom)' },
  { code: 'nl-BE', label: 'Dutch (Belgium)' },
  { code: 'nl-NL', label: 'Dutch (Netherlands)' },
  { code: 'fr-FR', label: 'French (France)' },
  { code: 'de-DE', label: 'German (Germany)' },
  { code: 'it-IT', label: 'Italian (Italy)' },
  { code: 'es-ES', label: 'Spanish (Spain)' },
].map((language) => Object.freeze(language)));

/** The on-device language pack states returned by `SpeechRecognition.available()`. */
const PACK_STATES = new Set(['available', 'downloadable', 'downloading', 'unavailable']);

/**
 * Tell whether the browser exposes the on-device speech availability check.
 * @param {object} [env] the window, `globalThis` by default
 * @returns {boolean} true when `SpeechRecognition.available` is a function
 */
export function supportsOnDeviceVoice(env = globalThis) {
  return typeof env?.SpeechRecognition?.available === 'function';
}

/**
 * Resolve the effective BCP 47 language code for recognition and pack checks.
 * @param {string} [language] the stored Voice input language, or empty for browser default
 * @param {object} [env] the window, `globalThis` by default
 * @returns {string} the resolved language code, or empty when none is known
 */
export function resolveVoiceLanguage(language = '', env = globalThis) {
  return String(language || env?.navigator?.language || '').trim();
}

/**
 * Ask the browser whether the on-device language pack for `language` is ready, downloadable, downloading, or unavailable.
 * @param {string} [language] the stored Voice input language, or empty for browser default
 * @param {object} [env] the window, `globalThis` by default
 * @returns {Promise<'available'|'downloadable'|'downloading'|'unavailable'>} the language pack state
 */
export async function onDeviceAvailability(language = '', env = globalThis) {
  if (!supportsOnDeviceVoice(env)) {
    return 'unavailable';
  }
  const lang = resolveVoiceLanguage(language, env);
  if (!lang) {
    return 'unavailable';
  }
  try {
    const state = await env.SpeechRecognition.available({ langs: [lang], processLocally: true });
    return PACK_STATES.has(state) ? state : 'unavailable';
  }
  catch {
    return 'unavailable';
  }
}

/**
 * Request installation of the on-device language pack for `language`.
 * @param {string} [language] the stored Voice input language, or empty for browser default
 * @param {object} [env] the window, `globalThis` by default
 * @returns {Promise<boolean>} true when `SpeechRecognition.install()` reports success
 */
export async function installVoiceLanguage(language = '', env = globalThis) {
  if (typeof env?.SpeechRecognition?.install !== 'function') {
    return false;
  }
  const lang = resolveVoiceLanguage(language, env);
  if (!lang) {
    return false;
  }
  try {
    return (await env.SpeechRecognition.install({ langs: [lang], processLocally: true })) === true;
  }
  catch {
    return false;
  }
}

/**
 * Work out whether voice input can work now.
 * @param {object} [env] the window, `globalThis` by default
 * @param {string} [permission] the microphone permission: `granted`, `prompt`, or `denied`; anything else counts as available
 * @param {{onDevice?: boolean, pack?: string|null}} [options] on-device mode and its resolved language pack state
 * @returns {{available: boolean, reason: 'unsupported'|'insecure'|'blocked'|'offline'|'downloadable'|'downloading'|'unavailable'|'checking'|null}} the status; the reason is null when available
 */
export function voiceStatus(env = globalThis, permission = 'prompt', { onDevice = false, pack = null } = {}) {
  let reason = null;
  if (!env.SpeechRecognition && !env.webkitSpeechRecognition) {
    reason = 'unsupported';
  }
  else if (env.isSecureContext === false) {
    reason = 'insecure';
  }
  else if (permission === 'denied') {
    reason = 'blocked';
  }
  else if (onDevice) {
    if (!supportsOnDeviceVoice(env)) {
      reason = 'unavailable';
    }
    else if (pack !== 'available') {
      reason = PACK_STATES.has(pack) ? pack : 'checking';
    }
  }
  else if (env.navigator?.onLine === false) {
    reason = 'offline';
  }
  return { available: reason === null, reason };
}

/**
 * Follow the availability of voice input: the connection (`online` and `offline`), the microphone permission, and (when on-device) the language pack.
 * The status is known at once from everything but the permission and pack state, which arrive a moment later when the browser can say.
 * A browser that cannot query the microphone permission leaves it unknown, which counts as available.
 * @param {(status: {available: boolean, reason: string|null}) => void} listener called after each change of the status, never for the first one
 * @param {object} [env] the window, `globalThis` by default
 * @param {{onDevice?: boolean, language?: string}} [options] on-device mode and chosen language
 * @returns {{status: () => {available: boolean, reason: string|null}, pack: () => string|null, recheck: () => Promise<string|null>, stop: () => void}} the current status, pack state, recheck trigger, and how to stop following
 */
export function watchVoice(listener, env = globalThis, { onDevice = false, language = '' } = {}) {
  let permission;
  let permissionStatus = null;
  let pack = null;
  let lastPack = null;
  let checkId = 0;
  let stopped = false;
  let current = voiceStatus(env, permission, { onDevice, pack });
  const refresh = () => {
    if (stopped) {
      return;
    }
    const next = voiceStatus(env, permission, { onDevice, pack });
    if (next.available !== current.available || next.reason !== current.reason || pack !== lastPack) {
      current = next;
      lastPack = pack;
      listener(next);
    }
  };
  const recheck = async () => {
    if (!onDevice || stopped) {
      return pack;
    }
    const id = (checkId += 1);
    const nextPack = await onDeviceAvailability(language, env);
    if (stopped || id !== checkId) {
      return pack;
    }
    pack = nextPack;
    refresh();
    return pack;
  };
  const onPermissionChange = () => {
    permission = permissionStatus?.state;
    refresh();
  };
  env.addEventListener?.('online', refresh);
  env.addEventListener?.('offline', refresh);
  if (onDevice) {
    recheck();
  }
  let pending;
  try {
    pending = Promise.resolve(env.navigator?.permissions?.query({ name: 'microphone' }));
  }
  catch {
    pending = Promise.resolve();
  }
  pending
    .then((result) => {
      if (!result || stopped) {
        return;
      }
      permissionStatus = result;
      result.addEventListener?.('change', onPermissionChange);
      onPermissionChange();
    })
    .catch(() => {});
  return {
    status: () => current,
    pack: () => pack,
    recheck,
    stop() {
      stopped = true;
      checkId += 1;
      env.removeEventListener?.('online', refresh);
      env.removeEventListener?.('offline', refresh);
      permissionStatus?.removeEventListener?.('change', onPermissionChange);
    },
  };
}
