# 代码证据锚点

- prd-id：`gpd-rnd-issue-1798592831607560751`
- 路径：入口锁定 PRD，无 draft `evidence.md`，本文件为完整索引。
- 持久记忆检索：未配置
- 矩阵主键：PRD 条目 ID（R-01～R-04、AC-01～AC-07、NG-01～NG-03）。

| 条目ID | 类型（复用/新建/反例） | 路径:行号 | 说明 | 强度（已证实/部分证实/未证实） |
|---|---|---|---|---|
| R-01 | 新建 | src/audio.js:160 | `play` 仅一次性事件合成，无循环旋律 API | 已证实 |
| R-01 | 复用 | src/audio.js:127 | `_scheduleTone` 已用 square/triangle 与指数包络，循环旋律可复用该合成风格 | 已证实 |
| R-01 | 反例 | package.json:1 | 零依赖包，禁止引入第三方音频库 | 已证实 |
| R-02 | 复用 | src/constants.js:4 | 四态枚举已存在，背景音乐生命周期应对齐这些状态值 | 已证实 |
| R-02 | 复用 | src/engine.js:106 | `start()` 将状态置为 `playing`，开局应从旋律开头循环 | 已证实 |
| R-02 | 复用 | src/engine.js:144 | `pause()`/`resume()` 只改状态，暂停冻结须由音频层实现 | 已证实 |
| R-02 | 复用 | src/main.js:293 | `syncUi` 已读取 `snap.status`，可作为起停驱动点 | 已证实 |
| R-03 | 复用 | src/audio.js:161 | INV-1 已阻止静音/零音量创建动作音效振荡器，循环路径须同样遵守 | 已证实 |
| R-03 | 复用 | src/main.js:351 | 静音与音量已共用现有控件并写回偏好 | 已证实 |
| R-03 | 复用 | src/constants.js:93 | 偏好键保持 `tetris_audio_prefs_v1`，不新增存储键 | 已证实 |
| R-03 | 复用 | src/audio.js:120 | `getState()` 仅 `{ muted, volume }`，加性状态不得破坏该返回形状 | 已证实 |
| R-04 | 复用 | src/main.js:160 | `main.js` 已持有 `SoundEngine` 实例，适合按状态驱动起停 | 已证实 |
| R-04 | 复用 | src/audio.js:56 | 无 Web Audio 时 `_ensureContext` 禁用并返回 null，循环路径须同样静默 | 已证实 |
| R-04 | 反例 | src/engine.js:44 | `TetrisEngine` 保持纯逻辑，禁止引入音频依赖 | 已证实 |
| AC-01 | 复用 | src/engine.js:49 | 构造后状态为 `idle`，加载页不得启动循环 | 已证实 |
| AC-01 | 复用 | src/main.js:607 | 初始化只 `syncUi`，当前无背景音乐 | 已证实 |
| AC-02 | 复用 | src/main.js:379 | `handlePauseToggle` 在暂停/继续后调用 `syncUi` | 已证实 |
| AC-03 | 复用 | src/main.js:58 | 进入 `gameover` 仍播放 `gameOver` 动作音效 | 已证实 |
| AC-04 | 复用 | src/main.js:366 | `startOrRestart` 调用 `engine.restart()`，重开须复位旋律 | 已证实 |
| AC-04 | 复用 | src/main.js:492 | `KeyR` 走同一重开入口 | 已证实 |
| AC-05 | 复用 | tests/audio.test.js:150 | 既有静音/零音量不创建振荡器用例，须扩展到背景音乐 | 已证实 |
| AC-05 | 复用 | src/main.js:283 | 文案保持「音效已开启」，不新增控件 | 已证实 |
| AC-06 | 复用 | src/audio.js:187 | 8 类动作音效分支须保持可播放 | 已证实 |
| AC-06 | 复用 | tests/audio.test.js:289 | 既有事件合成回归仍须通过 | 已证实 |
| AC-07 | 复用 | tests/audio.test.js:14 | mock `AudioContext` 已记录振荡器，可扩展循环断言 | 已证实 |
| NG-01 | 复用 | index.html:114 | 右侧卡片保持共用「音效」控件，不新增独立开关 | 已证实 |
| NG-02 | 反例 | src/engine.js:170 | 下落间隔随等级变化，背景音乐速度不得读取 `level` | 已证实 |
| NG-03 | 复用 | src/engine.js:395 | 出生碰撞进入 `gameover`，该态必须停止循环 | 已证实 |
