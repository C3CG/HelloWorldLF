# Design: 本地 Top 5 历史排行榜与破纪录提示动效

- **工单号**：`issue-1798164338915490642`
- **change-id**：`gpd-rnd-issue-1798164338915490642-local-leaderboard-record`
- **分级**：L2 / standard

## 1. 要改变的系统行为与不变量

成功：Game Over 且得分 > 0 时写入 Top 5 并刷新侧栏；破纪录时结算页出现「新纪录」。
业务拒绝：0 分、中途重开、未超基线、首局基线为 0 → 不入榜或不展示新纪录。
系统错误：storage 抛错或 JSON 损坏 → 空榜或过滤，游戏继续。
兼容：`tetris_high_score_v1` 仍为非负整数字符串；对局中即时刷新最高分的既有行为保留。

反例：用结算时 `snap.highScore` 判断破纪录（对局中已被写成当前分，永远不会触发）；把旧最高分伪造成缺 `lines`/`achievedAt` 的榜记录；`syncUi` 每次 Game Over 刷新都再次入榜。

## 2. 现状证据与 codegraph 锁

- 最高分 key 与降级：`src/constants.js:89`，`src/storage.js:7-61`。
- 对局中写最高分：`src/main.js:227-230`。
- 开局/重开：`src/main.js:281-289` `startOrRestart`。
- 结算 DOM：`index.html:40-47`；settled 切换 `src/main.js:174-184`。
- 布局：`index.html:10`，`styles.css:34-44`，窄屏 `styles.css:511-524`。
- reduced-motion：`styles.css:194-205`，`src/main.js:145-147`。
- 快照字段：`src/engine.js:370-397` 已有 score/level/lines/highScore。
- 现有 Storage 测试：`tests/engine.test.js:514-544`。

**codegraph 证据句**：仓库无排行榜模块与 `tetris_leaderboard_v1`；禁止改写 `STORAGE_KEY` 字符串或把最高分改成 JSON。新列表存储复用 `resolveStorage` 模式，不新建第二套 storage 适配层。无跨模块 HTTP 消费者。无实时业务推送。

## 3. 设计决策（ADR）

### D-01 独立排行榜 key，旧最高分不动
- **决策**：新增 `LEADERBOARD_STORAGE_KEY = 'tetris_leaderboard_v1'`、`LEADERBOARD_LIMIT = 5`。`STORAGE_KEY` 保持 `tetris_high_score_v1`。
- **被否**：把最高分 key 改成 JSON 对象。原因：破坏现有 `loadHighScore` 数字字符串解析（`src/storage.js:32-36`）与单测。
- **证据**：`src/constants.js:89`，`tests/engine.test.js:523-525`。

### D-02 存储层纯函数，注入 storage
- **决策**：在 `src/storage.js` 新增：
  - `loadLeaderboard(storage) -> Entry[]`
  - `saveLeaderboard(entries, storage) -> boolean`
  - `commitGameOverScore({ score, lines, level, achievedAt }, storage) -> { entries, inserted }`
  - `isNewRecord(baselineHighScore, finalScore) -> boolean`
- **Entry**：`{ score: SafeInteger > 0, lines: SafeInteger >= 0, level: SafeInteger >= 1, achievedAt: ISO-8601 string }`。
- **排序**：`score` 降序；同分 `achievedAt` 降序（新纪录靠前）；再截断 5 条。
- **日期展示**：本地时区 `YYYY-MM-DD`（由 `achievedAt` 格式化，不另存展示字段）。
- **被否**：在 `main.js` 内直接 `JSON.parse`。原因：无法单测损坏降级，且会复制 storage 注入模式。

### D-03 仅 Game Over 边沿入榜一次
- **决策**：`main.js` 在 `prevStatus !== GAMEOVER && status === GAMEOVER` 且 `leaderboardCommitted === false` 时调用 `commitGameOverScore`，成功尝试后置 `leaderboardCommitted = true`。`score <= 0` 直接返回未插入，但仍置该标志以免同局重复判断。`startOrRestart`（idle 开局与重开）必须把 `leaderboardCommitted` 复位为 `false`，且不调用入榜。入榜发生在 GAMEOVER 边沿，不等待 800ms 结算卡片；若边沿已提交，结算前重开仍保留已写入记录。
- **被否**：分数变化即入榜。原因：与澄清「仅 Game Over」冲突，且中途重开会留下半局成绩。

