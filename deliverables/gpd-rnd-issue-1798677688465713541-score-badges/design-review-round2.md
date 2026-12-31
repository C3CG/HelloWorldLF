> **P0**: 0 | **P1**: 0 | **P2**: 0
> **mode**: L1-lite
> **reviewed-files**: proposal.md=93f7eb28cf8408e50d9c792e6f734bb9d2c1d0bd7121fd3cac83cf06828cb159 | design.md=5abf7c4e3289aa0592856b2013c4e9c101db2396ed75ca4be4317faeaa65fff0 | specs/tetris-game/spec.md=7c0842599d0b1a21f8bc7d8c6e41a08787a1613f588713e3e227acf2f051e97d | specs/tetris-score-badges/spec.md=2cd5bf1e9c74404c6da690a1191d72603e4a748025b0189719fd378af7e3c3f1 | tasks.md=9adf16cdae00ac1bad7b29603f030285cd7558dd79dd0b29014266f9372171f2

# L1 轻审 round2：本局积分徽章

- change-id：`gpd-rnd-issue-1798677688465713541-score-badges`
- 分级：L1（`gpd-rnd prd-tier --read --json --prd gpd-rnd-issue-1798677688465713541 --target /workspace/HelloWorldLF` exit 0；PRD 第 9 节人工路由）
- 模式：独立 L1-lite；未读旧评审全文；未改被审产物
- 评级：**通过**（P0=0 放行；本轮无 P1/P2）

## 证据命令

| 命令 | 退出码 |
|---|---|
| `gpd-rnd prd-tier --read --json --prd gpd-rnd-issue-1798677688465713541 --target /workspace/HelloWorldLF` | 0 |
| `openspec validate "gpd-rnd-issue-1798677688465713541-score-badges" --strict`（cwd=`HelloWorldLF`） | 0 |
| `gpd-rnd check-lite-change --change "gpd-rnd-issue-1798677688465713541-score-badges" --target .`（cwd=`HelloWorldLF`） | 0 |
| 开始/结束 `sha256sum` 上述 5 个 reviewed-files | 0；哈希一致 |

## L1 必查 6 项

### ① 需求点与 AC 覆盖

PRD `R-01`～`R-05`、`AC-01`～`AC-07` 均有落点：

| 需求/AC | spec 场景 | task / Accept |
|---|---|---|
| R-01 / AC-02 / AC-03 / AC-05 | `tetris-score-badges` R-01 四场景 | T1 T3 T4 |
| R-02 / AC-04 | R-02 两场景（含 1000/1100/2000） | T1 T3 T4 |
| R-03 / AC-01 / AC-06 | R-03 两场景；R-04 暂停/Game Over/待开始 | T2 T3 T4 |
| R-04 / R-05 | R-04 HUD 卡片；proposal 映射 HUD+`syncUi`+派生 | T2 T3 |
| AC-07 | `tetris-game` R-06 刷新最高分场景；R-03 不落盘 | T3 T4 |
| 计分公式不变 | `tetris-game` R-04 修改条声明徽章不改计分 | T1 禁止改 `_addScore` |

design「验收映射」覆盖 AC-01～AC-07。design Verification 给出人工 Accept 句式与数量口径。

### ② design 内唯一口径

唯一派生：累计⭐=`floor(score/100)`，🌙=`floor(累计⭐/10)`，剩余⭐=`累计⭐ % 10`。真值表 0/99/100/200/300/1000/1100/2000 与公式、INV-01～INV-05 一致。HUD 字符串唯一为 D-03 `{剩余⭐} ⭐ · {🌙} 🌙`；PRD AC「N 个 ⭐、M 个 🌙」只验收数量。proposal / spec R-04 / T2 T3 与此同口径。无第二套状态机。

### ③ AC → spec/task 无死链

映射表引用的 `tetris-score-badges` R-01～R-04、`tetris-game` R-06、T1～T4 均存在。T3 任务头未列 AC-04，但 T3 验收正文含 1000/1100/2000 HUD 句式，且 design 映射含 T3，不构成死链。

### ④ 外部数据来源可执行

无新 Host/接口。徽章只读本局 `snap.score`。代码锚点核验：

- `src/engine.js:51` 初始 `score=0`；`:91-97` `_addScore` 为加分入口；软降 `:282`、硬降 `:337`、消行 `:384` 均走该入口。
- `start` `:99-112` / `restart` `:140-142` 将 `score` 归零；hold 顶死 `:132`、锁定顶死 `:369`、无法生成 `:395` 进入 GAMEOVER 时不改 `score`。
- `getSnapshot()` `:411-445` 含 `score`，无徽章字段。
- HUD：`index.html:63-79` 四张统计卡；`src/main.js:146-149` 绑定分数/最高分/等级/消行；`syncUi` `:314` 起刷新上述字段，最高分升高 `:317-319` 调用 `saveHighScore`。
- 最高分：`src/storage.js:24-63`；仓库无积分徽章存储键。
- `.card` 样式：`styles.css:377-401`。

失败策略：非法/负分按 0 派生；生产路径传入 `snap.score`。`localStorage` 不可用时最高分既有静默降级，徽章不依赖存储。

### ⑤ 未决假设

PRD 第 8 节待确认项：无。第 7 节派生公式、本局范围、HUD 位置、🌙 可多于 1 已写入 D-01/D-03/D-04 与 spec。无把未确认当已决定的产品缺口。

### ⑥ 硬触发 / 是否应升 L2

单页 HUD + 本局 `score` 纯派生；无新公共契约、无新 Host 集成、无跨局持久化、无计分公式变更。人工路由 L1 成立，不建议升 L2。

## 缺陷清单

无。P0=0，P1=0，P2=0。

## 结论

通过。可进入 Apply。后续 CR/TE/验收仍按 apply 执行，不因轻审免除。
