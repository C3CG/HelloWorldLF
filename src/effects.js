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
  EFFECT_THUMBS_UP_DURATION_MS,
  EFFECT_REDUCED_THUMBS_UP_DURATION_MS,
  EFFECT_THUMBS_UP_ICON,
  EFFECT_COMBO_MAX_BONUS_BURSTS,
  EFFECT_COMBO_RADIUS_STEP,
  EFFECT_LINE_CLEAR_LABELS,
  EFFECT_FIREWORK_TIERS,
  GAMEOVER_SETTLEMENT_DELAY_MS,
  GAMEOVER_SHAKE_DURATION_MS,
  GAMEOVER_EXPLOSION_PARTICLES,
  GAMEOVER_SHOCKWAVE_DURATION_MS,
  GAMEOVER_EXPLOSION_PALETTE,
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
    this._thumbsUps = [];
    this._shockwaves = [];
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
    if (next && (this._particles.length > 0 || this._shockwaves.length > 0)) {
      this._particles.length = 0;
      this._shockwaves.length = 0;
      this._dirty = true;
    }
  }

  triggerLineClear({
    clearedLines = 0,
    clearedRowIndices = [],
    combo = 0,
    lineClearScore = 0,
  } = {}) {
    if (!Number.isInteger(clearedLines) || clearedLines <= 0) {
      return {
        bursts: 0,
        radiusScale: 0,
        particlesSpawned: 0,
        flashCount: 0,
        textSpawned: false,
        thumbsUpSpawned: false,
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

    const tierLabel = EFFECT_LINE_CLEAR_LABELS[tierKey];
    const label =
      Number.isInteger(lineClearScore) && lineClearScore > 0
        ? `${tierLabel} +${lineClearScore}`
        : tierLabel;

    this._texts.push({
      x: this.padding + this.boardWidth / 2,
      y: anchorY,
      label,
      subLabel: combo >= 2 ? `COMBO x${combo}` : null,
      ageMs: 0,
      durationMs: this.reducedMotion ? EFFECT_REDUCED_TEXT_DURATION_MS : EFFECT_TEXT_DURATION_MS,
      driftY: this.reducedMotion ? 0 : -26,
      color: tierKey >= 4 ? '#facc15' : '#e0f2fe',
      isTetris: tierKey >= 4,
      maxAlpha: this.reducedMotion ? 0.78 : 0.92,
    });

    // 2.5. Thumbs-up reaction badge above the cleared rows
    const thumbsUpY = clamp(
      anchorY - (tierKey >= 4 ? 34 : 28),
      this.padding + 64,
      this.padding + this.boardHeight - 54
    );
    this._thumbsUps.push({
      x: this.padding + this.boardWidth / 2,
      y: thumbsUpY,
      icon: EFFECT_THUMBS_UP_ICON,
      ageMs: 0,
      durationMs: this.reducedMotion
        ? EFFECT_REDUCED_THUMBS_UP_DURATION_MS
        : EFFECT_THUMBS_UP_DURATION_MS,
      driftY: this.reducedMotion ? 0 : -34,
      baseSize: tierKey >= 4 ? 30 : 24,
      maxAlpha: this.reducedMotion ? 0.8 : 0.96,
      reducedMotion: this.reducedMotion,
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
      thumbsUpSpawned: true,
    };
  }

  triggerGameOverExplosion() {
    this.clear();

    if (this.reducedMotion || this.maxParticles <= 0) {
      this._dirty = true;
      return {
        particlesSpawned: 0,
        shockwaveSpawned: false,
      };
    }

    const cx = this.padding + this.boardWidth / 2;
    const cy = this.padding + this.boardHeight / 2;
    const count = Math.min(GAMEOVER_EXPLOSION_PARTICLES, this.maxParticles);
    const palette = GAMEOVER_EXPLOSION_PALETTE;

    for (let i = 0; i < count; i += 1) {
      const ring = i % 3; // 0: outer sparks, 1: mid burst, 2: core embers
      const angle = ((Math.PI * 2 * i) / count) + (this._rand() - 0.5) * 0.24;
      const baseSpeed =
        ring === 0
          ? 210 + this._rand() * 120
          : ring === 1
            ? 130 + this._rand() * 90
            : 65 + this._rand() * 65;
      const radius = ring === 2 ? 2.8 + this._rand() * 2.0 : 2.0 + this._rand() * 1.8;
      const initialAlpha = 0.84 + this._rand() * 0.16;
      const durationMs = 680 + this._rand() * 440;
      const color = palette[Math.floor(this._rand() * palette.length)];

      this._particles.push({
        x: cx,
        y: cy,
        vx: Math.cos(angle) * baseSpeed,
        vy: Math.sin(angle) * baseSpeed - 16,
        radius,
        color,
        initialAlpha,
        ageMs: 0,
        durationMs,
      });
    }

    this._shockwaves.push({
      x: cx,
      y: cy,
      startRadius: 12,
      endRadius: Math.max(this.boardWidth, this.boardHeight) * 0.48,
      ageMs: 0,
      durationMs: GAMEOVER_SHOCKWAVE_DURATION_MS,
      color: '#fb7185',
    });

    if (this._particles.length > this.maxParticles) {
      this._particles.splice(0, this._particles.length - this.maxParticles);
    }

    this._dirty = true;
    return {
      particlesSpawned: count,
      shockwaveSpawned: true,
    };
  }

  hasActiveEffects() {
    return (
      this._particles.length > 0 ||
      this._flashes.length > 0 ||
      this._texts.length > 0 ||
      this._thumbsUps.length > 0 ||
      this._shockwaves.length > 0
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

    if (this._thumbsUps.length > 0) {
      let writeIdx = 0;
      for (let i = 0; i < this._thumbsUps.length; i += 1) {
        const item = this._thumbsUps[i];
        item.ageMs += dt;
        if (item.ageMs >= item.durationMs) continue;
        this._thumbsUps[writeIdx] = item;
        writeIdx += 1;
      }
      this._thumbsUps.length = writeIdx;
    }

    if (this._shockwaves.length > 0) {
      let writeIdx = 0;
      for (let i = 0; i < this._shockwaves.length; i += 1) {
        const sw = this._shockwaves[i];
        sw.ageMs += dt;
        if (sw.ageMs >= sw.durationMs) continue;
        this._shockwaves[writeIdx] = sw;
        writeIdx += 1;
      }
      this._shockwaves.length = writeIdx;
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

    // 2. Shockwave rings (Game Over radial pulse)
    if (this._shockwaves.length > 0 && typeof ctx.stroke === 'function') {
      ctx.save();
      for (let i = 0; i < this._shockwaves.length; i += 1) {
        const sw = this._shockwaves[i];
        const progress = clamp(sw.ageMs / sw.durationMs, 0, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        const radius = sw.startRadius + (sw.endRadius - sw.startRadius) * eased;
        const alpha = 0.75 * Math.pow(1 - progress, 1.5);
        if (alpha <= 0.01) continue;
        ctx.globalAlpha = alpha;
        ctx.strokeStyle = sw.color;
        ctx.lineWidth = Math.max(1, 5 * (1 - progress));
        ctx.beginPath();
        ctx.arc(sw.x, sw.y, radius, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    }

    // 3. Firework & explosion particles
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

    // 4. Thumbs-up reaction badges
    if (this._thumbsUps.length > 0) {
      ctx.save();
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      for (let i = 0; i < this._thumbsUps.length; i += 1) {
        const item = this._thumbsUps[i];
        const progress = clamp(item.ageMs / item.durationMs, 0, 1);
        const alpha = item.maxAlpha * (1 - Math.pow(progress, 1.5));
        if (alpha <= 0.01) continue;
        const popScale = item.reducedMotion
          ? 1
          : progress < 0.2
            ? 0.75 + (progress / 0.2) * 0.45
            : 1.2 - Math.min((progress - 0.2) / 0.25, 1) * 0.2;
        const fontSize = Math.round(item.baseSize * popScale);
        const y = item.y + item.driftY * progress;

        ctx.globalAlpha = alpha;
        ctx.font = `700 ${fontSize}px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`;
        ctx.fillStyle = '#facc15';
        ctx.fillText(item.icon, item.x, y);
      }
      ctx.restore();
    }
  }

  clear() {
    this._particles.length = 0;
    this._flashes.length = 0;
    this._texts.length = 0;
    this._thumbsUps.length = 0;
    this._shockwaves.length = 0;
    this._dirty = false;
  }

  getStats() {
    return {
      particleCount: this._particles.length,
      flashCount: this._flashes.length,
      textCount: this._texts.length,
      thumbsUpCount: this._thumbsUps.length,
      hasActiveEffects: this.hasActiveEffects(),
    };
  }
}

export class GameOverEffectsController {
  constructor({
    shakeDurationMs = GAMEOVER_SHAKE_DURATION_MS,
    settlementDelayMs = GAMEOVER_SETTLEMENT_DELAY_MS,
    setTimeoutFn = globalThis.setTimeout.bind(globalThis),
    clearTimeoutFn = globalThis.clearTimeout.bind(globalThis),
    onStateChange = null,
  } = {}) {
    this.shakeDurationMs = Math.max(0, shakeDurationMs);
    this.settlementDelayMs = Math.max(0, settlementDelayMs);
    this._setTimeout = setTimeoutFn;
    this._clearTimeout = clearTimeoutFn;
    this._onStateChange = typeof onStateChange === 'function' ? onStateChange : null;

    this._active = false;
    this._shaking = false;
    this._settled = false;
    this._shakeTimerId = null;
    this._settlementTimerId = null;
  }

  _clearTimers() {
    if (this._shakeTimerId !== null) {
      this._clearTimeout(this._shakeTimerId);
      this._shakeTimerId = null;
    }
    if (this._settlementTimerId !== null) {
      this._clearTimeout(this._settlementTimerId);
      this._settlementTimerId = null;
    }
  }

  _emit() {
    if (this._onStateChange) {
      this._onStateChange(this.getState());
    }
  }

  trigger({ reducedMotion = false } = {}) {
    this._clearTimers();
    this._active = true;
    this._shaking = !reducedMotion && this.shakeDurationMs > 0;
    this._settled = false;
    this._emit();

    if (this._shaking) {
      this._shakeTimerId = this._setTimeout(() => {
        this._shakeTimerId = null;
        if (!this._active) return;
        this._shaking = false;
        this._emit();
      }, this.shakeDurationMs);
    }

    this._settlementTimerId = this._setTimeout(() => {
      this._settlementTimerId = null;
      if (!this._active) return;
      this._settled = true;
      this._emit();
    }, this.settlementDelayMs);
  }

  setReducedMotion(enabled) {
    if (enabled && this._shaking) {
      if (this._shakeTimerId !== null) {
        this._clearTimeout(this._shakeTimerId);
        this._shakeTimerId = null;
      }
      this._shaking = false;
      this._emit();
    }
  }

  reset() {
    this._clearTimers();
    const changed = this._active || this._shaking || this._settled;
    this._active = false;
    this._shaking = false;
    this._settled = false;
    if (changed) {
      this._emit();
    }
  }

  getState() {
    return {
      active: this._active,
      shaking: this._shaking,
      settled: this._settled,
    };
  }
}
