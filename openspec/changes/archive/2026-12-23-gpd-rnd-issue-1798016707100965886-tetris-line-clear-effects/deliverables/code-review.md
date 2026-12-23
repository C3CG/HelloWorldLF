# Code Review Report (Slice CR)

- **Change ID**: `gpd-rnd-issue-1798016707100965886-tetris-line-clear-effects`
- **Scope**: full (首轮完整切片审查，`T-01`–`T-04`)
- **Reviewer**: CR（独立只审不改）
- **Verdict**: PASS

```text
Verdict: PASS
```

## 1. CR 五步法结果

| 步骤 | 检查内容 | 结果 | 证据摘要 |
|---|---|---|---|
| 1. 收集 | `git status --short` + `git diff --stat` + Impact + L0 模式集 | PASS | 共 18 个变更文件（`+1826/-18`）：8 个 L1 源码/测试文件 + 10 个 L2 change 工件 |
| 2. L0 扫描 | `db-scripts/**`、密钥/凭证、Impact 外源码树、无关基建脚本 | PASS | 0 命中 |
| 3. L1/L2 外扫描 | 核对 `proposal.md` Impact 声明与 L2 白名单 | PASS | L1（`index.html`, `styles.css`, `src/constants.js`, `src/effects.js`, `src/engine.js`, `src/main.js`, `tests/effects.test.js`, `tests/engine.test.js`）与 L2（`openspec/changes/<id>/**`）外 0 修改 |
| 4. L1 一致性审查 | 对照 `spec.md`、`design.md`、`tasks.md` 与 `carry-over-list.md` 逐项核验 | PASS | 见 §2；无 P0/P1 阻断项，P1-01/P1-02/P2-02 均已按设计收口 |
| 5. untracked 报告 | `git status --short --untracked-files=all` | PASS | 无未跟踪（`??`）文件 |

## 2. L1 设计一致性与质量审查摘要

- **D-01 / P1-01（透明顶层画布与坐标对齐）**：`index.html:20-26`、`styles.css:64-78,428-432` 实现 `#effects-canvas`（`pointer-events: none`、`background: transparent`、`z-index: 15` < `.overlay` `z-index: 20`）。桌面端 `.board-stage` `padding: 8px` + `inset: -24px` 精确对应 `344×624`（相对棋盘外延 `32px`）；窄屏 `≤640px` 按 `240/280 = 6/7` 缩放，`inset: -19.43px` 精确对齐且不产生水平溢出。`src/main.js:129-132` 在 `TetrisRenderer` 执行 DPR 缩放前读取 `boardLogicalWidth/Height`，逻辑坐标系无漂移。
- **D-02 / P1-02（引擎消行元数据与早退优先级）**：`src/engine.js:55,102,238-368` 统一 `softDrop()`/`tick()`/`hardDrop()` 全部返回分支为 `{ ..., clearedLines, clearedRowIndices, combo }`，向后兼容既有调用方；`targetRow < 0` 早退与 `start()`/`restart()` 均正确归零 `combo`；`src/main.js:71-87` 中 `dispatchLockEffects` 优先判定 `nextStatus === GAME_STATES.GAMEOVER` 清屏且不触发新烟花。
- **D-03 / D-04（特效梯度、上限、生命周期与降级）**：`src/constants.js:98-154` 与 `src/effects.js:66-356` 实现 1–4 行烟花梯度（2/4/6/9 朵，4 行双层多色 + 1.45× 半径）、Combo ≥ 2 最多 +3 朵/+0.24 半径、`MAX_EFFECT_PARTICLES = 360` 头部回收裁剪、`deltaMs` 100ms 钳制、无活跃特效跳过重绘、`prefers-reduced-motion` 关闭烟花粒子仅留低强度行高亮（alpha ≤ 0.35，160ms）与静态浮字；全程零第三方依赖、零 `SoundEngine` 耦合。
- **P2-02（宿主 API 降级防护）**：`src/main.js:135-138,164-169` 对 `window.matchMedia` 及 `addEventListener` 均做特征检测。
- **实跑验证**：
  - `cd /workspace/HelloWorldLF && npm test` → `exit 0`（`35/35 pass`）
  - `cd /workspace/HelloWorldLF && gpd-rnd sync-spec --target .` → `exit 0`（`PASS, error=0 warn=0 info=1`）

