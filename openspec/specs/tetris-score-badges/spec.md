# tetris-score-badges Specification

## Purpose

TBD - created by archiving change gpd-rnd-issue-1798677688465713541-score-badges. Update Purpose after archive.

## Requirements

### Requirement: R-01 本局分数每满 100 分发放 ⭐
系统 SHALL 仅根据本局 `TetrisEngine.score` 派生徽章。累计 ⭐ 数量 SHALL 等于 `floor(score/100)`。本局分数未满 100 时剩余 ⭐ SHALL 为 0；分数到达 100、200、300… 时 SHALL 分别对应累计 1、2、3… 个 ⭐。一次加分跨过多个整百时，系统 SHALL 按跨过的整百次数一次发放多个 ⭐。软降、硬降、消行只要使 `score` 跨过整百，SHALL 使用同一规则。系统 SHALL NOT 改动现有计分公式。

#### Scenario: 未满 100 分不发 ⭐
- **WHEN** 本局分数为 0 或 99
- **THEN** 剩余 ⭐ 为 0，🌙 为 0

#### Scenario: 到达 100 与 200 分各得 1 个 ⭐
- **WHEN** 本局分数从不足 100 增加到 100，随后再增加到 200
- **THEN** 分数为 100 时剩余 ⭐ 为 1、🌙 为 0；分数为 200 时剩余 ⭐ 为 2、🌙 为 0

#### Scenario: 一次跨过多个整百一次发放多个 ⭐
- **WHEN** 本局分数一次从 0 增加到 300
- **THEN** 剩余 ⭐ 为 3，🌙 为 0

#### Scenario: 软降硬降消行跨过整百均发放
- **WHEN** 软降、硬降或消行使本局 `score` 跨过一个或多个整百
- **THEN** 徽章按跨过的整百次数更新，与加分来源无关

### Requirement: R-02 满 10 个 ⭐ 立刻兑换 🌙
系统 SHALL 在累计 ⭐ 满 10 的整数倍时立刻将每 10 个 ⭐ 换成 1 个 🌙。🌙 数量 SHALL 等于 `floor(累计⭐/10)`，剩余 ⭐ SHALL 等于 `累计⭐ % 10`（范围为 0–9）。兑换 SHALL 可多次发生。🌙 数量 SHALL 允许大于 1。

#### Scenario: 1000 分立刻兑成 1 个 🌙
- **WHEN** 本局分数到达 1000
- **THEN** HUD 立刻显示剩余 ⭐ 为 0、🌙 为 1（展示为 `0 ⭐ · 1 🌙`）

#### Scenario: 兑换后继续累计并可再次兑换
- **WHEN** 本局分数先到 1000，再到 1100，再到 2000
- **THEN** 1000 分时为 0 个 ⭐ 与 1 个 🌙（`0 ⭐ · 1 🌙`）；1100 分时为 1 个 ⭐ 与 1 个 🌙（`1 ⭐ · 1 🌙`）；2000 分时为 0 个 ⭐ 与 2 个 🌙（`0 ⭐ · 2 🌙`）

### Requirement: R-03 徽章只统计本局且不持久化
系统 SHALL 只根据当前本局 `score` 计算徽章。开局、重开或刷新后 `score` 归零时，徽章 SHALL 清零。系统 SHALL NOT 将徽章写入 `localStorage` 或其它持久化存储。系统 SHALL NOT 按历史最高分发放徽章。

#### Scenario: 开局或重开后徽章清零
- **WHEN** 页面处于待开始，或玩家开局、重开
- **THEN** HUD「徽章」显示剩余 ⭐ 为 0、🌙 为 0（展示为 `0 ⭐ · 0 🌙`）

#### Scenario: 刷新后徽章清零且最高分保留
- **WHEN** 本局已获得徽章后用户刷新页面
- **THEN** 徽章回到剩余 ⭐ 为 0、🌙 为 0（展示为 `0 ⭐ · 0 🌙`）；最高分仍按既有 `localStorage` 逻辑展示

### Requirement: R-04 右侧 HUD 实时展示徽章
系统 SHALL 在右侧 HUD 现有分数、最高分、等级、消行卡片附近新增「徽章」卡片，样式跟随现有 `.card`。卡片 SHALL 实时显示剩余 ⭐（0–9）和已换成的 🌙 数量，展示使用 ⭐ 与 🌙。HUD 字符串 SHALL 采用 `{剩余⭐} ⭐ · {🌙} 🌙`；验收以剩余 ⭐ 与 🌙 的数量为准。待开始、进行中、暂停、已结束状态下该卡片 SHALL 可见。暂停、继续、Game Over 后 SHALL 仍显示本局当前 ⭐/🌙。系统 SHALL NOT 在 Game Over 结算区展示徽章，SHALL NOT 为徽章增加音效或特效。

#### Scenario: 对局中 HUD 随分数刷新徽章
- **WHEN** 对局进行中本局分数跨过整百或完成满十兑换
- **THEN** 右侧「徽章」卡片立即显示当前剩余 ⭐ 与 🌙 数量

#### Scenario: 暂停继续与 Game Over 后仍显示本局徽章
- **WHEN** 本局已有徽章后玩家暂停、继续或进入 Game Over
- **THEN** HUD「徽章」仍显示该局当前剩余 ⭐ 与 🌙；结算区不新增徽章展示

#### Scenario: 待开始时徽章卡片可见且为零
- **WHEN** 页面加载后尚未开局
- **THEN** 「徽章」卡片可见，显示剩余 ⭐ 为 0、🌙 为 0（展示为 `0 ⭐ · 0 🌙`）
