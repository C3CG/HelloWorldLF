# Design: 新增背景音乐

- **Change ID**: `gpd-rnd-issue-1798592831607560751-background-music`
- **工单号**: `issue-1798592831607560751`
- **PRD**: R-01～R-04，AC-01～AC-07

## Context

见 `proposal.md` Why。现状：`SoundEngine` 仅一次性 `play`（`src/audio.js:160-285`）；INV-1 在 `src/audio.js:161-165`；四态在 `src/engine.js:49`、`src/engine.js:106`、`src/engine.js:144-167`；`syncUi` 读 `snap.status`（`src/main.js:293-349`）；`getState()` 形状被既有测试锁定为 `{ muted, volume }`（`tests/audio.test.js:187`）。codegraph 证据句：复用 `src/audio.js` `SoundEngine` 与 `src/main.js` 状态同步，不新建音频模块、不改 `TetrisEngine`。无跨模块消费者。无实时业务推送。无新增/重排界面，不产出 UI 原型。

## Goals / Non-Goals

- Goals: 循环原创 8-bit 旋律；四态生命周期；共用静音/音量；INV-1 覆盖背景音乐；可单测。
- Non-Goals: 音频文件、第三方库、独立开关/音量、随等级加速、改玩法计分、移动端专项适配、idle/gameover 播放。

## Decisions

### D1：在既有 `SoundEngine` 内加循环调度，不引入音频文件
- **决策**：扩展 `src/audio.js` 的 `SoundEngine`，用 lookahead 调度（对照 MDN `AudioContext.currentTime` + `OscillatorNode.start/stop`）循环播放原创旋律；复用 `_scheduleTone` 的 square/triangle 与指数包络（`src/audio.js:127-146`）。
- **被否备选 A**：`<audio>` + mp3/wav → 违反 PRD R-01。
- **被否备选 B**：新建独立 BgmEngine → 会拆散主增益、INV-1 与解锁路径，违反 DRY。
- **旋律**：`BGM_MELODY = [392, 494, 587, 494, 440, 523, 659, 523, 392, 440, 494, 330]`（Hz，原创，禁止 Korobeiniki 音程序列）；`BGM_STEP_SEC = 0.18` 恒定；`BGM_PEAK_GAIN = 0.08`，低于 `move` 的 `0.18`（`src/audio.js:195`）；波形 `square`。常量放入 `src/constants.js`。
- **lookahead**：窗口 `BGM_LOOKAHEAD_SEC = 0.36`（两拍），定时器周期 `BGM_TIMER_MS = 50`。只预约 `startTime < currentTime + 0.36` 的音符。
- **`noteIndex` 语义**：`getBgmState().noteIndex` 是「下一拍应发声」的 0-based 下标。lookahead 可提前预约尚未到达 `startTime` 的后续音符，这些预约不把 `noteIndex` 解释成「当前可听拍」。pause / 静音 / 零音量时：停止全部 BGM 振荡器，丢弃已预约但尚未发声的音符；若当前拍已经开始发声，则把 `noteIndex` 回退到该当前拍，resume 或取消静音后重放该拍；若当前拍尚未开始，则冻结为下一拍。stop 后 `noteIndex=0`。

### D2：`main.js` 按 `engine.status` 驱动，不改 `TetrisEngine`
- **决策**：新增 `syncBackgroundMusic(soundEngine, status)`，在 `syncUi()`（`src/main.js:293`）末尾调用。映射：`playing` → 若 BGM `mode=paused` 则 `resumeBgm()`，否则 `startBgm()`（已在播则幂等保持）；`paused` → `pauseBgm()`；`idle`/`gameover` → `stopBgm()`。`startBgm` 在停止后的下一次 `playing` 从索引 0 开始。静音与音量路径不经过 `syncUi`（`handleMuteToggle`/`handleVolumeInput` 只调 `syncAudioUi`，`src/main.js:351-364`），因此 D2 **不**负责静音恢复。
- **被否备选**：在 `TetrisEngine.start/pause` 内播音频 → 破坏纯逻辑契约。证据：归档音效 design D2「不修改 TetrisEngine 既有返回契约」；`src/engine.js` 无 `audio`/`SoundEngine`/`play(` 引用（类入口 `src/engine.js:44` 仅作定位，不是音频契约本身）。
- 开局/重开入口已汇聚到 `startOrRestart` → `syncUi`（`src/main.js:366-377`）。自然下落进入 gameover 后 `frame` 在 `updated` 时 `syncUi`（`src/main.js:589-590`）。Hold 导致 gameover 同样 `syncUi`（`src/main.js:518`）。
- **Game Over 同帧顺序**：现有路径先 `play('gameOver')`（`src/main.js:59`、`:509`），再 `syncUi` → `stopBgm()`。同帧内结束音与循环尾音短暂重叠可接受；`stopBgm()` 只停止 BGM 振荡器，不得停止动作音效节点。

