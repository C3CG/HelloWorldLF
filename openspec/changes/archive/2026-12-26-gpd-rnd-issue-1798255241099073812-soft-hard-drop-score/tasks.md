# Tasks: 软降/硬降加分保持现状

本轮 propose 重跑重写本文件。

- [x] **T1**（R-04 / D-01 D-02 / INV-01～INV-06 / AC-01～AC-05 AC-07）：保持 `src/engine.js` 与 `src/constants.js` 现有软降/硬降/重力计分实现，不改 `SOFT_DROP_POINTS`、`HARD_DROP_POINTS`，不让 `tick()` 加分，不把下落分乘等级。用既有引擎单测回归。
  - 范围：只读验证 `src/engine.js`、`src/constants.js`、`tests/engine.test.js`；不提交计分代码变更
  - 验收：`node --test tests/engine.test.js` 中「软降每下移 1 格 +1 分，gravity tick 不加软降分」与「Ghost Piece 计算准确，硬降落点与 Ghost 一致并按每格 +2 分累计奖励」通过；2 级硬降消行仍满足 `score === distance * 2 + 1600`；暂停态软降/硬降后分数不变。

- [x] **T2**（R-04 / D-03 / INV-07 / AC-06）：保持右侧 HUD 只刷新总分，不改 HUD 布局、不新增下落分字段。
  - 范围：只读核对 `src/main.js` 中 `statScore.textContent = formatNumber(snap.score)`
  - 验收：分数面板仍只展示本局总分；人工 Accept 确认软降/硬降后右侧总分随之更新。

- [x] **T3**（AC-01～AC-07）：运行 `npm test`，确认全部既有用例通过。
  - 范围：测试执行，不改产品语义
  - 验收：仓库根 `npm test` 退出码 0。
