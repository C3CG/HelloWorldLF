import { GAME_STATES } from './constants.js';
import { TetrisEngine } from './engine.js';
import { TetrisRenderer } from './renderer.js';
import { loadHighScore, saveHighScore } from './storage.js';

const STATUS_LABELS = Object.freeze({
  [GAME_STATES.IDLE]: '待开始',
  [GAME_STATES.PLAYING]: '进行中',
  [GAME_STATES.PAUSED]: '已暂停',
  [GAME_STATES.GAMEOVER]: '已结束',
});

const PREVENT_DEFAULT_CODES = new Set([
  'ArrowLeft',
  'ArrowRight',
  'ArrowDown',
  'ArrowUp',
  'Space',
]);

function formatNumber(value) {
  return value.toLocaleString('en-US');
}

function initGame() {
  const boardCanvas = document.getElementById('board-canvas');
  const nextCanvas = document.getElementById('next-canvas');
  const statusPill = document.getElementById('status-pill');
  const statScore = document.getElementById('stat-score');
  const statHighScore = document.getElementById('stat-high-score');
  const statLevel = document.getElementById('stat-level');
  const statLines = document.getElementById('stat-lines');

  const overlayIdle = document.getElementById('overlay-idle');
  const overlayPaused = document.getElementById('overlay-paused');
  const overlayGameover = document.getElementById('overlay-gameover');
  const finalScoreEl = document.getElementById('final-score');
  const finalSummaryEl = document.getElementById('final-summary');

  const btnStart = document.getElementById('btn-start');
  const btnResume = document.getElementById('btn-resume');
  const btnGameoverRestart = document.getElementById('btn-gameover-restart');
  const btnPause = document.getElementById('btn-pause');
  const btnRestart = document.getElementById('btn-restart');

  let persistedHighScore = loadHighScore();
  const engine = new TetrisEngine({ highScore: persistedHighScore });
  const renderer = new TetrisRenderer(boardCanvas, nextCanvas);

  let lastFrameTime = null;
  let dropAccumulator = 0;

  function syncUi() {
    const snap = engine.getSnapshot();

    if (snap.highScore > persistedHighScore) {
      persistedHighScore = snap.highScore;
      saveHighScore(persistedHighScore);
    }

    renderer.render(snap);

    statScore.textContent = formatNumber(snap.score);
    statHighScore.textContent = formatNumber(snap.highScore);
    statLevel.textContent = String(snap.level);
    statLines.textContent = String(snap.lines);

    statusPill.className = `status-pill ${snap.status}`;
    statusPill.textContent = STATUS_LABELS[snap.status] || snap.status;

    overlayIdle.classList.toggle('visible', snap.status === GAME_STATES.IDLE);
    overlayPaused.classList.toggle('visible', snap.status === GAME_STATES.PAUSED);
    overlayGameover.classList.toggle('visible', snap.status === GAME_STATES.GAMEOVER);

    if (snap.status === GAME_STATES.GAMEOVER) {
      finalScoreEl.textContent = formatNumber(snap.score);
      finalSummaryEl.textContent = `历史最高分：${formatNumber(snap.highScore)} · 本局消除 ${snap.lines} 行`;
    }

    if (snap.status === GAME_STATES.IDLE) {
      btnPause.textContent = '开始';
      btnPause.disabled = false;
    } else if (snap.status === GAME_STATES.PLAYING) {
      btnPause.textContent = '暂停 (P)';
      btnPause.disabled = false;
    } else if (snap.status === GAME_STATES.PAUSED) {
      btnPause.textContent = '继续 (P)';
      btnPause.disabled = false;
    } else {
      btnPause.textContent = '暂停 (P)';
      btnPause.disabled = true;
    }
  }

  function startOrRestart() {
    engine.restart();
    dropAccumulator = 0;
    lastFrameTime = performance.now();
    syncUi();
  }

  function handlePauseToggle() {
    if (engine.status === GAME_STATES.IDLE) {
      startOrRestart();
      return;
    }
    if (engine.togglePause()) {
      dropAccumulator = 0;
      lastFrameTime = performance.now();
      syncUi();
    }
  }

  function handleKeyDown(event) {
    if (event.ctrlKey || event.metaKey || event.altKey) {
      return;
    }
    if (PREVENT_DEFAULT_CODES.has(event.code)) {
      event.preventDefault();
    }

    switch (event.code) {
      case 'ArrowLeft':
      case 'KeyA':
        if (engine.moveLeft()) syncUi();
        break;
      case 'ArrowRight':
      case 'KeyD':
        if (engine.moveRight()) syncUi();
        break;
      case 'ArrowDown':
      case 'KeyS': {
        const res = engine.softDrop();
        if (res.moved || res.locked) {
          dropAccumulator = 0;
          syncUi();
        }
        break;
      }
      case 'ArrowUp':
      case 'KeyW':
        if (engine.rotateClockwise()) syncUi();
        break;
      case 'Space': {
        const res = engine.hardDrop();
        if (res.locked) {
          dropAccumulator = 0;
          syncUi();
        }
        break;
      }
      case 'KeyP':
        handlePauseToggle();
        break;
      case 'KeyR':
        startOrRestart();
        break;
      default:
        break;
    }
  }

  function bindButton(button, handler) {
    button.addEventListener('click', () => {
      button.blur();
      handler();
    });
  }

  bindButton(btnStart, startOrRestart);
  bindButton(btnResume, handlePauseToggle);
  bindButton(btnGameoverRestart, startOrRestart);
  bindButton(btnPause, handlePauseToggle);
  bindButton(btnRestart, startOrRestart);

  window.addEventListener('keydown', handleKeyDown);

  function frame(now) {
    if (lastFrameTime === null) {
      lastFrameTime = now;
    }
    const delta = Math.min(now - lastFrameTime, 1000);
    lastFrameTime = now;

    if (engine.status === GAME_STATES.PLAYING) {
      dropAccumulator += delta;
      const interval = engine.getDropIntervalMs();
      let updated = false;
      while (dropAccumulator >= interval && engine.status === GAME_STATES.PLAYING) {
        dropAccumulator -= interval;
        engine.tick();
        updated = true;
      }
      if (updated) {
        syncUi();
      }
    }

    window.requestAnimationFrame(frame);
  }

  syncUi();
  window.requestAnimationFrame(frame);
}

if (typeof document !== 'undefined') {
  initGame();
}
