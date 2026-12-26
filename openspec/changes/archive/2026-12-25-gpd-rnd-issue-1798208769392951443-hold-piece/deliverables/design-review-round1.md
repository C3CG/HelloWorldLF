> **P0**: 0 | **P1**: 4 | **P2**: 3
> **mode**: L2-full-round1
> **covered-hashes**: cover=5dd8a27e1ccdb319558b777c19f9760995f8958100ad91e40b4b3a473364903e matrix=e9f357bd2d7e5a8d224e06aa1cc85f939bbff7ca567d63f1cba55c66e800ffaa api=42d8169cea7ad1210168174965fce322cf57c63da91fb8e5882f8c52d5842e34 logic=5087f0ad7f5878f2dad749af0fc27af98f6d78bb3074144a32c8df3dd942bc62 pageEffect=b1e4522944a91cfe1a5ca4fb95e28eb636b5b57a58dd7dd2c46baa2583302e44 impact=b4b8d4fd8de4532b31fef01a2e59c783af2ccc67dc4596d66f87b306a2b21e79
> **reviewed-files**: design.md=840a66575bc12932a026cfa380fff97329e9ab8cacb66a48bc0392d41c1d1341 | deliverables/详细设计说明书.md=783b6dd2ba6ad4da4d4d5ed5cce50bde51fd786d7b388453fa446eda48bcc86a | deliverables/交互矩阵.md=e9f357bd2d7e5a8d224e06aa1cc85f939bbff7ca567d63f1cba55c66e800ffaa | specs/tetris-hold/spec.md=f100fd933c82f149a99adcc1653fda9b327e8a6e6091a80bbe82e5b538f1eb66 | specs/tetris-game/spec.md=b667be3465f1fa2eacdac024e341ab44de590c2af18afca1b51333adc6d31f8e

# 设计评审 round1（独立全量）

- 变更：`gpd-rnd-issue-1798208769392951443-hold-piece`
- 范围：`design.md` / `deliverables/详细设计说明书.md` / `deliverables/交互矩阵.md` / delta specs / UI 底稿
- 结论：**有条件通过**（PASS_WITH_GAPS）。P0=0 放行；P1/P2 转入承接清单，不阻断本门。
- 宿主 `review-standards.md` 仅列 ALG-02 2.1–2.4；本轮同时按节点任务中的通用层、分章节、横切与接口/说明书/原型 MUST 核验。L2 且复用仓内出块/预览模式，不要求独立 challenger。

哈希算法声明：环境无 `computeDesignCoverageHashes` 源码。`cover` = SHA-256(`design.md` + `\n---\n` + `详细设计说明书.md`)；`matrix` = SHA-256(`交互矩阵.md`)；`api`/`logic`/`pageEffect`/`impact` 为对应章节拼接后的 SHA-256。整文件绑定用 `sha256sum` 实跑。

## 1. 设计与条目覆盖

| 设计条目 | 说明 | 对应需求条目 | 证据（file:line） |
|---|---|---|---|
| D-01/D-07 Hold 在引擎，开局清空 | `holdType`+`canHold`；`start()`/`restart()` 清空 | R-06 AC-06 | `src/engine.js:49-57` `97-112` 已核对 |
| D-02 单一 `hold()` | 空槽拉 Next；已有则互换；只留类型 | R-01 R-03 AC-01 AC-02 | `src/engine.js:78-87` `360-368` |
| D-03 锁定后恢复 canHold | 成功上场后才允许再暂存 | R-03 AC-03 | `src/engine.js:330-368` |
| D-04 `holdPiece` | 空为 null；否则 type+默认 matrix | R-07 | `src/engine.js:378-406` 现状无该字段 |
| D-05 ShiftLeft/Right | 忽略 repeat；成功播 rotate | R-02 R-08 | `src/main.js:391-502` `494-497` |
| D-06 HUD Hold 预览 | Next 下 120×72，复用绘制 | R-05 AC-07 | `index.html:82-93` `styles.css:319-324` `408-423` `src/renderer.js:154-197` |
| 出生碰撞 Game Over | 与 `_lockAndAdvance` 同引擎口径 | R-04 AC-04 | `src/engine.js:363-368` |

代码锚点抽查：上表行号与现行源码一致。仓库当前无 Hold / `hold()` / `#hold-canvas`。

## 2. 数据状态断言

| 场景 | 初始状态 | 操作 | 预期数据状态 | 预期界面/接口表现 |
|---|---|---|---|---|
| 空槽暂存 | playing，Hold 空，canHold | Shift | Hold=原当前类型；当前=原 Next；再拉袋刷新 Next；canHold=false | Hold/Next 预览更新 |
| 互换 | playing，Hold 非空，canHold | 锁定后再 Shift | 类型互换，Next 不变 | Hold 显示刚存入类型 |
| 同回合二次 | 本回合已暂存 | 再 Shift | 状态不变，`hold()` false | 无交换、无 rotate |
| 非 playing | idle/paused/gameover | Shift | Hold 与当前块不变 | paused 仍显示已暂存块 |
| 出生碰撞 | 顶行出生格被占 | 有效 Hold | status=gameover，currentPiece=null，Hold 可保留 | 结束覆盖层（矩阵 MX-07） |
| 重开 | Hold 非空 | R / 重开 | holdPiece=null，canHold=true | Hold 画布空 |

