# Proposal: 消行得分与浮字展示本次得分

本轮 propose 重跑重写本文件。

- **工单号**：`issue-1798188940308111227`
- **change-id**：`gpd-rnd-issue-1798188940308111227-line-clear-score`
- **流程**：gpd-rnd / `spec-driven`（L1 小需求）
- **消费方集合（consumerKinds）**：`["web-ui"]`
- **分级记录**：`deliverables/tiering.md`（L1 / lite；硬触发 none）

## Why

玩家消行后只能从右侧分数面板看到总分变化，棋盘浮字只显示 `SINGLE`/`DOUBLE`/`TRIPLE`/`TETRIS!`，看不到这一次消行实际加了多少分。澄清结论要求保持现有 1/2/3/4 行不同分值与软/硬降奖励，并让消行浮字带上本次得分（如 `TETRIS! +800`）。

## 简化反交底与现状依据

- **本地索引**：ALG-05 判定双索引 HOT。已读 `openspec/specs/index.md`、`openspec/changes/archive/index.md`；命中 `tetris-game` R-04 与 `tetris-line-clear-effects` R-02。持久记忆检索：未配置（无 `.gpd-rnd/rag.yaml`）。
- **澄清**：用户答复 1A2B3A。保持现有消行计分；浮字带本次得分；软降 +1 / 硬降每格 +2 不变。
- **代码锚点**：
  1. `src/constants.js:61-69`：`LINE_CLEAR_SCORES` 为 `{1:100, 2:300, 3:500, 4:800}`；`SOFT_DROP_POINTS = 1`；`HARD_DROP_POINTS = 2`。
  2. `src/engine.js:343-348`：锁定消行后按 `LINE_CLEAR_SCORES[cleared] * this.level` 加分，再累计行数并升级；`combo` 只计数不加分。
  3. `src/engine.js:238-304`：软降成功 +1；硬降按下落格数 × 2 加分。
  4. `src/engine.js:363-367`：锁定结果只回传 `clearedLines` / `clearedRowIndices` / `combo`，不含本次消行得分。
  5. `src/effects.js:127-138` 与 `src/constants.js:114-119`：浮字主标签为 `SINGLE`/`DOUBLE`/`TRIPLE`/`TETRIS!`，Combo ≥ 2 时 `subLabel` 为 `COMBO xN`，不含得分。
  6. `src/main.js:79-101`：`dispatchLockEffects` 把锁定结果传给 `triggerLineClear`，当前未传本次得分。
  7. `tests/engine.test.js`：已覆盖 1–4 行 × 等级计分，以及跨 10 行升级仍按升级前等级计分。
- **支持度**：计分与下落分 **已支持**；浮字展示本次得分 **不支持**（有浮字但无得分）。

## What Changes

- 保持 1/2/3/4 行消行得分公式 `100/300/500/800 × 当前等级`；连击不加分。
- 保持软降每格 +1、硬降每格 +2。
- 消行浮字主标签带上本次消行实际得分，格式与澄清示例一致：`TETRIS! +800`（高等级展示乘过当前等级后的实际得分，例如 2 级 Tetris 为 `TETRIS! +1600`）。
- Combo ≥ 2 时继续显示既有 `COMBO xN` 副标签。
- 锁定结果回传本次消行得分，供浮字展示；特效层不自行重算分数。

## Non-Goals（不在本次范围）

- 不改计分公式、不给 Combo 加分、不改软/硬降分值。
- 不改最高分、排行榜存储键或入榜规则。
- 不改烟花、行高亮、点赞气泡、Game Over 爆炸与音效。
- 不在浮字中展示软降/硬降奖励分。

## Capabilities

### New Capabilities

- （无）

### Modified Capabilities

- `tetris-game`：锁定 R-04 既有计分与下落分，并明确连击不加分、跨级仍按升级前等级计分。
- `tetris-line-clear-effects`：修改 R-02，消行浮字带上本次消行实际得分。

## Impact

- **代码范围**：`src/engine.js`、`src/main.js`、`src/effects.js`、`tests/engine.test.js`、`tests/effects.test.js`。
- **风险与回滚**：纯前端同包改动，无数据模型或外部契约变更，可单提交回滚。
- **handover**：L1 简化反交底；已支持 1 项（计分/下落分），不支持 1 项（浮字带分）。
- **待确认项：无**（澄清 1A2B3A 已关闭计分、浮字带分与下落分）。
