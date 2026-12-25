# Proposal: 暂存当前方块，可交换（每回合限一次）

- **Change ID**: `gpd-rnd-issue-1798208769392951443-hold-piece`
- **工单号**: `issue-1798208769392951443`
- **流程**: 启用 `gpd-rnd` / `spec-driven`（分级：L2 标准 / standard）
- **消费方集合 (`consumerKinds`)**: `["web-ui"]`

## Why

现有对局只能看到 Next，玩家无法把当前方块暂存后再换回。本变更补齐经典 Hold：左右 Shift 暂存或交换，同一活动块从出生到锁定只能成功一次，并在 HUD 展示 Hold 预览。

## 现状与依据

- 引擎仅有当前块与 Next：`src/engine.js:56-57`；锁定后出块 `src/engine.js:360-368`。
- `_createPiece` 默认朝向顶部居中：`src/engine.js:78-87`；出生碰撞 Game Over：`src/engine.js:363-368`。
- `getSnapshot` 无 `holdPiece`：`src/engine.js:378-406`。
- 键位：`src/main.js:391-502`；`KeyM` 忽略 `event.repeat`：`src/main.js:494-497`。
- HUD 仅 Next：`index.html:82-93`；`_renderNext`：`src/renderer.js:154-197`。
- 反交底：已支持 1 / 有限支持 7 / 不支持 4。路径 `openspec/prds/gpd-rnd-issue-1798208769392951443-hold-piece/`。handover 机械自检 PASS。LoopForge 下独立评审由下游 design-review 节点执行；本入口记录档位 B 等效：两 md 齐全，澄清结论已关闭全部开放问题。
- 本地记忆：HOT；命中 `tetris-game` R-01/R-05/R-06、`tetris-sound-effects` R1。持久记忆检索：未配置。
- 产品 PRD 交接：未使用 gpd-rnd PRD Lock；消费 LoopForge 澄清结论与本仓 PRD 副本。

## What Changes

1. 引擎新增 Hold 槽与本回合暂存标志；空槽存入并拉 Next，已有暂存则互换。
2. 仅 `playing` 且本回合尚未暂存时，左右 Shift 生效；长按忽略 `event.repeat`。
3. 换出块按 `_createPiece` 默认朝向顶部居中重生；出生碰撞走现有 Game Over。
4. `getSnapshot` 加性增加 `holdPiece`；渲染器增加 Hold 画布，空槽留空。
5. HUD 在 Next 下新增 Hold 卡片；键盘说明补充 Shift；开始/重开清空暂存。
6. 暂存成功播放现有 `rotate` 音效。
7. 补充引擎与回归单测。

## 拆分建议

**触发判定**：单仓单前端、新增 capability `tetris-hold` 并修改 `tetris-game` HUD/开局口径、预估切片 ≤ 10 — 未触发 SHOULD 拆分。

**默认建议**：暂不拆分（档 1：单变更 + 多能力规范 + 任务切片）

## Capabilities

### New Capabilities

- `tetris-hold`：经典 Hold 暂存/交换、每回合一次、Shift 触发、重生与 Game Over、Hold 预览与清空。

### Modified Capabilities

- `tetris-game`：开局/重开同时清空 Hold；HUD 与键位说明增加 Hold/Shift；`getSnapshot` 增加 `holdPiece`。现有移动/旋转/下落/计分/Next 语义保持。

## Impact

- 代码：`src/engine.js`、`src/main.js`、`src/renderer.js`、`index.html`、`styles.css`、`tests/engine.test.js`。
- 契约：`getSnapshot` 加性字段 `holdPiece`；`TetrisRenderer` 构造增加 Hold 画布参数。
- 非目标：不新增按钮、不绑定 C 键、不改计分/音效种类/消行特效、不做每局一次或无限次暂存。
- 回滚：纯局内内存与 HUD，单提交可回退；无持久化迁移。

## 技术选型与核验证据

本变更不引入新协议、新存储或新第三方库。Hold 规则沿用仓内既有出块/碰撞/预览模式。

- 来源：仓内 `src/engine.js:78-87` `_createPiece` 与 `src/engine.js:363-368` 出生碰撞
- 一致结论摘要：换出块复用默认朝向顶部居中出生；出生碰撞沿用现有 Game Over。
- 检索时间：2026-12-25

- 来源：仓内 `src/renderer.js:154-158` `_renderNext` 与 `index.html:82-93` Next 预览
- 一致结论摘要：Hold 预览复用 Next 画布尺寸与空 piece 清屏绘制。
- 检索时间：2026-12-25

选型已锁定：无外部协议选型。

## handover→spec 映射

| 反交底条目 | spec |
|---|---|
| 2.1 R-01 | tetris-hold R-01 |
| 2.2 R-02 | tetris-hold R-02 |
| 2.3 R-03 | tetris-hold R-03 |
| 2.4 R-04 | tetris-hold R-04 |
| 2.5 R-05 | tetris-hold R-05 |
| 2.6 R-06 | tetris-hold R-06 / tetris-game R-01 |
| 2.7 R-07 | tetris-game R-06 |
| 2.8 R-08 | tetris-hold R-07 / tetris-game R-06 |
| 2.9 R-09 | tetris-hold R-08 |
| 2.10 NG-01 | tetris-hold R-09 |
| 2.11 NG-02 | tetris-hold R-09 |
| 2.12 NG-03 | tetris-hold R-03 / R-09 |

## 已关闭的开放问题

无开放项。澄清已锁定：仅左右 Shift、仅 playing、每回合一次、只保留类型、HUD 对齐 Next、重开清空、成功播放 rotate。
