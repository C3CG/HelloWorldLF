> **P0**: 0 | **P1**: 1 | **P2**: 2
> **mode**: L1-lite
> **reviewed-files**: proposal.md=efd2a81773c4b718214430778cb3d7cf5f225adae4163b68113c30b62c3f1947 | design.md=be4732903d981978bbb4064b869d47b42454000e5330756b18ff8e6bf68c7208 | specs/tetris-game/spec.md=d511db021f177d05e3da49b938a2a00fffd9a606c901e3925283438a346ad4ec | tasks.md=047cabd8eaff6fbdcd2ed43e938cf8da49d16acc52e6406e52d5e5869cf6a679 | deliverables/tiering.md=a0a9283512ca5732feb394c04b49d80696f9b4affdf8f09d0fa409ff373d1b0a

# 设计评审报告（Round 1 / L1-lite）

- **Change ID**: `hf-rnd-issue-1797994499943248273-web-tetris-game`
- **工单号**: `issue-1797994499943248273`
- **Verdict**: **PASS**（通过；P0=0，允许进入 Apply；P1/P2 已记入 `deliverables/carry-over-list.md`）

## 1. L1 必查 6 项核验

| 序号 | 检查项 | 核验结果 | 说明 |
|---|---|---|---|
| ① | 需求点与 AC 是否均有 spec 场景与 task / 人工 Accept 落点 | 通过 | 澄清确认的 5 类需求均已映射至 `R-01..R-06`（含 7 个可测 Scenario），并全部落点到 `T-01..T-08` 与 `design.md §6` 验证方式；范围外项（Hold、联机、触屏、音效）已明确列出。 |
| ② | design 内条件/状态/派发口径是否唯一无矛盾 | 通过（含 1 项 P1 边界澄清建议） | 状态枚举（`idle`/`playing`/`paused`/`gameover`）、`INV-01..04`、计分与升级公式口径一致；仅向上墙踢 `(0, -1)` 与顶部 `row >= 0` 边界需在实现时统一收口（见 P1-01）。 |
| ③ | design 的 AC → spec/task 表是否引用真实存在的 task、无死链 | 通过（含 1 项 P2 追溯增强建议） | `design.md §6` 引用的 `R-01..R-06`、`D-02..D-05` 全部真实存在，且 `tasks.md` 反向引用无死链；§6 未显式列出 `T-01..T-08` 编号（见 P2-02）。 |
| ④ | 依赖的 Host 服务/接口/数据来源是否可执行、缺失是否有安全降级 | 通过 | 纯原生静态前端 + Node 22 `node:test`，零外部 API 与第三方依赖；`localStorage` 不可用或读到非法值时明确静默降级为内存 `0`（`D-05`、`R-06`）。 |
| ⑤ | 未决问题/假设是否明示或已升级 | 通过 | 上游澄清已锁定技术栈、玩法规则、键位、风格与验收重点；无未决假设或隐性拍板。 |
| ⑥ | 是否命中公共契约/新 Host 集成等硬触发（应升级 L2） | 通过 | 单仓绿地静态小游戏，无跨服务/权限/资金/数据迁移/公共契约，L1 分级合理，无需升级 L2。 |

## 2. 缺陷清单

| 位置 | 判据 | 缺陷 | 修复方向 |
|---|---|---|---|
| `design.md` §1 D-03 & §3 INV-02 | **P1-01**（L1 ② 状态与边界口径唯一性） | D-03 允许旋转墙踢「必要时向上微调 `(0, -1)`」，但 INV-02 仅限定活动方块「行 `< 20`」而未明确 `row >= 0` 边界；若顶部 `row = 0` 触发向上墙踢并在 `row < 0` 锁定，写入 20×10 `board` 可能越界或静默丢块。 | 在 `T-02`/`T-03` 实现 `src/engine.js` 时统一收口顶部规则：碰撞检测要求所有非空单元满足 `row >= 0`（禁止踢出顶边），或在锁定时若存在 `row < 0` 单元直接触发 `gameover`，并在 `T-04` 补充顶部旋转/锁定单测。 |
| `proposal.md` L24 vs `design.md` §2 / `tasks.md` T-07 | **P2-01**（L1 ② 模块命名一致性） | `proposal.md`「What Changes」第 2 项写作 `src/ui.js`，而 `proposal.md`「Impact」、`design.md` §2 与 `tasks.md` T-07 均写作 `src/renderer.js`。 | 实现阶段以 `design.md` §2 与 `tasks.md` T-07 为准统一使用 `src/renderer.js`；归档前顺手同步修正 `proposal.md` L24 文案。 |
| `design.md` §6 | **P2-02**（L1 ③ AC → task 显式追溯） | §6 验收映射表仅列出 `R-01..R-06`、`D-02..D-05` 与验证方式，未显式列对应 `tasks.md` 的 `T-01..T-08` 任务编号，也未列出 `D-01`。 | `tasks.md` 已反向标注无死链，不阻塞实现；建议后续维护时在 §6 补充 `Task ID` 列并纳入 `D-01`。 |

## 3. UI 静态原型核验（职责 B 联动）

- 已产出离线静态决策原型：`deliverables/ui-wireframe.html` 与 `deliverables/ui-wireframe.md`（≤1 页）。
- 首屏主任务（10×20 棋盘游玩）与主操作（暂停/重开及键盘操控）、关键状态（进行中/暂停/Game Over）与 `design.md §4`、`R-06` 一致，无横向溢出或关键信息遮挡。

## 4. 执行证据

- `cd /workspace/HelloWorldLF && hf-rnd sync-spec --target .` → **exit 0**（`sync-spec: PASS (error=0 warn=0 info=1)`）
- `sha256sum proposal.md design.md specs/tetris-game/spec.md tasks.md deliverables/tiering.md` → **exit 0**（哈希已写入本文首部 `reviewed-files`）
