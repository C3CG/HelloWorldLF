# memory-current

- **最近刷新**：2026-12-31
- **关联归档**：
  - `openspec/changes/archive/2026-12-31-gpd-rnd-issue-1798677688465713541-score-badges`（工单：`issue-1798677688465713541`）
  - `openspec/changes/archive/2026-12-30-gpd-rnd-issue-1798592831607560751-background-music`（工单：`issue-1798592831607560751`）
  - `openspec/changes/archive/2026-12-26-gpd-rnd-issue-1798255241099073812-soft-hard-drop-score`（工单：`issue-1798255241099073812`）
  - `openspec/changes/archive/2026-12-25-gpd-rnd-issue-1798208769392951443-hold-piece`（工单：`issue-1798208769392951443`）
  - `openspec/changes/archive/2026-12-25-gpd-rnd-issue-1798188940308111227-line-clear-score`（工单：`issue-1798188940308111227`）
  - `openspec/changes/archive/2026-12-25-gpd-rnd-issue-1798164338915490642-local-leaderboard-record`（工单：`issue-1798164338915490642`）
  - `openspec/changes/archive/2026-12-24-gpd-rnd-issue-1798096110919959071-line-clear-thumbs-up`（工单：`issue-1798096110919959071`）
  - `openspec/changes/archive/2026-12-24-gpd-rnd-issue-1798080541470328238-gameover-explosion-effects`（工单：`issue-1798080541470328238`）
  - `openspec/changes/archive/2026-12-23-hf-rnd-issue-1798004555255390068-tetris-sound-effects`（工单：`issue-1798004555255390068`）
  - `openspec/changes/archive/2026-12-23-hf-rnd-issue-1797994499943248273-web-tetris-game`（工单：`issue-1797994499943248273`）
  - `openspec/changes/archive/2026-12-23-gpd-rnd-issue-1798016707100965886-tetris-line-clear-effects`（工单：`issue-1798016707100965886`）

## 历史周索引

| 周次 | 周卡路径 | 摘要 |
|---|---|---|
| 2026-W52 | `openspec/memory/memory-weekly-2026-W52.md` | 软降/硬降加分保持现状归档、Hold 暂存、消行浮字、本地排行榜、点赞气泡、Game Over 爆炸、消行烟花、8-bit 音效、Web 俄罗斯方块初版 |
| 2026-W53 | `openspec/memory/memory-weekly-2026-W53.md` | 新增循环 8-bit 背景音乐、本局积分徽章 |

## 已验证可复用工程实践

1. **本地列表存储与旧标量最高分并存**
   - 新增集合类成绩用独立 `localStorage` key（本仓 `tetris_leaderboard_v1`），保持既有标量最高分 key 与 `loadHighScore` / `saveHighScore` 语义不变。
   - 旧数据缺少列表必填字段时保持空列表，不伪造历史记录；损坏 JSON、非法项与存储抛错静默回退为空或过滤，不阻断游玩。
   - 破纪录判定必须使用开局快照基线；对局中即时写入的最高分不能再当作“是否超越历史”的比较对象。入榜只发生在 Game Over 状态边沿，并用一次性标志防止同局重复写入。
2. **Game Over 爆炸特效与集中式时序控制器（`GameOverEffectsController`）**
   - 复用 `#effects-canvas` 透明顶层画布（Game Over 态抬升至 `z-index: 25` 且 `pointer-events: none`），由 `GameOverEffectsController` 集中托管 400ms 震动与 800ms 延迟结算计时器。
   - 不变量：仅 `prevStatus !== GAMEOVER && nextStatus === GAMEOVER` 边沿单次触发；中途重开（按钮/`KeyR`）立即取消所有未到期计时器并清屏，杜绝幽灵结算弹窗；`prefers-reduced-motion: reduce` 下跳过粒子、冲击波与震动，保留大字与结算入口。
2. **纯前端 Canvas 2D 透明顶层特效解耦模式（`#effects-canvas`）**
   - 在 `.board-stage` 叠加独立透明顶层画布（`pointer-events: none`、`z-index: 15`，状态弹窗 `.overlay` 显式 `z-index: 20`），按固定外延（`EFFECT_STAGE_PADDING = 32`）与主棋盘像素精确对齐，不拦截输入、不遮挡活动方块与弹窗。
   - 核心引擎（`src/engine.js`）仅返回结构化事件元数据（`clearedRowIndices`、`combo`），保持向后兼容且零渲染/音频依赖；独立 `LineClearEffectsEngine`（`src/effects.js`）纯 Canvas 2D 驱动烟花粒子、行高亮与浮字提示。
   - 性能与状态边界不变量：硬上限 `MAX_EFFECT_PARTICLES = 360`（超限按 FIFO 裁剪）；`PAUSED` 态跳过 `update(deltaMs)` 冻结画面；`GAMEOVER`/重开立即调用 `clear()` 清屏；监听 `prefers-reduced-motion: reduce` 降级为零烟花粒子。
