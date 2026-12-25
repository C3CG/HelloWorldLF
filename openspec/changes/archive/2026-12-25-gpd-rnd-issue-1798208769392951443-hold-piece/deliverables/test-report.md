# TE Test Report — Hold 暂存

- Change: `gpd-rnd-issue-1798208769392951443-hold-piece`
- Scope: full（首轮完整切片）
- Attempt: 1
- Session: QA 2026-12-25T23:36Z
- Verdict: **PASS**

## 环境

| 项 | 结果 |
|---|---|
| Node 单测 | 可用 |
| 静态页 `python3 -m http.server 8765` | HTTP 200 |
| Playwright Chromium | `/ms-playwright/chromium-1260/chrome-linux64/chrome` |
| chrome-devtools MCP | 本节点未注入；改用 Playwright 真渲染窗口 |
| 结束后进程 | `http.server 8765` 已停，探测 HTTP 000 |

## 命令与退出码

| 命令 | 退出码 | 关键输出 |
|---|---|---|
| `gpd-rnd evidence-pack --change gpd-rnd-issue-1798208769392951443-hold-piece --target .` | 0 | 初包 AC 缺口；复跑视觉证据 11 |
| `node --check src/engine.js && node --check src/renderer.js && node --check src/main.js` | 0 | 语法通过 |
| `node --test tests/engine.test.js` | 0 | 29 pass / 0 fail（含 Hold 9 条） |
| `npm test` | 0 | 69 pass / 0 fail |
| 独立引擎探针 `/tmp` 内联脚本（tick 不改 Hold、多回合各一次、互换重生朝向） | 0 | 5/5 pass |
| Playwright HUD/Shift E2E `node /tmp/qa-hold/e2e.mjs` | 1 | 25/26；唯一失败为首次加载 2 条 404 控制台 |
| Playwright 复跑 `node /tmp/qa-hold/e2e2.mjs`（交换哈希 / Game Over / 404） | 0 | Hold 哈希变化；overlay 可见；FAILED_REQS [] |
| `openspec validate "gpd-rnd-issue-1798208769392951443-hold-piece" --strict` | 0 | valid |

404 复跑未再现，不阻断 Hold 行为。

## 测试矩阵

| 场景 | 结果 | 证据 |
|---|---|---|
| 正常：空槽 ShiftLeft 暂存 | PASS | 单测 `tests/engine.test.js:691-714`；截图 `qa-visual/AC-01-shiftleft-empty-hold.png`（Hold=S，当前=I，Next=Z） |
| 正常：锁定后 ShiftRight 互换 | PASS | 单测 `:736-764`；哈希 `23379595`→`e812ccc5`；截图 `AC-02-shiftright-swap.png`（Hold=Z，当前=S，Next=L） |
| 边界：同块二次 Shift | PASS | 单测 `:766-777`；二次后 Hold 像素 1296 不变；`AC-03-second-shift-ignored.png` |
| 边界：Shift repeat | PASS | 派发 `repeat:true` 后 Hold 像素不变 |
| 业务拒绝：idle/paused/gameover | PASS | 单测 `:779-812`；idle 状态仍「待开始」；暂停 Hold 仍显示 Z，`AC-05-MX-12-paused-hold-visible.png` |
| 系统错误：出生碰撞 Game Over | PASS | 单测 `:814-832`；UI overlay + Hold 保留 I，`AC-04-gameover-hold-retained.png` |
| 回滚：R 重开 Hold 空 | PASS | 单测 `:834-846`；画布 nonzero=0，`AC-06-MX-08-restart-hold-empty.png` |
| 兼容：原键位与 Next | PASS | 既有单测 + 开局 Next 像素 1296；方向键后仍「进行中」 |
| 负向：C 键 / 无暂存按钮 | PASS | `KeyC` 不在 `src/main.js`；按钮列表无暂存；C 键后 Hold 像素不变 |
| 音效：成功 rotate / 失败不播 | PASS | Oscillator 0→1，二次 Shift 保持 1 |
| UI：HUD 224、Hold 120×72、Next 下、键位 Shift | PASS | DOM 量测；`AC-07-idle-first-screen.png`；移动端 `UI-mobile-390-hold-hud.png` |

## 界面走查

- 首屏：Hold 卡片在 Next 下，空槽留白，键位含「暂存 Hold / Shift」，原键位仍在。
- 层级：Hold 预览与 Next 同为 120×72，未裁切出 `.next-box`。
- 暂停：覆盖层出现后 Hold 仍可见。
- 重开：Hold 画布清空。
- 窄屏 390：Hold 仍 120×72，Shift 说明可见。

## 未覆盖 / 非阻断

- 宿主仓无 `openspec/scripts/check-scenario-trace.sh`，Scenario 追溯脚本未执行。
- `styles.css` 未改：复用 `.next-box` / `.hud` 224px，视觉量测通过。
- 设计评审承接项 DR1-P1-01～04 的实现/测试面本轮已独立复验，不构成本轮 TE 阻断。

## 结论

**Verdict: PASS**。无阻断缺陷。任务 7 浏览器路径已由本节点实跑，不替代产品人工最终验收。
