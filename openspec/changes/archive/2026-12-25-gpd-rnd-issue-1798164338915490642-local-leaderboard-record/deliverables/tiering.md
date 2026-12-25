# 需求分级记录

- 工单号：`issue-1798164338915490642`
- change-id：`gpd-rnd-issue-1798164338915490642-local-leaderboard-record`
- 本次分级：L2 标准 / standard（校准后）
- 路由来源：intake-triage 自动评估 L2；本节点复核维持 L2
- 用户最终决定：未否决

## 8 维观察

| 维度 | 事实 / 未知 | 依据 |
|---|---|---|
| 1. 需求清晰度 | 澄清已收口 Top 5、入榜时机、破纪录条件与非目标；验收可判定 | Clarification summary |
| 2. 行为复杂度 | 空榜/有榜、入榜刷新、重开不入榜、破纪录三态、reduced-motion、桌面/窄屏 | 澄清范围 1–3 |
| 3. 数据与事务 | 新增 localStorage 列表 schema，与旧标量最高分并存 | 现网仅 `tetris_high_score_v1` |
| 4. 契约/耦合 | 扩展 `storage.js` 导出与 `.game-shell` 结构；旧最高分 API 保持兼容 | `loadHighScore`/`saveHighScore` 调用方 |
| 5. 权限/安全 | 无登录无金额；数据仅本机 | 纯前端仓 |
| 6. 并发/可靠性 | 单页；存储失败须静默 | 现有 storage try/catch |
| 7. 新颖度 | 可复用 storage 降级与 Game Over 结算层；排行榜是新行为 | specs index 无排行榜能力 |
| 8. 可逆性 | 回滚成本低；不迁移旧最高分为假记录 | 澄清假设 |

## 硬触发检查

- 命中第 1 项：新增排行榜持久化 schema。不得 L0/L1。
- 未升 L3：无权限/金额/服务端迁移/外部多消费者，回滚容易。

## 不确定项与升级条件

- 日期格式与同分顺序已由本设计锁定为 `YYYY-MM-DD` 与新纪录靠前，不再开放。
- 若后续要求云同步、改写 `tetris_high_score_v1` 数据形状或账号体系，升级 L3。

## 复核

- 复核：澄清结论 → 范围/契约未再扩大 → 维持 L2。
- 流程：完整反交底 + spec-driven change + design/tasks + Clarify。
