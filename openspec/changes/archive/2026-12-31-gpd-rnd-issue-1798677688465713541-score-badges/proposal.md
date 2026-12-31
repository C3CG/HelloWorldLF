# Proposal: 本局积分徽章

- **工单号**：`issue-1798677688465713541`
- **change-id**：`gpd-rnd-issue-1798677688465713541-score-badges`
- **流程**：gpd-rnd / `spec-driven`（L1 小需求）
- **PRD**：`openspec/prds/gpd-rnd-issue-1798677688465713541/prd.md`（状态：已锁定；来源类型：平台澄清结论）
- **分级**：L1（来源：PRD 第 9 节，人工路由）
- **消费方集合（consumerKinds）**：`["web-ui"]`

## Why

右侧 HUD 目前只展示本局分数、最高分、等级与消行，玩家看不到按本局分数发放的 ⭐ / 🌙 徽章。锁定 PRD 要求按本局 `TetrisEngine.score` 派生徽章并在 HUD 实时展示（引用 PRD `R-01`～`R-05`、`AC-01`～`AC-07`）。

## 简化需求分析与现状依据

- **本地索引**：已读 `openspec/specs/index.md`、`openspec/changes/archive/index.md`。命中 `tetris-game` R-04（计分与「HUD 只刷新总分」）与 R-06（右侧 HUD 与最高分持久化）。归档命中消行计分、软硬降计分、本地排行榜；无徽章能力。持久记忆检索：未配置（无 `.gpd-rnd/rag.yaml`）。
- **代码锚点**：
  1. `src/engine.js:51`、`src/engine.js:91-97`：本局分数由 `TetrisEngine.score` / `_addScore` 维护；软降、硬降、消行均走同一加分入口。
  2. `src/engine.js:99-112`、`src/engine.js:140-142`：`start` / `restart` 将 `score` 归零。
  3. `src/engine.js:411-444`：`getSnapshot()` 暴露 `score`，不含徽章字段。
  4. `src/main.js:146-149`、`src/main.js:314-340`：`syncUi` 把 snapshot 的分数/最高分/等级/消行写入 HUD；最高分升高时 `saveHighScore`。
  5. `index.html:63-79`：右侧 `.stat-grid` 仅有分数、最高分、等级、消行四张 `.card`。
  6. `src/storage.js:24-63`：最高分使用独立 `localStorage` 读写；代码中无徽章键。
- **支持度**：本局计分与 HUD 刷新 **已支持**；按整百分发放 ⭐、满十兑 🌙、徽章卡片 **不支持**。
- **映射**：PRD `R-01`/`R-02`/`AC-02`～`AC-05` → 徽章派生；`R-03`/`AC-01`/`AC-06`/`AC-07` → 本局生命周期与最高分回归；`R-04`/`R-05` → HUD 卡片与 `syncUi`。

## What Changes

- 由本局 `score` 派生徽章：累计 ⭐ = `floor(score/100)`，🌙 = `floor(累计⭐/10)`，剩余 ⭐ = `累计⭐ % 10`（引用 PRD 第 7 节假设与 `R-01`/`R-02`）。
- 一次加分跨过多个整百时按跨过次数一次发放多个 ⭐；满 10 个 ⭐ 立刻兑 1 个 🌙，可多次兑换（`AC-03`/`AC-04`）。
- 右侧 HUD 在现有分数/最高分/等级/消行附近新增「徽章」`.card`，待开始、进行中、暂停、已结束均显示剩余 ⭐ 与 🌙 数量（`R-04`/`R-05`）。HUD 字符串采用 design D-03 的 `{剩余⭐} ⭐ · {🌙} 🌙`；PRD AC 中的「N 个 ⭐、M 个 🌙」只验收数量。
- 开局、重开、刷新后徽章随 `score=0` 清零；不写入 `localStorage`（`R-03`/`AC-01`/`AC-06`）。
- 保持现有计分公式与最高分持久化（`AC-07`）。

## Non-Goals

引用 PRD 第 4 节：Game Over 结算区展示徽章、跨局累计或持久化、按历史最高分发奖、徽章音效/特效、改动现有计分公式或最高分逻辑。

## Capabilities

### New Capabilities

- `tetris-score-badges`：本局积分徽章派生、满十兑换、HUD 展示与不持久化。

### Modified Capabilities

- `tetris-game`：R-04 在保持「不单独展示下落分明细」的同时允许 HUD 刷新本局徽章；R-06 右侧 HUD 增加「徽章」卡片。

## Impact

- **代码范围（规划，本节点不改业务代码）**：`index.html`、`src/main.js`、可选纯函数模块、`styles.css`（跟随 `.card`）、对应单测。
- **风险与回滚**：纯前端同包改动，无存储键变更，可单提交回滚。
- **handover**：L1 简化需求分析；已支持 1 项（计分/HUD 刷新），不支持 1 项（徽章派生与展示）。
- **待确认项：无**（PRD 第 8 节已闭环）。本轮重跑已统一 HUD 展示句式与 AC 数量口径，并补上 AC-04 → T3 映射。
- **拆分建议**：未触发（单能力域、单页、预估切片 ≤ 5）。
