> **P0**: 0 | **P1**: 1 | **P2**: 2
> **mode**: L1-lite
> **reviewed-files**: proposal.md=d050fc4b2891b1544d8bace2b277cab7eef560d727e95fc9807c196681f7159b | design.md=e8e44388eed322b5b6a7557c97649a0f7774b53600681759b72726d56ed0afbc | specs/tetris-game/spec.md=bd1dd5a7a70483838e790663bb06382d03ba42f0ff47d4c812e1cd7a4b20c1cc | specs/tetris-line-clear-effects/spec.md=1af295735675e40a055945be4b23c70028525798448d7292427e5f834a92b70c | tasks.md=ce42669ed3ef8c9aec57e5863fc8ddadd0706529adf256daf2c40e2317e07439
> **评级**: 通过（P0=0；P1/P2 入承接清单，不阻断 Apply）

# Design Review Round 1 — L1 轻审

- **change-id**: `gpd-rnd-issue-1798188940308111227-line-clear-score`
- **工单**: `issue-1798188940308111227`
- **模式**: 首轮全量 L1-lite（独立上下文，只读白名单 + design 引用的代码锚点）
- **未读**: 既有 `design-review-round*.md` / `review-loop.md` 结论；未改 proposal/design/specs/tasks/源码

## 基线哈希

开始与结束对同一组文件实跑 `sha256sum`，结果一致：

| 文件 | sha256 |
|---|---|
| proposal.md | `d050fc4b2891b1544d8bace2b277cab7eef560d727e95fc9807c196681f7159b` |
| design.md | `e8e44388eed322b5b6a7557c97649a0f7774b53600681759b72726d56ed0afbc` |
| specs/tetris-game/spec.md | `bd1dd5a7a70483838e790663bb06382d03ba42f0ff47d4c812e1cd7a4b20c1cc` |
| specs/tetris-line-clear-effects/spec.md | `1af295735675e40a055945be4b23c70028525798448d7292427e5f834a92b70c` |
| tasks.md | `ce42669ed3ef8c9aec57e5863fc8ddadd0706529adf256daf2c40e2317e07439` |
| deliverables/tiering.md | `b743c2bef9844fa919aac76d164bb76afcf21d5c15b76c9cb15a048ed250a26d` |

## 必查 6 项

| # | 检查项 | 结论 | 证据摘要 |
|---|---|---|---|
| ① | 需求点与 AC 均有 spec 场景与 task/人工 Accept 落点 | 通过（AC-04 任务验收条目偏窄，见 P1） | 澄清 1A2B3A 三点分别落到 tetris-game R-04 四场景、tetris-line-clear-effects R-02 三场景；AC-01～AC-05 均映射到 T1～T4；人工 Accept 写明 1 级 Tetris 浮字 `TETRIS! +800`。 |
| ② | design 内条件/状态/派发只有一套口径 | 通过 | 计分唯一来源为引擎 `lineClearScore`（INV-01）；浮字主标签 `等级文案 +得分`（D-02）；GAMEOVER 仍走爆炸、不展示消行浮字（Context + T3）；未消行不生成浮字（INV-04）；Combo 只影响 `COMBO xN`（INV-03）。失败回退仅用于缺字段，生产路径必须传正整数。 |
| ③ | AC → spec/task 无死链 | 通过 | AC 表引用的 R-04 / R-02 与 T1 T2 T3 T4 均存在于本 change 的 delta spec 与 tasks.md。 |
| ④ | 外部数据来源可执行；缺失有安全降级 | 通过 | 无 Host/HTTP/跨包契约。得分来自同包 `TetrisEngine._lockAndAdvance`。`lineClearScore` 缺失或非正整数时主标签回退为不含 `+N` 的等级文案，避免 `+undefined`。 |
| ⑤ | 未决问题/假设已明示或关闭 | 通过 | proposal 写明开放问题为无；澄清 1A2B3A 已锁定计分、浮字带分、软/硬降分。高等级展示实际得分（2 级 Tetris `+1600`）已写入 proposal/spec。 |
| ⑥ | 硬触发（公共契约/新 Host 集成等） | 通过，维持 L1 | tiering 硬触发 `none`。`triggerLineClear` / 锁定返回值为仓内模块协作，无对外面板或 HTTP 载荷。不建议升 L2。 |

## 代码锚点核对（design/proposal 引用）

