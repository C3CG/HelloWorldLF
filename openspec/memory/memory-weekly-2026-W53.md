# memory-weekly-2026-W53

- **周期**：2026-W53（2026-12-28 ~ 2027-01-03）
- **仓库类型**：host（HelloWorldLF）
- **本周摘要**：新增循环 8-bit 背景音乐、本局积分徽章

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

### `issue-1798677688465713541` — 本局积分徽章
- **归档目录**：`openspec/changes/archive/2026-12-31-gpd-rnd-issue-1798677688465713541-score-badges`
- **更新规格**：新增 `openspec/specs/tetris-score-badges/spec.md`（R-01～R-04）；`openspec/specs/tetris-game/spec.md` MODIFIED R-04（HUD 可刷新本局徽章且不改计分公式）、R-06（右侧 HUD 增加徽章卡，最高分持久化不变）
- **关键实践与不变量**：
  - 徽章由本局 `TetrisEngine.score` 纯派生，不另存状态：累计⭐ = `floor(score/100)`，🌙 = `floor(累计⭐/10)`，剩余⭐ = `累计⭐ % 10`。一次跨多个整百一次发放多个 ⭐；满十立刻兑换，可多次。
  - 派生函数独立可测（`deriveScoreBadges`）；非法或负分按 0。不把徽章写入 `getSnapshot()`，不改 `_addScore` / 计分公式 / 升级。
  - HUD 在 `.stat-grid` 增加「徽章」`.card`，`syncUi` 每次用 `deriveScoreBadges(snap.score)` 刷新；展示句式 `{剩余⭐} ⭐ · {🌙} 🌙`。待开始、进行中、暂停、已结束均可见；暂停/继续/Game Over 不清徽章。
  - INV：徽章只依赖当前本局 score，与软降/硬降/消行来源无关；开局、重开、刷新后 score=0 ⇒ 0 ⭐、0 🌙；不写 `localStorage`，不改最高分读写。
- **工具链经验**：
  - 用真值表单测覆盖 0/99/100/200/300/1000/1100/2000 与非法输入；HUD 数量口径与 PRD AC 对齐，字符串以 design D-03 为准。
