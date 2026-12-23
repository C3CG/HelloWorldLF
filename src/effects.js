import {
  BOARD_ROWS,
  MAX_EFFECT_PARTICLES,
  EFFECT_STAGE_PADDING,
  EFFECT_MAX_DELTA_MS,
  EFFECT_FLASH_DURATION_MS,
  EFFECT_REDUCED_FLASH_DURATION_MS,
  EFFECT_REDUCED_FLASH_ALPHA,
  EFFECT_TEXT_DURATION_MS,
  EFFECT_REDUCED_TEXT_DURATION_MS,
  EFFECT_COMBO_MAX_BONUS_BURSTS,
  EFFECT_COMBO_RADIUS_STEP,
  EFFECT_LINE_CLEAR_LABELS,
  EFFECT_FIREWORK_TIERS,
} from './constants.js';

const PARTICLE_GRAVITY = 210;
const PARTICLE_DRAG = 0.965;

function clamp(val, min, max) {
  return Math.min(Math.max(val, min), max);
}

export class LineClearEffectsEngine {
  constructor({
    boardWidth = 280,
    boardHeight = 560,
    padding = EFFECT_STAGE_PADDING,
    maxParticles = MAX_EFFECT_PARTICLES,
    reducedMotion = false,
    random = Math.random,
  } = {}) {
    this.boardWidth = boardWidth;
    this.boardHeight = boardHeight;
    this.padding = padding;
    this.canvasWidth = boardWidth + padding * 2;
    this.canvasHeight = boardHeight + padding * 2;
    this.cellHeight = boardHeight / BOARD_ROWS;
    this.maxParticles = Math.max(0, Math.floor(maxParticles));
    this.reducedMotion = Boolean(reducedMotion);
    this._random = typeof random === 'function' ? random : Math.random;

    this._particles = [];
    this._flashes = [];
    this._texts = [];
    this._dirty = false;
  }

  _rand() {
    const raw = this._random();
    return Number.isFinite(raw) ? clamp(raw, 0, 0.9999999999) : 0;
  }

  setReducedMotion(enabled) {
    const next = Boolean(enabled);
    if (this.reducedMotion === next) {
      return;
    }
    this.reducedMotion = next;
    if (next && this._particles.length > 0) {
      this._particles.length = 0;
      this._dirty = true;
    }
  }

