> **P0**: 0 | **P1**: 4 | **P2**: 3
> **covered-hashes**: cover=6844ee628b72af0d293abee12fcfb2ab8c225d2387e2d63ba4e83d70fecc35b0 matrix=9c246165f488fe04ae032ef3099dd80edc83f97dba5e08303230a469b15527dd api=8801bb534839cf7ddc47764200e7a736b85ee4d932209b3df40a9bd3f117abba logic=0f235f53932edd6d32ce2eed3f50a9152409ce4d6c40fb108fd1efa9b5aa0e26 pageEffect=25728dfed2bf636745adf99f294fe93b2b6ed52fd40c1e67aa69e8ce26798f03 impact=8841a99d392dfa78c6fd384e8fa8779b1a24c0961354cc95b64358f0216fbdd3
> **reviewed-files**: design.md=142885d3ce689272dee4434210f22fbccdf33c4a5a4d80bdb0c981459115f1e0 | deliverables/详细设计说明书.md=6844ee628b72af0d293abee12fcfb2ab8c225d2387e2d63ba4e83d70fecc35b0 | specs/tetris-local-leaderboard/spec.md=cc5ac4b704266c7298711c34fac1e537213fece64a4643b9ee45f6c25654d4c2 | deliverables/交互矩阵.md=9c246165f488fe04ae032ef3099dd80edc83f97dba5e08303230a469b15527dd

# 设计评审报告（Round 1 · ALG-02 全量）

- 变更/需求编号：`gpd-rnd-issue-1798164338915490642-local-leaderboard-record` / `issue-1798164338915490642`
- 评审范围：`design.md`、`deliverables/详细设计说明书.md`、`specs/tetris-local-leaderboard/spec.md`、`deliverables/交互矩阵.md`、`proposal.md`、`tasks.md`、`deliverables/tiering.md`，以及所引 `src/`、`index.html`、`styles.css` 锚点
- 独立性：未读取任何既有 `design-review-round*.md` / `handover-review-round*.md`；未改 design/proposal/specs/tasks/code
- 基线：评审开始与结束对上述 reviewed-files 实跑 SHA-256，结果一致，无 `BASELINE_DRIFT`
- 覆盖哈希算法：`cover`/`matrix` 为对应文件全文 SHA-256；`api`/`logic`/`pageEffect`/`impact` 分别为详细设计说明书 `## 4` / `## 5.1` / `## 5.2` / `## 3` 小节（含标题行）UTF-8 SHA-256
- 结论：**FAIL**（P0=0，P1=4 须修复后才能作为锁定依据；P1/P2 转入 `deliverables/carry-over-list.md`）

## 1. 设计与条目覆盖

| 设计条目 | 说明 | 对应需求条目 | 证据（file:line） |
|---|---|---|---|
| D-01 / INV-01 | 新 key `tetris_leaderboard_v1`，旧 `tetris_high_score_v1` 保持数字字符串 | R-01 R-03 AC-05 | `src/constants.js:89`；`src/storage.js:32-36`；`tests/engine.test.js:523-525` |
| D-02 | storage 纯函数、Entry 校验、分数降序、同分 `achievedAt` 降序、截断 5 | R-01 R-02 | `src/storage.js:7-16` 注入模式；proposal 锁定 `YYYY-MM-DD` |
| D-03 / INV-04 | 仅 `GAMEOVER` 边沿入榜；`score<=0` 不写；`leaderboardCommitted` 防重复 | R-02 NG-01 AC-01 | `src/main.js:246-249` 现状仅刷新结算文案；`src/main.js:281-289` 重开 |
| D-04 / INV-05 | 开局 `baselineHighScore=persistedHighScore`；`baseline>0 && final>baseline` 才显示新纪录 | R-05 AC-04 | `src/main.js:227-230` 对局中已写最高分；`src/engine.js:92-93` 局内抬升 `highScore` |
| D-05 | `.game-shell` 三栏；窄屏 640px 折到下方；空榜文案 | R-04 AC-03 | `index.html:10`；`styles.css:34-44`；`styles.css:511-524` |
| D-06 | 新纪录短动效；`prefers-reduced-motion: reduce` 关闭 animation/transition，保留静态标识 | R-06 AC-04 | `styles.css:194-205`；`src/main.js:145-147` |
| D-07 | 缺榜 key 返回 `[]`，不把旧最高分伪造成记录 | R-01 R-03 | spec 场景「旧用户仅有最高分时排行榜为空」 |
| 回滚 | 还原代码并删除新 key；旧最高分不受影响 | 非目标 / 兼容 | `design.md` §5；`proposal.md` Impact |
| R-07 / AC-06 | 单测与 `npm test` | PRD R-07 | **delta spec 无 R-07**；仅 `design.md` §10、`tasks.md` 任务 6 |

