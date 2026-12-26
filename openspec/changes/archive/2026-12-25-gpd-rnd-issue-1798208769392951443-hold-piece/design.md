# Design: 暂存当前方块，可交换（每回合限一次）

- **工单号**：`issue-1798208769392951443`
- **change-id**：`gpd-rnd-issue-1798208769392951443-hold-piece`
- **分级**：L2 / standard

## 1. 要改变的系统行为与不变量

成功：`playing` 且本回合未暂存时，Shift 将当前类型写入 Hold；空槽则 Next 上场并刷新 Next，已有 Hold 则互换。新块默认朝向顶部居中。HUD 显示 Hold。
业务拒绝：非 `playing`、本回合已暂存、`event.repeat` → 状态不变、不播 rotate。
系统错误：换出块出生碰撞 → 现有 Game Over（`currentPiece=null`，`status=gameover`）。
兼容：方向键/WASD/空格/P/R/M、Next 预览、计分、音效种类、消行特效保持。

反例：同一块连按两次 Shift 发生第二次交换；空槽暂存后立刻再 Shift 把刚上场的 Next 存回去；暂存保留旋转；非 playing 仍交换；重开后 Hold 仍显示上一局方块。

不变量：
- INV-01 Hold 只存类型或 `null`，不存 row/col/旋转。
- INV-02 `canHold` 仅在 `start()` 与成功锁定并生成下一块后为真；成功 `hold()` 后为假。
- INV-03 `hold()` 仅在 `status===playing` 且 `currentPiece` 存在且 `canHold` 为真时改状态。
- INV-04 空槽暂存消耗当前 Next 并 `_pullFromBag`；互换不拉袋、不改 Next。
- INV-05 `start()`/`restart()` 后 `holdType===null` 且 `canHold===true`。
- INV-06 出生碰撞路径与 `_lockAndAdvance` 相同：碰撞则 `gameover` 且 `currentPiece=null`。

## 2. 现状证据与 codegraph 锁

- 状态与块：`src/engine.js:49-57`，`src/constants.js:4-9`。
- 出生：`src/engine.js:78-87`。
- 开局/重开：`src/engine.js:97-112`，`src/main.js:365-376`。
- 锁定出块与出生碰撞：`src/engine.js:360-368`。
- 快照：`src/engine.js:378-406`。
- 键位：`src/main.js:391-502`；repeat：`src/main.js:494-497`。
- Next 预览：`index.html:82-93`，`src/renderer.js:30-41`，`src/renderer.js:154-197`，`src/main.js:122`，`src/main.js:158`。
- HUD 宽：`styles.css:319-324`；预览盒：`styles.css:408-423`。
- 键位说明：`index.html:134-142`。
- rotate 音效：`src/main.js:452-456`，`src/audio.js:199-208`。

**codegraph 证据句**：仓库无 Hold 字段、无 `hold()`、无 `#hold-canvas`。禁止把 Hold 做进 `main.js` 局部变量而让快照缺失。复用 `_createPiece`、`hasCollision`、`_renderNext` 绘制算法。无跨模块 HTTP 消费者。无实时业务推送。

## 3. 设计决策（ADR）

### D-01 引擎持有 Hold 类型与回合标志
- **决策**：`TetrisEngine` 增加 `holdType`（`null` 或七种类型之一）与 `canHold`（布尔）。构造与 idle 时 `holdType=null`，`canHold=false`。
- **被否**：只在 `main.js` 记 Hold。原因：渲染与测试都以 `getSnapshot` 为合同，主循环旁路会让暂停/重开不同步。
- **证据**：`src/engine.js:378-406`，`src/main.js:292-313`。

### D-02 `hold()` 单一入口
- **决策**：新增 `hold()`：不满足 INV-03 返回 `false`。否则记下 `currentPiece.type`；若 `holdType===null`，`currentPiece=_createPiece(nextPiece.type)`，`nextPiece=_createPiece(_pullFromBag())`，再写入 Hold；否则用原 `holdType` `_createPiece` 作为当前块，Next 不变。然后 `holdType=刚存入类型`，`canHold=false`。若新当前块 `hasCollision`，置 `gameover` 且 `currentPiece=null`，仍返回 `true`（暂存已发生）。成功路径返回 `true`。
- **被否**：空槽与互换分成两个对外方法。原因：输入层只需一次 Shift。
- **被否**：暂存后允许新上场块立即再 Hold。原因：与「下一块锁定后再按 Shift」及每回合一次冲突。

### D-03 锁定后恢复 canHold
- **决策**：`_lockAndAdvance` 在成功把下一块设为 `currentPiece` 后置 `canHold=true`。若锁定或出生导致 `gameover`，保持 `canHold=false`。Hold 内容在 Game Over 时保留，直到重开。
- **被否**：Game Over 清空 Hold。原因：澄清只要求开始/重开清空。

### D-04 快照加性字段 holdPiece
- **决策**：`getSnapshot()` 增加 `holdPiece`：`holdType===null` 时为 `null`，否则 `{ type, matrix }`，matrix 为该类型默认形状克隆。不导出 `canHold`（渲染不需要）。
- **被否**：快照导出完整可玩 piece 含坐标。原因：Hold 预览只需类型与默认矩阵，与 `nextPiece` 同形。

