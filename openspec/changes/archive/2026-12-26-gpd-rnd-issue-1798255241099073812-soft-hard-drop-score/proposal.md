# Proposal: 软降/硬降加分保持现状

本轮 propose 重跑重写本文件。

- **工单号**：`issue-1798255241099073812`
- **change-id**：`gpd-rnd-issue-1798255241099073812-soft-hard-drop-score`
- **流程**：gpd-rnd / `spec-driven`（L1 小需求）
- **消费方集合（consumerKinds）**：`["web-ui"]`
- **分级记录**：`deliverables/tiering.md`（L1 / lite；硬触发 none）

## Why

需求标题为「软降/硬降加分」。用户已确认：保持 HelloWorldLF `main` 现状，本次不改计分代码。现网已实现软降每成功下移 1 格 +1、硬降按下落格数 × 2、重力下落不加分、下落分不乘当前等级，右侧 HUD 只刷新总分。本 change 把已确认的验收口径锁定进规格，供后续回归与归档，不引入新计分规则。

## 简化反交底与现状依据

- **本地索引**：已读 `openspec/specs/index.md`、`openspec/changes/archive/index.md`。命中 `tetris-game` R-03/R-04（硬降每格 2 分、软降 +1、重力不加软降分）与归档 `gpd-rnd-issue-1798188940308111227-line-clear-score`（L1，锁定下落分保持不变）。持久记忆检索：未配置（无 `.gpd-rnd/rag.yaml`）。`openspec/memory/memory-current.md` 无下落分改写条目。
- **澄清**：用户书面确认保持 `main` 现状、不改计分代码；验收以现有行为与既有引擎用例为准。
- **代码锚点**：
  1. `src/constants.js:68-69`：`SOFT_DROP_POINTS = 1`，`HARD_DROP_POINTS = 2`。
  2. `src/engine.js:268-294`：`softDrop()` 仅在 `PLAYING` 且成功下移后 `_addScore(SOFT_DROP_POINTS)`；碰撞锁定路径不加软降分。
  3. `src/engine.js:296-321`：`tick()` 成功下移不加分。
  4. `src/engine.js:323-340`：`hardDrop()` 执行 `_addScore(distance * HARD_DROP_POINTS)` 后锁定；非 `PLAYING` 早退 `distance: 0` 且不加分。
  5. `src/engine.js:91-97`：`_addScore` 直接累加，不乘 `level`；消行分在 `src/engine.js:382-384` 另按 `LINE_CLEAR_SCORES[cleared] * this.level` 叠加。
  6. `src/main.js:316`：右侧 HUD 只写 `statScore.textContent = formatNumber(snap.score)`。
  7. `tests/engine.test.js:217-261`：「Ghost Piece 计算准确，硬降落点与 Ghost 一致并按每格 +2 分累计奖励」与「软降每下移 1 格 +1 分，gravity tick 不加软降分」；`tests/engine.test.js:396-399`：2 级硬降消行 `score === distance * 2 + 1600`；`tests/engine.test.js:447-468`：暂停态软降/硬降不改变分数。
- **支持度**：软降 +1、硬降每格 +2、重力不加分、下落分不乘等级、HUD 只刷新总分 **已支持**。本次无缺口实现项。

## What Changes

- 保持软降每成功下移 1 格总分 +1。
- 保持硬降下落 N 格总分 +2N。
- 保持重力 `tick()` 下落不加下落分。
- 保持下落分不随当前等级变化。
- 保持软降/硬降触发锁定时，若消行，消行分仍按 `100/300/500/800 × 当前等级` 叠加。
- 保持右侧 HUD 只刷新总分。
- 规格 delta 补齐澄清假设：软降碰撞锁定未下移不加软降分；硬降距离 0 不加硬降分；暂停、结束、待开始状态下软降/硬降不加分。
- **不改** `src/` 计分实现与既有单测断言。

## Non-Goals（不在本次范围）

- 不改每格分值、不让重力下落加分、不把下落分乘等级。
- 不改消行计分（100/300/500/800 × 等级）、等级、音效、特效或 HUD 布局。
- 不改最高分、排行榜存储键或入榜规则。
- 不在浮字中展示软降/硬降奖励分。

## Capabilities

### New Capabilities

- （无）

### Modified Capabilities

- `tetris-game`：锁定 R-04 既有下落计分与消行叠加规则，并补齐碰撞锁定、距离 0、非进行中状态不加分及 HUD 只刷新总分的验收场景。

## Impact

- **代码范围**：本次无需提交计分代码变更。验证范围：`src/engine.js`、`src/constants.js`、`src/main.js`、`tests/engine.test.js`（只读回归）。
- **风险与回滚**：确认范围无源码改动；若后续误改计分，可用 git 回退，无持久化 schema 变化。
- **handover**：L1 简化反交底；已支持 5 项（软降 +1、硬降 +2N、重力不加分、下落分不乘等级、HUD 只刷新总分），不支持 0 项。
- **待确认项：无**（澄清已关闭保持现状、不改计分代码）。
- **拆分建议**：未触发（单能力、单仓、预估切片 ≤ 4）。
