export const BOARD_COLS = 10;
export const BOARD_ROWS = 20;

export const GAME_STATES = Object.freeze({
  IDLE: 'idle',
  PLAYING: 'playing',
  PAUSED: 'paused',
  GAMEOVER: 'gameover',
});

export const TETROMINO_TYPES = Object.freeze(['I', 'O', 'T', 'S', 'Z', 'J', 'L']);

export const TETROMINO_SHAPES = Object.freeze({
  I: Object.freeze([
    Object.freeze([0, 0, 0, 0]),
    Object.freeze([1, 1, 1, 1]),
    Object.freeze([0, 0, 0, 0]),
    Object.freeze([0, 0, 0, 0]),
  ]),
  O: Object.freeze([
    Object.freeze([1, 1]),
    Object.freeze([1, 1]),
  ]),
  T: Object.freeze([
    Object.freeze([0, 1, 0]),
    Object.freeze([1, 1, 1]),
    Object.freeze([0, 0, 0]),
  ]),
  S: Object.freeze([
    Object.freeze([0, 1, 1]),
    Object.freeze([1, 1, 0]),
    Object.freeze([0, 0, 0]),
  ]),
  Z: Object.freeze([
    Object.freeze([1, 1, 0]),
    Object.freeze([0, 1, 1]),
    Object.freeze([0, 0, 0]),
  ]),
  J: Object.freeze([
    Object.freeze([1, 0, 0]),
    Object.freeze([1, 1, 1]),
    Object.freeze([0, 0, 0]),
  ]),
  L: Object.freeze([
    Object.freeze([0, 0, 1]),
    Object.freeze([1, 1, 1]),
    Object.freeze([0, 0, 0]),
  ]),
});

export const TETROMINO_COLORS = Object.freeze({
  I: '#22d3ee',
  O: '#facc15',
  T: '#c084fc',
  S: '#4ade80',
  Z: '#fb7185',
  J: '#60a5fa',
  L: '#fb923c',
});

export const LINE_CLEAR_SCORES = Object.freeze({
  1: 100,
  2: 300,
  3: 500,
  4: 800,
});

export const SOFT_DROP_POINTS = 1;
export const HARD_DROP_POINTS = 2;
export const LINES_PER_LEVEL = 10;

export const BASE_DROP_INTERVAL_MS = 800;
export const DROP_INTERVAL_STEP_MS = 70;
export const MIN_DROP_INTERVAL_MS = 100;

/**
 * Basic wall-kick offsets [dx, dy]:
 * horizontal offsets [0, -1, 1, -2, 2] tried first, then upward (0, -1).
 */
export const WALL_KICK_OFFSETS = Object.freeze([
  Object.freeze([0, 0]),
  Object.freeze([-1, 0]),
  Object.freeze([1, 0]),
  Object.freeze([-2, 0]),
  Object.freeze([2, 0]),
  Object.freeze([0, -1]),
]);

export const STORAGE_KEY = 'tetris_high_score_v1';

export const AUDIO_PREFS_STORAGE_KEY = 'tetris_audio_prefs_v1';
export const DEFAULT_AUDIO_PREFS = Object.freeze({
  muted: false,
  volume: 0.6,
});
export const MOVE_SOUND_THROTTLE_MS = 55;
