# Carry-over list (v2)

| 条目编号 | 等级 | 来源轮次 | 处置 | 复现命令 | 验收锚点 |
|---|---|---|---|---|---|
| P2-01 | P2 | design-review-round1 | QA 已关闭：`node /tmp/qa-score-probe.mjs` exit 0，idle/paused/gameover 与硬降距离 0 后 score 不变 | `node /tmp/qa-score-probe.mjs` | spec R-04 场景「硬降距离为零不加硬降分」「非进行中状态软降硬降不加分」；design AC-07 / INV-05 |
| P2-02 | P2 | design-review-round1 | QA 已关闭：探针 2 级软降 1 格后 score=1；`tests/engine.test.js:396-399` 2 级硬降消行断言通过 | `node /tmp/qa-score-probe.mjs`；`node --test tests/engine.test.js` | spec R-04 场景「下落分不随等级变化」；design AC-04 / INV-04 |
