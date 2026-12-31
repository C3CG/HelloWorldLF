import {
  GAME_STATES,
  EFFECT_STAGE_PADDING,
  MAX_EFFECT_PARTICLES,
} from './constants.js';
import { TetrisEngine } from './engine.js';
import { formatScoreBadges } from './badges.js';
import { TetrisRenderer } from './renderer.js';
import { LineClearEffectsEngine, GameOverEffectsController } from './effects.js';
import {
  loadHighScore,
  saveHighScore,
  loadAudioPrefs,
  saveAudioPrefs,
  loadLeaderboard,
  formatLeaderboardDate,
} from './storage.js';
import {
  createLeaderboardSession,
  beginLeaderboardRound,
  tryCommitLeaderboardOnGameOver,
  shouldShowNewRecordBadge,
} from './leaderboard-session.js';
import { SoundEngine } from './audio.js';

export function syncBackgroundMusic(soundEngine, status) {
  if (status === GAME_STATES.PLAYING) {
    const { mode } = soundEngine.getBgmState();
    if (mode === 'paused') {
      soundEngine.resumeBgm();
    } else {
      soundEngine.startBgm();
    }
    return;
  }
  if (status === GAME_STATES.PAUSED) {
    soundEngine.pauseBgm();
    return;
  }
  soundEngine.stopBgm();
}

export function prepareNewRoundBackgroundMusic(soundEngine) {
  soundEngine.stopBgm();
}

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

const LEVEL_UP_DELAY_MS = 160;

function formatNumber(value) {
  return value.toLocaleString('en-US');
}

/**
 * Dispatches lock-related sound effects according to D3 priority:
 * 1. Game Over -> gameOver only
 * 2. Line clear -> tetrisClear (>=4) or lineClear (1-3), plus delayed levelUp on level increase
 * 3. Plain lock -> hardDrop or lock
 */
export function dispatchLockSound(
  soundEngine,
  res,
  { prevLevel, prevStatus, nextLevel, nextStatus },
  { isHardDrop = false } = {}
) {
  if (nextStatus === GAME_STATES.GAMEOVER && prevStatus !== GAME_STATES.GAMEOVER) {
    soundEngine.play('gameOver');
    return;
  }
  if (res.clearedLines > 0) {
    soundEngine.play(res.clearedLines >= 4 ? 'tetrisClear' : 'lineClear');
    if (nextLevel > prevLevel) {
      soundEngine.play('levelUp', { delayMs: LEVEL_UP_DELAY_MS });
    }
    return;
  }
  if (res.locked) {
    soundEngine.play(isHardDrop ? 'hardDrop' : 'lock');
  }
}

/**
 * Dispatches visual effects with priority:
 * 1. Entering GAMEOVER -> clear residual line-clear effects & trigger Game Over explosion
 * 2. Line clear -> trigger fireworks, row flash & floating text
 */
export function dispatchLockEffects(
  effectsEngine,
  res,
  { prevStatus, nextStatus },
  onGameOver
) {
  if (!effectsEngine) return;
  if (nextStatus === GAME_STATES.GAMEOVER) {
    if (prevStatus !== GAME_STATES.GAMEOVER) {
      effectsEngine.triggerGameOverExplosion();
      if (typeof onGameOver === 'function') {
        onGameOver();
      }
    }
    return;
  }
  if (res.clearedLines > 0) {
    effectsEngine.triggerLineClear({
      clearedLines: res.clearedLines,
      clearedRowIndices: res.clearedRowIndices || [],
      combo: res.combo || 0,
      lineClearScore: res.lineClearScore,
    });
  }
}

function setupEffectsCanvas(canvas, logicalWidth, logicalHeight) {
  if (!canvas || typeof canvas.getContext !== 'function') return null;
  const dpr = Math.max(1, Math.min(window.devicePixelRatio || 1, 2));
  canvas.width = logicalWidth * dpr;
  canvas.height = logicalHeight * dpr;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  return ctx;
}

