# Code Review Report (Slice CR)

- **Change ID**: `gpd-rnd-issue-1798208769392951443-hold-piece`
- **Scope**: full（首轮完整切片审查）
- **Reviewer**: CR（独立只审不改）
- **Verdict**: PASS

```text
Verdict: PASS
```

## 1. CR 五步法

| 步骤 | 结果 | 证据 |
|---|---|---|
| 1. 收集 | PASS | 工作区根非 git；业务仓 `HelloWorldLF` `git status --short` 25 文件，`git diff --stat` `+1640/-9`。Impact：`src/engine.js`、`src/main.js`、`src/renderer.js`、`index.html`、`styles.css`、`tests/engine.test.js` |
| 2. L0 | PASS | tracked 修改仅 Impact 内上述源码/测试/`index.html`；无 `db-scripts/**`、无密钥、无无关模块或启停脚本 |
| 3. L1/L2 外 | PASS | 无 Impact 外业务源码修改。`styles.css` 在 Impact 但未改，与 D-06「不改 `.hud` 224px、复用 Next 样式」一致 |
| 4. L1 一致性 | PASS | 对照 tetris-hold R-01–R-09、tetris-game R-01/R-06、D-01–D-07、INV-01–INV-06、MX-01–MX-12；无阻断项 |
| 5. untracked | PASS | 无 `??`。新增为 intent-to-add：本 change 工件与 `openspec/prds/gpd-rnd-issue-1798208769392951443-hold-piece/**` 反交底 |

**L1/L2 外路径与 change 关系（不判越界 FAIL）**

- `openspec/changes/gpd-rnd-issue-1798208769392951443-hold-piece/**`：L2。
- `openspec/prds/gpd-rnd-issue-1798208769392951443-hold-piece.md` 与同名目录：本 change 反交底工件。

证据包：本 change 无 `deliverables/evidence/evidence.json`。测试命令与退出码只读引用 `deliverables/dev-log.md`（`npm test` 退出码 0，69 pass）；CR 未重跑测试或截图。

## 2. L1 设计一致性摘要

- **D-01 / INV-01 / INV-03**：`src/engine.js:58-59,114-116` 引擎持有 `holdType`/`canHold`；仅 `playing` 且有当前块且 `canHold` 时改状态。Hold 只存类型。
- **D-02 / INV-04**：`src/engine.js:119-137` 空槽用 Next 类型 `_createPiece` 并 `_pullFromBag`；互换不改 Next；成功后 `canHold=false`；出生碰撞仍返回 `true`。
- **D-03 / INV-02 / INV-06**：`src/engine.js:367-401` 锁定成功上场后 `canHold=true`；锁定或出生 `gameover` 保持 `false`；Hold 保留至重开。实现口径对齐 D-03（严于 INV-02 原文）。
- **D-04**：`src/engine.js:433-438` 空槽 `holdPiece=null`，否则 `{ type, matrix }` 默认形状克隆；未导出 `canHold`。
- **D-05 / R-02 / R-08**：`src/main.js:500-519` 仅 `ShiftLeft`/`ShiftRight`，忽略 `event.repeat`；`hold()` 真才 `play('rotate')` 并 `syncUi()`。Shift 未入 `PREVENT_DEFAULT_CODES`（`src/main.js:32-38`）。无 `KeyC`。出生 Game Over 复用 `gameOver` 音效与 `dispatchLockEffects`（承接设计评审 P1-02）；成功后 `dropAccumulator=0`（承接 P1-03）。
- **D-06 / R-05**：`index.html:95-106,153` Next 下 Hold 卡片 `#hold-canvas` 120×72，无暂存按钮；`src/renderer.js:157-207` 共用预览绘制，空 `holdPiece` 清屏；`src/main.js:123,159` 传入 Hold 画布。暂停 `syncUi`→`renderer.render`（`src/main.js:385-388,314`），HUD 在棋盘覆盖层外。
- **D-07 / R-06**：`src/engine.js:109-110,140-141` `start()`/`restart()` 清空 Hold 并恢复 `canHold`。
- **R-04**：换出块走 `_createPiece`（`src/engine.js:80-88,122-125`）；`tick`/`move*` 在非 `playing` 拒绝（`src/engine.js:203-205,296-297`）。
- **R-09**：diff 未改移动/旋转/下落/计分公式与音效种类。

