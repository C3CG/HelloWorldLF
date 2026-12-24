# Design: 整行消除点赞气泡特效

## Context

- `src/effects.js:29-53`：`LineClearEffectsEngine` 已以统一模式管理 `_particles`、`_flashes`、`_texts`、`_shockwaves`。
- `src/effects.js:73-206`：`triggerLineClear({ clearedLines, clearedRowIndices, combo })` 接收消除行数、行号列表与连击数，已计算 `tierKey = clamp(clearedLines, 1, 4)`、`validRows` 与 `avgRow`。
- `src/main.js:71-94`：`dispatchLockEffects` 已将上述参数透传给 `effectsEngine.triggerLineClear(...)`，渲染循环通过 `effectsEngine.update(dt)` 与 `effectsEngine.render(effectsCtx)` 驱动。

## Decisions

- **D-01 点赞气泡配置外置（`src/constants.js`）**：
  - 新增 `MAX_EFFECT_THUMBS = 48`（并发上限，防止高频连消无界增长）。
  - 新增 `EFFECT_THUMBS_TIERS`（1~4 行梯度）：
    - `1`：`{ count: 3, baseSize: 16 }`
    - `2`：`{ count: 5, baseSize: 18 }`
    - `3`：`{ count: 7, baseSize: 20 }`
    - `4`：`{ count: 10, baseSize: 23 }`
  - 新增连击加成常量：`EFFECT_THUMBS_COMBO_BONUS_STEP = 2`、`EFFECT_THUMBS_COMBO_MAX_BONUS_STEPS = 3`、`EFFECT_THUMBS_COMBO_SIZE_STEP = 1.5`。
  - 被否备选：将数量/字号硬编码在 `src/effects.js` 中，不利于单测断言与后续调参，故沿用 `EFFECT_FIREWORK_TIERS` 的常量表模式。

- **D-02 点赞气泡数据模型与动效（`src/effects.js`）**：
  - 在 `LineClearEffectsEngine` 构造函数新增可选参数 `maxThumbs = MAX_EFFECT_THUMBS` 与实例数组 `this._thumbs = []`。
  - `triggerLineClear` 中当 `!this.reducedMotion && this.maxThumbs > 0` 时，按 `tierKey` 与 `combo >= 2` 计算生成数量 `thumbCount = thumbTier.count + comboBonusSteps * EFFECT_THUMBS_COMBO_BONUS_STEP` 及基准字号 `baseSize = thumbTier.baseSize + comboBonusSteps * EFFECT_THUMBS_COMBO_SIZE_STEP`。
  - 每个点赞气泡从被消除行中心 `centerY` 附近、横向分布在棋盘宽度内随机散开生成，记录 `{ x, y, vx, vy, swayAmp, swayFreq, phase, size, initialAlpha, ageMs, durationMs }`：
    - `vy` 为负值（向上飘动，如 `-55` ~ `-95 px/s`），`vx` 为轻度水平散开速度（如 `-28` ~ `+28 px/s`），配合轻量正弦横向摇摆。
    - `durationMs` 约 `700` ~ `1050 ms`。
    - 生成后若 `this._thumbs.length > this.maxThumbs`，通过 `splice(0, this._thumbs.length - this.maxThumbs)` 回收最旧气泡。
  - `triggerLineClear` 返回对象在保持原有字段不变的前提下新增 `thumbsSpawned`（向后兼容）。

- **D-03 Canvas 2D 纯文本渲染与生命周期集成（`src/effects.js`）**：
  - `render(ctx)` 在烟花粒子之后、浮字之前（或之后）绘制 `_thumbs`：使用 `ctx.save()` / `ctx.restore()`，`ctx.textAlign = 'center'`、`ctx.textBaseline = 'middle'`、`ctx.font = \`${Math.round(size)}px -apple-system, BlinkMacSystemFont, "Segoe UI", "Apple Color Emoji", "Segoe UI Emoji", sans-serif\``、`ctx.globalAlpha = alpha`、`ctx.fillText('👍', x, y)`，不引入外部图片资源。
  - `update(deltaMs)` 原地过滤过期气泡（`ageMs >= durationMs`）并更新坐标。
  - `hasActiveEffects()` 增加 `this._thumbs.length > 0`。
  - `clear()` 清空 `this._thumbs.length = 0`。
  - `getStats()` 增加 `thumbCount: this._thumbs.length`。
  - `setReducedMotion(enabled)` 当 `enabled === true` 且 `this._thumbs.length > 0` 时清空 `this._thumbs` 并置 `this._dirty = true`。

## Invariants

- **INV-01**：任何时刻 `this._thumbs.length <= this.maxThumbs`。
- **INV-02**：`this.reducedMotion === true` 时，`triggerLineClear` 不生成任何点赞气泡（`thumbsSpawned === 0`），且切换为 `true` 时立即清空残留气泡。
- **INV-03**：所有点赞气泡到期后 `this._thumbs.length === 0`，在无其他活跃特效时 `hasActiveEffects() === false`。
- **INV-04**：既有行高亮、浮字、烟花粒子与 Game Over 爆炸行为保持不变。

## Risks & Rollback

- **风险**：不同操作系统 Emoji 字体渲染高度略有差异，但 `textAlign = 'center'` + `textBaseline = 'middle'` 且外延 `EFFECT_STAGE_PADDING = 32` 可避免裁切。
- **回滚**：回退 `src/constants.js`、`src/effects.js`、`tests/effects.test.js` 即可完全恢复原状，无持久化副作用。

## Verification

- 运行 `npm test` 验证全部既有及新增单元测试通过（覆盖单行/多行/连击点赞生成、并发上限、向上飘动与淡出回收、`clear()`、`setReducedMotion`、`render` 调用 `fillText('👍', ...)`）。
