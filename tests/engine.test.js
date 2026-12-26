import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import {
  BOARD_COLS,
  BOARD_ROWS,
  GAME_STATES,
  TETROMINO_TYPES,
  TETROMINO_SHAPES,
  STORAGE_KEY,
} from '../src/constants.js';
import { TetrisEngine, rotateMatrixClockwise } from '../src/engine.js';
import { loadHighScore, saveHighScore } from '../src/storage.js';

/**
 * Deterministic RNG helper that produces a repeating sequence of [0, 1) floats.
 */
function createFixedRng(values = [0]) {
  let idx = 0;
  return () => {
    const val = values[idx % values.length];
    idx += 1;
    return val;
  };
}

/**
 * Creates a playing engine and forces a specific currentPiece / board layout
 * for deterministic rule verification.
 */
function createControlledEngine({ highScore = 0, rng = createFixedRng([0]) } = {}) {
  const engine = new TetrisEngine({ rng, highScore });
  engine.start();
  return engine;
}

describe('TetrisEngine - 初始化与 7-bag 随机生成 (R-01, INV-01)', () => {
  it('初始处于 idle 状态，棋盘恒为 20x10 空白网格', () => {
    const engine = new TetrisEngine();
    const snap = engine.getSnapshot();

    assert.equal(snap.status, GAME_STATES.IDLE);
    assert.equal(snap.board.length, BOARD_ROWS);
    assert.equal(snap.board[0].length, BOARD_COLS);
    assert.ok(snap.board.every((row) => row.every((cell) => cell === null)));
    assert.equal(snap.score, 0);
    assert.equal(snap.lines, 0);
    assert.equal(snap.level, 1);
    assert.equal(snap.currentPiece, null);
  });

  it('start() 初始化 10x20 空白棋盘、居中活动方块、Next 预览方块与初始统计', () => {
    const engine = new TetrisEngine({ rng: createFixedRng([0.3]) });
    engine.start();
    const snap = engine.getSnapshot();

    assert.equal(snap.status, GAME_STATES.PLAYING);
    assert.equal(snap.score, 0);
    assert.equal(snap.lines, 0);
    assert.equal(snap.level, 1);
    assert.equal(snap.dropIntervalMs, 800);
    assert.ok(TETROMINO_TYPES.includes(snap.currentPiece.type));
    assert.ok(TETROMINO_TYPES.includes(snap.nextPiece.type));
    assert.equal(snap.currentPiece.row, 0);
    assert.ok(snap.currentPiece.col >= 3 && snap.currentPiece.col <= 4);
  });

  it('7-bag 随机算法保证每 7 个方块包含全部 7 种经典形状且无遗漏', () => {
    const engine = new TetrisEngine({ rng: createFixedRng([0.1, 0.7, 0.4, 0.9, 0.2, 0.6, 0.3]) });
    engine.start();

    const firstSeven = [];
    // Collect currentPiece + 6 subsequent spawns via hardDrop on cleared board
    for (let i = 0; i < 7; i += 1) {
      const snap = engine.getSnapshot();
      firstSeven.push(snap.currentPiece.type);
      // Clear board before hardDrop so we never hit Game Over while sampling 7-bag
      engine.board = Array.from({ length: BOARD_ROWS }, () => Array(BOARD_COLS).fill(null));
      engine.hardDrop();
    }

    assert.equal(firstSeven.length, 7);
    assert.deepEqual([...firstSeven].sort(), [...TETROMINO_TYPES].sort());
  });
});

