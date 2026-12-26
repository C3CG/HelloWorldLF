# 需求反交底指南（研发侧）

## 产出位置
`openspec/prds/<id>/prd-analysis.md` 与 `openspec/prds/<id>/code-evidence.md`（规范路径；禁止 `需求分析文档.md`、`代码证据锚点.md`、`req-handover.md` 等旧名/副本）。

## 支持度矩阵（固定列，对齐 ALG-05 §5.1）
| 条目ID | 类型（复用/新建/反例） | 路径:行号 | 说明 | 强度（已证实/部分证实/未证实） |
|---|---|---|---|---|
| R-01 | 复用 | src/login.ts:42 | 现有登录入口可承接 | 已证实 |

## 改稿规则
- 每次只改评审点名的条目；改完重跑 `gpd-rnd handover` 与 `gpd-rnd ambiguity`。
- 锁定后产物不得改写；确需变更须重开评审并重新锁定确认。
