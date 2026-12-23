# Proposal: 俄罗斯方块游戏支持音效

- **Change ID**: `hf-rnd-issue-1798004555255390068-tetris-sound-effects`
- **工单号**: `issue-1798004555255390068`
- **流程**: 启用 `hf-rnd` / `spec-driven`（分级：L1）
- **消费方集合 (`consumerKinds`)**: `["web-ui"]`

## Why

当前 Web 俄罗斯方块游戏（`HelloWorldLF`）具备完整的棋盘玩法与桌面键盘交互，但缺少操作听觉反馈。新增纯前端 Web Audio API 复古 8-bit 动作音效以及静音/音量控制，可在保持零外部依赖与无静态音频素材的前提下，显著提升游玩手感与状态反馈清晰度。

## 现状与依据（简化反交底）

- **代码现状锚点**:
  - `src/main.js:114-162`：`handleKeyDown` 处理左右移动（`moveLeft`/`moveRight`）、软降（`softDrop`）、旋转（`rotateClockwise`）、硬降（`hardDrop`）、暂停（`KeyP`）、重开（`KeyR`），当前无任何音频触发逻辑。
  - `src/main.js:185-196`：主循环 `frame` 调用 `engine.tick()` 推进自然下落与锁定，锁定后可能发生消行、升级或游戏结束。
  - `src/engine.js:236-320`：`softDrop()`、`tick()`、`hardDrop()` 返回 `{ moved, locked, clearedLines }` / `{ distance, locked, clearedLines }`；`this.level` 与 `this.status` 在 `_lockAndAdvance()` 中更新，但返回值未直接包含 `leveledUp` 或 `gameOver`（可在调用方对比动作前后的 `level` 与 `status` 判定，避免破坏既有引擎返回契约）。
  - `src/storage.js:1-58`：已实现 `resolveStorage` 与 `localStorage` 读写容错模式（`STORAGE_KEY = 'tetris_high_score_v1'`），可直接复用该模式持久化音频偏好。
  - `index.html:40-92`：右侧 `.hud` 面板包含状态栏、分数卡片、Next 预览、操作按钮与键盘操作提示，可在操作按钮下方新增紧凑的音效控制卡片并在键盘操作区补充 `M` 静音快捷键说明。
- **本地记忆检索**: `openspec/specs/index.md` 无已归档规格；`openspec/changes/archive/index.md` 无历史归档；持久记忆检索：未配置。
- **澄清依据**: 上游需求澄清已全部关闭，明确 6 类动作音效、纯 Web Audio API 8-bit 合成、静音按钮（`M` 快捷键）+ 音量滑块、默认开启 + `localStorage` 记忆、连续按键节流与首次交互解锁音频上下文。

## What Changes

1. **纯前端 8-bit 音效合成模块 (`src/audio.js`)**：
   - 基于 Web Audio API（`AudioContext` / `webkitAudioContext`）实时合成 7 种复古 8-bit 动作音效：
     - 方块移动（左右移动、软降单步）
     - 方块旋转
     - 落地锁定（自然下落/软降触底锁定）与硬降落地（区分更有力度的低频冲击音）
     - 普通消行（1–3 行）
     - 4 行消行（Tetris 专属上行琶音）
     - 升级（Level Up 欢快和弦/音阶）
     - 游戏结束（Game Over 下行音阶）
   - 内置首次用户交互自动解锁（`resume()`）机制，兼容浏览器自动播放策略；在无 Web Audio API 环境（如 Node 测试环境或不支持浏览器）静默降级不抛错。
   - 内置移动音效轻量节流（默认 55ms 最小间隔），防止长按方向键或软降时声音重叠刺耳。
   - 通过主增益节点（`GainNode`）实时响应静音开关与音量滑块（`0.0`–`1.0`），静音时完全无声。
2. **音频偏好持久化 (`src/constants.js`, `src/storage.js`)**：
   - 新增 `AUDIO_PREFS_STORAGE_KEY = 'tetris_audio_prefs_v1'` 与默认偏好（`muted: false`, `volume: 0.6`）。
   - 在 `src/storage.js` 中新增 `loadAudioPrefs(storage)` 与 `saveAudioPrefs(prefs, storage)`，对非法 JSON、越界音量或不可用 `localStorage` 静默降级。
3. **界面控制与事件接入 (`index.html`, `styles.css`, `src/main.js`)**：
   - 在 `.hud` 面板中新增音效控制区：静音/开启切换按钮（`#btn-mute`，显示状态并支持 `M` 键切换）与音量调节滑块（`#volume-slider`，0–100%，实时调节并显示百分比）。
   - 在键盘操作说明中补充 `静音切换: M`。
   - 在 `src/main.js` 中将游戏动作（键盘操作与 `frame` 自然下落锁定）接入音效播放，并正确区分普通消行/4 行消行、升级与游戏结束的触发优先级。
4. **单元测试 (`tests/audio.test.js`)**：
   - 使用 Node 22 内置 `node:test` 注入 Mock `AudioContext` 与 Mock `localStorage`，验证静音/音量控制、偏好持久化与异常降级、移动音效节流、首次交互解锁、以及各类动作音效的合成调用。

## Capabilities

- `tetris-sound-effects`: 纯前端 Web Audio API 8-bit 俄罗斯方块动作音效合成、节流与自动播放解锁、静音（含 `M` 快捷键）与音量调节 UI 及 `localStorage` 偏好持久化。

## Non-Goals（范围外）

- 不实现背景音乐（BGM）或循环配乐。
- 不引入任何外部 `.mp3`/`.wav`/`.ogg` 音频素材文件或第三方音频库。
- 不针对移动端特殊音频兼容或旧版非桌面浏览器做额外适配。
- 不修改 `TetrisEngine` 核心玩法规则与既有计分/碰撞逻辑。

## Impact

- **新增文件**: `src/audio.js`、`tests/audio.test.js`。
- **修改文件**: `src/constants.js`、`src/storage.js`、`src/main.js`、`index.html`、`styles.css`。
- **拆分建议**: 未触发（单仓、单 capability、任务切片 ≤ 8）。
- **澄清状态**: 全部需求条目已通过澄清确认，无未决阻塞项。
- **歧义探针结论**:
  - `歧义探针：不需要（背景音乐） → 该状态下主流程是否仍走通：是（仅播放动作音效，游玩与音效控制主流程完整走通）`
  - `歧义探针：仅（支持动作音效 / 桌面端浏览器验证） → 该状态下主流程是否仍走通：是（动作音效覆盖全部 6 类核心动作，桌面端交互与持久化完整走通）`
  - `歧义探针：默认（开启） → 该状态下主流程是否仍走通：是（首次加载默认开启，首次点击/按键即解锁 AudioContext 并正常发声）`
