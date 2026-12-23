# Test Report (QA Independent Verification)

- **Change ID**: `gpd-rnd-issue-1798016707100965886-tetris-line-clear-effects`
- **Scope**: full (首轮完整切片独立验证：`T-01`–`T-04`，需求 `R-01`–`R-04`，设计 `D-01`–`D-04` / `INV-01`–`INV-04`，承接项 `P1-01` / `P1-02` / `P2-01` / `P2-02`)
- **Role**: 测试与交付工程师（QA，独立验证、未修改任何业务代码）
- **Date**: 2026-12-23
- **Verdict**: PASS

```text
Verdict: PASS
```

> **P0**: 0 | **P1**: 0 | **P2**: 0

## 1. 实跑命令与退出码证据表

| 编号 | 验证项 | 实跑命令 | 退出码 | 关键输出摘要 | 结论 |
|---|---|---|---|---|---|
| E-01 | 全量单元测试（引擎/特效/音效/存储） | `cd /workspace/HelloWorldLF && npm test` | `0` | `tests 35, suites 15, pass 35, fail 0`（`duration_ms: 248.78`） | ✅ PASS |
| E-02 | OpenSpec 规格严格校验 (`P2-01`) | `cd /workspace/HelloWorldLF && openspec validate "gpd-rnd-issue-1798016707100965886-tetris-line-clear-effects" --strict` | `0` | `Change 'gpd-rnd-issue-1798016707100965886-tetris-line-clear-effects' is valid` | ✅ PASS |
| E-03 | OpenSpec 骨架一致性校验 | `cd /workspace/HelloWorldLF && gpd-rnd sync-spec --target .` | `0` | `sync-spec: PASS (error=0 warn=0 info=1)` | ✅ PASS |
| E-04 | 真实 Chromium 浏览器 E2E 与视觉截图走查（桌面 1280×800 + 窄屏 390×844） | `node /tmp/qa_e2e_tetris.mjs`（Playwright Chromium + 本地 HTTP 服务） | `0` | 桌面/窄屏布局对齐、真实消行烟花与行高亮、非阻塞交互、暂停冻结、重开/结束清屏、`prefers-reduced-motion` 降级全通过；`consoleErrors: 0, pageErrors: 0` | ✅ PASS |

## 2. 需求-设计-实现验收矩阵

| 条目 ID | 验证维度 | 验证方式与实测证据 | 结论 |
|---|---|---|---|
| `R-01` / `D-03` | 1–4 行烟花梯度（2/4/6/9 朵、4 行双层多色与 1.45× 半径）与 Combo ≥ 2 增强（最多 +3 朵/+0.24 半径） | `npm test`（`tests/effects.test.js:62-109`, `tests/engine.test.js:393-445`）；浏览器实测 1 行消除绽放 2 朵青色烟花并外溢至外延区域（`nonZeroPadding: 436`） | ✅ PASS |
| `R-02` / `D-02` | 消除行短暂高亮（220ms）、轻量级浮字提示（`SINGLE`/`DOUBLE`/`TRIPLE`/`TETRIS!` + `COMBO xN`）、纯视觉不改动音效 | `npm test`（`tests/effects.test.js:111-130`, `tests/engine.test.js:393-512`）；`src/effects.js` 零 `SoundEngine` 引用；截图 `01-desktop-line-clear.png` 确认行 19 高亮条与 `SINGLE` 浮字清晰呈现 | ✅ PASS |
| `R-03` / `D-01` / `P1-01` | 透明顶层 `#effects-canvas`（`pointer-events: none`、`z-index: 15 < 20`）、桌面/窄屏坐标对齐与非阻塞交互 | 浏览器实测桌面端 `boardRect(280×560)` vs `fxRect(344×624)`、`leftOffset = 32px`、`topOffset = 32px`、`overflowX = false`；窄屏 `390×844` 下 `boardRect(240×480)` vs `fxRect(294.86×534.86)`、`leftOffset = 27.42px`、`topOffset = 27.42px`（理论 `27.43px`）、`scrollWidth = 390 <= innerWidth = 390`；特效播放期间 `ArrowDown` 软降立即可用（分数 `208 -> 209`） | ✅ PASS |
| `R-04` / `INV-01` | 同屏最大粒子数上限 `MAX_EFFECT_PARTICLES = 360` | `npm test`（`tests/effects.test.js:133-144`：连续 6 次 Tetris 消行，粒子数恒 `<= 360` 且稳态 `=== 360`） | ✅ PASS |
| `R-04` / `INV-02` | 暂停（`PAUSED`）冻结特效动画、继续（`PLAYING`）恢复推进 | 浏览器实测按 `P` 暂停后 350ms 内 `#effects-canvas` 像素哈希完全一致（`hash: 3281744242 -> 3281744242`, `nonZeroTotal: 9785`），弹窗 `z-index: 20` 清晰覆盖其上；按 `P` 继续 220ms 后哈希变化 | ✅ PASS |
| `R-04` / `INV-03` / `P1-02` | 重开（`KeyR`）与游戏结束（`GAMEOVER`）立即清空全部残留粒子且不触发新烟花 | `npm test`（`tests/effects.test.js:165-171,212-230`）；浏览器实测 `KeyR` 重开后 `nonZeroTotal = 0`，堆叠至 `GAMEOVER` 后 `nonZeroTotal = 0`（截图 `03-desktop-gameover-clear.png`） | ✅ PASS |
| `R-04` / `INV-04` / `P2-02` | `prefers-reduced-motion: reduce` 降级与 `matchMedia` 特征检测防护 | `npm test`（`tests/effects.test.js:182-210`）；浏览器 `emulateMedia({ reducedMotion: 'reduce' })` 实测消行后仅留低强度行高亮与 `SINGLE` 浮字，`nonZeroPadding = 0`（截图 `04-desktop-reduced-motion.png`）；`src/main.js:135-138,164-169` 对 `matchMedia` 与 `addEventListener` 均做防护 | ✅ PASS |

## 3. 界面走查截图清单

- `/tmp/qa-screenshots/01-desktop-line-clear.png`：桌面端（1280×800）单行消除瞬间，行 19 高亮与棋盘底行严丝合缝对齐，`SINGLE` 浮字清晰，2 朵青色烟花自然绽放至左右 32px 外延区域，顶部红色活动 `Z` 方块与底部幽灵投影清晰可辨。
- `/tmp/qa-screenshots/02-desktop-paused-frozen.png`：暂停态弹窗（`z-index: 20`）清晰可读，左右外延烟花粒子静止冻结于下方（`z-index: 15`）。
- `/tmp/qa-screenshots/03-desktop-gameover-clear.png`：游戏结束态，画布完全清屏无残留粒子。
- `/tmp/qa-screenshots/04-desktop-reduced-motion.png`：`prefers-reduced-motion: reduce` 下单行消除无任何烟花粒子，仅保留柔和行高亮与静态 `SINGLE` 浮字。
- `/tmp/qa-screenshots/05-mobile-line-clear.png`：窄屏（390×844）上下堆叠布局无水平滚动条，行 19 高亮与 `240×480` 缩放棋盘精确对齐，烟花正常外溢不裁切。

## 4. 缺陷与未覆盖说明

- **阻断项**：0 项。
- **非阻断注记**：`gpd-rnd archive-check` 在当前沙箱内核脚本 `/opt/gpd-rnd/commands/gates.mjs:16` 中因正则 `(?i)` 语法在 Node 22 抛出 `SyntaxError`（属沙箱内置 CLI 工具缺陷，非被测仓库问题，已原样记录于 `verify-notes.md`）。