代码锚点复核：proposal/design 所引 `constants.js:89`、`storage.js:7-61`、`main.js:145-147/174-184/227-230/281-289`、`index.html:10/40-47`、`styles.css:34-44/194-205/511-524`、`engine.js:370-397`、`tests/engine.test.js:514-544` 与当前源码一致。`engine.start()`（`src/engine.js:97-107`）重置 score/level/lines，**不**重置 `this.highScore`，故破纪录不得用结算时 `snap.highScore`。

核对通过项（不记缺陷）：
- `baselineHighScore` 与对局中即时最高分已分开；D-04 明确禁止用 `snap.highScore`。
- `tetris_high_score_v1` 兼容：禁止改 `STORAGE_KEY` 与数字字符串格式。
- reduced-motion：D-06 / R-06 / MX-08 / 任务 3、7 已落到静态标识。
- 回滚路径已写明。
- 已关闭的待确认项：proposal / 说明书 §6 / tiering 均为无；`gpd-rnd ambiguity` 扫描本 change 退出码 0。
- 外部依赖：无第三方库；`localStorage` 与既有媒体查询有仓内先例。

## 2. 数据状态断言

| 场景 | 初始状态 | 操作 | 预期数据状态 | 预期界面/接口表现 |
|---|---|---|---|---|
| 正分结束入榜 | playing，本局 score>0，榜未提交 | 进入 GAMEOVER 边沿 | `tetris_leaderboard_v1` 含本局合法记录，长度≤5，按 D-02 排序 | 侧栏立即刷新；结算分展示 |
| 零分结束 | score=0 | GAMEOVER 边沿 | 排行榜 key 内容与条数不变 | 侧栏/空状态不变 |
| 中途重开 | playing 未结束 | R / 重开 | 不调用入榜 | 新棋盘，徽章隐藏 |
| 同一局重复 syncUi | 已 GAMEOVER 且已提交 | 再次 `syncUi` | 列表不再追加同一局 | 侧栏保持首次提交结果 |
| 破纪录 | 开局 persistedHighScore>0，终局分更高 | 结算区可见 | 最高分仍按既有即时写入 | `#new-record-badge` 可见 |
| 首局 | 开局基线=0 | 正分 GAMEOVER | 可入榜；最高分按旧逻辑更新 | 不展示新纪录 |
| 对局中超基线 | playing，score>baseline | 分数上升 | `tetris_high_score_v1` 可更新；榜不变 | 无破纪录浮字 |
| 旧用户仅有最高分 | 仅有 `tetris_high_score_v1` | 打开页面 | 榜=`[]`，不伪造记录 | HUD 显示旧最高分，侧栏空状态 |
| 损坏 JSON / 抛错 | 非法榜数据或 throwing storage | 加载或写入 | 空榜或过滤合法项；不抛到页面 | 游戏可开始 |
| 减弱动态 | `prefers-reduced-motion: reduce` 且破纪录 | 进入结算 | 数据规则不变 | 静态「新纪录」，无位移/闪烁 |
| 刷新 | 已成功写入 | 重新打开 | 与落盘合法数据一致 | 分数/消行/等级/日期仍在 |

## 3. 缺陷表