describe('TetrisEngine - 移动、碰撞、顺时针旋转与基础墙踢 (R-02, INV-02, P1-01)', () => {
  it('左右边界碰撞阻止越界移动', () => {
    const engine = createControlledEngine();
    engine.currentPiece = {
      type: 'O',
      matrix: TETROMINO_SHAPES.O.map((r) => [...r]),
      row: 0,
      col: 0,
    };
    assert.equal(engine.moveLeft(), false);
    assert.equal(engine.currentPiece.col, 0);

    engine.currentPiece.col = BOARD_COLS - 2;
    assert.equal(engine.moveRight(), false);
    assert.equal(engine.currentPiece.col, BOARD_COLS - 2);
  });

  it('已锁定方块障碍阻止水平移动，向下碰撞触发锁定', () => {
    const engine = createControlledEngine();
    engine.currentPiece = {
      type: 'O',
      matrix: TETROMINO_SHAPES.O.map((r) => [...r]),
      row: 5,
      col: 4,
    };
    // Place obstacle to the right and directly below
    engine.board[5][6] = 'J';
    engine.board[7][4] = 'L';

    assert.equal(engine.moveRight(), false);
    assert.equal(engine.currentPiece.col, 4);

    const res = engine.softDrop();
    assert.equal(res.moved, false);
    assert.equal(res.locked, true);
    assert.equal(engine.board[5][4], 'O');
    assert.equal(engine.board[5][5], 'O');
    assert.equal(engine.board[6][4], 'O');
    assert.equal(engine.board[6][5], 'O');
  });

  it('O 型方块顺时针旋转保持恒等，T 型方块旋转正确转置并反转行', () => {
    const rotatedT = rotateMatrixClockwise(TETROMINO_SHAPES.T);
    assert.deepEqual(rotatedT, [
      [0, 1, 0],
      [0, 1, 1],
      [0, 1, 0],
    ]);

    const engine = createControlledEngine();
    engine.currentPiece = {
      type: 'O',
      matrix: TETROMINO_SHAPES.O.map((r) => [...r]),
      row: 4,
      col: 4,
    };
    assert.equal(engine.rotateClockwise(), true);
    assert.deepEqual(engine.currentPiece.matrix, TETROMINO_SHAPES.O);
  });

  it('靠左墙/右墙旋转时触发基础水平墙踢并保持合法位置', () => {
    const engine = createControlledEngine();
    // Vertical I piece at col = -2 (filled column is index 2 -> board col 0)
    const verticalI = rotateMatrixClockwise(TETROMINO_SHAPES.I);
    engine.currentPiece = {
      type: 'I',
      matrix: verticalI,
      row: 4,
      col: -2,
    };

    assert.equal(engine.rotateClockwise(), true);
    // After clockwise rotation, horizontal I occupies cols [col..col+3], so col must be >= 0
    assert.ok(engine.currentPiece.col >= 0);
    assert.equal(
      engine.hasCollision(
        engine.currentPiece.matrix,
        engine.currentPiece.row,
        engine.currentPiece.col
      ),
      false
    );
  });

  it('所有墙踢偏移均碰撞时拒绝旋转并保持原姿态', () => {
    const engine = createControlledEngine();
    // Surround a vertical I piece completely with locked blocks so no kick succeeds
    const verticalI = rotateMatrixClockwise(TETROMINO_SHAPES.I);
    for (let r = 3; r <= 9; r += 1) {
      for (let c = 0; c < BOARD_COLS; c += 1) {
        if (c !== 4) {
          engine.board[r][c] = 'Z';
        }
      }
    }
    engine.currentPiece = {
      type: 'I',
      matrix: verticalI.map((r) => [...r]),
      row: 4,
      col: 2, // filled column at index 2 => board col 4
    };

    const beforeMatrix = engine.currentPiece.matrix.map((r) => [...r]);
    assert.equal(engine.rotateClockwise(), false);
    assert.deepEqual(engine.currentPiece.matrix, beforeMatrix);
    assert.equal(engine.currentPiece.row, 4);
    assert.equal(engine.currentPiece.col, 2);
  });

  it('顶部边界收口 (P1-01)：禁止向上墙踢使方块越出顶边 (row < 0)', () => {
    const engine = createControlledEngine();
    // T piece at row 0, with bottom row blocked so horizontal kicks fail and only upward kick (0,-1) could be considered
    engine.currentPiece = {
      type: 'T',
      matrix: TETROMINO_SHAPES.T.map((r) => [...r]),
      row: 0,
      col: 3,
    };
    // Fill row 2 completely so rotated T (which needs row 2) collides horizontally on every offset
    for (let c = 0; c < BOARD_COLS; c += 1) {
      engine.board[2][c] = 'S';
    }

    const rotated = engine.rotateClockwise();
    assert.equal(rotated, false);
    assert.equal(engine.currentPiece.row, 0);
  });
});