function initGame() {
  const gameShell = document.querySelector('.game-shell');
  const boardStage = document.querySelector('.board-stage');
  const boardCanvas = document.getElementById('board-canvas');
  const effectsCanvas = document.getElementById('effects-canvas');
  const nextCanvas = document.getElementById('next-canvas');
  const holdCanvas = document.getElementById('hold-canvas');
  const statusPill = document.getElementById('status-pill');
  const statScore = document.getElementById('stat-score');
  const statHighScore = document.getElementById('stat-high-score');
  const statLevel = document.getElementById('stat-level');
  const statLines = document.getElementById('stat-lines');
  const statBadges = document.getElementById('stat-badges');

  const overlayIdle = document.getElementById('overlay-idle');
  const overlayPaused = document.getElementById('overlay-paused');
  const overlayGameover = document.getElementById('overlay-gameover');
  const gameoverSettlement = document.getElementById('gameover-settlement');
  const finalScoreEl = document.getElementById('final-score');
  const finalSummaryEl = document.getElementById('final-summary');
  const newRecordBadge = document.getElementById('new-record-badge');
  const leaderboardList = document.getElementById('leaderboard-list');
  const leaderboardEmpty = document.getElementById('leaderboard-empty');

  const btnStart = document.getElementById('btn-start');
  const btnResume = document.getElementById('btn-resume');
  const btnGameoverRestart = document.getElementById('btn-gameover-restart');
  const btnPause = document.getElementById('btn-pause');
  const btnRestart = document.getElementById('btn-restart');

  const btnMute = document.getElementById('btn-mute');
  const btnMuteLabel = document.getElementById('btn-mute-label');
  const volumeSlider = document.getElementById('volume-slider');
  const volumeValue = document.getElementById('volume-value');

  let persistedHighScore = loadHighScore();
  const leaderboardSession = createLeaderboardSession();
  leaderboardSession.entries = loadLeaderboard();
  let lastStatus = GAME_STATES.IDLE;
  let settlementSettled = false;
  const boardLogicalWidth = boardCanvas.width;
  const boardLogicalHeight = boardCanvas.height;
  const engine = new TetrisEngine({ highScore: persistedHighScore });
  const renderer = new TetrisRenderer(boardCanvas, nextCanvas, holdCanvas);
  const soundEngine = new SoundEngine(loadAudioPrefs());

  const reducedMotionQuery =
    typeof window !== 'undefined' && typeof window.matchMedia === 'function'
      ? window.matchMedia('(prefers-reduced-motion: reduce)')
      : null;

  const effectsEngine = new LineClearEffectsEngine({
    boardWidth: boardLogicalWidth,
    boardHeight: boardLogicalHeight,
    padding: EFFECT_STAGE_PADDING,
    maxParticles: MAX_EFFECT_PARTICLES,
    reducedMotion: Boolean(reducedMotionQuery && reducedMotionQuery.matches),
  });
  const effectsCtx = setupEffectsCanvas(
    effectsCanvas,
    effectsEngine.canvasWidth,
    effectsEngine.canvasHeight
  );

  function renderEffects() {
    if (effectsCtx) {
      effectsEngine.render(effectsCtx);
    }
  }

  function clearEffects() {
    effectsEngine.clear();
    renderEffects();
  }

  function hideNewRecordBadge() {
    if (!newRecordBadge) return;
    newRecordBadge.hidden = true;
  }

  function syncNewRecordBadge(finalScore) {
    if (!newRecordBadge) return;
    const visible = shouldShowNewRecordBadge(leaderboardSession, {
      settled: settlementSettled,
      finalScore,
    });
    newRecordBadge.hidden = !visible;
  }

  function renderLeaderboard(entries) {
    if (!leaderboardList || !leaderboardEmpty) return;
    leaderboardList.replaceChildren();
    const rows = Array.isArray(entries) ? entries : [];
    const isEmpty = rows.length === 0;
    leaderboardEmpty.hidden = !isEmpty;
    leaderboardList.hidden = isEmpty;
    rows.forEach((entry, index) => {
      const item = document.createElement('li');
      item.className = 'leaderboard-row';

      const rank = document.createElement('span');
      rank.className = 'leaderboard-rank';
      rank.textContent = String(index + 1);

      const score = document.createElement('span');
      score.className = 'leaderboard-score';
      score.textContent = formatNumber(entry.score);

      const meta = document.createElement('span');
      meta.className = 'leaderboard-meta';
      meta.textContent = `${entry.lines} 行 · Lv${entry.level}`;

      const date = document.createElement('span');
      date.className = 'leaderboard-date';
      date.textContent = formatLeaderboardDate(entry.achievedAt);

      item.append(rank, score, meta, date);
      leaderboardList.append(item);
    });
  }

  function applyGameOverFxState({ active, shaking, settled }) {
    if (boardStage) {
      boardStage.classList.toggle('is-gameover', active);
    }
    if (gameShell) {
      gameShell.classList.toggle('is-shaking', shaking);
    }
    overlayGameover.classList.toggle('is-settled', settled);
    if (gameoverSettlement) {
      gameoverSettlement.setAttribute('aria-hidden', String(!settled));
    }
    settlementSettled = Boolean(settled);
    if (settlementSettled) {
      syncNewRecordBadge(engine.getSnapshot().score);
    } else {
      hideNewRecordBadge();
    }
  }

  const gameOverController = new GameOverEffectsController({
    onStateChange: applyGameOverFxState,
  });

  function handleGameOverEffects() {
    gameOverController.trigger({ reducedMotion: effectsEngine.reducedMotion });
    renderEffects();
  }

  if (reducedMotionQuery && typeof reducedMotionQuery.addEventListener === 'function') {
    reducedMotionQuery.addEventListener('change', (event) => {
      const enabled = Boolean(event.matches);
      effectsEngine.setReducedMotion(enabled);
      gameOverController.setReducedMotion(enabled);
      renderEffects();
    });
  }

  let lastFrameTime = null;
  let dropAccumulator = 0;

  function syncAudioUi() {
    const { muted, volume } = soundEngine.getState();
    const pct = Math.round(volume * 100);

    btnMute.classList.toggle('muted', muted);
    btnMute.setAttribute('aria-pressed', String(muted));
    btnMuteLabel.textContent = muted ? '已静音' : '音效已开启';

    volumeSlider.value = String(pct);
    volumeSlider.classList.toggle('is-muted', muted);
    volumeSlider.setAttribute('aria-label', muted ? '音效音量（已静音）' : '音效音量');

    volumeValue.textContent = `${pct}%`;
    volumeValue.classList.toggle('is-muted', muted);
  }

  function syncUi() {
    const snap = engine.getSnapshot();

    if (snap.highScore > persistedHighScore) {
      persistedHighScore = snap.highScore;
      saveHighScore(persistedHighScore);
    }

    if (lastStatus !== GAME_STATES.GAMEOVER && snap.status === GAME_STATES.GAMEOVER) {
      const commit = tryCommitLeaderboardOnGameOver(leaderboardSession, {
        prevStatus: lastStatus,
        nextStatus: snap.status,
        score: snap.score,
        lines: snap.lines,
        level: snap.level,
        achievedAt: new Date().toISOString(),
      });
      renderLeaderboard(commit.entries);
    }

    lastStatus = snap.status;
    renderer.render(snap);

    statScore.textContent = formatNumber(snap.score);
    statHighScore.textContent = formatNumber(snap.highScore);
    statLevel.textContent = String(snap.level);
    statLines.textContent = String(snap.lines);
    if (statBadges) {
      statBadges.textContent = formatScoreBadges(snap.score);
    }

    statusPill.className = `status-pill ${snap.status}`;
    statusPill.textContent = STATUS_LABELS[snap.status] || snap.status;

    overlayIdle.classList.toggle('visible', snap.status === GAME_STATES.IDLE);
    overlayPaused.classList.toggle('visible', snap.status === GAME_STATES.PAUSED);
    overlayGameover.classList.toggle('visible', snap.status === GAME_STATES.GAMEOVER);

    if (snap.status === GAME_STATES.GAMEOVER) {
      finalScoreEl.textContent = formatNumber(snap.score);
      finalSummaryEl.textContent = `历史最高分：${formatNumber(snap.highScore)} · 本局消除 ${snap.lines} 行`;
      syncNewRecordBadge(snap.score);
    } else {
      hideNewRecordBadge();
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

    syncBackgroundMusic(soundEngine, snap.status);
  }

  function handleMuteToggle() {
    soundEngine.unlock();
    const nextState = soundEngine.toggleMute();
    saveAudioPrefs(nextState);
    syncAudioUi();
  }

  function handleVolumeInput() {
    soundEngine.unlock();
    const nextVolume = Number(volumeSlider.value) / 100;
    const nextState = soundEngine.setVolume(nextVolume);
    saveAudioPrefs(nextState);
    syncAudioUi();
  }

  function startOrRestart() {
    soundEngine.unlock();
    prepareNewRoundBackgroundMusic(soundEngine);
    gameOverController.reset();
    clearEffects();
    hideNewRecordBadge();
    beginLeaderboardRound(leaderboardSession, persistedHighScore);
    engine.restart();
    dropAccumulator = 0;
    lastFrameTime = performance.now();
    lastStatus = engine.status;
    syncUi();
  }

  function handlePauseToggle() {
    soundEngine.unlock();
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
    soundEngine.unlock();

    if (PREVENT_DEFAULT_CODES.has(event.code)) {
      event.preventDefault();
    }

    switch (event.code) {
      case 'ArrowLeft':
      case 'KeyA':
        if (engine.moveLeft()) {
          soundEngine.play('move');
          syncUi();
        }
        break;
      case 'ArrowRight':
      case 'KeyD':
        if (engine.moveRight()) {
          soundEngine.play('move');
          syncUi();
        }
        break;
      case 'ArrowDown':
      case 'KeyS': {
        const prevLevel = engine.level;
        const prevStatus = engine.status;
        const res = engine.softDrop();
        if (res.moved) {
          soundEngine.play('move');
        } else if (res.locked) {
          dispatchLockSound(
            soundEngine,
            res,
            {
              prevLevel,
              prevStatus,
              nextLevel: engine.level,
              nextStatus: engine.status,
            },
            { isHardDrop: false }
          );
          dispatchLockEffects(
            effectsEngine,
            res,
            { prevStatus, nextStatus: engine.status },
            handleGameOverEffects
          );
          if (res.clearedLines > 0 && engine.status === GAME_STATES.PLAYING) {
            renderEffects();
          }
        }
        if (res.moved || res.locked) {
          dropAccumulator = 0;
          syncUi();
        }
        break;
      }
      case 'ArrowUp':
      case 'KeyW':
        if (engine.rotateClockwise()) {
          soundEngine.play('rotate');
          syncUi();
        }
        break;
      case 'Space': {
        const prevLevel = engine.level;
        const prevStatus = engine.status;
        const res = engine.hardDrop();
        if (res.locked) {
          dispatchLockSound(
            soundEngine,
            res,
            {
              prevLevel,
              prevStatus,
              nextLevel: engine.level,
              nextStatus: engine.status,
            },
            { isHardDrop: true }
          );
          dispatchLockEffects(
            effectsEngine,
            res,
            { prevStatus, nextStatus: engine.status },
            handleGameOverEffects
          );
          if (res.clearedLines > 0 && engine.status === GAME_STATES.PLAYING) {
            renderEffects();
          }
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
      case 'KeyM':
        if (!event.repeat) {
          handleMuteToggle();
        }
        break;
      case 'ShiftLeft':
      case 'ShiftRight': {
        if (event.repeat) {
          break;
        }
        const prevStatus = engine.status;
        if (engine.hold()) {
          soundEngine.play('rotate');
          if (engine.status === GAME_STATES.GAMEOVER && prevStatus !== GAME_STATES.GAMEOVER) {
            soundEngine.play('gameOver');
            dispatchLockEffects(
              effectsEngine,
              { clearedLines: 0, locked: true },
              { prevStatus, nextStatus: engine.status },
              handleGameOverEffects
            );
          }
          dropAccumulator = 0;
          syncUi();
        }
        break;
      }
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
  bindButton(btnMute, handleMuteToggle);

  volumeSlider.addEventListener('input', handleVolumeInput);
  volumeSlider.addEventListener('change', () => volumeSlider.blur());
  volumeSlider.addEventListener('pointerup', () => volumeSlider.blur());

  const handleFirstUnlock = () => {
    soundEngine.unlock();
  };
  window.addEventListener('pointerdown', handleFirstUnlock, { once: true });
  window.addEventListener('keydown', handleFirstUnlock, { once: true });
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
        const prevLevel = engine.level;
        const prevStatus = engine.status;
        const res = engine.tick();
        if (res.locked) {
          dispatchLockSound(
            soundEngine,
            res,
            {
              prevLevel,
              prevStatus,
              nextLevel: engine.level,
              nextStatus: engine.status,
            },
            { isHardDrop: false }
          );
          dispatchLockEffects(
            effectsEngine,
            res,
            { prevStatus, nextStatus: engine.status },
            handleGameOverEffects
          );
        }
        updated = true;
      }
      if (updated) {
        syncUi();
      }
    }

    if (
      (engine.status === GAME_STATES.PLAYING || engine.status === GAME_STATES.GAMEOVER) &&
      effectsEngine.update(delta)
    ) {
      renderEffects();
    }

    window.requestAnimationFrame(frame);
  }

  syncAudioUi();
  renderLeaderboard(leaderboardSession.entries);
  hideNewRecordBadge();
  syncUi();
  window.requestAnimationFrame(frame);
}

if (typeof document !== 'undefined') {
  initGame();
}
