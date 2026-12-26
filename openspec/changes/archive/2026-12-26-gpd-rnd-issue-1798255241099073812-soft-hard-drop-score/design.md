# Design: 软降/硬降加分保持现状

本轮 propose 重跑重写本文件。

## Context

- 分值常量：`src/constants.js:68-69`，`SOFT_DROP_POINTS = 1`，`HARD_DROP_POINTS = 2`。
- 软降：`src/engine.js:268-294`，仅 `PLAYING` 且 `!hasCollision(row+1)` 时下移并 `_addScore(SOFT_DROP_POINTS)`；碰撞则 `_lockAndAdvance()`，不加软降分。
- 重力：`src/engine.js:296-321`，成功下移不加分。
- 硬降：`src/engine.js:323-340`，`distance = ghost.row - currentPiece.row`，`_addScore(distance * HARD_DROP_POINTS)` 后锁定；非 `PLAYING` 早退且 `distance: 0`。
- 加分：`src/engine.js:91-97` 直接累加；消行分 `src/engine.js:382-384` 为 `LINE_CLEAR_SCORES[cleared] * this.level`。
- HUD：`src/main.js:316` 只刷新 `snap.score`。
- 既有用例：`tests/engine.test.js:217-261`、`tests/engine.test.js:396-399`、`tests/engine.test.js:447-468`。
- 无跨模块消费者。无交互矩阵：无新增页面操作，HUD 布局不变。无实时推送。

## Goals / Non-Goals

- Goals：保持现网软降/硬降/重力计分与 HUD 总分展示；用规格与既有单测验收。
- Non-Goals：见 proposal.md。不改每格分值、不改消行公式、不改 HUD 布局。

## Decisions

- **D-01 不改计分实现，引擎作为得分唯一来源**  
  保持 `SOFT_DROP_POINTS` / `HARD_DROP_POINTS` 与 `softDrop` / `hardDrop` / `tick` 现有加分路径。Apply 阶段只做回归验证，不提交计分代码变更。  
  被否备选：按标题重写下落分或让重力加分。否因：澄清已确认保持 `main` 现状。

- **D-02 下落分不乘等级，消行分仍按现有规则叠加**  
  `_addScore` 不读取 `level`。锁定后若消行，总分 = 下落分 + `LINE_CLEAR_SCORES[cleared] * 升级前等级`。  
  被否备选：下落分也乘等级。否因：澄清与 2 级硬降消行用例 `distance * 2 + 1600` 均要求下落分不乘等级。

- **D-03 HUD 继续只展示总分**  
  `syncUi` 继续把 `snap.score` 写入右侧分数面板。不新增下落分 HUD 字段。  
  被否备选：HUD 拆开展示软降/硬降分。否因：澄清要求右侧 HUD 继续只刷新总分。

## 接口与状态

| 字段 | 类型 | 含义 | 消费者 |
|---|---|---|---|
| `score` | 非负整数 | 本局累计总分（含下落分与消行分） | `getSnapshot()` → HUD `statScore` |
| `SOFT_DROP_POINTS` | 常量 `1` | 软降成功下移 1 格加分 | `softDrop()` |
| `HARD_DROP_POINTS` | 常量 `2` | 硬降每下落 1 格加分 | `hardDrop()` |

不变量：

- **INV-01**：`PLAYING` 下软降成功下移 1 格，`score` 增加 1。
- **INV-02**：`PLAYING` 下硬降下落 N 格，`score` 增加 `N × 2`（未消行时）。
- **INV-03**：`tick()` 成功下移不增加下落分。
- **INV-04**：下落分不乘 `level`。
- **INV-05**：软降碰撞锁定未下移、硬降 `distance === 0`、以及 `idle` / `paused` / `gameover` 下的软降/硬降，均不因下落动作加分。
- **INV-06**：锁定消行时，消行分仍按 `100/300/500/800 × 当前等级` 叠加。
- **INV-07**：HUD 只刷新总分。

失败策略：非 `PLAYING` 时 `softDrop` / `hardDrop` / `tick` 早退，不改分数与棋盘。`_addScore(points)` 在 `points <= 0` 时直接返回，因此距离 0 的硬降不加分。

## 验收映射

| AC | Spec | Task | 验证 |
|---|---|---|---|
| AC-01 软降成功下移 1 格后总分 +1 | tetris-game R-04 | T1 T3 | `node --test tests/engine.test.js` 用例「软降每下移 1 格 +1 分，gravity tick 不加软降分」 |
| AC-02 硬降下落 N 格后总分 +2N | tetris-game R-04 | T1 T3 | `node --test tests/engine.test.js` 用例「Ghost Piece 计算准确，硬降落点与 Ghost 一致并按每格 +2 分累计奖励」 |
| AC-03 自动重力下落不增加下落分 | tetris-game R-04 | T1 T3 | 同上软降/重力用例中 `tick()` 后 `score` 仍为 1 |
| AC-04 下落分不随等级变化 | tetris-game R-04 | T1 T3 | 2 级硬降消行断言 `score === distance * 2 + 1600` |
| AC-05 软降/硬降锁定后若消行，消行分仍按现有规则叠加 | tetris-game R-04 | T1 T3 | 既有 1–4 行消行计分与硬降消行用例 |
| AC-06 右侧 HUD 只刷新总分 | tetris-game R-04 | T2 T3 | 核对 `src/main.js` `statScore` 只写 `snap.score`；人工 Accept 看右侧分数面板 |
| AC-07 碰撞锁定未下移、硬降距离 0、暂停/结束/待开始不加下落分 | tetris-game R-04 | T1 T3 | 暂停空操作断言 `duringPause.score === beforePause.score`；`_addScore` 对 `points <= 0` 早退；软降碰撞走锁定路径 |

## Risks & Rollback

- 风险：把需求标题理解成改计分。→ D-01 与澄清锁定为保持现状；Apply 不得改 `SOFT_DROP_POINTS` / `HARD_DROP_POINTS`。
- 风险：回归时误改既有用例名。→ 硬降验收对应用例全名「Ghost Piece 计算准确，硬降落点与 Ghost 一致并按每格 +2 分累计奖励」。
- 回滚：确认范围无源码提交；若误改计分，回退 `src/` 与测试即可，无持久化副作用。

## Verification

- `npm test`（仓库根）退出码 0。
- 人工 Accept：进行中软降一次，右侧总分 +1；硬降可见总分按下落格数增加；重力下落不因下落本身加分。
