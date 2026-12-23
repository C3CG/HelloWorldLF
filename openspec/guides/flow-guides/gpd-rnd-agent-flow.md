# gpd-rnd 研发工作流手册（团队版）

## 1. 角色与 LOOP

| 角色（LoopForge Agent） | 职责 |
|---|---|
| `gpd-rnd-pm` | 产品经理：PRD 起草与修订、反交底评审、分级与归档整理 |
| `gpd-rnd-sa` | 技术负责人：需求评审、反交底、提案/设计/tasks、归档 |
| `gpd-rnd-dev` | 全栈工程师：按冻结设计实现 |
| `gpd-rnd-cr` | 代码评审：对齐 specs/design 审 diff |
| `gpd-rnd-qa` | 测试与交付工程师：独立验证与证据 |
| `gpd-rnd-design-review` | 设计与原型评审 |
| `gpd-rnd-accept` | 验收：覆盖矩阵与 Verdict |

| LOOP | 链路 |
|---|---|
| `gpd-rnd-prd` | tier → req-review → prd-lock → handback → handback-review → handback-lock |
| `gpd-rnd-l2-delivery` | propose → design-review → design-lock → implement → code-review → verify → accept → human-accept → archive |
| `gpd-rnd-l1-light` | brief → implement → verify → accept |

## 2. 产物与校验

- 规格与评审材料在 `openspec/`，校验入口 `tools/gpd-rnd/`；命令写法 `node tools/gpd-rnd/cli.mjs <子命令> --target .`。
- 当前仓库检出在运行工作区一级子目录时，`--target .` 会自动定位；所有 `openspec/` 路径相对仓库根。
- 关键门禁：`prd-lock-check`、`lock-review`、`handback`、`ambiguity`、`check-lite-change`、`archive-check`、`gate-counts`、`review-rounds`。
