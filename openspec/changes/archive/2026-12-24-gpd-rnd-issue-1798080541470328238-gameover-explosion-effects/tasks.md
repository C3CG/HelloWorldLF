# Tasks: 游戏结束 GAME OVER 爆炸特效

- [x] 1. **核对并完善 Game Over 爆炸粒子与时序控制器实现**（对应 `R-01`, `R-02`, `R-03`, `R-04`, `D-01`, `D-02`, `D-03`, `INV-01..04`）
  - 范围：`src/constants.js`、`src/effects.js`、`src/main.js`、`index.html`、`styles.css`
  - 防偏约束：不得新增或修改 `src/audio.js` 音效逻辑；不得改动 `localStorage` 存储契约与既有消行梯度。
  - 完成证据：核对 `triggerGameOverExplosion()`、`GameOverEffectsController`、`dispatchLockEffects()`、`startOrRestart()` 及 CSS 关键帧与本规格完全一致，若有偏差则修正。

- [x] 2. **运行并核验单元测试覆盖**（对应 `R-01..R-04`, `INV-01..04`）
  - 范围：`tests/effects.test.js`、`tests/engine.test.js`、`tests/audio.test.js`
  - 完成证据：执行 `npm test` 全部通过（exit 0），覆盖 Game Over 爆炸粒子、400ms 震动、800ms 延迟结算、300ms 中途重开清理及 `prefers-reduced-motion` 降级。

- [x] 3. **桌面端浏览器视觉与交互验收**（对应 `R-01..R-03`）
  - 范围：桌面端浏览器实跑对局直至 Game Over 并点击“重新开始”。
  - 完成证据：确认 `GAME OVER` 全大写大字居中弹性爆出、中心粒子炸开并自然消散、约 0.8s 后下方显示得分与“重新开始”按钮、点击重开后文字与粒子彻底清空无残留且动效流畅不卡顿。
