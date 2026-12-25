> **P0**: 0 | **P1**: 2 | **P2**: 4
> **covered-hashes**: cover=9c8681350a6f5f4a87403336c3ef79a40b5799e169089034f302cef5f79c4682 matrix=def740c456390d040dddcf1182a75d18f636de4ae4a489de4e1736abc743dc12 api=b8e80f578b4d2bff7ed1511c61f063954efc218df77009f8d7d7682e2eaf9aab logic=5f538b57fe327072c14ade8036ecee084a3f55feb5276dd7f481a557c8d8bc2e pageEffect=14ec2a8da3c531a0b7c3bd333fdde75fce327df350f5ff15cb086a1b1160639f impact=b9cda656791725796ac23a9f9c99a09b6d2aa68483621f16b1686fe264aef604
> **reviewed-files**: design.md=efa160e844861f6b0d8cd8328eb7d6e00aee947bb35b474f025f5217091a237c | deliverables/详细设计说明书.md=9c8681350a6f5f4a87403336c3ef79a40b5799e169089034f302cef5f79c4682 | specs/tetris-local-leaderboard/spec.md=e00be49496664d74414a187071edf444d83f7d7177ac43c0a5ca955f7d6c02e0 | deliverables/交互矩阵.md=def740c456390d040dddcf1182a75d18f636de4ae4a489de4e1736abc743dc12
> **mode**: ALG-02-full
> **verdict**: 有条件通过

# 设计评审报告（Round 3 · 独立全量）

- 变更/需求编号：`gpd-rnd-issue-1798164338915490642-local-leaderboard-record` / `issue-1798164338915490642`
- 评审范围：`design.md`、`deliverables/详细设计说明书.md`、`deliverables/交互矩阵.md`、`specs/tetris-local-leaderboard/spec.md`、`proposal.md`、`tasks.md`、`deliverables/ui-wireframe.html`、`deliverables/ui-wireframe.md`、`deliverables/tiering.md`，以及 design 引用的 `src/`、`index.html`、`styles.css`、`tests/` 锚点
- 模式：首轮全量（本节点独立上下文；未采用生成者自辩）
- 分级：L2。独立 challenger 非本级默认必做；ADR 已给出被否方案与反例
- 结论：P0=0，允许进入后续门；P1/P2 转入承接清单，不阻断

哈希算法（`computeDesignCoverageHashes` 源码不在本仓/镜像内，按当前产物机械重算并在此声明）：
- `cover` = SHA-256(`deliverables/详细设计说明书.md`)
- `matrix` = SHA-256(`deliverables/交互矩阵.md`)
- `api` = SHA-256(`design.md` §4 至 §5 前)
- `logic` = SHA-256(`design.md` §5 + §6)
- `pageEffect` = SHA-256(`design.md` §8 至 §9 前)
- `impact` = SHA-256(`详细设计说明书.md` §3 至 §4 前)

## 1. 设计与条目覆盖

| 设计条目 | 说明 | 对应需求条目 | 证据（file:line） |
|---|---|---|---|
| D-01 / INV-01 | 新 key `tetris_leaderboard_v1`，旧最高分仍为数字字符串 | R-01 R-03 AC-05 | `src/constants.js:89`；`src/storage.js:32-36`；`tests/engine.test.js:523-525` |
| D-02 / D-07 | storage 纯函数读写列表；缺 key 返回空榜，不伪造旧最高分 | R-01 R-03 | `src/storage.js:7-16` 注入模式；`src/storage.js:67-93` JSON 降级先例 |
| D-03 / INV-04 | 仅 GAMEOVER 边沿且未提交时入榜；`startOrRestart` 复位标志 | R-02 NG-01 AC-01 | `src/main.js:246-249` 结算文案可重复刷新；`src/main.js:281-289` 重开 |
| D-04 / INV-05 | 破纪录用开局 `baselineHighScore`，不用对局中已刷新的最高分 | R-05 AC-04 | `src/main.js:227-230` 对局中即时写最高分；`src/engine.js:92-93` |
| D-05 | 桌面三栏独立侧栏，名次 1..n；窄屏折到 HUD 之后 | R-04 AC-03 | `index.html:10`；`styles.css:34-44`；`styles.css:511-524` |
| D-06 | 新纪录仅结算页；reduced-motion 改为静态标识 | R-05 R-06 AC-04 | `index.html:40-47`；`styles.css:194-205`；`src/main.js:174-184` |
| 回滚 | 还原代码并删除新 key，旧最高分不受影响 | AC-05 | design §5；说明书 §3 |