### D-04 破纪录使用开局基线
- **决策**：`startOrRestart` 开始时（以及首次从 idle 开局）设置 `baselineHighScore = persistedHighScore`（此时尚未因本局刷新）。`isNewRecord`：`baselineHighScore > 0 && finalScore > baselineHighScore`。
- **展示时机**：与结算区一同出现（`#gameover-settlement` 可见时），节点 `#new-record-badge`。重开时隐藏。
- **被否**：用 `snap.highScore` 或排行榜第一名比较。前者在 `syncUi` 已被本局刷新；后者在旧用户无榜但有最高分时会误判。

### D-05 三栏布局，窄屏沿用 640px 纵向折叠
- **决策**：`.game-shell` 顺序为 `#leaderboard-panel`、`.board-stage`、`.hud`。桌面侧栏宽约 180–200px。`@media (max-width: 640px)` 下排行榜排到 HUD 之后全宽展示。空榜文案：「暂无记录，完成一局后将出现在这里。」每条展示名次、分数、消行数、等级与日期；名次取当前已排序列表的下标加一（1..n），不落盘。
- **被否**：把榜单塞进现有 HUD。原因：澄清要求独立侧栏，且 HUD 已含操作与键位。
- **窄屏 max-width**：现规则 `.game-shell { max-width: 340px }` 会裁切三块内容，窄屏改为 `max-width: 100%` 并保持纵向，棋盘尺寸规则不变。

### D-06 新纪录动效与 reduced-motion
- **决策**：默认给 `#new-record-badge` 短高亮/轻微放大。`@media (prefers-reduced-motion: reduce)` 将 animation/transition 设为 none，保留文字与对比色。不新增粒子，避免与 Game Over 爆炸抢视觉。
- **被否**：复用爆炸粒子表示破纪录。原因：结算 800ms 后才出现，且 reduced-motion 已跳过粒子。

### D-07 不迁移旧最高分
- **决策**：`loadLeaderboard` 缺 key 返回 `[]`。不根据 `tetris_high_score_v1` 生成假记录。

## 4. 接口与数据契约

### 4.1 存储记录字段

| 字段路径 | 类型 | 必填 | 默认·约束·示例 | 为什么需要 / 谁消费 |
|---|---|---|---|---|
| `score` | number | 是 | 安全整数且 `> 0`，例 `12400` | 排序与展示；storage / 侧栏 |
| `lines` | number | 是 | 安全整数且 `>= 0`，例 `32` | 澄清要求展示消行；侧栏 |
| `level` | number | 是 | 安全整数且 `>= 1`，例 `4` | 澄清默认保存等级；侧栏 |
| `achievedAt` | string | 是 | ISO-8601，例 `2026-12-25T05:40:00.000Z` | 同分排序与日期展示；storage / 侧栏 |

非法项在 load 时丢弃。`commitGameOverScore` 在 `score <= 0` 时不写 storage。

### 4.2 函数契约

| 函数 | 输入 | 输出 | 失败 |
|---|---|---|---|
| `loadLeaderboard` | 可选 storage | 已排序且 ≤5 的合法数组 | 返回 `[]`，不抛错 |
| `saveLeaderboard` | 数组 | `true/false` | 非法输入或写入失败返回 `false` |
| `commitGameOverScore` | 本局快照字段 | `{ entries, inserted }` | 失败时 `inserted=false`，`entries` 为降级列表 |
| `isNewRecord` | 基线与最终分 | boolean | 非有限数字视为 false |

`loadHighScore` / `saveHighScore` 签名与语义不变。

### 4.3 DOM 契约

| 节点 | 职责 |
|---|---|
| `#leaderboard-panel` | 侧栏容器 |
| `#leaderboard-list` | 记录列表；每行含名次 1..n、分数、消行、等级、日期 |
| `#leaderboard-empty` | 空状态 |
| `#new-record-badge` | 结算页「新纪录」，默认 hidden |

