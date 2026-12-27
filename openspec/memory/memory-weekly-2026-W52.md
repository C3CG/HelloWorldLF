# memory-weekly-2026-W52

- **周期**：2026-W52（2026-12-21 ~ 2026-12-27）
- **仓库类型**：host（HelloWorldLF）
- **本周摘要**：开始界面快捷键提示、软降/硬降加分保持现状、Hold 暂存、消行浮字、本地排行榜、点赞气泡、Game Over 爆炸、消行烟花、8-bit 音效、Web 俄罗斯方块初版

## 归档条目

### `issue-1798367511376250187` — 开始界面补充快捷键提示
- **归档目录**：`openspec/changes/archive/2026-12-27-gpd-rnd-issue-1798367511376250187-idle-shortcut-hint`
- **索引 change-id**：`gpd-rnd-issue-1798367511376250187-idle-shortcut-hint`
- **更新规格**：`openspec/specs/tetris-game/spec.md`（R-07 ADDED，开始界面快捷键提示可见性与窄屏布局）
- **关键实践与不变量**：
  - 在 `#overlay-idle` 说明 `<p>` 与 `#btn-start` 之间插入独立 `<p class="overlay-shortcut-hint">`，文案同时包含 `P` 暂停/继续、`R` 重开、空格 硬降；键名复用既有 `<kbd>`。不改既有元素 `id`，不改 `src/**` 键位逻辑。
  - 提示走文档流，不用绝对定位；`.overlay-shortcut-hint` 使用 `max-width: 100%`、`text-align: center`、允许换行，字号不大于现有 `.overlay p`。约 360px 窄屏遮罩内容宽约 192px，禁止 `white-space: nowrap`。
  - 静态测试读取 `index.html` / `styles.css`，断言提示位于说明之后、按钮之前，文案完整，且样式含居中与换行/最大宽度约束。`npm test` 71/71 通过。

### `issue-1798255241099073812` — 软降/硬降加分保持现状
- **归档目录**：`openspec/changes/archive/2026-12-26-gpd-rnd-issue-1798255241099073812-soft-hard-drop-score`
- **更新规格**：`openspec/specs/tetris-game/spec.md`（R-04 MODIFIED，锁定既有下落计分并补齐碰撞锁定、距离 0、非进行中不加分及 HUD 只刷新总分）
- **关键实践与不变量**：
  - 用户确认保持 `main` 现状时，规格锁定现网口径，Apply 只做回归，不改 `SOFT_DROP_POINTS=1` / `HARD_DROP_POINTS=2`。
  - `PLAYING` 下软降成功下移 1 格总分 +1；碰撞锁定未下移不加软降分。硬降下落 N 格总分 +2N；`distance === 0` 不加硬降分。`tick()` 重力下落不加下落分。
  - `_addScore` 不乘 `level`；锁定后若消行，消行分仍按 `100/300/500/800 × 升级前等级` 叠加。暂停、结束、待开始状态下软降/硬降不加分。
  - 右侧 HUD 只写 `snap.score` 总分；浮字不含软/硬降奖励。验收以既有引擎用例「软降每下移 1 格 +1 分，gravity tick 不加软降分」与「Ghost Piece 计算准确，硬降落点与 Ghost 一致并按每格 +2 分累计奖励」为准。

### `issue-1798164338915490642` — 本地 Top 5 历史排行榜与破纪录提示
- **归档目录**：`openspec/changes/archive/2026-12-25-gpd-rnd-issue-1798164338915490642-local-leaderboard-record`
- **索引 change-id**：`2026-12-25-gpd-rnd-issue-1798164338915490642-local-leaderboard-record`
- **新增规格**：`openspec/specs/tetris-local-leaderboard/spec.md`（R-01～R-07，ADDED 7）
- **关键实践与不变量**：
  - 排行榜使用独立 key `tetris_leaderboard_v1`，不改写 `tetris_high_score_v1` 标量字符串；旧用户仅有最高分时排行榜保持空榜，不伪造缺 `lines`/`achievedAt` 的记录。
  - 仅在 `prevStatus !== GAMEOVER && nextStatus === GAMEOVER` 边沿入榜一次（`leaderboardCommitted`）；`score <= 0` 与中途重开不入榜；同分按 `achievedAt` 新纪录靠前，截断 5 条。
  - 破纪录比较开局采集的 `baselineHighScore`，禁止用对局中已被 `syncUi` 刷新的 `snap.highScore`；仅结算页且 `baselineHighScore > 0` 且本局分更高时展示；`prefers-reduced-motion: reduce` 关闭位移动画，保留静态「新纪录」。
  - 损坏 JSON / 存储抛错静默降级为空榜或过滤无效项；侧栏用 `textContent` 渲染，不把存储字段写入 `innerHTML`。

