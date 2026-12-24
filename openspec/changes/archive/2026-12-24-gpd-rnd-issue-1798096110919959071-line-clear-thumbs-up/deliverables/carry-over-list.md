# 承接清单（Carry-over List v2）

| 条目编号 | 等级 | 来源轮次 | 处置 | 复现命令 | 验收锚点 |
|---|---|---|---|---|---|
| DR-R1-01 | P2 | design-review-round1 | Apply（T2）阶段顺手落地：`triggerLineClear` 对 `clearedLines <= 0` 的早期返回同步包含 `thumbsSpawned: 0` | `npm test` | `src/effects.js` `triggerLineClear` 早期返回对象与 `tests/effects.test.js` 无效输入用例 |
| DR-R1-02 | P2 | design-review-round1 | Apply（T2）阶段顺手落地：点赞气泡的 `centerY` 与连击步数计算与 `maxParticles > 0` 分支解耦 | `npm test` | `src/effects.js` `triggerLineClear` 点赞生成分支（`maxParticles: 0, maxThumbs > 0` 可独立生效） |
