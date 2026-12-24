# memory-weekly-2026-W52

- **周期**：2026-W52（2026-12-21 ~ 2026-12-27）
- **仓库类型**：host（HelloWorldLF）

## 归档条目

### `issue-1798096110919959071` — 整行消除点赞（👍）气泡特效
- **归档目录**：`openspec/changes/archive/2026-12-24-gpd-rnd-issue-1798096110919959071-line-clear-thumbs-up`
- **更新规格**：`openspec/specs/tetris-line-clear-effects/spec.md`（+1 ADDED Requirement: 消行点赞气泡特效）
- **关键实践与不变量**：
  - 在 `LineClearEffectsEngine`（`src/effects.js`）中与既有行高亮、浮字和烟花粒子解耦共存，使用独立 `this._thumbs` 数组与 `MAX_EFFECT_THUMBS = 48` 并发上限（超限 FIFO 裁剪最旧项），通过 Canvas 2D `fillText('👍', ...)` 零外部资源渲染。
  - 强度梯度由 `Object.freeze` 常量表驱动（1~4 行数量 3/5/7/10、字号 16/18/20/23 严格递增），连击（`combo >= 2`）按步长与上限叠加加成；越界行数钳位至 1~4 档。
  - 生命周期统一收敛：`update` 驱动向上散开飘动与淡出并到期自动回收；`clear()`、Game Over 爆炸及 `setReducedMotion(true)` 立即清空活跃气泡并置 `_dirty = true` 触发画布清理重绘。

### `issue-1798080541470328238` — 游戏结束 GAME OVER 爆炸特效
- **归档目录**：`openspec/changes/archive/2026-12-24-gpd-rnd-issue-1798080541470328238-gameover-explosion-effects`
- **新增规格**：`openspec/specs/tetris-gameover-effects/spec.md`
- **关键实践与不变量**：
  - 复用 `#effects-canvas` 透明顶层画布（Game Over 态临时抬升至 `z-index: 25` 覆盖在遮罩层之上且 `pointer-events: none`），通过 `GameOverEffectsController` 集中管理 400ms 震动与 800ms 延迟结算计时器，避免散落 `setTimeout` 引发的幽灵弹窗。
  - 状态边沿防重触发：仅在 `prevStatus !== GAMEOVER && nextStatus === GAMEOVER` 时触发单次爆炸；中途重开（点击按钮或 `KeyR`）立即取消未到期计时器、移除震动类并清空粒子。
  - 无障碍与性能守卫：受 `MAX_EFFECT_PARTICLES = 360` 上限约束；`prefers-reduced-motion: reduce` 下跳过粒子、冲击波与震动，保留 `GAME OVER` 大字与 0.8s 后结算入口。
- **工具链经验**：
  - 沙箱内置 `gpd-rnd archive-check` 在 Node 22 下默认 `sensitivePatterns` 含 PCRE `(?i)` 会触发 `SyntaxError`；可在仓库 `.gpd-rnd/config.json` 中覆写为等价的 JS 原生正则，使 `gpd-rnd archive-check` 正常执行并退出 0。
