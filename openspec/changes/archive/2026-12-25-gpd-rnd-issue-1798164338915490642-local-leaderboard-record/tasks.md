# Tasks: 本地 Top 5 历史排行榜与破纪录提示动效

验收分层：下列 1–6 为 Spec 自测（单测/静态契约）；第 7 条为人工 Accept（浏览器布局与动效），不得标为单测门禁。

## Work Units

默认串行：存储契约 → 页面结构 → 主循环编排 → 测试。无并行写单元。

## 任务

- [x] 1. 在 `src/constants.js` 新增 `LEADERBOARD_STORAGE_KEY='tetris_leaderboard_v1'` 与 `LEADERBOARD_LIMIT=5`。范围：仅常量。禁止改 `STORAGE_KEY`。断言：旧 key 字符串不变。证据：阅读常量 diff。对应：D-01 INV-01 R-03
- [x] 2. 在 `src/storage.js` 实现 D-02 四个函数与 Entry 校验/排序/截断。范围：storage 模块。禁止在 `main.js` 直接 parse 排行榜 JSON。禁止改 `loadHighScore`/`saveHighScore` 语义。断言：损坏数据返回 `[]` 或过滤；`score<=0` 不写入。证据：任务 6 单测。对应：D-02 D-07 R-01 R-02 R-03
- [x] 3. 更新 `index.html` 与 `styles.css`：插入 `#leaderboard-panel`、`#leaderboard-list`、`#leaderboard-empty`、`#new-record-badge`；桌面三栏、窄屏折叠；reduced-motion 关闭新纪录动画。禁止破坏 10×20 棋盘与 HUD 控件 id。证据：DOM id 仍可被 `main.js` 查询。对应：D-05 D-06 R-04 R-06 MX-12
- [x] 4. 更新 `src/main.js`：`startOrRestart` 复位 `leaderboardCommitted=false` 并重采 `baselineHighScore`；仅 GAMEOVER 边沿且标志为假时入榜并置真；渲染侧栏含名次；结算页按 `isNewRecord` 显隐徽章；playing 中重开不入榜。禁止用 `snap.highScore` 判断破纪录。禁止在 rAF 每帧写榜。断言：同一局只提交一次，下一局可再提交。证据：对照 INV-04 INV-05。对应：D-03 D-04 MX-02–MX-09
- [x] 5. 侧栏每行用 `textContent` 渲染名次（排序后 1..n）、分数、消行、等级与 `YYYY-MM-DD`。禁止 `innerHTML` 拼接存储字段。对应：D-02 D-05 R-04
- [x] 6. Spec 自测：新增 `tests/leaderboard.test.js`（或扩 `tests/engine.test.js`）覆盖读写、Top 5 截断、同分新记录靠前、0 分不入榜、同一局最多写入一次、中途重开不入榜、损坏 JSON、抛错 storage、旧最高分回归、`isNewRecord` 三态。运行 `npm test`，退出码须为 0。对应：R-07 AC-06
- [x] 7. 人工 Accept：桌面侧栏可见名次 1..n、窄屏折叠、正分入榜刷新、零分不入榜、中途重开不入榜、旧用户空榜、破纪录结算徽章、减弱动态静态标识、刷新后数据保持。对应：AC-01–AC-05。本条不作为 `npm test` 门禁。
