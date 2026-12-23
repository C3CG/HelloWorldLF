import {
  DEFAULT_AUDIO_PREFS,
  MOVE_SOUND_THROTTLE_MS,
} from './constants.js';

const LEVEL_UP_NOTES = Object.freeze([440, 554, 659, 880]);
const LINE_CLEAR_NOTES = Object.freeze([523, 659]);
const TETRIS_CLEAR_NOTES = Object.freeze([523, 659, 784, 1047]);
const GAME_OVER_NOTES = Object.freeze([392, 349, 311, 261]);

function clampVolume(value) {
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    return DEFAULT_AUDIO_PREFS.volume;
  }
  return Math.min(1, Math.max(0, value));
}

function defaultAudioContextFactory() {
  const Ctor = globalThis.AudioContext || globalThis.webkitAudioContext;
  if (typeof Ctor !== 'function') {
    return null;
  }
  return new Ctor();
}

export class SoundEngine {
  constructor({
    muted = DEFAULT_AUDIO_PREFS.muted,
    volume = DEFAULT_AUDIO_PREFS.volume,
    moveThrottleMs = MOVE_SOUND_THROTTLE_MS,
    audioContextFactory = defaultAudioContextFactory,
    now = () => Date.now(),
  } = {}) {
    this._muted = typeof muted === 'boolean' ? muted : DEFAULT_AUDIO_PREFS.muted;
    this._volume = clampVolume(volume);
    this._moveThrottleMs = moveThrottleMs;
    this._audioContextFactory = audioContextFactory;
    this._now = now;

    this._ctx = null;
    this._masterGain = null;
    this._disabled = false;
    this._lastMoveAt = null;
  }

  _effectiveGain() {
    return this._muted || this._volume <= 0 ? 0 : this._volume;
  }

  _syncMasterGain() {
    if (this._masterGain && this._masterGain.gain) {
      this._masterGain.gain.value = this._effectiveGain();
    }
  }

  _ensureContext() {
    if (this._ctx) {
      return this._ctx;
    }
    if (this._disabled) {
      return null;
    }
    try {
      const ctx = this._audioContextFactory();
      if (!ctx || typeof ctx.createGain !== 'function' || typeof ctx.createOscillator !== 'function') {
        this._disabled = true;
        return null;
      }
      const masterGain = ctx.createGain();
      masterGain.gain.value = this._effectiveGain();
      masterGain.connect(ctx.destination);
      this._ctx = ctx;
      this._masterGain = masterGain;
      return ctx;
    } catch {
      this._disabled = true;
      this._ctx = null;
      this._masterGain = null;
      return null;
    }
  }

  _resumeIfSuspended(ctx) {
    if (ctx.state === 'suspended' && typeof ctx.resume === 'function') {
      try {
        Promise.resolve(ctx.resume()).catch(() => {});
      } catch {
        // Ignore resume errors on restricted autoplay environments.
      }
    }
  }

  unlock() {
    const ctx = this._ensureContext();
    if (!ctx) {
      return false;
    }
    this._resumeIfSuspended(ctx);
    return true;
  }

  setMuted(muted) {
    this._muted = Boolean(muted);
    this._syncMasterGain();
    return this.getState();
  }

  toggleMute() {
    return this.setMuted(!this._muted);
  }

  setVolume(volume) {
    if (typeof volume === 'number' && Number.isFinite(volume)) {
      this._volume = Math.min(1, Math.max(0, volume));
      this._syncMasterGain();
    }
    return this.getState();
  }

  getState() {
    return {
      muted: this._muted,
      volume: this._volume,
    };
  }

  _scheduleTone(ctx, { type, startFreq, endFreq = startFreq, startTime, durationSec, peakGain }) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(startFreq, startTime);
    if (endFreq !== startFreq) {
      osc.frequency.exponentialRampToValueAtTime(endFreq, startTime + durationSec);
    }

    const safePeak = Math.max(0.001, peakGain);
    gain.gain.setValueAtTime(safePeak, startTime);
    gain.gain.exponentialRampToValueAtTime(0.001, startTime + durationSec);

    osc.connect(gain);
    gain.connect(this._masterGain);

    osc.start(startTime);
    osc.stop(startTime + durationSec);
  }

  _scheduleSequence(ctx, { type, notes, startTime, stepSec, peakGain }) {
    for (let i = 0; i < notes.length; i += 1) {
      this._scheduleTone(ctx, {
        type,
        startFreq: notes[i],
        startTime: startTime + i * stepSec,
        durationSec: stepSec,
        peakGain,
      });
    }
  }

  play(eventName, options = {}) {
    // INV-1: muted or volume <= 0 must not create oscillators
    if (this._muted || this._volume <= 0) {
      this._syncMasterGain();
      return false;
    }

    // INV-2: throttle move sound only
    if (eventName === 'move') {
      const nowMs = this._now();
      if (this._lastMoveAt !== null && nowMs - this._lastMoveAt < this._moveThrottleMs) {
        return false;
      }
      this._lastMoveAt = nowMs;
    }

    const ctx = this._ensureContext();
    if (!ctx) {
      return false;
    }
    this._resumeIfSuspended(ctx);

    const delaySec = Math.max(0, Number(options.delayMs || 0) / 1000);
    const baseTime = Number.isFinite(ctx.currentTime) ? ctx.currentTime : 0;
    const startTime = baseTime + delaySec;

    try {
      switch (eventName) {
        case 'move':
          this._scheduleTone(ctx, {
            type: 'square',
            startFreq: 260,
            endFreq: 300,
            startTime,
            durationSec: 0.035,
            peakGain: 0.18,
          });
          return true;

        case 'rotate':
          this._scheduleTone(ctx, {
            type: 'square',
            startFreq: 420,
            endFreq: 580,
            startTime,
            durationSec: 0.045,
            peakGain: 0.22,
          });
          return true;

        case 'lock':
          this._scheduleTone(ctx, {
            type: 'triangle',
            startFreq: 180,
            endFreq: 110,
            startTime,
            durationSec: 0.06,
            peakGain: 0.28,
          });
          return true;

        case 'hardDrop':
          this._scheduleTone(ctx, {
            type: 'square',
            startFreq: 160,
            endFreq: 75,
            startTime,
            durationSec: 0.085,
            peakGain: 0.35,
          });
          return true;

        case 'lineClear':
          this._scheduleSequence(ctx, {
            type: 'square',
            notes: LINE_CLEAR_NOTES,
            startTime,
            stepSec: 0.075,
            peakGain: 0.26,
          });
          return true;

        case 'tetrisClear':
          this._scheduleSequence(ctx, {
            type: 'square',
            notes: TETRIS_CLEAR_NOTES,
            startTime,
            stepSec: 0.08,
            peakGain: 0.3,
          });
          return true;

        case 'levelUp':
          this._scheduleSequence(ctx, {
            type: 'triangle',
            notes: LEVEL_UP_NOTES,
            startTime,
            stepSec: 0.085,
            peakGain: 0.22,
          });
          this._scheduleSequence(ctx, {
            type: 'square',
            notes: LEVEL_UP_NOTES,
            startTime,
            stepSec: 0.085,
            peakGain: 0.16,
          });
          return true;

        case 'gameOver':
          this._scheduleSequence(ctx, {
            type: 'square',
            notes: GAME_OVER_NOTES,
            startTime,
            stepSec: 0.12,
            peakGain: 0.28,
          });
          return true;

        default:
          return false;
      }
    } catch {
      return false;
    }
  }
}
