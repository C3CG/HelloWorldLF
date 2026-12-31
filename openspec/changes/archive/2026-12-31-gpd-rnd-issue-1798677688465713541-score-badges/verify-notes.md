# Verify Notes

> **P0**: 0 | **P1**: 0 | **P2**: 0

- change: `gpd-rnd-issue-1798677688465713541-score-badges`
- 角色: QA / TE
- 时间: 2026-12-31
- Verify 门：通过
- 环境 BLOCKED / 豁免：无
- Accept 一致性：无行为变更
- 成本观测：无可度量输入（未采集会话导出）

## 证据表

| 项 | 命令 | 退出码 | 结果 |
|---|---|---|---|
| 徽章单测 | `node --test tests/badges.test.js` | 0 | 17 pass / 0 fail |
| 全量回归 | `npm test` | 0 | 98 pass / 0 fail |
| 语法 | `node --check src/badges.js` | 0 | 通过 |
| 语法 | `node --check src/main.js` | 0 | 通过 |
| 派生探针 | `node --input-type=module` 校验 0/99/100/200/300/1000/1100/2000 | 0 | `derive-ok` |
| 计分/存储未改 | `git diff -- src/engine.js src/storage.js src/constants.js styles.css` | 0 | 无 diff |
| 视觉 HUD | `gpd-rnd visual-run --script /tmp/qa-visual.mjs --change gpd-rnd-issue-1798677688465713541-score-badges --json` | 0 | 7 张截图；cleanup browserClosed=true serverClosed=true |
| 证据包 | `gpd-rnd evidence-pack --change gpd-rnd-issue-1798677688465713541-score-badges --target .` | 0 | 视觉证据 7 |

说明：evidence-pack 仍提示 dev-log 中 3 条命令未记退出码；本轮 QA 已独立实跑 `node --test tests/badges.test.js` 与 `npm test`，退出码均为 0。

## 关键观察

- 开局 HUD：`0 ⭐ · 0 🌙`（截图 `qa-visual/AC-01-idle.png`，目视确认徽章卡片在等级/消行下方、文案完整）。
- 对局 HUD 与分数同步：100→`1 ⭐ · 0 🌙`，200→`2 ⭐ · 0 🌙`，300→`3 ⭐ · 0 🌙`，1100→`1 ⭐ · 1 🌙`，2079→`0 ⭐ · 2 🌙`。
- 首轮视觉日志曾精确踩中 99 分且 HUD 为 `0 ⭐ · 0 🌙`；单测覆盖 99/1000 真值。
- Game Over 后 HUD 仍为 `2 ⭐ · 2 🌙`（score=2223）；结算区无「徽章」。
- 重开与刷新后徽章清零；刷新后最高分 `2,223` 与 `localStorage.tetris_high_score_v1=2223` 一致；存储键仅 `tetris_high_score_v1`、`tetris_leaderboard_v1`。

## 下一步

勾选完成 / 人工验收。不得自动 Archive。
