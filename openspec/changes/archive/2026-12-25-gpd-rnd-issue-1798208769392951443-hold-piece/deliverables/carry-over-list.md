# 遗留与交接清单（carry-over）

版本：v2

| 条目编号 | 等级 | 来源轮次 | 处置 | 复现命令 | 验收锚点 |
|---|---|---|---|---|---|
| DR1-P1-01 | P1 | design-review-round1 | 本轮 QA 已验证关闭 | `node --test tests/engine.test.js` exit 0；`tests/engine.test.js:716-733` 断言默认朝向顶部居中 | tetris-hold R-04 Scenario 换出块重置朝向与位置 |
| DR1-P1-02 | P1 | design-review-round1 | 本轮 QA 已验证关闭 | Playwright Game Over overlay；`src/main.js:508-515` 出生失败播 gameOver 并触发特效 | PRD AC-04；交互矩阵 MX-07 |
| DR1-P1-03 | P1 | design-review-round1 | 本轮 QA 已验证关闭 | 对照 `src/main.js:517` 成功 Hold 后 `dropAccumulator=0` | 换出块顶部居中出生后的下落节奏 |
| DR1-P1-04 | P1 | design-review-round1 | 本轮 QA 已验证关闭 | Playwright 监听 Oscillator：成功 Hold 0→1，二次 Shift 保持 1 | tetris-hold R-08 成功/失败 rotate |
| DR1-P2-01 | P2 | design-review-round1 | 本轮 QA 已验证关闭 | `src/engine.js:110` `129` `400`；锁定后可再 Hold 单测 | INV-02 / D-03 canHold 口径 |
| DR1-P2-02 | P2 | design-review-round1 | 本轮 QA 已验证关闭 | `tests/engine.test.js:848-854`；暂停截图 Hold 仍显示 | 暂停继续后本回合 canHold |
| DR1-P2-03 | P2 | design-review-round1 | 本轮 QA 已验证关闭 | `qa-visual/AC-07-idle-first-screen.png` 空槽；`AC-01-shiftleft-empty-hold.png` 有块 | Hold 空/有块预览与确认问题 |
