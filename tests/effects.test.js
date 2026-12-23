import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import {
  GAME_STATES,
  MAX_EFFECT_PARTICLES,
  EFFECT_STAGE_PADDING,
  EFFECT_FIREWORK_TIERS,
} from '../src/constants.js';
import { LineClearEffectsEngine } from '../src/effects.js';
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
    fx.triggerLineClear({ clearedLines: 4, clearedRowIndices: [16, 17, 18, 19], combo: 3 });

    const stats = fx.getStats();
    assert.equal(stats.flashCount, 4);
    assert.equal(stats.textCount, 1);
    assert.equal(stats.hasActiveEffects, true);

    const ctx = createMockCanvasContext();
    fx.render(ctx);

    const textOps = ctx.ops.filter((o) => o.op === 'fillText');
    assert.ok(textOps.some((o) => o.text === 'TETRIS!'));
    assert.ok(textOps.some((o) => o.text === 'COMBO x3'));
    assert.ok(ctx.ops.some((o) => o.op === 'fillRect'));
    assert.ok(ctx.ops.some((o) => o.op === 'arc'));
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

    const meta = fx.triggerLineClear({ clearedLines: 4, clearedRowIndices: [16, 17, 18, 19], combo: 2 });
    const stats = fx.getStats();

    assert.equal(meta.bursts, 0);
    assert.equal(stats.particleCount, 0);
    assert.equal(stats.flashCount, 4);
    assert.equal(stats.textCount, 1);

    const ctx = createMockCanvasContext();
    fx.render(ctx);
    assert.equal(ctx.ops.some((o) => o.op === 'arc'), false);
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

  it('P1-02: dispatchLockEffects 在进入 GAMEOVER 时仅清屏不触发新烟花', () => {
    const fx = new LineClearEffectsEngine({ random: createDeterministicRng(0.3) });
    fx.triggerLineClear({ clearedLines: 2, clearedRowIndices: [18, 19], combo: 1 });
    assert.ok(fx.getStats().hasActiveEffects);

    let clearedCallbackCount = 0;
    dispatchLockEffects(
      fx,
      { locked: true, clearedLines: 4, clearedRowIndices: [16, 17, 18, 19], combo: 2 },
      { nextStatus: GAME_STATES.GAMEOVER },
      () => {
        clearedCallbackCount += 1;
      }
    );

    assert.equal(clearedCallbackCount, 1);
    assert.equal(fx.getStats().hasActiveEffects, false);
    assert.equal(fx.getStats().particleCount, 0);
  });
});