  triggerLineClear({ clearedLines = 0, clearedRowIndices = [], combo = 0 } = {}) {
    if (!Number.isInteger(clearedLines) || clearedLines <= 0) {
      return {
        bursts: 0,
        radiusScale: 0,
        particlesSpawned: 0,
        flashCount: 0,
        textSpawned: false,
      };
    }

    const tierKey = clamp(clearedLines, 1, 4);
    const tier = EFFECT_FIREWORK_TIERS[tierKey];
    const validRows = Array.isArray(clearedRowIndices)
      ? clearedRowIndices.filter((r) => Number.isInteger(r) && r >= 0 && r < BOARD_ROWS)
      : [];

    // 1. Brief row highlight flashes
    const flashDuration = this.reducedMotion
      ? EFFECT_REDUCED_FLASH_DURATION_MS
      : EFFECT_FLASH_DURATION_MS;
    const flashAlpha = this.reducedMotion
      ? EFFECT_REDUCED_FLASH_ALPHA
      : tierKey >= 4
        ? 0.85
        : 0.72;
    const flashColor = tierKey >= 4 ? '#fef08a' : '#e0f2fe';

    for (const row of validRows) {
      this._flashes.push({
        row,
        ageMs: 0,
        durationMs: flashDuration,
        maxAlpha: flashAlpha,
        color: flashColor,
      });
    }

    // 2. Lightweight floating text near cleared rows (away from top spawn zone)
    const avgRow =
      validRows.length > 0
        ? validRows.reduce((sum, r) => sum + r, 0) / validRows.length
        : BOARD_ROWS - 2;
    const anchorY = clamp(
      this.padding + (avgRow + 0.5) * this.cellHeight - 10,
      this.padding + 88,
      this.padding + this.boardHeight - 30
    );

    this._texts.push({
      x: this.padding + this.boardWidth / 2,
      y: anchorY,
      label: EFFECT_LINE_CLEAR_LABELS[tierKey],
      subLabel: combo >= 2 ? `COMBO x${combo}` : null,
      ageMs: 0,
      durationMs: this.reducedMotion ? EFFECT_REDUCED_TEXT_DURATION_MS : EFFECT_TEXT_DURATION_MS,
      driftY: this.reducedMotion ? 0 : -26,
      color: tierKey >= 4 ? '#facc15' : '#e0f2fe',
      isTetris: tierKey >= 4,
      maxAlpha: this.reducedMotion ? 0.78 : 0.92,
    });

    // 3. Firework particle bursts (skipped when reducedMotion is active)
    let totalBursts = 0;
    let radiusScale = 0;
    let particlesSpawned = 0;

    if (!this.reducedMotion && this.maxParticles > 0) {
      const comboBonusSteps =
        combo >= 2 ? Math.min(combo - 1, EFFECT_COMBO_MAX_BONUS_BURSTS) : 0;
      totalBursts = tier.bursts + comboBonusSteps;
      radiusScale = tier.radiusScale + comboBonusSteps * EFFECT_COMBO_RADIUS_STEP;

      const minX = this.padding - 12;
      const maxX = this.padding + this.boardWidth + 12;
      const centerY = clamp(
        this.padding + (avgRow + 0.5) * this.cellHeight,
        this.padding + 96,
        this.padding + this.boardHeight - 16
      );
      const verticalSpread = tierKey >= 4 ? 130 : 72;

      for (let b = 0; b < totalBursts; b += 1) {
        const ratio = totalBursts > 1 ? b / (totalBursts - 1) : 0.5;
        const cx = minX + (maxX - minX) * clamp(ratio + (this._rand() - 0.5) * 0.22, 0, 1);
        const cy = clamp(
          centerY + (this._rand() - 0.5) * verticalSpread,
          this.padding + 72,
          this.padding + this.boardHeight + 10
        );

        const outerColor = tier.palette[Math.floor(this._rand() * tier.palette.length)];
        const innerColor =
          tier.palette[Math.floor(this._rand() * tier.palette.length)] || outerColor;
        const count = tier.particlesPerBurst;

        for (let p = 0; p < count; p += 1) {
          const isInnerRing = tier.multiRing && p % 3 === 0;
          const angle = ((Math.PI * 2 * p) / count) + (this._rand() - 0.5) * 0.28;
          const baseSpeed = isInnerRing ? 62 + this._rand() * 34 : 96 + this._rand() * 68;
          const speed = baseSpeed * radiusScale;
          const radius = 1.8 + this._rand() * 1.6; // 1.8 - 3.4 px
          const initialAlpha = 0.72 + this._rand() * 0.16; // <= 0.88
          const durationMs = (tierKey >= 4 ? 640 : 520) + this._rand() * 240;

          this._particles.push({
            x: cx,
            y: cy,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed - 22,
            radius,
            color: isInnerRing ? innerColor : outerColor,
            initialAlpha,
            ageMs: 0,
            durationMs,
          });
          particlesSpawned += 1;
        }
      }

      if (this._particles.length > this.maxParticles) {
        this._particles.splice(0, this._particles.length - this.maxParticles);
      }
    }

    this._dirty = true;
    return {
      bursts: totalBursts,
      radiusScale,
      particlesSpawned,
      flashCount: validRows.length,
      textSpawned: true,
    };
  }

  hasActiveEffects() {
    return (
      this._particles.length > 0 ||
      this._flashes.length > 0 ||
      this._texts.length > 0
    );
  }