describe('TetrisEngine - Ghost Piece 与硬降一致性 (R-03)', () => {
  it('Ghost Piece 计算准确，硬降落点与 Ghost 一致并按每格 +2 分累计奖励', () => {
    const engine = createControlledEngine();
    engine.currentPiece = {
      type: 'O',
      matrix: TETROMINO_SHAPES.O.map((r) => [...r]),
      row: 0,
      col: 4,
    };
    // Place an obstacle at row 15, col 4 -> O (height 2) should land at row 13
    engine.board[15][4] = 'L';

    const ghost = engine.getGhostPiece();
    assert.equal(ghost.row, 13);
    assert.equal(ghost.col, 4);

    const res = engine.hardDrop();
    assert.equal(res.distance, 13);
    assert.equal(res.locked, true);
    assert.equal(engine.board[13][4], 'O');
    assert.equal(engine.board[13][5], 'O');
    assert.equal(engine.board[14][4], 'O');
    assert.equal(engine.board[14][5], 'O');
    assert.equal(engine.score, 26); // 13 * 2
    assert.equal(engine.highScore, 26);
  });

  it('软降每下移 1 格 +1 分，gravity tick 不加软降分', () => {
    const engine = createControlledEngine();
    engine.currentPiece = {
      type: 'O',
      matrix: TETROMINO_SHAPES.O.map((r) => [...r]),
      row: 0,
      col: 4,
    };

    const softRes = engine.softDrop();
    assert.equal(softRes.moved, true);
    assert.equal(engine.currentPiece.row, 1);
    assert.equal(engine.score, 1);

    const tickRes = engine.tick();
    assert.equal(tickRes.moved, true);
    assert.equal(engine.currentPiece.row, 2);
    assert.equal(engine.score, 1);
  });
});

