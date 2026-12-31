import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  BOARD_COLS,
  BOARD_ROWS,
  GAME_STATES,
  TETROMINO_SHAPES,
} from '../src/constants.js';
import { TetrisEngine } from '../src/engine.js';
import { deriveScoreBadges, formatScoreBadges } from '../src/badges.js';

const repoRoot = join(dirname(fileURLToPath(import.meta.url)), '..');

function createFixedRng(values = [0]) {
  let idx = 0;
  return () => {
    const val = values[idx % values.length];
    idx += 1;
    return val;
  };
}

function createControlledEngine() {
  const engine = new TetrisEngine({ rng: createFixedRng([0]) });
  engine.start();
  return engine;
}

function lockVerticalClear(engine, linesToClear) {
  for (let r = BOARD_ROWS - linesToClear; r < BOARD_ROWS; r += 1) {
    for (let c = 0; c < BOARD_COLS - 1; c += 1) {
      engine.board[r][c] = 'J';
    }
  }
  engine.currentPiece = {
    type: 'I',
    matrix: Array.from({ length: linesToClear }, () => [1]),
    row: BOARD_ROWS - linesToClear,
    col: 9,
  };
  return engine.softDrop();
}

describe('deriveScoreBadges - 本局分数派生 ⭐/🌙 (R-01, R-02, D-01, D-02)', () => {
  const cases = [
    { score: 0, stars: 0, moons: 0 },
    { score: 99, stars: 0, moons: 0 },
    { score: 100, stars: 1, moons: 0 },
    { score: 200, stars: 2, moons: 0 },
    { score: 300, stars: 3, moons: 0 },
    { score: 1000, stars: 0, moons: 1 },
    { score: 1100, stars: 1, moons: 1 },
    { score: 2000, stars: 0, moons: 2 },
  ];

  for (const { score, stars, moons } of cases) {
    it(`score=${score} → 剩余 ${stars} ⭐、${moons} 🌙`, () => {
      assert.deepEqual(deriveScoreBadges(score), { stars, moons });
      assert.equal(formatScoreBadges(score), `${stars} ⭐ · ${moons} 🌙`);
    });
  }

  it('非法或负分按 0 派生，避免 HUD 出现 NaN', () => {
    for (const score of [undefined, null, NaN, Infinity, -1, 99.5, '100']) {
      assert.deepEqual(deriveScoreBadges(score), { stars: 0, moons: 0 });
      assert.equal(formatScoreBadges(score), '0 ⭐ · 0 🌙');
    }
  });
});

describe('TetrisEngine 加分路径与徽章派生 (R-01, INV-01, AC-05)', () => {
  it('开局与重开后 score=0，徽章为 0 ⭐、0 🌙', () => {
    const idle = new TetrisEngine();
    assert.equal(idle.score, 0);
    assert.deepEqual(deriveScoreBadges(idle.getSnapshot().score), { stars: 0, moons: 0 });

    const engine = createControlledEngine();
    engine.score = 250;
    engine.restart();
    assert.equal(engine.getSnapshot().score, 0);
    assert.deepEqual(deriveScoreBadges(engine.getSnapshot().score), { stars: 0, moons: 0 });
  });

  it('等级 1 消 1 行得到 100 分，发放 1 个 ⭐', () => {
    const engine = createControlledEngine();
    const res = lockVerticalClear(engine, 1);
    assert.equal(res.clearedLines, 1);
    assert.equal(engine.score, 100);
    assert.deepEqual(deriveScoreBadges(engine.score), { stars: 1, moons: 0 });
  });

  it('一次消 2 行从 0 到 300，一次发放 3 个 ⭐', () => {
    const engine = createControlledEngine();
    const res = lockVerticalClear(engine, 2);
    assert.equal(res.clearedLines, 2);
    assert.equal(engine.score, 300);
    assert.deepEqual(deriveScoreBadges(engine.score), { stars: 3, moons: 0 });
  });

  it('软降跨过 100 分按同一规则发放 ⭐', () => {
    const engine = createControlledEngine();
    engine.score = 99;
    engine.currentPiece = {
      type: 'O',
      matrix: TETROMINO_SHAPES.O.map((row) => [...row]),
      row: 0,
      col: 4,
    };
    const res = engine.softDrop();
    assert.equal(res.moved, true);
    assert.equal(engine.score, 100);
    assert.deepEqual(deriveScoreBadges(engine.score), { stars: 1, moons: 0 });
  });

  it('硬降跨过整百按同一规则发放 ⭐', () => {
    const engine = createControlledEngine();
    engine.score = 98;
    engine.currentPiece = {
      type: 'O',
      matrix: TETROMINO_SHAPES.O.map((row) => [...row]),
      row: 0,
      col: 4,
    };
    const res = engine.hardDrop();
    assert.ok(res.distance >= 1);
    assert.equal(engine.score, 98 + res.distance * 2);
    assert.ok(engine.score >= 100);
    const expectedStars = Math.floor(engine.score / 100) % 10;
    const expectedMoons = Math.floor(Math.floor(engine.score / 100) / 10);
    assert.deepEqual(deriveScoreBadges(engine.score), {
      stars: expectedStars,
      moons: expectedMoons,
    });
  });

  it('暂停不改变 score，徽章保持本局当前值', () => {
    const engine = createControlledEngine();
    engine.score = 1100;
    const before = deriveScoreBadges(engine.getSnapshot().score);
    assert.equal(engine.pause(), true);
    assert.equal(engine.status, GAME_STATES.PAUSED);
    assert.deepEqual(deriveScoreBadges(engine.getSnapshot().score), before);
    assert.deepEqual(before, { stars: 1, moons: 1 });
  });
});

describe('HUD 徽章卡片与不持久化 (R-03, R-04, D-03, D-04)', () => {
  it('index.html 右侧 HUD 含「徽章」卡片且初始为 0 ⭐ · 0 🌙', () => {
    const html = readFileSync(join(repoRoot, 'index.html'), 'utf8');
    assert.match(html, /id="stat-badges"/);
    assert.match(html, />徽章</);
    assert.match(html, /id="stat-badges"[^>]*>0 ⭐ · 0 🌙</);
    const gameoverBlock = html.slice(html.indexOf('overlay-gameover'), html.indexOf('stat-grid'));
    assert.equal(gameoverBlock.includes('徽章'), false);
  });

  it('main.js 用 snap.score 派生并刷新徽章，不写徽章存储键', () => {
    const main = readFileSync(join(repoRoot, 'src/main.js'), 'utf8');
    const storage = readFileSync(join(repoRoot, 'src/storage.js'), 'utf8');
    const constants = readFileSync(join(repoRoot, 'src/constants.js'), 'utf8');
    assert.match(main, /deriveScoreBadges|formatScoreBadges/);
    assert.match(main, /stat-badges/);
    assert.match(main, /snap\.score/);
    assert.equal(/badge/i.test(storage), false);
    assert.equal(/badge/i.test(constants), false);
  });
});
