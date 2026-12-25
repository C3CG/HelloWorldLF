# Dev Log: gpd-rnd-issue-1798188940308111227-line-clear-score

## 成本观测

未采集（source unavailable）。本节点无 Host/插件适配器 usage，不估算、不写 0。

| 序号 | 阶段 | 角色 | 目的 | credits | tokens | toolUses | 返回体字符 |
|---|---|---|---|---|---|---|---|
| 1 | DEV | 全栈工程师 | L1 实现消行得分浮字 | — | — | — | — |

## 入口门禁复核

1. `openspec validate "gpd-rnd-issue-1798188940308111227-line-clear-score" --strict` → exit `0`（`Change 'gpd-rnd-issue-1798188940308111227-line-clear-score' is valid`）
2. `gpd-rnd check-lite-change --change "gpd-rnd-issue-1798188940308111227-line-clear-score" --target .` → exit `0`（`check-lite-change: PASS (error=0 warn=0 info=1)`）
3. `deliverables/design-review-round1.md` → `P0: 0 | P1: 1 | P2: 2`，`mode: L1-lite`
4. Clarify：proposal/specs/design 无未关闭开放项；`gpd-rnd ambiguity --paths proposal.md specs/**` → exit `0`。`gate-run --stage ambiguity` 对 `design-review-round1.md` 检查表「未决问题/假设已明示或关闭 | 通过」误报 open-item，属评审工件假阳性，不阻断 Apply。
5. 硬触发：tiering 为 `none`，同包前端协作，维持 L1。
6. `gpd-rnd sync-spec --target .` → exit `1`：`openspec/guides/flow-guides/gpd-rnd-agent-flow.md` 与模板漂移。与本 change 源码无关，未执行 `--write`，记 WARN。

基线：`HEAD=3c6f8430acfc8e6cf987c9134ad4ebae87332f52`；工作区仅有本 change 的 OpenSpec 工件（A）与后续源码/测试改动。

## 红灯 → 绿灯记录

### 1. 红灯基线（先写/改单测，未改实现）

- **命令**：`node --test tests/engine.test.js tests/effects.test.js`
- **退出码**：`1`
- **摘要**：`# tests 37 / # pass 29 / # fail 8`
- **关键失败行**：
  - `tests/engine.test.js:294` `undefined !== 100`（锁定结果无 `lineClearScore`）
  - `tests/engine.test.js:321` `undefined !== 800`
  - `tests/effects.test.js:135` `assert.ok(textOps.some((o) => o.text === 'TETRIS! +800'))` 为 false
  - `tests/effects.test.js:352` `assert.ok(texts.includes('TETRIS! +1600'))` 为 false

### 2. 绿灯验证（最小实现后）

- **语法检查**：`node --check src/engine.js && node --check src/effects.js && node --check src/main.js && node --check tests/engine.test.js && node --check tests/effects.test.js` → exit `0`
- **同一目标测试**：`node --test tests/engine.test.js tests/effects.test.js` → exit `0`（`# tests 37 / # pass 37 / # fail 0`）
- **仓库测试**：`npm test` → exit `0`（`# tests 60 / # suites 22 / # pass 60 / # fail 0`）

## 变更文件与实现摘要

- `src/engine.js`（T1 / D-01 / INV-01～03）：`_lockAndAdvance` 在加分当时计算 `lineClearScore = LINE_CLEAR_SCORES[cleared] * 消行时等级` 并回传；未消行、未锁定、早退 Game Over 返回 `0`。未改 `LINE_CLEAR_SCORES`、软/硬降分值，Combo 仍不加分。
- `src/effects.js`（T2 / D-02）：`triggerLineClear` 接收 `lineClearScore`；正整数时主标签为 `等级文案 +得分`（如 `TETRIS! +800`）；缺失或非正整数回退不含 `+N` 的等级文案。Combo ≥ 2 仍绘制 `COMBO xN`。特效层不重算分数。
- `src/main.js`（T3 / D-03）：`dispatchLockEffects` 透传 `res.lineClearScore`；进入 GAMEOVER 仍走爆炸分支、不展示消行浮字。
- `tests/engine.test.js` / `tests/effects.test.js`：覆盖 1 级 100/300/500/800、`lines=8` 仍得 800、2 级 200/600/1000/1600、连击不加分、硬降奖励不计入 `lineClearScore`、早退为 0、浮字 `TETRIS! +800`/`+1600`、reduced-motion 仍带分、dispatch 透传。关闭承接清单 DR-L1-01/02/03 的任务级断言缺口。

## 已知限制

- 浮字视觉以 Node Mock Canvas `fillText` 断言验证；真机浏览器「1 级消 4 行可见 `TETRIS! +800`」留给人工 Accept。
- 未勾选 `tasks.md`，未自评 PASS；待独立 CR/TE。
- `sync-spec` 宿主指南漂移为既有 WARN，未改范围外文件。
