# PRD 目录

- 统一路径：`openspec/prds/<id>/prd.md`（一个需求一个目录；禁止 `openspec/prds/<id>.md` 副本或 `PRD.md` 旧大写名）。
- 反交底同目录：`prd-analysis.md`、`code-evidence.md`（禁止 `需求分析文档.md`、`代码证据锚点.md`、`req-handover.md` 等旧名/副本）。
- 锁定确认写入同目录 `prd-lock.md`（记录 PRD 路径与 SHA-256 摘要）；反交底锁定写入 `req-handover-lock.md`。
- 锁定标记：文件内写 `状态：已锁定`。
- `openspec/prds/<id>/deliverables/` 为 PRD 阶段评审过程产物（评审记录等），仅留工作区、不提交宿主仓库（由 `openspec/.gitignore` 忽略）；活动 change 的 `openspec/changes/<id>/deliverables/` 与归档的 `changes/archive/<id>/deliverables/` 同理。
- 资产职责与单一真相源约定见 `openspec/README.md`。
