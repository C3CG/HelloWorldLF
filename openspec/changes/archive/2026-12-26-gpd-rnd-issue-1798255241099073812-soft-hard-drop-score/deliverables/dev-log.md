# Dev Log

- change: gpd-rnd-issue-1798255241099073812-soft-hard-drop-score
- 工单: issue-1798255241099073812
- attempt: 1
- 策略: D-01 保持现状，不改计分实现与既有单测断言
- 成本: 未采集（source unavailable）

## L1 入口复核

| 检查 | 命令 / 文件 | 退出码 / 结果 |
|---|---|---|
| openspec validate --strict | `openspec validate "gpd-rnd-issue-1798255241099073812-soft-hard-drop-score" --strict` | 0；`Change '...' is valid` |
| check-lite-change | `gpd-rnd check-lite-change --change "gpd-rnd-issue-1798255241099073812-soft-hard-drop-score" --target .` | 0；`check-lite-change: PASS (error=0 warn=0 info=1)` |
| design-review-round1 | `deliverables/design-review-round1.md` | P0=0，P1=0，P2=2，`mode: L1-lite` |
| 硬升级触发 | `deliverables/tiering.md` | none；未改公共契约 / 迁移 / 权限 / 安全 |

基线：HEAD `933b7adef950bbf364900f188e95c0b84cebb6f4`；工作区仅有本 change 的 OpenSpec 工件（已暂存），`src/` 与 `tests/` 相对 HEAD 无 diff。

## 红灯 / 基线

本 change 无行为变更，不适用先改实现再补测试。实现前基线：

- `node --test tests/engine.test.js` → exit 0；29 pass / 0 fail
- 目标用例已通过：「软降每下移 1 格 +1 分，gravity tick 不加软降分」「Ghost Piece 计算准确，硬降落点与 Ghost 一致并按每格 +2 分累计奖励」
- 2 级硬降消行：`tests/engine.test.js:399` `score === distance * 2 + 1600`
- 暂停态：`tests/engine.test.js:468` `duringPause.score === beforePause.score`

## 实现

未改 `src/engine.js`、`src/constants.js`、`src/main.js`、`tests/engine.test.js`。只读核对：

- `src/constants.js:68-69`：`SOFT_DROP_POINTS = 1`，`HARD_DROP_POINTS = 2`
- `src/engine.js:268-294`：`softDrop()` 仅成功下移后 `_addScore(SOFT_DROP_POINTS)`；碰撞走 `_lockAndAdvance()`
- `src/engine.js:296-321`：`tick()` 成功下移不加分
- `src/engine.js:323-340`：`hardDrop()` `_addScore(distance * HARD_DROP_POINTS)`；非 `PLAYING` 早退 `distance: 0`
- `src/engine.js:91-97`：`_addScore` 直接累加，`points <= 0` 早退，不读 `level`
- `src/engine.js:382-384`：消行分 `LINE_CLEAR_SCORES[cleared] * this.level`
- `src/main.js:316`：`statScore.textContent = formatNumber(snap.score)`；软降/硬降后 `syncUi()`（`:448`、`:485`）

## 绿灯 / 回归

同一检查复跑：

- `node --test tests/engine.test.js` → exit 0；29 pass / 0 fail
- `npm test`（仓库根）→ exit 0；69 pass / 0 fail
- `git diff -- src/constants.js src/engine.js src/main.js tests/engine.test.js` → 空

## P2 只读补核（不改仓库）

一次性 `node --input-type=module` 脚本，exit 0，`p2_failed=0`：

| 场景 | 结果 |
|---|---|
| idle 软降/硬降 | score 0→0，status idle |
| paused 软降/硬降 | score 不变 |
| gameover 软降/硬降 | score 不变，status gameover |
| 硬降 distance 0 且未消行 | distance 0，score 不变 |
| 软降碰撞锁定未下移且未消行 | locked true / moved false，score 不变 |
| 等级 2 软降 1 格 | score 0→1 |
| 等级 2 硬降未消行 | distance 18，score 36（N×2，未乘等级） |

## 变更文件

- 新增 `deliverables/dev-log.md`
- 更新 `deliverables/workflow-state.md`
- 业务源码与既有测试：无变更

## 已知限制

- T2 / AC-06 的右侧 HUD 刷新由人工 Accept 确认；本节点只核对 `src/main.js:316` 只写总分。
- 未勾选 `tasks.md`，未自评 CR/TE/最终 PASS。
- 未提交 git。
