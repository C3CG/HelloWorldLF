# tetris-game Specification (delta)

## MODIFIED Requirements

### Requirement: R-01 标准 10×20 棋盘与 7 种经典方块
系统 SHALL 提供 10 列 × 20 行的标准棋盘，支持 I、O、T、S、Z、J、L 共 7 种经典俄罗斯方块，并通过 7-bag 随机算法生成当前方块与下一个预览方块（Next）。开始或重新开始时，系统 SHALL 同时清空 Hold 暂存槽。

#### Scenario: 开局初始化棋盘与方块
- **WHEN** 用户点击开始游戏或触发重新开始
- **THEN** 棋盘清空为 10×20 空白网格，生成当前活动方块置于顶部居中位置，同时生成 Next 预览方块，分数归零、消行数归零、等级设为 1，且 Hold 为空。

### Requirement: R-06 桌面键盘控制、暗色 UI 与本地最高分持久化
系统 SHALL 提供暗色现代风桌面 Web 界面，右侧展示分数、最高分、等级、消行数、Next 预览、Hold 预览与键位提示；支持方向键/WASD 操控、空格硬降、`P` 暂停、`R` 重开、左右 `Shift` 暂存；并使用 `localStorage` 持久化本地最高分。现有键位与 Next 预览行为 SHALL 保持可用。

#### Scenario: 刷新页面后保留最高分
- **WHEN** 本局分数超过历史最高分并更新 `localStorage`，用户随后刷新页面
- **THEN** 页面加载后最高分面板仍展示更新后的历史最高分；若 `localStorage` 不可用则静默降级为内存存储且不阻塞游玩。

#### Scenario: 键盘操作说明可见 Shift 暂存
- **WHEN** 用户查看右侧键盘操作说明
- **THEN** 说明中可见 Shift 暂存键位，且原有移动、旋转、下落、暂停、重开与静音说明仍在

#### Scenario: 现有键位与 Next 预览保持可用
- **WHEN** 游戏处于 `playing`，用户使用方向键或 WASD 移动、旋转、软降、空格硬降
- **THEN** 既有操控仍然生效，Next 预览继续显示下一块
