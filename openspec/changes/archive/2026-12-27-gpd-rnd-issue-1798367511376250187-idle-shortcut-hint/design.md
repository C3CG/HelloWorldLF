# Design: 开始界面补充快捷键提示

本轮 propose 重跑重写本文件。

## Context

- `#overlay-idle`：`index.html:34-38`，结构为标题、说明 `<p>`、`#btn-start`。
- 遮罩布局：`styles.css:132-147` 纵向 flex 居中；`styles.css:300-304` 说明段落 13px。
- 键帽：`styles.css:593-602` 已有 `kbd` 样式；暂停遮罩 `index.html:42` 已用 `<kbd>P</kbd>`。
- 窄屏：`styles.css:604-644` 在 `max-width: 640px` 将 `.board-canvas` 设为 240×480；360px 视口下遮罩内容宽约 192px（画布 240 + stage padding 16 − overlay inset 16 − overlay padding 48）。
- 显隐：`src/main.js:324` 只切换 `#overlay-idle` 的 `.visible`，不读取内部段落。
- 键位：`src/main.js:459-493` 已绑定空格 / `P` / `R`。无跨模块消费者。无交互矩阵：不新增用户操作，只增加开始遮罩说明。无实时推送。

## Goals / Non-Goals

- Goals：落实 PRD `R-01` `R-03` `R-04` `AC-01`，开始界面可见完整快捷键提示，窄屏不溢出、不挡按钮。
- Non-Goals：见 proposal.md。不改 `src/**`、既有 `id`、HUD 键位表。

## Decisions

- **D-01 在说明段落后插入独立提示行**  
  在 `#overlay-idle` 现有说明 `<p>` 与 `#btn-start` 之间新增 `<p class="overlay-shortcut-hint">`，文案固定为：`P` 暂停/继续、`R` 重开、空格 硬降。键名复用 `<kbd>`。不新增、不改既有 `id`。  
  被否备选：改写原说明 `<p>` 把键位并进一句。否因：PRD 要求「说明文字下方」另起一行。

- **D-02 提示行可换行且限制在遮罩宽度内**  
  `.overlay-shortcut-hint` 使用 `max-width: 100%`、`text-align: center`、`overflow-wrap: anywhere`（或等效换行），字号不大于现有 `.overlay p`。在 `max-width: 640px` 下保持同样约束，避免 360px 横向溢出。提示位于按钮之前的文档流中，不使用绝对定位，因此不会盖住 `#btn-start`。  
  被否备选：单行 `white-space: nowrap`。否因：窄屏内容宽约 192px，整句无法单行放下。

- **D-03 静态回归测试，不改游戏逻辑**  
  新增 `tests/idle-shortcut-hint.test.js`，读取 `index.html` 与 `styles.css`：断言 `#overlay-idle` 内说明段落后存在提示行且含 `P`、暂停/继续、`R`、重开、空格、硬降；断言样式含居中与换行/最大宽度约束。既有 `npm test` 继续覆盖引擎行为。  
  被否备选：只做人工验收。否因：PRD 要求 `npm test` 全部通过，且文案/样式可静态判定。

## 接口与状态

无新增 JS 接口、无状态机变化。`#overlay-idle` 仍仅由 `GAME_STATES.IDLE` 控制显隐。

不变量：

- **INV-01**：提示行位于 `#overlay-idle` 说明文字之后、`#btn-start` 之前。
- **INV-02**：提示文案同时包含 `P` 暂停/继续、`R` 重开、空格 硬降。
- **INV-03**：既有元素 `id` 集合不因本变更增删改（允许新增 class）。
- **INV-04**：`src/**` 不改；`P` / `R` / 空格 行为保持现状。
- **INV-05**：提示不使用绝对定位覆盖按钮；窄屏允许换行，禁止横向溢出。

失败策略：若提示节点缺失或文案缺项，静态测试失败，不得宣称验收通过。样式缺失换行约束时同样失败。

## 验收映射

| AC | Spec | Task | 验证 |
|---|---|---|---|
| AC-01 完成范围全部条目，并通过项目既有验证 | tetris-game R-07 | T1 T2 T3 T4 | `npm test`；人工查看开始界面与约 360px 窄屏 |

## Risks & Rollback

- 风险：窄屏 overlay 内容宽约 192px，提示过长会溢出。→ D-02 强制换行与 `max-width: 100%`。
- 风险：新增段落改变 flex 间距，可能挤到按钮。→ 保持文档流，按钮仍在提示之后；人工验收确认不遮挡。
- 回滚：还原 `index.html`、`styles.css` 与新增测试文件即可。

## Verification

- 仓库根 `npm test` 退出码 0。
- 人工 Accept：开始界面说明下方可见完整快捷键提示；约 360px 宽度下提示居中、不溢出、不遮挡「开始游戏」。
