# Design: 俄罗斯方块游戏支持音效

- **Change ID**: `hf-rnd-issue-1798004555255390068-tetris-sound-effects`
- **工单号**: `issue-1798004555255390068`

## 1. 设计决策（ADR）

### D1：独立纯前端音效模块 `src/audio.js`（依赖注入友好）
- **决策**：新增 `SoundEngine` 类封装 Web Audio API 生命周期、主增益节点（`GainNode`）、8-bit 音色合成、节流与自动解锁；构造函数支持注入 `audioContextFactory` 与 `now` 时钟函数，便于 Node `node:test` 无浏览器环境单元测试。
- **被否备选**：
  - 备选 A：直接在 `src/main.js` 内联 `AudioContext` 调用 → 耦合 UI 与音频调度，无法在 Node 环境做单元测试。
  - 备选 B：引入外部 `.wav`/`.mp3` 或第三方库（如 Howler/Tone.js） → 违背零依赖与纯前端合成澄清结论。

### D2：不修改 `TetrisEngine` 既有返回契约，由 `src/main.js` 对比状态增量触发音效
- **决策**：`src/engine.js:236-320` 保持纯逻辑零副作用，不引入音频依赖；`src/main.js` 在执行 `softDrop()`、`hardDrop()`、`tick()` 前记录 `prevLevel = engine.level` 与 `prevStatus = engine.status`，执行后根据 `res.locked`、`res.clearedLines`、`engine.level > prevLevel` 与 `engine.status === GAME_STATES.GAMEOVER` 统一派发音效。
- **优势**：零破坏性改动，既有 `tests/engine.test.js` 无需修改且 100% 保持纯逻辑解耦。

### D3：8-bit 音色合成参数与事件优先级
- **音色设计**（全部使用 `square` / `triangle` 振荡器 + 指数包络 `exponentialRampToValueAtTime` 防爆音）：
  - `move`：`square` 260Hz → 300Hz，35ms，低增益（0.18）
  - `rotate`：`square` 420Hz → 580Hz，45ms，增益 0.22
  - `lock`：`triangle` 180Hz → 110Hz，60ms，增益 0.28
  - `hardDrop`：`square` 160Hz → 75Hz，85ms，增益 0.35
  - `lineClear`（1–3 行）：`square` 两音上行 523Hz(C5) → 659Hz(E5)，总长 150ms
  - `tetrisClear`（4 行）：`square` 四音琶音 523Hz(C5) → 659Hz(E5) → 784Hz(G5) → 1047Hz(C6)，总长 320ms
  - `levelUp`：`triangle` + `square` 上行四音 440Hz(A4) → 554Hz(C#5) → 659Hz(E5) → 880Hz(A5)，总长 340ms
  - `gameOver`：`square` 下行四音 392Hz(G4) → 349Hz(F4) → 311Hz(Eb4) → 261Hz(C4)，总长 480ms
- **触发优先级（单次锁定事件）**：
  1. 若 `status` 变为 `GAMEOVER` → 播放 `gameOver`（不叠加普通落地音）。
  2. 否则若有消行（`clearedLines > 0`）：
     - 若 `clearedLines >= 4` → 播放 `tetrisClear`；否则播放 `lineClear`。
     - 若同时升级（`engine.level > prevLevel`）→ 延迟 160ms 播放 `levelUp`（避免与消行音叠成一团）。
  3. 否则若 `locked` 为真 → 硬降播放 `hardDrop`，普通落地播放 `lock`。

### D4：移动音效节流与静音/音量控制不变量
- **INV-1（静音绝对无声）**：当 `muted === true` 或 `volume <= 0` 时，`play()` 直接返回不创建振荡器，且主 `GainNode.gain.value = 0`。
- **INV-2（移动节流）**：仅对 `move` 事件应用最小间隔 `MOVE_SOUND_THROTTLE_MS = 55`；旋转、落地、消行、升级、游戏结束不节流，确保关键状态反馈不丢失。
- **INV-3（自动播放解锁）**：任意首次 `pointerdown` / `keydown` 事件调用 `soundEngine.unlock()`，在 `ctx.state === 'suspended'` 时调用 `ctx.resume().catch(() => {})`。
- **INV-4（持久化容错）**：`storage.js` 新增 `loadAudioPrefs` / `saveAudioPrefs`，键名 `tetris_audio_prefs_v1`，结构 `{ muted: boolean, volume: number }`（`volume` 钳位在 `[0, 1]`）；任何异常或损坏数据均静默回退 `{ muted: false, volume: 0.6 }`。

## 2. 模块与接口变更

| 文件 | 变更内容 |
|---|---|
| `src/constants.js` | 新增 `AUDIO_PREFS_STORAGE_KEY`、`DEFAULT_AUDIO_PREFS`、`MOVE_SOUND_THROTTLE_MS` |
| `src/storage.js` | 新增 `loadAudioPrefs(storage)`、`saveAudioPrefs(prefs, storage)` |
| `src/audio.js` | 新增 `SoundEngine` 类：`unlock()`、`setMuted(muted)`、`toggleMute()`、`setVolume(volume)`、`getState()`、`play(eventName)` |
| `src/main.js` | 初始化 `SoundEngine`（加载持久化偏好），绑定 `#btn-mute`、`#volume-slider`、`KeyM` 快捷键、首次交互解锁，以及游戏动作音效触发 |
| `index.html` / `styles.css` | `.hud` 新增紧凑音效控制卡片（静音按钮 + 音量滑块 + 百分比显示）及键盘说明 `静音切换: M` |
| `tests/audio.test.js` | 新增单元测试覆盖持久化、静音/音量、节流、解锁与全事件合成 |

## 3. 质量属性与回滚

- **性能/内存**：每次播放仅创建短生命周期振荡器与局部增益节点，播放结束自动 `stop()` 并由 GC 回收，无常驻定时器或内存泄漏。
- **可观测/降级**：Web Audio API 不可用或被策略拒绝时静默降级，不阻塞游戏循环。
- **回滚**：移除 `src/audio.js`、`tests/audio.test.js` 及 `src/main.js`/`src/storage.js`/`src/constants.js`/`index.html`/`styles.css` 的增量改动即可无损回滚。

## 4. 验收映射

| 需求/不变量 | 对应任务 | 验证方式 |
|---|---|---|
| R1（全动作 8-bit 合成） | T3, T5, T6, T7 | `tests/audio.test.js` 验证 8 种事件均触发对应波形/频率包络 + 浏览器实测 |
| R2（节流 + 解锁 + 降级） | T1, T3, T5, T6, T7 | `tests/audio.test.js` 模拟时间戳验证 55ms 节流、Mock `suspended` 上下文验证 `resume()`、无 `AudioContext` 降级 |
| R3（静音/`M` 键/滑块/持久化） | T1, T2, T3, T4, T5, T6, T7 | `tests/audio.test.js` 验证 `loadAudioPrefs`/`saveAudioPrefs` 与 `SoundEngine` 状态 + 浏览器实测 |