## 3. 覆盖负查（按条目 ID 逐条定位）

| 条目 ID | 归属任务 | 实现锚点 | 测试证据 | 缺口判定 |
|---|---|---|---|---|
| `R-01` | `T-01`, `T-02`, `T-03` | `src/constants.js:116-154`, `src/engine.js:342-351`, `src/effects.js:133-189` | `tests/effects.test.js:62-109`, `tests/engine.test.js:393-445` | 已覆盖 |
| `R-02` | `T-02`, `T-03` | `src/engine.js:308-323`, `src/effects.js:83-127,273-339` | `tests/effects.test.js:111-130`, `tests/engine.test.js:393-445` | 已覆盖 |
| `R-03` | `T-04` | `index.html:20-26`, `styles.css:64-78,428-432` | 无（需下游 QA/验收真实浏览器截图） | 无测试证据（UI 视觉渲染与非阻塞交互待 QA 真实浏览器截图验收，不以源码/单测替代） |
| `R-04` | `T-03`, `T-04` | `src/effects.js:54-64,186-188,209-263,342-347`, `src/main.js:135-169,247-267,432-434` | `tests/effects.test.js:132-231` | 已覆盖（浏览器端视觉冻结待 QA 补充截图确认） |
| `D-01` / `P1-01` | `T-04` | `index.html:20-26`, `styles.css:64-78,428-432`, `src/main.js:89-99,129-151` | 无（需下游 QA/验收真实浏览器对齐截图） | 无测试证据（桌面/窄屏行高亮像素对齐待 QA 浏览器实测） |
| `D-02` / `P1-02` | `T-02`, `T-04` | `src/engine.js:55,102,238-368`, `src/main.js:71-87,313,347,425` | `tests/engine.test.js:393-512`, `tests/effects.test.js:212-230` | 已覆盖 |
| `D-03` | `T-01`, `T-03` | `src/constants.js:98-154`, `src/effects.js:24-356` | `tests/effects.test.js:62-130` | 已覆盖 |
| `D-04` / `INV-01` | `T-01`, `T-03` | `src/constants.js:98`, `src/effects.js:186-188` | `tests/effects.test.js:133-144` | 已覆盖 |
| `D-04` / `INV-02` | `T-04` | `src/main.js:256-267,432-434` | `tests/effects.test.js:146-180`（引擎侧冻结） | 已覆盖（主循环暂停冻结待 QA 浏览器态复核） |
| `D-04` / `INV-03` | `T-04` | `src/main.js:71-87,159-162,249` | `tests/effects.test.js:165-171,212-230` | 已覆盖 |
| `D-04` / `INV-04` | `T-03`, `T-04` | `src/effects.js:54-64,84-93,121-133`, `src/main.js:135-169` | `tests/effects.test.js:182-210` | 已覆盖 |
| `P2-02` | `T-04` | `src/main.js:135-138,164-169` | 无（浏览器 `matchMedia` 防护分支） | 无测试证据（低风险特征检测分支，非阻断） |

### 覆盖负查未覆盖项汇总

- **无实现锚点**：0 项。
- **无测试证据**：
  1. `R-03`、`D-01`/`P1-01`：缺失面为浏览器真实渲染截图与桌面/窄屏（`≤640px`）行高亮对齐/非阻塞交互实测（非代码缺陷，已交下游 QA/验收阶段补齐真实浏览器视觉验收）。
  2. `P2-02`：缺失面为 `matchMedia.addEventListener` 缺失时的单测用例（低风险防御性分支，非阻断）。
