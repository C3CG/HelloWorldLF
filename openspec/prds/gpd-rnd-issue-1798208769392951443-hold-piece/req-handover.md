# 需求分析文档

- prd-id：`gpd-rnd-issue-1798208769392951443-hold-piece`
- 工单号：`issue-1798208769392951443`
- 消费方集合 `consumerKinds`：`["web-ui"]`
- `codingScope`：本仓前端 `src/`、`index.html`、`styles.css`、`tests/`
- `contractScope`：同页 DOM、`TetrisEngine.getSnapshot` 与 `TetrisRenderer`；无 HTTP/跨仓契约
- `coDesignDeclineReason`：无（单仓 web-ui，探测 `suggestedAsk=false`）
- 持久记忆检索：未配置（`.gpd-rnd/rag.yaml` 不存在）
- 本地双索引：HOT；命中 `tetris-game` R-01/R-05/R-06、`tetris-sound-effects` R1

## 第一章：需求背景

### 1.1 设计目标

在现有俄罗斯方块中实现经典 Hold：暂存当前方块并可与已暂存方块交换；同一活动方块从出生到锁定只能成功暂存一次。触发仅左右 Shift；仅 `playing` 可用。HUD 在 Next 旁新增 Hold 预览。

### 1.2 系统现状

- 引擎状态机为 `idle/playing/paused/gameover`（`src/constants.js:4-9`，`src/engine.js:49`）。
- 开局生成当前块与 Next（`src/engine.js:97-107`）；锁定后用 Next 类型重生并再拉袋（`src/engine.js:360-368`）。
- `_createPiece` 以默认朝向、顶部居中出生（`src/engine.js:78-87`）；出生碰撞走 Game Over（`src/engine.js:363-368`）。
- `getSnapshot` 导出 `currentPiece`/`nextPiece`，无 `holdPiece`（`src/engine.js:378-406`）。
- 键位在 `handleKeyDown`（`src/main.js:391-502`）；`KeyM` 忽略 `event.repeat`（`src/main.js:494-497`）。无 Shift 分支。
- HUD 仅有 Next 卡片与 120×72 预览（`index.html:82-93`）；渲染 `_renderNext`（`src/renderer.js:154-197`）。
- 键盘说明无暂存键（`index.html:134-142`）。
- 无 Hold 槽、无每回合暂存标志、无对应单测。

差距：缺 Hold 状态、Shift 入口、每回合一次规则、Hold 预览与键位说明。

### 1.3 跨端探测

- 命令：`gpd-rnd detect-workspace --target /workspace/HelloWorldLF --json`，退出码 `0`。
- 结果：`units=1`，`kind=node`；stdout 未给出 `providerPresent`/`suggestedAsk`。
- 判定：纯前端静态页，无独立契约提供方；`consumerKinds=["web-ui"]`；不发起跨端统筹 Ask。

## 第二章：需求梳理

### 2.1 经典 Hold 空槽存入与已有互换（对应 PRD R-01）

**PRD 目标摘要**：空槽存入当前块并让 Next 成为当前块；已有暂存则互换。

**代码支持度**：`不支持`

**现状分析**：引擎仅有 `currentPiece`/`nextPiece`（`src/engine.js:56-57`），无 Hold 槽。锁定出块路径见 `src/engine.js:360-361`。矩阵行 R-01。

**初步实现策略**：新建

**待确认**：无

### 2.2 Shift 触发与非 playing 拒绝（对应 PRD R-02）

**PRD 目标摘要**：仅左右 Shift、仅 playing；idle/paused/gameover 不暂存；忽略长按 repeat。

**代码支持度**：`有限支持`

**现状分析**：`handleKeyDown` 已按 `event.code` 分发（`src/main.js:391-502`），`KeyM` 已忽略 `event.repeat`（`src/main.js:494-497`）。无 `ShiftLeft`/`ShiftRight` 分支。移动类操作在非 playing 由引擎返回 false（如 `src/engine.js:173-175`）。矩阵行 R-02。

**初步实现策略**：扩展

**待确认**：无

### 2.3 每回合只能成功暂存一次（对应 PRD R-03）

**PRD 目标摘要**：活动块从出生到锁定为一回合；锁定前再次 Shift 无效；暂存后新上场块锁定前也不能再暂存。

**代码支持度**：`不支持`

**现状分析**：无回合暂存标志。锁定推进在 `_lockAndAdvance`（`src/engine.js:330-368`）。矩阵行 R-03。

**初步实现策略**：新建

**待确认**：无

### 2.4 换出块默认朝向顶部居中重生，出生碰撞 Game Over（对应 PRD R-04）

**PRD 目标摘要**：只保留类型；按 `_createPiece` 重生；出生碰撞按现有 Game Over。

**代码支持度**：`有限支持`

**现状分析**：`_createPiece` 已默认朝向顶部居中（`src/engine.js:78-87`）。锁定后出生碰撞已切 `gameover` 并清空当前块（`src/engine.js:363-368`）。Hold 换出尚未调用该路径。矩阵行 R-04。

