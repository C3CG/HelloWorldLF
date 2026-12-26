# Tasks: 暂存当前方块，可交换（每回合限一次）

验收分层：下列 1–6 为 Spec 自测（单测/静态契约）；第 7 条为人工 Accept（浏览器 HUD 与键位），不得标为单测门禁。

## Work Units

默认串行：引擎 Hold → 快照/渲染 → 输入与 HUD → 测试。无并行写单元。

## 任务

- [x] 1. 在 `src/engine.js` 按 D-01/D-02/D-03/D-07 增加 `holdType`、`canHold`、`hold()`，`start()` 清空 Hold，锁定成功后恢复 `canHold`。范围：仅引擎 Hold 状态。禁止改移动/旋转/下落/计分公式。禁止暂存保留旋转或坐标。断言：空槽拉 Next、互换不改 Next、同回合第二次 `hold()` 为 false、非 playing 为 false、出生碰撞 `gameover`。证据：任务 6 单测。对应：D-01 D-02 D-03 D-07 INV-01–INV-06 R-01 R-03 R-04
- [x] 2. `getSnapshot` 按 D-04 增加 `holdPiece`。范围：快照加性字段。禁止删除既有快照字段。断言：空槽 `null`，有暂存时含 `type` 与默认 `matrix`。证据：任务 6。对应：D-04 R-07
- [x] 3. 按 D-06 扩展 `TetrisRenderer` 接收 Hold 画布并复用 Next 预览绘制；`render` 绘制 `holdPiece`。范围：`src/renderer.js` 与 `src/main.js` 构造。禁止改棋盘绘制与消行特效。断言：`holdPiece` 为空时 Hold 画布被清空。证据：代码对照 `_renderNext`。对应：D-06 R-05
- [x] 4. 按 D-05 在 `handleKeyDown` 接入 `ShiftLeft`/`ShiftRight`，忽略 `event.repeat`，成功则 `play('rotate')` 并 `syncUi`。范围：`src/main.js`。禁止绑定 `KeyC`，禁止新增音效类型，禁止把 Shift 写入 `PREVENT_DEFAULT_CODES`。断言：失败不播 rotate。证据：对照 MX-04 MX-05 MX-06。对应：D-05 R-02 R-08
- [x] 5. 更新 `index.html` 与 `styles.css`：Next 下增加 Hold 卡片与 `#hold-canvas` 120×72；键盘说明增加 Shift 暂存。禁止新增暂存按钮，禁止改 `.hud` 桌面宽度 224px。证据：DOM 含 `#hold-canvas` 与 Shift 文案。对应：D-06 R-05 R-07 MX-09
- [x] 6. Spec 自测：扩展 `tests/engine.test.js` 覆盖空槽暂存、互换、同回合拒绝、非 playing 拒绝、锁定后再暂存、出生碰撞 Game Over、`start`/`restart` 清空、`holdPiece` 形状、既有开局/Next 回归。运行 `npm test`，退出码须为 0。对应：R-01–R-08 AC-01–AC-06 AC-08
- [x] 7. 人工 Accept：playing 下左右 Shift 空槽与互换、同块二次 Shift 无效、暂停可见 Hold 但 Shift 无效、重开 Hold 为空、键位说明含 Shift、原键位与 Next 仍可用。对应：AC-01–AC-08。本条不作为 `npm test` 门禁。
