# Dev Log: gpd-rnd-issue-1798096110919959071-line-clear-thumbs-up

## 入口门禁复核

1. `openspec validate "gpd-rnd-issue-1798096110919959071-line-clear-thumbs-up" --strict` → exit `0`（`Change 'gpd-rnd-issue-1798096110919959071-line-clear-thumbs-up' is valid`）
2. `gpd-rnd check-lite-change --change "gpd-rnd-issue-1798096110919959071-line-clear-thumbs-up" --target .` → exit `0`（`check-lite-change: PASS (error=0 warn=0 info=1)`）
3. `deliverables/design-review-round1.md` → `P0: 0 | P1: 0 | P2: 2`，`mode: L1-lite`

## 红灯 → 绿灯记录

### 1. 红灯基线（先写单测，未改实现）
- **命令**：`node --test tests/effects.test.js`
- **退出码**：`1`
- **关键输出**：
  ```text
  SyntaxError: The requested module '../src/constants.js' does not provide an export named 'EFFECT_THUMBS_COMBO_BONUS_STEP'
  # tests 1 / # pass 0 / # fail 1
  ```

### 2. 绿灯验证（最小实现后）
- **语法检查**：`node --check src/constants.js && node --check src/effects.js && node --check tests/effects.test.js` → exit `0`
- **全量单测**：`npm test` → exit `0`（`# tests 48 / # suites 18 / # pass 48 / # fail 0`）

## 变更文件与实现摘要

- `src/constants.js`（T1 / D-01）：新增并冻结导出 `MAX_EFFECT_THUMBS = 48`、`EFFECT_THUMBS_COMBO_BONUS_STEP = 2`、`EFFECT_THUMBS_COMBO_MAX_BONUS_STEPS = 3`、`EFFECT_THUMBS_COMBO_SIZE_STEP = 1.5` 与 1–4 行梯度 `EFFECT_THUMBS_TIERS`。
- `src/effects.js`（T2 / D-02, D-03 / INV-01..04 / DR-R1-01, DR-R1-02）：
  - `LineClearEffectsEngine` 构造函数新增 `maxThumbs = MAX_EFFECT_THUMBS` 与 `this._thumbs = []`。
  - `triggerLineClear` 早期返回补齐 `thumbsSpawned: 0`（DR-R1-01），`centerY` 独立计算与 `maxParticles > 0` 解耦（DR-R1-02），在 `!this.reducedMotion && this.maxThumbs > 0` 时按消除行数与连击梯度生成向上散开的 `👍` 气泡并按 `maxThumbs` 回收最旧气泡。
  - `update`、`render`、`clear`、`hasActiveEffects`、`getStats`、`setReducedMotion` 完整接入 `_thumbs` 生命周期；`render` 通过 Canvas 2D `ctx.fillText('👍', x, y)` 平滑淡出渲染，未改动既有行高亮、浮字、烟花粒子与 Game Over 爆炸逻辑。
- `tests/effects.test.js`（T3）：更新既有 `clear()` 后 `getStats()` 断言含 `thumbCount: 0`，新增 6 条点赞气泡单元测试覆盖常量梯度、向上飘动与淡出回收、多行与连击增强、并发上限与清理、`prefers-reduced-motion` 及 DR-R1-01/02 边界。

## 已知限制

- 纯 Canvas 2D Emoji 文本渲染在不同操作系统字体下视觉基线可能存在细微差异，已通过 `textAlign = 'center'`、`textBaseline = 'middle'` 与舞台外延 `EFFECT_STAGE_PADDING = 32` 规避裁切。
- 仅在 Node 单元测试环境通过 Mock Canvas 2D 上下文验证渲染调用，真机浏览器视觉表现待 QA/人工验收确认。
