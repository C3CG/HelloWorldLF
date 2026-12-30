import {
  BGM_LOOKAHEAD_SEC,
  BGM_MELODY,
  BGM_PEAK_GAIN,
  BGM_STEP_SEC,
  BGM_TIMER_MS,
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
    setTimeoutFn = globalThis.setTimeout.bind(globalThis),
    clearTimeoutFn = globalThis.clearTimeout.bind(globalThis),
  } = {}) {
    this._muted = typeof muted === 'boolean' ? muted : DEFAULT_AUDIO_PREFS.muted;
    this._volume = clampVolume(volume);
    this._moveThrottleMs = moveThrottleMs;
    this._audioContextFactory = audioContextFactory;
    this._now = now;
    this._setTimeout = setTimeoutFn;
    this._clearTimeout = clearTimeoutFn;

    this._ctx = null;
    this._masterGain = null;
    this._disabled = false;
    this._lastMoveAt = null;

    this._bgmMode = 'stopped';
    this._bgmNoteIndex = 0;
    this._bgmScheduleIndex = 0;
    this._bgmNextStartTime = 0;
    this._bgmVoices = [];
    this._bgmTimerId = null;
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
    const wasSilent = this._isSilent();
    this._muted = Boolean(muted);
    this._syncMasterGain();
    this._applyBgmGainTransition(wasSilent);
    return this.getState();
  }

  toggleMute() {
    return this.setMuted(!this._muted);
  }

  setVolume(volume) {
    const wasSilent = this._isSilent();
    if (typeof volume === 'number' && Number.isFinite(volume)) {
      this._volume = Math.min(1, Math.max(0, volume));
      this._syncMasterGain();
      this._applyBgmGainTransition(wasSilent);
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
    return osc;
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

  getBgmState() {
    this._advanceBgmNoteIndex();
    return {
      mode: this._bgmMode,
      noteIndex: this._bgmNoteIndex,
    };
  }

  startBgm() {
    if (this._bgmMode === 'playing') {
      return true;
    }
    if (this._bgmMode === 'paused') {
      return false;
    }

    const ctx = this._ensureContext();
    if (!ctx) {
      return false;
    }
    this._resumeIfSuspended(ctx);

    this._bgmMode = 'playing';
    this._bgmNoteIndex = 0;
    this._bgmScheduleIndex = 0;
    this._bgmNextStartTime = this._audioNow(ctx);
    this._startBgmLoopIfAudible();
    return true;
  }

  pauseBgm() {
    if (this._bgmMode !== 'playing') {
      return this._bgmMode === 'paused';
    }
    this._freezeBgmNoteIndex();
    this._haltBgmVoices();
    this._bgmMode = 'paused';
    this._bgmScheduleIndex = this._bgmNoteIndex;
    return true;
  }

  resumeBgm() {
    if (this._bgmMode !== 'paused') {
      return false;
    }
    const ctx = this._ensureContext();
    if (!ctx) {
      return false;
    }
    this._resumeIfSuspended(ctx);

    this._bgmMode = 'playing';
    this._bgmScheduleIndex = this._bgmNoteIndex;
    this._bgmNextStartTime = this._audioNow(ctx);
    this._startBgmLoopIfAudible();
    return true;
  }

  stopBgm() {
    this._haltBgmVoices();
    this._bgmMode = 'stopped';
    this._bgmNoteIndex = 0;
    this._bgmScheduleIndex = 0;
    this._bgmNextStartTime = 0;
    return true;
  }

  _isSilent() {
    return this._muted || this._volume <= 0;
  }

  _canEmitBgm() {
    return this._bgmMode === 'playing' && !this._isSilent() && Boolean(this._ctx);
  }

  _audioNow(ctx) {
    return Number.isFinite(ctx.currentTime) ? ctx.currentTime : 0;
  }

  _startBgmLoopIfAudible() {
    if (!this._canEmitBgm()) {
      return;
    }
    this._pumpBgm();
    this._armBgmTimer();
  }

  _applyBgmGainTransition(wasSilent) {
    const silent = this._isSilent();
    if (!wasSilent && silent) {
      if (this._bgmMode === 'playing' || this._bgmMode === 'paused') {
        this._freezeBgmNoteIndex();
        this._haltBgmVoices();
        this._bgmScheduleIndex = this._bgmNoteIndex;
      }
      return;
    }
    if (wasSilent && !silent && this._bgmMode === 'playing') {
      const ctx = this._ensureContext();
      if (!ctx) {
        return;
      }
      this._resumeIfSuspended(ctx);
      this._bgmScheduleIndex = this._bgmNoteIndex;
      this._bgmNextStartTime = this._audioNow(ctx);
      this._startBgmLoopIfAudible();
    }
  }

  _pumpBgm() {
    if (!this._canEmitBgm()) {
      return;
    }
    const ctx = this._ctx;
    const now = this._audioNow(ctx);
    this._bgmVoices = this._bgmVoices.filter(
      (voice) => voice.startTime + BGM_STEP_SEC > now
    );
    if (this._bgmNextStartTime < now) {
      this._bgmNextStartTime = now;
    }
    const horizon = now + BGM_LOOKAHEAD_SEC;
    while (this._bgmNextStartTime < horizon) {
      const noteIndex = this._bgmScheduleIndex % BGM_MELODY.length;
      this._scheduleBgmNote(ctx, noteIndex, this._bgmNextStartTime);
      this._bgmScheduleIndex += 1;
      this._bgmNextStartTime += BGM_STEP_SEC;
    }
    this._advanceBgmNoteIndex();
  }

  _advanceBgmNoteIndex() {
    if (this._bgmMode !== 'playing' || this._isSilent() || !this._ctx) {
      return;
    }
    const now = this._audioNow(this._ctx);
    let latestStarted = null;
    for (const voice of this._bgmVoices) {
      if (voice.startTime <= now && (!latestStarted || voice.startTime >= latestStarted.startTime)) {
        latestStarted = voice;
      }
    }
    if (latestStarted) {
      this._bgmNoteIndex = (latestStarted.noteIndex + 1) % BGM_MELODY.length;
      return;
    }
    const upcoming = this._bgmVoices.find((voice) => voice.startTime > now);
    if (upcoming) {
      this._bgmNoteIndex = upcoming.noteIndex;
    }
  }

  _scheduleBgmNote(ctx, noteIndex, startTime) {
    const osc = this._scheduleTone(ctx, {
      type: 'square',
      startFreq: BGM_MELODY[noteIndex],
      startTime,
      durationSec: BGM_STEP_SEC,
      peakGain: BGM_PEAK_GAIN,
    });
    this._bgmVoices.push({ osc, startTime, noteIndex });
  }

  _freezeBgmNoteIndex() {
    const ctx = this._ctx;
    const now = ctx ? this._audioNow(ctx) : 0;
    const sounding = this._bgmVoices.find(
      (voice) => voice.startTime <= now && now < voice.startTime + BGM_STEP_SEC
    );
    if (sounding) {
      this._bgmNoteIndex = sounding.noteIndex;
      return;
    }
    const upcoming = this._bgmVoices.find((voice) => voice.startTime > now);
    if (upcoming) {
      this._bgmNoteIndex = upcoming.noteIndex;
      return;
    }
    this._bgmNoteIndex = this._bgmScheduleIndex % BGM_MELODY.length;
  }

  _haltBgmVoices() {
    this._clearBgmTimer();
    const now = this._ctx ? this._audioNow(this._ctx) : 0;
    for (const voice of this._bgmVoices) {
      try {
        voice.osc.stop(now);
      } catch {
        // Oscillator may already have ended.
      }
    }
    this._bgmVoices = [];
  }

  _armBgmTimer() {
    if (this._bgmTimerId !== null) {
      return;
    }
    if (!this._canEmitBgm()) {
      return;
    }
    this._bgmTimerId = this._setTimeout(() => {
      this._bgmTimerId = null;
      this._pumpBgm();
      this._armBgmTimer();
    }, BGM_TIMER_MS);
  }

  _clearBgmTimer() {
    if (this._bgmTimerId !== null) {
      this._clearTimeout(this._bgmTimerId);
      this._bgmTimerId = null;
    }
  }
}
