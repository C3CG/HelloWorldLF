import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import {
  GAME_STATES,
  MAX_EFFECT_PARTICLES,
  EFFECT_STAGE_PADDING,
  EFFECT_FIREWORK_TIERS,
  GAMEOVER_SHAKE_DURATION_MS,
  GAMEOVER_SETTLEMENT_DELAY_MS,
} from '../src/constants.js';
import { LineClearEffectsEngine, GameOverEffectsController } from '../src/effects.js';
import { dispatchLockEffects } from '../src/main.js';

function createDeterministicRng(seed = 0.37) {
  let state = seed;
  return () => {
    state = (state * 9301 + 49297) % 233280;
    return state / 233280;
  };
}

function createMockCanvasContext() {
  const ops = [];
  return {
    ops,
    fillStyle: '',
    strokeStyle: '',
    globalAlpha: 1,
    lineWidth: 1,
    font: '',
    textAlign: 'left',
    textBaseline: 'alphabetic',
    clearRect(x, y, w, h) {
      ops.push({ op: 'clearRect', x, y, w, h });
    },
    fillRect(x, y, w, h) {
      ops.push({ op: 'fillRect', x, y, w, h, fillStyle: this.fillStyle, alpha: this.globalAlpha });
    },
    beginPath() {
      ops.push({ op: 'beginPath' });
    },
    arc(x, y, r, start, end) {
      ops.push({ op: 'arc', x, y, r, start, end });
    },
    fill() {
      ops.push({ op: 'fill', fillStyle: this.fillStyle, alpha: this.globalAlpha });
    },
    stroke() {
      ops.push({ op: 'stroke', strokeStyle: this.strokeStyle, lineWidth: this.lineWidth, alpha: this.globalAlpha });
    },
    strokeText(text, x, y) {
      ops.push({ op: 'strokeText', text, x, y, alpha: this.globalAlpha });
    },
    fillText(text, x, y) {
      ops.push({ op: 'fillText', text, x, y, alpha: this.globalAlpha });
    },
    save() {
      ops.push({ op: 'save' });
    },
    restore() {
      ops.push({ op: 'restore' });
    },
  };
}

describe('LineClearEffectsEngine - 1–4 行烟花梯度与 Combo 增强 (R-01, D-03)', () => {
  it('1/2/3/4 行按梯度递增烟花朵数、粒子数与爆炸半径，Tetris 达 ≥8 朵且双层多色', () => {
    const results = [];
    for (const lines of [1, 2, 3, 4]) {
      const fx = new LineClearEffectsEngine({
        boardWidth: 280,
        boardHeight: 560,
        padding: EFFECT_STAGE_PADDING,
        maxParticles: MAX_EFFECT_PARTICLES,
        random: createDeterministicRng(0.25),
      });
      const rows = Array.from({ length: lines }, (_, i) => 19 - i);
      const meta = fx.triggerLineClear({ clearedLines: lines, clearedRowIndices: rows, combo: 1 });
      const stats = fx.getStats();
      results.push({ lines, meta, stats });
    }

    assert.equal(results[0].meta.bursts, 2);
    assert.equal(results[1].meta.bursts, 4);
    assert.equal(results[2].meta.bursts, 6);
    assert.ok(results[3].meta.bursts >= 8);
    assert.equal(results[3].meta.bursts, 9);

    for (let i = 1; i < results.length; i += 1) {
      assert.ok(results[i].meta.bursts > results[i - 1].meta.bursts);
      assert.ok(results[i].meta.radiusScale > results[i - 1].meta.radiusScale);
      assert.ok(results[i].stats.particleCount > results[i - 1].stats.particleCount);
    }

    assert.equal(EFFECT_FIREWORK_TIERS[4].multiRing, true);
    assert.ok(EFFECT_FIREWORK_TIERS[4].palette.length >= 6);
  });

  it('Combo >= 2 叠加额外烟花朵数（最多 +3）与半径增强', () => {
    const baseFx = new LineClearEffectsEngine({ random: createDeterministicRng(0.4) });
    const combo2Fx = new LineClearEffectsEngine({ random: createDeterministicRng(0.4) });
    const combo10Fx = new LineClearEffectsEngine({ random: createDeterministicRng(0.4) });

    const base = baseFx.triggerLineClear({ clearedLines: 1, clearedRowIndices: [19], combo: 1 });
    const c2 = combo2Fx.triggerLineClear({ clearedLines: 1, clearedRowIndices: [19], combo: 2 });
    const c10 = combo10Fx.triggerLineClear({ clearedLines: 1, clearedRowIndices: [19], combo: 10 });

    assert.equal(c2.bursts, base.bursts + 1);
    assert.ok(c2.radiusScale > base.radiusScale);
    assert.equal(c10.bursts, base.bursts + 3);
    assert.ok(c10.radiusScale > c2.radiusScale);
  });
});

