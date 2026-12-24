## ADDED Requirements

### Requirement: R-05 消行点赞气泡特效
系统 SHALL 在整行消除（1–4 行）时，在保留既有行高亮、浮字提示与烟花粒子的同时，于 `#effects-canvas` 上从被消除行附近生成多个点赞（`👍`）气泡图标，向上散开飘动并平滑淡出；点赞数量与尺寸 SHALL 随消除行数及连击（`combo >= 2`）增强，并纳入并发上限、生命周期清理与 `prefers-reduced-motion` 降级管理。

#### Scenario: 单行消除触发点赞气泡向上散开并淡出
- **WHEN** 玩家单次消除 1 行且未开启 `prefers-reduced-motion`
- **THEN** 系统在保留既有行闪烁、浮字与烟花粒子的同时，在被消除行附近生成多个 `👍` 点赞气泡，气泡向上散开飘动并随时间平滑淡出，动画结束后自动回收且 `hasActiveEffects()` 恢复为 `false`

#### Scenario: 多行消除与连击增强点赞数量与尺寸
- **WHEN** 玩家单次消除多行（2~4 行，如 Double / Triple / Tetris）或连续消行（`combo >= 2`）
- **THEN** 系统生成的 `👍` 点赞气泡数量明显多于单行消除，且图标尺寸随消除行数与连击强度适度放大

#### Scenario: 并发上限与生命周期清理
- **WHEN** 连续高频消行触发大量点赞气泡，或游戏触发 `clear()`（如重开 / Game Over）
- **THEN** 同屏活跃点赞气泡数不超过配置上限（默认 `MAX_EFFECT_THUMBS`），超出时回收最旧气泡；调用 `clear()` 后所有活跃点赞气泡立即清空且 `hasActiveEffects()` 为 `false`

#### Scenario: 系统开启 prefers-reduced-motion 时跳过点赞气泡
- **WHEN** 浏览器匹配 `prefers-reduced-motion: reduce` 或运行时切换 `setReducedMotion(true)`
- **THEN** 消行时不生成点赞气泡，且切换开启时立即清空当前活跃的点赞气泡