### D3：暂停冻结、停止复位、静音冻结且不调度振荡器
- **决策**：
  - `pauseBgm()`：停止已调度背景振荡器、清 lookahead 定时器、按 D1 冻结 `noteIndex`，`mode=paused`。
  - `resumeBgm()`：**仅**在 `mode=paused` 时从冻结索引继续，并把 `mode` 设回 `playing`；`mode` 不是 `paused` 时返回 `false` 且不改状态。
  - `stopBgm()`：停止发声并将 `noteIndex` 置 0，`mode=stopped`。
  - 静音或 `volume <= 0`：立即停止背景振荡器、不调度新振荡器、按 D1 冻结索引；**`mode` 保持不变**（进行中静音后仍为 `playing`）。主增益仍走 `_effectiveGain()`（`src/audio.js:46-53`）。
  - 取消静音且音量 `> 0`：由 `setMuted` / `setVolume` **内部**处理。若此时 `mode=playing`，从冻结索引重新调度循环；若 `mode=paused` 或 `stopped`，只更新增益，不启动循环。该恢复路径 **禁止** 调用 `resumeBgm()`，也 **禁止** 依赖 `syncUi` / `syncBackgroundMusic`。
- **理由**：对齐 PRD 假设「暂停冻结 / 停止清进度」与 INV-1；现有 mute/volume 处理函数不走 `syncUi`，静音后 `mode` 仍为 `playing`，若解除静音去调 `resumeBgm()` 会因「非 paused 返回 false」导致 AC-05 无法恢复。静音期间冻结可避免解除后旋律跳拍，且单测可断言振荡器增量为 0。
- **被否备选 A**：静音时把 `mode` 改成 `paused` 再让 `resumeBgm()` 恢复 → 与用户暂停共用 `paused`，取消静音但游戏仍暂停时会误恢复循环。
- **被否备选 B**：静音时继续推进索引但不发声 → 解除后跳拍，且更容易误调度振荡器。
- **所有权**：静音/音量对 BGM 的冻结与恢复只属于 `SoundEngine.setMuted` / `setVolume`；`main.js` 仍只保存偏好并 `syncAudioUi`。

### D4：保持 `getState()` 形状，另增 `getBgmState()`
- **决策**：`getState()` 继续只返回 `{ muted, volume }`（`src/audio.js:120-125`，`tests/audio.test.js:187`）。新增 `getBgmState()` 返回 `{ mode, noteIndex }`，`mode` 为 `stopped | playing | paused`。
- **被否备选**：扩展 `getState()` → 破坏既有 deepEqual。

### D5：构造注入定时器，便于 Node 单测
- **决策**：`SoundEngine` 构造增加可选 `setTimeoutFn` / `clearTimeoutFn`，默认 `globalThis`；与 `GameOverEffectsController` 注入方式一致（`src/effects.js:546-547`）。无 AudioContext 时所有 BGM 方法返回 false 且不抛错（`src/audio.js:56-80`）。

## 接口契约

| 方法 | 输入 | 成功 | 失败/拒绝 |
|---|---|---|---|
| `startBgm()` | 无 | `mode=playing`；若未静音且音量>0 则调度循环 | 无上下文返回 `false`；已在 playing 则幂等 `true`；`mode=paused` 时不把索引清零、不代替 `resumeBgm()` |
| `pauseBgm()` | 无 | 按 D1 冻结索引，`mode=paused` | 非 playing 时幂等保持 |
| `resumeBgm()` | 无 | 仅当 `mode=paused` 时从冻结索引继续，`mode=playing` | 非 paused 时返回 `false` 且不改状态；静音恢复不得走本方法 |
| `stopBgm()` | 无 | 停声且 `noteIndex=0`，`mode=stopped` | 无上下文仍复位内部状态 |
| `syncBackgroundMusic(soundEngine, status)` | `GAME_STATES.*` | 按 D2 映射调用上述方法 | 未知 status 视为 `stopBgm()` |
| `setMuted(muted)` | 布尔 | 更新静音后按 D3：进入静音则冻结 BGM 且 `mode` 不变；取消静音且音量>0 且 `mode=playing` 则从冻结索引恢复调度 | 不调用 `resumeBgm()`；不依赖 `syncUi` |
| `setVolume(volume)` | 数字 | 更新音量后按 D3：音量变为 0 则冻结 BGM 且 `mode` 不变；音量从 0 调离且未静音且 `mode=playing` 则从冻结索引恢复调度 | 音量非法时保持原值（既有行为）；不调用 `resumeBgm()` |
| `getBgmState()` | 无 | `{ mode, noteIndex }`，`noteIndex` 语义见 D1 | 始终可调用 |

