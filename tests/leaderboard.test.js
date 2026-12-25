import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import {
  GAME_STATES,
  STORAGE_KEY,
  LEADERBOARD_STORAGE_KEY,
  LEADERBOARD_LIMIT,
} from '../src/constants.js';
import {
  loadHighScore,
  saveHighScore,
  loadLeaderboard,
  saveLeaderboard,
  commitGameOverScore,
  isNewRecord,
  formatLeaderboardDate,
} from '../src/storage.js';
import {
  createLeaderboardSession,
  beginLeaderboardRound,
  tryCommitLeaderboardOnGameOver,
  shouldShowNewRecordBadge,
} from '../src/leaderboard-session.js';

function createMockStorage(initial = {}) {
  const map = new Map(Object.entries(initial));
  return {
    map,
    getItem: (k) => (map.has(k) ? map.get(k) : null),
    setItem: (k, v) => map.set(k, String(v)),
  };
}

function createThrowingStorage() {
  return {
    getItem() {
      throw new Error('SecurityError');
    },
    setItem() {
      throw new Error('QuotaExceededError');
    },
  };
}

function entry({
  score,
  lines = 10,
  level = 2,
  achievedAt = '2026-12-20T10:00:00.000Z',
} = {}) {
  return { score, lines, level, achievedAt };
}

describe('Leaderboard constants (D-01, INV-01)', () => {
  it('keeps the legacy high-score key and adds an independent Top 5 key', () => {
    assert.equal(STORAGE_KEY, 'tetris_high_score_v1');
    assert.equal(LEADERBOARD_STORAGE_KEY, 'tetris_leaderboard_v1');
    assert.equal(LEADERBOARD_LIMIT, 5);
  });
});

describe('Leaderboard persistence, sort and truncation (R-01, R-02, D-02)', () => {
  it('loads an empty list when the leaderboard key is missing and does not fabricate old high scores', () => {
    const storage = createMockStorage({ [STORAGE_KEY]: '8800' });
    assert.deepEqual(loadLeaderboard(storage), []);
    assert.equal(loadHighScore(storage), 8800);
  });

  it('round-trips valid entries and keeps at most 5 after score-desc / newer-first sort', () => {
    const storage = createMockStorage();
    const incoming = [
      entry({ score: 1000, achievedAt: '2026-12-21T10:00:00.000Z' }),
      entry({ score: 3000, achievedAt: '2026-12-20T10:00:00.000Z' }),
      entry({ score: 3000, achievedAt: '2026-12-22T10:00:00.000Z' }),
      entry({ score: 500, achievedAt: '2026-12-19T10:00:00.000Z' }),
      entry({ score: 2000, achievedAt: '2026-12-18T10:00:00.000Z' }),
      entry({ score: 400, achievedAt: '2026-12-17T10:00:00.000Z' }),
    ];

    assert.equal(saveLeaderboard(incoming, storage), true);
    const loaded = loadLeaderboard(storage);
    assert.equal(loaded.length, 5);
    assert.deepEqual(
      loaded.map((item) => item.score),
      [3000, 3000, 2000, 1000, 500]
    );
    assert.equal(loaded[0].achievedAt, '2026-12-22T10:00:00.000Z');
    assert.equal(loaded[1].achievedAt, '2026-12-20T10:00:00.000Z');
  });

  it('commitGameOverScore inserts a positive score, sorts, and truncates the lowest', () => {
    const storage = createMockStorage();
    for (const score of [5000, 4000, 3000, 2000, 1000]) {
      const result = commitGameOverScore(
        {
          score,
          lines: 8,
          level: 2,
          achievedAt: `2026-12-1${score / 1000}T08:00:00.000Z`,
        },
        storage
      );
      assert.equal(result.inserted, true);
    }

    const rejected = commitGameOverScore(
      {
        score: 900,
        lines: 4,
        level: 1,
        achievedAt: '2026-12-25T08:00:00.000Z',
      },
      storage
    );
    assert.equal(rejected.inserted, false);
    assert.equal(rejected.entries.length, 5);
    assert.equal(rejected.entries[4].score, 1000);
    assert.equal(
      rejected.entries.some((item) => item.score === 900),
      false
    );
  });

  it('does not write the leaderboard when the game-over score is 0', () => {
    const storage = createMockStorage();
    commitGameOverScore(
      {
        score: 1200,
        lines: 6,
        level: 2,
        achievedAt: '2026-12-20T08:00:00.000Z',
      },
      storage
    );
    const before = storage.map.get(LEADERBOARD_STORAGE_KEY);

    const result = commitGameOverScore(
      {
        score: 0,
        lines: 0,
        level: 1,
        achievedAt: '2026-12-25T08:00:00.000Z',
      },
      storage
    );

    assert.equal(result.inserted, false);
    assert.equal(result.entries.length, 1);
    assert.equal(storage.map.get(LEADERBOARD_STORAGE_KEY), before);
  });

  it('formats achievedAt as local YYYY-MM-DD', () => {
    const formatted = formatLeaderboardDate('2026-12-25T05:40:00.000Z');
    assert.match(formatted, /^\d{4}-\d{2}-\d{2}$/);
    const local = new Date('2026-12-25T05:40:00.000Z');
    const expected = `${local.getFullYear()}-${String(local.getMonth() + 1).padStart(2, '0')}-${String(local.getDate()).padStart(2, '0')}`;
    assert.equal(formatted, expected);
  });
});

