# Design: 游戏结束 GAME OVER 爆炸特效

- **工单号**：`issue-1798080541470328238`
- **change-id**：`gpd-rnd-issue-1798080541470328238-gameover-explosion-effects`

## 1. 现状证据与架构复用

当前仓库（`HelloWorldLF`）采用零依赖纯前端 ES6 模块架构，且基线提交 `3c537d5` 已在以下位置落盘基础实现，本设计以仓库实证为准进行契约对齐与验收闭环：

- **常量配置**：`src/constants.js:156-167` 定义了 `GAMEOVER_SETTLEMENT_DELAY_MS = 800`、`GAMEOVER_SHAKE_DURATION_MS = 400`、`GAMEOVER_EXPLOSION_PARTICLES = 96`、`GAMEOVER_SHOCKWAVE_DURATION_MS = 420`、`GAMEOVER_EXPLOSION_PALETTE`。
- **Canvas 粒子与冲击波**：`src/effects.js:208-270` 在 `LineClearEffectsEngine.triggerGameOverExplosion()` 中先调用 `this.clear()` 清空消行残留，再从棋盘中心 `(padding + boardWidth/2, padding + boardHeight/2)` 生成 3 层速度环粒子（外圈火花、中圈爆发、核心余烬）与 1 道径向冲击波，受 `maxParticles`（360）上限约束。
- **时序控制器**：`src/effects.js:464-555` 的 `GameOverEffectsController` 管理 `{ active, shaking, settled }` 三态与 `setTimeout`/`clearTimeout` 句柄（支持依赖注入假时钟进行确定性单测）。
- **页面结构与样式**：`index.html:40-47` 提供 `#overlay-gameover`、`.gameover-title`（`GAME OVER`）与 `.gameover-settlement`；`styles.css:74-205` 提供 `z-index` 层级切换（`.board-stage.is-gameover .effects-canvas { z-index: 25 }`）、`gameover-pop-in` 弹性爆出关键帧、`gameover-shake` 400ms 轻微震动关键帧及 `prefers-reduced-motion` 降级。
- **主循环编排**：`src/main.js:71-94, 174-194, 281-289, 484-489` 在 `dispatchLockEffects()` 中拦截首次进入 `GAMEOVER`，在 `frame()` 中于 `PLAYING || GAMEOVER` 阶段持续推进 `effectsEngine.update(delta)`，并在 `startOrRestart()` 中同步调用 `gameOverController.reset()` 与 `clearEffects()`。

## 2. 关键设计决策

- **D-01 复用顶层 Canvas + DOM/CSS 混合分层**：粒子与冲击波继续由 `#effects-canvas`（`pointer-events: none`）渲染，游戏结束时提升至 `z-index: 25` 覆盖在半透明 `#overlay-gameover`（`z-index: 20`）之上；`GAME OVER` 大字与结算面板使用 DOM/CSS 动画渲染，保证文字锐利与按钮可点击（备选：纯 Canvas 绘制大字与按钮，因交互/可访问性成本高被否）。
- **D-02 独立时序控制器解耦定时器生命周期**：使用 `GameOverEffectsController` 集中管理 400ms 震动与 800ms 结算两个定时器，并通过 `reset()` 统一取消，杜绝中途重开后的“幽灵结算弹窗”（备选：在 `main.js` 散落裸 `setTimeout`，因易漏清理且难单测被否）。
- **D-03 严格单次触发与重开清零**：仅在 `prevStatus !== GAMEOVER && nextStatus === GAMEOVER` 时触发爆炸；重开路径统一经过 `startOrRestart()`，先 `reset()` 再 `clearEffects()`，确保粒子、冲击波、震动类与结算显隐全部归零。

## 3. 不变量（Invariants）

- **INV-01 粒子数上限**：任何时刻 `effectsEngine.getStats().particleCount <= MAX_EFFECT_PARTICLES`（360）。
- **INV-02 定时器无泄漏**：调用 `gameOverController.reset()` 后，`pending` 定时器数为 0，状态回归 `{ active: false, shaking: false, settled: false }`，后续时间推进不会误触发 `settled = true`。
- **INV-03 动画自然收敛**：无新触发时，粒子与冲击波在有限时间内衰减完毕，`effectsEngine.hasActiveEffects()` 返回 `false` 且 `update()` 返回 `false`，不持续消耗重绘开销。
- **INV-04 减少动态降级**：`reducedMotion === true` 时，`triggerGameOverExplosion()` 不生成粒子与冲击波，`GameOverEffectsController` 不置 `shaking = true`，但 800ms 后仍正常置 `settled = true`。

## 4. 验证策略、迁移与回滚

- **验证策略**：
  1. 单元测试：`npm test`（`node --test tests/*.test.js`）覆盖 `triggerGameOverExplosion`、`GameOverEffectsController`（含 300ms 中途重开反例与 `prefers-reduced-motion`）及 `dispatchLockEffects`。
  2. 浏览器 E2E/视觉核验：桌面端浏览器触发 Game Over，核对大字居中弹性爆出、中心粒子炸开与消散、约 0.8s 结算展示及点击“重新开始”后无残留。
- **迁移与回滚**：无数据迁移；纯前端静态资源变更，若需回滚直接还原对应提交即可，无外部依赖副作用。
