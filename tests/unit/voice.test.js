// @vitest-environment happy-dom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { isSyncedSetting, readVoiceOnDevice, writeVoiceEnabled, writeVoiceLanguage, writeVoiceOnDevice } from '../../src/js/core/preferences.js';
import {
  VOICE_LANGUAGES, installVoiceLanguage, onDeviceAvailability, supportsOnDeviceVoice, voiceStatus, watchVoice,
} from '../../src/js/core/voice.js';
import { createAddBar } from '../../src/js/views/add-bar.js';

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

describe('on-device voice input', () => {
  afterEach(() => {
    localStorage.clear();
    document.body.innerHTML = '';
  });

  function makeOnDeviceEnv({ online = true, permission = 'prompt', language = 'en-US', available = async () => 'available', install = async () => true } = {}) {
    const env = new EventTarget();
    const perm = Object.assign(new EventTarget(), { state: permission });
    const instances = [];
    class Recognition {
      constructor() {
        this.processLocally = false;
        this.startCalls = 0;
        instances.push(this);
      }

      start() {
        this.startCalls += 1;
      }

      stop() {
        this.onend?.();
      }

      abort() {
        this.onend?.();
      }
    }
    if (available) {
      Recognition.available = vi.fn(available);
    }
    if (install) {
      Recognition.install = vi.fn(install);
    }
    env.SpeechRecognition = Recognition;
    env.isSecureContext = true;
    env.navigator = { onLine: online, language, permissions: { query: vi.fn(async () => perm) } };
    return { env, perm, Recognition, instances };
  }

  it('detects SpeechRecognition.available only when it is a function', () => {
    expect(supportsOnDeviceVoice(makeOnDeviceEnv().env)).toBe(true);
    expect(supportsOnDeviceVoice(makeEnv().env)).toBe(false);
    expect(supportsOnDeviceVoice(makeEnv({ recognition: false }).env)).toBe(false);
  });

  it.each(['available', 'downloadable', 'downloading', 'unavailable'])('returns %s from SpeechRecognition.available', async (state) => {
    const { env, Recognition } = makeOnDeviceEnv({ available: async () => state });
    expect(await onDeviceAvailability('nl-BE', env)).toBe(state);
    expect(Recognition.available).toHaveBeenCalledWith({ langs: ['nl-BE'], processLocally: true });
  });

  it('falls back to navigator.language and treats missing or rejecting available() as unavailable', async () => {
    const { env, Recognition } = makeOnDeviceEnv({ language: 'de-DE', available: async () => 'available' });
    expect(await onDeviceAvailability('', env)).toBe('available');
    expect(Recognition.available).toHaveBeenCalledWith({ langs: ['de-DE'], processLocally: true });
    expect(await onDeviceAvailability('en-US', makeEnv().env)).toBe('unavailable');
    const failing = makeOnDeviceEnv({ available: async () => {
      throw new Error('blocked');
    } });
    expect(await onDeviceAvailability('en-US', failing.env)).toBe('unavailable');
    const unknown = makeOnDeviceEnv({ available: async () => 'mystery' });
    expect(await onDeviceAvailability('en-US', unknown.env)).toBe('unavailable');
  });

  it('calls SpeechRecognition.install and returns false when install fails, rejects, or is missing', async () => {
    const ok = makeOnDeviceEnv({ install: async () => true });
    expect(await installVoiceLanguage('fr-FR', ok.env)).toBe(true);
    expect(ok.Recognition.install).toHaveBeenCalledWith({ langs: ['fr-FR'], processLocally: true });

    const nope = makeOnDeviceEnv({ install: async () => false });
    expect(await installVoiceLanguage('fr-FR', nope.env)).toBe(false);

    const rejected = makeOnDeviceEnv({ install: async () => {
      throw new DOMException('blocked', 'NotAllowedError');
    } });
    expect(await installVoiceLanguage('fr-FR', rejected.env)).toBe(false);

    const missing = makeOnDeviceEnv({ install: null });
    expect(await installVoiceLanguage('fr-FR', missing.env)).toBe(false);
  });

  it('keeps on-device voice available while offline and unavailable unless the pack is available', () => {
    const { env } = makeOnDeviceEnv({ online: false });
    expect(voiceStatus(env, 'prompt', { onDevice: true, pack: 'available' })).toEqual({ available: true, reason: null });
    for (const pack of ['downloadable', 'downloading', 'unavailable']) {
      expect(voiceStatus(env, 'prompt', { onDevice: true, pack })).toEqual({ available: false, reason: pack });
    }
    expect(voiceStatus(env, 'denied', { onDevice: true, pack: 'available' })).toEqual({ available: false, reason: 'blocked' });
    expect(voiceStatus(makeEnv().env, 'prompt', { onDevice: true, pack: 'available' })).toEqual({ available: false, reason: 'unavailable' });
  });

  it('watches on-device availability, stays available offline, and refreshes via recheck()', async () => {
    let state = 'downloadable';
    const { env } = makeOnDeviceEnv({ online: false, available: async () => state });
    const listener = vi.fn();
    const watcher = watchVoice(listener, env, { onDevice: true, language: 'en-US' });
    expect(watcher.status().available).toBe(false);
    await settle();
    expect(watcher.status()).toEqual({ available: false, reason: 'downloadable' });
    expect(watcher.pack()).toBe('downloadable');

    state = 'available';
    await watcher.recheck();
    expect(watcher.status()).toEqual({ available: true, reason: null });
    expect(watcher.pack()).toBe('available');
    env.dispatchEvent(new Event('offline'));
    expect(watcher.status()).toEqual({ available: true, reason: null });
    watcher.stop();
  });

  it('stores todos.voice.on-device off by default and out of account sync', () => {
    const data = new Map();
    const storage = { getItem: (k) => data.get(k) ?? null, setItem: (k, v) => data.set(k, v), removeItem: (k) => data.delete(k) };
    expect(readVoiceOnDevice(() => storage)).toBe(false);
    expect(isSyncedSetting('todos.voice.on-device')).toBe(false);
    expect(writeVoiceOnDevice(true, () => storage)).toBe(true);
    expect(data.get('todos.voice.on-device')).toBe('true');
    expect(readVoiceOnDevice(() => storage)).toBe(true);
    expect(writeVoiceOnDevice(false, () => storage)).toBe(true);
    expect(readVoiceOnDevice(() => storage)).toBe(false);
  });

  it('sets processLocally on the add bar recognizer and shows the mic offline only when the pack is available', async () => {
    writeVoiceEnabled(true);
    writeVoiceLanguage('en-US');
    writeVoiceOnDevice(true);

    const downloadable = makeOnDeviceEnv({ online: false, available: async () => 'downloadable' });
    const barHidden = createAddBar({ document, onAdd: vi.fn(), voiceEnv: downloadable.env });
    document.body.append(barHidden.element);
    await settle();
    expect(barHidden.element.querySelector('.add-bar__mic')).toBeNull();
    barHidden.destroy();

    const ready = makeOnDeviceEnv({ online: false, available: async () => 'available' });
    const bar = createAddBar({ document, onAdd: vi.fn(), voiceEnv: ready.env });
    document.body.append(bar.element);
    await settle();
    const mic = bar.element.querySelector('.add-bar__mic');
    expect(mic).not.toBeNull();
    mic.click();
    expect(ready.instances).toHaveLength(1);
    expect(ready.instances[0].processLocally).toBe(true);
    expect(ready.instances[0].lang).toBe('en-US');
    bar.destroy();
  });
});
