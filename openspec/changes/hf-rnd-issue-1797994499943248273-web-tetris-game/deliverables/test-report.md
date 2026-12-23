# QA Test Report: Web 页面俄罗斯方块游戏

- **Change ID**: `hf-rnd-issue-1797994499943248273-web-tetris-game`
- **工单号**: `issue-1797994499943248273`
- **Scope**: `full`（首轮独立 QA 验证）
- **Verdict**: `BLOCKED`（核心逻辑、存储、静态服务与模块接线全绿，P0: 0 / P1: 0；仅因沙箱无浏览器环境，桌面浏览器真实视觉布局与端到端游玩链路 `R-06` / `T-08` 无法在沙箱实测，需人工浏览器验收或知情豁免）

## 1. 测试环境与实跑命令证据表

| 编号 | 验证项 | 实跑命令（工作目录 `./HelloWorldLF`） | 退出码 | 关键输出摘要 | 结论 |
|---|---|---|---|---|---|
| E-01 | 语法校验与单元测试全量 | `node --check src/*.js tests/engine.test.js && npm test` | `0` | `tests 16 / suites 6 / pass 16 / fail 0`（68.97ms） | ✅ PASS |
| E-02 | OpenSpec 骨架一致性预检 | `hf-rnd sync-spec --target .` | `0` | `sync-spec: PASS (error=0 warn=0 info=1)` | ✅ PASS |
| E-03 | 静态 HTTP 服务与资源 MIME 冒烟 | `python3 -c '...SimpleHTTPRequestHandler...'`（请求 `/index.html`, `/styles.css`, `/src/{main,constants,engine,renderer,storage}.js`） | `0` | 7/7 资源均返回 `HTTP 200`，JS 为 `text/javascript`，CSS 为 `text/css`，HTML 为 `text/html`，零 404/空响应 | ✅ PASS |
| E-04 | QA 独立边界与对抗用例复验 | `node --input-type=module -e '...'`（8 组补充用例：7 方块 4 次旋转恒等、70 块 10 袋 7-bag 精确分布、右墙踢、底边向上墙踢 `(0,-1)`、Level 3 连消倍率与下落间隔、快照不可变性、`highScore` 单调性与 `storage` 极端非法输入、完整自然落底至 Game Over 并重开） | `0` | 8/8 `PASS`（含自然落底 10 次触发 Game Over 并重开保留最高分） | ✅ PASS |
| E-05 | JS/DOM/Canvas 接线冒烟（非浏览器视觉测试） | `node --input-type=module -e '...'`（校验 `src/main.js` 引用的 17 个 DOM ID 均存在于 `index.html`，并以 mock DOM/Canvas2D 跑通 `init → btn-start → Space 硬降(preventDefault) → localStorage 持久化 → P 暂停/继续 → rAF tick → R 重开`） | `0` | `PASS: All 17 DOM IDs exist` + `PASS: main.js + renderer.js mock-DOM/Canvas wiring smoke test` | ✅ PASS（仅限 JS 接线，不替代浏览器视觉验收） |
| E-06 | 桌面浏览器真实渲染与端到端交互（`R-06` / `T-08`） | `which chromium chromium-browser google-chrome firefox playwright; ls -la /usr/bin/*chrom* /usr/bin/*firefox*` | `0`（探测无结果，`ls` 返回 `No such file or directory`） | 沙箱仅含 `node`、`python3`、`curl`、`npx`，**无任何 Chromium/Chrome/Edge/Firefox/Playwright 浏览器运行时** | ⚠️ BLOCKED（环境不可用） |
| E-07 | 沙箱内置 `hf-rnd archive-check` 预检 | `hf-rnd archive-check --change hf-rnd-issue-1797994499943248273-web-tetris-game --plan --target .` | `1` | `SyntaxError: Invalid regular expression: /(?i).../` at `/opt/hf-rnd/commands/gates.mjs:17`（沙箱工具自身正则写法缺陷，非业务仓代码问题） | ⚠️ 工具异常（已记录） |

## 2. 需求-设计-实现逐条验收矩阵