describe('LineClearEffectsEngine - 行高亮、浮字提示与渲染 (R-02)', () => {
  it('消行生成对应行高亮与浮字提示（含 Combo xN），render() 绘制不抛错', () => {
    const fx = new LineClearEffectsEngine({ random: createDeterministicRng(0.5) });
    fx.triggerLineClear({
      clearedLines: 4,
      clearedRowIndices: [16, 17, 18, 19],
      combo: 3,
      lineClearScore: 800,
    });

    const stats = fx.getStats();
    assert.equal(stats.flashCount, 4);
    assert.equal(stats.textCount, 1);
    assert.equal(stats.hasActiveEffects, true);

    const ctx = createMockCanvasContext();
    fx.render(ctx);

    const textOps = ctx.ops.filter((o) => o.op === 'fillText');
    assert.ok(textOps.some((o) => o.text === 'TETRIS! +800'));
    assert.ok(textOps.some((o) => o.text === 'COMBO x3'));
    assert.ok(textOps.some((o) => o.text === '👍'));
    assert.ok(ctx.ops.some((o) => o.op === 'fillRect'));
    assert.ok(ctx.ops.some((o) => o.op === 'arc'));
  });

  it('浮字主标签带本次消行得分，缺省或非正整数时回退为不含 +N 的等级文案', () => {
    const scoredFx = new LineClearEffectsEngine({ random: createDeterministicRng(0.5) });
    scoredFx.triggerLineClear({
      clearedLines: 4,
      clearedRowIndices: [16, 17, 18, 19],
      combo: 1,
      lineClearScore: 800,
    });
    const scoredCtx = createMockCanvasContext();
    scoredFx.render(scoredCtx);
    const scoredTexts = scoredCtx.ops.filter((o) => o.op === 'fillText').map((o) => o.text);
    assert.ok(scoredTexts.includes('TETRIS! +800'));
    assert.equal(scoredTexts.includes('TETRIS!'), false);

    const fallbackFx = new LineClearEffectsEngine({ random: createDeterministicRng(0.5) });
    fallbackFx.triggerLineClear({
      clearedLines: 1,
      clearedRowIndices: [19],
      combo: 1,
    });
    const fallbackCtx = createMockCanvasContext();
    fallbackFx.render(fallbackCtx);
    const fallbackTexts = fallbackCtx.ops.filter((o) => o.op === 'fillText').map((o) => o.text);
    assert.ok(fallbackTexts.includes('SINGLE'));
    assert.equal(fallbackTexts.some((text) => String(text).includes('+undefined')), false);

    const emptyMeta = scoredFx.triggerLineClear({
      clearedLines: 0,
      clearedRowIndices: [],
      combo: 0,
      lineClearScore: 800,
    });
    assert.equal(emptyMeta.textSpawned, false);
  });

  it('消除整行时触发点赞（👍）特效，随时间自然消散并在 Game Over 时清空', () => {
    const fx = new LineClearEffectsEngine({ random: createDeterministicRng(0.5) });
    const emptyMeta = fx.triggerLineClear({ clearedLines: 0, clearedRowIndices: [], combo: 0 });
    assert.equal(emptyMeta.thumbsUpSpawned, false);
    assert.equal(fx.getStats().thumbsUpCount, 0);

    const meta = fx.triggerLineClear({ clearedLines: 1, clearedRowIndices: [19], combo: 1 });
    assert.equal(meta.thumbsUpSpawned, true);
    assert.equal(fx.getStats().thumbsUpCount, 1);

    const ctx = createMockCanvasContext();
    fx.render(ctx);
    assert.ok(ctx.ops.some((o) => o.op === 'fillText' && o.text === '👍'));

    // 自然消散
    for (let i = 0; i < 15; i += 1) {
      fx.update(100);
    }
    assert.equal(fx.getStats().thumbsUpCount, 0);

    // Game Over 清空残留点赞特效
    fx.triggerLineClear({ clearedLines: 2, clearedRowIndices: [18, 19], combo: 1 });
    assert.equal(fx.getStats().thumbsUpCount, 1);
    fx.triggerGameOverExplosion();
    assert.equal(fx.getStats().thumbsUpCount, 0);
  });
});

