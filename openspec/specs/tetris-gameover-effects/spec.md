# tetris-gameover-effects Specification

## Purpose

TBD - created by archiving change gpd-rnd-issue-1798080541470328238-gameover-explosion-effects. Update Purpose after archive.

## Requirements

### Requirement: R-01 GAME OVER 大字弹性爆出、中心粒子爆炸与轻微屏幕震动
系统 SHALL 在游戏状态首次切换为 `GAMEOVER` 的瞬间，居中展示全大写 `GAME OVER` 大字并播放由小到大的弹性爆出动效，同时在棋盘中心触发多层次粒子向四周炸开（自然消散）与持续约 0.3~0.5 秒的轻微屏幕震动；本次变更仅提供纯视觉特效，不新增或修改音效。

#### Scenario: 游戏结束瞬间触发大字、中心粒子爆炸与轻微震动
- **WHEN** 玩家方块锁定导致游戏状态从 `playing` 首次切换为 `gameover`
- **THEN** 系统立即清空残留消行特效，居中展示全大写 `GAME OVER` 大字并播放弹性爆出动画，棋盘中心生成向四周扩散的爆炸粒子与冲击波（总数不超过 360），且游戏容器触发持续约 400ms 的轻微震动，粒子随时间自然消散。

#### Scenario: 纯视觉特效不改动既有音效行为
- **WHEN** Game Over 爆炸特效触发
- **THEN** 特效模块仅驱动 Canvas 与 DOM/CSS 视觉渲染，不新增或修改 `SoundEngine` 音频合成逻辑。

### Requirement: R-02 约 0.8 秒延迟展示得分与重新开始按钮
系统 SHALL 在 Game Over 特效触发约 0.8 秒（800ms）后，在 `GAME OVER` 大字下方平滑展示本局最终得分、历史最高分/消行摘要以及“重新开始”按钮。

#### Scenario: 延迟 0.8 秒后显示结算区域
- **WHEN** 游戏进入 `gameover` 状态且经过 800ms 且玩家未中途重开
- **THEN** `GAME OVER` 大字下方的结算区域切换为可见且可交互状态，展示最终得分与“重新开始”按钮。

### Requirement: R-03 重新开始立即清空文字、粒子与未到期计时器
系统 SHALL 在玩家点击“重新开始”按钮（或按 `R` 键重开）时，立即清空 `GAME OVER` 遮罩与文字、取消未到期的震动与 0.8 秒结算计时器，并清空所有残留爆炸粒子与冲击波，确保下一局无任何视觉或状态残留。

#### Scenario: 结算展示后点击重新开始彻底清理
- **WHEN** 结算区域已显示且玩家点击“重新开始”按钮
- **THEN** `GAME OVER` 文字、结算区域与所有残留爆炸粒子立即清空，棋盘重置进入新对局。

#### Scenario: 特效播放中途重开取消延迟结算计时器
- **WHEN** 游戏进入 `gameover` 后不足 800ms（如 300ms）时玩家触发重开
- **THEN** 屏幕震动、粒子与 800ms 结算计时器立即取消并清零，后续时间推进超过 800ms 时不会误弹出结算区域。

### Requirement: R-04 粒子性能上限与 prefers-reduced-motion 降级
系统 SHALL 保证 Game Over 爆炸粒子总数不超过全局粒子上限（360）；当桌面浏览器开启 `prefers-reduced-motion: reduce` 时，系统 SHALL 跳过粒子爆炸、冲击波与屏幕震动，但仍正常展示 `GAME OVER` 大字与结算入口。

#### Scenario: 开启 prefers-reduced-motion 时降级展示
- **WHEN** 浏览器匹配 `prefers-reduced-motion: reduce` 且游戏进入 `gameover`
- **THEN** 系统不生成爆炸粒子与冲击波、不触发屏幕震动，但仍居中展示 `GAME OVER` 大字并在约 800ms 后展示得分与“重新开始”按钮。