### `issue-1798096110919959071` — 整行消除点赞（👍）气泡特效
- **归档目录**：`openspec/changes/archive/2026-12-24-gpd-rnd-issue-1798096110919959071-line-clear-thumbs-up`
- **索引 change-id**：`2026-12-24-gpd-rnd-issue-1798096110919959071-line-clear-thumbs-up`
- **更新规格**：`openspec/specs/tetris-line-clear-effects/spec.md`（+1 ADDED Requirement: 消行点赞气泡特效）
- **关键实践与不变量**：
  - 在 `LineClearEffectsEngine`（`src/effects.js`）中与既有行高亮、浮字和烟花粒子解耦共存，使用独立 `this._thumbs` 数组与 `MAX_EFFECT_THUMBS = 48` 并发上限（超限 FIFO 裁剪最旧项），通过 Canvas 2D `fillText('👍', ...)` 零外部资源渲染。
  - 强度梯度由 `Object.freeze` 常量表驱动（1~4 行数量 3/5/7/10、字号 16/18/20/23 严格递增），连击（`combo >= 2`）按步长与上限叠加加成；越界行数钳位至 1~4 档。
  - 生命周期统一收敛：`update` 驱动向上散开飘动与淡出并到期自动回收；`clear()`、Game Over 爆炸及 `setReducedMotion(true)` 立即清空活跃气泡并置 `_dirty = true` 触发画布清理重绘。

### `issue-1798080541470328238` — 游戏结束 GAME OVER 爆炸特效
- **归档目录**：`openspec/changes/archive/2026-12-24-gpd-rnd-issue-1798080541470328238-gameover-explosion-effects`
- **索引 change-id**：`2026-12-24-gpd-rnd-issue-1798080541470328238-gameover-explosion-effects`
- **新增规格**：`openspec/specs/tetris-gameover-effects/spec.md`
- **关键实践与不变量**：
  - 复用 `#effects-canvas` 透明顶层画布（Game Over 态临时抬升至 `z-index: 25` 覆盖在遮罩层之上且 `pointer-events: none`），通过 `GameOverEffectsController` 集中管理 400ms 震动与 800ms 延迟结算计时器，避免散落 `setTimeout` 引发的幽灵弹窗。
  - 状态边沿防重触发：仅在 `prevStatus !== GAMEOVER && nextStatus === GAMEOVER` 时触发单次爆炸；中途重开（点击按钮或 `KeyR`）立即取消未到期计时器、移除震动类并清空粒子。
  - 无障碍与性能守卫：受 `MAX_EFFECT_PARTICLES = 360` 上限约束；`prefers-reduced-motion: reduce` 下跳过粒子、冲击波与震动，保留 `GAME OVER` 大字与 0.8s 后结算入口。
- **工具链经验**：
  - 沙箱内置 `gpd-rnd archive-check` 在 Node 22 下默认 `sensitivePatterns` 含 PCRE `(?i)` 会触发 `SyntaxError`；可在仓库 `.gpd-rnd/config.json` 中覆写为等价的 JS 原生正则，使 `gpd-rnd archive-check` 正常执行并退出 0。

### `issue-1798188940308111227` — 消行浮字展示本次得分
- **归档目录**：`openspec/changes/archive/2026-12-25-gpd-rnd-issue-1798188940308111227-line-clear-score`
- **索引 change-id**：`2026-12-25-gpd-rnd-issue-1798188940308111227-line-clear-score`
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

### `issue-1798016707100965886` — 消行烟花视觉特效
- **归档目录**：`openspec/changes/archive/2026-12-23-gpd-rnd-issue-1798016707100965886-tetris-line-clear-effects`
- **索引 change-id**：`2026-12-23-gpd-rnd-issue-1798016707100965886-tetris-line-clear-effects`
- **新增规格**：`openspec/specs/tetris-line-clear-effects/spec.md`（R-01～R-04）
- **关键实践与不变量**：
  - 引擎只增量回传 `clearedRowIndices` 与 `combo`，保持既有 `clearedLines` 契约；特效由独立 `LineClearEffectsEngine` 在透明顶层 `#effects-canvas`（`pointer-events: none`）绘制。
  - 同屏粒子上限 `MAX_EFFECT_PARTICLES = 360`；暂停冻结 `update`；结束/重开立即 `clear()`；`prefers-reduced-motion: reduce` 关闭烟花粒子，保留低强度行高亮与浮字。

### `issue-1798004555255390068` — 纯前端 8-bit 动作音效
- **归档目录**：`openspec/changes/archive/2026-12-23-hf-rnd-issue-1798004555255390068-tetris-sound-effects`
- **索引 change-id**：`2026-12-23-hf-rnd-issue-1798004555255390068-tetris-sound-effects`
- **新增规格**：`openspec/specs/tetris-sound-effects/spec.md`（R1～R3）
- **关键实践与不变量**：
  - `TetrisEngine` 保持零音频依赖；`src/main.js` 对比动作前后 `level`/`status` 派发 `SoundEngine` 事件。静音时主增益为 0；移动音效 55ms 节流；首次交互 `unlock()`/`resume()`。
  - 音频偏好收口 `tetris_audio_prefs_v1`，损坏或存储异常静默回退 `{ muted: false, volume: 0.6 }`。

### `issue-1797994499943248273` — Web 页面俄罗斯方块游戏
- **归档目录**：`openspec/changes/archive/2026-12-23-hf-rnd-issue-1797994499943248273-web-tetris-game`
- **索引 change-id**：`2026-12-23-hf-rnd-issue-1797994499943248273-web-tetris-game`
- **新增规格**：`openspec/specs/tetris-game/spec.md`（R-01～R-06）
- **关键实践与不变量**：
  - 核心规则收口纯逻辑 `TetrisEngine`（零 DOM），渲染与输入只消费快照；7-bag 生成，消行分 `100/300/500/800 × 当前等级`。
  - 软降每格 +1、硬降每格 +2 自初版即成立；最高分 key `tetris_high_score_v1`，存储异常静默降级为 0。