describe('LineClearEffectsEngine - 粒子上限、生命周期与降级 (R-04, INV-01..04)', () => {
  it('INV-01: 连续多次 Tetris 消行时同屏粒子数始终 <= MAX_EFFECT_PARTICLES (360)', () => {
    const fx = new LineClearEffectsEngine({
      maxParticles: MAX_EFFECT_PARTICLES,
      random: createDeterministicRng(0.1),
    });

    for (let i = 0; i < 6; i += 1) {
      fx.triggerLineClear({ clearedLines: 4, clearedRowIndices: [16, 17, 18, 19], combo: i + 1 });
      assert.ok(fx.getStats().particleCount <= MAX_EFFECT_PARTICLES);
    }
    assert.equal(fx.getStats().particleCount, MAX_EFFECT_PARTICLES);
  });

  it('INV-02/INV-03: update() 按时间推进并自然结束，暂停时不调用 update 保持冻结，clear() 立即清空', () => {
    const fx = new LineClearEffectsEngine({ random: createDeterministicRng(0.6) });
    fx.triggerLineClear({ clearedLines: 2, clearedRowIndices: [18, 19], combo: 1 });

    const initial = fx.getStats();
    assert.ok(initial.particleCount > 0);
    assert.equal(initial.flashCount, 2);

    // Pausing: no update() called -> state frozen
    assert.deepEqual(fx.getStats(), initial);

    // Advance past flash duration (220ms) with clamped steps
    fx.update(100);
    fx.update(100);
    fx.update(50);
    assert.equal(fx.getStats().flashCount, 0);
    assert.ok(fx.getStats().hasActiveEffects);

    // clear() empties everything immediately
    fx.clear();
    assert.deepEqual(fx.getStats(), {
      particleCount: 0,
      flashCount: 0,
      textCount: 0,
      thumbsUpCount: 0,
      hasActiveEffects: false,
    });

    // Natural decay to completion
    fx.triggerLineClear({ clearedLines: 1, clearedRowIndices: [19], combo: 1 });
    for (let i = 0; i < 30; i += 1) {
      fx.update(100);
    }
    assert.equal(fx.getStats().hasActiveEffects, false);
    assert.equal(fx.update(16), false);
  });

  it('INV-04: prefers-reduced-motion 开启时不生成烟花粒子，仅保留低强度行高亮与柔和浮字', () => {
    const fx = new LineClearEffectsEngine({
      reducedMotion: true,
      random: createDeterministicRng(0.2),
    });

    const meta = fx.triggerLineClear({
      clearedLines: 4,
      clearedRowIndices: [16, 17, 18, 19],
      combo: 2,
      lineClearScore: 800,
    });
    const stats = fx.getStats();

    assert.equal(meta.bursts, 0);
    assert.equal(stats.particleCount, 0);
    assert.equal(stats.flashCount, 4);
    assert.equal(stats.textCount, 1);

    const ctx = createMockCanvasContext();
    fx.render(ctx);
    assert.equal(ctx.ops.some((o) => o.op === 'arc'), false);
    assert.ok(ctx.ops.some((o) => o.op === 'fillText' && o.text === 'TETRIS! +800'));
    const rectOps = ctx.ops.filter((o) => o.op === 'fillRect');
    assert.equal(rectOps.length, 4);
    assert.ok(rectOps.every((o) => o.alpha <= 0.35));

    // Dynamic switch to reduced motion clears active particles immediately
    fx.setReducedMotion(false);
    fx.triggerLineClear({ clearedLines: 2, clearedRowIndices: [18, 19], combo: 1 });
    assert.ok(fx.getStats().particleCount > 0);

    fx.setReducedMotion(true);
    assert.equal(fx.getStats().particleCount, 0);
  });

  it('P1-02 / AC-01: dispatchLockEffects 在进入 GAMEOVER 时清空残留消行特效并触发 Game Over 爆炸粒子', () => {
    const fx = new LineClearEffectsEngine({ random: createDeterministicRng(0.3) });
    fx.triggerLineClear({ clearedLines: 2, clearedRowIndices: [18, 19], combo: 1 });
    assert.equal(fx.getStats().flashCount, 2);
    assert.equal(fx.getStats().textCount, 1);

    let callbackCount = 0;
    dispatchLockEffects(
      fx,
      { locked: true, clearedLines: 4, clearedRowIndices: [16, 17, 18, 19], combo: 2 },
      { prevStatus: GAME_STATES.PLAYING, nextStatus: GAME_STATES.GAMEOVER },
      () => {
        callbackCount += 1;
      }
    );

    assert.equal(callbackCount, 1);
    const stats = fx.getStats();
    assert.equal(stats.flashCount, 0);
    assert.equal(stats.textCount, 0);
    assert.ok(stats.particleCount > 0);
    assert.ok(stats.particleCount <= MAX_EFFECT_PARTICLES);
    assert.equal(stats.hasActiveEffects, true);
  });

  it('D-03: prevStatus 已为 GAMEOVER 时 dispatchLockEffects 不重复触发爆炸与回调', () => {
    const fx = new LineClearEffectsEngine({ random: createDeterministicRng(0.3) });
    let callbackCount = 0;

    dispatchLockEffects(
      fx,
      { locked: true, clearedLines: 0, clearedRowIndices: [], combo: 0 },
      { prevStatus: GAME_STATES.GAMEOVER, nextStatus: GAME_STATES.GAMEOVER },
      () => {
        callbackCount += 1;
      }
    );

    assert.equal(callbackCount, 0);
    assert.equal(fx.getStats().particleCount, 0);
    assert.equal(fx.getStats().hasActiveEffects, false);
  });

  it('dispatchLockEffects 透传 lineClearScore，2 级 Tetris 浮字为 TETRIS! +1600 且不含硬降分', () => {
    const fx = new LineClearEffectsEngine({ random: createDeterministicRng(0.4) });
    dispatchLockEffects(
      fx,
      {
        locked: true,
        clearedLines: 4,
        clearedRowIndices: [16, 17, 18, 19],
        combo: 1,
        lineClearScore: 1600,
      },
      { prevStatus: GAME_STATES.PLAYING, nextStatus: GAME_STATES.PLAYING }
    );

    const ctx = createMockCanvasContext();
    fx.render(ctx);
    const texts = ctx.ops.filter((o) => o.op === 'fillText').map((o) => o.text);
    assert.ok(texts.includes('TETRIS! +1600'));
    assert.equal(texts.some((text) => String(text).includes('+1602') || String(text).includes('+1632')), false);
    assert.equal(fx.getStats().textCount, 1);
  });
});