describe('TetrisEngine - 消行计分、等级升级与下落加速 (R-04, D-04)', () => {
  it('1/2/3/4 行连消分别按 100/300/500/800 × 当前等级计分', () => {
    const cases = [
      { linesToClear: 1, expectedBonus: 100 },
      { linesToClear: 2, expectedBonus: 300 },
      { linesToClear: 3, expectedBonus: 500 },
      { linesToClear: 4, expectedBonus: 800 },
    ];

    for (const { linesToClear, expectedBonus } of cases) {
      const engine = createControlledEngine();
      // Fill bottom `linesToClear` rows except col 9
      for (let r = BOARD_ROWS - linesToClear; r < BOARD_ROWS; r += 1) {
        for (let c = 0; c < BOARD_COLS - 1; c += 1) {
          engine.board[r][c] = 'J';
        }
      }
      // Place a vertical I piece right above or in col 9 so it locks immediately via softDrop
      // Use a custom 1-col piece of exact height `linesToClear` at bottom
      const matrix = Array.from({ length: linesToClear }, () => [1]);
      engine.currentPiece = {
        type: 'I',
        matrix,
        row: BOARD_ROWS - linesToClear,
        col: 9,
      };

      const res = engine.softDrop();
      assert.equal(res.locked, true);
      assert.equal(res.clearedLines, linesToClear);
      assert.equal(res.lineClearScore, expectedBonus);
      assert.equal(engine.score, expectedBonus);
      assert.equal(engine.lines, linesToClear);
      // Bottom rows should now be empty
      assert.ok(engine.board[BOARD_ROWS - 1].every((cell) => cell === null));
    }
  });

  it('累计消行跨越 10 行阈值时提升等级并缩短下落间隔，且不低于 100ms', () => {
    const engine = createControlledEngine();
    engine.lines = 8;
    engine.level = 1;

    // Prepare 4 full lines except col 9
    for (let r = BOARD_ROWS - 4; r < BOARD_ROWS; r += 1) {
      for (let c = 0; c < BOARD_COLS - 1; c += 1) {
        engine.board[r][c] = 'T';
      }
    }
    engine.currentPiece = {
      type: 'I',
      matrix: [[1], [1], [1], [1]],
      row: BOARD_ROWS - 4,
      col: 9,
    };

    const levelUpRes = engine.softDrop();
    assert.equal(levelUpRes.lineClearScore, 800); // 800 * 升级前等级 1
    assert.equal(engine.score, 800); // 800 * level 1
    assert.equal(engine.lines, 12);
    assert.equal(engine.level, 2);
    assert.equal(engine.getDropIntervalMs(), 730); // 800 - (2 - 1) * 70

    // High level cap check: level 15 -> min 100ms
    engine.level = 15;
    assert.equal(engine.getDropIntervalMs(), 100);
  });

  it('锁定结果回传 lineClearScore：2 级按等级乘数，连击不加分，硬降奖励不计入本次消行分', () => {
    const level2Cases = [
      { linesToClear: 1, expectedBonus: 200 },
      { linesToClear: 2, expectedBonus: 600 },
      { linesToClear: 3, expectedBonus: 1000 },
      { linesToClear: 4, expectedBonus: 1600 },
    ];

    for (const { linesToClear, expectedBonus } of level2Cases) {
      const engine = createControlledEngine();
      engine.level = 2;
      engine.lines = 10;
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

      const res = engine.softDrop();
      assert.equal(res.clearedLines, linesToClear);
      assert.equal(res.lineClearScore, expectedBonus);
      assert.equal(engine.score, expectedBonus);
    }

    const comboEngine = createControlledEngine();
    for (let c = 0; c < BOARD_COLS - 1; c += 1) {
      comboEngine.board[19][c] = 'J';
    }
    comboEngine.currentPiece = { type: 'I', matrix: [[1]], row: 19, col: 9 };
    const firstClear = comboEngine.softDrop();
    assert.equal(firstClear.lineClearScore, 100);
    assert.equal(firstClear.combo, 1);
    assert.equal(comboEngine.score, 100);

    for (let c = 0; c < BOARD_COLS - 1; c += 1) {
      comboEngine.board[19][c] = 'S';
    }
    comboEngine.currentPiece = { type: 'I', matrix: [[1]], row: 19, col: 9 };
    const secondClear = comboEngine.softDrop();
    assert.equal(secondClear.clearedLines, 1);
    assert.equal(secondClear.combo, 2);
    assert.equal(secondClear.lineClearScore, 100);
    assert.equal(comboEngine.score, 200);

    const hardDropEngine = createControlledEngine();
    hardDropEngine.level = 2;
    hardDropEngine.lines = 10;
    for (let r = BOARD_ROWS - 4; r < BOARD_ROWS; r += 1) {
      for (let c = 0; c < BOARD_COLS - 1; c += 1) {
        hardDropEngine.board[r][c] = 'T';
      }
    }
    hardDropEngine.currentPiece = {
      type: 'I',
      matrix: [[1], [1], [1], [1]],
      row: 0,
      col: 9,
    };
    const hardRes = hardDropEngine.hardDrop();
    assert.equal(hardRes.clearedLines, 4);
    assert.equal(hardRes.lineClearScore, 1600);
    assert.equal(hardDropEngine.score, hardRes.distance * 2 + 1600);
    assert.ok(hardRes.distance > 0);
  });

  it('未锁定、未消行与早退 Game Over 路径的 lineClearScore 为 0', () => {
    const idleEngine = new TetrisEngine();
    assert.equal(idleEngine.softDrop().lineClearScore, 0);
    assert.equal(idleEngine.tick().lineClearScore, 0);
    assert.equal(idleEngine.hardDrop().lineClearScore, 0);

    const engine = createControlledEngine();
    engine.currentPiece = {
      type: 'O',
      matrix: TETROMINO_SHAPES.O.map((r) => [...r]),
      row: 0,
      col: 4,
    };
    const moveRes = engine.softDrop();
    assert.equal(moveRes.moved, true);
    assert.equal(moveRes.locked, false);
    assert.equal(moveRes.lineClearScore, 0);

    engine.currentPiece = {
      type: 'O',
      matrix: TETROMINO_SHAPES.O.map((r) => [...r]),
      row: 18,
      col: 4,
    };
    const lockNoClear = engine.tick();
    assert.equal(lockNoClear.locked, true);
    assert.equal(lockNoClear.clearedLines, 0);
    assert.equal(lockNoClear.lineClearScore, 0);

    engine.currentPiece = {
      type: 'O',
      matrix: [[1]],
      row: -1,
      col: 4,
    };
    engine.board[0][4] = 'Z';
    const earlyGameOver = engine.softDrop();
    assert.equal(earlyGameOver.locked, true);
    assert.equal(earlyGameOver.clearedLines, 0);
    assert.equal(earlyGameOver.lineClearScore, 0);
  });
});

