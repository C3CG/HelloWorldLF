> **P0**: 0 | **P1**: 0 | **P2**: 2
> **mode**: L1-lite
> **reviewed-files**: proposal.md=386ada2f02813a29def7a850761eebbae793a79772cd74ce8242e8ead1bad30d | design.md=9abd58f751df5dec26639b0c7b3c8fd4a201d2f7bed81374e33cc78eb6a28d64 | specs/tetris-game/spec.md=e06f421c1331edbd041394a367b6b1a9eb601666fb226eb124509f8a0438668b | tasks.md=0d404388dc5ad80ffb8c9965823bdf95ec3c3120a08c68cab1bdc9324df41de8

# Design Review Round 1（L1-lite）

- change-id: `gpd-rnd-issue-1798255241099073812-soft-hard-drop-score`
- 工单: `issue-1798255241099073812`
- 结论: **通过**（P0=0；P2 记入承接，不阻断 Apply）
- 评级映射: 通过 ↔ P0=0
- 独立评审: 未读旧轮 `design-review-round*.md` / `review-loop.md`；未改 proposal/design/specs/tasks/源码

## 输入与基线

开始与结束对登记文件实跑 `sha256sum`，结果一致：

| 文件 | sha256 |
|---|---|
| proposal.md | `386ada2f02813a29def7a850761eebbae793a79772cd74ce8242e8ead1bad30d` |
| design.md | `9abd58f751df5dec26639b0c7b3c8fd4a201d2f7bed81374e33cc78eb6a28d64` |
| specs/tetris-game/spec.md | `e06f421c1331edbd041394a367b6b1a9eb601666fb226eb124509f8a0438668b` |
| tasks.md | `0d404388dc5ad80ffb8c9965823bdf95ec3c3120a08c68cab1bdc9324df41de8` |

辅助输入：`deliverables/tiering.md` sha256=`52d1b688c228539ad47c509b929b8b5ecc3e4e66a6fbe4f5f6d19e419f9ec638`。代码锚点仅核 design/proposal 引用处。

## L1 必查 6 项

| # | 判据 | 结果 | 证据 |
|---|---|---|---|
| ① | 需求点与 AC 均有 spec 场景与 task/人工 Accept 落点 | 通过 | 澄清 5 条主验收 + 3 条假设均落入 spec R-04 场景；AC-01～AC-07 映射 T1/T2/T3；AC-06 含人工 Accept |
| ② | design 内条件/状态/派发只有一套口径 | 通过 | INV-01～INV-07 与 D-01～D-03、失败策略一致：仅 `PLAYING` 成功下移计下落分；重力不加分；下落分不乘等级；非进行中早退不加分 |
| ③ | AC → spec/task 无死链 | 通过 | 表内 T1/T2/T3 均存在于 `tasks.md`；用例名与 `tests/engine.test.js:217`、`:243`、`:399`、`:468` 一致 |
| ④ | 外部数据来源可执行；缺失有安全降级 | 通过 | 无 Host/新接口。得分来自引擎 `score`（`src/engine.js:439`），HUD 读 `snap.score`（`src/main.js:316`）。非 `PLAYING` 时 softDrop/hardDrop/tick 早退，不改分数 |
| ⑤ | 未决问题/假设已明示 | 通过 | proposal「待确认项：无」；碰撞锁定、距离 0、暂停/结束/待开始不加分已写入 spec 场景，未把未确认当新规则 |
| ⑥ | 公共契约/新 Host 集成等硬触发 | 未命中 | 保持现有 `softDrop`/`hardDrop`/`tick` 行为与 HUD 总分展示；tiering 硬触发 `none`；维持 L1 |

## 代码锚点核验（只读）

- `src/constants.js:68-69`：`SOFT_DROP_POINTS = 1`，`HARD_DROP_POINTS = 2`
- `src/engine.js:268-294`：`softDrop()` 仅成功下移后 `_addScore(SOFT_DROP_POINTS)`；碰撞走 `_lockAndAdvance()`，不加软降分
- `src/engine.js:296-321`：`tick()` 成功下移不加分
- `src/engine.js:323-340`：`hardDrop()` `_addScore(distance * HARD_DROP_POINTS)`；非 `PLAYING` 返回 `distance: 0`
- `src/engine.js:91-97`：`_addScore` 直接累加，`points <= 0` 早退，不读 `level`
- `src/engine.js:382-384`：消行分 `LINE_CLEAR_SCORES[cleared] * this.level`
- `src/main.js:316`：`statScore.textContent = formatNumber(snap.score)`
- `src/constants.js:4-8`：`idle` / `playing` / `paused` / `gameover` 与 spec「待开始/进行中/暂停/结束」对应

实跑命令与退出码：

- `sha256sum proposal.md design.md specs/tetris-game/spec.md tasks.md deliverables/tiering.md`（change 根）→ exit 0
- `node --test tests/engine.test.js`（仓库根）→ exit 0；29 pass / 0 fail。含「软降每下移 1 格 +1 分，gravity tick 不加软降分」「Ghost Piece 计算准确，硬降落点与 Ghost 一致并按每格 +2 分累计奖励」
- `npm test`（仓库根）→ exit 0；69 pass / 0 fail

碰撞锁定未下移：`tests/engine.test.js:291-295` 软降锁定后 `engine.score === expectedBonus`（100/300/500/800），未叠加 +1。

## 缺陷

无 P0 / P1。

### P2-01

- 位置: `design.md` 验收映射 AC-07；`tasks.md` T1 验收
- 判据: L1 ① / ALG-02 2.2 可验证性
- 缺陷: AC-07 含硬降距离 0、结束、待开始不加分，但映射与 T1 验收只点名暂停分数断言、`_addScore(points <= 0)` 与软降碰撞锁定路径。idle 用例调用了 `softDrop`/`hardDrop` 但未断言 `score`；仓库无硬降 `distance === 0` 的分数用例。规格场景仍可判定，且本次不改代码，不构成验收不可判定。
- 修复方向: Apply 回归时对 idle/gameover 软降硬降与距离 0 硬降补分数不变核对，或把 T1 验收写成与 AC-07 同等覆盖；不要求本轮改计分实现。

### P2-02

- 位置: `design.md` 验收映射 AC-04；spec 场景「下落分不随等级变化」
- 判据: L1 ① / ALG-02 2.2 可验证性
- 缺陷: AC-04 与该场景同时覆盖等级 > 1 的软降 +1 与硬降 `N × 2`。映射只引用 2 级硬降消行 `score === distance * 2 + 1600`，能判定硬降下落分未乘等级，未点名等级 > 1 的软降断言。主路径仍可判定。
- 修复方向: 回归时加一次等级 > 1 软降后总分只 +1 的核对，或在 AC-04 验证列写明该人工/只读核对。

## 承接

P2-01、P2-02 不阻断。建议 Apply/Verify 按上列修复方向做只读回归，无需 propose 返工。

## 终态

P0=0，L1-lite 放行。