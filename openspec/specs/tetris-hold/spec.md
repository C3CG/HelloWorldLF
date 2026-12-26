# tetris-hold Specification

## Purpose

TBD - created by archiving change gpd-rnd-issue-1798208769392951443-hold-piece. Update Purpose after archive.

## Requirements

### Requirement: R-01 空槽暂存与已有互换
系统 SHALL 提供 Hold 暂存槽。当 Hold 为空时，系统 SHALL 把当前活动方块的类型存入 Hold，将 Next 生成为新的当前活动方块，并再取出一块刷新 Next。当 Hold 已有方块时，系统 SHALL 将当前活动方块类型与 Hold 中的类型互换。暂存 SHALL 只保留方块类型。

#### Scenario: 空槽暂存后 Next 上场
- **WHEN** 游戏处于 `playing`，Hold 为空，玩家触发一次有效暂存
- **THEN** Hold 预览显示刚才的当前方块类型，当前活动方块变为原先 Next 的类型，Next 预览刷新为再下一块

#### Scenario: 已有暂存时互换
- **WHEN** 游戏处于 `playing`，Hold 已有方块，且本回合尚未成功暂存，玩家触发一次有效暂存
- **THEN** 当前活动方块变为原先 Hold 中的类型，Hold 预览更新为刚才存入的类型，Next 保持不变

### Requirement: R-02 仅 playing 下左右 Shift 可暂存
系统 SHALL 仅在 `playing` 状态接受 `ShiftLeft` 或 `ShiftRight` 作为暂存触发。`idle`、`paused`、`gameover` 下按 Shift SHALL NOT 改变 Hold 或当前方块。系统 SHALL 忽略 `event.repeat` 为真的 Shift 按键。系统 SHALL NOT 绑定 C 键，也 SHALL NOT 新增暂存按钮。

#### Scenario: 左右 Shift 均可暂存
- **WHEN** 游戏处于 `playing` 且本回合尚未成功暂存，玩家按下左 Shift 或右 Shift
- **THEN** 系统执行一次暂存或交换

#### Scenario: 非进行中按 Shift 无效
- **WHEN** 游戏处于 `idle`、`paused` 或 `gameover`，玩家按下 Shift
- **THEN** Hold 内容与当前方块保持不变

#### Scenario: 长按 Shift 不重复暂存
- **WHEN** 玩家按住 Shift 产生 `event.repeat` 为真的重复 keydown
- **THEN** 系统不因该重复事件再次暂存

### Requirement: R-03 每回合只能成功暂存一次
系统 SHALL 将当前活动方块从出生到锁定视为一个回合。同一回合内，第一次有效暂存成功后，再次按 Shift SHALL 无效。该活动方块锁定并生成下一块后，系统 SHALL 允许再次暂存。系统 SHALL NOT 把暂存限制为每局仅一次，也 SHALL NOT 允许同一回合无限次暂存。

#### Scenario: 同一活动块锁定前再按 Shift 无效
- **WHEN** 玩家已在本回合成功暂存，当前活动方块尚未锁定，再次按下 Shift
- **THEN** 当前方块、Hold 与 Next 均保持不变

#### Scenario: 锁定后可再次暂存并互换
- **WHEN** 暂存后的活动方块锁定，新的当前方块已出生，玩家再次按下 Shift
- **THEN** 当前块与 Hold 互换，Hold 预览更新为刚存入的块

### Requirement: R-04 换出块默认朝向重生，出生碰撞则 Game Over
换出或因空槽暂存新上场的方块 SHALL 按默认朝向出现在顶部居中。若该出生位置与已锁定方块碰撞，系统 SHALL 按现有规则进入 `gameover`。

#### Scenario: 换出块重置朝向与位置
- **WHEN** 玩家在移动或旋转当前块之后成功暂存或交换
- **THEN** 新上场方块以默认朝向出现在顶部居中，不保留暂存前的旋转与位置

#### Scenario: 出生碰撞进入 Game Over
- **WHEN** 暂存或交换后新上场方块在出生位置与已锁定方块重叠
- **THEN** 游戏状态切换为 `gameover`，停止自动下落与移动输入

### Requirement: R-05 Hold 预览与暂停展示
系统 SHALL 在右侧 HUD 的 Next 旁展示 Hold 预览。Hold 为空时预览画布 SHALL 留空。暂停时系统 SHALL 继续显示已暂存方块。

#### Scenario: 空槽预览留空
- **WHEN** 对局开始后尚未暂存，或重开后 Hold 为空
- **THEN** Hold 预览画布为空，不绘制方块

#### Scenario: 暂停仍显示已暂存方块
- **WHEN** Hold 中已有方块且游戏进入 `paused`
- **THEN** Hold 预览仍显示该方块，按 Shift 不改变 Hold

### Requirement: R-06 开始与重开清空暂存
系统 SHALL 在开始或重新开始时清空 Hold，并恢复本回合可暂存。

#### Scenario: 重开后 Hold 预览为空
- **WHEN** Hold 中已有方块，玩家按 R 或点击重开
- **THEN** Hold 预览为空，新对局当前块与 Next 按既有开局规则生成

### Requirement: R-07 快照提供 holdPiece 且保持 Next 行为
引擎快照 SHALL 增加 `holdPiece` 供渲染使用。Hold 为空时 `holdPiece` SHALL 为 `null`；有暂存时 SHALL 提供该类型的默认朝向矩阵。现有 Next 预览行为 SHALL 保持可用。

#### Scenario: 开局快照 Hold 为空
- **WHEN** 用户开始游戏
- **THEN** 快照 `holdPiece` 为 `null`，`nextPiece` 仍按既有规则提供下一块预览

### Requirement: R-08 暂存成功播放现有旋转音效
系统 SHALL 在暂存或交换成功时播放现有 `rotate` 音效。系统 SHALL NOT 新增音效类型。暂存失败时 SHALL NOT 播放该音效。

#### Scenario: 成功暂存播放 rotate
- **WHEN** `playing` 下一次有效 Shift 成功改变 Hold
- **THEN** 系统播放现有旋转音效

#### Scenario: 无效 Shift 不播放 rotate
- **WHEN** 本回合已暂存或状态不是 `playing`，玩家按下 Shift
- **THEN** 系统不因该次按键播放旋转音效

### Requirement: R-09 范围边界
系统 SHALL NOT 新增暂存按钮，SHALL NOT 绑定 C 键。系统 SHALL NOT 改变移动、旋转、下落、计分、音效种类与消行特效。系统 SHALL NOT 把暂存做成每局仅一次或无限次。

#### Scenario: 无暂存按钮且 C 键不触发暂存
- **WHEN** 用户查看操作区并在 `playing` 下按下 C 键
- **THEN** 界面无暂存按钮，Hold 与当前方块不因 C 键改变

#### Scenario: 既有玩法与特效保持
- **WHEN** 用户移动、旋转、下落、消行
- **THEN** 计分、音效种类与消行特效仍按变更前规则工作

#### Scenario: 暂存不是每局一次也不是无限次
- **WHEN** 同一局里连续多个活动方块各自锁定
- **THEN** 每个新回合在锁定后可再暂存一次，同一回合内不能暂存第二次
