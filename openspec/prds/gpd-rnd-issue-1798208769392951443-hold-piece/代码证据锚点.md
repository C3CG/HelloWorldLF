# 代码证据锚点

- prd-id：`gpd-rnd-issue-1798208769392951443-hold-piece`
- 路径：外部澄清需求，无 draft `evidence.md`，本文件为完整索引。
- 持久记忆检索：未配置
- 矩阵主键：PRD 条目 ID（R-01～R-09、NG-01～NG-03）。

| 条目ID | 类型（复用/新建/反例） | 路径:行号 | 说明 | 强度（已证实/部分证实/未证实） |
|---|---|---|---|---|
| R-01 | 新建 | src/engine.js:56 | 引擎仅有 `currentPiece`/`nextPiece`，无 Hold 槽 | 已证实 |
| R-01 | 复用 | src/engine.js:360 | 锁定后用 Next 类型出块并再拉袋，空槽 Hold 须复用该出块顺序但不得改锁定语义 | 已证实 |
| R-02 | 复用 | src/main.js:391 | `handleKeyDown` 已按 `event.code` 分发，可扩展 Shift 分支 | 已证实 |
| R-02 | 复用 | src/main.js:494 | `KeyM` 已忽略 `event.repeat`，Shift 长按应对齐该惯例 | 已证实 |
| R-02 | 复用 | src/engine.js:173 | 非 playing 时移动直接返回 false，Hold 须同样拒绝 | 已证实 |
| R-03 | 新建 | src/engine.js:330 | `_lockAndAdvance` 是回合结束点，尚无「本回合已暂存」标志 | 已证实 |
| R-04 | 复用 | src/engine.js:78 | `_createPiece` 默认朝向、顶部居中，Hold 换出须走同一出生 | 已证实 |
| R-04 | 复用 | src/engine.js:363 | 出生碰撞已切 `gameover` 并清空当前块 | 已证实 |
| R-05 | 复用 | index.html:82 | 现有 Next 卡片与 120×72 画布，Hold 卡片应对齐该结构 | 已证实 |
| R-05 | 复用 | styles.css:319 | `.hud` 宽 224px，Hold 卡片紧挨 Next 纵向排列 | 已证实 |
| R-05 | 复用 | src/renderer.js:154 | `_renderNext` 无 piece 时清空画布，Hold 空槽可复用 | 已证实 |
| R-05 | 新建 | src/renderer.js:30 | 渲染器构造只接收 board/next 画布，需接入 Hold 画布 | 已证实 |
| R-05 | 复用 | src/main.js:122 | 主循环已查询 `#next-canvas`，需同样查询 Hold 画布 | 已证实 |
| R-06 | 扩展 | src/engine.js:97 | `start()` 重置对局状态，须同时清空 Hold | 已证实 |
| R-06 | 复用 | src/engine.js:110 | `restart()` 调用 `start()` | 已证实 |
| R-06 | 复用 | src/main.js:365 | `startOrRestart` 为开局/重开入口 | 已证实 |
| R-07 | 扩展 | index.html:134 | 键盘说明尚无 Shift 暂存行 | 已证实 |
| R-08 | 复用 | src/main.js:401 | 现有方向键/WASD/空格/P/R/M 须保持 | 已证实 |
| R-08 | 复用 | src/renderer.js:194 | `render` 绘制棋盘与 Next，须加性绘制 Hold | 已证实 |
| R-08 | 扩展 | src/engine.js:378 | `getSnapshot` 尚无 `holdPiece` | 已证实 |
| R-08 | 复用 | tests/engine.test.js:52 | 开局快照断言可扩展 `holdPiece === null` | 已证实 |
| R-09 | 复用 | src/main.js:453 | 旋转成功播放 `rotate` | 已证实 |
| R-09 | 复用 | src/audio.js:199 | `rotate` 音效已存在，不新增类型 | 已证实 |
| NG-01 | 复用 | index.html:95 | 操作区仅开始/重开，无暂存按钮 | 已证实 |
| NG-01 | 反例 | src/main.js:401 | 键位分发无 `KeyC`，本迭代不得新增 C 键 | 已证实 |
| NG-02 | 复用 | src/engine.js:173 | 移动/旋转/下落实现保持不变 | 已证实 |
| NG-02 | 复用 | src/audio.js:199 | 不新增音效类型 | 已证实 |
| NG-03 | 反例 | src/engine.js:56 | 当前无 Hold；禁止做成整局一次或无限制连按 | 已证实 |
