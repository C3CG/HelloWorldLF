import {
  STORAGE_KEY,
  AUDIO_PREFS_STORAGE_KEY,
  DEFAULT_AUDIO_PREFS,
} from './constants.js';

function resolveStorage(storage) {
  if (storage !== undefined) {
    return storage;
  }
  try {
    return globalThis.localStorage ?? null;
  } catch {
    return null;
  }
}

/**
 * Loads persisted high score from localStorage.
 * Silently degrades to 0 if storage is unavailable, throws, or contains invalid data.
 */
export function loadHighScore(storage) {
  const store = resolveStorage(storage);
  if (!store || typeof store.getItem !== 'function') {
    return 0;
  }
  try {
    const raw = store.getItem(STORAGE_KEY);
    if (typeof raw !== 'string') {
      return 0;
    }
    const trimmed = raw.trim();
    if (!/^\d+$/.test(trimmed)) {
      return 0;
    }
    const parsed = Number.parseInt(trimmed, 10);
    return Number.isSafeInteger(parsed) && parsed >= 0 ? parsed : 0;
  } catch {
    return 0;
  }
}

/**
 * Persists high score to localStorage.
 * Returns true if written successfully, false on invalid input or storage error.
 */
export function saveHighScore(score, storage) {
  if (!Number.isSafeInteger(score) || score < 0) {
    return false;
  }
  const store = resolveStorage(storage);
  if (!store || typeof store.setItem !== 'function') {
    return false;
  }
  try {
    store.setItem(STORAGE_KEY, String(score));
    return true;
  } catch {
    return false;
  }
}

/**
 * Loads persisted audio preferences from localStorage.
 * Silently degrades to DEFAULT_AUDIO_PREFS on missing, invalid, or throwing storage.
 */
export function loadAudioPrefs(storage) {
  const store = resolveStorage(storage);
  if (!store || typeof store.getItem !== 'function') {
    return { ...DEFAULT_AUDIO_PREFS };
  }
  try {
    const raw = store.getItem(AUDIO_PREFS_STORAGE_KEY);
    if (typeof raw !== 'string') {
      return { ...DEFAULT_AUDIO_PREFS };
    }
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') {
      return { ...DEFAULT_AUDIO_PREFS };
    }
    if (typeof parsed.muted !== 'boolean') {
      return { ...DEFAULT_AUDIO_PREFS };
    }
    if (typeof parsed.volume !== 'number' || !Number.isFinite(parsed.volume)) {
      return { ...DEFAULT_AUDIO_PREFS };
    }
    return {
      muted: parsed.muted,
      volume: Math.min(1, Math.max(0, parsed.volume)),
    };
  } catch {
    return { ...DEFAULT_AUDIO_PREFS };
  }
}

/**
 * Persists audio preferences to localStorage.
 * Returns true if written successfully, false on invalid input or storage error.
 */
export function saveAudioPrefs(prefs, storage) {
  if (!prefs || typeof prefs !== 'object') {
    return false;
  }
  if (typeof prefs.muted !== 'boolean') {
    return false;
  }
  if (typeof prefs.volume !== 'number' || !Number.isFinite(prefs.volume)) {
    return false;
  }
  const store = resolveStorage(storage);
  if (!store || typeof store.setItem !== 'function') {
    return false;
  }
  const normalized = {
    muted: prefs.muted,
    volume: Math.min(1, Math.max(0, prefs.volume)),
  };
  try {
    store.setItem(AUDIO_PREFS_STORAGE_KEY, JSON.stringify(normalized));
    return true;
  } catch {
    return false;
  }
}
