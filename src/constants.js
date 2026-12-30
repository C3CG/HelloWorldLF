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
export const LEADERBOARD_STORAGE_KEY = 'tetris_leaderboard_v1';
export const LEADERBOARD_LIMIT = 5;

export const AUDIO_PREFS_STORAGE_KEY = 'tetris_audio_prefs_v1';
export const DEFAULT_AUDIO_PREFS = Object.freeze({
  muted: false,
  volume: 0.6,
});
export const MOVE_SOUND_THROTTLE_MS = 55;

export const BGM_MELODY = Object.freeze([392, 494, 587, 494, 440, 523, 659, 523, 392, 440, 494, 330]);
export const BGM_STEP_SEC = 0.18;
export const BGM_PEAK_GAIN = 0.08;
export const BGM_LOOKAHEAD_SEC = 0.36;
export const BGM_TIMER_MS = 50;

export const MAX_EFFECT_PARTICLES = 360;
export const EFFECT_STAGE_PADDING = 32;
export const EFFECT_MAX_DELTA_MS = 100;
export const EFFECT_FLASH_DURATION_MS = 220;
export const EFFECT_REDUCED_FLASH_DURATION_MS = 160;
export const EFFECT_REDUCED_FLASH_ALPHA = 0.35;
export const EFFECT_TEXT_DURATION_MS = 780;
export const EFFECT_REDUCED_TEXT_DURATION_MS = 520;
export const EFFECT_THUMBS_UP_DURATION_MS = 820;
export const EFFECT_REDUCED_THUMBS_UP_DURATION_MS = 520;
export const EFFECT_THUMBS_UP_ICON = '👍';
export const EFFECT_COMBO_MAX_BONUS_BURSTS = 3;
export const EFFECT_COMBO_RADIUS_STEP = 0.08;

export const EFFECT_LINE_CLEAR_LABELS = Object.freeze({
  1: 'SINGLE',
  2: 'DOUBLE',
  3: 'TRIPLE',
  4: 'TETRIS!',
});

export const EFFECT_FIREWORK_TIERS = Object.freeze({
  1: Object.freeze({
    bursts: 2,
    radiusScale: 1.0,
    particlesPerBurst: 18,
    multiRing: false,
    palette: Object.freeze(['#38bdf8', '#22d3ee', '#e0f2fe']),
  }),
  2: Object.freeze({
    bursts: 4,
    radiusScale: 1.12,
    particlesPerBurst: 20,
    multiRing: false,
    palette: Object.freeze(['#4ade80', '#22d3ee', '#facc15', '#e0f2fe']),
  }),
  3: Object.freeze({
    bursts: 6,
    radiusScale: 1.25,
    particlesPerBurst: 22,
    multiRing: false,
    palette: Object.freeze(['#c084fc', '#fb7185', '#facc15', '#38bdf8', '#fb923c']),
  }),
  4: Object.freeze({
    bursts: 9,
    radiusScale: 1.45,
    particlesPerBurst: 26,
    multiRing: true,
    palette: Object.freeze([
      '#22d3ee',
      '#facc15',
      '#c084fc',
      '#4ade80',
      '#fb7185',
      '#60a5fa',
      '#fb923c',
      '#ffffff',
    ]),
  }),
});

export const GAMEOVER_SETTLEMENT_DELAY_MS = 800;
export const GAMEOVER_SHAKE_DURATION_MS = 400;
export const GAMEOVER_EXPLOSION_PARTICLES = 96;
export const GAMEOVER_SHOCKWAVE_DURATION_MS = 420;
export const GAMEOVER_EXPLOSION_PALETTE = Object.freeze([
  '#f43f5e',
  '#fb7185',
  '#fb923c',
  '#facc15',
  '#fef08a',
  '#ffffff',
]);
