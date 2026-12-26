# memory-weekly-2026-W52

- **周期**：2026-W52（2026-12-21 ~ 2026-12-27）
- **仓库类型**：host（HelloWorldLF）

## 归档条目

### `issue-1798164338915490642` — 本地 Top 5 历史排行榜与破纪录提示
- **归档目录**：`openspec/changes/archive/2026-12-25-gpd-rnd-issue-1798164338915490642-local-leaderboard-record`
- **新增规格**：`openspec/specs/tetris-local-leaderboard/spec.md`（R-01～R-07，ADDED 7）
- **关键实践与不变量**：
  - 排行榜使用独立 key `tetris_leaderboard_v1`，不改写 `tetris_high_score_v1` 标量字符串；旧用户仅有最高分时排行榜保持空榜，不伪造缺 `lines`/`achievedAt` 的记录。
  - 仅在 `prevStatus !== GAMEOVER && nextStatus === GAMEOVER` 边沿入榜一次（`leaderboardCommitted`）；`score <= 0` 与中途重开不入榜；同分按 `achievedAt` 新纪录靠前，截断 5 条。
  - 破纪录比较开局采集的 `baselineHighScore`，禁止用对局中已被 `syncUi` 刷新的 `snap.highScore`；仅结算页且 `baselineHighScore > 0` 且本局分更高时展示；`prefers-reduced-motion: reduce` 关闭位移动画，保留静态「新纪录」。
  - 损坏 JSON / 存储抛错静默降级为空榜或过滤无效项；侧栏用 `textContent` 渲染，不把存储字段写入 `innerHTML`。

### `issue-1798096110919959071` — 整行消除点赞（👍）气泡特效
- **归档目录**：`openspec/changes/archive/2026-12-24-gpd-rnd-issue-1798096110919959071-line-clear-thumbs-up`
- **更新规格**：`openspec/specs/tetris-line-clear-effects/spec.md`（+1 ADDED Requirement: 消行点赞气泡特效）
- **关键实践与不变量**：
  - 在 `LineClearEffectsEngine`（`src/effects.js`）中与既有行高亮、浮字和烟花粒子解耦共存，使用独立 `this._thumbs` 数组与 `MAX_EFFECT_THUMBS = 48` 并发上限（超限 FIFO 裁剪最旧项），通过 Canvas 2D `fillText('👍', ...)` 零外部资源渲染。
  - 强度梯度由 `Object.freeze` 常量表驱动（1~4 行数量 3/5/7/10、字号 16/18/20/23 严格递增），连击（`combo >= 2`）按步长与上限叠加加成；越界行数钳位至 1~4 档。
  - 生命周期统一收敛：`update` 驱动向上散开飘动与淡出并到期自动回收；`clear()`、Game Over 爆炸及 `setReducedMotion(true)` 立即清空活跃气泡并置 `_dirty = true` 触发画布清理重绘。

### `issue-1798080541470328238` — 游戏结束 GAME OVER 爆炸特效
- **归档目录**：`openspec/changes/archive/2026-12-24-gpd-rnd-issue-1798080541470328238-gameover-explosion-effects`
- **新增规格**：`openspec/specs/tetris-gameover-effects/spec.md`
- **关键实践与不变量**：
  - 复用 `#effects-canvas` 透明顶层画布（Game Over 态临时抬升至 `z-index: 25` 覆盖在遮罩层之上且 `pointer-events: none`），通过 `GameOverEffectsController` 集中管理 400ms 震动与 800ms 延迟结算计时器，避免散落 `setTimeout` 引发的幽灵弹窗。
  - 状态边沿防重触发：仅在 `prevStatus !== GAMEOVER && nextStatus === GAMEOVER` 时触发单次爆炸；中途重开（点击按钮或 `KeyR`）立即取消未到期计时器、移除震动类并清空粒子。
  - 无障碍与性能守卫：受 `MAX_EFFECT_PARTICLES = 360` 上限约束；`prefers-reduced-motion: reduce` 下跳过粒子、冲击波与震动，保留 `GAME OVER` 大字与 0.8s 后结算入口。
- **工具链经验**：
  - 沙箱内置 `gpd-rnd archive-check` 在 Node 22 下默认 `sensitivePatterns` 含 PCRE `(?i)` 会触发 `SyntaxError`；可在仓库 `.gpd-rnd/config.json` 中覆写为等价的 JS 原生正则，使 `gpd-rnd archive-check` 正常执行并退出 0。

### `issue-1798188940308111227` — 消行浮字展示本次得分
- **归档目录**：`openspec/changes/archive/2026-12-25-gpd-rnd-issue-1798188940308111227-line-clear-score`
- **更新规格**：`openspec/specs/tetris-game/spec.md`（R-04 MODIFIED，补 1/2/3/4 行分档、连击不加分、软硬降不变）；`openspec/specs/tetris-line-clear-effects/spec.md`（R-02 MODIFIED，浮字主标签带本次得分）
- **关键实践与不变量**：
  - 计分公式保持 `100/300/500/800 × 消行时当前等级`，连击不加分；软降每格 +1、硬降每格 +2 不变。跨 10 行升级时仍按升级前等级计分。
  - 引擎在加分当时计算并回传 `lineClearScore`；浮字主标签格式为 `等级文案 +得分`（如 `TETRIS! +800`），Combo ≥ 2 仍显示 `COMBO xN`。
  - 禁止用锁定前后总分差分或特效层按当前等级重算：硬降分会混进浮字，升级后等级也会错。浮字得分不含软/硬降奖励。

### `issue-1798208769392951443` — 暂存当前方块（Hold）并可交换
- **归档目录**：`openspec/changes/archive/2026-12-25-gpd-rnd-issue-1798208769392951443-hold-piece`
- **新增规格**：`openspec/specs/tetris-hold/spec.md`（R-01～R-09）；**更新规格**：`openspec/specs/tetris-game/spec.md`（开局/重开清空 Hold，HUD 与键位说明增加 Hold/Shift，`getSnapshot` 增加 `holdPiece`）
- **关键实践与不变量**：
  - Hold 只属于 `TetrisEngine`：`holdType` 仅存类型或 `null`，`canHold` 标记本回合是否可暂存；禁止只在 `main.js` 局部变量记账，否则暂停/重开与 `getSnapshot` 合同会失步。
  - `hold()` 仅在 `playing` 且存在当前块且 `canHold===true` 时改状态；成功后 `canHold=false`。空槽消耗 Next 并 `_pullFromBag`，互换不拉袋、不改 Next。同一活动块锁定前再次 Shift 返回 false。
  - 换出或新上场块走 `_createPiece` 默认朝向顶部居中；出生碰撞沿用现有 Game Over。`start()`/`restart()` 清空 Hold 并恢复 `canHold`。Game Over 保留 Hold 直到重开。
  - 输入只用 `ShiftLeft`/`ShiftRight` 且忽略 `event.repeat`；成功暂存播放既有 `rotate`。HUD Hold 预览复用 Next 画布绘制，空槽清屏；`getSnapshot().holdPiece` 为 `{ type, matrix }` 或 `null`。
