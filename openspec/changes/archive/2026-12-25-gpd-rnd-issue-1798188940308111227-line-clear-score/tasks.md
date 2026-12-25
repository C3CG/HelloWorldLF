# Tasks: 消行得分与浮字展示本次得分

本轮 propose 重跑重写本文件。

- [x] **T1**（R-04 / D-01 / INV-01～03 / AC-01 AC-02 AC-04）：在 `src/engine.js` 的 `_lockAndAdvance` 计算并返回 `lineClearScore`；未锁定、未消行与早退 Game Over 路径返回 `0`。禁止改 `LINE_CLEAR_SCORES`、软/硬降分值，禁止给 Combo 加分。
  - 范围：`src/engine.js`、`tests/engine.test.js`
  - 验收：1 级消 4 行时 `lineClearScore === 800` 且 `score` 增量含该值；`lines=8` 再消 4 行仍按等级 1 得到 800 后升到 2 级；连续消行第二次不加连击分；软降 +1、硬降每格 +2 回归通过。

- [x] **T2**（R-02 / D-02 / INV-02 INV-04 INV-05 / AC-03 AC-05）：`triggerLineClear` 接收 `lineClearScore`，主标签格式为 `TETRIS! +800` 这类 `等级文案 +得分`；Combo ≥ 2 仍绘制 `COMBO xN`。禁止特效层重算分数。
  - 范围：`src/effects.js`、`tests/effects.test.js`
  - 验收：传入 `clearedLines: 4` 与 `lineClearScore: 800` 时 `fillText` 出现 `TETRIS! +800`；Combo 3 仍出现 `COMBO x3`；`clearedLines <= 0` 不生成浮字。

- [x] **T3**（R-02 / D-03 / AC-03 AC-04）：`dispatchLockEffects` 将锁定结果中的 `lineClearScore` 传给 `triggerLineClear`。禁止用锁定前后总分差分代替该字段。
  - 范围：`src/main.js`、`tests/effects.test.js`
  - 验收：`dispatchLockEffects` 在 `clearedLines > 0` 且未进入 GAMEOVER 时把 `lineClearScore` 传到特效引擎；进入 GAMEOVER 仍走爆炸分支、不展示消行浮字。

- [x] **T4**（AC-01～AC-05）：运行 `npm test`，确认全部既有与新增用例通过。
  - 范围：测试执行，不改产品语义
  - 验收：仓库根 `npm test` 退出码 0。
