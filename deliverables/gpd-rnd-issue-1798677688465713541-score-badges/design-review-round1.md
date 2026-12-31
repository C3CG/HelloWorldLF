> **P0**: 0 | **P1**: 1 | **P2**: 1
> **mode**: L1-lite
> **reviewed-files**: proposal.md=e86107d013a5f53b6c2c23ad8c6061c018e38a49666ce826e837e5a7fc385471 | design.md=f4ce0e06a377004857ab54e2a7c75254fb0e34fd223554aa8478daf5b67834d1 | specs/tetris-game/spec.md=84bd10e42170b0961621116195a3d2b72d9ef1b5dd494d85cc559c49aefbae14 | specs/tetris-score-badges/spec.md=0bd5ba76d1a3c6d2e2042f9cf72f0a5b86975daea9f324a03004d0b38552be6f | tasks.md=3f57611546f12290c66cea6dca83bb0a2bb61c4b9cdbff8ac780e088952dde42

# 设计评审 round1（L1-lite）

- change：`gpd-rnd-issue-1798677688465713541-score-badges`
- 分级：`gpd-rnd prd-tier --read --json --prd gpd-rnd-issue-1798677688465713541 --target /workspace/HelloWorldLF` → exit 0，L1（人工路由）
- 评级：**通过**（P0=0；P1/P2 入承接清单，不阻断 Apply）

## 证据命令

| 命令 | 退出码 |
|---|---|
| `gpd-rnd prd-tier --read --json --prd gpd-rnd-issue-1798677688465713541 --target /workspace/HelloWorldLF` | 0 |
| `openspec validate "gpd-rnd-issue-1798677688465713541-score-badges" --strict`（cwd=`HelloWorldLF`） | 0 |
| `gpd-rnd check-lite-change --change "gpd-rnd-issue-1798677688465713541-score-badges" --target .` | 0 |
| `sha256sum` 上述 5 个被审文件（评审开始与写盘前各一次，哈希一致） | 0 |

## L1 必查 6 项

1. **R/AC 覆盖**：锁定 PRD `R-01`～`R-05`、`AC-01`～`AC-07` 均有 spec 场景与 task 落点。`tetris-score-badges` 覆盖派生/兑换/本局清零/HUD；`tetris-game` MODIFIED `R-04`/`R-06` 允许 HUD 刷新徽章且不改计分与最高分。`T1`～`T4` 覆盖实现与 `npm test`；design Verification 另有人工 Accept。
2. **唯一口径**：累计⭐=`floor(score/100)`，🌙=`floor(累计⭐/10)`，剩余⭐=`累计⭐ % 10`。design 真值表 0/99/100/200/300/1000/1100/2000 与公式、INV-01～INV-05、spec 场景一致。暂停不改 `score`（`tests/engine.test.js` 暂停用例断言 `duringPause.score === beforePause.score`）；`start`/`restart` 将 `score` 置 0（`src/engine.js:101`、`140-142`）；Game Over 只改 `status`（`src/engine.js:369`、`395`），不归零分数。
3. **AC→spec/task 无死链**：design 验收映射表引用的 `T1`～`T4` 与两份 spec 能力名均存在。
4. **数据来源可执行**：徽章只读既有 `getSnapshot().score`（`src/engine.js:439`）；`syncUi` 已每帧读取 snapshot（`src/main.js:314-340`）；最高分仍走 `loadHighScore`/`saveHighScore`（`src/storage.js:24-63`）。非法 `score` 按 0 派生，避免 HUD `NaN`。无新 Host/外部接口。
5. **未决假设**：PRD 第 8 节「待确认项：无」；第 7 节派生公式已被 proposal/design/spec 采纳，未把未确认项写成已决定的新产品规则。
6. **硬触发**：单页 HUD 只读卡片，无公共契约变更、无新 Host 集成；维持 L1，不建议升 L2。

代码锚点抽核：`src/engine.js:51` 初始化 `score=0`；`_addScore` 为软降/硬降/消行共用入口（`282`/`337`/`384`）；HUD 现为四张卡（`index.html:63-79`）；`.card` 样式在 `styles.css:377-401`。与 design Context 一致。

## 缺陷

### P1-01 HUD 展示文案两套写法，人工验收可能按字面误判

| 位置 | 判据 | 缺陷 | 修复方向 |
|---|---|---|---|
| `design.md` D-03 与 Verification；`tasks.md` T2；PRD `AC-01`/`AC-04`；`specs/tetris-score-badges/spec.md` R-04 | L1 必查②唯一口径；验收须可判定 | 计数规则唯一，但 HUD 字符串不唯一：D-03/Verification 固定 `{剩余⭐} ⭐ · {🌙} 🌙`（例 `0 ⭐ · 0 🌙`）；T2 与 PRD AC 写「0 个 ⭐、0 个 🌙」。实现与人工 Accept 可能各执一种字面，造成 AC-01/AC-04 通过口径争议。 | 在 design/tasks 写明：AC 只验收剩余⭐与🌙的数量；HUD 展示字符串以 D-03 为准，或改成与 AC 同一句式。 |

### P2-01 AC-04 映射未列出 HUD 任务 T3

| 位置 | 判据 | 缺陷 | 修复方向 |
|---|---|---|---|
| `design.md` 验收映射表 AC-04 行 | L1 必查① AC 须有可执行落点 | AC-04 要求「HUD 立刻变为」兑换结果，映射只列 T1 T4；T3 才把派生结果写入 HUD。T3 验收「分数变化后 HUD 与派生一致」可覆盖，但表内漏列会让 Apply 只跑派生单测。 | AC-04 映射补上 T3，或在 T4/人工 Accept 写明须核对 HUD 在 1000/1100/2000 的展示。 |

## 结论

P0=0，L1-lite 放行。P1-01、P2-01 记入 `deliverables/carry-over-list.md`，不阻断 Apply。本节点未改 proposal/design/specs/tasks/源码。