describe('TetrisEngine - 暂停、继续、Game Over 与重开 (R-05, INV-03, INV-04)', () => {
  it('idle / paused / gameover 状态下移动、旋转、下落与 tick 均为空操作', () => {
    const engine = new TetrisEngine();
    // idle state
    assert.equal(engine.moveLeft(), false);
    assert.equal(engine.rotateClockwise(), false);
    assert.equal(engine.tick().moved, false);

    engine.start();
    const beforePause = engine.getSnapshot();
    assert.equal(engine.pause(), true);
    assert.equal(engine.status, GAME_STATES.PAUSED);

    assert.equal(engine.moveLeft(), false);
    assert.equal(engine.moveRight(), false);
    assert.equal(engine.rotateClockwise(), false);
    assert.equal(engine.softDrop().moved, false);
    assert.equal(engine.hardDrop().locked, false);
    assert.equal(engine.tick().moved, false);

    const duringPause = engine.getSnapshot();
    assert.deepEqual(duringPause.currentPiece, beforePause.currentPiece);
    assert.equal(duringPause.score, beforePause.score);

    assert.equal(engine.resume(), true);
    assert.equal(engine.status, GAME_STATES.PLAYING);
  });

  it('新方块生成位置被占用时触发 Game Over，重开清空棋盘并保留最高分', () => {
    const engine = createControlledEngine({ highScore: 500 });
    // Block top center spawn columns (rows 0..3, cols 3..6) without forming full clearable rows
    for (let r = 0; r <= 3; r += 1) {
      for (let c = 3; c <= 6; c += 1) {
        engine.board[r][c] = 'Z';
      }
    }
    // Put current piece at row 18 so hardDrop locks at bottom cleanly and triggers spawn collision
    engine.currentPiece = {
      type: 'O',
      matrix: TETROMINO_SHAPES.O.map((r) => [...r]),
      row: 18,
      col: 0,
    };

    engine.hardDrop();
    assert.equal(engine.status, GAME_STATES.GAMEOVER);
    assert.equal(engine.currentPiece, null);
    assert.equal(engine.moveLeft(), false);
    assert.equal(engine.tick().moved, false);

    // Restart should reset score/lines/level/board and preserve highScore >= score
    engine.restart();
    const snap = engine.getSnapshot();
    assert.equal(snap.status, GAME_STATES.PLAYING);
    assert.equal(snap.score, 0);
    assert.equal(snap.lines, 0);
    assert.equal(snap.level, 1);
    assert.equal(snap.highScore, 500);
    assert.ok(snap.board.every((row) => row.every((cell) => cell === null)));
  });
});

