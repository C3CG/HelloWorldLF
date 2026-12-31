> **P0**: 0 | **P1**: 0 | **P2**: 2
> **mode**: L1-lite
> **reviewed-files**: proposal.md=93f7eb28cf8408e50d9c792e6f734bb9d2c1d0bd7121fd3cac83cf06828cb159 | design.md=5abf7c4e3289aa0592856b2013c4e9c101db2396ed75ca4be4317faeaa65fff0 | specs/tetris-score-badges/spec.md=2cd5bf1e9c74404c6da690a1191d72603e4a748025b0189719fd378af7e3c3f1 | specs/tetris-game/spec.md=7c0842599d0b1a21f8bc7d8c6e41a08787a1613f588713e3e227acf2f051e97d | tasks.md=9adf16cdae00ac1bad7b29603f030285cd7558dd79dd0b29014266f9372171f2

# 设计评审 round3（L1-lite 独立轻审）

- change：`gpd-rnd-issue-1798677688465713541-score-badges`
- 分级：L1（`gpd-rnd prd-tier --read --json --prd gpd-rnd-issue-1798677688465713541 --target .` 退出码 0；入口 PRD 第 9 节人工路由）
- 模式：单轮 L1-lite；未读旧 `design-review-round*.md`；未改被审产物
- 结论：**通过**（P0=0；P2 记入承接清单，不阻断 Apply）

## 必查 6 项

1. **R/AC 覆盖**：PRD `R-01`～`R-05`、`AC-01`～`AC-07` 均有 spec 场景。`tetris-score-badges` 覆盖派生、满十兑换、本局生命周期、HUD；`tetris-game` 修订 R-04/R-06 以允许徽章刷新且不改计分/最高分。tasks `T1`～`T4` 覆盖纯函数、HUD 卡片、`syncUi`、测试。
2. **状态/判定唯一口径**：徽章只由本局 `score` 派生：累计⭐=`floor(score/100)`，🌙=`floor(累计⭐/10)`，剩余⭐=`累计⭐ % 10`。design 真值表与 INV-01～INV-05、spec R-01/R-02 一致；暂停/继续/Game Over 不改 `score`，开局/重开/刷新随 `score=0` 清零。
3. **AC→spec/task 无死链**：design 验收映射表引用的 `T1`～`T4` 与两份 delta spec 均存在。
4. **外部数据来源可执行**：徽章输入为既有 `TetrisEngine.score` / `getSnapshot().score`；最高分仍走 `loadHighScore`/`saveHighScore`。无新 Host/接口。非法 `score` 按 0 派生。
5. **未决假设**：PRD 第 8 节待确认项为无；「每满 100 分发 1 ⭐」与 HUD 句式 `{剩余⭐} ⭐ · {🌙} 🌙` 已在 PRD 假设与 D-03 明示，AC 按数量验收。
6. **硬触发**：单页 HUD 只读派生，无公共契约、无新 Host 集成、无存储键变更；维持 L1，不建议升 L2。

## 代码锚点（只读核对）

- `src/engine.js:51` `this.score = 0`；`91-97` `_addScore`；`99-112`/`140-142` 开局与重开归零；`411-444` `getSnapshot()` 含 `score`、无徽章字段。
- `src/main.js:146-149` 绑定分数/最高分/等级/消行；`314-340` `syncUi` 刷新四卡并在最高分升高时 `saveHighScore`。
- `index.html:63-79` `.stat-grid` 仅四张统计卡。
- `src/storage.js:24-63` 最高分 `localStorage` 读写；无徽章键。
- `styles.css:377-401` 已有 `.card` / `.card-label` / `.card-value`。

## 缺陷

### P2-01 AC-06 暂停/刷新验收落点偏弱

| 列 | 内容 |
|---|---|
| 位置 | `tasks.md` T3 验收条；`design.md` Verification 人工 Accept |
| 判据 | L1-lite ①：AC 须有可执行的 task/人工 Accept 落点 |
| 缺陷 | `AC-06` 的暂停/继续/Game Over 仍显示、刷新后清零，已有 spec 场景与 T3 正文，但 T3 验收条与 design 人工 Accept 清单未写出这两步。Apply 可能只测重开与分数档。 |
| 修复方向 | 在 T3 验收或 design 人工 Accept 补上：暂停/继续/Game Over 后 HUD 仍为本局 ⭐/🌙；刷新后回到 `0 ⭐ · 0 🌙` 且最高分保留。 |

### P2-02 人工 Accept 未列 AC-02/AC-03 分数档

| 列 | 内容 |
|---|---|
| 位置 | `design.md` Verification 人工 Accept |
| 判据 | L1-lite ①：AC 验证落点应可逐条执行 |
| 缺陷 | 人工 Accept 只列开局、100、1000/1100/2000。`AC-02` 的 99/200 与 `AC-03` 的一次 0→300 仅落在 T1 单测，HUD 人工路径未点名。数量口径已在 D-03 对齐，不构成语义矛盾。 |
| 修复方向 | 人工 Accept 补 99→`0 ⭐ · 0 🌙`、200→`2 ⭐ · 0 🌙`、一次加到 300→`3 ⭐ · 0 🌙`。 |

## 证据命令

- `gpd-rnd prd-tier --read --json --prd gpd-rnd-issue-1798677688465713541 --target .` → 退出码 0，tier=L1
- `gpd-rnd check-lite-change --change gpd-rnd-issue-1798677688465713541-score-badges --target . --json` → 退出码 0
- `openspec validate gpd-rnd-issue-1798677688465713541-score-badges --strict` → 退出码 0
- 开始/结束 `sha256sum` 五份被审文件哈希一致（见 `reviewed-files`）

## Verdict

通过。P0=0，P1=0，P2=2。L1-lite。可进入 Apply；P2 不阻断。
