import {
  BOARD_COLS,
  BOARD_ROWS,
  GAME_STATES,
  TETROMINO_TYPES,
  TETROMINO_SHAPES,
  LINE_CLEAR_SCORES,
  SOFT_DROP_POINTS,
  HARD_DROP_POINTS,
  LINES_PER_LEVEL,
  BASE_DROP_INTERVAL_MS,
  DROP_INTERVAL_STEP_MS,
  MIN_DROP_INTERVAL_MS,
  WALL_KICK_OFFSETS,
} from './constants.js';

function createEmptyBoard() {
  return Array.from({ length: BOARD_ROWS }, () => Array(BOARD_COLS).fill(null));
}

function cloneMatrix(matrix) {
  return matrix.map((row) => [...row]);
}

function sanitizeScore(value) {
  return Number.isInteger(value) && value >= 0 ? value : 0;
}

/**
 * Rotates a 2D matrix 90 degrees clockwise (transpose + reverse each row).
 */
export function rotateMatrixClockwise(matrix) {
  const rows = matrix.length;
  const cols = matrix[0].length;
  const rotated = Array.from({ length: cols }, () => Array(rows).fill(0));
  for (let r = 0; r < rows; r += 1) {
    for (let c = 0; c < cols; c += 1) {
      rotated[c][rows - 1 - r] = matrix[r][c];
    }
  }
  return rotated;
}

export class TetrisEngine {
  constructor({ rng = Math.random, highScore = 0 } = {}) {
    this._rng = typeof rng === 'function' ? rng : Math.random;
    this._bag = [];

    this.status = GAME_STATES.IDLE;
    this.board = createEmptyBoard();
    this.score = 0;
    this.highScore = sanitizeScore(highScore);
    this.level = 1;
    this.lines = 0;
    this.combo = 0;
    this.currentPiece = null;
    this.nextPiece = null;
    this.holdType = null;
    this.canHold = false;
  }

  _refillBag() {
    const bag = [...TETROMINO_TYPES];
    for (let i = bag.length - 1; i > 0; i -= 1) {
      const rand = this._rng();
      const clamped = Number.isFinite(rand) ? Math.min(Math.max(rand, 0), 0.9999999999) : 0;
      const j = Math.floor(clamped * (i + 1));
      [bag[i], bag[j]] = [bag[j], bag[i]];
    }
    this._bag = bag;
  }

  _pullFromBag() {
    if (this._bag.length === 0) {
      this._refillBag();
    }
    return this._bag.pop();
  }

  _createPiece(type) {
    const matrix = cloneMatrix(TETROMINO_SHAPES[type]);
    const col = Math.floor((BOARD_COLS - matrix[0].length) / 2);
    return {
      type,
      matrix,
      row: 0,
      col,
    };
  }

  _addScore(points) {
    if (points <= 0) return;
    this.score += points;
    if (this.score > this.highScore) {
      this.highScore = this.score;
    }
  }

  start() {
    this.board = createEmptyBoard();
    this.score = 0;
    this.level = 1;
    this.lines = 0;
    this.combo = 0;
    this._bag = [];
    this.status = GAME_STATES.PLAYING;
    this.currentPiece = this._createPiece(this._pullFromBag());
    this.nextPiece = this._createPiece(this._pullFromBag());
    this.holdType = null;
    this.canHold = true;
    return this.getSnapshot();
  }

  hold() {
    if (this.status !== GAME_STATES.PLAYING || !this.currentPiece || !this.canHold) {
      return false;
    }

    const incomingType = this.currentPiece.type;
    let spawned;
    if (this.holdType === null) {
      spawned = this._createPiece(this.nextPiece.type);
      this.nextPiece = this._createPiece(this._pullFromBag());
    } else {
      spawned = this._createPiece(this.holdType);
    }

    this.holdType = incomingType;
    this.canHold = false;

    if (this.hasCollision(spawned.matrix, spawned.row, spawned.col)) {
      this.status = GAME_STATES.GAMEOVER;
      this.currentPiece = null;
    } else {
      this.currentPiece = spawned;
    }
    return true;
  }

  restart() {
    return this.start();
  }

  pause() {
    if (this.status !== GAME_STATES.PLAYING) {
      return false;
    }
    this.status = GAME_STATES.PAUSED;
    return true;
  }

