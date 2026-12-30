# 需求分析文档

- prd-id：`gpd-rnd-issue-1798592831607560751`
- 工单号：`issue-1798592831607560751`
- 状态：草稿（LoopForge 下独立评审由下游 review-design 节点执行）
- 消费方集合 `consumerKinds`：`["web-ui"]`
- `codingScope`：本仓前端 `src/audio.js`、`src/main.js`、`src/constants.js`、`tests/audio.test.js`
- `contractScope`：同页 DOM、`SoundEngine` 同包加性方法与 `engine.status`；无 HTTP/跨仓契约
- `coDesignDeclineReason`：无（单仓 web-ui，探测未返回 `suggestedAsk=true`）
- 持久记忆检索：未配置（`.gpd-rnd/rag.yaml` 不存在）
- 本地双索引：HOT；命中 `tetris-sound-effects` R1–R3、归档 `hf-rnd-issue-1798004555255390068-tetris-sound-effects`

## 第一章：需求背景

### 1.1 设计目标

在既有俄罗斯方块中新增可循环的原创 8-bit 背景音乐：仅 `playing` 发声循环；`paused` 冻结进度；`idle`/`gameover` 停止并清进度。开局与重开从旋律开头开始。静音、`M` 键与音量滑块同时约束背景音乐与动作音效。不引入音频文件或第三方库，不改 `TetrisEngine` 玩法契约。

### 1.2 系统现状

- 引擎四态为 `idle/playing/paused/gameover`（`src/constants.js:4-9`，`src/engine.js:49`，`src/engine.js:106`，`src/engine.js:148`，`src/engine.js:156`）。
- `SoundEngine` 仅提供一次性 `play(eventName)` 合成 8 类动作音效（`src/audio.js:160-285`），无循环/暂停 API。
- INV-1：静音或音量 ≤ 0 时 `play()` 不创建振荡器，主增益为 0（`src/audio.js:46-53`，`src/audio.js:161-165`）。
- `getState()` 仅返回 `{ muted, volume }`（`src/audio.js:120-125`）；既有单测按该形状断言（`tests/audio.test.js:187`，`tests/audio.test.js:193`）。
- `main.js` 构造 `SoundEngine(loadAudioPrefs())`（`src/main.js:160`）；`syncUi()` 按 `snap.status` 刷新界面（`src/main.js:293-349`）；开局/重开入口为 `startOrRestart`（`src/main.js:366-377`，`src/main.js:492-493`）。
- 静音按钮文案为「音效已开启」/「已静音」（`src/main.js:283`，`index.html:114-127`）；偏好键 `tetris_audio_prefs_v1`（`src/constants.js:93-97`）。
- 仓库无 mp3/wav/ogg 文件。`tetris-sound-effects` 规格只覆盖动作音效，并在历史提案中把背景音乐列为非目标。

差距：缺循环旋律调度、暂停冻结、按状态起停、静音时不调度背景音乐振荡器，以及对应单测。

### 1.3 跨端探测

- 命令：`gpd-rnd detect-workspace --target . --json`，退出码 `0`。
- 结果：`units=1`，`kind=node`；stdout 未给出 `providerPresent`/`suggestedAsk`。
- 判定：纯前端静态页，无独立契约提供方；`consumerKinds=["web-ui"]`；不发起跨端统筹 Ask。

## 第二章：需求梳理

### 2.1 Web Audio 实时合成可循环 8-bit 旋律（对应 PRD R-01 / AC-01）

**PRD 目标摘要**：沿用 `SoundEngine` 用 Web Audio 合成可循环 8-bit 旋律，不引入音频文件或第三方库。

**代码支持度**：`不支持`

**现状分析**：`SoundEngine.play` 只调度一次性音调/短序列（`src/audio.js:160-285`）；`_scheduleTone` 在固定时长后 `stop`（`src/audio.js:127-146`）。仓库无音频资源文件。矩阵行 R-01。

**初步实现策略**：新建

