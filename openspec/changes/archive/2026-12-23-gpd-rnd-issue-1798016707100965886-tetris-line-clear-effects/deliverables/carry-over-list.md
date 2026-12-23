# Carry-Over List (v2)

- **Change ID**: `gpd-rnd-issue-1798016707100965886-tetris-line-clear-effects`

| 条目编号 | 等级 | 来源轮次 | 处置 | 复现命令 | 验收锚点 |
|---|---|---|---|---|---|
| P1-01 | P1 | design-review-round1 | Apply（`T-04`）修复：`#effects-canvas` 采用 `inset: -24px` 对齐 `.board-stage` 的 `padding: 8px` 与逻辑画布 `344×624`，窄屏 `≤640px` 保持等比对齐且无水平溢出 | `rg -n "effects-canvas|inset" styles.css index.html` | `styles.css`（`#effects-canvas` 定位与窄屏规则）及浏览器实测行高亮对齐 |
| P1-02 | P1 | design-review-round1 | Apply（`T-02`/`T-04`）修复：引擎所有返回分支统一附带 `clearedRowIndices` 与 `combo`；锁定后若进入 `GAMEOVER` 则仅 `effectsEngine.clear()` 不触发新烟花 | `npm test` | `tests/engine.test.js`（未锁定/早退/Game Over 返回形状用例）与 `src/main.js` 派发顺序 |
| P2-01 | P2 | design-review-round1 | 验收阶段对照 `tasks.md` 的 `T-01`–`T-04` 核验 `R-01`–`R-04` 闭环 | `openspec validate "gpd-rnd-issue-1798016707100965886-tetris-line-clear-effects" --strict` | `tasks.md` 与 Verify 验收记录 |
| P2-02 | P2 | design-review-round1 | Apply（`T-04`）顺手防护：`matchMedia` 动态监听前判断 `typeof mq.addEventListener === 'function'` | `rg -n "matchMedia|addEventListener" src/main.js` | `src/main.js` 降级监听代码 |
