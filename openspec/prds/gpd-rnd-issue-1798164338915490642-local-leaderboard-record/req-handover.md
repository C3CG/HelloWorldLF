# 需求分析文档

- prd-id：`gpd-rnd-issue-1798164338915490642-local-leaderboard-record`
- 工单号：`issue-1798164338915490642`
- 消费方集合 `consumerKinds`：`["web-ui"]`
- `codingScope`：本仓前端 `src/`、`index.html`、`styles.css`、`tests/`
- `contractScope`：同页 DOM 与 `src/storage.js` 导出；无 HTTP/跨仓契约
- `coDesignDeclineReason`：无（单仓 web-ui，探测 `suggestedAsk=false`）
- 持久记忆检索：未配置（`.gpd-rnd/rag.yaml` 不存在）
- 本地双索引：HOT；命中 `tetris-game` R-06、`tetris-gameover-effects`

## 第一章：需求背景

### 1.1 设计目标

在现有本地最高分之上，增加 Top 5 历史排行榜持久化与侧栏展示，并在 Game Over 结算页对真正破纪录给出可降级的视觉提示。业务规则见锁定澄清：仅 Game Over 且得分 > 0 入榜；首局基线为 0 不触发破纪录；旧 key 必须兼容。

### 1.2 系统现状

- 最高分以标量字符串保存在 `tetris_high_score_v1`，非法或异常回退 0（`src/storage.js:22-61`，`src/constants.js:89`）。
- 对局中分数超过已持久化最高分即立刻 `saveHighScore`（`src/main.js:227-230`）。
- 页面为双栏 `.game-shell`：棋盘 + HUD，无排行榜侧栏（`index.html:10-50`，`styles.css:34-44`）。
- Game Over 结算在 `#overlay-gameover` / `#gameover-settlement`，800ms 后展示，已有 reduced-motion 降级（`index.html:40-47`，`styles.css:194-205`）。
- 无排行榜模块、无破纪录徽章、无对应单测。

差距：缺列表 schema、入榜时机、侧栏 UI、开局基线与结算页破纪录提示。

### 1.3 跨端探测

- 命令：`gpd-rnd detect-workspace --target /workspace/HelloWorldLF --json`，退出码 `0`。
- 结果：`units=1`，`kind=node`；stdout 未给出 `providerPresent`/`suggestedAsk`。
- 判定：纯前端静态页，无独立契约提供方；`consumerKinds=["web-ui"]`（页面即消费方）；不发起跨端统筹 Ask。

## 第二章：需求梳理

### 2.1 本地 Top 5 排行榜持久化（对应 PRD R-01）

**PRD 目标摘要**：用独立 localStorage key 保存最多 5 条含 score/日期/lines/level 的历史记录。

**代码支持度**：`不支持`

**现状分析**：`src/storage.js` 仅有最高分与音效偏好；`src/constants.js:89-91` 仅有 `tetris_high_score_v1` 与 `tetris_audio_prefs_v1`。矩阵行 R-01。

**初步实现策略**：新建

**待确认**：无

### 2.2 入榜规则：仅 Game Over、0 分不入榜、排序截断（对应 PRD R-02）

**PRD 目标摘要**：仅 Game Over 结算入榜；0 分不入榜；分数降序、同分按时间稳定排序；最多 5 条。

**代码支持度**：`不支持`

**现状分析**：无入榜函数。Game Over 由引擎状态切换，`syncUi` 只更新结算文案（`src/main.js:246-249`）。中途重开走 `startOrRestart`（`src/main.js:281-289`）。矩阵行 R-02；若入榜挂在 `syncUi` GAMEOVER 分支须防同一局重复提交（部分证实）。

**初步实现策略**：新建

**待确认**：无

### 2.3 兼容旧最高分与静默降级（对应 PRD R-03）

**PRD 目标摘要**：保留 `tetris_high_score_v1` 读写；存储异常与损坏数据静默降级；不伪造旧最高分为排行榜记录。

**代码支持度**：`有限支持`

**现状分析**：`loadHighScore`/`saveHighScore` 已对不可用存储、非法值、抛错静默降级（`src/storage.js:22-61`，测试 `tests/engine.test.js:514-544`）。排行榜 JSON 列表尚不存在。矩阵行 R-03。