**待确认**：无

### 2.2 播放生命周期跟随四态状态机（对应 PRD R-02 / AC-02 / AC-03 / AC-04）

**PRD 目标摘要**：仅 `playing` 循环；`paused` 暂停并从暂停处恢复；`idle`/`gameover` 停止；开局与重开从旋律开头开始。

**代码支持度**：`有限支持`

**现状分析**：四态已存在（`src/engine.js:49`，`src/engine.js:106`，`src/engine.js:144-167`，`src/engine.js:369`，`src/engine.js:395`）。`syncUi` 已读取 `snap.status`（`src/main.js:293-349`），但未驱动任何循环音频。`start()`/`restart()` 进入 `playing`（`src/engine.js:99-142`）。矩阵行 R-02。

**初步实现策略**：扩展

**待确认**：无

### 2.3 静音、M 键与音量滑块共用控制（对应 PRD R-03 / AC-05）

**PRD 目标摘要**：静音或音量为 0 时背景音乐与动作音效一起无声；偏好继续写入 `tetris_audio_prefs_v1`；取消静音且仍在进行中时恢复可听。

**代码支持度**：`有限支持`

**现状分析**：`#btn-mute`、`KeyM`、`#volume-slider` 已接入 `toggleMute`/`setVolume` 并持久化（`src/main.js:351-364`，`src/main.js:495-498`，`src/constants.js:93-97`）。INV-1 目前只约束 `play()`（`src/audio.js:161-165`），尚未覆盖循环旋律。矩阵行 R-03。

**初步实现策略**：扩展

**待确认**：无

### 2.4 由 main.js 按 engine.status 驱动且不改玩法契约（对应 PRD R-04 / AC-06）

**PRD 目标摘要**：`main.js` 根据状态起停背景音乐；不改 `TetrisEngine`；8 类动作音效、首次解锁与无 Web Audio 静默降级保持不变。

**代码支持度**：`有限支持`

**现状分析**：动作音效由 `dispatchLockSound` 与按键路径触发（`src/main.js:53-70`，`src/main.js:392-509`）。首次交互解锁（`src/main.js:545-549`）。`_ensureContext` 失败时禁用音频（`src/audio.js:56-80`）。`TetrisEngine` 无音频依赖。矩阵行 R-04。

**初步实现策略**：扩展

**待确认**：无

### 2.5 待开始无背景音乐，进入进行中后可听循环旋律（对应 PRD AC-01）

**PRD 目标摘要**：页面加载处于待开始时无背景音乐；开始后可听到循环 8-bit 旋律，仓库仍无音频文件。

**代码支持度**：`不支持`

**现状分析**：初始状态为 `idle`（`src/engine.js:49`），页面加载只 `syncUi()`（`src/main.js:607`），当前无任何循环播放实现。矩阵行 AC-01。

**初步实现策略**：新建

**待确认**：无

### 2.6 暂停停止发声，继续从暂停处恢复（对应 PRD AC-02）

**PRD 目标摘要**：暂停后背景音乐停止发声；继续后从暂停处恢复循环。

**代码支持度**：`有限支持`

**现状分析**：`pause()`/`resume()` 只改引擎状态（`src/engine.js:144-157`），`handlePauseToggle` 随后 `syncUi()`（`src/main.js:379-389`）。无旋律游标。矩阵行 AC-02。

**初步实现策略**：扩展

**待确认**：无

### 2.7 Game Over 停止背景音乐并保留结束音效（对应 PRD AC-03）

**PRD 目标摘要**：进入 Game Over 后背景音乐停止，仍播放现有游戏结束音效。

**代码支持度**：`有限支持`

**现状分析**：状态切到 `gameover` 时 `dispatchLockSound` 播放 `gameOver`（`src/main.js:58-60`）。无背景音乐可停。矩阵行 AC-03。

**初步实现策略**：扩展

**待确认**：无

### 2.8 重开后从旋律开头循环（对应 PRD AC-04）

