import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import {
  AUDIO_PREFS_STORAGE_KEY,
  DEFAULT_AUDIO_PREFS,
  GAME_STATES,
  MOVE_SOUND_THROTTLE_MS,
} from '../src/constants.js';
import { loadAudioPrefs, saveAudioPrefs } from '../src/storage.js';
import { SoundEngine } from '../src/audio.js';
import { dispatchLockSound } from '../src/main.js';

function createMockAudioContext({ initialState = 'running', resumeReject = false, throwOnOscillator = false } = {}) {
  const oscillators = [];
  const gains = [];
  let resumeCalls = 0;

  function createParam(initialValue = 0) {
    const events = [];
    return {
      value: initialValue,
      events,
      setValueAtTime(val, time) {
        this.value = val;
        events.push({ op: 'setValueAtTime', val, time });
      },
      exponentialRampToValueAtTime(val, time) {
        this.value = val;
        events.push({ op: 'exponentialRampToValueAtTime', val, time });
      },
    };
  }

  const ctx = {
    state: initialState,
    currentTime: 10,
    destination: { kind: 'destination' },
    get resumeCalls() {
      return resumeCalls;
    },
    oscillators,
    gains,
    resume() {
      resumeCalls += 1;
      if (resumeReject) {
        return Promise.reject(new Error('Autoplay blocked'));
      }
      ctx.state = 'running';
      return Promise.resolve();
    },
    createGain() {
      const node = {
        gain: createParam(1),
        connectedTo: [],
        connect(target) {
          this.connectedTo.push(target);
        },
      };
      gains.push(node);
      return node;
    },
    createOscillator() {
      if (throwOnOscillator) {
        throw new Error('Oscillator creation failed');
      }
      const osc = {
        type: 'sine',
        frequency: createParam(440),
        connectedTo: [],
        startedAt: null,
        stoppedAt: null,
        connect(target) {
          this.connectedTo.push(target);
        },
        start(time) {
          this.startedAt = time;
        },
        stop(time) {
          this.stoppedAt = time;
        },
      };
      oscillators.push(osc);
      return osc;
    },
  };

  return ctx;
}

function createMockStorage() {
  const map = new Map();
  return {
    map,
    getItem: (k) => (map.has(k) ? map.get(k) : null),
    setItem: (k, v) => map.set(k, String(v)),
  };
}

describe('Audio Storage - 音频偏好持久化与容错 (R3, INV-4)', () => {
  it('空存储返回默认值，合法读写正确持久化并钳位音量到 [0, 1]', () => {
    const store = createMockStorage();

    assert.deepEqual(loadAudioPrefs(store), DEFAULT_AUDIO_PREFS);
    assert.equal(MOVE_SOUND_THROTTLE_MS, 55);

    assert.equal(saveAudioPrefs({ muted: true, volume: 0.85 }, store), true);
    assert.equal(
      store.map.get(AUDIO_PREFS_STORAGE_KEY),
      JSON.stringify({ muted: true, volume: 0.85 })
    );
    assert.deepEqual(loadAudioPrefs(store), { muted: true, volume: 0.85 });

    // Clamp out-of-range volume
    assert.equal(saveAudioPrefs({ muted: false, volume: 1.5 }, store), true);
    assert.deepEqual(loadAudioPrefs(store), { muted: false, volume: 1 });

    assert.equal(saveAudioPrefs({ muted: false, volume: -0.4 }, store), true);
    assert.deepEqual(loadAudioPrefs(store), { muted: false, volume: 0 });
  });

  it('损坏数据、非法类型或存储异常均静默回退默认值', () => {
    const store = createMockStorage();

    store.map.set(AUDIO_PREFS_STORAGE_KEY, '{broken json');
    assert.deepEqual(loadAudioPrefs(store), DEFAULT_AUDIO_PREFS);

    store.map.set(AUDIO_PREFS_STORAGE_KEY, JSON.stringify({ muted: 'yes', volume: 0.5 }));
    assert.deepEqual(loadAudioPrefs(store), DEFAULT_AUDIO_PREFS);

    store.map.set(AUDIO_PREFS_STORAGE_KEY, JSON.stringify({ muted: false, volume: 'loud' }));
    assert.deepEqual(loadAudioPrefs(store), DEFAULT_AUDIO_PREFS);

    assert.equal(saveAudioPrefs(null, store), false);
    assert.equal(saveAudioPrefs({ muted: false, volume: Number.NaN }, store), false);

    const brokenStore = {
      getItem() {
        throw new Error('SecurityError');
      },
      setItem() {
        throw new Error('QuotaExceededError');
      },
    };
    assert.deepEqual(loadAudioPrefs(brokenStore), DEFAULT_AUDIO_PREFS);
    assert.equal(saveAudioPrefs({ muted: true, volume: 0.4 }, brokenStore), false);
  });
});