describe('Leaderboard degrade and legacy high-score compatibility (R-03, D-07, INV-01)', () => {
  it('returns [] for corrupted JSON and filters illegal items without throwing', () => {
    const storage = createMockStorage({
      [LEADERBOARD_STORAGE_KEY]: '{not-json',
    });
    assert.deepEqual(loadLeaderboard(storage), []);

    storage.map.set(
      LEADERBOARD_STORAGE_KEY,
      JSON.stringify([
        entry({ score: 1500 }),
        { score: 0, lines: 1, level: 1, achievedAt: '2026-12-20T00:00:00.000Z' },
        { score: 900, lines: -1, level: 1, achievedAt: '2026-12-20T00:00:00.000Z' },
        { score: 800, lines: 2, level: 0, achievedAt: '2026-12-20T00:00:00.000Z' },
        { score: 700, lines: 2, level: 1 },
        'bad',
        entry({ score: 1600, achievedAt: '2026-12-21T00:00:00.000Z' }),
      ])
    );

    const loaded = loadLeaderboard(storage);
    assert.deepEqual(
      loaded.map((item) => item.score),
      [1600, 1500]
    );
  });

  it('silently degrades when storage throws and keeps legacy high-score APIs working', () => {
    const broken = createThrowingStorage();
    assert.deepEqual(loadLeaderboard(broken), []);
    assert.equal(saveLeaderboard([entry({ score: 100 })], broken), false);
    const commit = commitGameOverScore(
      {
        score: 100,
        lines: 1,
        level: 1,
        achievedAt: '2026-12-25T00:00:00.000Z',
      },
      broken
    );
    assert.equal(commit.inserted, false);
    assert.deepEqual(commit.entries, []);

    const storage = createMockStorage();
    assert.equal(saveHighScore(2400, storage), true);
    assert.equal(loadHighScore(storage), 2400);
    assert.equal(storage.map.get(STORAGE_KEY), '2400');
    assert.equal(loadHighScore(broken), 0);
    assert.equal(saveHighScore(10, broken), false);
  });
});

describe('New-record predicate (R-05, D-04)', () => {
  it('does not trigger on first game, triggers only when final score beats a positive baseline', () => {
    assert.equal(isNewRecord(0, 1200), false);
    assert.equal(isNewRecord(1000, 1001), true);
    assert.equal(isNewRecord(1000, 1000), false);
    assert.equal(isNewRecord(1000, 999), false);
    assert.equal(isNewRecord(Number.NaN, 2000), false);
    assert.equal(isNewRecord(1000, Number.POSITIVE_INFINITY), false);
  });
});

