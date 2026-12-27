# Proposal: 游戏页面新增操作说明卡片

- **工单号**：`issue-1798362894086258738`
- **change-id**：`gpd-rnd-issue-1798362894086258738-hud-controls-help`
- **流程**：gpd-rnd / `spec-driven`（L1 小需求）
- **PRD**：`openspec/prds/gpd-rnd-issue-1798362894086258738/prd.md`（状态：已锁定；来源类型：仅需求描述）
- **分级**：L1（来源：PRD 第 9 节）
- **消费方集合（consumerKinds）**：`["web-ui"]`

## Why

右侧 HUD 已有「键盘操作」卡，但需求要求再增加一张独立的「操作说明」卡片，按指定按键与动作列出说明，便于玩家在信息面板直接看到操作。覆盖 PRD `R-01`～`R-08` 与 `AC-01`。

## 简化需求分析与现状依据

- **本地索引**：已读 `openspec/specs/index.md`、`openspec/changes/archive/index.md`。命中 `tetris-game` R-06（右侧 HUD 键位提示与「键盘操作说明可见 Shift 暂存」）。持久记忆检索：未配置（无 `.gpd-rnd/rag.yaml`）。
- **代码锚点**：
  1. `index.html:57-158`：`aside.hud` 以 `.card` / `.card-label` 组织信息卡；末尾已有「键盘操作」卡（`.keys` / `.key-row` / `kbd`），含 WASD、Shift、M 等既有说明。
  2. `styles.css:377-393`：`.card` / `.card-label` 为现有卡片风格。
  3. `styles.css:574-602`：`.keys-title` / `.keys` / `.key-row` / `kbd` 为既有按键行模式。
  4. `styles.css:605-627`：窄屏 `@media (max-width: 640px)` 将 `.hud` 设为 `width: 100%`。
  5. `src/main.js:392-494`：方向键、空格、P、R 的游戏按键逻辑已存在；本次不改 JS。
  6. `tests/*.test.js`：当前测试不读取 DOM；`package.json` 的 `npm test` 为 `node --test tests/*.test.js`。
- **支持度**：HUD 卡片与按键行样式 **已支持**；独立「操作说明 Key」卡片及指定六条按键文案 **不支持**（现有卡标题与条目集合不同）。
- **标题口径**：PRD 概述写「操作说明」，`R-03` 写标题「操作说明 Key」。实现按 `R-03` 使用「操作说明 Key」。
- **待确认项：无**（PRD §8 无阻塞项；标题按 `R-03` 关闭）。

## What Changes

- 在 `index.html` 的 HUD 新增一张卡片，标题为「操作说明 Key」，列出：←/→ 左右移动、↑ 旋转、↓ 软降、空格 硬降、P 暂停/继续、R 重开（`R-01` `R-03`）。
- 在 `styles.css` 补充与现有 `.card` / `.keys` 一致的样式，窄屏下不溢出（`R-04`）。
- 保持既有「键盘操作」卡、游戏逻辑与现有元素 id 不变（`R-05`）。
- 本次为静态标记与样式，不新增可测 JS 逻辑；仍须 `npm test` 全部通过（`R-06` `R-08` `AC-01`）。

## 非目标（引用 PRD）

- 不修改游戏逻辑与现有元素 id，不修改 `openspec/` 下既有文件（`R-05`）。实现范围限于 `index.html`、`styles.css`，必要时 `tests/`（`R-07`）。
- 不替换、不改写既有「键盘操作」卡文案与条目。
- 不新增 WASD / Shift / M 到本次新卡（新卡只列 `R-03` 指定按键）。

## Capabilities

### New Capabilities

- （无）

### Modified Capabilities

- `tetris-game`：在既有 HUD 键位提示之外，新增「操作说明 Key」卡片的可见行为约定。

## Impact

- **代码范围**：`index.html`、`styles.css`；无 JS 变更。`tests/` 仅在后续抽出可测逻辑时才改。
- **契约**：不改公共 API、导出签名或既有元素 id；页面内 HTML/CSS 增量。
- **风险与回滚**：纯前端静态展示，回退 HTML/CSS 即可。
- **handover**：L1 简化形态；已支持 1 项（卡片/按键行模式），不支持 1 项（新卡及指定条目）。
- **拆分建议**：未触发（单 capability、预估切片 ≤ 4）。
- **启用 gpd-rnd**：本变更走 gpd-rnd / `spec-driven` L1 轻量路径。