describe('SoundEngine - 静音、音量与主增益不变量 (R3, INV-1, P2-1)', () => {
  it('静音或音量为 0 时不创建振荡器，且主增益为 0', () => {
    const ctx = createMockAudioContext();
    const engine = new SoundEngine({
      muted: true,
      volume: 0.6,
      audioContextFactory: () => ctx,
    });

    engine.unlock();
    assert.equal(ctx.gains[0].gain.value, 0);
    assert.equal(engine.play('move'), false);
    assert.equal(ctx.oscillators.length, 0);

    engine.setMuted(false);
    assert.equal(ctx.gains[0].gain.value, 0.6);
    assert.equal(engine.play('rotate'), true);
    assert.equal(ctx.oscillators.length, 1);

    engine.setVolume(0);
    assert.equal(ctx.gains[0].gain.value, 0);
    assert.equal(engine.play('lock'), false);
    assert.equal(ctx.oscillators.length, 1);
  });

  it('P2-1: 静音态拖动滑块时主增益保持 0，仅更新目标音量并在解除静音后生效', () => {
    const ctx = createMockAudioContext();
    const engine = new SoundEngine({
      muted: true,
      volume: 0.6,
      audioContextFactory: () => ctx,
    });

    engine.unlock();
    assert.equal(ctx.gains[0].gain.value, 0);

    const stateWhileMuted = engine.setVolume(0.85);
    assert.deepEqual(stateWhileMuted, { muted: true, volume: 0.85 });
    assert.equal(ctx.gains[0].gain.value, 0);
    assert.equal(engine.play('rotate'), false);
    assert.equal(ctx.oscillators.length, 0);

    const stateAfterUnmute = engine.toggleMute();
    assert.deepEqual(stateAfterUnmute, { muted: false, volume: 0.85 });
    assert.equal(ctx.gains[0].gain.value, 0.85);
    assert.equal(engine.play('rotate'), true);
    assert.equal(ctx.oscillators.length, 1);
  });
});

describe('SoundEngine - 55ms 移动节流、首次解锁与无 API 降级 (R2, INV-2, INV-3)', () => {
  it('move 音效在 55ms 内节流，其他关键音效不节流', () => {
    let fakeNow = 1000;
    const ctx = createMockAudioContext();
    const engine = new SoundEngine({
      muted: false,
      volume: 0.6,
      audioContextFactory: () => ctx,
      now: () => fakeNow,
    });

    assert.equal(engine.play('move'), true);
    assert.equal(ctx.oscillators.length, 1);

    fakeNow += 20;
    assert.equal(engine.play('move'), false);
    assert.equal(ctx.oscillators.length, 1);

    fakeNow += 34; // total 54ms
    assert.equal(engine.play('move'), false);
    assert.equal(ctx.oscillators.length, 1);

    fakeNow += 1; // total 55ms
    assert.equal(engine.play('move'), true);
    assert.equal(ctx.oscillators.length, 2);

    // Non-move events are not throttled
    assert.equal(engine.play('rotate'), true);
    assert.equal(engine.play('lock'), true);
    assert.equal(ctx.oscillators.length, 4);
  });

  it('suspended 状态调用 unlock() 触发 resume()，拒绝时静默吞掉异常', async () => {
    const ctx = createMockAudioContext({ initialState: 'suspended' });
    const engine = new SoundEngine({ audioContextFactory: () => ctx });

    assert.equal(engine.unlock(), true);
    assert.equal(ctx.resumeCalls, 1);
    assert.equal(ctx.state, 'running');

    const rejectedCtx = createMockAudioContext({ initialState: 'suspended', resumeReject: true });
    const engine2 = new SoundEngine({ audioContextFactory: () => rejectedCtx });
    assert.equal(engine2.unlock(), true);
    assert.equal(rejectedCtx.resumeCalls, 1);
    // Allow microtask to flush without unhandled rejection
    await Promise.resolve();
  });

  it('无 AudioContext 或节点创建异常时静默降级不抛错', () => {
    const noApiEngine = new SoundEngine({ audioContextFactory: () => null });
    assert.equal(noApiEngine.unlock(), false);
    assert.equal(noApiEngine.play('move'), false);

    const throwingFactoryEngine = new SoundEngine({
      audioContextFactory: () => {
        throw new Error('NotSupportedError');
      },
    });
    assert.equal(throwingFactoryEngine.unlock(), false);
    assert.equal(throwingFactoryEngine.play('hardDrop'), false);

    const brokenNodeCtx = createMockAudioContext({ throwOnOscillator: true });
    const brokenNodeEngine = new SoundEngine({ audioContextFactory: () => brokenNodeCtx });
    assert.equal(brokenNodeEngine.play('rotate'), false);
  });
});

