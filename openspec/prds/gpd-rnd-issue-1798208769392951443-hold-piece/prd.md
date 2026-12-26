# PRD：暂存当前方块，可交换（每回合限一次）

- 状态：已锁定（2026-12-26 用户确认锁定；原「已澄清」，LoopForge Clarification summary，2026-12-25）
- 工单号：`issue-1798208769392951443`
- 仓库：`HelloWorldLF`
- 来源：本地需求 + 澄清结论（未走 gpd-rnd-prd-lock）

## 1. 背景与问题

现有俄罗斯方块只有 Next 预览，玩家无法把当前方块暂存起来、稍后再换回来。经典 Hold（暂存）规则缺失。

## 2. 目标与成功指标

1. 对局进行中可用左右 Shift 暂存当前方块，或与已暂存方块交换。
2. 同一活动方块从出生到锁定只允许成功暂存一次；锁定后下一块可再次暂存。
3. HUD 在 Next 旁展示 Hold 预览；开始/重开清空暂存。

## 3. 范围

- R-01 经典 Hold：空槽时把当前块存入暂存，Next 成为新的当前块并刷新 Next；已有暂存则当前块与暂存块互换。
- R-02 触发与状态门：仅左右 Shift（`ShiftLeft` / `ShiftRight`）接入 `handleKeyDown`；仅 `playing` 可用；`idle` / `paused` / `gameover` 按 Shift 不暂存。Shift 长按忽略 `event.repeat`。
- R-03 每回合一次：当前活动方块从出生到锁定为一个回合；同一活动块锁定前再次按 Shift 无效。暂存成功后新上场的块在锁定前也不能再暂存。
- R-04 重生与失败：换出或新上场的块按 `_createPiece` 在顶部居中、默认朝向重新出生；丢弃原旋转与位置，只保留类型。若出生碰撞则按现有规则 Game Over。
- R-05 HUD Hold 预览：右侧 HUD 在 Next 旁新增 Hold 卡片，样式对齐现有 Next（卡片、`next-box`、120×72 预览画布）；空槽画布留空；绘制复用 Next 预览方式。暂停时仍显示已暂存方块。
- R-06 开局/重开清空暂存；重开后 Hold 预览为空。
- R-07 键盘操作说明补充暂存键位 Shift。
- R-08 回归：现有键位与 Next 预览行为保持可用。引擎 `getSnapshot` 增加 `holdPiece` 供渲染。
- R-09 暂存成功播放现有 `rotate` 音效，不新增音效类型。

## 4. 非目标

- NG-01 不新增暂存按钮，不绑定 C 键。
- NG-02 不改移动/旋转/下落/计分、音效种类与消行特效。
- NG-03 不把暂存做成每局仅一次或无限次。

## 5. 验收标准

- AC-01 `playing` 时按左或右 Shift：空槽则当前块进入 Hold 预览，Next 成为当前块并刷新 Next 预览。
- AC-02 下一块锁定后再按 Shift：当前块与 Hold 互换，Hold 预览更新为刚存入的块。
- AC-03 同一活动块锁定前再按 Shift 无效。
- AC-04 换出块以默认朝向出现在顶部居中；若出生碰撞则按现有规则 Game Over。
- AC-05 `idle` / `paused` / `gameover` 按 Shift 不暂存。
- AC-06 重开后 Hold 预览为空。
- AC-07 键盘操作说明可见 Shift 暂存。
- AC-08 现有键位与 Next 预览行为保持可用。

## 6. 用户场景

- 玩家开局后按 Shift，当前块进入 Hold，Next 上场，Hold 区显示刚存入的块。
- 玩家落下当前块后再次按 Shift，场上块与 Hold 互换。
- 玩家在同一块尚未锁定时连按 Shift，第二次无变化。
- 玩家暂停后仍能看到 Hold 中的块，但按 Shift 不会交换。
- 玩家按 R 重开，Hold 区变空。

## 7. 风险与依赖

- 锁定后现路径为 `_createPiece(this.nextPiece.type)` 再 `_pullFromBag`（`src/engine.js:360-368`）。空槽暂存会改写「当前块 / Next」生成，但不得改锁定后的正常出块。
- `getSnapshot` 为渲染与主循环快照（`src/engine.js:378-406`），新增 `holdPiece` 为加性字段。
- HUD 现仅有 Next 卡片（`index.html:82-93`），Hold 卡片须紧挨 Next 纵向排列。

## 8. 待确认项

无。澄清结论已关闭范围、键位、每回合一次、重生、HUD 与非目标。

## 9. 假设（澄清已记录）

- 「每回合」指当前活动方块从出生到锁定。
- 暂存时丢弃当前旋转与位置，只保留方块类型。
- Hold 预览空槽时画布留空，绘制方式复用 `_renderNext`。
- HUD 宽 224px，Hold 卡片紧挨 Next 卡片纵向排列，预览尺寸与 Next 相同（120×72）。
- Shift 长按忽略 `event.repeat`（与 M 键惯例一致）。
- 暂存成功播放现有 rotate 音效，不新增音效类型。
- 暂停时仍显示已暂存方块，但不能操作暂存。
- 引擎 `getSnapshot` 增加 `holdPiece`，供渲染使用。