主路径状态机与 INV-01～INV-06、矩阵 MX-01～MX-12 无互相否定。空槽消耗 Next、互换不改 Next、每回合一次，与澄清及 spec 一致。

## 3. ALG-02 与说明书 MUST

| 判据 | 结果 |
|---|---|
| 2.1 语义与证据 | 决策有锚点；Hold 归属引擎，禁止只放页面局部变量 |
| 2.2 可验证性 | 主 AC 有映射；见 P1-01、P1-04 |
| 2.3 风险与回滚 | 无落盘；回滚删字段/键位/HUD；非目标明示 |
| 2.4 外部依赖 | 无新协议/第三方库 |
| 接口字段表 | 说明书 §4 一行一路径；用途列未超长。`node scripts/check-api-field-tables.mjs --change …` 脚本不存在，exit 1（MODULE_NOT_FOUND），改手工核表，不因此记字段表 P1 |
| §2.1 时序 | 有主路径+拒绝+出生失败；位于 ADR 前 |
| 七列矩阵 | 仅在 `交互矩阵.md`；说明书未复制整表 |
| §5.3 / §5.4 / §6.3 | 六项质量属性、KISS/DRY/SRP 取舍、证据路径齐全 |
| UI 原型 | `ui-wireframe.html` 可打开；Hold 在 Next 下、空槽留白、Shift 说明可见；与设计无矛盾。像素由人确认 |
| 独立挑战 | L2 复用既有模式，不强制 |

实跑：

- `sha256sum` 被评文件，exit 0（见 reviewed-files）
- `openspec validate gpd-rnd-issue-1798208769392951443-hold-piece --strict`，exit 0
- `node scripts/check-api-field-tables.mjs --change openspec/changes/gpd-rnd-issue-1798208769392951443-hold-piece`，exit 1，Cannot find module

## 4. 缺陷表（四列 MUST）

| 位置 | 判据 | 缺陷 | 修复方向 |
|---|---|---|---|
| `design.md` §8 AC-04；`tasks.md` 任务 6 | ALG-02 2.2 | AC-04 只映射「出生碰撞」单测，未把「换出块默认朝向、顶部居中、丢弃原旋转与位置」写成可判定断言。实现可只测 Game Over 仍声称覆盖 AC-04。 | 在验收映射与任务 6 增加：移动/旋转后 Hold，新块 `row===0`、默认 matrix、col 与 `_createPiece` 一致。 |
| `design.md` D-05；PRD AC-04「按现有规则 Game Over」 | ALG-02 2.2 / 关键失败 | Hold 成功仅写 `play('rotate')` 与 `syncUi()`。锁定后出生碰撞的现路径还会 `play('gameOver')` 并 `triggerGameOverExplosion`（`src/main.js:58-61` `86-91` `545-561`）。`syncUi` 能出覆盖层，但「现有规则」的结束音效/爆炸未规定，验收会分裂。 | 在 D-05 写明：`hold()` 后若进入 gameover，复用锁定出生碰撞的 gameOver 音效与爆炸/结算，再 `syncUi()`；rotate 是否仍播一并写死。 |
| `design.md` D-05；`src/main.js:447` `483` | ALG-02 2.1 / 边界 | 锁定出块后主循环会 `dropAccumulator=0`。Hold 换上新块只写 `syncUi()`，未规定是否清零下落累计。新块可能在残余间隔内立刻下落，与「顶部居中出生」的可玩预期不一致。 | 明示 Hold 成功上场后是否与锁定出块一样重置 `dropAccumulator`（及是否重置 `lastFrameTime`），并补一条可观察断言。 |
| `specs/tetris-hold/spec.md` R-08；`design.md` §8；`tasks.md` 任务 7 | ALG-02 2.2 | R-08 要求成功播 rotate、失败不播。§8 只覆盖 PRD AC-01～08；任务 7 人工 Accept 未列音效。音效验收无落点。 | 把 R-08 写入验收映射；任务 6 或 7 增加成功有 rotate、拒绝无 rotate 的检查。 |
| `design.md` INV-02 vs D-03 | ALG-02 2.1 | INV-02 写 canHold 在「成功锁定并生成下一块后为真」；D-03 写锁定或出生 gameover 时保持 false。实现可能在出生失败后仍把 canHold 置真。 | 把 INV-02 改成与 D-03 同一口径：仅当新块成功成为 `currentPiece` 后 canHold 为真。 |
| `deliverables/交互矩阵.md` MX-12 | ALG-02 2.2 | 「继续后可在新回合规则下暂存」未区分：暂停前本回合已暂存则继续后仍不可 Hold。 | 改成：继续后仍遵守本回合 canHold，不因暂停恢复次数。 |
| `deliverables/ui-wireframe.md`；`ui-wireframe.html` | UI 决策材料 | 摘要未给 3 个确认问题；主屏只画空 Hold，未画已暂存预览。主操作仍可判断，不阻断。 | 摘要补 3 问；如需人确认有块外观，主屏或一处差异画出默认朝向 Hold 块。 |

无 P0：未见范围互相否定、主路径不可验收、回滚缺失或锚点失实。

## 5. 结论

> **P0**: 0 | **P1**: 4 | **P2**: 3

Verdict：PASS_WITH_GAPS

P1/P2 见 `deliverables/carry-over-list.md`。被评文件以文首 `reviewed-files` 为准；其后任一登记文件变更则本轮通过失效。
