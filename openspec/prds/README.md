# PRD 目录

- 统一路径：`openspec/prds/<id>/prd.md`（一个需求一个目录；禁止 `openspec/prds/<id>.md` 副本或 `PRD.md` 旧大写名）。
- 目录 id：由入口按任务号固定为 `gpd-rnd-<任务号>`（如 `gpd-rnd-issue-1798283484301376293`；无任务号时 `gpd-rnd-placeholder-<hash8>`）；change-id 仍为 `gpd-rnd-<任务号>-<short-desc>`，两者通过 PRD 路径引用关联，不要求字面相同。
- 固定产出：L0 `triage` 首步 `gpd-rnd prd-seed --target . --json` 从平台澄清结论（`Clarification summary:` / `## LoopForge 澄清结论`）与需求描述按 `guides/standards/prd-template.md` 生成 `prd.md`（文件头 `状态：已锁定` + 来源类型）；已存在不覆盖（幂等）。直接触发 L1/L2 或 `prd-seed` 无输入时，由 `gpd-rnd-propose` Step 0 生成占位锁定 PRD 兜底。
- 需求分级结论（第 9 节）：L0 `triage` 判级后经 `gpd-rnd prd-tier --tier <L1|L2|L3> --source <auto|manual> ...` 写入 `prd.md` 第 9 节并同步文件头 `> 需求分级：…`；下游默认 `gpd-rnd prd-tier --read --json` 读取该结论并直接采用，不重复分级（缺失才按 `gpd-rnd-tiering` 兜底并写回）。
- 来源类型：PRD 文件头必须标注 `平台澄清结论（Clarification summary）`、`仅需求描述（无平台澄清结论）` 或 `手工占位（propose 兜底）`。
- 需求分析同目录：`prd-analysis.md`、`code-evidence.md`（禁止 `需求分析文档.md`、`代码证据锚点.md`、`req-handover.md` 等旧名/副本）。
- 锁定确认即 `prd.md` 文件头的 `状态：已锁定` + 来源类型 + 任务号（不另设独立锁文件）；需求分析锁定标记写在 `prd-analysis.md` 文件头（`状态：已锁定` + 锁定时间，不另设锁文件）。
- 锁定标记：文件内写 `状态：已锁定`。
- `openspec/prds/<id>/deliverables/` 为 PRD 阶段评审过程产物（评审记录等），仅留工作区、不提交宿主仓库（由 `openspec/.gitignore` 忽略）；活动 change 的 `openspec/changes/<id>/deliverables/` 与归档的 `changes/archive/<id>/deliverables/` 同理。
- 资产职责与单一真相源约定见 `openspec/README.md`。
