# 验收覆盖报告（Acceptance Coverage）

- **Change ID**: `hf-rnd-issue-1797994499943248273-web-tetris-game`
- **工单号**: `issue-1797994499943248273`
- **验收轮次**: Round 2（独立只读复测）
- **验收基线**: 锁定产品需求（`proposal.md` + `specs/tetris-game/spec.md` + 澄清结论）+ 设计条目清单（`design.md` ADR `D-01..D-05` & 不变量 `INV-01..INV-04`）+ `deliverables/ui-wireframe.md`（无交互矩阵）

## Verdict
BLOCKED

## 摘要

- **覆盖统计**：基线条目共 **8** 项（覆盖 `R-01..R-06`、`D-01..D-05`、`INV-01..INV-04`、`T-01..T-08`）
  - ✅ 已实现且有实跑测试证据：**7** 项
  - ⚠️ 已实现但证据不足：**1** 项（`G-01`，缺口类型 `ENV`）
  - ❌ 未找到实现支撑（`IMPL`）：**0** 项
- **实测结论**：在沙箱内独立实跑了单元测试（`16/16 pass`）、OpenSpec 骨架预检（`sync-spec PASS`）、静态 HTTP 服务冒烟（`8/8 HTTP 200`）与独立端到端游戏主链路/页面重载仿真（开局 → 移动/旋转/软降/硬降 → Ghost 虚线绘制 → 暂停/继续隔离 → 自然落底触发 Game Over → 重开保留最高分 → 模拟刷新恢复 `localStorage` 最高分 → `localStorage` 异常静默降级，全部通过）。
- **阻塞原因**：沙箱内无任何桌面浏览器或 Playwright 运行时，无法获取 `R-06` / `T-08` 的真实浏览器渲染截图与桌面端首屏布局/视觉可读性/手工实玩证据；依据规则不得以源码或 mock DOM 替代真实界面验收，且用户尚未提供浏览器运行环境或书面知情豁免，故判 `BLOCKED`。
- **是否有待用户项（仅 ⚠️）**：是（1 项 `ENV` 缺口，见「向用户请求」）。

## 实跑验证证据

| 编号 | 验证项 | 实跑命令（`./HelloWorldLF`） | 退出码 | 结果摘要 | 状态 |
|---|---|---|---|---|---|
| A-01 | 单元测试全量 | `node --version && npm test` | `0` | Node `v22.24.0`；`suites 6 / tests 16 / pass 16 / fail 0`（71.20ms） | PASS |
| A-02 | OpenSpec 骨架一致性 | `hf-rnd sync-spec --target .` | `0` | `sync-spec: PASS (error=0 warn=0 info=1)` | PASS |
| A-03 | 本地静态 HTTP 服务冒烟 | `python3 -c '...SimpleHTTPRequestHandler...'`（请求 `/`, `/index.html`, `/styles.css`, `/src/{main,constants,engine,renderer,storage}.js`） | `0` | 8/8 路由均返回 `HTTP 200`，MIME 类型与正文长度正常（`STATIC_SERVER_SMOKE: PASS`） | PASS |
| A-04 | 独立端到端玩法与刷新仿真 | `node --input-type=module -e '...'`（完整引擎主链路 + 17 个 DOM ID 对齐 + mock DOM/Canvas2D + 模拟刷新恢复 `localStorage` + `SecurityError` 降级） | `0` | `INDEPENDENT_E2E_SIMULATION: PASS (dropsToGameOver=10, savedHighScore=36, drawFillRect=1153, ghostDash=16)`（仅证明逻辑与接线，不替代浏览器视觉渲染） | PASS（接线） |
| A-05 | 桌面浏览器/Playwright 运行时探测 | `which chromium chromium-browser google-chrome microsoft-edge firefox playwright; python3 -c "import playwright"` | `1` | `which` 退出码 `1`（无浏览器二进制）；`python3` 报 `ModuleNotFoundError: No module named 'playwright'`（退出码 `1`） | BLOCKED（`ENV`） |

## 覆盖矩阵

