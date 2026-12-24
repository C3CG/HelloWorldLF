# gpd-rnd 研发工作流手册（团队版）

## 1. 角色与 LOOP

| 角色（LoopForge Agent） | 职责 |
|---|---|
| `gpd-rnd-pm` | 产品经理：PRD 起草与修订、反交底评审、分级与 PRD 整理 |
| `gpd-rnd-sa` | 技术负责人：需求评审、反交底、提案/设计/tasks、归档 |
| `gpd-rnd-dev` | 全栈工程师：按冻结设计实现 |
| `gpd-rnd-cr` | 代码评审：对齐 specs/design 审 diff |
| `gpd-rnd-qa` | 测试与交付工程师：独立验证与证据 |
| `gpd-rnd-dr` | 设计与原型评审 |
| `gpd-rnd-vv` | 验收（VV）：覆盖矩阵与 Verdict |

| LOOP | 链路 |
|---|---|
| `gpd-rnd-l0-intake` | triage → run-l1（`gpd-rnd-l1-light`）或 run-standard（`gpd-rnd-l2-delivery`）→ archive（入口统一归档）；**需求唯一入口 / 项目默认 LOOP** |
| `gpd-rnd-prd` | tier → req-review → prd-lock → handover → handover-review → handover-lock |
| `gpd-rnd-l2-delivery` | propose → design-review → design-lock → implement → code-review → verify → accept → human-accept（归档由入口 LOOP 执行） |
| `gpd-rnd-l1-light` | propose → design-review → implement → verify → accept（归档由入口 LOOP 执行） |

- 所有需求统一经 `gpd-rnd-l0-intake` 自动分级与路由；L1/L2 不再单独派发。入口 LOOP 的 L0 指编排层级，不是分级档位 L0（微改动在入口并入 L1）。
- 人为选定路由优先：在需求描述中单独一行写 `路由：L1`（兼容 `Route: L1` / `gpd-route: l1`，取值 L1/L2/L3），triage 直接按人工路由执行（不做 8 维观察与硬触发评估，仅记录路由来源与人工指令原文）；未写或值无效时按 `gpd-rnd-tiering` 做 8 维评估并写 `intake-triage.md`（L1 → route=l1，L2/L3 → 默认标准分支）。

## 2. 产物与校验

- 规格与评审材料在 `openspec/`，校验入口 `tools/gpd-rnd/`；命令写法 `node tools/gpd-rnd/cli.mjs <子命令> --target .`。
- 当前仓库检出在运行工作区一级子目录时，`--target .` 会自动定位；所有 `openspec/` 路径相对仓库根。
- 关键门禁：`prd-lock-check`、`handover`、`ambiguity`、`check-lite-change`、`archive-check`、`gate-counts`、`review-rounds`。
