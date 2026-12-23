# Acceptance Coverage Report (独立验收)

- **Change ID**: `gpd-rnd-issue-1798016707100965886-tetris-line-clear-effects`
- **工单号**: `issue-1798016707100965886`
- **日期**: 2026-12-23
- **对照基线**: 锁定产品需求（`proposal.md` + `specs/tetris-line-clear-effects/spec.md`）+ 设计条目清单（`design.md` `D-01`–`D-04`、`INV-01`–`INV-04` + `deliverables/carry-over-list.md` `P1-01`–`P2-02`）；本变更无独立 `deliverables/交互矩阵.md`。
- **统计**: ✅ 12 | ⚠️ 0 | ❌ 0 | 待用户项：无

## Verdict

COMPLETE

## 摘要

以独立只读视角完成锁定产品需求（`R-01`–`R-04`）与已定稿设计条目/不变量/承接项（`D-01`–`D-04`、`INV-01`–`INV-04`、`P1-01`–`P2-02`）的逐条覆盖比对，并独立复跑全量单测、OpenSpec 校验、骨架一致性校验及 Playwright Chromium 桌面/窄屏 E2E 与 5 张真实渲染截图走查。全部 12 项基线条目均具备确凿实现锚点与实跑测试/视觉证据，无实现缺失（`❌ = 0`）且无证据缺口（`⚠️ = 0`），判定 `COMPLETE`，可进入 `verify-gate` 与人工归档确认流程。

## 实跑证据表

| 编号 | 核验项 | 实跑命令 | 退出码 | 结果摘要 |
|---|---|---|---|---|
| V-01 | 全量单元测试 | `cd /workspace/HelloWorldLF && npm test` | `0` | `tests 35, suites 15, pass 35, fail 0`（覆盖引擎消行元数据与 Combo、1–4 行烟花梯度与 Combo 增强、360 粒子上限、暂停冻结、结束/重开清屏、`prefers-reduced-motion` 降级及既有玩法/音效回归） |
| V-02 | OpenSpec 规格严格校验 | `cd /workspace/HelloWorldLF && openspec validate "gpd-rnd-issue-1798016707100965886-tetris-line-clear-effects" --strict` | `0` | `Change 'gpd-rnd-issue-1798016707100965886-tetris-line-clear-effects' is valid` |
| V-03 | OpenSpec 骨架一致性校验 | `cd /workspace/HelloWorldLF && gpd-rnd sync-spec --target .` | `0` | `sync-spec: PASS (error=0 warn=0 info=1)` |
| V-04 | 真实浏览器 E2E 与 5 张视觉截图独立复验 | `cd /workspace/HelloWorldLF && node /tmp/qa_e2e_tetris.mjs`（并逐张查验 `/tmp/qa-screenshots/01`–`05` PNG） | `0` | `status: PASS`, `consoleErrors: 0`, `pageErrors: 0`；桌面 `1280×800` 与窄屏 `390×844` 对齐无溢出、真实消行烟花/行高亮/浮字清晰不遮挡活动方块、暂停 350ms 像素哈希冻结（`4195328762 -> 4195328762`）、重开/结束清屏（`nonZeroTotal: 0`）、`prefers-reduced-motion` 零粒子降级（`nonZeroPadding: 0`） |

## 覆盖矩阵

