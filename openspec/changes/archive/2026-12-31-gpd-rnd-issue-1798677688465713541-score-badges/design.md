# Design: 本局积分徽章

## Context

- 本局分数：`src/engine.js:51` 初始化 `this.score = 0`；`src/engine.js:91-97` `_addScore` 为唯一加分入口；`src/engine.js:99-112` / `140-142` 开局与重开归零。
- 快照：`src/engine.js:411-444` `getSnapshot()` 已含 `score`，无徽章字段。
- HUD：`index.html:63-79` `.stat-grid` 四张卡片；`src/main.js:146-149` 绑定 DOM；`src/main.js:314-340` `syncUi` 刷新分数/最高分/等级/消行，最高分升高时 `saveHighScore`（`src/storage.js:49-63`）。
- 样式：`styles.css:377-401` 已有 `.card` / `.card-label` / `.card-value`。
- 无徽章存储键。无跨模块消费者。无实时推送。界面改动仅为 HUD 只读卡片，无新操作，不产出交互矩阵。

## Goals / Non-Goals

- Goals：按本局 `score` 派生 ⭐/🌙 并在 HUD 实时展示；开局/重开/刷新清零；最高分逻辑不变。
- Non-Goals：见 proposal.md 与 PRD 第 4 节。

## Decisions

- **D-01 徽章由本局 score 纯派生，不另存状态**  
  累计⭐ = `floor(score/100)`，🌙 = `floor(累计⭐/10)`，剩余⭐ = `累计⭐ % 10`。一次跨多个整百自然一次得到多个 ⭐；满十兑换由取模/整除立即体现。  
  被否备选：在 `_addScore` 内累加徽章计数。否因：需在 `start`/`restart` 额外清零，且与「由 score 派生」假设不一致。

- **D-02 派生函数独立可测，引擎计分不改**  
  新增纯函数（建议 `src/badges.js` 的 `deriveScoreBadges(score)`），非法或负分按 0 处理。`TetrisEngine` 计分、升级、最高分比较保持现状。  
  被否备选：把徽章字段写入 `getSnapshot()`。否因：HUD 已能读 `snap.score`，不必扩大引擎快照契约。

- **D-03 HUD 卡片 + syncUi 刷新**  
  在 `index.html` `.stat-grid` 消行卡片后增加「徽章」`.card`（可用 `span-2` 以容纳 ⭐/🌙）。`initGame` 绑定节点，`syncUi` 每次用 `deriveScoreBadges(snap.score)` 更新文案。展示格式固定为 `{剩余⭐} ⭐ · {🌙} 🌙`（例如 `0 ⭐ · 0 🌙`、`1 ⭐ · 1 🌙`）。PRD `AC-01`/`AC-04` 与 tasks 中的「N 个 ⭐、M 个 🌙」只验收剩余 ⭐ 与 🌙 的数量；HUD 字符串以本条 D-03 为准，数量一致即视为同一口径。样式跟随 `.card`，必要时只加最小排版。待开始时 `score` 为 0，卡片仍可见。

- **D-04 不持久化、不改最高分**  
  不新增 `localStorage` 键；不改 `loadHighScore` / `saveHighScore`。刷新后引擎重建，`score=0`，徽章自然为 0。

## 接口与状态

| 字段 | 类型 | 含义 | 消费者 |
|---|---|---|---|
| `score` | 非负整数 | 本局总分（既有） | `deriveScoreBadges`、HUD 分数卡 |
| `stars` | 0–9 整数 | 剩余 ⭐ | HUD「徽章」 |
| `moons` | 非负整数 | 已兑换 🌙 | HUD「徽章」 |

判定真值（与文字口径一致）：

| score | 累计⭐ | 剩余⭐ | 🌙 |
|---|---|---|---|
| 0 | 0 | 0 | 0 |
| 99 | 0 | 0 | 0 |
| 100 | 1 | 1 | 0 |
| 200 | 2 | 2 | 0 |
| 300 | 3 | 3 | 0 |
| 1000 | 10 | 0 | 1 |
| 1100 | 11 | 1 | 1 |
| 2000 | 20 | 0 | 2 |

不变量：

- **INV-01**：徽章只依赖当前本局 `score`，与加分来源（软降/硬降/消行）无关。
- **INV-02**：`0 ≤ stars ≤ 9`，`moons = floor(floor(score/100)/10)`，`stars = floor(score/100) % 10`。
- **INV-03**：`start`/`restart`/刷新后 `score=0` ⇒ 徽章为 0 ⭐、0 🌙。
- **INV-04**：暂停、继续、Game Over 不改变 `score`，徽章保持本局当前值。
- **INV-05**：最高分读写路径与存储键不变；徽章不落盘。

失败策略：`score` 非有限非负整数时按 0 派生，避免 HUD 显示 `NaN`。生产路径传入 `snap.score`。

## 验收映射

| AC | Spec | Task | 验证 |
|---|---|---|---|
| AC-01 开局或重开后 HUD 徽章为 0 ⭐、0 🌙 | tetris-score-badges R-03 | T2 T3 T4 | 派生函数 + HUD 初始/重开 |
| AC-02 99 分 0 ⭐；100 分 1 ⭐；200 分 2 ⭐ | tetris-score-badges R-01 | T1 T4 | `deriveScoreBadges` 单测 |
| AC-03 一次跨多个整百一次发多个 ⭐ | tetris-score-badges R-01 | T1 T4 | score 0→300 单测 |
| AC-04 1000/1100/2000 分兑换 | tetris-score-badges R-02 | T1 T3 T4 | 真值表单测 + HUD 展示 |
| AC-05 软降硬降消行跨整百同一规则 | tetris-score-badges R-01 | T1 T3 T4 | 派生只读 score；回归计分 |
| AC-06 暂停继续 Game Over 仍显示；重开或刷新清零 | tetris-score-badges R-03 R-04 | T2 T3 T4 | syncUi 不按状态清徽章；重开 score=0 |
| AC-07 最高分 localStorage 逻辑不变 | tetris-game R-06；tetris-score-badges R-03 | T3 T4 | 既有最高分用例 + 无新存储键 |

## Risks & Rollback

- 风险：`.stat-grid` 增卡导致窄屏拥挤。→ 跟随现有 `.card`，必要时 `span-2`，不改棋盘尺寸。
- 风险：误把徽章写入 `localStorage` 或改最高分键。→ INV-05；实现禁止改 `src/storage.js`。
- 回滚：回退 `index.html`、`src/main.js`、派生模块、样式与测试即可。

## Verification

- `npm test`（仓库根）退出码 0。
- 人工 Accept：开局 HUD 为 `0 ⭐ · 0 🌙`；分数到 100 为 `1 ⭐ · 0 🌙`；到 1000/1100/2000 时卡片分别为 `0 ⭐ · 1 🌙`、`1 ⭐ · 1 🌙`、`0 ⭐ · 2 🌙`。数量口径与 PRD AC 一致，字符串以 D-03 为准。