describe('SoundEngine - 8 类 8-bit 动作音效合成与时间轴延迟 (R1, D3, P1-1)', () => {
  it('覆盖全部 8 类音效的波形、频率与包络参数', () => {
    let fakeNow = 0;
    const ctx = createMockAudioContext();
    const engine = new SoundEngine({
      muted: false,
      volume: 0.6,
      audioContextFactory: () => ctx,
      now: () => fakeNow,
    });

    const events = [
      { name: 'move', minOsc: 1, expectedTypes: ['square'] },
      { name: 'rotate', minOsc: 1, expectedTypes: ['square'] },
      { name: 'lock', minOsc: 1, expectedTypes: ['triangle'] },
      { name: 'hardDrop', minOsc: 1, expectedTypes: ['square'] },
      { name: 'lineClear', minOsc: 2, expectedTypes: ['square'] },
      { name: 'tetrisClear', minOsc: 4, expectedTypes: ['square'] },
      { name: 'levelUp', minOsc: 4, expectedTypes: ['square', 'triangle'] },
      { name: 'gameOver', minOsc: 4, expectedTypes: ['square'] },
    ];

    for (const spec of events) {
      const beforeCount = ctx.oscillators.length;
      fakeNow += 100;
      assert.equal(engine.play(spec.name), true, `event ${spec.name} should play`);
      const created = ctx.oscillators.slice(beforeCount);
      assert.ok(
        created.length >= spec.minOsc,
        `event ${spec.name} expected >= ${spec.minOsc} oscillators, got ${created.length}`
      );
      for (const expectedType of spec.expectedTypes) {
        assert.ok(
          created.some((osc) => osc.type === expectedType),
          `event ${spec.name} should include oscillator type ${expectedType}`
        );
      }
      for (const osc of created) {
        assert.ok(osc.stoppedAt > osc.startedAt, `event ${spec.name} oscillator must have positive duration`);
      }
    }
  });

  it('P1-1: levelUp 支持基于 ctx.currentTime 的 160ms Web Audio 时间轴偏移', () => {
    const ctx = createMockAudioContext();
    ctx.currentTime = 5.0;
    const engine = new SoundEngine({
      muted: false,
      volume: 0.6,
      audioContextFactory: () => ctx,
    });

    assert.equal(engine.play('levelUp', { delayMs: 160 }), true);
    assert.ok(ctx.oscillators.length >= 4);
    const firstStart = Math.min(...ctx.oscillators.map((o) => o.startedAt));
    assert.ok(Math.abs(firstStart - 5.16) < 1e-6, `expected start at 5.16, got ${firstStart}`);
  });
});

describe('dispatchLockSound - 单次锁定音效优先级 (D3, P1-1)', () => {
  it('按 Game Over > 消行(+延迟升级) > 硬降/普通落地 顺序触发', () => {
    const calls = [];
    const fakeSound = {
      play(eventName, options) {
        calls.push({ eventName, options });
      },
    };

    // 1. Game Over overrides lock
    dispatchLockSound(
      fakeSound,
      { locked: true, clearedLines: 0 },
      { prevLevel: 1, prevStatus: GAME_STATES.PLAYING, nextLevel: 1, nextStatus: GAME_STATES.GAMEOVER }
    );
    assert.deepEqual(calls, [{ eventName: 'gameOver', options: undefined }]);

    // 2. 1-3 line clear + level up -> lineClear + delayed levelUp (160ms)
    calls.length = 0;
    dispatchLockSound(
      fakeSound,
      { locked: true, clearedLines: 2 },
      { prevLevel: 1, prevStatus: GAME_STATES.PLAYING, nextLevel: 2, nextStatus: GAME_STATES.PLAYING }
    );
    assert.deepEqual(calls, [
      { eventName: 'lineClear', options: undefined },
      { eventName: 'levelUp', options: { delayMs: 160 } },
    ]);

    // 3. 4-line Tetris clear without level up
    calls.length = 0;
    dispatchLockSound(
      fakeSound,
      { locked: true, clearedLines: 4 },
      { prevLevel: 2, prevStatus: GAME_STATES.PLAYING, nextLevel: 2, nextStatus: GAME_STATES.PLAYING }
    );
    assert.deepEqual(calls, [{ eventName: 'tetrisClear', options: undefined }]);

    // 4. Hard drop lock vs normal lock
    calls.length = 0;
    dispatchLockSound(
      fakeSound,
      { locked: true, clearedLines: 0 },
      { prevLevel: 1, prevStatus: GAME_STATES.PLAYING, nextLevel: 1, nextStatus: GAME_STATES.PLAYING },
      { isHardDrop: true }
    );
    dispatchLockSound(
      fakeSound,
      { locked: true, clearedLines: 0 },
      { prevLevel: 1, prevStatus: GAME_STATES.PLAYING, nextLevel: 1, nextStatus: GAME_STATES.PLAYING },
      { isHardDrop: false }
    );
    assert.deepEqual(calls, [
      { eventName: 'hardDrop', options: undefined },
      { eventName: 'lock', options: undefined },
    ]);
  });
});
