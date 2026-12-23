> **P0**: 0 | **P1**: 2 | **P2**: 2
> **mode**: L1-lite
> **reviewed-files**: proposal.md=94ba157ad2e21876974fc54f5b23f7864105546dc8bba767198194a0e3af98b0 | design.md=f0005f0d07ef800dc57abfed3eddef42f2e63179c79d910aa3ebe754acdcc264 | specs/tetris-line-clear-effects/spec.md=2bdb7bccdb45a5cb98ecbe3aeee8a2ab88c19a228c2ecfb156a19348620d3d9a | tasks.md=9ccaf87aff1dd7ee867aae5c600847dc24d3d0928984a2919b0c0d8ab5fdedb5

# 设计评审报告（Round 1 · L1 轻审）

- **Change ID**: `gpd-rnd-issue-1798016707100965886-tetris-line-clear-effects`
- **评审结论**: **通过（有条件放行）** — `P0 = 0`，`P1 = 2`、`P2 = 2` 已转入 `deliverables/carry-over-list.md` 随 Apply 一并收口。
- **配套 UI 决策原型**: `deliverables/ui-wireframe.html`、`deliverables/ui-wireframe.md`

## L1 必查 6 项核验结果

| # | 核验项 | 结论 | 说明 |
|---|---|---|---|
| ① | 需求点与 AC 是否都有 spec 场景与 task 落点 | 通过 | 4 项澄清需求（烟花梯度与 Combo、顶层透明非阻塞、行高亮+浮字且无音效、粒子上限/暂停冻结/结束重开清空/`prefers-reduced-motion` 降级）均已覆盖于 `R-01`–`R-04` 及 `T-01`–`T-04`。 |
| ② | design 内条件/状态/派发/口径是否唯一无矛盾 | 发现 P1（2 条） | `D-01` 中 `#effects-canvas` 的 `inset: -32px` 与 `.board-stage` 既有 `padding: 8px` 叠加后实际尺寸为 `360×640`，与逻辑尺寸 `344×624`（`padding = 32`）存在 8px 偏移（P1-01）；`_lockAndAdvance()` 早退/未锁定返回形状及「消行同帧触发 Game Over」优先级未显式收口（P1-02）。 |
| ③ | design 的 AC → spec/task 映射无死链 | 通过（含 P2-01） | `tasks.md` 反向引用全部 `R-01`–`R-04`、`D-01`–`D-04`、`INV-01`–`INV-04` 无死链；`design.md` §5 映射到测试/源码文件，建议顺手补齐 `T-01`–`T-04` 编号（P2-01）。 |
| ④ | 依赖的 Host 接口/数据来源可执行且有安全降级 | 通过（含 P2-02） | 仅依赖浏览器原生 Canvas 2D API、`requestAnimationFrame` 与 `window.matchMedia`；`design.md` §3 已定义 `matchMedia` 缺失降级与 `deltaMs <= 100ms` 钳制；建议对 `change` 事件监听做特征检测（P2-02）。 |
| ⑤ | 未决问题/假设是否明示或已升级 | 通过 | 4 项澄清均已关闭，非目标（不改音效/不引第三方库/不改计分规则/不加额外开关 UI）边界清晰。 |
| ⑥ | 是否命中公共契约/新 Host 集成等 L2 硬触发 | 通过 | 单仓纯前端 Canvas 2D 视觉模块，无跨服务、无持久化迁移、无新外部契约，维持 L1 合理。 |

## 缺陷清单

| 位置 | 判据 | 缺陷 | 修复方向 |
|---|---|---|---|
| `design.md` §1 `D-01`；`styles.css:47-63, 412-415` | L1-② 口径一致 / 坐标对齐（**P1-01**） | `.board-stage` 已有 `padding: 8px`，若 `#effects-canvas` 使用 `inset: -32px`，其 CSS 渲染盒为 `360×640`（相对 `#board-canvas` 外延 `40px`），与逻辑尺寸 `344×624`（`EFFECT_STAGE_PADDING = 32`）不匹配，会导致消除行高亮条相对棋盘行错位/拉伸；且 `≤640px` 窄屏外侧可用边距仅 `28px`（`body 12px + .game-shell 16px`），`inset: -32px` 会引发水平溢出。 | 将 `#effects-canvas` 改为 `inset: -24px`（相对 `#board-canvas` 精确外延 `24 + 8 = 32px`，CSS 盒严格对齐 `344×624`，窄屏外延 `24px < 28px` 无溢出），并在 `≤640px` 媒体查询中保持 `#effects-canvas` 与 `#board-canvas`（`240×480`）等比对齐。 |
| `design.md` §1 `D-02`, `D-04 INV-03`；`src/engine.js:236-320` | L1-② 状态与返回契约一致（**P1-02**） | `D-02` 未明确 `softDrop()`/`tick()`/`hardDrop()` 在 `locked === false` 或 `_lockAndAdvance()` 因 `targetRow < 0` 早退时的 `clearedRowIndices`/`combo` 返回值；也未明确「单次锁定同时消行且新方块生成即碰撞导致 `GAMEOVER`」时 `triggerLineClear()` 与 `INV-03`（进入 `GAMEOVER` 清空特效）的先后优先级。 | 在 `T-02` 统一所有返回分支形状为 `{ ..., clearedLines, clearedRowIndices, combo }`（未锁定返回 `clearedRowIndices: []` 与当前 `combo`，`GAMEOVER` 早退将 `combo` 归零并返回 `[]`）；在 `T-04` 遵循与 `dispatchLockSound` 相同的优先级：`nextStatus === GAME_STATES.GAMEOVER` 时仅执行 `effectsEngine.clear()` 并清屏，不再触发新烟花。 |
| `design.md` §5 验收映射 | L1-③ 可追溯性（**P2-01**） | §5 仅给出 `R-01`–`R-04` 到测试/源码文件的映射，未显式列出 `T-01`–`T-04` 任务编号。 | Apply 验收核对时以 `tasks.md` 中的 `T-01`–`T-04` 反向映射为准，必要时在验收记录中补齐 `R-* → T-*` 双向索引。 |
| `design.md` §3 可靠性 | L1-④ 宿主 API 降级（**P2-02**） | 仅说明 `window.matchMedia` 缺失时降级，未说明动态监听 `prefers-reduced-motion` 变化时 `MediaQueryList.addEventListener` 缺失的兼容保护。 | 在 `src/main.js` 注册监听前判断 `typeof mq.addEventListener === 'function'`，缺失时静默跳过动态监听（保留初始读取值）。 |

## 实跑证据

- `cd /workspace/HelloWorldLF && gpd-rnd sync-spec --target .` → `exit 0`（`sync-spec: PASS (error=0 warn=0 info=1)`）
- `cd /workspace/HelloWorldLF && npm test` → `exit 0`（`tests 26, suites 11, pass 26, fail 0`）
- `sha256sum proposal.md design.md specs/tetris-line-clear-effects/spec.md tasks.md` → `exit 0`（见顶栏 `reviewed-files`）