代码锚点复核：仓库尚无排行榜实现，与「新建能力」一致。`STORAGE_KEY` 仍为 `tetris_high_score_v1`。无 HTTP/实时推送消费者。

## 2. 数据状态断言

| 场景 | 初始状态 | 操作 | 预期数据状态 | 预期界面/接口表现 |
|---|---|---|---|---|
| 正分结束入榜 | playing，score>0，本局未提交 | 切入 GAMEOVER 边沿 | 新 key 含合法记录，长度≤5，按 D-02 排序 | 侧栏立即刷新名次/分数/消行/等级/日期 |
| 零分结束 | score=0 | 切入 GAMEOVER | 排行榜 key 不被改写 | 侧栏保持原样 |
| 中途重开 | playing | 按 R / 重开 | 不新增榜记录；标志复位；重采基线 | 新棋盘，徽章隐藏 |
| 破纪录 | 开局最高分>0 且本局分更高 | 结算区可见 | 最高分仍按既有逻辑 | 结算页「新纪录」可见；对局中不可见 |
| 首局 | 开局最高分=0 | 正分结束 | 可入榜 | 不展示「新纪录」 |
| 存储损坏/抛错 | 非法 JSON 或 throwing storage | 加载/写入 | 空榜或过滤合法项；旧最高分 API 仍可用 | 无错误弹窗，游戏可开始 |
| 旧用户仅有最高分 | 仅有 `tetris_high_score_v1` | 打开页面 | 排行榜 `[]` | HUD 显示旧最高分，侧栏空状态 |

## 3. ALG-02 判定摘要

- 2.1 语义：目标/非目标清楚；D-01～D-07 有仓库锚点与被否方案；入榜、破纪录、兼容、降级口径在 spec/design/矩阵可对齐。
- 2.2 可验证：AC-01～AC-06 能映射到 R-01～R-07 与任务 1–7；矩阵含触发前后断言。仍有两处实现/验收缺口，见 P1。
- 2.3 风险回滚：旧 key 不改写、损坏静默降级、回滚删除新 key 已写明。单页后写覆盖已声明可接受。
- 2.4 依赖：无新第三方库；`localStorage` 与 `prefers-reduced-motion` 为浏览器既有能力，仓内已有先例。
- 字段表：无 HTTP API。存储记录 4 个字段各占一行，无斜杠合并；用途列未超长。本仓无 `scripts/check-api-field-tables.mjs`，已实跑并记录退出码。
- 人读说明书：§2.1 有主时序（主路径+失败）；未复制七列矩阵；§5.2 未复述 PRD；§5.4 有 KISS/YAGNI、DRY、SRP/DIP；§6 只给证据路径。
- UI 原型：主屏可打开，主任务是看榜/结束确认，主操作仍是开始/暂停/重开。窄屏叠放顺序与需求/说明书不一致，见 P1-01。像素风格交人确认。
- 横切：无账号/金额；榜单 `textContent`；隐私模式静默降级。L2 非高不确定新架构。

## 4. 缺陷表（四列）

