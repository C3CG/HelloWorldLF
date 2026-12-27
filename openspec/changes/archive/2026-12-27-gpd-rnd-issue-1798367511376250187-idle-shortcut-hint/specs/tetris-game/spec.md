## ADDED Requirements

### Requirement: R-07 开始界面快捷键提示
系统 SHALL 在开始界面 `#overlay-idle` 的说明文字下方展示一行快捷键提示，内容 SHALL 包含 `P` 暂停/继续、`R` 重开与空格硬降。该提示在桌面与宽度约 360px 的窄屏下 SHALL 保持居中，SHALL NOT 横向溢出遮罩，且 SHALL NOT 遮挡「开始游戏」按钮。本要求 SHALL NOT 改变既有元素 `id` 或游戏操控逻辑。

#### Scenario: 开始界面可见完整快捷键提示
- **WHEN** 游戏处于待开始状态，用户查看 `#overlay-idle`
- **THEN** 说明文字下方可见一行快捷键提示，且文案同时包含 `P` 暂停/继续、`R` 重开、空格 硬降

#### Scenario: 窄屏提示居中且不溢出不遮挡开始按钮
- **WHEN** 视口宽度约为 360px，开始界面 `#overlay-idle` 可见
- **THEN** 快捷键提示保持居中，提示文字不横向溢出遮罩，且不遮挡「开始游戏」按钮

#### Scenario: 既有开始按钮与键位行为保持不变
- **WHEN** 用户在开始界面点击「开始游戏」，或在对局中使用 `P`、`R`、空格
- **THEN** `#overlay-idle`、`#btn-start` 等既有元素 `id` 保持不变，开始、暂停/继续、重开与硬降行为与变更前一致
