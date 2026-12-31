# Tasks: 本局积分徽章

- [x] **T1**（R-01 / R-02 / D-01 / D-02 / INV-01 INV-02 / AC-02 AC-03 AC-04 AC-05）：新增 `deriveScoreBadges(score)`，按 `floor(score/100)` 计算累计 ⭐、剩余 ⭐ 与 🌙。禁止改 `TetrisEngine` 计分公式与 `_addScore`。
  - 范围：建议 `src/badges.js`、`tests/badges.test.js`（或并入现有测试文件）
  - 验收：99→(0,0)；100→(1,0)；200→(2,0)；300→(3,0)；1000→(0,1)；1100→(1,1)；2000→(0,2)。

- [x] **T2**（R-04 / D-03 / AC-01 AC-06）：在 `index.html` 右侧 `.stat-grid` 增加「徽章」`.card`，样式跟随现有 `.card`；待开始即可见。禁止改 Game Over 结算区。
  - 范围：`index.html`、必要时 `styles.css`
  - 验收：页面含标签「徽章」的卡片；初始展示 `0 ⭐ · 0 🌙`（数量为 0 个 ⭐、0 个 🌙；句式以 D-03 为准）。

- [x] **T3**（R-03 / R-04 / D-03 / D-04 / INV-03 INV-04 INV-05 / AC-01 AC-05 AC-06 AC-07）：`initGame` 绑定徽章节点；`syncUi` 用当前 `snap.score` 派生并刷新徽章。暂停/继续/Game Over 不清零。禁止写入 `localStorage`，禁止改 `saveHighScore` / `loadHighScore`。
  - 范围：`src/main.js`
  - 验收：分数变化后 HUD 徽章与派生结果一致；本局到 1000/1100/2000 时卡片分别为 `0 ⭐ · 1 🌙`、`1 ⭐ · 1 🌙`、`0 ⭐ · 2 🌙`；重开后回到 `0 ⭐ · 0 🌙`；最高分仍走既有存储。

- [x] **T4**（AC-01～AC-07）：运行 `npm test`，确认既有与新增用例通过。
  - 范围：测试执行，不改产品语义
  - 验收：仓库根 `npm test` 退出码 0。