2. **纯前端 Web Audio API 8-bit 音效解耦模式**
   - 保持核心游戏引擎（`src/engine.js`）与渲染器（`src/renderer.js`）纯函数/零音频依赖；在入口控制层（`src/main.js`）根据动作结果与优先级触发独立 `SoundEngine`（`src/audio.js`）。
   - 不变量：静音态主增益恒为 `0`（静音态拖动音量滑块仅更新偏好与 UI，不发声）；无 `AudioContext` 环境静默降级不抛错。
2. **高频按键节流与交互细节**
   - 连续移动音效采用 `55ms` 节流防重叠；`M` 快捷键忽略 `e.repeat` 防止长按抖动。
   - 音量滑块操作后调用 `blur()` 归还焦点，避免方向键/空格被 `<input type="range">` 截获。
   - 浏览器自动播放策略下，在首次点击或按键时调用 `unlock()` / `resume()`。
3. **偏好持久化与损坏降级**
   - `localStorage` 读写统一收口到 `src/storage.js`（`loadAudioPrefs` / `saveAudioPrefs`），对非法 JSON、越界音量或存储异常静默回退默认值。
4. **工具链备忘**
   - 沙箱内置 `hf-rnd archive-check` 在 Node 22 下因配置正则含 `(?i)` 会触发 `SyntaxError`；归档前需逐项核对 `tasks.md` 勾选、`openspec validate <id> --strict`、`verify-notes.md`、`acceptance-coverage.md` 及敏感信息/占位号扫描。
5. **事件得分展示以引擎回传值为准**
   - 领域引擎在计分当时计算本次事件得分并随结果回传；展示层只渲染该值。禁止展示层按事后状态重算，也禁止用总分差分：中间可能已升级，且总分可能已含下落等其它奖励。
   - 本仓锚点：消行浮字使用 `lineClearScore`（`100/300/500/800 × 消行时等级`），主标签如 `TETRIS! +800`；硬降分只进入右侧总分。
6. **局内 HUD 槽位由引擎持有并经快照暴露**
   - 新增对局可见槽位（如 Hold）时，状态放在领域引擎（类型 + 本回合可否操作标志），`getSnapshot` 加性导出预览字段；输入层只调用引擎方法，渲染只读快照。禁止只在入口脚本局部变量记账。
   - 每回合一次：成功操作后关闭标志，锁定并生成下一块后恢复；`start()`/`restart()` 清空槽位。换出块复用既有出生与碰撞路径，不另写一套 Game Over。
   - 本仓锚点：`holdType`/`canHold`/`hold()`、`getSnapshot().holdPiece`、Shift 忽略 `event.repeat`、Hold 预览复用 Next 画布绘制。
7. **下落分由引擎在成功位移时累加且不乘等级**
   - 软降仅在进行中且成功下移 1 格时 +1；碰撞锁定未下移不加分。硬降按实际下落格数 × 2，距离 0 不加分。重力 `tick()` 下落不加下落分。
   - `_addScore` 不读取等级；锁定消行仍按 `100/300/500/800 × 升级前等级` 叠加。暂停、结束、待开始状态下软降/硬降不加分。HUD 只刷新总分。
   - 需求确认保持现状时，用规格锁定既有口径并回归既有引擎用例，不按标题改分值常量。
   - 本仓锚点：`SOFT_DROP_POINTS=1`、`HARD_DROP_POINTS=2`、`softDrop()` / `hardDrop()` / `tick()`、右侧 HUD 只写 `snap.score`。
8. **循环背景音乐跟随对局状态，静音只停声不改播放意图**
   - 循环旋律收口既有音效引擎；入口层只按领域状态驱动起停。进行中开始或从暂停恢复，暂停冻结进度，待开始或结束停止并清零。重开进入进行中从开头循环。
   - 暂停、静音、零音量都冻结旋律位置并停止循环振荡器；静音不得把播放意图改成暂停。取消静音或音量离开 0 时，由静音/音量入口在意图仍为进行中时从冻结位置恢复，禁止走仅暂停可恢复的 resume，也禁止依赖界面同步。
   - 静音或音量 ≤ 0 时不调度循环振荡器。既有 `getState()` 形状保持不变。循环峰值增益低于动作音效，速度不随等级变化。
   - 本仓锚点：`SoundEngine.startBgm` / `pauseBgm` / `resumeBgm` / `stopBgm`、`syncBackgroundMusic`、`setMuted` / `setVolume`、`getBgmState()`。
9. **本局 HUD 只读展示由既有数值纯派生**
   - 展示值若完全由当前本局已有字段决定，用独立纯函数从该字段计算；非法或负值按 0。不要在加分入口另存派生计数，也不要把派生字段写入快照合同。
   - 入口同步函数每次从快照已有字段刷新 HUD。开局、重开或刷新后源字段归零，展示自然清零；暂停、继续、结束保持本局当前值。不新增持久化键，不改既有最高分读写。
   - 本仓锚点：`deriveScoreBadges(snap.score)`、右侧「徽章」卡片、展示句式 `{剩余⭐} ⭐ · {🌙} 🌙`。