非阻断观察：Hold 成功且出生 Game Over 时先 `rotate` 再 `gameOver`（`src/main.js:507-509`），与 R-08「成功播 rotate」及现有结束规则同时成立。本节点无浏览器工具，HUD 像素与左右 Shift 手感未做真实渲染验收（任务 7）。

## 3. 覆盖负查（按条目 ID 定位）

本 change 无独立 `deliverables/条目清单.md` / 条目追溯表。按 spec R、design D/INV、交互矩阵 MX、AC 逐条定位，未整份灌入设计文档。

| 条目 ID | 任务 | 实现锚点 | 测试证据 | 判定 |
|---|---|---|---|---|
| D-01 | 1 | `src/engine.js:58-59` | `tests/engine.test.js:680-688` | 已覆盖 |
| D-02 | 1 | `src/engine.js:114-137` | `tests/engine.test.js:691-714,736-764` | 已覆盖 |
| D-03 | 1 | `src/engine.js:394-401` | `tests/engine.test.js:736-749` | 已覆盖 |
| D-04 | 2 | `src/engine.js:433-438` | `tests/engine.test.js:681-688,700-701` | 已覆盖 |
| D-05 | 4 | `src/main.js:500-519` | 任务 4 指定对照 MX-04/05/06；引擎侧 `tests/engine.test.js:766-812` | 已覆盖（页面键位无单测，任务 7） |
| D-06 | 3,5 | `index.html:95-106`，`src/renderer.js:200-207`，`src/main.js:159` | 任务 3/5 指定代码与 DOM 对照：`#hold-canvas`、Shift 文案 | 已覆盖（无渲染单测/截图，任务 7） |
| D-07 | 1 | `src/engine.js:109-110,140-141` | `tests/engine.test.js:834-846` | 已覆盖 |
| INV-01 | 1 | `src/engine.js:119,128,433-437` | `tests/engine.test.js:700-701,716-733` | 已覆盖 |
| INV-02 | 1 | `src/engine.js:129,397-400` | `tests/engine.test.js:713,766-771` | 已覆盖 |
| INV-03 | 1 | `src/engine.js:114-116` | `tests/engine.test.js:779-812` | 已覆盖 |
| INV-04 | 1 | `src/engine.js:121-126` | `tests/engine.test.js:691-714,736-764` | 已覆盖 |
| INV-05 | 1 | `src/engine.js:109-110` | `tests/engine.test.js:834-846` | 已覆盖 |
| INV-06 | 1 | `src/engine.js:131-134` | `tests/engine.test.js:814-826` | 已覆盖 |
| tetris-hold R-01 | 1,6 | `src/engine.js:121-128` | `tests/engine.test.js:691-714,736-764` | 已覆盖 |
| tetris-hold R-02 | 4,6 | `src/main.js:500-505`，`src/engine.js:114-116` | 非 playing：`tests/engine.test.js:779-812`；Shift/repeat 为任务 4 对照 + 任务 7 | 已覆盖（页面键位无自动化） |
| tetris-hold R-03 | 1,6 | `src/engine.js:114-116,129,400` | `tests/engine.test.js:766-777,736-749,848-854` | 已覆盖 |
| tetris-hold R-04 | 1,6 | `src/engine.js:80-88,122-136` | `tests/engine.test.js:716-733,814-826` | 已覆盖 |
| tetris-hold R-05 | 3,5 | `src/renderer.js:157-160,200-207`，`src/main.js:385-388` | 任务 3 代码对照；暂停拒绝 `tests/engine.test.js:785-792` | 已覆盖（预览像素任务 7） |
| tetris-hold R-06 | 1,6 | `src/engine.js:109-110,140-141` | `tests/engine.test.js:828-846` | 已覆盖 |
| tetris-hold R-07 | 2,6 | `src/engine.js:427-438` | `tests/engine.test.js:681-688`；既有 Next `tests/engine.test.js:52-66` | 已覆盖 |
| tetris-hold R-08 | 4 | `src/main.js:506-507` | 任务 4 指定对照；`handleKeyDown` 未导出，无音效单测 | 已覆盖（实现有、自动化测试无；不误报为无实现） |
| tetris-hold R-09 | 4,5 | `src/main.js:500-501`，`index.html:108-111` | 任务 5 DOM：无暂存按钮；源码无 `KeyC` | 已覆盖 |
| tetris-game R-01 | 1,6 | `src/engine.js:99-111` | `tests/engine.test.js:52-66,834-846` | 已覆盖 |
| tetris-game R-06 | 4,5 | `index.html:150-155`，`src/main.js:402-498` | 任务 5 DOM Shift 行；既有操控单测仍在 `tests/engine.test.js:87-214` | 已覆盖 |
| MX-01 | 1 | `src/engine.js:99-111`，`src/main.js:366-376` | `tests/engine.test.js:681-688` | 已覆盖 |
| MX-02 | 1,4 | `src/engine.js:121-123`，`src/main.js:500-518` | `tests/engine.test.js:691-714` | 已覆盖 |
| MX-03 | 1 | `src/engine.js:124-126` | `tests/engine.test.js:736-764` | 已覆盖 |
| MX-04 | 1,4 | `src/engine.js:114-116`，`src/main.js:506-507` | `tests/engine.test.js:766-777` | 已覆盖 |
| MX-05 | 1,4 | `src/engine.js:114-116` | `tests/engine.test.js:779-812` | 已覆盖 |
| MX-06 | 4 | `src/main.js:502-504` | 任务 4 对照；无页面单测 | 已覆盖（任务 7） |
| MX-07 | 1,4 | `src/engine.js:131-134`，`src/main.js:508-515` | `tests/engine.test.js:814-826` | 已覆盖 |
| MX-08 | 1 | `src/engine.js:140-141`，`src/main.js:366-376` | `tests/engine.test.js:828-846` | 已覆盖 |
| MX-09 | 5 | `index.html:153` | 任务 5 DOM 对照 | 已覆盖 |
| MX-10 | 6 | 既有 `src/main.js:403-487` 未改语义 | `tests/engine.test.js:87-214` | 已覆盖 |
| MX-11 | 1 | `src/engine.js:296-321,360-401` 不改 `holdType` | 锁定后再换 `tests/engine.test.js:736-749` | 已覆盖 |
| MX-12 | 1,3 | `src/engine.js:144-157`，`src/main.js:385-388` | `tests/engine.test.js:785-792,848-854` | 已覆盖 |
| AC-01 | 6 | 同 R-01 | `tests/engine.test.js:691-714` | 已覆盖 |
| AC-02 | 6 | 同 R-03 互换 | `tests/engine.test.js:736-764` | 已覆盖 |
| AC-03 | 6 | 同 R-03 二次拒绝 | `tests/engine.test.js:766-777` | 已覆盖 |
| AC-04 | 6 | 同 R-04 | `tests/engine.test.js:716-733,814-826` | 已覆盖 |
| AC-05 | 6 | 同 R-02 | `tests/engine.test.js:779-812` | 已覆盖 |
| AC-06 | 6 | 同 R-06 | `tests/engine.test.js:834-846` | 已覆盖 |
| AC-07 | 5 | `index.html:153` | 任务 5 DOM | 已覆盖 |
| AC-08 | 6 | 既有键位与 Next | `tests/engine.test.js:52-66,87-214` | 已覆盖 |

**未覆盖项（缺口类型分列，不合并）**

- 「无实现锚点」：无。
- 「无测试证据」：无（上表条目均有任务归属的实现锚点，以及任务指定的单测 / 代码或 DOM 对照证据）。页面 Shift/repeat、Hold 像素与 rotate 音效无自动化断言，属任务 7 / TE 范围，不记为实现缺口。

## 4. 结论

无 L0 命中、无越界、无设计偏离阻断。Hold 规则在引擎，输入/HUD/预览按 D-05/D-06 落地。

```text
Verdict: PASS
```
