import { STORAGE_KEY } from './constants.js';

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
