# memory-weekly-2026-W53

- **周期**：2026-W53（2026-12-28 ~ 2027-01-03）
- **仓库类型**：host（HelloWorldLF）
- **本周摘要**：新增循环 8-bit 背景音乐

## 归档条目

### `issue-1798592831607560751` — 新增背景音乐
- **归档目录**：`openspec/changes/archive/2026-12-30-gpd-rnd-issue-1798592831607560751-background-music`
- **更新规格**：`openspec/specs/tetris-sound-effects/spec.md`（ADDED R4 循环合成、R5 四态生命周期；MODIFIED R3 共用静音/音量）
- **关键实践与不变量**：
  - 循环旋律继续收口既有 `SoundEngine`，用 Web Audio lookahead 调度原创 8-bit 方波，不引入音频文件或第三方库；`TetrisEngine` 保持零音频依赖。
  - `main.js` 只按 `engine.status` 驱动：`playing` 开始或从暂停恢复，`paused` 冻结旋律位置，`idle`/`gameover` 停止并把进度清零。重开进入进行中从旋律开头循环。
  - 暂停、静音、零音量都冻结 `noteIndex` 并停止背景振荡器；停止才把索引置 0。静音不把 BGM `mode` 改成 `paused`。
  - 取消静音或音量离开 0 时，由 `setMuted`/`setVolume` 在 `mode=playing` 下从冻结索引恢复调度；禁止走 `resumeBgm()`，也禁止依赖 `syncUi`。
  - INV-1 覆盖背景音乐：静音或音量 ≤ 0 时不调度背景振荡器，主增益为 0。`getState()` 仍只返回 `{ muted, volume }`，另增 `getBgmState()`。
  - 背景峰值增益低于动作音效；`BGM_STEP_SEC` 不随等级变化。无 Web Audio 时 BGM 方法返回 false 且不抛错。
- **工具链经验**：
  - Node 单测通过构造注入 `setTimeoutFn`/`clearTimeoutFn` 驱动 lookahead，断言 `getBgmState` 与振荡器计数，无需真实 AudioContext 出声。
