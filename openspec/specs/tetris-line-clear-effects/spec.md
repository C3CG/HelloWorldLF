# tetris-line-clear-effects Specification

## Purpose

TBD - created by archiving change gpd-rnd-issue-1798016707100965886-tetris-line-clear-effects. Update Purpose after archive.

## Requirements

### Requirement: R-01 消行烟花梯度与连击增强
系统 SHALL 在单次整行消除（1–4 行）时触发纯 Canvas 2D 烟花粒子特效，烟花数量、爆炸半径与色彩层次 SHALL 随单次消除行数递增，并在连续消行（Combo ≥ 2）时叠加小幅增强。

#### Scenario: 单次消除 1–3 行按梯度绽放烟花
- **WHEN** 玩家单次消除 1 行、2 行或 3 行
- **THEN** 系统分别触发 1–2 朵、3–4 朵、5–6 朵烟花爆炸（默认 2 / 4 / 6 朵）

#### Scenario: 单次消除 4 行（Tetris）触发增强烟花
- **WHEN** 玩家单次消除 4 行（Tetris）
- **THEN** 系统触发 ≥ 8 朵烟花（默认 9 朵），并显著提升爆炸半径与多色层次

#### Scenario: 连续消行（Combo）叠加小幅增强
- **WHEN** 玩家连续两次及以上锁定均发生消行（Combo ≥ 2）
- **THEN** 系统在基础烟花梯度之上叠加额外烟花朵数（最多 +3 朵）与小幅半径增强；若某次锁定未消行则 Combo 归零

### Requirement: R-02 消除行短暂高亮与轻量级浮字提示
系统 SHALL 在整行消除时同步展示被消除行的短暂高亮动画，并附带不遮挡当前活动方块的轻量级浮字提示；本次变更仅提供纯视觉特效，不新增或改动音效。

#### Scenario: 消行触发对应行短暂高亮与浮字提示
- **WHEN** 棋盘第 `r` 行（或某组行号）被整行消除
- **THEN** 系统在对应行位置绘制短暂高亮闪光（约 220ms 淡出），并展示对应消行等级浮字（`SINGLE`/`DOUBLE`/`TRIPLE`/`TETRIS!`；Combo ≥ 2 时附带 `COMBO xN`）

#### Scenario: 仅纯视觉特效不影响既有音效
- **WHEN** 消行特效触发
- **THEN** 特效模块不调用或修改 `SoundEngine` 行为，仅渲染视觉元素

### Requirement: R-03 透明顶层覆盖与非阻塞交互
系统 SHALL 使用置于棋盘顶层的透明特效画布覆盖整个棋盘及外延区域，且不拦截任何键盘/鼠标事件、不阻塞方块下落与移动操作、不遮挡当前活动方块辨识。

#### Scenario: 特效播放期间操作完全不阻塞
- **WHEN** 烟花与高亮特效正在播放
- **THEN** 特效画布具备 `pointer-events: none` 与透明背景，玩家可立即继续左右移动、旋转、软降、硬降或暂停，当前活动方块清晰可辨

### Requirement: R-04 性能上限、生命周期控制与减少动态降级
系统 SHALL 限制同屏最大粒子数以防止掉帧；在游戏暂停时冻结特效动画；在游戏结束或重新开始时清空全部残留特效；在系统开启 `prefers-reduced-motion: reduce` 时自动降级。

#### Scenario: 同屏粒子数不超过上限
- **WHEN** 连续多次消行或 Tetris 触发大量烟花粒子
- **THEN** 同屏活跃粒子总数始终不超过配置上限（默认 360），超出时回收最旧粒子或限制新增数量

#### Scenario: 游戏暂停时冻结烟花动画
- **WHEN** 特效播放期间玩家暂停游戏（`PAUSED`）
- **THEN** 特效动画停止推进并保持当前帧静止，继续游戏（`PLAYING`）后恢复推进

#### Scenario: 游戏结束或重新开始时清空残留特效
- **WHEN** 游戏进入 `GAMEOVER` 或玩家触发重新开始（`restart`）
- **THEN** 所有活跃粒子、行高亮与浮字提示立即清空，特效画布无残留

#### Scenario: 系统开启 prefers-reduced-motion 时自动降级
- **WHEN** 浏览器匹配 `prefers-reduced-motion: reduce`
- **THEN** 系统不生成烟花粒子爆发，仅保留低强度短暂行高亮与柔和提示
