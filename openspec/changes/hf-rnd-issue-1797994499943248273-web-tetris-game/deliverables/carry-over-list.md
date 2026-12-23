# 遗留项承接清单（Carry-Over List）

- **Change ID**: `hf-rnd-issue-1797994499943248273-web-tetris-game`

| 条目编号 | 等级 | 来源轮次 | 处置 | 复现命令 | 验收锚点 |
|---|---|---|---|---|---|
| P1-01 | P1 | design-review-round1 | Apply 阶段在 `src/engine.js` 明确顶部 `row >= 0` 边界（墙踢禁止越顶或在 `row < 0` 锁定即判 `gameover`）并补单测 | `npm test` | `tests/engine.test.js`（顶部旋转/锁定边界用例） |
| P2-01 | P2 | design-review-round1 | Apply 阶段统一使用 `src/renderer.js`；归档前同步修正 `proposal.md` L24 的 `src/ui.js` 文案 | `rg "src/ui\\.js" openspec/changes/hf-rnd-issue-1797994499943248273-web-tetris-game/` | `proposal.md` 与 `design.md` 文件清单一致 |
| P2-02 | P2 | design-review-round1 | 后续文档维护时在 `design.md §6` 补充 `Task ID` 列并覆盖 `D-01` | 人工核查 `design.md §6` 与 `tasks.md` | `design.md §6` 显式列出 `T-01..T-08` |
| G-01 | P1 | accept-round2 | `ENV` 缺口：沙箱无桌面浏览器/Playwright 运行时，`R-06`/`T-08` 真实浏览器暗色双栏布局、Canvas/Ghost 渲染可读性与完整游玩/刷新保留最高分待本机 Chrome/Edge 实测或用户书面知情豁免 | `which chromium chromium-browser google-chrome microsoft-edge firefox playwright`（`exit 1`）；`python3 -c "import playwright"`（`exit 1`） | `deliverables/acceptance-coverage.md` §向用户请求 `G-01` / `verify-notes.md` 实测证据或豁免记录 |