**初步实现策略**：扩展

**待确认**：无

### 2.5 HUD Hold 预览对齐 Next（对应 PRD R-05）

**PRD 目标摘要**：Next 旁新增 Hold 卡片，120×72，空槽留空，暂停仍显示。

**代码支持度**：`有限支持`

**现状分析**：Next 卡片与画布已存在（`index.html:82-93`），`.hud` 宽 224px（`styles.css:319-324`），`.next-box`/`.next-canvas`（`styles.css:408-423`）。`_renderNext` 在无 piece 时清空画布（`src/renderer.js:154-158`）。渲染器构造只接收 board/next 画布（`src/renderer.js:30-41`，`src/main.js:158`）。无 Hold DOM。矩阵行 R-05。

**初步实现策略**：扩展

**待确认**：无

### 2.6 开始/重开清空暂存（对应 PRD R-06）

**PRD 目标摘要**：开始与重开后 Hold 为空。

**代码支持度**：`有限支持`

**现状分析**：`start()` 重置棋盘与当前/Next（`src/engine.js:97-107`），`restart()` 调用 `start()`（`src/engine.js:110-112`），页面入口 `startOrRestart`（`src/main.js:365-376`）。无 Hold 可清。矩阵行 R-06。

**初步实现策略**：扩展

**待确认**：无

### 2.7 键盘说明补充 Shift（对应 PRD R-07）

**PRD 目标摘要**：键盘操作说明可见 Shift 暂存。

**代码支持度**：`有限支持`

**现状分析**：键位卡片已列出移动/旋转/下落/暂停/静音（`index.html:134-142`），无暂存行。矩阵行 R-07。

**初步实现策略**：扩展

**待确认**：无

### 2.8 回归现有键位与 Next，快照增加 holdPiece（对应 PRD R-08）

**PRD 目标摘要**：现有键位与 Next 预览保持可用；`getSnapshot` 增加 `holdPiece`。

**代码支持度**：`有限支持`

**现状分析**：现有键位与 Next 已工作（`src/main.js:401-497`，`src/renderer.js:194-197`）。快照尚无 `holdPiece`（`src/engine.js:378-406`）。矩阵行 R-08。

**初步实现策略**：扩展

**待确认**：无

### 2.9 暂存成功播放现有 rotate 音效（对应 PRD R-09）

**PRD 目标摘要**：成功暂存播放现有 rotate，不新增音效类型。

**代码支持度**：`有限支持`

**现状分析**：旋转成功时 `soundEngine.play('rotate')`（`src/main.js:452-456`）；`SoundEngine` 已实现 `rotate`（`src/audio.js:199-208`）。Hold 尚未接入。矩阵行 R-09。

**初步实现策略**：扩展

**待确认**：无

### 2.10 非目标：不新增按钮、不绑定 C 键（对应 PRD NG-01）

**PRD 目标摘要**：不新增暂存按钮，不绑定 C 键。

**代码支持度**：`已支持`

**现状分析**：操作区仅开始/重开（`index.html:95-98`）；`handleKeyDown` 无 `KeyC`（`src/main.js:401-501`）。本迭代保持不新增。矩阵行 NG-01。

**初步实现策略**：复用

**待确认**：无

### 2.11 非目标：不改移动旋转下落计分音效种类与消行特效（对应 PRD NG-02）

**PRD 目标摘要**：不改既有玩法、音效种类与消行特效。

**代码支持度**：`已支持`

**现状分析**：移动/旋转/下落/计分在 `src/engine.js:173-309`；音效种类在 `src/audio.js`；消行特效在 `src/effects.js`。本迭代不改这些路径语义。矩阵行 NG-02。

**初步实现策略**：复用

**待确认**：无

### 2.12 非目标：不做每局仅一次或无限次暂存（对应 PRD NG-03）

**PRD 目标摘要**：暂存按每回合一次，不是每局一次，也不是无限次。

**代码支持度**：`不支持`

**现状分析**：当前无 Hold（`src/engine.js:56-57`），不存在每回合一次规则。本迭代按每回合一次新建，禁止做成整局一次或无限制连按。矩阵行 NG-03。

**初步实现策略**：新建

**待确认**：无

## 第三章：前端联调视图

本仓即 web-ui。无独立后端 API。页面契约：

| 契约 | 说明 |
|---|---|
| `#hold-canvas` | HUD 中 Next 下方 Hold 预览画布，120×72 |
| `#next-canvas` | 既有 Next 预览，行为保持 |
| `engine.hold()` / `getSnapshot().holdPiece` | 同页引擎快照；空槽为 `null` |
| `ShiftLeft` / `ShiftRight` | 仅 playing 且本回合尚未暂存时生效 |

## 梳理统计

| 支持度 | 数量 | 占比 |
|---|---|---|
| 已支持 | 1 | 8.3% |
| 有限支持 | 7 | 58.3% |
| 不支持 | 4 | 33.3% |
| 合计 | 12 | 100% |

**高影响待确认**：无