| 位置 | 判据 | 缺陷 | 修复方向 |
|---|---|---|---|
| `specs/tetris-local-leaderboard/spec.md` 全文；`design.md` §10 AC-06；`tasks.md` 任务 6 | [P1] ALG-02 2.2；AC→spec 不得死链；PRD R-07 须落入 delta spec | 详细设计/任务把 AC-06 映射到 **R-07**，但 delta spec 只有 R-01～R-06。单测范围（读写、截断、0 分、降级、旧 key、`isNewRecord` 三态）没有规格条目可判定。 | 在 spec 增补 R-07（或把 AC-06 改映射到已有 R 并写明单测 SHALL）；同步 `design.md` §10 与任务 6 引用，保证编号可解析。 |
| `design.md` D-05 / §4.3；`tasks.md` 任务 3、5；`deliverables/交互矩阵.md` MX-11；对照 spec R-04 | [P1] ALG-02 2.1/2.2；需求覆盖 | spec R-04 要求每条展示**名次**、分数、消行数、等级与达成日期。底稿 `ui-wireframe.md` 含名次，但 D-05、DOM 契约、任务 3/5、矩阵 MX-11 只列分数/消行/等级/日期，名次无渲染与验收落点。 | 在 D-05、DOM/渲染任务和矩阵回显中写明名次来源（排序后的 1..n）及可见断言；任务 7 人工验收补名次。 |
| `design.md` D-03、§5 幂等；`tasks.md` 任务 4 | [P1] 唯一判定口径；Game Over 只写入一次 | D-03 用 `leaderboardCommitted` 防止 Game Over 态重复写入，但未规定该标志在 `startOrRestart`（idle 开局与重开）必须复位。`syncUi` 在 GAMEOVER 可被多次调用（`src/main.js:246-249`）。漏复位则第二局无法入榜；只靠边沿、不写复位则无法验收「同一局最多一次」。 | 写明：进入新对局时 `leaderboardCommitted=false`；仅 `prevStatus!==GAMEOVER && status===GAMEOVER` 且标志为假时提交并置真。任务 4 增加该断言。 |
| `tasks.md` 任务 6、任务 7；spec R-02「同一局最多写入一次」与「中途重开」场景；PRD AC-01 | [P1] ALG-02 2.2 可验证性；AC↔task 闭环 | 任务 6 自测清单无「同一局只写一次」「中途重开不入榜」。任务 7 声称覆盖 AC-01–AC-05，但列举项只有正分入榜刷新，未含零分不入榜、中途重开、旧用户空榜。一次写入与重开拒绝目前不能被任务证据判定。 | 任务 6 补 once-only 与重开不入榜（或等价边沿函数）单测；任务 7 按 AC-01 补零分、重开、空榜人工项。spec 为「同一局最多一次」补 Scenario。 |
| spec R-02 正文「进入 Game Over 结算时」vs 场景「进入 Game Over」；`design.md` D-03 边沿 vs D-04/D-06 结算区 800ms（`src/constants.js:159`，`openspec/specs/tetris-gameover-effects/spec.md` R-02） | [P2] 唯一口径 / 术语 | 入榜在设计中锁定为 GAMEOVER **边沿**且侧栏立即刷新；徽章锁定为 `#gameover-settlement` **可见时**。spec 正文把入榜也写成「结算」，与既有 800ms 结算卡片同词，实现时可能误把入榜推迟到结算可见。 | spec R-02 改为「进入 GAMEOVER 状态边沿」；写明 800ms 内重开时本局若已在边沿提交则榜保留。徽章继续绑定结算区可见。 |
| `deliverables/详细设计说明书.md` §2.2、§5.1、§5.2、§3/§6 | [P2] ALG-02 2.3；人读说明书须覆盖关键决策 | ADR 摘要无 D-02/D-06；§5.2 未写 reduced-motion 静态标识；影响面/风险未写回滚（还原代码并删除 `tetris_leaderboard_v1`）。`design.md` 已有对应决策，说明书独立审阅会漏这两条。 | 在说明书 ADR 或 §5.2 补 D-06；在 §3 或 §6 补回滚一句；存储契约可继续指向 `design.md` D-02。 |
| `deliverables/交互矩阵.md` MX-09；`design.md` §5 状态机 | [P2] 数据状态断言完整 | 状态机写明 playing/gameover 重开须重采 `baselineHighScore`。MX-02 只覆盖 idle/gameover 开局；MX-09 重开行未断言重采基线，下一局破纪录可能误用上一局基线或结算时最高分。 | MX-09 补：触发后 `baselineHighScore` 等于重开瞬间 `persistedHighScore`，徽章隐藏。 |

## 4. 结论

> **P0**: 0 | **P1**: 4 | **P2**: 3

Verdict：**FAIL**

P0=0：主路径上的基线破纪录、旧 key 兼容、静默降级、回滚与「已关闭的待确认项」成立。P1 须由设计作者回写 spec/design/tasks/矩阵后，再按承接清单验收；本轮不改被评产物。
