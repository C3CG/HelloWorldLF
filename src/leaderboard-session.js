import { GAME_STATES } from './constants.js';
import {
  commitGameOverScore,
  isNewRecord,
  loadLeaderboard,
} from './storage.js';

function sanitizeBaseline(persistedHighScore) {
  return Number.isSafeInteger(persistedHighScore) && persistedHighScore >= 0
    ? persistedHighScore
    : 0;
}

export function createLeaderboardSession() {
  return {
    committed: false,
    baselineHighScore: 0,
    entries: [],
  };
}

export function beginLeaderboardRound(session, persistedHighScore, storage) {
  session.committed = false;
  session.baselineHighScore = sanitizeBaseline(persistedHighScore);
  session.entries = loadLeaderboard(storage);
  return session;
}

export function tryCommitLeaderboardOnGameOver(
  session,
  { prevStatus, nextStatus, score, lines, level, achievedAt, storage } = {}
) {
  if (nextStatus !== GAME_STATES.GAMEOVER || prevStatus === GAME_STATES.GAMEOVER) {
    return {
      attempted: false,
      inserted: false,
      entries: session.entries,
    };
  }
  if (session.committed) {
    return {
      attempted: false,
      inserted: false,
      entries: session.entries,
    };
  }

  session.committed = true;
  const result = commitGameOverScore({ score, lines, level, achievedAt }, storage);
  session.entries = result.entries;
  return {
    attempted: true,
    inserted: result.inserted,
    entries: result.entries,
  };
}

export function shouldShowNewRecordBadge(session, { settled, finalScore } = {}) {
  return Boolean(settled) && isNewRecord(session.baselineHighScore, finalScore);
}
