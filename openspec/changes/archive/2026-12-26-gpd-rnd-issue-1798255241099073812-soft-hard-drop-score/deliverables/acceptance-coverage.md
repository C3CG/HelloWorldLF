# 验收覆盖

## Verdict

COMPLETE

## 摘要

本轮 L1 无独立 PRD、无 `deliverables/条目清单.md`、无交互矩阵。对照基线为澄清验收口径、delta spec R-04 场景、design D/INV/AC。`src/` 与 `tests/` 相对 HEAD 无 diff。本节点独立实跑 `npm test`（exit 0，69 pass）、`node --test tests/engine.test.js`（exit 0，29 pass）、计分探针（exit 0，12/12）与 `visual-run`（exit 0）。全部基线条目 ✅。缺失清单为空。

## 覆盖矩阵

| 设计条目 ID | 基线条目 | 实现证据 | 测试证据 | 覆盖状态 | 缺口类型 |
|---|---|---|---|---|---|
| AC-01 | 澄清：软降成功下移 1 格后总分 +1；spec「软降与硬降奖励保持不变」 | `src/engine.js:280-282`；`src/constants.js:68` | `tests/engine.test.js:243-256`；探针 AC-01；截图 `qa-visual/AC-01-AC-06-after-soft-drop.png` HUD=1 | ✅ | |
| AC-02 | 澄清：硬降下落 N 格后总分 +2N；spec「软降与硬降奖励保持不变」 | `src/engine.js:334-337`；`src/constants.js:69` | `tests/engine.test.js:217-240` score=26；探针 AC-02；截图硬降 HUD 1→33 | ✅ | |
| AC-03 | 澄清：自动重力下落不增加下落分 | `src/engine.js:308-317` tick 成功下移不加分 | `tests/engine.test.js:257-260` tick 后 score 仍为 1；截图 `qa-visual/AC-03-after-gravity-wait.png` HUD=1 | ✅ | |
| AC-04 | spec「下落分不随等级变化」 | `src/engine.js:91-97` `_addScore` 不读 level | `tests/engine.test.js:396-399` 2 级硬降 `distance * 2 + 1600`；探针 2 级软降 +1、2 级硬降 +2N | ✅ | |
| AC-05 | 澄清：软降/硬降锁定后若消行，消行分仍叠加 | `src/engine.js:380-384` | `tests/engine.test.js:265-296` 1–4 行 100/300/500/800；`tests/engine.test.js:396-399`；探针软降锁定消行 score=100 | ✅ | |
| AC-06 | spec「HUD 只刷新总分」 | `src/main.js:316` `statScore.textContent = formatNumber(snap.score)` | visual-run：HUD 标签仅「当前分数 SCORE」；软降后 1、硬降后 33；截图 `qa-visual/AC-06-hud-total-only.png` | ✅ | |
| AC-07 | spec「软降碰撞锁定不加软降分」「硬降距离为零不加硬降分」「非进行中状态软降硬降不加分」 | `src/engine.js:268-277` 非 PLAYING 早退；`src/engine.js:291-293` 碰撞锁定不加软降分；`src/engine.js:91-92` points<=0 早退 | `tests/engine.test.js:466-468` 暂停 score 不变；探针碰撞锁定、距离 0、idle/paused/gameover 分数不变；截图暂停后 HUD=33 | ✅ | |
| D-01 | design D-01 不改计分实现 | `src/constants.js:68-69`；`src/engine.js:268-340` | `git diff -- src tests` 空；`npm test` exit 0 | ✅ | |
| D-02 | design D-02 下落分不乘等级，消行分叠加 | `src/engine.js:91-97`、`src/engine.js:382-384` | 同 AC-04 / AC-05 | ✅ | |
| D-03 | design D-03 HUD 继续只展示总分 | `src/main.js:316`；`index.html:65-66` | 同 AC-06 | ✅ | |
| INV-01 | design INV-01 软降成功下移 1 格 score +1 | `src/engine.js:280-282` | 同 AC-01 | ✅ | |
| INV-02 | design INV-02 硬降 N 格 score +2N | `src/engine.js:337` | 同 AC-02 | ✅ | |
| INV-03 | design INV-03 tick 成功下移不加下落分 | `src/engine.js:308-317` | 同 AC-03 | ✅ | |
| INV-04 | design INV-04 下落分不乘 level | `src/engine.js:91-97` | 同 AC-04 | ✅ | |
| INV-05 | design INV-05 碰撞锁定、距离 0、非进行中不加下落分 | `src/engine.js:268-277`、`src/engine.js:291-293`、`src/engine.js:91-92` | 同 AC-07 | ✅ | |
| INV-06 | design INV-06 锁定消行仍按 100/300/500/800 × 等级 | `src/engine.js:382-384` | 同 AC-05 | ✅ | |
| INV-07 | design INV-07 HUD 只刷新总分 | `src/main.js:316` | 同 AC-06 | ✅ | |
| T1 | tasks T1 保持引擎计分并用既有单测回归 | 只读锚点与 HEAD 一致 | `node --test tests/engine.test.js` exit 0 | ✅ | |
| T2 | tasks T2 右侧 HUD 只刷新总分 | `src/main.js:316` | visual-run HUD 总分随软降/硬降更新 | ✅ | |
| T3 | tasks T3 全量既有用例通过 | 无测试代码变更 | `npm test` exit 0，69 pass | ✅ | |
| R-04-S1 | spec 场景：单次消除多行计分并升级 | `src/engine.js:380-386` | `tests/engine.test.js:302` 起既有升级用例；`npm test` 覆盖 | ✅ | |
| R-04-S2 | spec 场景：1/2/3/4 行分别按不同基础分计分 | `src/engine.js:382-384` | `tests/engine.test.js:265-296` | ✅ | |
| R-04-S3 | spec 场景：连击不加分 | `src/engine.js:380-384` 连击不加额外分 | `tests/engine.test.js:377-380` combo 后 score=200 | ✅ | |
| R-04-S4 | spec 场景：软降与硬降奖励保持不变 | 同 AC-01～AC-03 | 同 AC-01～AC-03 | ✅ | |
| R-04-S5 | spec 场景：下落分不随等级变化 | 同 AC-04 | 同 AC-04 | ✅ | |
| R-04-S6 | spec 场景：软降碰撞锁定不加软降分 | `src/engine.js:291-293` | 探针碰撞锁定 score 不变；`tests/engine.test.js:291-295` 锁定消行 score=expectedBonus | ✅ | |
| R-04-S7 | spec 场景：硬降距离为零不加硬降分 | `src/engine.js:337` + `_addScore(points<=0)` | 探针 distance 0 后 score 不变 | ✅ | |
| R-04-S8 | spec 场景：非进行中状态软降硬降不加分 | `src/engine.js:268-277`、`src/engine.js:323-332` | 暂停用例 + 探针 idle/paused/gameover | ✅ | |
| R-04-S9 | spec 场景：硬降锁定后消行分叠加 | `src/engine.js:337-338`、`src/engine.js:382-384` | `tests/engine.test.js:396-399` | ✅ | |
| R-04-S10 | spec 场景：HUD 只刷新总分 | 同 AC-06 | 同 AC-06 | ✅ | |

## 缺失清单

无。本轮无 ❌ / `IMPL`。
