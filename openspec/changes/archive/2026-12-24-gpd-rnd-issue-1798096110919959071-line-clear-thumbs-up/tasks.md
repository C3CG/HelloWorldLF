# Tasks: 整行消除点赞气泡特效

- [x] **T1**（R-05 / D-01）：在 `src/constants.js` 中新增点赞气泡配置常量（`MAX_EFFECT_THUMBS`、`EFFECT_THUMBS_TIERS`、`EFFECT_THUMBS_COMBO_BONUS_STEP`、`EFFECT_THUMBS_COMBO_MAX_BONUS_STEPS`、`EFFECT_THUMBS_COMBO_SIZE_STEP`）。
  - 范围：`src/constants.js`
  - 验收：常量导出且 `Object.freeze`，1~4 行数量与字号严格递增。

- [x] **T2**（R-05 / D-02, D-03 / INV-01~04）：在 `src/effects.js` 的 `LineClearEffectsEngine` 中实现点赞气泡的生成、更新、渲染与生命周期管理（`constructor`、`triggerLineClear`、`update`、`render`、`clear`、`hasActiveEffects`、`getStats`、`setReducedMotion`）。
  - 范围：`src/effects.js`（禁止改动既有行高亮、浮字、烟花粒子与 Game Over 爆炸逻辑）
  - 验收：消行时生成 `👍` 气泡并随行数/连击增强；`update` 驱动向上散开飘动并到期回收；`render` 调用 `fillText('👍', ...)` 并随进度淡出；`clear` / `setReducedMotion(true)` 立即清空。

- [x] **T3**（R-05 / INV-01~04）：在 `tests/effects.test.js` 中补充点赞气泡单元测试，并运行 `npm test` 确认全部测试通过。
  - 范围：`tests/effects.test.js`
  - 验收：`npm test` 退出码为 0，新增用例覆盖单行/多行/连击梯度、并发上限、动画回收、`clear()`、`setReducedMotion` 与 `render` 绘制 `👍`。
