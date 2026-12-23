# Proposal: 俄罗斯方块消行烟花视觉特效

- **Change ID**: `gpd-rnd-issue-1798016707100965886-tetris-line-clear-effects`
- **工单号**: `issue-1798016707100965886`
- **流程**: 启用 `gpd-rnd` / `spec-driven`（分级：L1）
- **消费方集合 (`consumerKinds`)**: `["web-ui"]`

## Why

当前 Web 俄罗斯方块游戏（`HelloWorldLF`）已完成核心玩法与 8-bit 音效，但在整行消除时棋盘行直接消失，缺乏直观的视觉爽感与多行消除反馈。新增按消除行数递增的烟花粒子特效、消除行短暂高亮动画与轻量级浮字提示，可在零外部依赖、不阻塞操作的前提下显著增强消行反馈与多行/连击成就感。

## 现状与依据（简化反交底）

- **代码现状锚点**:
  - `src/engine.js:275-320`：`_clearFullLines()` 过滤满行后仅返回消除行数 `cleared`（整数），`_lockAndAdvance()` 更新分数/行数/等级后返回 `cleared`，未记录被消除的行号列表与连续消行连击数（Combo）。
  - `src/engine.js:236-273`：`softDrop()`、`tick()`、`hardDrop()` 返回 `{ moved/distance, locked, clearedLines }`，可在保持既有字段向后兼容的前提下增量补充 `clearedRowIndices` 与 `combo`。
  - `src/main.js:168-187`：`startOrRestart()` 与 `handlePauseToggle()` 管理游戏重开与暂停/继续状态切换，是清空残留粒子与控制动画冻结的统一入口。
  - `src/main.js:309-346`：`frame(now)` 主循环基于 `requestAnimationFrame` 运行，当前仅在 `engine.status === GAME_STATES.PLAYING` 时推进下落，适合同步驱动特效帧更新与渲染。
  - `index.html:11-38` 与 `styles.css:47-80`：`.board-stage` 采用 `position: relative` 包裹 `#board-canvas`（280×560）及各状态 `.overlay`，可直接叠加透明顶层 `#effects-canvas`（`pointer-events: none`）覆盖棋盘及外延区域。
- **本地记忆检索**: `openspec/specs/index.md` 已命中 `tetris-game` 与 `tetris-sound-effects`；`openspec/changes/archive/index.md` 命中对应两次归档；持久记忆检索：未配置。
- **澄清依据**: 上游澄清已全部关闭，明确：
  1. 烟花梯度：1 行 1–2 朵、2 行 3–4 朵、3 行 5–6 朵、4 行（Tetris）8+ 朵并增强爆炸半径与色彩层次；Combo 叠加小幅增强。
  2. 显示区域与交互：覆盖游戏画布及棋盘外延区域，顶层透明，`pointer-events: none` 不拦截键盘/鼠标事件、不阻塞下落移动、不遮挡活动方块辨识。
  3. 辅助动效与音效：消除行短暂高亮 + 烟花粒子 + 轻量级浮字提示；纯视觉特效，不含音效。
  4. 性能与边界：同屏最大粒子数上限防掉帧；暂停冻结、结束/重开清空；支持 `prefers-reduced-motion` 降级。

## What Changes

1. **引擎消行元数据扩展 (`src/engine.js`)**：
   - 在 `TetrisEngine` 中维护 `combo`（连续消行计数，未消行锁定或重开时归零）。
   - `_clearFullLines()` 同时记录被消除的行号 `clearedRowIndices`，并在 `softDrop()`、`tick()`、`hardDrop()` 的返回值中增量附加 `clearedRowIndices` 与 `combo`（完全兼容既有 `clearedLines` 字段）。
2. **纯前端消行特效引擎 (`src/effects.js`, `src/constants.js`)**：
   - 新增 `LineClearEffectsEngine`，管理三类纯 Canvas 2D 视觉元素：消除行短暂高亮条、分级烟花粒子、轻量级浮字提示（`SINGLE` / `DOUBLE` / `TRIPLE` / `TETRIS!` 及 `COMBO xN`）。
   - 按单次消除行数实现烟花梯度（1 行 2 朵、2 行 4 朵、3 行 6 朵、4 行 9 朵并增强半径与多色层次），Combo ≥ 2 时叠加小幅增强（额外朵数与半径微增）。
   - 强制同屏最大粒子数上限（`MAX_EFFECT_PARTICLES = 360`），超限时裁剪/回收旧粒子，确保帧率稳定。
   - 支持 `prefers-reduced-motion: reduce` 降级：关闭烟花粒子爆发，仅保留低强度短暂行高亮与柔和提示。
   - 提供 `update(deltaMs)`（仅在 `PLAYING` 态推进，实现暂停冻结）、`clear()`（结束/重开立即清空）与 `render(ctx)`。
3. **透明顶层特效画布与主循环接入 (`index.html`, `styles.css`, `src/main.js`)**：
   - 在 `.board-stage` 内新增透明 `#effects-canvas`（外延覆盖棋盘四周、`pointer-events: none`、位于 `#board-canvas` 之上且低于暂停/结束弹窗 `.overlay`）。
   - 在 `src/main.js` 中将消行事件接入特效触发，主循环 `frame` 驱动特效更新与绘制；暂停时冻结特效画面，游戏结束或重开时清空残留粒子。
4. **单元测试 (`tests/effects.test.js`, `tests/engine.test.js`)**：
   - 使用 Node 22 `node:test` 验证引擎 `clearedRowIndices`/`combo` 计算、烟花梯度与 Combo 增强、粒子上限不变量、暂停冻结、结束/重开清空以及 `prefers-reduced-motion` 降级。

## Capabilities

- `tetris-line-clear-effects`: 俄罗斯方块消行纯视觉特效（按消行数与 Combo 递增的烟花粒子、消除行短暂高亮、轻量级浮字提示、透明顶层非阻塞叠加、粒子上限、暂停冻结、结束/重开清空及 `prefers-reduced-motion` 降级）。

## Non-Goals（范围外）

- 不新增或修改任何音效（音效已由 `tetris-sound-effects` 独立提供）。
- 不引入任何第三方动画/粒子库、图片精灵或 WebGL 依赖。
- 不改变既有俄罗斯方块计分规则、下落速度曲线、碰撞判定或键盘映射。
- 不提供额外的特效开关 UI 控件（降级遵循系统 `prefers-reduced-motion` 偏好）。

## Impact

- **新增文件**: `src/effects.js`、`tests/effects.test.js`。
- **修改文件**: `src/constants.js`、`src/engine.js`、`src/main.js`、`index.html`、`styles.css`、`tests/engine.test.js`。
- **拆分建议**: 未触发（单仓、单 capability、任务切片 ≤ 8）。
- **澄清状态**: 全部需求条目已通过澄清确认，无未决阻塞项。
- **歧义探针结论**:
  - `歧义探针：仅（做纯视觉特效，不包含音效） → 该状态下主流程是否仍走通：是（消行视觉特效独立渲染，既有音效与游玩主流程完整走通）`
  - `歧义探针：不（包含音效 / 拦截事件 / 阻塞操作 / 遮挡活动方块） → 该状态下主流程是否仍走通：是（透明顶层画布设置 pointer-events: none 且与引擎主循环解耦，游玩操作完整走通）`
  - `歧义探针：默认（按澄清默认方案） → 该状态下主流程是否仍走通：是（所有梯度、边界与降级策略均已明确固化，无待决项）`
