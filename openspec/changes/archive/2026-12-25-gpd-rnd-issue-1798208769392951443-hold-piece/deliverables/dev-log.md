# Dev log: gpd-rnd-issue-1798208769392951443-hold-piece

成本：未采集（source unavailable）。LoopForge DEV 节点无 Host usage 适配器。

## Attempt 1

- 分级：L2 / standard（`deliverables/tiering.md`）
- 基线：`e6565d32604897c3a0b6c43fe5c930df101eb7a7`
- 并行：串行。`tasks.md` 无不相交 Work Units。
- 未勾选 `tasks.md`，未自评 PASS。

### 红灯基线

- 命令：`node --test tests/engine.test.js`
- 退出码：1
- 关键行：`holdPiece` 为 `undefined`（期望 `null`）；`engine.hold is not a function`；Hold 套件 9 fail / 既有 20 pass。

### 实现摘要

- `src/engine.js`：`holdType`/`canHold`/`hold()`；`start()` 清空；锁定成功恢复 `canHold`；出生/锁定 Game Over 保持 `canHold=false`；`getSnapshot.holdPiece`。
- `src/renderer.js`：第三参 Hold 画布；`_renderPreview` 供 Next/Hold 共用；空 `holdPiece` 清屏。
- `src/main.js`：`ShiftLeft`/`ShiftRight`，忽略 `event.repeat`；成功 `play('rotate')`、`dropAccumulator=0`、`syncUi()`；Hold 出生 Game Over 时复用 `gameOver` 音效与 `dispatchLockEffects`。未绑 `KeyC`，Shift 未入 `PREVENT_DEFAULT_CODES`。
- `index.html`：Next 下 Hold 卡片 `#hold-canvas` 120×72；键位说明增加 Shift。
- `styles.css`：未改。Hold 复用 `.next-box` / `.next-canvas`，`.hud` 仍为 224px。
- `tests/engine.test.js`：空槽、互换、同回合拒绝、非 playing、锁定后再换、出生碰撞、朝向/居中、start/restart 清空、暂停不恢复次数。

### 绿灯

- `node --check src/engine.js src/renderer.js src/main.js` → 0
- `node --test tests/engine.test.js` → 0（29 pass）
- `npm test` → 0（69 pass）
- DOM：`#hold-canvas`、Shift 说明存在；无暂存按钮；无 `KeyC`。

### 已知限制 / WARN

- 任务 7 人工 Accept 未做：无浏览器工具，HUD 像素与左右 Shift 手感交下游/人工。
- R-08 音效未做页面单测（`handleKeyDown` 未导出）；代码路径为 `hold()` 真才 `play('rotate')`。
- 设计评审 P1-02：Hold 成功且出生 Game Over 时先播 rotate 再播 gameOver（D-05 成功播 rotate + 现有结束规则）。
- 设计评审 P1-03：Hold 成功后清零 `dropAccumulator`，与锁定出块一致。
