# Test Report (QA)

- **Change ID**: `hf-rnd-issue-1798004555255390068-tetris-sound-effects`
- **工单号**: `issue-1798004555255390068`
- **Scope**: full (Round 1)
- **Repository**: `./HelloWorldLF`
- **Verdict**: PASS

```text
Verdict: PASS
```

> **P0**: 0 | **P1**: 0 | **P2**: 0

## 1. 测试环境与执行证据

| 验证项 | 实跑命令 | 退出码 | 关键输出摘要 |
|---|---|---:|---|
| 语法检查 & 核心契约零变更 | `node --check src/audio.js src/constants.js src/storage.js src/main.js tests/audio.test.js && git diff main -- src/engine.js src/renderer.js package.json` | `0` | 无语法错误；`src/engine.js`、`src/renderer.js`、`package.json` 与 `main` 零差异 |
| 单元测试 & 引擎回归 | `npm test` | `0` | 26/26 通过（`tests/audio.test.js` 10/10，`tests/engine.test.js` 16/16），耗时 103ms |
| OpenSpec 骨架一致性 | `hf-rnd sync-spec --target .` | `0` | `sync-spec: PASS (error=0 warn=0 info=1)` |
| 桌面浏览器 E2E & Web Audio & 布局走查 | `NODE_PATH=$(npm root -g) node /tmp/qa-e2e.cjs`（Chromium headless + 本地静态 HTTP 服务） | `0` | 12/12 浏览器端到端断言通过；0 console/page/network 错误；3 张截图落盘并目视核验 |
| 浏览器补充验证（静音样式/0%音量/软降锁定/Game Over） | `NODE_PATH=$(npm root -g) node /tmp/qa-e2e-extra.cjs` | `0` | 4/4 通过：静音态玫瑰红样式、0% 音量零振荡器、软降锁定 `triangle 180Hz`、Game Over `392→261Hz` |

## 2. 需求与场景验收矩阵

| 条目 / Scenario | 验证方式 | 状态 | 实证摘要 |
|---|---|---|---|
| R1：方块移动与旋转音效（碰撞未生效不发声） | 单测 + Chromium 实跑 | ✅ | `ArrowLeft` 触发 `square 260→300Hz`，`ArrowUp` 触发 `square 420→580Hz`；贴墙继续按左键振荡器数维持 `7` 不增加 |
| R1：落地锁定与硬降音效 | 单测 + Chromium 实跑 | ✅ | 软降触底锁定触发 `triangle 180Hz`；`Space` 硬降触发 `square 160→75Hz` |
| R1：普通消行（1–3 行）与 4 行消行区分 | 单测（`tests/audio.test.js:268-308,343-364`） | ✅ | `lineClear`（2 音 C5→E5）与 `tetrisClear`（4 音 C5→E5→G5→C6）参数与派发分支均通过 |
| R1 / P1-1：升级（160ms Web Audio 时间轴偏移）与游戏结束 | 单测 + Chromium 实跑 | ✅ | `levelUp` 在 `ctx.currentTime + 0.16` 调度（无 `setTimeout` 竞态）；浏览器连续硬降触顶弹出 Game Over 并触发 `392→261Hz` |
| R2 / INV-2：55ms 移动音效节流 | 单测 + Chromium 实跑 | ✅ | 浏览器内 5ms 内连发 5 次 `ArrowRight` 仅创建 `1` 个振荡器；单测验证 54ms 拦、55ms 放，非移动音效不节流 |
| R2 / INV-3：首次交互自动解锁 & 无 API 降级 | 单测 + Chromium 实跑 | ✅ | 点击 `#btn-start` 后 Web Audio 上下文正常发声；单测验证 `suspended` 调用 `resume()`、拒绝吞错及无 `AudioContext` 静默降级 |
| R3 / INV-1：静音按钮、`M` 快捷键、静音完全无声 | 单测 + Chromium 实跑 | ✅ | 按 `M` 切换为 `已静音`、`aria-pressed="true"`、主增益 `0`、后续动作创建 `0` 振荡器；音量为 `0%` 时同样创建 `0` 振荡器 |
| R3 / P2-1：静音态拖动滑块主增益保持 0，解除静音后生效 | 单测 + Chromium 实跑 | ✅ | 静音态拖至 `30%` 主增益保持 `0`，持久化 `{muted:true, volume:0.3}`；解除静音后主增益恢复 `0.3` |
| R3 / P2-2：`KeyM` 忽略 `repeat` & 滑块 `blur()` | Chromium 实跑 | ✅ | 派发 `KeyM (repeat: true)` 静音状态不变；滑块触发 `change` 后 `document.activeElement` 回归 `BODY` |
| R3 / INV-4：`localStorage` 持久化恢复与损坏降级 | 单测 + Chromium 实跑 | ✅ | 刷新页面恢复 `已静音 / 30%`；写入 `{broken-json` 后刷新静默回退 `音效已开启 / 60%` 且无控制台报错 |
| UI 布局走查（桌面 1280×800 & 窄屏 480×900） | Chromium 截图目视 + 盒模型测量 | ✅ | 无水平溢出（`scrollWidth === innerWidth`），滑块与百分比无重叠（`sliderRight:864 <= pctLeft:872`），`.audio-card` 与键盘区 `静音切换 M` 对齐清晰，静音态过渡后呈现 `#fb7185` 玫瑰红 |

## 3. 截图与环境备注

- **浏览器截图路径（临时目录）**：`/tmp/qa-screenshots/desktop-initial.png`、`/tmp/qa-screenshots/desktop-playing-muted.png`、`/tmp/qa-screenshots/mobile-narrow.png`（均已目视检查）。
- **物理扬声器听感备注**：沙箱为无声卡 headless Chromium 环境，已通过实跑 Web Audio API 节点插桩验证真实 `AudioContext` 振荡器波形、频率、时长与主增益行为；主观音色听感可在人工业务验收（Accept）时于带扬声器桌面端试听确认。
- **工具环境备注**：`hf-rnd archive-check --plan` 在当前沙箱镜像中因 `/opt/hf-rnd/commands/gates.mjs:17` 内置正则含 `(?i)` 报错退出（属平台工具问题，非本次业务变更缺陷）；`hf-rnd sync-spec --target .` 正常通过（exit `0`）。

## 4. 结论

- **阻断缺陷**：0（P0=0, P1=0, P2=0）
- **QA 放行结论**：**PASS**，满足需求、设计与承接项要求，可进入下游验收/交付流程。
