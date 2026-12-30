# Proposal: 新增背景音乐

- **Change ID**: `gpd-rnd-issue-1798592831607560751-background-music`
- **工单号**: `issue-1798592831607560751`
- **流程**: 启用 `gpd-rnd` / `spec-driven`（分级：L2，来源：PRD 第 9 节）
- **消费方集合 (`consumerKinds`)**: `["web-ui"]`
- **PRD**: `openspec/prds/gpd-rnd-issue-1798592831607560751/prd.md`（状态：已锁定）

## Why

对局进行中目前只有动作音效，缺少可循环的背景旋律。本变更在既有 `SoundEngine` 上增加原创 8-bit 循环，并让起停跟随现有四态，同时继续共用静音与音量控制。

## What Changes

1. 在 `src/audio.js` 为 `SoundEngine` 增加循环背景音乐调度、暂停冻结与停止复位（对应 PRD R-01、R-02）。
2. 由 `src/main.js` 根据 `engine.status` 驱动起停，不改 `TetrisEngine`（对应 PRD R-04）。
3. 静音、`M` 键与 `#volume-slider` 同时约束背景音乐与动作音效；偏好仍写 `tetris_audio_prefs_v1`。取消静音且对局仍在进行中时，由 `setMuted`/`setVolume` 从冻结位置恢复循环（对应 PRD R-03、AC-05）。
4. 扩展 `openspec/specs/tetris-sound-effects`：动作音效规格增加循环背景音乐行为。
5. 扩展 `tests/audio.test.js` 覆盖循环、暂停、停止与静音不调度（对应 PRD AC-07）。

非目标按 PRD 第 4 节执行：不引入音频文件或第三方库，不新增独立开关/音量，不随等级加速，不改玩法计分，不在 idle/gameover 播放。

## 拆分建议

**触发判定**：单仓、修改 1 个 capability、预估切片 ≤ 8 — 未触发 SHOULD 拆分。

**默认建议**：暂不拆分（档 1：单变更 + 单能力规范 + 任务切片）

## Capabilities

### New Capabilities

- （无）

### Modified Capabilities

- `tetris-sound-effects`: 在既有动作音效能力上增加循环背景音乐的合成、四态生命周期、共用静音/音量与无 Web Audio 降级。

## Impact

- **修改文件**: `src/audio.js`、`src/main.js`、`src/constants.js`、`tests/audio.test.js`。
- **不改**: `src/engine.js` 玩法契约、`index.html` 控件与「音效已开启」文案、`tetris_audio_prefs_v1` 形状。
- **需求分析**: 已支持 3 / 有限支持 9 / 不支持 2。路径 `openspec/prds/gpd-rnd-issue-1798592831607560751/`。`gpd-rnd handover` PASS。LoopForge 下独立评审由下游 review-design 执行；档位 B 等效：两 md 齐全，PRD 第 8 节无待确认。
- **本地记忆**: HOT；命中 `tetris-sound-effects` R1–R3 与归档音效 design。持久记忆检索：未配置。
- **产品 PRD 交接**: `prd-lock-check` PASS；来源类型为平台澄清结论。
- **澄清状态**: 全部关闭，无未决阻塞项。
- **选型**: 继续使用浏览器原生 Web Audio API（MDN + 本仓既有 `SoundEngine` 双源一致）。
- **设计口径**: 静音不改变背景音乐 `playing` 意图；`resumeBgm()` 只用于从暂停继续；取消静音恢复由 `setMuted`/`setVolume` 内部完成。详见 `design.md` D3。

## 技术选型与核验证据

- 来源：https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API
- 一致结论摘要：Web Audio 可用 `OscillatorNode` 实时合成，并用 `AudioContext.currentTime` 调度起停，无需音频文件。
- 检索时间：2026-12-30

- 来源：`openspec/changes/archive/2026-12-23-hf-rnd-issue-1798004555255390068-tetris-sound-effects/design.md` D1 与 `src/audio.js:160-285`
- 一致结论摘要：本仓已用 Web Audio 实时合成 8-bit 动作音效，并明确拒绝外部音频文件与第三方库。
- 检索时间：2026-12-30

## handover→spec 映射

| 需求分析小节 | spec 落点 |
|---|---|
| 2.1 / R-01 / AC-01 | ADDED R4 循环合成 |
| 2.2 / R-02 / AC-02 / AC-03 / AC-04 | ADDED R5 四态生命周期 |
| 2.3 / R-03 / AC-05 | MODIFIED R3 共用静音音量 |
| 2.4 / R-04 / AC-06 | ADDED R5 + 回归 R1/R2 |
| 2.5–2.11 | 对应 Scenario |
| 2.12–2.14 非目标 | Non-goal Scenario |
