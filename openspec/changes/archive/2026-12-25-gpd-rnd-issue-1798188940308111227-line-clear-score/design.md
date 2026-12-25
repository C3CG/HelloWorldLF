# Design: 消行得分与浮字展示本次得分

本轮 propose 重跑重写本文件。

## Context

- 计分已落地：`src/constants.js:61-69`，`src/engine.js:343-348` 按升级前 `this.level` 加 `LINE_CLEAR_SCORES[cleared] * level`；combo 只在 `src/engine.js:344` 递增。
- 软/硬降：`src/engine.js:251` 软降 +1；`src/engine.js:302` 硬降 `distance * 2`。
- 锁定返回值：`src/engine.js:363-367` 仅 `clearedLines` / `clearedRowIndices` / `combo`。
- 浮字：`src/effects.js:127-138` 主标签取 `EFFECT_LINE_CLEAR_LABELS[tierKey]`；渲染绘制该主标签。
- 派发：`src/main.js:95-100` 未传本次得分。进入 `GAMEOVER` 时 `src/main.js:86-93` 走爆炸分支，不展示消行浮字（保持现状）。
- 无跨模块消费者。无交互矩阵：无新增页面操作，仅改既有消行浮字文案。无实时推送。

## Goals / Non-Goals

- Goals：计分与下落分保持现状；浮字展示本次消行实际得分。
- Non-Goals：见 proposal.md。特效层不重算分数。

## Decisions

- **D-01 计分公式不改，引擎作为得分唯一来源**  
  保持 `LINE_CLEAR_SCORES` 与 `basePoints * this.level`。`_lockAndAdvance` 在加分当时计算 `lineClearScore`（未消行为 `0`），写入锁定返回值。  
  被否备选：特效层用 `clearedLines` 与当前等级重算。否因：锁定后可能已升级，且硬降会先加下落分，重算或用总分差分都会把下落分算进浮字。

- **D-02 浮字主标签改为 `等级文案 +得分`**  
  `triggerLineClear` 增加可选入参 `lineClearScore`。当其为正整数时，主标签为 `` `${EFFECT_LINE_CLEAR_LABELS[tierKey]} +${lineClearScore}` ``，与澄清示例 `TETRIS! +800` 一致。Combo ≥ 2 仍用既有 `subLabel = COMBO xN`。  
  被否备选：得分放到副标签。否因：澄清示例把得分写在主标签同一行。

- **D-03 同包透传，不改对外契约**  
  `dispatchLockEffects` 把 `res.lineClearScore` 传给 `triggerLineClear`。`softDrop` / `hardDrop` / `tick` 通过展开 `lockResult` 自动带上该字段。早退路径补 `lineClearScore: 0`。  
  被否备选：UI 用锁定前后 `engine.score` 差分。否因：硬降差分含下落分。

## 接口与状态

| 字段 | 类型 | 含义 | 消费者 |
|---|---|---|---|
| `lineClearScore` | 非负整数 | 本次消行实际入账分；未消行为 0 | `dispatchLockEffects` → 浮字 |

不变量：

- **INV-01**：`lineClearScore === (clearedLines > 0 ? LINE_CLEAR_SCORES[clearedLines] * 消行时等级 : 0)`。
- **INV-02**：浮字得分不含软降/硬降分。
- **INV-03**：Combo 只影响烟花增强与 `COMBO xN`，不影响 `lineClearScore`。
- **INV-04**：未消行不生成消行浮字。
- **INV-05**：`prefers-reduced-motion` 仍保留浮字，且浮字仍带本次得分。

失败策略：`clearedLines` 非法时特效早退（现状）；`lineClearScore` 缺失或非正整数时主标签回退为不含 `+N` 的等级文案，避免画出 `+undefined`。生产路径必须传入引擎给出的正整数。

## 验收映射

| AC | Spec | Task | 验证 |
|---|---|---|---|
| AC-01 1/2/3/4 行按 100/300/500/800 × 当前等级计分，连击不加分 | tetris-game R-04 | T1 T4 | `node --test tests/engine.test.js` |
| AC-02 软降 +1、硬降每格 +2 不变 | tetris-game R-04 | T1 T4 | `node --test tests/engine.test.js` |
| AC-03 浮字主标签含本次得分，如 `TETRIS! +800` | tetris-line-clear-effects R-02 | T2 T3 T4 | `node --test tests/effects.test.js` |
| AC-04 2 级 Tetris 浮字为 `TETRIS! +1600`，硬降奖励不计入浮字 | tetris-line-clear-effects R-02 | T1 T3 T4 | 引擎返回 `lineClearScore` + 浮字断言 |
| AC-05 Combo ≥ 2 仍显示 `COMBO xN` | tetris-line-clear-effects R-02 | T2 T4 | 既有 Combo 浮字用例保持通过 |

## Risks & Rollback

- 风险：既有测试断言 `fillText` 文本等于 `TETRIS!`。→ 实现时同步改测试为 `TETRIS! +800`（或按传入得分）。
- 风险：跨 10 行升级后若误用新等级展示。→ INV-01 要求使用消行时等级，单测覆盖 `lines=8` 消 4 行仍得 800。
- 回滚：回退上述源码与测试即可，无持久化副作用。

## Verification

- `npm test`（仓库根）退出码 0。
- 人工 Accept：1 级消 4 行时棋盘浮字可见 `TETRIS! +800`。