| 位置 | 判据 | 缺陷 | 修复方向 |
|---|---|---|---|
| `design.md` D-05；`specs/.../spec.md` R-04；`deliverables/交互矩阵.md` MX-12；`deliverables/详细设计说明书.md` §5.2；`deliverables/ui-wireframe.html`；`styles.css:511-524` | ALG-02 2.1/2.2；界面窄屏结果须可判定且与需求无矛盾 | D-05 规定 `.game-shell` DOM 顺序为榜、棋盘、HUD，同时要求窄屏「排行榜排到 HUD 之后」。现网窄屏只把 `.game-shell` 改为纵向，未改顺序。原型 HTML 在窄屏也会变成榜→棋盘→HUD，但原型注释、说明书与 R-04/MX-12 要求榜在棋盘与 HUD 下方。按现稿实现会直接偏离 AC-03。 | 在 D-05/任务 3 写明窄屏如何把榜放到 HUD 之后（例如 `order` 或等价布局），并让原型窄屏叠放与该口径一致。 |
| `specs/.../spec.md` R-07；`tasks.md` 任务 6；`design.md` D-03/D-04；`package.json` `npm test` | ALG-02 2.2；R-07 要求同一局一次写入、中途重开不入榜的单元测试 | 这两条规则落在 `main.js` 边沿与 `leaderboardCommitted`，storage 纯函数无法单独证明。仓库测试命令是 `node --test tests/*.test.js`，无 DOM 测试运行时。设计未给出可注入的判定缝（例如导出边沿提交/重开守卫函数），R-07 的单测范围无法按设计落地。人工 Accept 不能替代规格已写明的单元测试。 | 抽出可单测的提交/重开守卫（或等价纯函数），任务 6 改为对该缝断言；`main.js` 只调用该缝。 |
| `deliverables/交互矩阵.md` MX-04 失败列；`design.md` §5 事务 | ALG-02 2.2；失败回显宜唯一 | 写入失败时矩阵写「侧栏可显示内存结果或旧榜」，design §5 已选定内存结果、刷新后可能回旧榜。失败路径展示口径不唯一。 | 矩阵失败列改成与 §5 同一口径。 |
| `deliverables/详细设计说明书.md` §5.3 | 人读审阅版：不涉及须给理由 | 「并发与分布式｜不涉及」未写理由。design §9 已写「单页本地存储」。 | §5.3 补一句单页本地、无跨节点一致性。 |
| `deliverables/ui-wireframe.html` 列表；`deliverables/ui-wireframe.md` | UI 决策材料须能看出主屏关键信息 | 有数据列表未标名次；同一屏同时画出 3 条记录和空状态说明。摘要未列 3 个确认问题。不造成主操作不可达。 | 主屏样例带名次；空状态与有数据不要叠在同一决策屏；摘要补 3 个是否想要的确认问题。 |
| `design.md` D-02 `commitGameOverScore` 输入 | ALG-02 2.1 职责边界 | 入榜输入含 `achievedAt`，但未写由谁在 GAMEOVER 边沿生成该时间戳。实现可能漏传或用展示字段回写。 | 写明 `main.js` 在边沿用当前时间生成 ISO-8601 `achievedAt` 再提交。 |

## 5. 机械证据

| 命令 | 退出码 | 摘要 |
|---|---|---|
| `sha256sum` 评审开始：design / 说明书 / spec / 矩阵 | 0 | 与文首 `reviewed-files` 一致 |
| `node scripts/check-api-field-tables.mjs --change openspec/changes/gpd-rnd-issue-1798164338915490642-local-leaderboard-record` | 1 | `MODULE_NOT_FOUND`，脚本不在宿主仓。人工核 §4.1：四字段各一行，无斜杠合并 |
| `gpd-rnd sync-spec --target .` | 1 | 受管文件 `guides/flow-guides/gpd-rnd-agent-flow.md` 与模板漂移；非本 change 设计语义 |
| `openspec validate gpd-rnd-issue-1798164338915490642-local-leaderboard-record --strict` | 0 | Change is valid |
| `npm test` | 0 | 43 pass / 0 fail（现状回归；本变更尚未实现） |
| `gpd-rnd ambiguity --paths openspec/changes/gpd-rnd-issue-1798164338915490642-local-leaderboard-record --target .` | 0 | 扫描 15 个文件，无开放项 |
| `gpd-rnd gate-run --stage design-review --change gpd-rnd-issue-1798164338915490642-local-leaderboard-record --target .` | 0 | 读取 round3，P0=0 P1=2 P2=4 |
| 评审结束 `sha256sum` design / 说明书 / spec / 矩阵 | 0 | 与开始及文首 `reviewed-files` 一致，无 BASELINE_DRIFT |

基线：评审开始与结束 `reviewed-files` 哈希一致。

## 6. 放行建议

- 评级：有条件通过（P0=0）
- P1=2、P2=4 记入 `deliverables/carry-over-list.md`，不阻断本门
- 不修改 design/specs/tasks/源码
