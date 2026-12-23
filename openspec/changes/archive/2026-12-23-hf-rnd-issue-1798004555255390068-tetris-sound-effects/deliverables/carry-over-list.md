# 承接清单（Carry-Over List v2）

- **Change ID**: `hf-rnd-issue-1798004555255390068-tetris-sound-effects`

| 条目编号 | 等级 | 来源轮次 | 处置 | 复现命令 | 验收锚点 |
|---|---|---|---|---|---|
| P1-1 | P1 | design-review-round1 | Apply 阶段在 `src/audio.js` 采用 Web Audio `ctx.currentTime + delaySec` 调度 `levelUp` 160ms 延迟（避免 `setTimeout` 竞态与定时器残留） | `npm test` | `tests/audio.test.js` 验证 `levelUp` 延迟调度及静音态不发声 |
| P2-1 | P2 | design-review-round1 | Apply 阶段按 INV-1 保持静音态拖动滑块时主增益仍为 0（仅更新目标音量并持久化），解除静音后按新音量发声 | `npm test` | `tests/audio.test.js` 覆盖静音态调音量后主增益与持久化断言 |
| P2-2 | P2 | design-review-round1 | Apply 阶段在 `src/main.js` 中对 `KeyM` 忽略 `event.repeat`，并对 `#volume-slider` 在 `change`/`pointerup` 时调用 `blur()` | 桌面浏览器手动验证 | 长按 `M` 仅切换一次；拖动滑块后方向键/空格正常操控方块 |
| P2-3 | P2 | design-review-round1 | 文档维护时将 `design.md` D3「上行三音」更正为「上行四音」，并在 §4 验收映射补充 T1–T7 编号 | N/A（文档核对） | `design.md` §1 D3 与 §4 |
