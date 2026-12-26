# Verify Notes

> **P0**: 0 | **P1**: 0 | **P2**: 0

- change: `gpd-rnd-issue-1798255241099073812-soft-hard-drop-score`
- 角色: QA / TE + 验收覆盖
- 时间: 2026-12-26T04:46:18Z
- TE Verdict: PASS
- 验收 Verdict: COMPLETE

## 证据

| 做了什么 | 命令 | 退出码 | 结果 |
|---|---|---|---|
| 生成证据包 | `gpd-rnd evidence-pack --change gpd-rnd-issue-1798255241099073812-soft-hard-drop-score --target .` | 0 | 变更文件 10；视觉证据 7 |
| 规格校验 | `openspec validate "gpd-rnd-issue-1798255241099073812-soft-hard-drop-score" --strict` | 0 | 通过 |
| L1 体量 | `gpd-rnd check-lite-change --change "gpd-rnd-issue-1798255241099073812-soft-hard-drop-score" --target .` | 0 | PASS |
| 全量回归 | `npm test` | 0 | 69 pass / 0 fail |
| 引擎目标测试 | `node --test tests/engine.test.js` | 0 | 29 pass / 0 fail |
| 计分缺口探针 | `node /tmp/qa-score-probe.mjs` | 0 | 12/12 PASS，见 `deliverables/evidence/qa-score-probe.json` |
| HUD / 键盘走查 | `gpd-rnd visual-run --script /tmp/qa-visual.mjs --change gpd-rnd-issue-1798255241099073812-soft-hard-drop-score --json` | 0 | 软降 HUD=1；硬降 HUD=33；暂停不加分 |
| 源码无改动 | `git diff -- src tests` | 0 | 空 |
| 计数留档 | `gpd-rnd gate-counts --change gpd-rnd-issue-1798255241099073812-soft-hard-drop-score --target .` | 0 | docs=10 P0=0 P1=0 P2=6（检查器观测，不进本轮判定） |

成本观察：无可度量输入（无会话导出），未采集。

环境 BLOCKED / 豁免：无

Accept 一致性：无行为变更（本轮保持现状，未改计分代码）

Verify 门：通过
证据摘要：`npm test` exit 0；引擎用例与独立探针覆盖软降/硬降/重力/等级/边界；visual-run 截图确认 HUD 只刷新总分。
下一步：人工 Accept；本节点不勾选 tasks、不 Archive。
