# openspec 资产说明（单一真相源）

本目录是 gpd-rnd 需求研发交付的规范与档案根。四类资产职责分离；**同一事实只写一处，其它文档按编号引用**，不复制正文。

## 四类资产职责

| 目录 | 角色 | 内容 | 生命周期 |
|---|---|---|---|
| `prds/<id>/prd.md` | 输入档案 | 产品需求：背景、目标、范围（`R-xx`）、非目标、验收标准（`AC-xx`）；不写实现细节 | 锁定后只读（需求变更须重开评审） |
| `changes/<id>/` | 活动变更 | 本次提案：`proposal.md`（变更清单 + 影响能力 + 引用 `R-xx`/`AC-xx`）、`specs/**/spec.md`（行为 delta）、`design.md`（方案、不变量、风险，不复述 AC）、`tasks.md`、`deliverables/` | 开发期迭代，完成后归档 |
| `changes/archive/<日期>-<id>/` | 变更档案 | 已完成变更的完整快照（proposal/design/tasks/delta/评审/证据），只增不改 | 历史追溯 |
| `specs/<capability>/spec.md` | 当前真相 | 当前系统行为约定（Requirement / Scenario，SHALL 句式），由归档 delta 合并演进 | 不是历史档案；历史由 archive delta + git 提供 |
| `memory/` | 可复用经验 | 周卡、滚动主文档、记忆图谱（已提炼的工程实践） | 按周沉淀 |
| `guides/` | 团队公共规范 | 流程手册、判据/模板、记录骨架；由 `gpd-rnd sync-spec --write` 从工具模板生成到工作区，不在业务仓手改、不提交宿主仓库 | 随工具模板统一更新 |

## 路径统一（禁止同内容副本）

- PRD：`openspec/prds/<id>/prd.md`（禁止 `openspec/prds/<id>.md` 副本、`openspec/prds/<id>/PRD.md` 旧大写名；`<id>` 由入口按任务号固定为 `gpd-rnd-<任务号>`）。入口 `gpd-rnd prd-seed` 按 `guides/standards/prd-template.md` 从平台澄清结论固定生成（文件头 `状态：已锁定` 并标注来源类型：平台澄清结论 / 仅需求描述 / 手工占位）；第 9 节「需求分级结论」由 L0 `triage` 经 `gpd-rnd prd-tier` 写入，下游默认读取该结论、不重复分级（缺失才按 `gpd-rnd-tiering` 兜底）；无 PRD 时由 `gpd-rnd-propose` Step 0 兜底生成占位锁定 PRD。
- 需求分析：`openspec/prds/<id>/prd-analysis.md`、`openspec/prds/<id>/code-evidence.md`（禁止 `需求分析文档.md`、`代码证据锚点.md`、`req-handover.md` 等旧名/副本）。
- 锁定记录：PRD 锁定标记即其文件头 `状态：已锁定`（不另设锁文件）；需求分析锁定标记写在 `openspec/prds/<id>/prd-analysis.md` 文件头（`状态：已锁定` + 锁定时间，不另设锁文件）。
- `gpd-rnd evidence-pack`、`gpd-rnd handover`、`gpd-rnd prd-lock-check`、`gpd-rnd prd-naming`、`gpd-rnd gate-run --stage prd` 均按上述规范路径查找；旧文件名仅作只读兼容并告警，新产出不得双写。

## 过程产物与生成物（不提交宿主仓库）

- `openspec/prds/<id>/deliverables/`（PRD 阶段评审/需求分析评审记录）、`openspec/changes/<id>/deliverables/`（活动 change 的评审、验证、证据）与 `openspec/changes/archive/<id>/deliverables/`（归档 change 的评审、测试、验证、截图证据）是**过程产物**：只留在工作区供 `gate-run`/`archive-run`/`evidence-pack` 等本地门禁读取，由 `openspec/.gitignore` 忽略，不提交宿主仓库。
- `openspec/guides/`（flow-guides/standards/skeletons，共 15 个团队公共规范）是**工具生成物**：不入库，由 `gpd-rnd sync-spec --write` 从工具内置模板生成到工作区（工作流入口 `prepare-spec` 脚本节点自动补齐；沙箱重建/克隆后若缺失，执行一次 `gpd-rnd sync-spec --write` 即可，且不产生 git 改动）；修改规范改 `tools/gpd-rnd/templates/openspec/guides/**`，不在业务仓手改。
- 需要长期保留的结论已固化到正文/索引（如 `openspec/changes/archive/index.md` 的结论列、`openspec/memory/` 周卡），不得依赖历史 `deliverables/` 追溯。
- 归档检索只读 `changes/archive/` 的 `design.md`、`specs/`、`tasks.md` 与 `index.md` 摘要，不读历史 `deliverables/`。

## 单一真相源约定

- **PRD 保留业务需求**：背景、目标、范围（`R-xx`）、非目标、验收标准（`AC-xx`）；不写设计与实现细节。
- **specs 保留系统行为约定**：Requirement / Scenario；可引用 `R-xx` / `AC-xx`，但不复制 PRD 背景与条目正文。
- **proposal 只写**：变更清单 + 影响能力 + 引用 PRD `R-xx` / `AC-xx`（含 Impact/边界），不复述 PRD 背景/目标/非目标/AC 全文。
- **design 只写**：方案、不变量、风险与取舍；不复述 AC 原文，需要时引用 `AC-xx`。
- 编号（`R-xx` / `AC-xx` / `INV-xx` / `D-xx`）跨文档沿用；口径变更只改真相源，引用方按编号核对，不复制改写。
