# Proposal: 游戏结束增加 GAME OVER 爆炸特效

- **工单号**：`issue-1798080541470328238`
- **change-id**：`gpd-rnd-issue-1798080541470328238-gameover-explosion-effects`
- **分级路由**：L1（`gpd-rnd` / `spec-driven` 最小标准集，详见 `deliverables/tiering.md`）
- **消费方集合（consumerKinds）**：`["web-ui"]`

## Why

当前俄罗斯方块在进入 `GAMEOVER` 状态时，需要更具冲击力的视觉反馈以明确提示对局结束。通过本变更（启用 `gpd-rnd` L1 流程）为游戏结束补充规范化的 `GAME OVER` 大字弹性爆出、中心粒子爆炸、轻微屏幕震动与延迟结算展示，并确保重开时彻底清理无残留。

## What Changes

1. **视觉与爆炸效果**：游戏结束瞬间全大写 `GAME OVER` 大字居中弹性爆出，棋盘中心触发多层次粒子向四周炸开并附带扩散冲击波，同时触发轻微屏幕震动（约 0.4s，落在 0.3~0.5s 范围内），粒子随后自然消散。
2. **触发时机与结算衔接**：游戏结束瞬间立即触发爆炸与大字特效，约 0.8s 后在 `GAME OVER` 大字下方平滑显示最终得分、统计摘要与“重新开始”按钮。
3. **交互与重置行为**：点击“重新开始”按钮或按 `R` 键重开后，立即清空 `GAME OVER` 遮罩/文字、取消未到期的震动与结算计时器、清空全部残留爆炸粒子与冲击波，不带入下一局。
4. **降级与性能**：粒子总数受全局上限（360）约束；系统开启 `prefers-reduced-motion: reduce` 时自动跳过粒子爆炸与屏幕震动，保留清晰的大字与结算入口。

## Capabilities

### New Capabilities

- `tetris-gameover-effects`: 俄罗斯方块游戏结束 `GAME OVER` 居中大字弹性爆出、中心粒子爆炸、轻微屏幕震动、0.8s 延迟结算与重开无残留清理能力。

### Modified Capabilities

- 无（不修改既有 `tetris-game`、`tetris-sound-effects`、`tetris-line-clear-effects` 的公共契约；在 `GAMEOVER` 切换时先清空消行残留特效再触发爆炸）。

## 现状调研与代码锚点（L1 简化反交底）

- `index.html:40-47`：`#overlay-gameover` 已包含 `.gameover-title`（`GAME OVER`）与 `.gameover-settlement`（最终得分、摘要与 `#btn-gameover-restart`）。
- `src/constants.js:156-167`：已定义 `GAMEOVER_SETTLEMENT_DELAY_MS`（800）、`GAMEOVER_SHAKE_DURATION_MS`（400）、`GAMEOVER_EXPLOSION_PARTICLES`（96）、`GAMEOVER_SHOCKWAVE_DURATION_MS`（420）及 `GAMEOVER_EXPLOSION_PALETTE`。
- `src/effects.js:208-270, 464-555`：`LineClearEffectsEngine.triggerGameOverExplosion()` 与 `GameOverEffectsController` 已具备基础实现（源自基线提交 `3c537d5`）。
- `src/main.js:71-94, 174-194, 281-289, 484-489`：`dispatchLockEffects()`、`applyGameOverFxState()`、`startOrRestart()` 与 `requestAnimationFrame` 循环已接入。
- `styles.css:74-205`：已定义 `.gameover-title`、`@keyframes gameover-pop-in`、`@keyframes gameover-shake`、`.gameover-settlement` 显隐与 `prefers-reduced-motion` 降级样式。
- `openspec/specs/index.md`：本地双索引尚无 `tetris-gameover-effects` 能力规格；持久化记忆未配置（`.gpd-rnd/rag.yaml` 不存在，终态：未配置）。

## Non-Goals

- 不新增或修改任何音效（纯视觉特效）。
- 不做移动端/小屏专项适配（仅保证桌面端浏览器体验）。
- 不改变棋盘逻辑、计分规则、最高分持久化（`localStorage`）或既有消行烟花梯度。

## Impact

- 影响文件：`index.html`、`styles.css`、`src/constants.js`、`src/effects.js`、`src/main.js`、`tests/effects.test.js`（及新增规范 `openspec/specs/tetris-gameover-effects/spec.md`）。
- 风险低：纯前端视觉层与定时器状态控制，单测与桌面浏览器 E2E 可完整覆盖。

## 已关闭的待确认项

- 视觉与爆炸效果：全大写 `GAME OVER` 居中大字弹性爆出 + 中心粒子炸开 + 0.3~0.5s 轻微震动，粒子自然消散（已确认）。
- 触发与结算衔接：结束瞬间触发，约 0.8s 后下方显示得分与“重新开始”按钮（已确认）。
- 重开清理：点击重开立刻清空文字与残留粒子，不带入下一局（已确认）。
- 音效与适配：纯视觉无音效，仅桌面端浏览器（已确认）。
