import {
  STORAGE_KEY,
  AUDIO_PREFS_STORAGE_KEY,
  DEFAULT_AUDIO_PREFS,
  LEADERBOARD_STORAGE_KEY,
  LEADERBOARD_LIMIT,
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

function isSafeInteger(value) {
  return Number.isSafeInteger(value);
}

function isValidAchievedAt(value) {
  return typeof value === 'string' && value.trim() !== '' && !Number.isNaN(Date.parse(value));
}

function normalizeLeaderboardEntry(raw) {
  if (!raw || typeof raw !== 'object') {
    return null;
  }
  if (!isSafeInteger(raw.score) || raw.score <= 0) {
    return null;
  }
  if (!isSafeInteger(raw.lines) || raw.lines < 0) {
    return null;
  }
  if (!isSafeInteger(raw.level) || raw.level < 1) {
    return null;
  }
  if (!isValidAchievedAt(raw.achievedAt)) {
    return null;
  }
  return {
    score: raw.score,
    lines: raw.lines,
    level: raw.level,
    achievedAt: raw.achievedAt,
  };
}

function compareLeaderboardEntries(a, b) {
  if (b.score !== a.score) {
    return b.score - a.score;
  }
  return Date.parse(b.achievedAt) - Date.parse(a.achievedAt);
}

function normalizeLeaderboardEntries(entries) {
  if (!Array.isArray(entries)) {
    return [];
  }
  return entries
    .map(normalizeLeaderboardEntry)
    .filter(Boolean)
    .sort(compareLeaderboardEntries)
    .slice(0, LEADERBOARD_LIMIT);
}

function entriesMatch(a, b) {
  return (
    a.score === b.score &&
    a.lines === b.lines &&
    a.level === b.level &&
    a.achievedAt === b.achievedAt
  );
}

/**
 * Loads persisted Top N leaderboard entries.
 * Silently degrades to [] or a filtered legal list on missing, corrupt, or throwing storage.
 */
export function loadLeaderboard(storage) {
  const store = resolveStorage(storage);
  if (!store || typeof store.getItem !== 'function') {
    return [];
  }
  try {
    const raw = store.getItem(LEADERBOARD_STORAGE_KEY);
    if (typeof raw !== 'string' || raw.trim() === '') {
      return [];
    }
    const parsed = JSON.parse(raw);
    return normalizeLeaderboardEntries(parsed);
  } catch {
    return [];
  }
}

/**
 * Persists a normalized Top N leaderboard.
 * Returns true if written successfully, false on invalid input or storage error.
 */
export function saveLeaderboard(entries, storage) {
  if (!Array.isArray(entries)) {
    return false;
  }
  const store = resolveStorage(storage);
  if (!store || typeof store.setItem !== 'function') {
    return false;
  }
  const normalized = normalizeLeaderboardEntries(entries);
  try {
    store.setItem(LEADERBOARD_STORAGE_KEY, JSON.stringify(normalized));
    return true;
  } catch {
    return false;
  }
}

/**
 * Commits a finished game to the local leaderboard.
 * score <= 0 or illegal fields are rejected without writing.
 */
export function commitGameOverScore({ score, lines, level, achievedAt } = {}, storage) {
  const current = loadLeaderboard(storage);
  const candidate = normalizeLeaderboardEntry({ score, lines, level, achievedAt });
  if (!candidate) {
    return { entries: current, inserted: false };
  }

  const next = normalizeLeaderboardEntries([...current, candidate]);
  const insertedInList = next.some((item) => entriesMatch(item, candidate));
  const saved = saveLeaderboard(next, storage);
  if (!saved) {
    const store = resolveStorage(storage);
    if (!store || typeof store.getItem !== 'function') {
      return { entries: [], inserted: false };
    }
    try {
      store.getItem(LEADERBOARD_STORAGE_KEY);
    } catch {
      return { entries: [], inserted: false };
    }
    return { entries: next, inserted: false };
  }

  return { entries: next, inserted: insertedInList };
}

/**
 * True only when a positive baseline exists and the final score strictly exceeds it.
 */
export function isNewRecord(baselineHighScore, finalScore) {
  if (!Number.isFinite(baselineHighScore) || !Number.isFinite(finalScore)) {
    return false;
  }
  return baselineHighScore > 0 && finalScore > baselineHighScore;
}

/**
 * Formats an ISO achievedAt timestamp as local YYYY-MM-DD.
 */
export function formatLeaderboardDate(achievedAt) {
  if (!isValidAchievedAt(achievedAt)) {
    return '';
  }
  const date = new Date(achievedAt);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}
