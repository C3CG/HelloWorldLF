# Design: 游戏页面新增操作说明卡片

## Context

- HUD 结构：`index.html:57-158` 的 `aside.hud` 使用 `.card` / `.card-label`；末尾 `index.html:147-157` 已有「键盘操作」卡。
- 样式：`styles.css:377-393` 卡片；`styles.css:574-602` 按键行；`styles.css:624-627` 窄屏 `.hud { width: 100%; }`。
- 按键逻辑：`src/main.js:392-494` 已处理方向键、空格、P、R；本次不改。
- 无跨模块消费者。无交互矩阵：无新增可点击操作，仅静态展示。无实时推送。
- 简化需求分析见 `proposal.md`。PRD：`openspec/prds/gpd-rnd-issue-1798362894086258738/prd.md`。

## Goals / Non-Goals

- Goals：按 PRD `R-01` `R-03` `R-04` 新增可见卡片并保持窄屏可用。
- Non-Goals：见 proposal；不改游戏逻辑、既有 id、既有「键盘操作」卡（`R-05`）。

## Decisions

- **D-01 新增独立卡片，不改写既有「键盘操作」卡**  
  在 `aside.hud` 末尾、既有「键盘操作」卡之后追加新 `.card`。标题文本固定为「操作说明 Key」（对齐 PRD `R-03`）。  
  被否备选：改写现有「键盘操作」卡标题与条目。否因：`R-05` 要求不改现有元素，且 `tetris-game` R-06 仍要求 Shift 暂存说明可见。

- **D-02 复用 `.card` / `.keys` / `.key-row` / `kbd`，必要时只加防溢出规则**  
  新卡沿用现有卡片与按键行结构。若窄屏下 `.key-row` 的 `justify-content: space-between` 导致溢出，仅为新卡或 `.key-row` 增加 `min-width: 0`、换行或 `overflow-wrap`，不改桌面卡片视觉。  
  被否备选：新建一套独立视觉体系。否因：`R-04` 要求与现有卡片风格一致。

- **D-03 不新增元素 id，不改 JS**  
  新卡用 class 标识即可，不新增会被脚本查询的 id，也不改 `src/main.js`。  
  被否备选：给新卡加 id 并由 JS 填充文案。否因：静态说明无需运行时逻辑，且 `R-05`/`R-07` 限定 HTML/CSS。

- **D-04 不新增自动化 DOM 测试**  
  当前 `tests/*.test.js` 不读 DOM；本变更无可测 JS 逻辑（`R-06`）。验证以页面人工核对 + 既有 `npm test` 回归为准（`AC-01`）。

## 不变量

- **INV-01**：新卡标题为「操作说明 Key」，六条按键说明与 PRD `R-03` 一一对应。
- **INV-02**：既有「键盘操作」卡内容与全部现有元素 id 保持不变。
- **INV-03**：不修改任何 `src/**` 游戏逻辑。
- **INV-04**：窄屏（≤640px）下新卡宽度不超过 HUD，不造成横向溢出。

## 验收映射

| AC | Spec | Task | 验证 |
|---|---|---|---|
| AC-01 完成范围全部条目，并通过项目既有验证 | tetris-game R-07 | T1 T2 T3 T4 | 人工 Accept：页面可见新卡且六条说明齐全；仓库根 `npm test` 退出码 0 |

## Risks & Rollback

- 风险：新卡与既有「键盘操作」卡并存造成信息重复。→ 按 D-01 保留两卡，新卡只列 `R-03` 指定条目。
- 风险：窄屏 `.key-row` 两端对齐导致长文案溢出。→ D-02 补防溢出样式，人工在窄屏核对。
- 回滚：还原 `index.html` 与 `styles.css` 即可，无持久化副作用。

## Verification

- 人工 Accept：打开页面，HUD 可见「操作说明 Key」及六条按键说明；窄屏不溢出。
- `npm test`（仓库根）退出码 0。