  update(deltaMs) {
    if (!Number.isFinite(deltaMs) || deltaMs <= 0) {
      return this.hasActiveEffects() || this._dirty;
    }

    const hadActive = this.hasActiveEffects();
    const dt = Math.min(deltaMs, EFFECT_MAX_DELTA_MS);
    const dtSec = dt / 1000;
    const frameDrag = Math.pow(PARTICLE_DRAG, dt / 16.67);

    if (this._particles.length > 0) {
      let writeIdx = 0;
      for (let i = 0; i < this._particles.length; i += 1) {
        const p = this._particles[i];
        p.ageMs += dt;
        if (p.ageMs >= p.durationMs) continue;
        p.vx *= frameDrag;
        p.vy = p.vy * frameDrag + PARTICLE_GRAVITY * dtSec;
        p.x += p.vx * dtSec;
        p.y += p.vy * dtSec;
        this._particles[writeIdx] = p;
        writeIdx += 1;
      }
      this._particles.length = writeIdx;
    }

    if (this._flashes.length > 0) {
      let writeIdx = 0;
      for (let i = 0; i < this._flashes.length; i += 1) {
        const f = this._flashes[i];
        f.ageMs += dt;
        if (f.ageMs >= f.durationMs) continue;
        this._flashes[writeIdx] = f;
        writeIdx += 1;
      }
      this._flashes.length = writeIdx;
    }

    if (this._texts.length > 0) {
      let writeIdx = 0;
      for (let i = 0; i < this._texts.length; i += 1) {
        const t = this._texts[i];
        t.ageMs += dt;
        if (t.ageMs >= t.durationMs) continue;
        this._texts[writeIdx] = t;
        writeIdx += 1;
      }
      this._texts.length = writeIdx;
    }

    const stillActive = this.hasActiveEffects();
    const needsRender = stillActive || hadActive || this._dirty;
    this._dirty = false;
    return needsRender;
  }

  render(ctx) {
    if (!ctx) return;
    ctx.clearRect(0, 0, this.canvasWidth, this.canvasHeight);

    if (!this.hasActiveEffects()) {
      return;
    }

    // 1. Row highlight flashes
    if (this._flashes.length > 0) {
      ctx.save();
      for (let i = 0; i < this._flashes.length; i += 1) {
        const f = this._flashes[i];
        const progress = clamp(f.ageMs / f.durationMs, 0, 1);
        const alpha = f.maxAlpha * (1 - progress) * (1 - progress);
        ctx.globalAlpha = alpha;
        ctx.fillStyle = f.color;
        ctx.fillRect(
          this.padding,
          this.padding + f.row * this.cellHeight,
          this.boardWidth,
          this.cellHeight
        );
      }
      ctx.restore();
    }

    // 2. Firework particles
    if (this._particles.length > 0) {
      ctx.save();
      for (let i = 0; i < this._particles.length; i += 1) {
        const p = this._particles[i];
        const progress = clamp(p.ageMs / p.durationMs, 0, 1);
        const alpha = p.initialAlpha * Math.pow(1 - progress, 1.35);
        if (alpha <= 0.01) continue;
        ctx.globalAlpha = alpha;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // 3. Lightweight floating texts
    if (this._texts.length > 0) {
      ctx.save();
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      for (let i = 0; i < this._texts.length; i += 1) {
        const t = this._texts[i];
        const progress = clamp(t.ageMs / t.durationMs, 0, 1);
        const alpha = t.maxAlpha * (1 - Math.pow(progress, 1.6));
        const y = t.y + t.driftY * progress;

        ctx.globalAlpha = alpha;
        ctx.font = t.isTetris
          ? '800 22px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif'
          : '700 17px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
        ctx.lineWidth = 3.5;
        ctx.strokeStyle = 'rgba(9, 14, 26, 0.82)';
        ctx.strokeText(t.label, t.x, y);
        ctx.fillStyle = t.color;
        ctx.fillText(t.label, t.x, y);

        if (t.subLabel) {
          ctx.font = '700 12px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
          ctx.lineWidth = 3;
          ctx.strokeText(t.subLabel, t.x, y + 18);
          ctx.fillStyle = '#38bdf8';
          ctx.fillText(t.subLabel, t.x, y + 18);
        }
      }
      ctx.restore();
    }
  }

  clear() {
    this._particles.length = 0;
    this._flashes.length = 0;
    this._texts.length = 0;
    this._dirty = false;
  }

  getStats() {
    return {
      particleCount: this._particles.length,
      flashCount: this._flashes.length,
      textCount: this._texts.length,
      hasActiveEffects: this.hasActiveEffects(),
    };
  }
}
