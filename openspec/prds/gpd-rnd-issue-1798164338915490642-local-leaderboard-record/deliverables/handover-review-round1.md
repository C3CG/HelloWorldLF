> **P0**: 1 | **P1**: 0 | **P2**: 2

# 反交底评审 round1

- 评审角色：独立反交底评审（不继承作者推理；未读取任何 `*-review-round*.md`）
- 评审范围：`prd.md` 第 3–4 章、`prd-analysis.md`、`code-evidence.md`；抽查锚点对应源码
- 标准：`review-standards.md` 通用约定 + ALG-05
- 结论：**FAIL**

## 核验摘要

| 判据 | 结果 |
|---|---|
| PRD 第 3–4 章 R-01～R-07、NG-01～NG-03 均映射到需求分析第 2 章 | 通过（2.1–2.10 一一对应） |
| 支持度评级与锚点/源码一致 | 通过（抽查见下） |
| 非「已支持」条目含 `path:line` | 通过 |
| 「有限支持 / 不支持」未写复用/无需开发 | 通过（策略为新建或扩展） |
| `consumerKinds` 为列表且含 `web-ui` | 通过（`["web-ui"]`） |
| 交底未创建本需求 OpenSpec change/proposal/specs | 通过（交底目录仅 PRD/需求分析/锚点/`req-handover.md`；`openspec/specs/` 无本需求条目） |
| 梳理统计与第 2 章计数一致 | 通过（已支持 3 / 有限支持 4 / 不支持 3 / 合计 10） |
| ALG-05 §5.1 矩阵列齐全、行号与强度齐全 | 通过 |
| ALG-05 §5.2 每条 PRD 条目出现在支持度矩阵 | **未通过** |

### 支持度抽查（独立对照源码）

- R-01 `不支持`：`src/storage.js` 仅最高分与音效偏好；`src/constants.js:89-91` 仅 `tetris_high_score_v1` / `tetris_audio_prefs_v1`。成立。
- R-02 `不支持`：无入榜函数；`src/main.js:246-249` 仅更新结算文案。成立。
- R-03 `有限支持`：`loadHighScore`/`saveHighScore`（`src/storage.js:22-61`）与 `tests/engine.test.js:514-544` 已覆盖旧 key 静默降级；排行榜 JSON 列表不存在。成立。策略为扩展。
- R-04 `不支持`：`index.html:10-137` 仅棋盘+HUD；`.game-shell` 布局见 `styles.css:34-44`、`511-524`。成立。
- R-05 `有限支持`：结算层 `#overlay-gameover` / `#gameover-settlement` 已存在（`index.html:40-47`）；对局中 `src/main.js:227-230` 即时写最高分，结算比较必须用开局基线。无徽章、无基线。成立。
- R-06 `有限支持`：`styles.css:194-205` 与 `src/main.js:145-147` 已有 reduced-motion；破纪录样式不存在。成立。
- R-07 `有限支持`：现有 Storage 套件与 `package.json:7` 测试入口可扩展；排行榜/破纪录单测不存在。成立。
- NG-01～NG-03 `已支持`：当前无排行榜写入、无对局中破纪录浮层、无网络榜与记录管理 UI。作为非目标的现状排除成立；策略写「复用」不触发「有限支持/不支持不得复用」条款。

仓库内无 `leaderboard` / `loadLeaderboard` / `commitGameOverScore` 实现，与「能力尚未落地」一致。

## 缺陷表

| 位置 | 判据 | 缺陷 | 修复方向 |
|---|---|---|---|
| `code-evidence.md` 支持度矩阵「条目ID」列 | ALG-05 §5.2：每条 PRD 条目必须在矩阵中出现；未出现记 P0 | 矩阵条目ID 为 A-01～A-13，未出现 R-01～R-07、NG-01～NG-03。需求分析第 2 章虽已映射，但 PRD 条目未进入 ALG-05 固定列矩阵，门禁无法按条目核对支持度。 | 将矩阵改为（或增补）以 PRD 条目ID 为主键的行：每条 R/NG 至少一行，列保持「条目ID \| 类型 \| 路径:行号 \| 说明 \| 强度」；现有 A-xx 可作为说明中的交叉引用，不得替代 PRD 条目出现。 |
| `code-evidence.md` A-13；`src/main.js:246` | 支持度/锚点须被源码证实；ALG-05 强度须与证据相符 | A-13 写「Game Over 时 `syncUi` 会被重复调用」并标「已证实」。抽查：`syncUi` 在落入 GAMEOVER 的那次操作后调用；此后 `frame` 仅在 `PLAYING` 时调用 `syncUi`（`src/main.js:449-481`），方向键/软降在非 PLAYING 时引擎直接返回，通常不会再次 `syncUi`。「结算停留期间每帧重复调用」未被当前控制流证实。边沿一次写入仍是合理实现约束，但该反例的因果表述过强。 | 将 A-13 改为可证实表述：入榜若挂在 `syncUi` 的 GAMEOVER 分支，须防同一局重复提交；强度改为「部分证实」，或改引真正会再次进入该分支的调用点并给出行号。 |
| `prd-analysis.md` §2.10；锚点 A-10 | 支持度评级须由锚点充分证明 | NG-03「已支持」仅挂 A-10 `package.json:7`（测试脚本行）。该行只能证明测试命令，不能单独证明「无在线榜、无昵称、无清空/删除 UI」。`package.json` 全文为零依赖、`index.html` 无对应控件，结论本身可成立，但所引锚点不足。 | 为 NG-03 增补可核对锚点，例如 `package.json:1-8`（零依赖、无网络客户端）与 `index.html` 无昵称/清空/删除控件的行号；A-10 保留给 R-07 测试入口。 |

## 结论

**FAIL**。P0=1：ALG-05 支持度矩阵未收录 PRD 第 3–4 章条目，阻断进入下一门禁。第 2 章映射、评级方向、非已支持锚点、策略用语、`consumerKinds`、统计表与交底未自建 OpenSpec change 等项通过。P2 两项不单独阻断，但须在改稿时一并修正锚点表述。P0 清零后方可复评。
