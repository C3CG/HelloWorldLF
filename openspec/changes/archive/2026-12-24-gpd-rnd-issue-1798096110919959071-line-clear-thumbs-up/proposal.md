# Proposal: 整行消除点赞气泡特效

- **工单号**：`issue-1798096110919959071`
- **change-id**：`gpd-rnd-issue-1798096110919959071-line-clear-thumbs-up`
- **流程**：gpd-rnd / `spec-driven`（L1 小需求）
- **消费方集合（consumerKinds）**：`["web-ui"]`

## Why

当前俄罗斯方块在整行消除时已有行高亮、浮字提示与烟花粒子特效（`openspec/specs/tetris-line-clear-effects/spec.md`），但缺少正向鼓励感的点赞反馈。本次在保留全部既有消行特效的基础上，新增从消除行位置向上散开飘动并淡出的 `👍` 点赞气泡特效，强化消行与连击的正反馈体验。

## 简化反交底与现状依据

- **本地索引**：已读 `openspec/specs/index.md`、`openspec/changes/archive/index.md` 及 `openspec/specs/tetris-line-clear-effects/spec.md`；持久记忆检索：未配置（无 `.gpd-rnd/rag.yaml`）。
- **代码锚点**：
  1. `src/effects.js:29-53`：`LineClearEffectsEngine` 构造函数统一管理 `_particles`、`_flashes`、`_texts`、`_shockwaves` 瞬态视觉数组。
  2. `src/effects.js:73-206`：`triggerLineClear({ clearedLines, clearedRowIndices, combo })` 负责按 `1~4` 行梯度与 `combo >= 2` 生成行高亮、浮字与烟花粒子。
  3. `src/effects.js:60-71, 272-461`：`setReducedMotion`、`hasActiveEffects`、`update`、`render`、`clear`、`getStats` 统一管理特效生命周期与降级。
  4. `src/constants.js:98-154`：集中维护 `MAX_EFFECT_PARTICLES`、`EFFECT_FIREWORK_TIERS`、`EFFECT_COMBO_MAX_BONUS_BURSTS` 等特效常量。
  5. `src/main.js:71-94`：`dispatchLockEffects` 已将 `clearedLines`、`clearedRowIndices`、`combo` 传入 `effectsEngine.triggerLineClear(...)`，本次无需改动调用签名。

## What Changes

- 在 `src/constants.js` 新增点赞气泡配置常量（并发上限 `MAX_EFFECT_THUMBS`、1~4 行基础数量/字号梯度 `EFFECT_THUMBS_TIERS`、连击加成参数等）。
- 在 `src/effects.js` 的 `LineClearEffectsEngine` 中新增 `_thumbs` 列表：
  - `triggerLineClear`：在非 `reducedMotion` 模式下，从被消除行位置生成多个 `👍` 点赞气泡，数量与尺寸随消除行数（1~4 行）及连击（`combo >= 2`）增强，并受 `maxThumbs` 并发上限约束；返回值附带 `thumbsSpawned`（向后兼容）。
  - `update(deltaMs)`：驱动点赞气泡向上飘动、水平轻度散开与摇摆，并在 `ageMs >= durationMs` 时原地回收。
  - `render(ctx)`：通过 Canvas 2D `ctx.fillText('👍', ...)` 渲染并随进度平滑淡出，不引入外部图片资源。
  - `clear()`、`hasActiveEffects()`、`getStats()`、`setReducedMotion(enabled)`：完整纳入 `_thumbs` 生命周期管理（含 `reducedMotion` 开启时跳过生成并清空现有气泡）。
- 在 `tests/effects.test.js` 补充点赞气泡生成、多行/连击梯度、并发上限、淡出回收、`clear()`、`setReducedMotion` 及 `render` 绘制的单元测试。

## Non-Goals（不在本次范围）

- 不修改现有行闪烁、浮动文字、烟花粒子或 Game Over 爆炸特效的既有行为。
- 不新增点赞音效、点赞计数统计、排行榜或社交分享功能。
- 不改动其他游戏事件（方块落地、旋转、升级等）的特效。

## Capabilities

- `tetris-line-clear-effects`：新增需求 `R-05 消行点赞气泡特效`。

## Impact

- **代码范围**：`src/constants.js`、`src/effects.js`、`tests/effects.test.js`（无需改动 `src/main.js`、`index.html`、`styles.css`）。
- **风险与回滚**：纯前端 Canvas 2D 视觉扩展，无数据模型或外部契约变更，可单提交安全回滚。
- **待确认项**：无（视觉形态、强度分级、并发上限、`reducedMotion` 降级与验收标准均已澄清关闭）。
