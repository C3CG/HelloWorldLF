# PRD 编写指南（产品侧）

1. 先定级（`templates/flow-tiering.template.md`）：L0/L1 不走完整 PRD；L2/L3 产出完整 PRD。
2. 起草：统一写入 `openspec/prds/<id>/PRD.md`（禁止 `<id>.md` 副本；`<id>` 与 change-id 一致），按 `standards/prd-template.md` 写背景、目标、范围（条目编号 R/FR/NFR）、非目标、验收标准（AC）、待确认项。
3. 评审：按 `standards/review-standards.md` ALG-01 出缺陷表；P0 清零后锁定（`templates/prd-lock.template.md`）。
4. 反交底：由 SA 按 ALG-05 输出支持度矩阵，PM 核对覆盖度。
