> **P0**: 0 | **P1**: 1 | **P2**: 3
> **mode**: L1-lite
> **reviewed-files**: proposal.md=1f7bd0bec038a535afca84e8a9609d76af0d7270223b352759c2e63edafb2c58 | design.md=bb157b6d3f8f7855c6ca034e2929307a5620cd170630f5f49af115b2c806ae8d | specs/tetris-sound-effects/spec.md=f6c5cb02fb17b409e989c0457b30f5e1df0ff2f097ac650a93fb8fd9b2348d1f | tasks.md=71c10552ed05443a1e84c2b16c2fe42bf86c5f8a5ab03eaf716b28f743d0677c | deliverables/tiering.md=895f72d453b632cf7679f3fe6b3be3651206ca5bc1186cc7ef31dbd5062373f5

# 设计与原型评审报告（Round 1 · L1 轻审）

- **Change ID**: `hf-rnd-issue-1798004555255390068-tetris-sound-effects`
- **工单号**: `issue-1798004555255390068`
- **评审结论**: **通过（有条件通过：P0=0，P1/P2 转入承接清单，不阻断 Apply）**

## 一、L1 必查 6 项核验

| # | 必查项 | 判定 | 事实依据 |
|---|---|---|---|
| 1 | 需求点与 AC 均有 spec 场景与 task / 人工 Accept 落点 | 通过 | 澄清 5 项结论全部映射到 `specs/tetris-sound-effects/spec.md`（R1–R3 共 10 个 Scenario）与 `tasks.md`（T1–T7）及浏览器实测。 |
| 2 | design 内条件/状态/派发口径唯一无矛盾 | 通过（附 P1/P2） | 单次锁定优先级 `gameOver > 消行(+延迟升级) > 硬降/落地` 与 `src/engine.js:236-320` 返回值一致，自然下落未锁定不触发移动音；仅 `levelUp` 160ms 延迟调度方式与静音态拖动滑块细节需在实现侧明确（见 P1-1 / P2-1）。 |
| 3 | AC → spec / task 映射无死链 | 通过（附 P2） | `tasks.md` T1–T7 逐条回链 D1–D4、INV-1~4 与 R1–R3，无死链；`design.md` §4 建议补充 T1–T7 编号列（见 P2-3）。 |
| 4 | Host 服务/接口/数据来源可执行且缺失有安全降级 | 通过 | 核验 `src/engine.js:236-320`、`src/storage.js:1-58`、`src/main.js:114-196`、`index.html:40-92`、`styles.css` 均真实匹配；Web Audio API 与 `localStorage` 不可用/损坏均有静默降级。 |
| 5 | 未决问题/假设明示，无把未确认当已决定 | 通过 | 上游澄清已全部关闭，默认音量 `0.6` 与节流 `55ms` 属明确工程默认值，无隐藏未决项。 |
| 6 | 是否命中 L2 硬升级触发 | 未命中 | 单仓纯前端 7 文件增量，无跨服务/公共契约/鉴权资金/不可逆迁移，L1 分级恰当。 |

## 二、UI 原型决策材料核验

- 已按职责 B 产出离线静态原型 `deliverables/ui-wireframe.html` 与一页决策摘要 `deliverables/ui-wireframe.md`，复用宿主 `styles.css` `:root` 设计变量与 `.card`/`.btn` 组件体系。
- 主屏保持 10×20 棋盘视觉重心，新增紧凑「音效控制」卡片位于操作按钮与键盘说明之间（含静音按钮 `M` 与 0–100% 音量滑块），键盘说明区补充 `静音切换: M`；关键状态（开启态与静音态）清晰可达，无溢出或裁切问题。

## 三、缺陷清单（P0=0 | P1=1 | P2=3）

| 编号 | 等级 | 位置 | 判据 | 缺陷 | 修复方向 |
|---|---|---|---|---|---|
| P1-1 | P1 | `design.md` §1 D3 & §3 | L1-② 状态与派发口径一致 | D3 规定消行并升级时「延迟 160ms 播放 `levelUp`」，但未说明采用 Web Audio 时间轴偏移（`ctx.currentTime + 0.16`）还是 `setTimeout`。若用 `setTimeout`，与 §3「无常驻定时器」口径存在潜在冲突，且在 160ms 窗口内用户静音/重开时可能出现竞态或增加 `node:test` 异步复杂度。 | 实现 `src/audio.js` 时优先支持基于 Web Audio `ctx.currentTime` 的 `delaySec` 调度（无定时器、同步可测）；若使用 `setTimeout`，须在回调触发前复查 `muted` 与局次状态。 |
| P2-1 | P2 | `design.md` §1 D4 INV-1 vs `spec.md` R3 | L1-② 边界行为明确 | 静音态（`muted === true`）下用户拖动音量滑块至 >0% 时的行为未明示：按 INV-1 主增益维持 0 且仅更新保存音量，还是拖动 >0 时自动取消静音。 | 实现时明确按 INV-1 保持静音态独立（主增益维持 0，仅更新滑块数值与持久化，UI 维持静音高亮提示）或在取消静音时生效，并在单测与验收中统一预期。 |
| P2-2 | P2 | `design.md` §2 & `src/main.js` | L1-② 键盘焦点与连击边界 | `src/main.js:114` 未过滤 `event.repeat`，长按 `M` 键会连续翻转静音状态；且拖动 `<input type="range">` 后控件若保留焦点，可能影响键盘游玩体验。 | `KeyM` 分支忽略 `event.repeat`；`#volume-slider` 在 `change` / `pointerup` 时执行 `blur()`，与既有按钮失焦习惯保持一致。 |
| P2-3 | P2 | `design.md` §1 D3 & §4 | L1-③ 追溯表与描述准确性 | D3 将 `levelUp` 描述为「上行三音」但列出了 4 个音高（A4/C#5/E5/A5）；§4 验收映射表未显式列出 `tasks.md` 编号（T1–T7）。 | 后续同步修订文档措辞为「上行四音」，并在 §4 补充对应任务编号列。 |

## 四、实跑校验证据

- `cd /workspace/HelloWorldLF/openspec/changes/hf-rnd-issue-1798004555255390068-tetris-sound-effects && sha256sum proposal.md design.md specs/tetris-sound-effects/spec.md tasks.md deliverables/tiering.md` → exit 0（起止 hash 一致，无基线漂移）
- `cd /workspace/HelloWorldLF && hf-rnd sync-spec --target .` → exit 0（`sync-spec: PASS (error=0 warn=0 info=1)`）
