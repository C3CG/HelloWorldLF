# Tasks: 新增背景音乐

实现以 `design.md` 为准。禁止改 `src/engine.js` 玩法契约；禁止引入音频文件或第三方库；禁止新增独立 BGM 开关/音量；禁止改 `getState()` 返回形状；禁止让旋律速度读取 `level`。

## 1. SoundEngine 循环调度

- [x] T1 在 `src/constants.js` 增加 D1 旋律/步长/增益/`BGM_LOOKAHEAD_SEC`/`BGM_TIMER_MS` 常量；在 `src/audio.js` 实现 `startBgm`/`pauseBgm`/`resumeBgm`/`stopBgm`/`getBgmState` 与 lookahead，并让 `setMuted`/`setVolume` 按 D3 内部冻结或恢复 BGM。`resumeBgm()` 仅接受 `mode=paused`。禁止在静音恢复路径调用 `resumeBgm()`。遵守 INV-1、INV-B1～B5、D1 的 `noteIndex` 语义、D4、D5。完成证据：`node --test tests/audio.test.js` 中 BGM 用例能调用这些方法；`getState()` 仍只含 `muted`/`volume`。

## 2. 状态驱动

- [x] T2 在 `src/main.js` 实现 `syncBackgroundMusic`，于 `syncUi` 末尾按 D2 映射调用。禁止在 `handleMuteToggle`/`handleVolumeInput` 里调用 `resumeBgm`/`startBgm`/`syncUi`；这两处仍只 `setMuted`/`setVolume`、保存偏好并 `syncAudioUi`。进入 gameover 时保持先 `play('gameOver')` 再 `syncUi` 停 BGM。完成证据：不修改 `src/engine.js`；开局/暂停/继续/Game Over/重开路径均经过 `syncUi`（MX-02～MX-06）；静音恢复不依赖 `syncUi`（MX-07/MX-08）。

## 3. 回归既有音效与控件

- [x] T3 保持 8 类 `play` 事件、首次解锁、无 Web Audio 降级、`#btn-mute`/`M`/`#volume-slider` 与「音效已开启」文案。完成证据：既有 `tests/audio.test.js` 用例仍通过；`index.html` 无新控件。

## 4. 单测

- [x] T4 扩展 `tests/audio.test.js`：playing 开始循环并创建背景振荡器；paused 后不再新增背景振荡器且 `noteIndex` 按 D1 冻结；`resumeBgm()` 从冻结索引继续；`resumeBgm()` 在 `mode=playing` 时返回 `false`；idle/gameover 停止且索引 0；重开后从 0 开始；静音或音量 0 时背景振荡器增量为 0 且 `mode` 仍为 `playing`；取消静音且仍 `playing` 时从冻结索引恢复调度且不经过 `resumeBgm()`；无 AudioContext 不抛错。完成证据：`npm test` 全绿（AC-07）。

## 5. Spec 自测与人工 Accept

- [x] T5 Spec 自测：`npm test`；确认仓库无 mp3/wav/ogg。人工 Accept：浏览器听 AC-01～AC-06（待开始无 BGM、进行中循环、暂停恢复、Game Over 停 BGM 仍有结束音、重开头、静音共用）。人工 Accept 不作为单测门禁替代。

## Work Units

默认串行：T1 → T2 → T3 → T4 → T5。T1 与 T3 无文件冲突时可并行，但 T4 依赖 T1/T2。