describe('TetrisEngine - 消行元数据 clearedRowIndices 与 Combo 连击 (R-01, R-02, D-02, P1-02)', () => {
  it('单次消除返回精确的 clearedRowIndices（含非连续行）并递增 combo', () => {
    const engine = createControlledEngine();
    // Fill row 17 and row 19 except col 9; leave row 18 incomplete
    for (let c = 0; c < BOARD_COLS - 1; c += 1) {
      engine.board[17][c] = 'J';
      engine.board[19][c] = 'L';
    }
    engine.board[18][0] = 'T';

    engine.currentPiece = {
      type: 'I',
      matrix: [[1], [1], [1]],
      row: 17,
      col: 9,
    };

    const res1 = engine.softDrop();
    assert.equal(res1.locked, true);
    assert.equal(res1.clearedLines, 2);
    assert.deepEqual(res1.clearedRowIndices, [17, 19]);
    assert.equal(res1.combo, 1);

    // Second consecutive clear increments combo to 2
    for (let c = 0; c < BOARD_COLS - 1; c += 1) {
      engine.board[19][c] = 'S';
    }
    engine.currentPiece = {
      type: 'I',
      matrix: [[1]],
      row: 19,
      col: 9,
    };
    const res2 = engine.hardDrop();
    assert.equal(res2.locked, true);
    assert.equal(res2.clearedLines, 1);
    assert.deepEqual(res2.clearedRowIndices, [19]);
    assert.equal(res2.combo, 2);

    // Lock without clearing resets combo to 0
    engine.board = Array.from({ length: BOARD_ROWS }, () => Array(BOARD_COLS).fill(null));
    engine.currentPiece = {
      type: 'O',
      matrix: TETROMINO_SHAPES.O.map((r) => [...r]),
      row: 18,
      col: 4,
    };
    const res3 = engine.tick();
    assert.equal(res3.locked, true);
    assert.equal(res3.clearedLines, 0);
    assert.deepEqual(res3.clearedRowIndices, []);
    assert.equal(res3.combo, 0);
  });

  it('P1-02: 未锁定、非 PLAYING 态与早退 Game Over 均返回统一形状，重开重置 combo', () => {
    const engine = new TetrisEngine();
    // IDLE state
    const idleSoft = engine.softDrop();
    assert.deepEqual(idleSoft.clearedRowIndices, []);
    assert.equal(idleSoft.combo, 0);
    const idleTick = engine.tick();
    assert.deepEqual(idleTick.clearedRowIndices, []);
    assert.equal(idleTick.combo, 0);
    const idleHard = engine.hardDrop();
    assert.deepEqual(idleHard.clearedRowIndices, []);
    assert.equal(idleHard.combo, 0);

    // PLAYING: build combo = 1, then verify non-locking move keeps combo & empty clearedRowIndices
    engine.start();
    for (let c = 0; c < BOARD_COLS - 1; c += 1) {
      engine.board[19][c] = 'J';
    }
    engine.currentPiece = { type: 'I', matrix: [[1]], row: 19, col: 9 };
    assert.equal(engine.softDrop().combo, 1);

    engine.currentPiece = {
      type: 'O',
      matrix: TETROMINO_SHAPES.O.map((r) => [...r]),
      row: 0,
      col: 4,
    };
    const moveRes = engine.softDrop();
    assert.equal(moveRes.moved, true);
    assert.equal(moveRes.locked, false);
    assert.deepEqual(moveRes.clearedRowIndices, []);
    assert.equal(moveRes.combo, 1);

    const tickMoveRes = engine.tick();
    assert.equal(tickMoveRes.moved, true);
    assert.equal(tickMoveRes.locked, false);
    assert.deepEqual(tickMoveRes.clearedRowIndices, []);
    assert.equal(tickMoveRes.combo, 1);

    // Early-exit Game Over (targetRow < 0) resets combo to 0
    engine.currentPiece = {
      type: 'O',
      matrix: [[1]],
      row: -1,
      col: 4,
    };
    engine.board[0][4] = 'Z';
    const earlyGameOver = engine.softDrop();
    assert.equal(earlyGameOver.locked, true);
    assert.equal(engine.status, GAME_STATES.GAMEOVER);
    assert.equal(earlyGameOver.clearedLines, 0);
    assert.deepEqual(earlyGameOver.clearedRowIndices, []);
    assert.equal(earlyGameOver.combo, 0);

    // Restart resets combo to 0
    engine.start();
    for (let c = 0; c < BOARD_COLS - 1; c += 1) {
      engine.board[19][c] = 'J';
    }
    engine.currentPiece = { type: 'I', matrix: [[1]], row: 19, col: 9 };
    assert.equal(engine.softDrop().combo, 1);

    engine.restart();
    assert.equal(engine.combo, 0);
  });
});

