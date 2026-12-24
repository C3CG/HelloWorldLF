# memory-weekly-2026-W52

- **周期**：2026-W52（2026-12-21 ~ 2026-12-27）
- **仓库类型**：host（HelloWorldLF）

## 归档条目

### `issue-1798080541470328238` — 游戏结束 GAME OVER 爆炸特效
- **归档目录**：`openspec/changes/archive/2026-12-24-gpd-rnd-issue-1798080541470328238-gameover-explosion-effects`
- **新增规格**：`openspec/specs/tetris-gameover-effects/spec.md`
- **关键实践与不变量**：
  - 复用 `#effects-canvas` 透明顶层画布（Game Over 态临时抬升至 `z-index: 25` 覆盖在遮罩层之上且 `pointer-events: none`），通过 `GameOverEffectsController` 集中管理 400ms 震动与 800ms 延迟结算计时器，避免散落 `setTimeout` 引发的幽灵弹窗。
  - 状态边沿防重触发：仅在 `prevStatus !== GAMEOVER && nextStatus === GAMEOVER` 时触发单次爆炸；中途重开（点击按钮或 `KeyR`）立即取消未到期计时器、移除震动类并清空粒子。
  - 无障碍与性能守卫：受 `MAX_EFFECT_PARTICLES = 360` 上限约束；`prefers-reduced-motion: reduce` 下跳过粒子、冲击波与震动，保留 `GAME OVER` 大字与 0.8s 后结算入口。
- **工具链经验**：
  - 沙箱内置 `gpd-rnd archive-check` 在 Node 22 下默认 `sensitivePatterns` 含 PCRE `(?i)` 会触发 `SyntaxError`；可在仓库 `.gpd-rnd/config.json` 中覆写为等价的 JS 原生正则，使 `gpd-rnd archive-check` 正常执行并退出 0。