### D-05 输入：ShiftLeft / ShiftRight
- **决策**：`handleKeyDown` 增加两 case；`event.repeat` 则 break。`engine.hold()` 为真时 `play('rotate')` 并 `syncUi()`。不把 Shift 加入 `PREVENT_DEFAULT_CODES`。不处理 `KeyC`。
- **被否**：用 `event.key==='Shift'`。原因：现分发一律用 `event.code`（`src/main.js:401`）。

### D-06 HUD 与渲染复用 Next
- **决策**：`index.html` 在 Next 卡片后插入 Hold 卡片：`#hold-canvas` 120×72，复用 `next-box`/`next-canvas`  class。`TetrisRenderer` 构造增加第三参 `holdCanvas`；抽出预览绘制供 Next 与 Hold 共用；`render` 调用 Hold 绘制 `snapshot.holdPiece`。空则清屏。`styles.css` 不改 `.hud` 224px 宽。键盘说明增加「暂存 Hold / Shift」。
- **被否**：Hold 预览用 DOM 方块。原因：现 Next 已是 canvas 绘制。

### D-07 开局清空
- **决策**：`start()` 置 `holdType=null`、`canHold=true`。`restart()` 仍只调用 `start()`。
- **证据**：`src/engine.js:97-112`。

## 4. 接口与状态模型

`hold(): boolean`

| 条件 | 结果 |
|---|---|
| 非 playing 或无 currentPiece 或 `canHold===false` | `false`，状态不变 |
| playing 且可暂存，出生无碰撞 | `true`，Hold/当前块按 D-02 更新，保持 playing |
| playing 且可暂存，出生碰撞 | `true`，Hold 已更新，`status=gameover`，`currentPiece=null` |

`getSnapshot().holdPiece`：

| 字段 | 类型 | 可空 | 用途 |
|---|---|---|---|
| holdPiece | object \| null | 是 | 渲染 Hold 预览 |
| holdPiece.type | string | 否（对象存在时） | 选颜色 |
| holdPiece.matrix | number[][] | 否（对象存在时） | 默认朝向格子 |

无 HTTP 错误码。无落库。

状态：`idle`（Hold 空）→ `start` → `playing`（可 Hold）→ 成功 Hold → `playing`（不可 Hold）→ 锁定 → `playing`（可 Hold）→ 出生碰撞或堆顶 → `gameover`。`paused` 可显示 Hold，`hold()` 拒绝。

## 5. 边界、失败、并发、回滚

- 所有权：Hold 只属于 `TetrisEngine` 实例。
- 并发：浏览器单线程；keydown 同步改引擎。`tick` 与 Hold 不交错于同一调用栈之外的共享锁。
- 事务：无。失败即拒绝或 Game Over。
- 超时/重试：无。
- 幂等：同一回合第二次 `hold()` 返回 false，状态不变。
- 回滚：删除 Hold 字段、Shift 分支与 HUD 卡片即可；无数据迁移。
- 非法状态：`holdType` 非空但类型不在 `TETROMINO_TYPES` 不应出现；`_createPiece` 只接受袋中类型。

## 6. 界面

有界面。七列矩阵见 `deliverables/交互矩阵.md`。底稿见 `deliverables/ui-wireframe.html`。Hold 卡片紧挨 Next 下方，预览 120×72，HUD 224px，纵向排列，无新按钮。窄屏沿用现有 `.hud { width:100% }`（`styles.css:624-627`）。

## 7. 质量属性

- 性能：一次 Hold 为常数时间类型交换与一次预览重绘，无额外 rAF。
- 内存：多一块默认矩阵，可忽略。
- 并发与分布式：不涉及，单页单线程。
- 事务/迁移：不涉及，Hold 不落盘。
- 安全：不涉及鉴权。
- 可观测：无新日志；失败表现为状态不变或 Game Over 覆盖层。

## 8. 验收映射

| AC | Scenario | 验证 |
|---|---|---|
| AC-01 | tetris-hold R-01 空槽 | 引擎单测 + 人工看 Hold/Next |
| AC-02 | tetris-hold R-03 锁定后再换 | 引擎单测 |
| AC-03 | tetris-hold R-03 同回合二次 Shift | 引擎单测 |
| AC-04 | tetris-hold R-04 | 引擎单测出生碰撞 |
| AC-05 | tetris-hold R-02 非 playing | 引擎单测 |
| AC-06 | tetris-hold R-06 / tetris-game R-01 | 引擎单测 restart |
| AC-07 | tetris-game R-06 键位说明 | DOM 检查 / 人工 Accept |
| AC-08 | tetris-game R-06 现有键位与 Next | 既有单测 + 人工 |

## 9. 被否备选汇总

- 不改 / 只改文案：无法满足 Hold 验收。
- C 键或屏幕按钮：澄清排除。
- 每局一次 Hold：与 NG-03 冲突。

## 10. 技术选型与核验证据

与 proposal 同节：复用 `_createPiece`/出生碰撞与 `_renderNext`。无外部协议。已锁定。