**PRD 目标摘要**：重开进入进行中后，背景音乐从旋律开头重新循环。

**代码支持度**：`有限支持`

**现状分析**：`KeyR`、开始/重开按钮均走 `startOrRestart` → `engine.restart()`（`src/main.js:366-377`，`src/main.js:492-493`，`src/main.js:534-538`）。无旋律复位。矩阵行 AC-04。

**初步实现策略**：扩展

**待确认**：无

### 2.9 静音与零音量同时约束背景音乐（对应 PRD AC-05）

**PRD 目标摘要**：静音、`M` 或音量 0 时两类声音都无声；取消静音且仍在进行中时背景音乐恢复；刷新后恢复偏好。

**代码支持度**：`有限支持`

**现状分析**：静音/音量与 `loadAudioPrefs` 已覆盖动作音效（`src/main.js:160`，`src/main.js:351-364`，`tests/audio.test.js:150-196`）。循环路径尚未接入 INV-1。矩阵行 AC-05。

**初步实现策略**：扩展

**待确认**：无

### 2.10 动作音效与无 Web Audio 降级保持（对应 PRD AC-06）

**PRD 目标摘要**：移动、旋转、落地、消行、升级、游戏结束音效仍正常；无 Web Audio 时游戏可玩且不抛错。

**代码支持度**：`已支持`

**现状分析**：8 类事件合成与无上下文降级已实现（`src/audio.js:160-285`，`src/audio.js:56-80`）；既有单测覆盖事件播放（`tests/audio.test.js:289-295`）。本迭代须回归，不得破坏。矩阵行 AC-06。

**初步实现策略**：复用

**待确认**：无

### 2.11 补充背景音乐生命周期单测（对应 PRD AC-07）

**PRD 目标摘要**：`tests/audio.test.js` 覆盖 playing 开始循环、paused 暂停、idle/gameover 停止、静音/零音量不调度背景音乐振荡器。

**代码支持度**：`有限支持`

**现状分析**：已有 mock `AudioContext` 与振荡器计数（`tests/audio.test.js:14-80`），尚无循环/暂停用例。矩阵行 AC-07。

**初步实现策略**：扩展

**待确认**：无

### 2.12 不引入外部音频、独立开关或独立音量（对应 PRD 非目标 NG-01）

**PRD 目标摘要**：不引入外部音频文件或第三方库；不新增独立背景音乐开关或独立音量。

**代码支持度**：`已支持`

**现状分析**：`package.json` 无音频依赖（`package.json:1-9`）；界面仅有共用静音与音量（`index.html:114-141`）。本迭代保持该边界。矩阵行 NG-01。

**初步实现策略**：复用

**待确认**：无

### 2.13 不随等级加速、不改玩法计分、不做移动端专项适配（对应 PRD 非目标 NG-02）

**PRD 目标摘要**：背景音乐速度不随等级变化；不改棋盘玩法与计分；不做移动端专项音频适配。

**代码支持度**：`已支持`

**现状分析**：下落间隔随等级变化（`src/engine.js:170-175`），音频模块无等级输入。玩法与计分留在引擎。矩阵行 NG-02。

**初步实现策略**：复用

**待确认**：无

### 2.14 idle 与 gameover 不播放背景音乐（对应 PRD 非目标 NG-03）

**PRD 目标摘要**：不在 idle / gameover 播放背景音乐。

**代码支持度**：`有限支持`

**现状分析**：初始与结束态已存在（`src/engine.js:49`，`src/engine.js:395`），但尚无循环播放，需在实现后用停止语义保证这两态无背景音乐。矩阵行 NG-03。

**初步实现策略**：扩展

**待确认**：无

## 梳理统计

| 支持度 | 数量 | 占比 |
|---|---|---|
| 已支持 | 3 | 21.4% |
| 有限支持 | 9 | 64.3% |
| 不支持 | 2 | 14.3% |
| 合计 | 14 | 100% |

**高影响待确认**：无
