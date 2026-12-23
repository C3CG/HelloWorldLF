# Tasks: 俄罗斯方块游戏支持音效

- [x] **T1**：在 `src/constants.js` 中新增音频相关常量 `AUDIO_PREFS_STORAGE_KEY`、`DEFAULT_AUDIO_PREFS`、`MOVE_SOUND_THROTTLE_MS`（对应 D4、R2、R3）。
- [x] **T2**：在 `src/storage.js` 中实现 `loadAudioPrefs(storage)` 与 `saveAudioPrefs(prefs, storage)`，支持合法性校验与异常静默降级（对应 D4、INV-4、R3）。
- [x] **T3**：新增 `src/audio.js` 实现 `SoundEngine` 类，支持 Web Audio API 8-bit 音效合成（`move`、`rotate`、`lock`、`hardDrop`、`lineClear`、`tetrisClear`、`levelUp`、`gameOver`）、55ms 移动节流、首次交互 `unlock()`、静音与音量实时控制及无 API 静默降级（对应 D1、D3、D4、INV-1~3、R1、R2）。
- [x] **T4**：在 `index.html` 与 `styles.css` 中为 `.hud` 面板新增音效控制卡片（静音/开启切换按钮 `#btn-mute`、音量滑块 `#volume-slider` 与百分比文案 `#volume-value`）及键盘提示 `静音切换: M`（对应 R3）。
- [x] **T5**：在 `src/main.js` 中接入 `SoundEngine` 与音频偏好持久化：绑定静音按钮、`M` 快捷键、音量滑块、首次点击/按键自动解锁，并在键盘操作与 `frame` 自然下落锁定路径中按 D3 优先级触发全部动作音效（对应 D2、D3、R1、R2、R3）。
- [x] **T6**：新增 `tests/audio.test.js`，使用 `node:test` 覆盖音频偏好读写与损坏降级、静音无声不变量、音量钳位、55ms 移动节流、首次交互 `resume()` 解锁、无 `AudioContext` 降级及 8 类音效事件合成（对应 R1、R2、R3、INV-1~4）。
- [x] **T7**：运行 `npm test` 验证既有 `tests/engine.test.js` 与新增 `tests/audio.test.js` 全部通过，并确认零第三方依赖与无语法/控制台错误（对应全部 AC）。
