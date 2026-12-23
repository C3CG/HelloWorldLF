# Code Review Report

- **Change ID**: `hf-rnd-issue-1797994499943248273-web-tetris-game`
- **Scope**: `full`（首轮完整切片审查）
- **Reviewer**: 代码评审（CR）

Verdict: PASS

## 1. CR 五步法审查结果

1. **工作区采集**：`git status --short`（全工作区 `./HelloWorldLF`）共 19 个新增文件（`A`），`+2511/-0`，无修改既有文件。
2. **L0 扫描**：0 命中（无 `db-scripts/**`、无密钥/凭证文件、无 Impact 外模块或基础设施脚本修改）→ **PASS**。
3. **L1/L2 外扫描**：0 命中。9 个代码/测试/配置文件均在 `proposal.md` Impact 声明范围内（L1），10 个 OpenSpec 工件均在 `openspec/changes/hf-rnd-issue-1797994499943248273-web-tetris-game/**` 内（L2）→ **PASS**。
4. **L1 一致性与设计一致性复核**：
   - **独立实跑校验**：
     - `npm test` → `exit 0`（16/16 pass，6 suites）
     - `hf-rnd sync-spec --target .` → `exit 0`（`sync-spec: PASS (error=0 warn=0 info=1)`）
   - **契约与不变量核验**：
     - `D-01` / `D-02`：零第三方依赖（`package.json:1-9`），`src/engine.js` 零 DOM/window 依赖，与 `src/renderer.js`、`src/main.js` 清晰解耦。
     - `D-03` / `INV-02` / `P1-01`：7-bag 洗牌与墙踢偏移表 `[0,-1,1,-2,2]` + `(0,-1)` 一致（`src/constants.js:80-87`）；`hasCollision` 严格校验 `targetRow < 0`（`src/engine.js:155-161`），`_lockAndAdvance` 亦有 `targetRow < 0` 触发 `GAMEOVER` 兜底（`src/engine.js:292-296`），`P1-01` 已闭环。
     - `D-04` / `R-03` / `R-04`：Ghost Piece 与 `hardDrop` 共用 `getGhostPiece()`（`src/engine.js:219-234,263-273`）；消行 100/300/500/800 × `level`、每 10 行升级与 `max(100, 800 - (level-1)*70)` 公式均与设计一致（`src/engine.js:138-143,301-307`）。
     - `D-05` / `INV-03` / `INV-04`：非 `playing` 状态全部操作空转；`highScore >= score` 单调非减；`src/storage.js:18-57` 对隐私模式/异常/非法值均静默降级为 `0`。
5. **Untracked 报告**：`git status --short --untracked-files=all` 无未跟踪文件（0 项）。

## 2. 覆盖负查（逐条按 ID 定位）

| 条目 ID | 归属任务 | 实现锚点（路径:行） | 测试证据（路径:行） | 缺口判定 |
|---|---|---|---|---|
| `R-01` / `D-01` / `D-02` / `INV-01` | T-01, T-02 | `package.json:1-9`, `src/constants.js:1-49`, `src/engine.js:17-86` | `tests/engine.test.js:37-85` | 无缺口 |
| `R-02` / `D-03` / `INV-02` / `P1-01` | T-02 | `src/constants.js:80-87`, `src/engine.js:32-42,149-217,292-296` | `tests/engine.test.js:87-214` | 无缺口 |
| `R-03` | T-03, T-07 | `src/engine.js:219-234,263-273`, `src/renderer.js:61-77,121-135` | `tests/engine.test.js:216-262` | 无缺口 |
| `R-04` / `D-04` | T-01, T-03 | `src/constants.js:61-74`, `src/engine.js:138-143,275-307` | `tests/engine.test.js:264-329` | 无缺口 |
| `R-05` / `INV-03` | T-03, T-07 | `src/engine.js:96-136,312-317`, `src/main.js:95-112` | `tests/engine.test.js:331-391` | 无缺口 |
| `D-05` / `INV-04` | T-05 | `src/constants.js:89`, `src/storage.js:18-57`, `src/engine.js:88-94`, `src/main.js:46,56-59` | `tests/engine.test.js:240,388,393-424` | 无缺口 |
| `R-06`（浏览器 UI/布局与端到端交互） | T-06, T-07, T-08 | `index.html:10-96`, `styles.css:1-315`, `src/renderer.js:29-198`, `src/main.js:25-208` | 无浏览器实机/截图证据（仅 `storage` 单测位于 `tests/engine.test.js:393-424`） | **无测试证据**（沙箱无浏览器，不以源码静态检查替代 UI 视觉/交互验收，待 QA 或人工真机浏览器复验） |

## 3. 分级问题清单

- **P0（阻断）**：0 项
- **P1（重要）**：0 项
- **P2（非阻断建议）**：
  1. **`src/main.js:114-160`（键盘长按 `event.repeat` 防抖）**：`Space`（硬降）、`KeyP`（暂停切换）、`KeyR`（重开）与 `ArrowUp`/`KeyW`（旋转）未过滤 `event.repeat`，长按空格可能连续硬降多个方块，长按 `P` 会导致暂停态闪烁。建议对离散单次动作增加 `if (event.repeat) return;`（保留左右移与软降的连续触发）。
  2. **`src/main.js:182`（`rAF` 时间差下界保护）**：输入事件中用 `performance.now()` 更新 `lastFrameTime`，在部分浏览器中可能略大于下一次 `requestAnimationFrame(now)` 的 `now` 时间戳，导致 `delta` 出现极小负值。建议改为 `Math.max(0, Math.min(now - lastFrameTime, 1000))`。
  3. **UI 视觉与浏览器端到端验收未在沙箱完成**：沙箱无浏览器环境，本轮 CR 仅核验源码与单测，**未**做真实浏览器渲染截图与交互验收，须由下游 QA / 人工在 Chrome/Edge 实测 `T-08` 完整链路。