describe('Storage - localStorage 最高分持久化与异常降级 (R-06, D-05)', () => {
  it('正常读写有效最高分，非法值或异常静默降级为 0', () => {
    const map = new Map();
    const mockStorage = {
      getItem: (k) => (map.has(k) ? map.get(k) : null),
      setItem: (k, v) => map.set(k, String(v)),
    };

    assert.equal(loadHighScore(mockStorage), 0);
    assert.equal(saveHighScore(12400, mockStorage), true);
    assert.equal(map.get(STORAGE_KEY), '12400');
    assert.equal(loadHighScore(mockStorage), 12400);

    // Corrupted values degrade to 0
    map.set(STORAGE_KEY, '-50');
    assert.equal(loadHighScore(mockStorage), 0);
    map.set(STORAGE_KEY, 'not-a-number');
    assert.equal(loadHighScore(mockStorage), 0);

    // Throwing storage degrades silently without throwing
    const brokenStorage = {
      getItem() {
        throw new Error('SecurityError');
      },
      setItem() {
        throw new Error('QuotaExceededError');
      },
    };
    assert.equal(loadHighScore(brokenStorage), 0);
    assert.equal(saveHighScore(999, brokenStorage), false);
  });
});

function cloneShape(type) {
  return TETROMINO_SHAPES[type].map((row) => [...row]);
}

function expectedSpawn(type) {
  const matrix = cloneShape(type);
  return {
    type,
    matrix,
    row: 0,
    col: Math.floor((BOARD_COLS - matrix[0].length) / 2),
  };
}

function clearBoard(engine) {
  engine.board = Array.from({ length: BOARD_ROWS }, () => Array(BOARD_COLS).fill(null));
}

