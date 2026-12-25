# tetris-local-leaderboard Specification

## Purpose

纯前端本地 Top 5 历史排行榜与 Game Over 破纪录提示。

## ADDED Requirements

### Requirement: R-01 本地 Top 5 排行榜持久化
系统 SHALL 使用独立于 `tetris_high_score_v1` 的 `localStorage` key 持久化本地历史高分，最多保留 5 条；每条记录 SHALL 包含分数、达成日期、消行数与等级。

#### Scenario: 刷新页面后排行榜仍在
- **WHEN** 一局 Game Over 且得分大于 0 已写入排行榜，用户刷新页面
- **THEN** 侧栏仍展示该条记录的名次、分数、消行数、等级与达成日期。

#### Scenario: 旧用户仅有最高分时排行榜为空
- **WHEN** `localStorage` 仅有 `tetris_high_score_v1`、没有排行榜数据
- **THEN** 最高分面板仍显示旧最高分，排行榜显示空状态，系统不伪造缺失消行数或日期的记录。

### Requirement: R-02 入榜时机、零分排除与排序截断
系统 SHALL 仅在一局状态切入 `GAMEOVER` 的边沿尝试入榜，不得等到约 800ms 结算卡片出现才写入；得分等于 0 的对局 SHALL NOT 入榜；中途重开 SHALL NOT 入榜。列表 SHALL 按分数降序排列，同分时达成时间更新的记录靠前，并截断为最多 5 条。同一局进入 `GAMEOVER` 后 SHALL 最多写入一次。若边沿已提交，即使玩家在 800ms 结算卡片出现前重开，已写入的榜记录 SHALL 保留。

#### Scenario: 正分切入 GAMEOVER 边沿写入并刷新侧栏
- **WHEN** 对局状态切入 `GAMEOVER` 且本局得分大于 0
- **THEN** 该局记录立即写入排行榜，侧栏立即按新排序展示，且最多 5 条，无需等待结算卡片出现。

#### Scenario: 零分 Game Over 不入榜
- **WHEN** 对局进入 Game Over 且本局得分为 0
- **THEN** 排行榜内容与条数保持不变。

#### Scenario: 中途重开不入榜
- **WHEN** 对局尚未 Game Over，用户按 `R` 或点击重开
- **THEN** 排行榜不新增记录。

#### Scenario: 超过五条时截断最低分
- **WHEN** 排行榜已有 5 条，新一局正分低于当前第 5 名
- **THEN** 新记录不出现在展示列表中，原 5 条仍按规则排序。

#### Scenario: 同一局最多写入一次
- **WHEN** 本局已在切入 `GAMEOVER` 的边沿完成入榜，随后界面再次刷新结算文案
- **THEN** 排行榜不因同一局再次追加一条相同记录。

### Requirement: R-03 旧最高分兼容与存储异常静默降级
系统 SHALL 保持 `tetris_high_score_v1` 的读取与写入行为。排行榜在隐私模式、存储不可用、写入抛错、JSON 损坏或记录字段非法时 SHALL 静默降级：过滤无效项或回退为空列表，不抛错、不阻断游玩。

#### Scenario: 损坏排行榜数据回退为空或过滤无效项
- **WHEN** 排行榜 key 中的值不是合法 JSON，或数组中混有缺字段/非法分数的项
- **THEN** 加载结果为空列表或仅保留合法项，游戏仍可开始。

#### Scenario: 存储抛错时游戏继续
- **WHEN** `localStorage.getItem` 或 `setItem` 抛出异常
- **THEN** 页面不出现未捕获错误，最高分读写仍按既有静默降级处理。

### Requirement: R-04 独立侧栏展示排行榜
系统 SHALL 在桌面端 `.game-shell` 中以独立侧栏常驻展示本地 Top 5；空榜 SHALL 显示空状态提示。窄屏 SHALL 将排行榜折叠到棋盘与 HUD 下方。每条 SHALL 展示名次、分数、消行数、等级与达成日期。布局 SHALL 保持现有 10×20 棋盘与 HUD 可用。

#### Scenario: 桌面端常驻侧栏
- **WHEN** 用户在桌面宽度打开游戏页
- **THEN** 排行榜作为 `.game-shell` 内独立侧栏可见，每条展示名次（排序后的 1 至 n）、分数、消行数、等级与达成日期；棋盘仍为 10×20，HUD 仍展示分数与最高分。

#### Scenario: 窄屏折叠到下方
- **WHEN** 视口宽度不超过现有窄屏断点
- **THEN** 排行榜出现在棋盘与 HUD 下方，不造成横向撑破主布局。

### Requirement: R-05 仅结算页展示破纪录提示
系统 SHALL 在每局开始时记录当时的历史最高分作为 `baselineHighScore`。仅当进入 Game Over 结算、`baselineHighScore > 0` 且本局最终分数大于该基线时，结算页 SHALL 展示「新纪录」标识。对局过程中 SHALL NOT 弹出破纪录浮字。`baselineHighScore === 0` 的首局 SHALL NOT 展示该标识。未超过基线时 SHALL NOT 展示。

#### Scenario: 超越开局最高分时结算页提示新纪录
- **WHEN** 开局时历史最高分大于 0，本局 Game Over 最终分数高于该开局最高分
- **THEN** 结算区域展示「新纪录」标识。

#### Scenario: 首局不提示新纪录
- **WHEN** 开局时历史最高分为 0，本局得到正分并 Game Over
- **THEN** 结算区域不展示「新纪录」标识，最高分仍按既有逻辑更新。

#### Scenario: 未超过基线不提示
- **WHEN** 开局时历史最高分大于 0，本局最终分数小于或等于该基线
- **THEN** 结算区域不展示「新纪录」标识。

#### Scenario: 对局中不打断展示破纪录浮字
- **WHEN** 对局进行中本局分数刚刚超过开局最高分
- **THEN** 棋盘上不出现破纪录浮字或徽章，HUD 最高分仍可按既有逻辑更新。

### Requirement: R-06 减弱动态效果时静态展示新纪录
当浏览器匹配 `prefers-reduced-motion: reduce` 时，系统 SHALL 关闭新纪录标识的位移、闪烁等过渡动效，但仍 SHALL 以静态方式展示清晰的「新纪录」标识。

#### Scenario: 减弱动态效果下仍能识别新纪录
- **WHEN** 用户开启减弱动态效果，且本局满足破纪录条件并进入结算页
- **THEN** 「新纪录」标识可见且无位移动画或闪烁。

### Requirement: R-07 排行榜与破纪录判定的单元测试
系统 SHALL 为排行榜持久化读写、Top 5 排序与截断、0 分不入榜、同一局最多写入一次、中途重开不入榜、损坏数据与异常存储静默降级、旧 `tetris_high_score_v1` 兼容，以及破纪录判定（首局基线为 0 不触发、超越触发、未超越不触发）提供可运行的单元测试。现有单元测试 SHALL 继续通过。

#### Scenario: 新增与现有单元测试全部通过
- **WHEN** 在仓库根目录执行既有测试命令
- **THEN** 新增排行榜与破纪录用例及原有用例全部通过，进程退出码为 0。
