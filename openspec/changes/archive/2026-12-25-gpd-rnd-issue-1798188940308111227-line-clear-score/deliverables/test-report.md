# Test Report: 消行得分与浮字展示本次得分

- **工单号**：`issue-1798188940308111227`
- **change-id**：`gpd-rnd-issue-1798188940308111227-line-clear-score`
- **测试工程师**：QA
- **执行日期**：2026-12-25
- **scope**：full（首轮完整切片）
- **Verdict**：**PASS**（P0: 0 | P1: 0 | P2: 0）

## 1. 测试执行摘要

| 序号 | 测试项 | 命令 | 退出码 | 结果摘要 |
|---|---|---|---|---|
| 1 | JS 语法检查 | `node --check src/engine.js && node --check src/effects.js && node --check src/main.js && node --check src/constants.js && node --check tests/engine.test.js && node --check tests/effects.test.js` | `0` | 无语法错误 |
| 2 | 目标单测 | `node --test tests/engine.test.js tests/effects.test.js` | `0` | `# tests 37 / # pass 37 / # fail 0` |
| 3 | 仓库全量回归 | `npm test` | `0` | `# tests 60 / # suites 22 / # pass 60 / # fail 0` |
| 4 | 独立探针（不复用作者断言） | `node /tmp/qa-line-clear-score/probe.mjs` | `0` | `INDEPENDENT_PROBE_PASSED`：tick 路径 1–4 行标签带分、2 级硬降 `+1600` 不含下落分、Combo 不加分、非整数得分回退 |
| 5 | 真机浏览器 E2E | `python3 -m http.server 8765` + `node /tmp/qa-line-clear-score/e2e.mjs` | `0` | `E2E_PASSED`；Canvas `fillText` 捕获 `TETRIS! +800` / `TETRIS! +1600` / `SINGLE +100` + `COMBO x2` |
| 6 | OpenSpec 严格校验 | `openspec validate "gpd-rnd-issue-1798188940308111227-line-clear-score" --strict` | `0` | Change valid |
| 7 | L1 轻量变更校验 | `gpd-rnd check-lite-change --change "gpd-rnd-issue-1798188940308111227-line-clear-score" --target .` | `0` | `PASS (error=0 warn=0 info=1)` |
| 8 | 骨架一致性预检 | `gpd-rnd sync-spec --target .` | `1` | 宿主指南 `openspec/guides/flow-guides/gpd-rnd-agent-flow.md` 模板漂移；本 change 未改该文件，记 WARN |

未声明自动化 E2E；本轮仍用真实 Chromium 窗口核对浮字可见性。CP-D1～D5 不适用。

## 2. 验收矩阵

| 编号 | 基线 | 结论 | 证据 |
|---|---|---|---|
| AC-01 / R-04 | 1/2/3/4 行按 100/300/500/800 × 当前等级；连击不加分 | ✅ | `src/constants.js:61-69` 未改；`src/engine.js:348-353`；`tests/engine.test.js:265-299,332-380`；独立探针 tick 路径；`npm test` exit 0 |
| AC-02 / R-04 | 软降 +1、硬降每格 +2；重力不加软降分 | ✅ | `src/constants.js:68-69`；既有 `tests/engine.test.js` 软/硬降用例；浏览器硬降 Tetris 总分 832 = 800+32、1632 = 1600+32 |
| AC-03 / R-02 | 浮字主标签含本次得分，如 `TETRIS! +800` | ✅ | `src/effects.js:132-136`；`src/main.js:95-101`；截图 `deliverables/screenshots/03b-board-tetris-plus-800.png` 可见 `TETRIS! +800` |
| AC-04 / R-02 | 2 级 Tetris 浮字 `TETRIS! +1600`，硬降奖励不计入浮字 | ✅ | 引擎 `lineClearScore === 1600` 且总分含硬降；截图 `04b-board-tetris-plus-1600.png`；`tests/effects.test.js:335-355` |
| AC-05 / R-02 | Combo ≥ 2 仍显示 `COMBO xN` | ✅ | 截图 `05-combo-single-plus-100.png` 同时可见 `SINGLE +100` 与 `COMBO x2`；引擎第二次消行仍 +100 |
| INV-01 | `lineClearScore` 用消行时等级；`lines=8` 再消 4 行仍 800 后升 2 级 | ✅ | `src/engine.js:352-355`；`tests/engine.test.js:302-324` |
| INV-02 | 浮字得分不含软/硬降分 | ✅ | 浏览器总分 832/1632，浮字分别为 +800/+1600 |
| INV-03 | Combo 只影响烟花与 `COMBO xN` | ✅ | 连续两次单行 `lineClearScore` 均为 100 |
| INV-04 | 未消行不生成消行浮字 | ✅ | `tests/effects.test.js:168-174`；`clearedLines <= 0` 早退 |
| INV-05 | reduced-motion 仍保留带分浮字 | ✅ | `tests/effects.test.js:256-278` 断言 `fillText` 为 `TETRIS! +800` |
| T1 | 未锁定/未消行/早退 Game Over 回传 0 | ✅ | `src/engine.js:246,259,274,286,301,341`；`tests/engine.test.js:403-443` |
| T3 | GAMEOVER 仍走爆炸、不展示消行浮字 | ✅ | `src/main.js:86-93`；`tests/effects.test.js:288-314` |
| 失败回退 | 缺失或非正整数得分不画 `+undefined` | ✅ | `src/effects.js:133-136`；`tests/effects.test.js:156-166`；独立探针非整数回退为 `TETRIS!` |
| 音效隔离 | 特效模块不改 SoundEngine | ✅ | `src/effects.js` 无 SoundEngine 引用；`src/audio.js` 无 diff |
| UI 走查 | 首屏可读、浮字不裁切、特效层不拦截点击 | ✅ | 截图 `01`/`02`/`03`；`pointer-events: none`；`TETRIS! +1600` 完整可见 |

## 3. 界面走查

- 桌面 1280×800：开始页、进行中、消行浮字层级清楚；右侧分数在 1 级 Tetris 后显示 832，与浮字 +800 分离。
- 棋盘特写：`TETRIS! +800`、`TETRIS! +1600` 均完整，无裁切。
- 移动 390×844：布局改为纵向堆叠，浮字仍可读。
- 键盘：Space 硬降、ArrowDown 软降均能走通锁定→浮字路径。

## 4. 缺陷与放行

- **阻断项**：无。
- **非阻断观察**：
  - `sync-spec` exit 1 为既有宿主指南漂移，与本切片源码无关。
  - 桌面 1280×800 下 `scrollHeight 865 > innerHeight 800`，属既有页面高度，本切片未改 HTML/CSS。
  - Combo 截图仍残留上一次 `TETRIS! +1600`，因浮字尚未到期，不是计分错误。
- **结论**：PASS。建议进入后续 CR 汇合与人工 Accept。
