# Proposal: 本地 Top 5 历史排行榜与破纪录提示动效

- **Change ID**: `gpd-rnd-issue-1798164338915490642-local-leaderboard-record`
- **工单号**: `issue-1798164338915490642`
- **流程**: 启用 `gpd-rnd` / `spec-driven`（分级：L2 标准 / standard）
- **消费方集合 (`consumerKinds`)**: `["web-ui"]`

## Why

玩家目前只能看到单一历史最高分，无法回看最近最佳战绩；打破纪录时结算页也没有明确提示。本变更在保留 `tetris_high_score_v1` 的前提下，增加本地 Top 5 排行榜与 Game Over 破纪录标识。

## 现状与依据

- 最高分：`src/constants.js:89` `STORAGE_KEY = 'tetris_high_score_v1'`；`src/storage.js:22-61` 静默降级。
- 对局中即时写最高分：`src/main.js:227-230`。破纪录判定必须使用开局基线。
- 布局：`index.html:10` 双栏 `.game-shell`；窄屏 `styles.css:511`。
- 结算：`index.html:40-47`，reduced-motion `styles.css:194-205`。
- 反交底：已支持 3 / 有限支持 4 / 不支持 3。路径 `openspec/prds/gpd-rnd-issue-1798164338915490642-local-leaderboard-record/`。
- 本地记忆：HOT；命中 `tetris-game` R-06、`tetris-gameover-effects`。持久记忆检索：未配置。
- 产品 PRD 交接：未使用 gpd-rnd PRD Lock；消费 LoopForge 澄清结论与本仓 PRD 副本。

## What Changes

1. 新增独立 key `tetris_leaderboard_v1`，保存最多 5 条 `{score, lines, level, achievedAt}`。
2. 仅 Game Over 且得分 > 0 入榜；0 分与中途重开不入榜；分数降序，同分新纪录靠前。
3. `.game-shell` 增加独立排行榜侧栏；窄屏折到下方；空榜显示空状态。
4. 开局记录 `baselineHighScore`；仅结算页在基线 > 0 且本局分数超过基线时展示「新纪录」。
5. `prefers-reduced-motion: reduce` 时关闭新纪录位移/闪烁，保留静态标识。
6. 保持 `loadHighScore` / `saveHighScore` 语义；存储异常与损坏 JSON 静默降级。
7. 补充单元测试。

## 拆分建议

**触发判定**：单仓单前端、capability 以新增 `tetris-local-leaderboard` 为主、预估切片 ≤ 10 — 未触发 SHOULD 拆分。

**默认建议**：暂不拆分（档 1：单变更 + 多能力规范 + 任务切片）

## Capabilities

### New Capabilities

- `tetris-local-leaderboard`: 本地 Top 5 历史排行榜持久化、侧栏展示、Game Over 破纪录提示与减弱动态降级。

### Modified Capabilities

- （无）`tetris-game` R-06 最高分读写保持不变；排行榜与破纪录由新 capability 承载。

## Non-Goals

- 中途重开（`R` / 重开按钮）不入榜。
- 对局过程中不展示实时破纪录浮字。
- 不做在线榜、昵称、手动清空或删除单条。
- 不把仅有旧最高分的用户伪造成排行榜记录。

## Impact

- **代码**: `src/constants.js`、`src/storage.js`、`src/main.js`、`index.html`、`styles.css`、`tests/`。
- **兼容**: 不改 `tetris_high_score_v1` 字符串与数字字符串格式。
- **回滚**: 删除新 key 与 UI 即可；旧最高分仍可用。
- **handover**: 完整两 md 已产出；机械检查 `gpd-rnd handover` 退出码 0。
- **待确认项**: 无。日期格式锁定为本地 `YYYY-MM-DD`；同分新纪录靠前。

## 技术选型与核验证据

- 选型：继续使用浏览器 `localStorage` JSON，不引入第三方库。
- 来源：仓内 `src/storage.js:67-93` 音频偏好已用 JSON + 静默降级；`openspec/specs/tetris-game/spec.md` R-06 要求 localStorage 最高分。
- 一致结论摘要：本地偏好/成绩继续走 `src/storage.js` 注入 storage 与 try/catch 降级。
- 检索时间：2026-12-25
- 来源：MDN `Window.localStorage` 与 `prefers-reduced-motion` 为浏览器既有能力；仓内 `styles.css:194` 已按该媒体查询降级 Game Over 动画。
- 一致结论摘要：减弱动态效果时关闭位移/闪烁，保留静态可读标识。
- 检索时间：2026-12-25