| 需求/设计 ID | 验收要点 | 覆盖证据 | 判定 |
|---|---|---|---|
| `R-01` / `INV-01` | 10×20 棋盘、7 种方块、7-bag 随机生成、Next 预览、开局统计归零 | `E-01` (`tests/engine.test.js:37-85`)、`E-04`（70 块 10 袋精确各 10 个） | ✅ PASS |
| `R-02` / `D-03` / `INV-02` / `P1-01` | 左右移动、障碍碰撞与锁定、顺时针旋转、基础墙踢（左/右/底边向上）、顶部 `row >= 0` 收口 | `E-01` (`tests/engine.test.js:87-214`)、`E-04`（7 方块 4 旋恒等、右墙踢、底边 `(0,-1)` 踢） | ✅ PASS |
| `R-03` | Ghost Piece 落点投影与硬降落点一致、硬降 +2/格、软降 +1/格 | `E-01` (`tests/engine.test.js:216-262`)、`E-05`（`Space` 触发 `preventDefault()` 与硬降计分） | ✅ PASS |
| `R-04` / `D-04` | 1/2/3/4 行连消 `100/300/500/800 × level`、每 10 行升 1 级、`max(100, 800-(level-1)*70)` | `E-01` (`tests/engine.test.js:264-329`)、`E-04`（Level 3 消 2 行 = 900 分，间隔 660ms） | ✅ PASS |
| `R-05` / `INV-03` | `idle`/`paused`/`gameover` 操控与 `tick` 空转、顶部碰撞判 Game Over、随时暂停/继续与重开 | `E-01` (`tests/engine.test.js:331-391`)、`E-04`（自然硬降 10 次触发 Game Over 并重开） | ✅ PASS |
| `D-01` / `D-02` | 纯原生零第三方依赖、引擎零 DOM 依赖、静态服务可正常加载 | `package.json:1-9`、`E-01`、`E-03`（7/7 HTTP 200） | ✅ PASS |
| `D-05` / `INV-04` | `localStorage` 持久化最高分（key `tetris_high_score_v1`）、隐私模式/异常/非法值静默降级、最高分单调非减 | `E-01` (`tests/engine.test.js:393-424`)、`E-04`（`MAX_SAFE_INTEGER+1`/`1e5`/`NaN`/`-1` 边界）、`E-05` | ✅ PASS |
| `R-06` / `T-08` | 桌面浏览器（Chrome/Edge）首屏暗色双栏布局、Canvas 实际绘制可读性、窄屏响应式、完整手工游玩一局与**真实刷新页面**保留最高分 | 静态服务 `E-03` 与 JS 接线 `E-05` 通过，但**无真实浏览器渲染与截图证据**（`E-06`） | ⚠️ BLOCKED（待真机浏览器验收或人工豁免） |

## 3. 缺陷与非阻断建议汇总

- **P0（阻断）**：0 项
- **P1（重要）**：0 项
- **P2（非阻断建议，沿用 CR 记录并复核确认）**：
  1. `src/main.js:114-160`：离散操作键（`Space` 硬降、`KeyP` 暂停、`KeyR` 重开、`ArrowUp`/`KeyW` 旋转）未过滤 `event.repeat`，长按可能连续触发多次动作（不阻断正常单次按键游玩）。
  2. `src/main.js:182`：`requestAnimationFrame` 时间差 `now - lastFrameTime` 未加 `Math.max(0, ...)` 下界保护，在极少数浏览器时序下若输入回调刚更新 `performance.now()` 可能导致单帧极小负值（不阻断功能）。
- **文档小项（承接清单已记，不阻断）**：`proposal.md` L24 的 `src/ui.js` 文案及 `design.md §6` 补充 `Task ID` 列（`carry-over-list.md` `P2-01`/`P2-02`）。

## 4. 放行与下一步建议

- **结论**：代码实现质量满足需求与设计（P0=0, P1=0），无须打回开发返工；但因沙箱缺少浏览器运行时，无法完成 `R-06` / `T-08` 的真实浏览器视觉与端到端交互验证。
- **需人工确认/决策**：
  1. 在本机桌面浏览器（Chrome/Edge）运行 `python3 -m http.server 8080`（在 `HelloWorldLF` 目录）打开 `http://127.0.0.1:8080/`，实测首屏布局与完整一局（开始 → 移动/旋转/墙踢/Ghost/硬降 → 暂停/继续 → 消行计分 → Game Over → 重开 → 刷新页面保留最高分）后确认放行；或
  2. 明确同意对沙箱无浏览器导致的 `R-06` / `T-08` 浏览器视觉实测缺口做「人工知情豁免」并进入下游节点。