  resume() {
    if (this.status !== GAME_STATES.PAUSED) {
      return false;
    }
    this.status = GAME_STATES.PLAYING;
    return true;
  }

  togglePause() {
    if (this.status === GAME_STATES.PLAYING) {
      return this.pause();
    }
    if (this.status === GAME_STATES.PAUSED) {
      return this.resume();
    }
    return false;
  }

  getDropIntervalMs() {
    return Math.max(
      MIN_DROP_INTERVAL_MS,
      BASE_DROP_INTERVAL_MS - (this.level - 1) * DROP_INTERVAL_STEP_MS
    );
  }

  /**
   * Checks whether placing `matrix` at `(row, col)` collides with board walls,
   * top/bottom boundaries (0 <= r < BOARD_ROWS, 0 <= c < BOARD_COLS), or locked cells.
   */
  hasCollision(matrix, row, col) {
    for (let r = 0; r < matrix.length; r += 1) {
      for (let c = 0; c < matrix[r].length; c += 1) {
        if (!matrix[r][c]) continue;
        const targetRow = row + r;
        const targetCol = col + c;
        if (
          targetRow < 0 ||
          targetRow >= BOARD_ROWS ||
          targetCol < 0 ||
          targetCol >= BOARD_COLS
        ) {
          return true;
        }
        if (this.board[targetRow][targetCol] !== null) {
          return true;
        }
      }
    }
    return false;
  }

  moveLeft() {
    if (this.status !== GAME_STATES.PLAYING || !this.currentPiece) {
      return false;
    }
    const { matrix, row, col } = this.currentPiece;
    if (this.hasCollision(matrix, row, col - 1)) {
      return false;
    }
    this.currentPiece.col = col - 1;
    return true;
  }

  moveRight() {
    if (this.status !== GAME_STATES.PLAYING || !this.currentPiece) {
      return false;
    }
    const { matrix, row, col } = this.currentPiece;
    if (this.hasCollision(matrix, row, col + 1)) {
      return false;
    }
    this.currentPiece.col = col + 1;
    return true;
  }

  rotateClockwise() {
    if (this.status !== GAME_STATES.PLAYING || !this.currentPiece) {
      return false;
    }
    if (this.currentPiece.type === 'O') {
      return true;
    }

    const rotated = rotateMatrixClockwise(this.currentPiece.matrix);
    const { row, col } = this.currentPiece;

    for (const [dx, dy] of WALL_KICK_OFFSETS) {
      const nextRow = row + dy;
      const nextCol = col + dx;
      if (!this.hasCollision(rotated, nextRow, nextCol)) {
        this.currentPiece.matrix = rotated;
        this.currentPiece.row = nextRow;
        this.currentPiece.col = nextCol;
        return true;
      }
    }
    return false;
  }

  getGhostPiece() {
    if (!this.currentPiece) {
      return null;
    }
    const { type, matrix, col } = this.currentPiece;
    let ghostRow = this.currentPiece.row;
    while (!this.hasCollision(matrix, ghostRow + 1, col)) {
      ghostRow += 1;
    }
    return {
      type,
      matrix: cloneMatrix(matrix),
      row: ghostRow,
      col,
    };
  }

  softDrop() {
    if (this.status !== GAME_STATES.PLAYING || !this.currentPiece) {
      return {
        moved: false,
        locked: false,
        clearedLines: 0,
        clearedRowIndices: [],
        combo: this.combo,
        lineClearScore: 0,
      };
    }
    const { matrix, row, col } = this.currentPiece;
    if (!this.hasCollision(matrix, row + 1, col)) {
      this.currentPiece.row = row + 1;
      this._addScore(SOFT_DROP_POINTS);
      return {
        moved: true,
        locked: false,
        clearedLines: 0,
        clearedRowIndices: [],
        combo: this.combo,
        lineClearScore: 0,
      };
    }
    const lockResult = this._lockAndAdvance();
    return { moved: false, locked: true, ...lockResult };
  }