| 锚点 | 核对结果 |
|---|---|
| `src/constants.js:61-69` | `LINE_CLEAR_SCORES` `{1:100,2:300,3:500,4:800}`；`SOFT_DROP_POINTS=1`；`HARD_DROP_POINTS=2` |
| `src/engine.js:343-348` | 消行后 `combo += 1`，`_addScore(basePoints * this.level)`，再累行升级；combo 不加分 |
| `src/engine.js:251` / `:302` | 软降成功 `+1`；硬降 `distance * HARD_DROP_POINTS` 后锁定 |
| `src/engine.js:363-367` | 锁定返回仅 `clearedLines` / `clearedRowIndices` / `combo` |
| `src/engine.js:238-304` | `softDrop`/`tick`/`hardDrop` 锁定路径展开 `lockResult`；非 PLAYING 早退目前无 `lineClearScore`（D-03/T1 要求补 `0`） |
| `src/effects.js:127-138` | 主标签现为 `EFFECT_LINE_CLEAR_LABELS[tierKey]`，Combo≥2 时 `subLabel=COMBO xN` |
| `src/main.js:79-101` | GAMEOVER 优先爆炸并 return；消行时 `triggerLineClear` 未传得分 |
| `src/main.js:86-93` | 进入 GAMEOVER 不展示消行浮字，与 design「保持现状」一致 |
| `tests/effects.test.js:130` | 现断言 `fillText` 文本等于 `TETRIS!`，与 design 风险项一致 |

起始等级为 1（`src/engine.js:53`），故 1 级 Tetris `+800`、2 级 `+1600` 与现网公式一致。

## 缺陷

| 编号 | 等级 | 位置 | 判据 | 缺陷 | 修复方向 |
|---|---|---|---|---|---|
| DR-L1-01 | P1 | `tasks.md` T1/T3 验收；对照 `design.md` AC-04 与 `specs/tetris-line-clear-effects/spec.md`「浮字得分随等级变化且不含下落奖励」 | L1-① / 可验证性 | AC-04 要求 2 级 Tetris 浮字为 `TETRIS! +1600`，且硬降格数奖励不计入浮字得分。T1 验收只写了 1 级 `lineClearScore === 800`、`lines=8` 仍得 800、软/硬降回归；T3 只写透传字段。按当前任务验收，实现后仍可能只测 `+800`，AC-04 的等级乘数与硬降隔离缺少任务级断言。 | Apply 时在 T1 增补：等级 2 消 4 行 `lineClearScore === 1600`；硬降后消 4 行时 `lineClearScore` 仍等于 `800 × 消行时等级`，`score` 增量可含硬降分。T2/T3 或 effects 用例断言浮字为 `TETRIS! +1600` 且文本不含硬降分。 |
| DR-L1-02 | P2 | `proposal.md` 代码锚点第 7 条；`tests/engine.test.js:265-298` | 证据精度 | 提案写「已覆盖 1–4 行 × 等级计分」。该用例标题含「× 当前等级」，但四档断言均在默认 1 级，期望值为 100/300/500/800。等级乘数目前主要靠 `src/engine.js:346` 与跨 10 行仍得 800 的用例支撑。 | 不改本轮范围。T1 补 `lineClearScore` 时顺手加一条 `engine.level = 2` 的计分/回传断言即可。 |
| DR-L1-03 | P2 | `design.md` INV-05；`tasks.md` T2 验收；`tests/effects.test.js:216-228` | L1-① 落点完整度 | INV-05 要求 `prefers-reduced-motion` 仍保留浮字且带本次得分。T2 标题挂了 INV-05，验收条目未写 reduced-motion 下 `fillText` 含 `+N`。现有 reduced-motion 用例只断言 `textCount === 1`。 | T2 补一条：`reducedMotion: true` 且传入 `lineClearScore: 800` 时仍绘制 `TETRIS! +800`。 |

无 P0。语义口径、回滚（纯前端单提交）、失败回退与硬触发均足以进入 Apply。P1/P2 不阻断。

## 命令证据

| 命令 | 退出码 | 摘要 |
|---|---|---|
| `sha256sum proposal.md design.md specs/tetris-game/spec.md specs/tetris-line-clear-effects/spec.md tasks.md deliverables/tiering.md`（评审开始，change 根） | 0 | 见上表 |
| `gpd-rnd check-lite-change --change "gpd-rnd-issue-1798188940308111227-line-clear-score" --target .` | 0 | `PASS (error=0 warn=0 info=1)` |
| `openspec validate "gpd-rnd-issue-1798188940308111227-line-clear-score" --strict` | 0 | Change valid |
| 同上 `sha256sum`（评审结束） | 0 | 与开始哈希一致，无 `BASELINE_DRIFT` |

## 结论

L1-lite 通过。P0=0，P1=1，P2=2。Apply 须关闭 DR-L1-01 的任务级断言；DR-L1-02/03 可随实现一并补上。
