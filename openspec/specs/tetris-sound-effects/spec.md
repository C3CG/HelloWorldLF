# tetris-sound-effects Specification

## Purpose

TBD - created by archiving change hf-rnd-issue-1798004555255390068-tetris-sound-effects. Update Purpose after archive.

## Requirements

### Requirement: R1 - 纯前端 8-bit 动作音效合成
系统 SHALL 使用浏览器原生 Web Audio API 实时合成复古 8-bit 动作音效，不依赖外部音频文件或第三方库，并覆盖移动、旋转、落地/硬降、消行（区分普通消行与 4 行消行）、升级与游戏结束。

#### Scenario: 方块移动与旋转触发对应音效
- **WHEN** 游戏处于 `playing` 状态，玩家成功执行左移、右移、软降单步或顺时针旋转
- **THEN** 系统播放对应的短促 8-bit 移动或旋转音效；若操作因碰撞未生效则不播放音效

#### Scenario: 落地与硬降触发对应音效
- **WHEN** 方块通过自然下落、软降触底或硬降（`Space`）锁定到棋盘，且未触发更高级事件
- **THEN** 系统播放落地锁定音效（硬降播放更有力度的硬降落地音效）

#### Scenario: 普通消行与 4 行消行区分音效
- **WHEN** 方块锁定后消除 1 至 3 行
- **THEN** 系统播放普通消行音效
- **WHEN** 方块锁定后一次消除 4 行（Tetris）
- **THEN** 系统播放区别于普通消行的 4 行消行专属音效

#### Scenario: 升级与游戏结束触发专属音效
- **WHEN** 消行导致游戏等级 `level` 提升
- **THEN** 系统播放升级音效
- **WHEN** 方块锁定或新方块生成碰撞导致状态变为 `gameover`
- **THEN** 系统播放游戏结束音效

### Requirement: R2 - 连续按键节流与自动播放解锁
系统 SHALL 对高频连续触发的移动音效进行轻量节流防重叠，并在用户首次点击或按键交互时自动解锁 Web Audio 上下文。

#### Scenario: 长按移动键时节流防刺耳
- **WHEN** 玩家在 55ms 节流窗口内连续多次触发移动（左/右/软降单步）
- **THEN** 系统仅在超过节流间隔后播放下一次移动音效，避免多音叠加刺耳

#### Scenario: 首次用户交互自动解锁音频上下文
- **WHEN** 页面加载后 `AudioContext` 处于 `suspended` 状态，用户首次触发任意点击或键盘按键
- **THEN** 系统自动调用 `resume()` 解锁音频上下文，使后续动作音效正常发声

#### Scenario: 无 Web Audio API 环境静默降级
- **WHEN** 运行环境不支持 `AudioContext` 或音频节点创建失败
- **THEN** 系统静默忽略音频调用，游戏核心逻辑与 UI 渲染不受影响且不抛出未捕获异常

### Requirement: R3 - 静音切换、音量滑块与偏好持久化
系统 SHALL 在界面提供静音/开启切换按钮（支持 `M` 快捷键）与音量调节滑块，默认开启音效，并通过 `localStorage` 持久化用户的静音与音量偏好。

#### Scenario: 静音开关与 M 快捷键生效
- **WHEN** 玩家点击静音按钮或按下 `M` 键切换为静音状态
- **THEN** 按钮状态与文案同步更新为已静音，后续所有游戏动作完全无声，并将 `muted: true` 写入 `localStorage`
- **WHEN** 玩家再次点击按钮或按下 `M` 键取消静音
- **THEN** 恢复按当前音量播放音效，并将 `muted: false` 写入 `localStorage`

#### Scenario: 音量滑块实时调节并持久化
- **WHEN** 玩家拖动音量滑块调整音量（0%–100%）
- **THEN** 主音量增益立即更新为对应比例，界面百分比同步更新，并将最新音量持久化至 `localStorage`

#### Scenario: 刷新页面恢复音频偏好与异常降级
- **WHEN** 页面重新加载且 `localStorage` 中存在合法的音频偏好记录
- **THEN** 系统自动恢复上次保存的静音状态与音量值
- **WHEN** `localStorage` 不可用或记录损坏
- **THEN** 系统静默回退至默认值（未静音、音量 60%），不阻塞游戏启动