  tick() {
    if (this.status !== GAME_STATES.PLAYING || !this.currentPiece) {
      return {
        moved: false,
        locked: false,
        clearedLines: 0,
        clearedRowIndices: [],
        combo: this.combo,
        lineClearScore: 0,
      };
    }
    const { matrix, row, col } = this.currentPiece;
    if (!this.hasCollision(matrix, row + 1, col)) {
      this.currentPiece.row = row + 1;
      return {
        moved: true,
        locked: false,
        clearedLines: 0,
        clearedRowIndices: [],
        combo: this.combo,
        lineClearScore: 0,
      };
    }
    const lockResult = this._lockAndAdvance();
    return { moved: false, locked: true, ...lockResult };
  }

  hardDrop() {
    if (this.status !== GAME_STATES.PLAYING || !this.currentPiece) {
      return {
        distance: 0,
        locked: false,
        clearedLines: 0,
        clearedRowIndices: [],
        combo: this.combo,
        lineClearScore: 0,
      };
    }
    const ghost = this.getGhostPiece();
    const distance = ghost.row - this.currentPiece.row;
    this.currentPiece.row = ghost.row;
    this._addScore(distance * HARD_DROP_POINTS);
    const lockResult = this._lockAndAdvance();
    return { distance, locked: true, ...lockResult };
  }

  _clearFullLines() {
    const clearedRowIndices = [];
    const remainingRows = [];
    for (let r = 0; r < BOARD_ROWS; r += 1) {
      if (this.board[r].every((cell) => cell !== null)) {
        clearedRowIndices.push(r);
      } else {
        remainingRows.push(this.board[r]);
      }
    }
    const cleared = clearedRowIndices.length;
    if (cleared > 0) {
      const emptyRows = Array.from({ length: cleared }, () => Array(BOARD_COLS).fill(null));
      this.board = [...emptyRows, ...remainingRows];
    }
    return { cleared, clearedRowIndices };
  }

  _lockAndAdvance() {
    const { type, matrix, row, col } = this.currentPiece;
    for (let r = 0; r < matrix.length; r += 1) {
      for (let c = 0; c < matrix[r].length; c += 1) {
        if (!matrix[r][c]) continue;
        const targetRow = row + r;
        const targetCol = col + c;
        if (targetRow < 0) {
          this.combo = 0;
          this.status = GAME_STATES.GAMEOVER;
          this.currentPiece = null;
          this.canHold = false;
          return { clearedLines: 0, clearedRowIndices: [], combo: 0, lineClearScore: 0 };
        }
        this.board[targetRow][targetCol] = type;
      }
    }

    const { cleared, clearedRowIndices } = this._clearFullLines();
    let lineClearScore = 0;
    if (cleared > 0) {
      this.combo += 1;
      const basePoints = LINE_CLEAR_SCORES[cleared] || 0;
      lineClearScore = basePoints * this.level;
      this._addScore(lineClearScore);
      this.lines += cleared;
      this.level = Math.floor(this.lines / LINES_PER_LEVEL) + 1;
    } else {
      this.combo = 0;
    }

    const spawned = this._createPiece(this.nextPiece.type);
    this.nextPiece = this._createPiece(this._pullFromBag());

    if (this.hasCollision(spawned.matrix, spawned.row, spawned.col)) {
      this.status = GAME_STATES.GAMEOVER;
      this.currentPiece = null;
      this.canHold = false;
    } else {
      this.currentPiece = spawned;
      this.canHold = true;
    }

    return {
      clearedLines: cleared,
      clearedRowIndices,
      combo: this.combo,
      lineClearScore,
    };
  }

  getSnapshot() {
    return {
      status: this.status,
      board: this.board.map((row) => [...row]),
      currentPiece: this.currentPiece
        ? {
            type: this.currentPiece.type,
            matrix: cloneMatrix(this.currentPiece.matrix),
            row: this.currentPiece.row,
            col: this.currentPiece.col,
          }
        : null,
      ghostPiece:
        this.status === GAME_STATES.PLAYING || this.status === GAME_STATES.PAUSED
          ? this.getGhostPiece()
          : null,
      nextPiece: this.nextPiece
        ? {
            type: this.nextPiece.type,
            matrix: cloneMatrix(this.nextPiece.matrix),
          }
        : null,
      holdPiece: this.holdType
        ? {
            type: this.holdType,
            matrix: cloneMatrix(TETROMINO_SHAPES[this.holdType]),
          }
        : null,
      score: this.score,
      highScore: this.highScore,
      level: this.level,
      lines: this.lines,
      dropIntervalMs: this.getDropIntervalMs(),
    };
  }
}
