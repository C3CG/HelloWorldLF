# Proposal: 开始界面补充快捷键提示

本轮 propose 重跑重写本文件。

- **工单号**：`issue-1798367511376250187`
- **change-id**：`gpd-rnd-issue-1798367511376250187-idle-shortcut-hint`
- **PRD**：`openspec/prds/gpd-rnd-issue-1798367511376250187/prd.md`（已锁定；来源类型：仅需求描述）
- **流程**：gpd-rnd / `spec-driven`（L1 小需求）
- **消费方集合（consumerKinds）**：`["web-ui"]`
- **分级**：L1（来源：PRD 第 9 节）

## Why

开始界面 `#overlay-idle` 目前只有标题、说明与「开始游戏」按钮，玩家在开局前看不到 `P` / `R` / 空格 的键位。本变更落实 PRD `R-01`～`R-08` 与 `AC-01`：在说明文字下方补一行快捷键提示，并保证桌面与约 360px 窄屏下居中、不溢出、不遮挡开始按钮。

## 简化需求分析与现状依据

- **本地索引**：已读 `openspec/specs/index.md`、`openspec/changes/archive/index.md`。命中 `tetris-game` R-05 / R-06（暂停、重开、空格硬降与右侧键位说明）；归档无开始界面快捷键提示同类变更。持久记忆检索：未配置（无 `.gpd-rnd/rag.yaml`）。
- **代码锚点**：
  1. `index.html:34-38`：`#overlay-idle` 含 `h2`、说明 `<p>` 与 `#btn-start`，说明下方尚无快捷键行。
  2. `index.html:147-155`：右侧 HUD「键盘操作」已列出 `P` / `R` / `Space`，开始遮罩未复用该信息。
  3. `styles.css:132-147`、`styles.css:300-304`：`.overlay` 为纵向 flex 居中；`.overlay p` 字号 13px。
  4. `styles.css:593-602`：既有 `kbd` 键帽样式，可复用。
  5. `styles.css:604-644`：`max-width: 640px` 时棋盘缩至 240px，窄屏提示需换行且不得撑破遮罩。
  6. `src/main.js:130`、`src/main.js:324`：仅按 `id="overlay-idle"` 切换 `.visible`，不依赖遮罩内部段落数量。
  7. `src/main.js:459-493`：`Space` 硬降、`KeyP` 暂停/继续、`KeyR` 重开已实现；本变更不改这些分支。
- **支持度**：键位行为 **已支持**；开始界面可见快捷键提示 **不支持**。

## What Changes

- 在 `#overlay-idle` 说明文字与 `#btn-start` 之间新增一行快捷键提示，文案覆盖 `P` 暂停/继续、`R` 重开、空格 硬降（引用 `R-01` `R-03`）。
- 为该提示补充样式：桌面与约 360px 窄屏下居中、可换行、不横向溢出、不遮挡「开始游戏」（引用 `R-04`）。
- 补充读取 `index.html` / `styles.css` 的静态断言测试，保证 `npm test` 可回归提示文案与窄屏样式约束（引用 `R-06` `R-08`）。

## Non-Goals（不在本次范围）

- 不修改游戏逻辑、键位处理或 `src/**`（引用 `R-05`）。
- 不修改既有元素 `id`（含 `overlay-idle`、`btn-start`）。
- 不修改 `openspec/` 下既有文件（本 change 目录为本次新建工件）。
- 不改暂停/结束遮罩、右侧 HUD 键位表或其它界面文案。

## Capabilities

### New Capabilities

- （无）

### Modified Capabilities

- `tetris-game`：新增开始界面快捷键提示的可见性与窄屏布局约定（对应 PRD `R-01` `R-03` `R-04` `AC-01`）。

## Impact

- **代码范围**：`index.html`、`styles.css`，必要时 `tests/`。
- **风险与回滚**：纯静态文案与样式，无数据模型或对外契约；回退上述文件即可。
- **handover**：L1 简化形态；已支持 1 项（键位行为），不支持 1 项（开始界面提示）。
- **待确认项：无**。
- **拆分建议**：未触发（单 capability、预估切片 ≤ 4）。
