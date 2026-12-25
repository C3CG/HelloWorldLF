# Carry-over list v2

| 条目编号 | 等级 | 来源轮次 | 处置 | 复现命令 | 验收锚点 |
|---|---|---|---|---|---|
| DR-L1-01 | P1 | design-review-round1 | Apply 补齐 AC-04 任务级断言：2 级 Tetris `lineClearScore === 1600` 且浮字 `TETRIS! +1600`；硬降奖励不计入 `lineClearScore`/浮字 | `node --test tests/engine.test.js tests/effects.test.js` | `specs/tetris-line-clear-effects/spec.md` 场景「浮字得分随等级变化且不含下落奖励」；`design.md` AC-04 |
| DR-L1-02 | P2 | design-review-round1 | T1 补 `engine.level = 2` 时 1–4 行得分/`lineClearScore` 断言，避免只覆盖 1 级 | `node --test tests/engine.test.js` | `src/engine.js:346`；`tests/engine.test.js` 现有 1–4 行计分用例 |
| DR-L1-03 | P2 | design-review-round1 | T2 补 reduced-motion 下浮字仍绘制 `TETRIS! +800` | `node --test tests/effects.test.js` | `design.md` INV-05；`tests/effects.test.js` reduced-motion 用例 |
