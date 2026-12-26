# TE 测试报告

- change: `gpd-rnd-issue-1798255241099073812-soft-hard-drop-score`
- slice: 软降/硬降加分保持现状
- attempt: 1
- scope: full
- Verdict: PASS
- 时间: 2026-12-26T04:46:18Z
- 基线: HEAD `933b7adef950bbf364900f188e95c0b84cebb6f4`；`src/`、`tests/` 无 diff

## 结论

现网软降 +1、硬降 +2N、重力不加分、下落分不乘等级、锁定消行叠加、HUD 只刷新总分，均有本轮实跑证据。无阻断项。

## 环境

| 命令 | 退出码 | 摘要 |
|---|---|---|
| `node --version` | 0 | v22.24.0 |
| `openspec validate "gpd-rnd-issue-1798255241099073812-soft-hard-drop-score" --strict` | 0 | Change is valid |
| `gpd-rnd check-lite-change --change "gpd-rnd-issue-1798255241099073812-soft-hard-drop-score" --target .` | 0 | PASS error=0 |
| `git diff -- src tests` | 0 | 空 diff |

## 自动化

| 命令 | 退出码 | 摘要 |
|---|---|---|
| `npm test` | 0 | 69 pass / 0 fail |
| `node --test tests/engine.test.js` | 0 | 29 pass / 0 fail；含「软降每下移 1 格 +1 分，gravity tick 不加软降分」「Ghost Piece 计算准确，硬降落点与 Ghost 一致并按每格 +2 分累计奖励」 |
| `node /tmp/qa-score-probe.mjs` | 0 | 12/12：含 2 级软降 +1、2 级硬降 +2N、碰撞锁定不加分、硬降距离 0、idle/paused/gameover 不加分 |

关键断言位置：`tests/engine.test.js:243-261` 软降 +1 且 tick 后 score 仍为 1；`tests/engine.test.js:217-240` 硬降 distance 13、score 26；`tests/engine.test.js:396-399` 2 级硬降消行 `score === distance * 2 + 1600`；`tests/engine.test.js:466-468` 暂停后 score 不变。

## 界面走查

| 命令 | 退出码 | 摘要 |
|---|---|---|
| `gpd-rnd visual-run --script /tmp/qa-visual.mjs --change gpd-rnd-issue-1798255241099073812-soft-hard-drop-score --target /workspace/HelloWorldLF --json` | 0 | 7 张截图；软降后 HUD=1；重力等待后仍为 1；硬降 1→33（delta=32）；暂停后再按软降/硬降仍为 33 |

截图目录：`deliverables/evidence/qa-visual/`。HUD 仅展示「当前分数 SCORE」，无下落分明细。首屏 `#stat-score` 可见。页面 `scrollHeight=1028` / `innerHeight=800`，属既有整页高度，本次不改布局。

visual-run 结束后无存活 Chromium/静态服务；`/proc` 中残留 `chrome-headless` 为 zombie（PPid 1901），无监听端口。

## 覆盖

- AC-01～AC-07：通过
- 未声明 E2E，CP-D1～D5 不适用
- 阻断项：无