describe('TetrisEngine - Hold 暂存与交换 (tetris-hold R-01–R-07)', () => {
  it('开局快照 holdPiece 为 null，Next 仍按既有规则提供', () => {
    const engine = new TetrisEngine({ rng: createFixedRng([0.3]) });
    engine.start();
    const snap = engine.getSnapshot();

    assert.equal(snap.holdPiece, null);
    assert.ok(TETROMINO_TYPES.includes(snap.nextPiece.type));
    assert.ok(snap.nextPiece.matrix);
  });

  it('空槽暂存后 Hold 为原当前类型，Next 上场并刷新 Next', () => {
    const engine = createControlledEngine();
    const before = engine.getSnapshot();
    const heldType = before.currentPiece.type;
    const nextType = before.nextPiece.type;

    assert.equal(engine.hold(), true);

    const after = engine.getSnapshot();
    assert.equal(after.holdPiece.type, heldType);
    assert.deepEqual(after.holdPiece.matrix, cloneShape(heldType));
    assert.equal(after.currentPiece.type, nextType);
    assert.deepEqual(
      {
        type: after.currentPiece.type,
        matrix: after.currentPiece.matrix,
        row: after.currentPiece.row,
        col: after.currentPiece.col,
      },
      expectedSpawn(nextType)
    );
    assert.notEqual(after.nextPiece.type, nextType);
    assert.equal(engine.hold(), false);
  });

  it('移动或旋转后暂存，换出块以默认朝向出现在顶部居中', () => {
    const engine = createControlledEngine();
    engine.moveLeft();
    engine.rotateClockwise();
    const nextType = engine.getSnapshot().nextPiece.type;

    assert.equal(engine.hold(), true);

    const spawned = engine.getSnapshot().currentPiece;
    assert.deepEqual(
      {
        type: spawned.type,
        matrix: spawned.matrix,
        row: spawned.row,
        col: spawned.col,
      },
      expectedSpawn(nextType)
    );
  });

  it('锁定后再暂存则与 Hold 互换且 Next 不变', () => {
    const engine = createControlledEngine();
    assert.equal(engine.hold(), true);
    const heldType = engine.getSnapshot().holdPiece.type;

    clearBoard(engine);
    engine.hardDrop();
    assert.equal(engine.status, GAME_STATES.PLAYING);

    const beforeSwap = engine.getSnapshot();
    const currentType = beforeSwap.currentPiece.type;
    const nextType = beforeSwap.nextPiece.type;

    assert.equal(engine.hold(), true);

    const after = engine.getSnapshot();
    assert.equal(after.currentPiece.type, heldType);
    assert.deepEqual(
      {
        type: after.currentPiece.type,
        matrix: after.currentPiece.matrix,
        row: after.currentPiece.row,
        col: after.currentPiece.col,
      },
      expectedSpawn(heldType)
    );
    assert.equal(after.holdPiece.type, currentType);
    assert.equal(after.nextPiece.type, nextType);
  });

  it('同一活动块锁定前再次 hold 返回 false 且状态不变', () => {
    const engine = createControlledEngine();
    assert.equal(engine.hold(), true);
    const afterFirst = engine.getSnapshot();

    assert.equal(engine.hold(), false);

    const afterSecond = engine.getSnapshot();
    assert.deepEqual(afterSecond.currentPiece, afterFirst.currentPiece);
    assert.deepEqual(afterSecond.holdPiece, afterFirst.holdPiece);
    assert.deepEqual(afterSecond.nextPiece, afterFirst.nextPiece);
  });

  it('idle / paused / gameover 下 hold 返回 false 且 Hold 与当前块不变', () => {
    const idleEngine = new TetrisEngine();
    assert.equal(idleEngine.hold(), false);
    assert.equal(idleEngine.getSnapshot().holdPiece, null);
    assert.equal(idleEngine.currentPiece, null);

    const pausedEngine = createControlledEngine();
    assert.equal(pausedEngine.hold(), true);
    const pausedHold = pausedEngine.getSnapshot().holdPiece;
    assert.equal(pausedEngine.pause(), true);
    const pausedCurrent = pausedEngine.getSnapshot().currentPiece;
    assert.equal(pausedEngine.hold(), false);
    assert.deepEqual(pausedEngine.getSnapshot().holdPiece, pausedHold);
    assert.deepEqual(pausedEngine.getSnapshot().currentPiece, pausedCurrent);

    const overEngine = createControlledEngine();
    for (let r = 0; r <= 3; r += 1) {
      for (let c = 3; c <= 6; c += 1) {
        overEngine.board[r][c] = 'Z';
      }
    }
    overEngine.currentPiece = {
      type: 'O',
      matrix: cloneShape('O'),
      row: 18,
      col: 0,
    };
    overEngine.hardDrop();
    assert.equal(overEngine.status, GAME_STATES.GAMEOVER);
    const overHold = overEngine.getSnapshot().holdPiece;
    assert.equal(overEngine.hold(), false);
    assert.deepEqual(overEngine.getSnapshot().holdPiece, overHold);
    assert.equal(overEngine.currentPiece, null);
  });

  it('暂存后新块出生碰撞则 gameover，Hold 保留至重开', () => {
    const engine = createControlledEngine();
    for (let r = 0; r <= 3; r += 1) {
      for (let c = 3; c <= 6; c += 1) {
        engine.board[r][c] = 'Z';
      }
    }
    const heldType = engine.currentPiece.type;

    assert.equal(engine.hold(), true);
    assert.equal(engine.status, GAME_STATES.GAMEOVER);
    assert.equal(engine.currentPiece, null);
    assert.equal(engine.getSnapshot().holdPiece.type, heldType);

    engine.restart();
    const snap = engine.getSnapshot();
    assert.equal(snap.status, GAME_STATES.PLAYING);
    assert.equal(snap.holdPiece, null);
  });

  it('start / restart 清空 Hold 并恢复可暂存', () => {
    const engine = createControlledEngine();
    assert.equal(engine.hold(), true);
    assert.ok(engine.getSnapshot().holdPiece);

    engine.start();
    assert.equal(engine.getSnapshot().holdPiece, null);
    assert.equal(engine.hold(), true);

    engine.restart();
    assert.equal(engine.getSnapshot().holdPiece, null);
    assert.equal(engine.hold(), true);
  });

  it('暂停不恢复本回合暂存次数，继续后仍遵守 canHold', () => {
    const engine = createControlledEngine();
    assert.equal(engine.hold(), true);
    assert.equal(engine.pause(), true);
    assert.equal(engine.resume(), true);
    assert.equal(engine.hold(), false);
  });
});