| 设计条目 ID | 基线条目（PRD 或矩阵行 ID） | 需求/设计语义摘要 | 实现证据（路径:行） | 测试与视觉证据 | 覆盖状态 | 缺口类型 | 为何未能验收 |
|---|---|---|---|---|---|---|---|
| `D-03` | `R-01` | 1–4 行烟花梯度（2/4/6/9 朵，Tetris 增强半径与双层多色）+ Combo ≥ 2 额外朵数（最多 +3）与半径增强 | `src/constants.js:107-154`, `src/effects.js:66-199` | `npm test` (`tests/effects.test.js:62-109`) exit 0；E2E 真实消行 `01-desktop-line-clear.png` 与 `05-mobile-line-clear.png` 验证烟花自然绽放至外延区域 | ✅ | - | - |
| `D-02` | `R-01` / `R-02` | 引擎向后兼容扩展 `combo` 与 `clearedRowIndices`（含非连续行），未消行锁定归零、重开重置 | `src/engine.js:55,102,238-367` | `npm test` (`tests/engine.test.js` suite 14, 2/2 pass) exit 0 | ✅ | - | - |
| `D-03` | `R-02` | 对应消除行短暂高亮（220ms 淡出）+ 轻量级浮字（`SINGLE`/`DOUBLE`/`TRIPLE`/`TETRIS!` + `COMBO xN`）+ 纯视觉不改动音效 | `src/effects.js:83-127,273-340`（零 `SoundEngine` 引用）；`src/sound.js` 未修改 | `npm test` (`tests/effects.test.js:111-130`, `tests/sound.test.js` 全绿) exit 0；截图 `01-desktop-line-clear.png` 确认行 19 高亮与 `SINGLE` 浮字清晰且不遮挡顶部活动方块 | ✅ | - | - |
| `D-01` | `R-03` | 透明顶层 `#effects-canvas`（`pointer-events: none`、`z-index: 15 < .overlay 20`），覆盖棋盘及四周 32px 外延，不阻塞交互与活动方块辨识 | `index.html:20-26`, `styles.css:64-78,428-432`, `src/main.js:89-99,140-151` | E2E `desktopLayout`（`pointerEvents: none`, `rgba(0,0,0,0)`, `fxZIndex: 15 < 20`, `leftOffset: 32`, `overflowX: false`）+ 播放期间软降非阻塞 + 截图 `01`/`02`/`05` 走查 | ✅ | - | - |
| `D-04` | `R-04` | `deltaMs` 钳制上限（`EFFECT_MAX_DELTA_MS = 100`）、无活跃特效跳过重绘、`matchMedia` 缺失安全降级 | `src/constants.js:100`, `src/effects.js:215,260`, `src/main.js:135-138,432` | `npm test` (`tests/effects.test.js:146-180`) exit 0 | ✅ | - | - |
| `INV-01` | `R-04` | 任何时刻同屏粒子数 `<= MAX_EFFECT_PARTICLES (360)`，超限裁剪最旧粒子 | `src/constants.js:98`, `src/effects.js:186-188` | `npm test` (`tests/effects.test.js:133-144`：连续 6 次 Tetris 消行恒 `<= 360` 且稳态 `=== 360`) exit 0 | ✅ | - | - |
| `INV-02` | `R-04` | 游戏暂停（`PAUSED`）冻结烟花动画并保持当前帧静止，继续（`PLAYING`）恢复推进 | `src/main.js:432-434`（仅 `PLAYING` 态调 `update(delta)`） | `npm test` (`tests/effects.test.js:146-163`) exit 0；E2E 暂停 350ms 像素哈希 `4195328762 -> 4195328762` 完全冻结，截图 `02-desktop-paused-frozen.png` 确认弹窗清晰覆盖 | ✅ | - | - |
| `INV-03` | `R-04` | 进入 `GAMEOVER` 或重开（`startOrRestart()`）立即调用 `clear()` 并清屏无残留 | `src/main.js:71-87,159-162,249,313,347,425` | `npm test` (`tests/effects.test.js:165-171,212-230`) exit 0；E2E `afterRestart.nonZeroTotal: 0`、`afterGameOver.nonZeroTotal: 0`，截图 `03-desktop-gameover-clear.png` 清屏无残留 | ✅ | - | - |
| `INV-04` | `R-04` | `prefers-reduced-motion: reduce` 零烟花粒子爆发，仅低强度行高亮（alpha ≤ 0.35，160ms）与柔和静默浮字 | `src/constants.js:102-105`, `src/effects.js:54-64,84-133`, `src/main.js:135-146,164-169` | `npm test` (`tests/effects.test.js:182-210`) exit 0；E2E `reducedNow.nonZeroPadding: 0` + 截图 `04-desktop-reduced-motion.png` 确认无粒子且柔和行高亮/浮字正常 | ✅ | - | - |
| `P1-01` | `R-03` / `D-01` | `#effects-canvas` 采用 `inset: -24px` 对齐 `.board-stage` `padding: 8px`；窄屏 `≤640px` `-19.43px` 等比对齐且零水平溢出 | `styles.css:64-72,428-432` | E2E 桌面偏移 `32px`、窄屏 `390×844` 偏移 `27.42px`、`scrollWidth: 390 === innerWidth: 390` + 截图 `05-mobile-line-clear.png` | ✅ | - | - |
| `P1-02` | `R-04` / `D-02` | 引擎所有返回分支统一附带 `clearedRowIndices` 与 `combo`；锁定进入 `GAMEOVER` 仅清屏不触发新烟花 | `src/engine.js:238-367`, `src/main.js:71-87` | `npm test` (`tests/engine.test.js` suite 14 + `tests/effects.test.js:212-230`) exit 0 | ✅ | - | - |
| `P2-01` / `P2-02` | `R-01`–`R-04` | `tasks.md` `T-01`–`T-04` 闭环、`openspec validate --strict` 通过、`matchMedia` 动态监听前防护 `typeof addEventListener === 'function'` | `src/main.js:164-169`, `openspec/changes/.../tasks.md` | `openspec validate --strict` exit 0、`gpd-rnd sync-spec` exit 0、`npm test` exit 0 | ✅ | - | - |

## 缺失清单

无（本轮 `❌ = 0`，`⚠️ = 0`）。
