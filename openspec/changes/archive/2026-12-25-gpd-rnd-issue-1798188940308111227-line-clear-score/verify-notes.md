> **P0**: 0 | **P1**: 0 | **P2**: 0

# Verify Notes: gpd-rnd-issue-1798188940308111227-line-clear-score

- **工单号**：`issue-1798188940308111227`
- **change-id**：`gpd-rnd-issue-1798188940308111227-line-clear-score`
- **验证角色**：测试与交付工程师（QA）
- **验证时间**：2026-12-25
- **验证范围**：首轮完整切片（`src/engine.js`、`src/effects.js`、`src/main.js`、对应单测与浏览器浮字）
- **Verdict**：**PASS**

## 实跑证据表

| 检查项 | 实跑命令 | 退出码 | 关键输出摘要 | 时间 |
|---|---|---|---|---|
| 语法静态校验 | `node --check src/engine.js && node --check src/effects.js && node --check src/main.js && node --check src/constants.js && node --check tests/engine.test.js && node --check tests/effects.test.js` | `0` | 无语法错误 | 2026-12-25 |
| 目标单测 | `node --test tests/engine.test.js tests/effects.test.js` | `0` | `# tests 37 / # pass 37 / # fail 0` | 2026-12-25 |
| 全量回归 | `npm test` | `0` | `# tests 60 / # suites 22 / # pass 60 / # fail 0` | 2026-12-25 |
| 独立探针 | `node /tmp/qa-line-clear-score/probe.mjs` | `0` | `INDEPENDENT_PROBE_PASSED` | 2026-12-25 |
| 静态页 smoke | `curl -s -o /dev/null -w 'HTTP %{http_code}\n' http://127.0.0.1:8765/` | `0` | `HTTP 200` | 2026-12-25 |
| 浏览器 E2E | `node /tmp/qa-line-clear-score/e2e.mjs` | `0` | `E2E_PASSED`；1 级硬降 Tetris 浮字 `TETRIS! +800` 且总分 832；2 级 `TETRIS! +1600` 且总分 1632；Combo `SINGLE +100` + `COMBO x2` | 2026-12-25 |
| OpenSpec 严格校验 | `openspec validate "gpd-rnd-issue-1798188940308111227-line-clear-score" --strict` | `0` | Change valid | 2026-12-25 |
| L1 轻量变更校验 | `gpd-rnd check-lite-change --change "gpd-rnd-issue-1798188940308111227-line-clear-score" --target .` | `0` | `PASS (error=0 warn=0 info=1)` | 2026-12-25 |
| 骨架一致性预检 | `gpd-rnd sync-spec --target .` | `1` | 宿主指南 `gpd-rnd-agent-flow.md` 模板漂移；本 change 未改该文件 | 2026-12-25 |
| 计数留档（只出数） | `gpd-rnd gate-counts --change "gpd-rnd-issue-1798188940308111227-line-clear-score" --target .` | `0` | `docs=10 P0=0 P1=2 P2=4`（聚合历史评审文档计数，不进本轮 TE 判定） | 2026-12-25 |

成本观测：未采集（source unavailable）。无 Host/插件适配器 usage，不估算、不写 0。

## 需求 / Scenario / AC 逐条验收

| 编号 | 验收基线 | 结论 | 验证证据 |
|---|---|---|---|
| AC-01 | 1/2/3/4 行按 100/300/500/800 × 当前等级，连击不加分 | ✅ | `npm test` exit 0；`tests/engine.test.js:265-299,362-380`；独立探针 |
| AC-02 | 软降 +1、硬降每格 +2 不变 | ✅ | `src/constants.js` 无 diff；浏览器总分含硬降 32 分 |
| AC-03 | 浮字主标签如 `TETRIS! +800` | ✅ | 截图 `deliverables/screenshots/03-tetris-plus-800.png`、`03b-board-tetris-plus-800.png` |
| AC-04 | 2 级 Tetris `TETRIS! +1600`，硬降不计入浮字 | ✅ | 截图 `04b-board-tetris-plus-1600.png`；总分 1632 |
| AC-05 | Combo ≥ 2 仍显示 `COMBO xN` | ✅ | 截图 `05-combo-single-plus-100.png` |
| tetris-game R-04 四场景 | 升级前等级计分、分档计分、连击不加分、软硬降不变 | ✅ | 引擎单测 + 独立探针 + 浏览器硬降 |
| tetris-line-clear-effects R-02 三场景 | 浮字带分、等级乘数且不含下落分、纯视觉不影响音效 | ✅ | effects 单测 + 浏览器 Canvas 实绘 + `src/effects.js` 无音效引用 |

## 覆盖范围与未覆盖说明

- **已覆盖**：计分公式回归、`lineClearScore` 回传、浮字格式、Combo 副标签、硬降隔离、reduced-motion 带分、缺字段回退、GAMEOVER 不展示消行浮字、真实浏览器首屏/进行中/消行浮字/移动布局。
- **未覆盖（非阻断）**：跨操作系统字体差异；design 写明的人工 Accept 仍由产品负责人做最终业务验收。
- **环境 BLOCKED / 豁免**：无。`sync-spec` 失败不阻断本切片功能验证。

## Verify 门结论

```text
Verify 门：通过
证据摘要：npm test 60/60 exit 0；独立探针与 Chromium E2E 均通过；浏览器可见 TETRIS! +800 / +1600 且硬降分不进入浮字；P0=0。
环境 BLOCKED / 豁免：无（sync-spec 宿主指南漂移记 WARN，非本切片功能阻塞）
Accept 一致性：无行为变更
文案微调（若有）：无
下一步：待 CR 汇合后勾选 tasks；停在人工 Accept，不自动 Archive
```