describe('LineClearEffectsEngine - Game Over 中心爆炸粒子特效 (AC-01, AC-03, AC-05)', () => {
  it('AC-01/AC-03: triggerGameOverExplosion 清空消行残留、从棋盘中心四散炸开并在时间推进后自然消散', () => {
    const fx = new LineClearEffectsEngine({
      boardWidth: 280,
      boardHeight: 560,
      padding: EFFECT_STAGE_PADDING,
      maxParticles: MAX_EFFECT_PARTICLES,
      random: createDeterministicRng(0.42),
    });

    fx.triggerLineClear({ clearedLines: 3, clearedRowIndices: [17, 18, 19], combo: 2 });
    const meta = fx.triggerGameOverExplosion();

    assert.ok(meta.particlesSpawned > 0);
    assert.equal(meta.shockwaveSpawned, true);
    const stats = fx.getStats();
    assert.equal(stats.flashCount, 0);
    assert.equal(stats.textCount, 0);
    assert.equal(stats.particleCount, meta.particlesSpawned);
    assert.ok(stats.particleCount <= MAX_EFFECT_PARTICLES);

    const ctx = createMockCanvasContext();
    fx.render(ctx);
    assert.ok(ctx.ops.some((o) => o.op === 'arc'));

    // 自然消散后停止占用渲染开销
    for (let i = 0; i < 30; i += 1) {
      fx.update(100);
    }
    assert.equal(fx.getStats().hasActiveEffects, false);
    assert.equal(fx.update(16), false);
  });

  it('AC-05: prefers-reduced-motion 开启时 Game Over 不生成爆炸粒子与冲击波', () => {
    const fx = new LineClearEffectsEngine({
      reducedMotion: true,
      random: createDeterministicRng(0.42),
    });
    const meta = fx.triggerGameOverExplosion();
    assert.equal(meta.particlesSpawned, 0);
    assert.equal(meta.shockwaveSpawned, false);
    assert.equal(fx.getStats().hasActiveEffects, false);
  });
});

