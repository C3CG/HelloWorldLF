# 需求分级记录（L0 ～ L3）

| 级别 | 判定要点 | 流程 |
|---|---|---|
| L0 | 咨询、查询、无需改码 | 不建 change |
| L1 | 局部低风险小改动，单测可覆盖 | gpd-rnd-l1-light（标准 change 最小集：proposal/design/tasks/specs delta） |
| L2 | 跨模块/接口契约/数据变更等标准需求 | gpd-rnd-prd → gpd-rnd-l2-delivery |
| L3 | 高风险、跨系统、需架构评审 | 同 L2，另加架构与安全评审 |

- 本次分级：L?
- 判定依据（逐条对应上表）：
- 复核人/时间：

> LoopForge 项目默认入口为 `gpd-rnd-l0-intake`（gpd-rnd 需求研发交付 LOOP）：先自动分级再路由到 L1/L2/L3 子 LOOP，归档由入口统一执行；分级档位 L0 微改动在入口并入 L1 以保留最小标准 change。入口名称中的 L0 指编排层级，非分级档位。