| 设计条目 ID（规则号/交互矩阵行号/业务不变量号） | 基线条目（PRD 或矩阵行 ID） | 覆盖状态 | 缺口类型 | 实现证据（路径:行） | 测试证据（命令/退出码/摘要） | 为何未能验收 |
|---|---|---|---|---|---|---|
| `D-03`, `INV-01` | `R-01` 标准 10×20 棋盘、7 种经典方块、7-bag 随机生成与 Next 预览 | ✅ | - | `src/constants.js:1-49`, `src/engine.js:17-85,96-106` | `A-01` (`npm test`, `exit 0`, Suite 1: 3/3 pass); `A-04` (`exit 0`) | - |
| `D-03`, `INV-02`, `P1-01` | `R-02` 移动、碰撞检测、顺时针旋转与基础墙踢（含顶部 `row >= 0` 收口） | ✅ | - | `src/constants.js:80-87`, `src/engine.js:32-42,149-217` | `A-01` (`npm test`, `exit 0`, Suite 2: 6/6 pass); `A-04` (`exit 0`) | - |
| `D-04` | `R-03` Ghost Piece 落点投影与硬降一致性（软降 +1 / 硬降 +2） | ✅ | - | `src/engine.js:219-273`, `src/renderer.js:61-77,122-135`, `src/main.js:144-150` | `A-01` (`npm test`, `exit 0`, Suite 3: 2/2 pass); `A-04` (`exit 0`, `ghostDash=16`, `Space` 触发 `preventDefault`) | - |
| `D-04` | `R-04` 1/2/3/4 行消行计分（`100/300/500/800 × level`）、每 10 行升级与下落加速 | ✅ | - | `src/constants.js:61-74`, `src/engine.js:138-143,275-307` | `A-01` (`npm test`, `exit 0`, Suite 4: 2/2 pass) | - |
| `INV-03` | `R-05` 暂停/继续、重开与顶部碰撞 Game Over 及非 playing 状态输入隔离 | ✅ | - | `src/engine.js:96-136,285-320`, `src/main.js:71-112` | `A-01` (`npm test`, `exit 0`, Suite 5: 2/2 pass); `A-04` (`exit 0`, 10 次硬降触发 Game Over 并重开) | - |
| `D-01`, `D-02` | 技术栈零依赖与引擎/渲染解耦（纯原生 HTML+CSS+ESM，引擎零 DOM 依赖） | ✅ | - | `package.json:1-9`, `src/engine.js:1-351`, `index.html:1-97` | `A-01` (`exit 0`); `A-03` (8/8 静态资源 `HTTP 200`, `exit 0`) | - |
| `D-05`, `INV-04` | `R-06`（存储子项）`localStorage` 持久化最高分（`tetris_high_score_v1`）、异常静默降级与最高分单调非减 | ✅ | - | `src/storage.js:1-57`, `src/engine.js:88-94`, `src/main.js:46-59` | `A-01` (`npm test`, `exit 0`, Suite 6: 1/1 pass); `A-04` (`exit 0`, 模拟刷新恢复 `36` + `SecurityError` 降级为 `0`) | - |
| `D-05`, `UI-Wireframe` | `R-06` / `T-08` 桌面浏览器暗色双栏布局、Canvas/Ghost 实际渲染可读性、窄屏响应式与浏览器完整实玩一局 | ⚠️ | `ENV` | `index.html:1-97`, `styles.css:1-315`, `src/renderer.js:1-198`, `src/main.js:1-208` | `A-03` (`exit 0`) 与 `A-04` (`exit 0`) 仅覆盖 HTTP 服务与 mock 接线；`A-05` 探针 `exit 1`（沙箱无浏览器） | 沙箱无 Chromium/Chrome/Edge/Firefox/Playwright，无法在真实浏览器中渲染页面、观察首屏布局/Canvas 视觉与完成真机刷新实测 |

## 缺失清单

| 设计条目 ID（规则号/交互矩阵行号/业务不变量号） | 基线条目（PRD 或矩阵行 ID） | 覆盖状态 | 缺口类型 | 说明与处置方向 |
|---|---|---|---|---|
| `D-05`, `UI-Wireframe` | `R-06` / `T-08` 桌面浏览器真实渲染与端到端游玩验收 | ⚠️ | `ENV` | 沙箱无浏览器运行时（`which chromium chromium-browser google-chrome microsoft-edge firefox playwright` 退出码 `1`；`python3 -c "import playwright"` 退出码 `1`，`ModuleNotFoundError`），缺少真实首屏截图、Canvas 视觉可读性及真机浏览器刷新实测证据。处置：由用户在本机桌面浏览器实测确认，或在 `verify-notes.md` 写入明确知情豁免。 |

> 说明：本轮 ❌（`IMPL`）缺失为 **0** 项，无须交回 Dev 返工。非目标项（Hold、联机对战、移动端触屏虚拟按键、音效）均未越界实现。

## 向用户请求

| ID | 设计条目 ID（规则号/交互矩阵行号/业务不变量号） | 基线条目（PRD 或矩阵行 ID） | 缺口类型 | 为何未能验收 | 请你提供/确认 | 补齐后复验 |
|---|---|---|---|---|---|---|
| `G-01` | `D-05`, `UI-Wireframe` | `R-06` / `T-08` 桌面浏览器暗色双栏 UI 视觉布局、Canvas/Ghost 渲染可读性与完整游玩/刷新保留最高分 | `ENV` | 探针命令：`which chromium chromium-browser google-chrome microsoft-edge firefox playwright`（退出码 `1`）；`python3 -c "import playwright"`（退出码 `1`，错误摘要：`ModuleNotFoundError: No module named 'playwright'`）。沙箱无任何浏览器或无头渲染运行时，无法获取真实页面渲染截图与真机交互证据。 | 请二选一：① 在本机 Chrome/Edge 中于 `HelloWorldLF` 目录运行 `python3 -m http.server 8080` 并访问 `http://127.0.0.1:8080/`，实测首屏暗色双栏布局、Canvas/Ghost 可读性及完整一局（开始 → 移动/旋转/墙踢/硬降 → 暂停/继续 → 消行计分 → Game Over → 重开 → 刷新保留最高分）后确认放行；或 ② 明确同意对 `G-01`（`R-06`/`T-08` 桌面浏览器真实视觉实测缺口）做「人工知情豁免」（需按 `verify-notes.md` 豁免格式记录批准人及覆盖范围）。 | 若选择 ① 实测确认通过或提供浏览器环境复测，则 `G-01` 转 ✅、Verdict 升为 `COMPLETE`；若选择 ② 知情豁免，则在 `verify-notes.md` 补齐豁免记录后可按 D5 放行进入归档。 |
