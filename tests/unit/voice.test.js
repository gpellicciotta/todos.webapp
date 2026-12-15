import { describe, expect, it, vi } from 'vitest';
import { VOICE_LANGUAGES, voiceStatus, watchVoice } from '../../src/js/core/voice.js';

/** @returns {Promise<void>} resolves once pending promises have run */
const settle = () => new Promise((resolve) => setTimeout(resolve, 0));

/**
 * Build a window stand-in for the availability check.
 * @param {object} [options] what the browser offers
 * @param {boolean} [options.recognition] whether `SpeechRecognition` exists
 * @param {boolean} [options.prefixed] whether only `webkitSpeechRecognition` exists
 * @param {boolean|undefined} [options.secure] the value of `isSecureContext`
 * @param {boolean} [options.online] the value of `navigator.onLine`
 * @param {string|null|Error} [options.permission] the microphone permission state; null for no Permissions API, an Error to make the query reject
 * @returns {{env: EventTarget, status: EventTarget}} the window and its permission status
 */
function makeEnv({ recognition = true, prefixed = false, secure = true, online = true, permission = 'prompt' } = {}) {
  const env = new EventTarget();
  const status = Object.assign(new EventTarget(), { state: permission });
  if (recognition) {
    env[prefixed ? 'webkitSpeechRecognition' : 'SpeechRecognition'] = function Recognition() {};
  }
  env.isSecureContext = secure;
  env.navigator = { onLine: online };
  if (permission !== null) {
    env.navigator.permissions = {
      query: vi.fn(async () => {
        if (permission instanceof Error) {
          throw permission;
        }
        return status;
      }),
    };
  }
  return { env, status };
}

describe('voiceStatus', () => {
  it('is available with the standard or the prefixed constructor', () => {
    expect(voiceStatus(makeEnv().env)).toEqual({ available: true, reason: null });
    expect(voiceStatus(makeEnv({ prefixed: true }).env)).toEqual({ available: true, reason: null });
  });

  it('reports unsupported without a recognition constructor', () => {
    expect(voiceStatus(makeEnv({ recognition: false }).env)).toEqual({ available: false, reason: 'unsupported' });
  });

  it('reports insecure when the page is not a secure context', () => {
    expect(voiceStatus(makeEnv({ secure: false }).env)).toEqual({ available: false, reason: 'insecure' });
  });

  it('reports blocked when the microphone permission is denied', () => {
    expect(voiceStatus(makeEnv().env, 'denied')).toEqual({ available: false, reason: 'blocked' });
  });

  it('reports offline when the browser is offline', () => {
    expect(voiceStatus(makeEnv({ online: false }).env)).toEqual({ available: false, reason: 'offline' });
  });

  it('counts prompt, granted, and an unknown permission as available', () => {
    for (const permission of ['prompt', 'granted', undefined]) {
      expect(voiceStatus(makeEnv().env, permission).available, String(permission)).toBe(true);
    }
  });

  it('lets unsupported win over insecure, insecure over blocked, and blocked over offline', () => {
    expect(voiceStatus(makeEnv({ recognition: false, secure: false, online: false }).env, 'denied').reason).toBe('unsupported');
    expect(voiceStatus(makeEnv({ secure: false, online: false }).env, 'denied').reason).toBe('insecure');
    expect(voiceStatus(makeEnv({ online: false }).env, 'denied').reason).toBe('blocked');
  });

  it('survives an environment without a navigator', () => {
    const env = new EventTarget();
    env.SpeechRecognition = function Recognition() {};
    expect(voiceStatus(env)).toEqual({ available: true, reason: null });
  });
});

describe('watchVoice', () => {
  it('starts with the synchronous status and tells nobody about it', async () => {
    const { env } = makeEnv({ online: false });
    const listener = vi.fn();
    const watcher = watchVoice(listener, env);
    expect(watcher.status()).toEqual({ available: false, reason: 'offline' });
    await settle();
    expect(listener).not.toHaveBeenCalled();
    watcher.stop();
  });

  it('follows the offline and online events', () => {
    const { env } = makeEnv();
    const listener = vi.fn();
    const watcher = watchVoice(listener, env);
    env.navigator.onLine = false;
    env.dispatchEvent(new Event('offline'));
    expect(listener).toHaveBeenLastCalledWith({ available: false, reason: 'offline' });
    expect(watcher.status().reason).toBe('offline');
    env.navigator.onLine = true;
    env.dispatchEvent(new Event('online'));
    expect(listener).toHaveBeenLastCalledWith({ available: true, reason: null });
    expect(listener).toHaveBeenCalledTimes(2);
    watcher.stop();
  });

  it('reads the microphone permission, and follows its change events', async () => {
    const { env, status } = makeEnv({ permission: 'denied' });
    const listener = vi.fn();
    const watcher = watchVoice(listener, env);
    expect(env.navigator.permissions.query).toHaveBeenCalledWith({ name: 'microphone' });
    await settle();
    expect(watcher.status()).toEqual({ available: false, reason: 'blocked' });
    expect(listener).toHaveBeenLastCalledWith({ available: false, reason: 'blocked' });
    status.state = 'granted';
    status.dispatchEvent(new Event('change'));
    expect(watcher.status()).toEqual({ available: true, reason: null });
    expect(listener).toHaveBeenCalledTimes(2);
    watcher.stop();
  });

  it('only calls the listener when the status changes', async () => {
    const { env, status } = makeEnv();
    const listener = vi.fn();
    const watcher = watchVoice(listener, env);
    await settle();
    status.dispatchEvent(new Event('change'));
    env.dispatchEvent(new Event('online'));
    expect(listener).not.toHaveBeenCalled();
    watcher.stop();
  });

  it('counts an unsupported permission query as available', async () => {
    for (const permission of [null, new TypeError('unknown permission name')]) {
      const { env } = makeEnv({ permission });
      const listener = vi.fn();
      const watcher = watchVoice(listener, env);
      await settle();
      expect(watcher.status(), String(permission)).toEqual({ available: true, reason: null });
      expect(listener).not.toHaveBeenCalled();
      watcher.stop();
    }
  });

  it('stops following after stop, also before the permission arrives', async () => {
    const { env, status } = makeEnv({ permission: 'denied' });
    const listener = vi.fn();
    const watcher = watchVoice(listener, env);
    watcher.stop();
    await settle();
    env.navigator.onLine = false;
    env.dispatchEvent(new Event('offline'));
    status.dispatchEvent(new Event('change'));
    expect(listener).not.toHaveBeenCalled();
  });
});

describe('VOICE_LANGUAGES', () => {
  it('lists the browser default first, then the eight languages, each with a label', () => {
    expect(VOICE_LANGUAGES.map((language) => language.code)).toEqual(['', 'en-US', 'en-GB', 'nl-BE', 'nl-NL', 'fr-FR', 'de-DE', 'it-IT', 'es-ES']);
    expect(VOICE_LANGUAGES[0].label).toBe('Browser default');
    expect(VOICE_LANGUAGES.every((language) => typeof language.label === 'string' && language.label.length > 0)).toBe(true);
  });
});
