# Design: 俄罗斯方块消行烟花视觉特效

- **Change ID**: `gpd-rnd-issue-1798016707100965886-tetris-line-clear-effects`
- **关联规格**: `specs/tetris-line-clear-effects/spec.md`

## 1. 设计决策（ADR）

- **D-01 独立透明顶层 Canvas 叠加层**：
  - 在 `.board-stage` 内新增 `#effects-canvas`（`position: absolute; inset: -32px; pointer-events: none; z-index: 15`），覆盖 280×560 棋盘及四周 32px 外延区域（总逻辑尺寸 344×624），背景完全透明。
  - **层级**：`#board-canvas`（默认层） < `#effects-canvas`（`z-index: 15`） < `.overlay`（`z-index: 20`），确保烟花在棋盘与外延自由绽放，同时暂停/结束弹窗始终清晰可读。
  - **被否备选**：直接画在 `#board-canvas` 内——无法覆盖棋盘外延区域，且每次特效帧需重绘整个棋盘。
- **D-02 引擎向后兼容扩展消行元数据**：
  - 在 `src/engine.js` 中为 `TetrisEngine` 增加 `this.combo = 0`（`start()` 中重置为 0）。
  - `_clearFullLines()`（`src/engine.js:275-283`）先收集所有满行索引 `clearedRowIndices`，再过滤并补空行，返回 `{ cleared, clearedRowIndices }`。
  - `_lockAndAdvance()`（`src/engine.js:285-320`）在 `cleared > 0` 时递增 `this.combo`，否则将 `this.combo` 归零，并返回 `{ clearedLines: cleared, clearedRowIndices, combo: this.combo }`。
  - `softDrop()`、`tick()`、`hardDrop()` 保留既有 `clearedLines` 字段，增量附加 `clearedRowIndices` 与 `combo`，确保既有 `tests/engine.test.js` 零破坏。
- **D-03 纯逻辑与渲染分离的 `LineClearEffectsEngine` (`src/effects.js`)**：
  - 将粒子生成、梯度计算、物理步进、粒子上限裁剪、暂停冻结、清空与降级判定全部封装为不依赖 DOM 的纯类，支持在 Node 22 `node:test` 中注入伪随机函数与 `reducedMotion` 开关做确定性单元测试。
  - **烟花梯度配置 (`src/constants.js`)**：
    - `1` 行：2 朵，基础半径倍率 `1.0`，单朵 18 粒子
    - `2` 行：4 朵，基础半径倍率 `1.12`，单朵 20 粒子
    - `3` 行：6 朵，基础半径倍率 `1.25`，单朵 22 粒子
    - `4` 行（Tetris）：9 朵，基础半径倍率 `1.45`，单朵 26 粒子，双层多色爆炸
    - Combo 增强（`combo >= 2`）：额外朵数 `Math.min(combo - 1, 3)`，半径倍率额外 `+0.08 * Math.min(combo - 1, 3)`。
  - **粒子透明度与尺寸约束**：粒子采用半透明发光圆点（半径 1.8–3.4px，初始 alpha ≤ 0.88 并快速衰减），浮字采用半透明描边字体且位于消行区域附近并向上飘散，确保不遮挡当前活动方块辨识。
- **D-04 性能不变量与生命周期**：
  - **INV-01**：任何时刻 `particles.length <= MAX_EFFECT_PARTICLES`（默认 `360`）；新增粒子前若超限则从数组头部移除最旧粒子。
  - **INV-02**：`frame(now)`（`src/main.js:309-346`）仅在 `engine.status === GAME_STATES.PLAYING` 时调用 `effectsEngine.update(delta)` 与重绘，暂停（`PAUSED`）时不调用 `update` 也不清空画布，自然实现**暂停冻结**。
  - **INV-03**：进入 `GAMEOVER` 或调用 `startOrRestart()` 时立即调用 `effectsEngine.clear()` 并清屏，保证无残留粒子。
  - **INV-04**：当 `prefers-reduced-motion: reduce` 生效时，`triggerLineClear()` 不生成任何烟花粒子（`particles.length === 0`），仅生成低强度短暂行高亮（alpha ≤ 0.35，160ms）与柔和静态浮字。

## 2. 接口契约

- `TetrisEngine` 返回值（`src/engine.js`）：
  - `softDrop()` → `{ moved, locked, clearedLines, clearedRowIndices, combo }`
  - `tick()` → `{ moved, locked, clearedLines, clearedRowIndices, combo }`
  - `hardDrop()` → `{ distance, locked, clearedLines, clearedRowIndices, combo }`
- `LineClearEffectsEngine`（`src/effects.js`）：
  - `constructor({ boardWidth, boardHeight, padding, maxParticles, reducedMotion, random })`
  - `setReducedMotion(enabled)`
  - `triggerLineClear({ clearedLines, clearedRowIndices, combo })`
  - `update(deltaMs)` → 返回 `boolean`（是否仍有活跃特效或本帧需要重绘）
  - `render(ctx)`
  - `clear()`
  - `getStats()` → `{ particleCount, flashCount, textCount, hasActiveEffects }`

## 3. 架构审查维度

- **性能**: 粒子上限 360 + 轻量 Canvas 2D 圆形/矩形绘制，单帧耗时 < 1ms；无活跃特效时跳过画布重绘。
- **可靠性**: `window.matchMedia` 缺失时安全降级为 `reducedMotion = false`；`deltaMs` 钳制上限（≤ 100ms）避免切标签页后粒子瞬间飞出。
- **可维护性与可测试性**: `src/effects.js` 零 DOM 强依赖，100% 可由 `node:test` 覆盖。
- **安全/权限**: 纯前端本地渲染，无网络请求与用户输入执行。

## 4. 迁移与回滚

- **迁移**: 无数据或配置迁移。
- **回滚**: 移除 `src/effects.js`、`tests/effects.test.js`，还原 `index.html`/`styles.css`/`src/main.js`/`src/engine.js`/`src/constants.js` 增量改动即可完全回滚。

## 5. 验收映射

- `R-01` → `tests/effects.test.js`（1–4 行梯度 + Tetris 半径/色彩 + Combo 增强）
- `R-02` → `tests/effects.test.js` + `tests/engine.test.js`（`clearedRowIndices` + 行高亮 + 浮字 + 无音效耦合）
- `R-03` → `index.html` / `styles.css`（`pointer-events: none`、透明顶层、`z-index` 层级）
- `R-04` → `tests/effects.test.js`（360 粒子上限、暂停冻结、`clear()` 清空、`prefers-reduced-motion` 降级）