describe('Game-over edge commit seam (R-02, R-07, D-03, INV-04)', () => {
  it('commits once on the GAMEOVER edge and ignores a second settlement refresh', () => {
    const storage = createMockStorage();
    const session = createLeaderboardSession();
    beginLeaderboardRound(session, 0, storage);

    const first = tryCommitLeaderboardOnGameOver(session, {
      prevStatus: GAME_STATES.PLAYING,
      nextStatus: GAME_STATES.GAMEOVER,
      score: 1800,
      lines: 12,
      level: 3,
      achievedAt: '2026-12-25T09:00:00.000Z',
      storage,
    });
    assert.equal(first.attempted, true);
    assert.equal(first.inserted, true);
    assert.equal(loadLeaderboard(storage).length, 1);

    const second = tryCommitLeaderboardOnGameOver(session, {
      prevStatus: GAME_STATES.GAMEOVER,
      nextStatus: GAME_STATES.GAMEOVER,
      score: 1800,
      lines: 12,
      level: 3,
      achievedAt: '2026-12-25T09:00:01.000Z',
      storage,
    });
    assert.equal(second.attempted, false);
    assert.equal(loadLeaderboard(storage).length, 1);
  });

  it('does not commit on mid-game restart, then allows the next finished game to commit', () => {
    const storage = createMockStorage();
    const session = createLeaderboardSession();
    beginLeaderboardRound(session, 500, storage);

    const restartAttempt = tryCommitLeaderboardOnGameOver(session, {
      prevStatus: GAME_STATES.PLAYING,
      nextStatus: GAME_STATES.PLAYING,
      score: 700,
      lines: 5,
      level: 2,
      achievedAt: '2026-12-25T09:10:00.000Z',
      storage,
    });
    assert.equal(restartAttempt.attempted, false);
    assert.deepEqual(loadLeaderboard(storage), []);

    beginLeaderboardRound(session, 500, storage);
    const finished = tryCommitLeaderboardOnGameOver(session, {
      prevStatus: GAME_STATES.PLAYING,
      nextStatus: GAME_STATES.GAMEOVER,
      score: 700,
      lines: 5,
      level: 2,
      achievedAt: '2026-12-25T09:12:00.000Z',
      storage,
    });
    assert.equal(finished.inserted, true);
    assert.equal(loadLeaderboard(storage)[0].score, 700);
  });

  it('marks a zero-score game as committed without writing, and recaptures baseline on restart', () => {
    const storage = createMockStorage();
    const session = createLeaderboardSession();
    beginLeaderboardRound(session, 2200, storage);
    assert.equal(session.baselineHighScore, 2200);

    const zero = tryCommitLeaderboardOnGameOver(session, {
      prevStatus: GAME_STATES.PLAYING,
      nextStatus: GAME_STATES.GAMEOVER,
      score: 0,
      lines: 0,
      level: 1,
      achievedAt: '2026-12-25T09:20:00.000Z',
      storage,
    });
    assert.equal(zero.attempted, true);
    assert.equal(zero.inserted, false);
    assert.equal(session.committed, true);
    assert.equal(storage.map.has(LEADERBOARD_STORAGE_KEY), false);

    beginLeaderboardRound(session, 2200, storage);
    assert.equal(session.committed, false);
    assert.equal(session.baselineHighScore, 2200);
  });

  it('shows the new-record badge only after settlement when the baseline is beaten', () => {
    const session = createLeaderboardSession();
    beginLeaderboardRound(session, 1000);

    assert.equal(
      shouldShowNewRecordBadge(session, { settled: false, finalScore: 1500 }),
      false
    );
    assert.equal(
      shouldShowNewRecordBadge(session, { settled: true, finalScore: 1500 }),
      true
    );
    assert.equal(
      shouldShowNewRecordBadge(session, { settled: true, finalScore: 1000 }),
      false
    );

    beginLeaderboardRound(session, 0);
    assert.equal(
      shouldShowNewRecordBadge(session, { settled: true, finalScore: 800 }),
      false
    );
  });
});
