# 遗留与交接清单（carry-over）

版本：v2  
来源：design-review-round1；关闭轮次：design-review-round2；本轮新增：design-review-round3

| 条目编号 | 等级 | 来源轮次 | 处置 | 复现命令 | 验收锚点 |
|---|---|---|---|---|---|
| DR-01 | P1 | design-review-round1 | 已修复 | `rg -n "R-07" openspec/changes/gpd-rnd-issue-1798164338915490642-local-leaderboard-record/specs/tetris-local-leaderboard/spec.md` | spec 含 R-07；round2 判定关闭 |
| DR-02 | P1 | design-review-round1 | 已修复 | `rg -n "名次" openspec/changes/gpd-rnd-issue-1798164338915490642-local-leaderboard-record/design.md` | D-05/任务/矩阵含名次；round2 判定关闭 |
| DR-03 | P1 | design-review-round1 | 已修复 | `rg -n "leaderboardCommitted" openspec/changes/gpd-rnd-issue-1798164338915490642-local-leaderboard-record/design.md` | startOrRestart 复位；round2 判定关闭 |
| DR-04 | P1 | design-review-round1 | 已修复 | `rg -n "同一局最多写入一次" openspec/changes/gpd-rnd-issue-1798164338915490642-local-leaderboard-record/specs/tetris-local-leaderboard/spec.md` | 任务 6/7 与 spec Scenario；round2 判定关闭 |
| DR-05 | P2 | design-review-round1 | 已修复 | `rg -n "GAMEOVER" openspec/changes/gpd-rnd-issue-1798164338915490642-local-leaderboard-record/specs/tetris-local-leaderboard/spec.md` | 入榜锁定边沿；round2 判定关闭 |
| DR-06 | P2 | design-review-round1 | 已修复 | `rg -n "D-06|回滚" openspec/changes/gpd-rnd-issue-1798164338915490642-local-leaderboard-record/deliverables/详细设计说明书.md` | 说明书含减弱动态与回滚；round2 判定关闭 |
| DR-07 | P2 | design-review-round1 | 已修复 | `rg -n "MX-09" openspec/changes/gpd-rnd-issue-1798164338915490642-local-leaderboard-record/deliverables/交互矩阵.md` | MX-09 重采基线；round2 判定关闭 |
| DR-08 | P1 | design-review-round3 | 维持承接 | `rg -n "排到 HUD 之后|max-width: 640px" openspec/changes/gpd-rnd-issue-1798164338915490642-local-leaderboard-record/design.md` | D-05 写明窄屏把榜放到 HUD 之后的布局手段；R-04 / MX-12 / 原型窄屏顺序一致 |
| DR-09 | P1 | design-review-round3 | 维持承接 | `rg -n "同一局最多写入一次|中途重开不入榜" openspec/changes/gpd-rnd-issue-1798164338915490642-local-leaderboard-record/tasks.md` | R-07 对应可单测缝；任务 6 能在 `npm test` 下断言边沿一次写入与重开不入榜 |
| DR-10 | P2 | design-review-round3 | 维持承接 | `rg -n "MX-04" openspec/changes/gpd-rnd-issue-1798164338915490642-local-leaderboard-record/deliverables/交互矩阵.md` | MX-04 失败回显与 design §5 内存结果口径一致 |
| DR-11 | P2 | design-review-round3 | 维持承接 | `rg -n "并发与分布式" openspec/changes/gpd-rnd-issue-1798164338915490642-local-leaderboard-record/deliverables/详细设计说明书.md` | §5.3 不涉及项附理由 |
| DR-12 | P2 | design-review-round3 | 维持承接 | `rg -n "名次|确认" openspec/changes/gpd-rnd-issue-1798164338915490642-local-leaderboard-record/deliverables/ui-wireframe.md` | 原型主屏含名次；空/有数据不叠在同一决策屏 |
| DR-13 | P2 | design-review-round3 | 维持承接 | `rg -n "achievedAt" openspec/changes/gpd-rnd-issue-1798164338915490642-local-leaderboard-record/design.md` | D-02/D-03 写明边沿生成 ISO-8601 `achievedAt` |