describe('GameOverEffectsController - 震动时序、0.8s 延迟结算与中途重开清理 (AC-01, AC-02, AC-04, AC-05)', () => {
  function createFakeClock() {
    let now = 0;
    let nextId = 1;
    const timers = new Map();
    return {
      setTimeout(fn, delay) {
        const id = nextId;
        nextId += 1;
        timers.set(id, { fn, runAt: now + delay });
        return id;
      },
      clearTimeout(id) {
        timers.delete(id);
      },
      advance(ms) {
        now += ms;
        const due = [...timers.entries()]
          .filter(([, t]) => t.runAt <= now)
          .sort((a, b) => a[1].runAt - b[1].runAt);
        for (const [id, timer] of due) {
          if (timers.has(id)) {
            timers.delete(id);
            timer.fn();
          }
        }
      },
      pendingCount() {
        return timers.size;
      },
    };
  }

  it('AC-01/AC-02: 结束瞬间触发震动，约 0.4s 震动复位，约 0.8s 显示结算信息', () => {
    const clock = createFakeClock();
    const snapshots = [];
    const ctrl = new GameOverEffectsController({
      shakeDurationMs: GAMEOVER_SHAKE_DURATION_MS,
      settlementDelayMs: GAMEOVER_SETTLEMENT_DELAY_MS,
      setTimeoutFn: clock.setTimeout,
      clearTimeoutFn: clock.clearTimeout,
      onStateChange: (s) => snapshots.push({ ...s }),
    });

    ctrl.trigger({ reducedMotion: false });
    assert.deepEqual(ctrl.getState(), { active: true, shaking: true, settled: false });

    clock.advance(GAMEOVER_SHAKE_DURATION_MS);
    assert.deepEqual(ctrl.getState(), { active: true, shaking: false, settled: false });

    clock.advance(GAMEOVER_SETTLEMENT_DELAY_MS - GAMEOVER_SHAKE_DURATION_MS);
    assert.deepEqual(ctrl.getState(), { active: true, shaking: false, settled: true });
    assert.equal(clock.pendingCount(), 0);
    assert.equal(snapshots.length, 3);
  });

  it('AC-04 (反例 1): 特效播放中途（0.3s）重开立即清空状态并取消 0.8s 计时器，后续不再误弹结算', () => {
    const clock = createFakeClock();
    const ctrl = new GameOverEffectsController({
      shakeDurationMs: GAMEOVER_SHAKE_DURATION_MS,
      settlementDelayMs: GAMEOVER_SETTLEMENT_DELAY_MS,
      setTimeoutFn: clock.setTimeout,
      clearTimeoutFn: clock.clearTimeout,
    });

    ctrl.trigger({ reducedMotion: false });
    clock.advance(300);
    assert.deepEqual(ctrl.getState(), { active: true, shaking: true, settled: false });

    // 中途重开
    ctrl.reset();
    assert.deepEqual(ctrl.getState(), { active: false, shaking: false, settled: false });
    assert.equal(clock.pendingCount(), 0);

    // 继续推进超过原 0.8s 到期时间，不得误弹出结算
    clock.advance(1000);
    assert.deepEqual(ctrl.getState(), { active: false, shaking: false, settled: false });

    // 连续第二次“结束 -> 重开”表现一致
    ctrl.trigger({ reducedMotion: false });
    assert.deepEqual(ctrl.getState(), { active: true, shaking: true, settled: false });
    clock.advance(GAMEOVER_SETTLEMENT_DELAY_MS);
    assert.deepEqual(ctrl.getState(), { active: true, shaking: false, settled: true });
    ctrl.reset();
    assert.deepEqual(ctrl.getState(), { active: false, shaking: false, settled: false });
  });

  it('AC-05: prefers-reduced-motion 开启时跳过屏幕震动，但仍正常展示 GAME OVER 与结算入口', () => {
    const clock = createFakeClock();
    const ctrl = new GameOverEffectsController({
      shakeDurationMs: GAMEOVER_SHAKE_DURATION_MS,
      settlementDelayMs: GAMEOVER_SETTLEMENT_DELAY_MS,
      setTimeoutFn: clock.setTimeout,
      clearTimeoutFn: clock.clearTimeout,
    });

    ctrl.trigger({ reducedMotion: true });
    assert.deepEqual(ctrl.getState(), { active: true, shaking: false, settled: false });

    clock.advance(GAMEOVER_SETTLEMENT_DELAY_MS);
    assert.deepEqual(ctrl.getState(), { active: true, shaking: false, settled: true });
  });

  it('INV-04: 震动播放中途动态开启 prefers-reduced-motion 立即停止震动并保持 0.8s 结算', () => {
    const clock = createFakeClock();
    const ctrl = new GameOverEffectsController({
      shakeDurationMs: GAMEOVER_SHAKE_DURATION_MS,
      settlementDelayMs: GAMEOVER_SETTLEMENT_DELAY_MS,
      setTimeoutFn: clock.setTimeout,
      clearTimeoutFn: clock.clearTimeout,
    });

    ctrl.trigger({ reducedMotion: false });
    assert.deepEqual(ctrl.getState(), { active: true, shaking: true, settled: false });
    assert.equal(clock.pendingCount(), 2);

    clock.advance(150);
    ctrl.setReducedMotion(true);
    assert.deepEqual(ctrl.getState(), { active: true, shaking: false, settled: false });
    assert.equal(clock.pendingCount(), 1);

    clock.advance(GAMEOVER_SETTLEMENT_DELAY_MS - 150);
    assert.deepEqual(ctrl.getState(), { active: true, shaking: false, settled: true });
    assert.equal(clock.pendingCount(), 0);
  });
});