**初步实现策略**：扩展

**待确认**：无

### 2.4 排行榜界面展示（对应 PRD R-04）

**PRD 目标摘要**：桌面独立侧栏常驻 Top 5，空榜有空状态，窄屏折到下方，入榜后刷新，且不破坏 10×20 棋盘与 HUD。

**代码支持度**：`不支持`

**现状分析**：`index.html:10-137` 仅 `.board-stage` + `.hud`；`.game-shell` 为横向 flex（`styles.css:34-44`）；窄屏 `max-width: 640px` 改为纵向（`styles.css:511-524`）。矩阵行 R-04。

**初步实现策略**：扩展

**待确认**：无

### 2.5 破纪录提示动效（对应 PRD R-05）

**PRD 目标摘要**：开局记录基线；仅结算页在基线 > 0 且本局分数超过基线时展示新纪录；对局中不打断；首局不触发。

**代码支持度**：`有限支持`

**现状分析**：结算层已存在，但无基线、无徽章。最高分在对局中即时刷新，若用结算时 `snap.highScore` 比较会永远判不成破纪录（`src/main.js:227-230`）。矩阵行 R-05。

**初步实现策略**：扩展

**待确认**：无

### 2.6 减弱动态效果降级（对应 PRD R-06）

**PRD 目标摘要**：`prefers-reduced-motion: reduce` 时关闭位移/闪烁，保留静态新纪录标识。

**代码支持度**：`有限支持`

**现状分析**：Game Over 大字/震动/结算过渡已在 `styles.css:194-205` 降级；`src/main.js:145-147` 监听该媒体查询。破纪录样式尚不存在。矩阵行 R-06。

**初步实现策略**：扩展

**待确认**：无

### 2.7 单元测试覆盖（对应 PRD R-07）

**PRD 目标摘要**：补齐排行榜持久化、排序截断、0 分、降级、旧 key 兼容与破纪录判定单测。

**代码支持度**：`有限支持`

**现状分析**：`tests/engine.test.js:514-544` 仅覆盖最高分读写降级；`package.json` 测试命令为 `node --test tests/*.test.js`。矩阵行 R-07。

**初步实现策略**：扩展

**待确认**：无

### 2.8 非目标：中途重开不入榜（对应 PRD NG-01）

**PRD 目标摘要**：按 R 或点重开不把当前局写入排行榜。

**代码支持度**：`已支持`

**现状分析**：当前无排行榜写入；`startOrRestart` 只重置对局（`src/main.js:281-289`）。本迭代须保持重开路径不调用入榜。矩阵行 NG-01。

**初步实现策略**：复用

**待确认**：无

### 2.9 非目标：对局中实时破纪录浮字（对应 PRD NG-02）

**PRD 目标摘要**：对局过程中不展示破纪录浮字。

**代码支持度**：`已支持`

**现状分析**：对局中仅 HUD 最高分随 `syncUi` 更新，无破纪录浮层。本迭代提示仅挂结算页。矩阵行 NG-02。

**初步实现策略**：复用

**待确认**：无

### 2.10 非目标：在线榜、昵称、手动删改（对应 PRD NG-03）

**PRD 目标摘要**：不做云端榜、昵称输入、清空或删除单条。

**代码支持度**：`已支持`

**现状分析**：`package.json:1-8` 为零依赖、无网络客户端；`index.html:88-90` 仅有开始/重开按钮，`index.html:127-135` 键位区无昵称、清空或删除控件。矩阵行 NG-03。

**初步实现策略**：复用

**待确认**：无

## 第三章：前端联调视图

本仓即 web-ui。无独立后端 API。页面契约：

| 契约 | 说明 |
|---|---|
| `#leaderboard-panel` | `.game-shell` 内独立侧栏，列出最多 5 条或空状态 |
| `#new-record-badge` | 位于 `#gameover-settlement` 内，仅破纪录时可见 |
| `loadLeaderboard` / `commitGameOverScore` | `src/storage.js` 同页模块导出 |

## 梳理统计

| 支持度 | 数量 | 占比 |
|---|---|---|
| 已支持 | 3 | 30% |
| 有限支持 | 4 | 40% |
| 不支持 | 3 | 30% |
| 合计 | 10 | 100% |

**高影响待确认**：无
