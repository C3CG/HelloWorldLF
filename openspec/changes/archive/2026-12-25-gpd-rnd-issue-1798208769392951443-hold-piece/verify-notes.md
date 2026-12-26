# Verify Notes — gpd-rnd-issue-1798208769392951443-hold-piece

> **P0**: 0 | **P1**: 0 | **P2**: 0

Verify 门：通过  
证据摘要：独立 QA 实跑单测 69/69、引擎探针 5/5、Playwright HUD/Shift 走查；验收 Verdict `COMPLETE`。  
环境 BLOCKED / 豁免：无  
Accept 一致性：无行为变更（本节点未改实现）  
下一步：人工产品验收；不得由本节点 Archive

## 实跑证据

| 做了什么 | 命令 | 退出码 | 结果 | 时间 |
|---|---|---|---|---|
| 生成证据包 | `gpd-rnd evidence-pack --change gpd-rnd-issue-1798208769392951443-hold-piece --target .` | 0 | 初包 gaps：缺退出码与截图 | 2026-12-25T23:34:19Z |
| 语法检查 | `node --check src/engine.js && node --check src/renderer.js && node --check src/main.js` | 0 | 通过 | 2026-12-25T23:35Z |
| 引擎单测 | `node --test tests/engine.test.js` | 0 | 29 pass / 0 fail | 2026-12-25T23:35Z |
| 全量单测 | `npm test` | 0 | 69 pass / 0 fail | 2026-12-25T23:35Z |
| 独立引擎探针 | `node --input-type=module`（tick/多回合/互换朝向/holdPiece 默认矩阵） | 0 | 5/5 pass | 2026-12-25T23:35Z |
| 浏览器 HUD/Shift | `node /tmp/qa-hold/e2e.mjs`（Playwright Chromium，`http://127.0.0.1:8765/`） | 1 | 25/26；首次 404 控制台，行为断言全过 | 2026-12-25T23:35Z |
| 交换哈希与 Game Over | `node /tmp/qa-hold/e2e2.mjs` | 0 | Hold 哈希变化；overlay 可见；FAILED_REQS [] | 2026-12-25T23:36Z |
| OpenSpec 校验 | `openspec validate "gpd-rnd-issue-1798208769392951443-hold-piece" --strict` | 0 | valid | 2026-12-25T23:36Z |
| 刷新证据包 | `gpd-rnd evidence-pack --change gpd-rnd-issue-1798208769392951443-hold-piece --target .` | 0 | 视觉证据 11 | 2026-12-25T23:36:07Z |
| 一致性计数 | `gpd-rnd gate-counts --change gpd-rnd-issue-1798208769392951443-hold-piece --target .` | 0 | docs=15 P0=0 P1=4 P2=3（设计评审留档，只出数） | 2026-12-25T23:36Z |
| 埋点体检 | `gpd-rnd instrument --change gpd-rnd-issue-1798208769392951443-hold-piece --target .` | 0 | files=1 records≈27 | 2026-12-25T23:36Z |
| 归档计划 | `gpd-rnd archive-check --change gpd-rnd-issue-1798208769392951443-hold-piece --plan --target .` | 1 | tasks 未勾选 + 当时缺 verify-notes；本节点不勾 tasks | 2026-12-25T23:36Z |

## 视觉证据

目录：`deliverables/evidence/qa-visual/`

- `AC-01-shiftleft-empty-hold.png`
- `AC-02-shiftright-swap.png`
- `AC-03-second-shift-ignored.png`
- `AC-04-gameover-hold-retained.png`
- `AC-05-MX-12-paused-hold-visible.png`
- `AC-06-MX-01-start-hold-empty.png`
- `AC-06-MX-08-restart-hold-empty.png`
- `AC-07-idle-first-screen.png`
- `AC-08-existing-keys-after-hold.png`
- `AC-08-stack-gameover-overlay.png`
- `UI-mobile-390-hold-hud.png`

服务与浏览器已关闭。

## 宿主仓门禁说明

- 宿主仓无 `openspec/scripts/check-scenario-trace.sh|.ps1`：Scenario 追溯脚本记「门禁未执行」，由本轮 AC/MX 逐条对照兜底。
- 宿主仓无内核 `scripts/check-scope-violation.mjs` / `check-evidence-runtime.mjs`：记「门禁未执行」，由本轮证据表（命令+退出码）兜底。
- 成本观察：无可度量会话导出，未造数。
- `gate-counts` 的 P1=4 P2=3 来自设计评审文档扫描，不是本轮 QA 新开缺陷。

## 验收覆盖

- `deliverables/acceptance-coverage.md` Verdict：`COMPLETE`
- `deliverables/test-report.md` TE Verdict：`PASS`
