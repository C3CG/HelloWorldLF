# Tasks: 俄罗斯方块消行烟花视觉特效

- [x] **T-01** (`R-01`, `D-03`, `INV-01`): 在 `src/constants.js` 中新增消行特效常量（`MAX_EFFECT_PARTICLES = 360`、`EFFECT_STAGE_PADDING = 32`、1–4 行烟花梯度配置、高亮与浮字时长及配色）。
  - 防偏约束：不修改既有棋盘尺寸、计分、下落速度或音频常量。
  - 完成证据：`src/constants.js` 导出上述只读常量，既有单测全部通过。

- [x] **T-02** (`R-01`, `R-02`, `D-02`): 扩展 `src/engine.js`，维护 `combo` 并在 `_clearFullLines()` / `_lockAndAdvance()` / `softDrop()` / `tick()` / `hardDrop()` 中返回 `clearedRowIndices` 与 `combo`（保持 `clearedLines` 向后兼容）。
  - 防偏约束：不改变任何计分、升级、碰撞或 Game Over 判定规则。
  - 完成证据：`tests/engine.test.js` 补充 `clearedRowIndices` 与 `combo` 递增/归零/重开重置用例并通过。

- [x] **T-03** (`R-01`, `R-02`, `R-04`, `D-03`, `INV-01`, `INV-04`): 新增 `src/effects.js` 实现 `LineClearEffectsEngine`，包含 1–4 行烟花梯度、Combo 增强、360 粒子上限裁剪、消除行短暂高亮、轻量级浮字提示、`prefers-reduced-motion` 降级、`update(deltaMs)`、`render(ctx)` 与 `clear()`。
  - 防偏约束：纯 Canvas 2D，零第三方依赖，不调用 `SoundEngine`。
  - 完成证据：`tests/effects.test.js` 覆盖梯度、Combo、粒子上限、降级、推进与清空，全部通过。

- [x] **T-04** (`R-03`, `R-04`, `D-01`, `INV-02`, `INV-03`): 更新 `index.html`、`styles.css` 与 `src/main.js`，在 `.board-stage` 叠加透明顶层 `#effects-canvas`（`pointer-events: none`、`z-index: 15`，`.overlay` 显式 `z-index: 20`），接入消行触发、主循环帧更新、暂停冻结、结束/重开清空及 `prefers-reduced-motion` 监听。
  - 防偏约束：不阻塞下落/移动/旋转/暂停/重开操作，不遮挡活动方块与状态弹窗。
  - 完成证据：`npm test` 全量单测通过，且浏览器端消行特效、暂停冻结与结束/重开清空验证通过。
