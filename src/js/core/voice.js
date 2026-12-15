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

/**
 * Work out whether voice input can work now.
 * @param {object} [env] the window, `globalThis` by default
 * @param {string} [permission] the microphone permission: `granted`, `prompt`, or `denied`; anything else counts as available
 * @returns {{available: boolean, reason: 'unsupported'|'insecure'|'blocked'|'offline'|null}} the status; the reason is null when available
 */
export function voiceStatus(env = globalThis, permission = 'prompt') {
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
  else if (env.navigator?.onLine === false) {
    reason = 'offline';
  }
  return { available: reason === null, reason };
}

/**
 * Follow the availability of voice input: the connection (`online` and `offline`) and the microphone permission.
 * The status is known at once from everything but the permission, which arrives a moment later when the browser can say.
 * A browser that cannot query the microphone permission leaves it unknown, which counts as available.
 * @param {(status: {available: boolean, reason: string|null}) => void} listener called after each change of the status, never for the first one
 * @param {object} [env] the window, `globalThis` by default
 * @returns {{status: () => {available: boolean, reason: string|null}, stop: () => void}} the current status, and how to stop following
 */
export function watchVoice(listener, env = globalThis) {
  let permission;
  let permissionStatus = null;
  let stopped = false;
  let current = voiceStatus(env, permission);
  const refresh = () => {
    if (stopped) {
      return;
    }
    const next = voiceStatus(env, permission);
    if (next.available !== current.available || next.reason !== current.reason) {
      current = next;
      listener(next);
    }
  };
  const onPermissionChange = () => {
    permission = permissionStatus?.state;
    refresh();
  };
  env.addEventListener?.('online', refresh);
  env.addEventListener?.('offline', refresh);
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
    stop() {
      stopped = true;
      env.removeEventListener?.('online', refresh);
      env.removeEventListener?.('offline', refresh);
      permissionStatus?.removeEventListener?.('change', onPermissionChange);
    },
  };
}
