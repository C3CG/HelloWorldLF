# 代码证据锚点

- prd-id：`gpd-rnd-issue-1798164338915490642-local-leaderboard-record`
- 路径：外部澄清需求，无 draft `evidence.md`，本文件为完整索引。
- 持久记忆检索：未配置
- 矩阵主键：PRD 条目 ID（R-01～R-07、NG-01～NG-03）。A-xx 仅作说明内交叉引用。

| 条目ID | 类型（复用/新建/反例） | 路径:行号 | 说明 | 强度（已证实/部分证实/未证实） |
|---|---|---|---|---|
| R-01 | 新建 | src/constants.js:89 | 现仅有 `tetris_high_score_v1` 与音频 key（A-02），无排行榜列表存储，需新增独立 key | 已证实 |
| R-01 | 复用 | src/storage.js:22 | 最高分读取已静默降级（A-01），排行榜应复用同一 `resolveStorage` 模式，但列表能力本身尚不存在 | 已证实 |
| R-02 | 新建 | src/main.js:246 | 当前 GAMEOVER 分支只更新结算文案，无入榜函数（A-03 时机对照见 R-05） | 已证实 |
| R-02 | 反例 | src/main.js:246 | 若把入榜挂在 `syncUi` 的 GAMEOVER 分支，须防同一局重复提交；`syncUi` 在初始化末尾也会被调用（`src/main.js:495`），但「结算停留期间每帧调用」未被证实 | 部分证实 |
| R-03 | 复用 | src/storage.js:22 | `loadHighScore` 对缺失/非法/抛错静默回退 0（A-01） | 已证实 |
| R-03 | 复用 | src/storage.js:47 | `saveHighScore` 失败返回 false 不抛错（A-01b）；排行榜 JSON 降级仍需新建 | 已证实 |
| R-03 | 复用 | tests/engine.test.js:514 | 现有 Storage 套件覆盖最高分降级（A-05），可扩展到排行榜 | 已证实 |
| R-04 | 新建 | index.html:10 | `.game-shell` 目前只有棋盘与 HUD，需插入独立排行榜侧栏（A-06） | 已证实 |
| R-04 | 复用 | styles.css:34 | `.game-shell` 横向 flex；窄屏规则在 styles.css:511 改为纵向（A-07） | 已证实 |
| R-05 | 反例 | src/main.js:227 | 对局中分数超过已持久化最高分即立刻 `saveHighScore`，结算时不能再用当前最高分判断破纪录（A-03） | 已证实 |
| R-05 | 复用 | index.html:40 | `#overlay-gameover` / `#gameover-settlement` 是结算容器，尚无破纪录徽章（A-08） | 已证实 |
| R-05 | 复用 | src/main.js:174 | `applyGameOverFxState` 在 settled 时展示结算区（A-11） | 已证实 |
| R-05 | 复用 | src/engine.js:370 | `getSnapshot` 已提供 score/highScore/level/lines（A-12） | 已证实 |
| R-06 | 复用 | styles.css:194 | 已有 `prefers-reduced-motion: reduce` 关闭 Game Over 动画（A-09），破纪录样式尚不存在 | 已证实 |
| R-06 | 复用 | src/main.js:145 | 入口已监听 `prefers-reduced-motion: reduce` | 已证实 |
| R-07 | 复用 | tests/engine.test.js:514 | 现有最高分降级单测可扩展（A-05）；排行榜/破纪录用例尚不存在 | 已证实 |
| R-07 | 复用 | package.json:7 | 测试入口为 `node --test tests/*.test.js`（A-10） | 已证实 |
| NG-01 | 复用 | src/main.js:281 | `startOrRestart` 只重置对局；当前无排行榜写入，本迭代须保持重开路径不入榜（A-04） | 已证实 |
| NG-02 | 复用 | src/main.js:227 | 对局中仅即时更新最高分，无破纪录浮层（A-03） | 已证实 |
| NG-03 | 复用 | package.json:1 | 包描述为零依赖 Web 游戏，无网络客户端或排行榜服务依赖 | 已证实 |
| NG-03 | 复用 | index.html:88 | HUD 仅有开始/重开按钮，无昵称输入、清空榜或删除单条控件 | 已证实 |
| NG-03 | 复用 | index.html:127 | 键位说明区无排行榜管理操作 | 已证实 |