## 5. 状态、失败、回滚

```text
IDLE --start--> PLAYING --gameover edge--> GAMEOVER
PLAYING --R/重开--> PLAYING（不入榜，重采 baselineHighScore）
GAMEOVER --重开--> PLAYING（隐藏徽章，重采基线，不在重开瞬间入榜）
```

- 所有权：列表只由 `storage.js` 规范化；`main.js` 只在边沿提交并渲染。
- 并发：单页无跨标签锁；后写覆盖。可接受，因无需求要求跨标签合并。
- 事务：先内存规范化再 `setItem`；写入失败则侧栏仍可用内存结果，刷新后可能回到旧榜。
- 幂等：同一局 `leaderboardCommitted` 保证只提交一次；`startOrRestart` 复位该标志，下一局可再提交。
- 回滚：还原代码并删除 `tetris_leaderboard_v1`；旧最高分不受影响。
- 无 feature flag：静态页，回滚即发版回退。

## 6. 不变量

- **INV-01** `STORAGE_KEY` 仍为 `tetris_high_score_v1`，值为非负整数字符串。
- **INV-02** 展示与落盘列表长度 ≤ 5，且满足 D-02 排序。
- **INV-03** 任何 `score <= 0` 的记录不得出现在列表中。
- **INV-04** 非 Game Over 边沿不得调用入榜写入。
- **INV-05** 「新纪录」可见当且仅当结算页展示且 `isNewRecord(baselineHighScore, finalScore)` 为真。
- **INV-06** storage 异常不得冒泡到 `window.onerror` 业务路径。

## 7. 交互矩阵

完整七列矩阵见 `deliverables/交互矩阵.md`。询问四态：有矩阵，行均可对应澄清需求，属 Q3，不询问。

联调判定：本仓即页面，无前后端分离联调；仍按用户可见操作抽出矩阵。拆册结论：不适用（非独立接口册；新增可见节点 < 5 个接口）。

## 8. UI 约束

底稿：`deliverables/ui-wireframe.html`、`deliverables/ui-wireframe.md`。
主任务：看榜、结束一局后确认是否上榜/破纪录。主操作仍是开始/暂停/重开，排行榜只读。
层级：棋盘 > HUD 分数 > 侧栏榜。侧栏不抢键盘焦点。

## 9. 质量属性

| 属性 | 结论 |
|---|---|
| 性能 | Top 5 渲染可忽略；不在 rAF 热路径排序全量历史 |
| 内存 | 最多 5 条；无新增长期定时器 |
| 并发与分布式 | 不涉及，单页本地存储 |
| 事务/迁移 | 无服务端迁移；旧最高分不改写 |
| 安全 | 无账号；不把存储内容当 HTML 插入（textContent） |
| 可观测 | 静默降级靠单测覆盖；无远程日志 |

## 10. 验收映射

| AC | Spec | 验证 |
|---|---|---|
| AC-01 入榜/零分/重开 | R-02 | Spec 自测：storage + 边沿函数单测；人工 Accept：浏览器打完一局 |
| AC-02 Top 5 与刷新保持 | R-01 R-02 | Spec 自测：排序截断与 load；人工 Accept：刷新页面 |
| AC-03 侧栏与窄屏 | R-04 | 人工 Accept：桌面与窄屏布局 |
| AC-04 破纪录与 reduced-motion | R-05 R-06 | Spec 自测：`isNewRecord`；人工 Accept：结算页与系统减弱动态 |
| AC-05 降级与旧 key | R-03 INV-01 | Spec 自测：损坏 JSON、抛错 storage、旧最高分回归 |
| AC-06 全量单测 | R-07 | `npm test` 退出码 0 |

## 11. 技术选型与核验证据

与 proposal 同节：继续 `localStorage` + 既有 reduced-motion 媒体查询。双源为仓内 storage/CSS 先例与 tetris-game R-06。无第三方依赖。

## 12. 非目标

中途重开入榜、对局中破纪录浮字、在线榜、昵称、手动删改、伪造旧记录。
