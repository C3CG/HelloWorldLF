# Test Report: 本地 Top 5 历史排行榜与破纪录提示动效

- **工单号**：`issue-1798164338915490642`
- **change-id**：`gpd-rnd-issue-1798164338915490642-local-leaderboard-record`
- **测试工程师**：QA（独立只测不修）
- **执行日期**：2026-12-25
- **scope**：full（首轮完整切片验证）
- **Verdict**：**PASS**（P0: 0 | P1: 0 | P2: 0）

```text
Verdict: PASS
```

## 1. 测试执行摘要

| 序号 | 测试项 | 命令 | 退出码 | 结果摘要 |
|---|---|---|---|---|
| 1 | JS 语法检查 | `node --check src/constants.js && node --check src/storage.js && node --check src/leaderboard-session.js && node --check src/main.js && node --check tests/leaderboard.test.js` | `0` | 无语法错误 |
| 2 | 全量单元测试与回归 | `npm test`（仓库根 `HelloWorldLF`） | `0` | `# tests 56 / # pass 56 / # fail 0` |
| 3 | 独立边界探针 | `node --input-type=module` 调用 storage/session 导出 | `0` | 10/10：同分新者靠前、负分拒绝、非数组 JSON、暂停/开局不入榜、未结算不亮徽章 |
| 4 | OpenSpec 严格校验 | `openspec validate "gpd-rnd-issue-1798164338915490642-local-leaderboard-record" --strict` | `0` | Change is valid |
| 5 | 骨架一致性 | `gpd-rnd sync-spec --target .` | `1` | 既有 `openspec/guides/flow-guides/gpd-rnd-agent-flow.md` 模板漂移，非本切片改动 |
| 6 | 浏览器实渲 | Playwright Chromium `http://127.0.0.1:8766/index.html` | `0` | 桌面/窄屏/入榜/零分/重开/破纪录/减弱动态/存储抛错均符合 Scenario；截图见 `deliverables/qa-visual/` |

静态服务探活：`curl http://127.0.0.1:8766/index.html` → HTTP 200。测完已关闭。

## 2. 测试矩阵

| 编号 | 基线 | 结论 | 证据 |
|---|---|---|---|
| R-01 / AC-02 | 正分 Game Over 写入；刷新后名次/分数/消行/等级/日期仍在 | ✅ | 首局硬降结束：边沿即写入 `score=196`，侧栏 `1 \| 196 \| 0 行 · Lv1 \| 2026-12-25`；reload 后 rows 不变。`qa-visual/first-game-over.png`、`evidence.json` `firstGame`/`firstGameReload` |
| R-01 旧用户 | 仅有 `tetris_high_score_v1=8800` 时最高分仍显示，榜为空且不伪造记录 | ✅ | HUD `8,800`，空状态文案可见，`storedBoard=null`。`qa-visual/old-user-empty-board.png` |
| R-02 零分 | Game Over 且得分 0 不入榜 | ✅ | 仅重力下落至结束，`score=0`，`storedBoard=null`，空榜。`qa-visual/zero-score-game-over.png` |
| R-02 中途重开 | 未结束按 `R` 不入榜 | ✅ | 硬降一次后 `R`，`storedBoard=null`，状态仍为进行中。`evidence.json` `midRestart` |
| R-02 截断 | 已有 5 条时更低分不入展示列表 | ✅ | 种子 5000..1000，本局 202 分后仍 5 行且最低 1,000。`evidence.json` `truncate` |
| R-02 一次写入 / 结算前重开 | 边沿写入后、800ms 结算前重开，记录保留且不重复追加 | ✅ | 立即 `rows=1` 且 `settlementAria=true`；按 `R` 后仍 1 行、徽章隐藏。`evidence.json` `restartBeforeSettle` |
| R-03 / AC-05 | 损坏 JSON、非法项、storage 抛错时游戏可玩；旧最高分 API 保持 | ✅ | `{not-json` 空榜且可开始；非法项过滤后仅 `1,500`；`Storage.prototype` 抛错无 `pageerror` 且可进入进行中。单测 `tests/leaderboard.test.js:163-211` |
| R-04 / AC-03 | 桌面独立侧栏；窄屏折到下方；10×20 棋盘与 HUD 仍可用 | ✅ | 桌面 1280：panelLeft 260 < boardLeft 483 < hudLeft 796，棋盘 280×560。窄屏 390：boardTop 38 < hudTop 543 < panelTop 1338，无横向溢出，棋盘宽 240。`qa-visual/desktop-*.png`、`narrow-filled.png` |
| R-05 / AC-04 | 基线>0 且本局更高才在结算页显示「新纪录」；首局/未超越/对局中不显示 | ✅ | 基线 50、本局 224：结算前徽章隐藏，结算后可见且 `animationName=new-record-pop`。首局 196 与基线 99999/本局 218 均不显示。对局中 `badgeHidden=true`。`qa-visual/record-break.png`、`first-game-over.png` |
| R-06 | `prefers-reduced-motion: reduce` 时静态「新纪录」 | ✅ | `matches=true`，徽章可见，`animationName=none`，`transform=none`。`qa-visual/reduced-motion-record.png` |
| R-07 / AC-06 | 新增与既有单测全部通过 | ✅ | `npm test` 退出码 0，56/56 |
| INV-01 | `tetris_high_score_v1` 仍为非整数字符串以外的非负整数字符串 | ✅ | 常量未改；探针 `saveHighScore(42)` 落盘 `'42'` |
| 键盘 | Tab 可聚焦开始按钮；结算后 `R` 隐藏徽章并保留已提交榜 | ✅ | `focused=btn-start`；重开后 `badgeHidden=true` 且 rows 仍在 |

## 3. 界面走查

真实 Chromium 窗口截图确认：首屏三栏可读、空状态文案完整、有榜时名次/分数/消行/等级/日期层级清楚、窄屏纵向折叠后仍可看到开始按钮与 HUD、破纪录黄底徽章对比足够、减弱动态下徽章无放大位移。空榜时 `#leaderboard-list[hidden]` 的计算 `display` 仍为 `flex`，但子节点数为 0，截图未见空列表露出。

## 4. 缺陷与放行

- **阻断项（P0/P1）**：无。
- **非阻断观察**：`gpd-rnd sync-spec --target .` 退出码 1，漂移文件为既有 guides 模板，与本切片无关。任务 7 人工 Accept 仍可由产品在真机再走一遍，不阻断本 TE 结论。
- **未覆盖**：跨标签同时写榜（设计已声明后写覆盖可接受）；真实隐私模式浏览器配置（以 storage 抛错探针代替）。

## 5. 放行结论

独立验证通过。实现满足锁定 PRD / spec R-01–R-07 与 AC-01–AC-06。建议放行至后续验收，不勾选 `tasks.md`。