`startBgm` 在 `paused` 时不得把索引清零；从 paused 回到 playing 必须走 `resumeBgm()`。`stopBgm` 之后的 `startBgm` 必须从 0 开始。取消静音或音量离开 0 时，即使 `mode=playing`，也不得调用 `resumeBgm()`。

## 状态模型

```
stopped --playing--> playing
playing --paused--> paused
paused --playing--> playing（索引保持，走 resumeBgm）
playing|paused --idle|gameover--> stopped（索引 0）
playing --mute或volume0--> playing（不调度振荡器，索引冻结，mode 仍为 playing）
playing（已静音或音量0） --取消静音且音量>0--> playing（从冻结索引恢复调度，不调用 resumeBgm）
paused --mute或volume0--> paused（仍不发声）
paused（已静音） --取消静音--> paused（仍不发声，直到用户继续）
```

非法：idle/gameover 调用后仍 `mode=playing`；paused 后 `noteIndex` 被清零；静音时新增背景振荡器；静音后 `mode` 被改成 `paused`；取消静音时调用 `resumeBgm()` 且因非 paused 返回 false 导致循环无法恢复。

## 不变量

- **INV-1**：`muted === true` 或 `volume <= 0` 时，动作音效与背景音乐都不创建振荡器，主增益为 0。
- **INV-B1**：仅意图为 playing 且未静音且音量>0 且上下文可用时，才调度背景振荡器。
- **INV-B2**：pause / 静音 / 零音量按 D1 冻结 `noteIndex`；stop 将 `noteIndex` 置 0。静音不改变 `mode`。
- **INV-B3**：`BGM_STEP_SEC` 与 `engine.level` 无关。
- **INV-B4**：`getState()` 仍只含 `muted`、`volume`。
- **INV-B5**：背景峰值增益 `< 0.18`。

反例：暂停后继续却从第 0 音开始；Game Over 后仍听到循环；静音后 mock 振荡器数量增加；升级后旋律加快。

## 边界与失败

- 所有权：旋律游标与定时器只属于 `SoundEngine`；`main.js` 只传 status。静音/音量对 BGM 的冻结与恢复只属于 `setMuted` / `setVolume`。
- 并发：单线程页面；`syncUi` 可重复调用，BGM 方法必须幂等。
- 事务：无。偏好写入仍由既有 `saveAudioPrefs` 负责。
- 超时/重试：lookahead 用注入定时器；`resume()` 失败吞掉（既有 `_resumeIfSuspended`）。
- 回滚：还原 `src/audio.js`、`src/main.js`、`src/constants.js`、`tests/audio.test.js`。
- 无 Web Audio：BGM 方法返回 false，游戏循环不受影响。

## 交互矩阵

完整七列见 `deliverables/交互矩阵.md`。本变更不新增控件，只改变可听结果。

## 质量属性

- 性能：lookahead 窗口固定为 `0.36s`、定时器 `50ms`，同时存活的背景振荡器数量有上界（窗口内最多 2 拍）。
- 内存：pause/stop/mute 必须 `stop()` 并丢弃节点引用，禁止泄漏定时器。
- 并发/分布式：不涉及。
- 事务：不涉及。
- 安全：无鉴权；旋律原创，不使用经典俄罗斯方块主题曲。
- 可观测：单测断言 `getBgmState` 与振荡器计数；无独立监控。

## 迁移 / 回滚

无数据迁移。回滚即还原上述四文件。无 feature flag。

## 验收映射

| AC | Scenario | 任务 |
|---|---|---|
| AC-01 | 进入进行中后开始循环 / 待开始不播放 | T1 T2 T3 T4 |
| AC-02 | 暂停后停止发声并从暂停处恢复 | T1 T2 T4 |
| AC-03 | 游戏结束后停止并播放结束音效 | T2 T3 T4 |
| AC-04 | 重开后从旋律开头循环 | T2 T3 T4 |
| AC-05 | 静音/M/音量 0 与刷新偏好 | T1 T2 T4 |
| AC-06 | 动作音效与无 Web Audio 降级 | T2 T4 |
| AC-07 | 单测覆盖循环/暂停/停止/静音 | T4 |

## 技术选型与核验证据

与 `proposal.md` 同节一致：MDN Web Audio API（2026-12-30）+ 本仓归档音效 design D1 / `src/audio.js`。

## Risks

- lookahead 未在 pause 时清定时器 → 暂停后仍出声。缓解：pause/stop/mute 统一走 `_haltBgmVoices()`。
- `syncUi` 高频调用导致重复 `startBgm` 重置索引。缓解：playing 且已在播时幂等返回。
- 背景增益过高盖住操作音。缓解：INV-B5。
