# 验收覆盖 — Hold 暂存

- Change: `gpd-rnd-issue-1798208769392951443-hold-piece`
- 基线：锁定 PRD `openspec/prds/gpd-rnd-issue-1798208769392951443-hold-piece/PRD.md` + `deliverables/交互矩阵.md` MX-01–MX-12 + 冻结 `design.md` D-01–D-07 / INV-01–INV-06
- 说明：仓库无 `deliverables/条目清单.md`，设计条目以已定稿 `design.md` 决策与不变量纳入，不以「未进矩阵」排除。
- 本轮独立实跑，不继承旧验收结论。

## Verdict

COMPLETE

## 摘要

引擎 Hold、Shift 输入、HUD 预览与重开清空均有实现锚点，并有本轮单测与浏览器证据。无 ❌，无 ⚠️。TE `PASS`。产品人工最终验收仍待下游，不在本文件代行。

## 覆盖矩阵

| 设计条目 ID | 基线条目 | 覆盖 | 实现证据 | 测试证据 |
|---|---|---|---|---|
| D-01 | R-01 / INV-01 | ✅ | `src/engine.js:58-59` `holdType`/`canHold` | `npm test` exit 0；Hold 套件 9 条 |
| D-02 | AC-01 AC-02 / MX-02 MX-03 | ✅ | `src/engine.js:114-137` | `tests/engine.test.js:691-714` `:736-764`；截图 AC-01/AC-02 |
| D-03 | AC-03 / MX-04 / INV-02 | ✅ | `src/engine.js:129` `:400` | `tests/engine.test.js:766-777`；二次 Shift 像素不变 |
| D-04 | R-07 | ✅ | `src/engine.js:433-438` | `tests/engine.test.js:681-688` |
| D-05 | AC-05 / MX-05 MX-06 / R-02 | ✅ | `src/main.js:500-520` | 浏览器 idle/paused Shift 无效；repeat 不改 Hold |
| D-06 | AC-07 / MX-09 / R-05 | ✅ | `index.html:95-105` `:153`；`src/renderer.js:200-207` | HUD 224、画布 120×72；`AC-07-idle-first-screen.png` |
| D-07 | AC-06 / MX-01 MX-08 / INV-05 | ✅ | `src/engine.js:109-110` | `tests/engine.test.js:834-846`；重开画布空 |
| INV-01 | R-01 只留类型 | ✅ | `src/engine.js:119-128` | 探针 holdPiece 默认矩阵 exit 0 |
| INV-03 | R-02 仅 playing | ✅ | `src/engine.js:115-116` | `tests/engine.test.js:779-812` |
| INV-04 | 空槽拉 Next / 互换不改 Next | ✅ | `src/engine.js:121-126` | 单测空槽与互换；截图 AC-02 Next=L |
| INV-06 | AC-04 / MX-07 | ✅ | `src/engine.js:131-133`；`src/main.js:508-515` | `tests/engine.test.js:814-832`；`AC-04-gameover-hold-retained.png` |
| R-01 | PRD R-01 / AC-01 AC-02 | ✅ | `src/engine.js:114-137` | 单测 + 浏览器 ShiftLeft/ShiftRight |
| R-02 | PRD R-02 / AC-05 | ✅ | `src/main.js:500-504` | idle/paused 浏览器；引擎非 playing 单测 |
| R-03 | PRD R-03 / AC-03 | ✅ | `canHold` 回合门 | 二次 hold false；锁定后可再换 |
| R-04 | PRD R-04 / AC-04 | ✅ | `_createPiece` 重生 | `tests/engine.test.js:716-733`；探针互换朝向 |
| R-05 | PRD R-05 | ✅ | Hold 预览 + 暂停仍绘 | 开局空画布；暂停截图 Hold=Z |
| R-06 | PRD R-06 / AC-06 | ✅ | `start()` 清空 | 重开截图 Hold 空 |
| R-07 | PRD R-07 / AC-07 | ✅ | 键位说明 Shift | DOM 文案 + 首屏截图 |
| R-08 | PRD R-08 / AC-08 | ✅ | 原键位未改；Next 仍绘 | `npm test` 既有用例；开局 Next 像素 1296 |
| R-09 | PRD R-09 | ✅ | `src/main.js:506-507` | Oscillator 成功 0→1，失败保持 1 |
| NG-01 | 无按钮 / 不绑 C | ✅ | 按钮无暂存；`KeyC` 未绑定 | 浏览器 C 键 Hold 不变 |
| NG-02 | 不改下落计分 | ✅ | Hold 路径未改计分公式 | 既有计分单测仍绿；硬降后分数增加 |
| NG-03 | 非每局一次/无限次 | ✅ | 锁定后恢复 canHold | 探针三回合各 hold 一次 exit 0 |
| AC-01 | MX-02 | ✅ | 同上 D-02 | 截图 Hold=S 当前=I Next=Z |
| AC-02 | MX-03 | ✅ | 互换 | 哈希变化；截图 Hold=Z 当前=S |
| AC-03 | MX-04 | ✅ | 二次拒绝 | 截图与 AC-01 画面一致 |
| AC-04 | MX-07 | ✅ | 出生碰撞 | 单测 gameover；UI overlay 且 Hold 保留 |
| AC-05 | MX-05 MX-12 | ✅ | 非 playing 拒绝 | 暂停 Shift 像素不变 |
| AC-06 | MX-08 | ✅ | 重开清空 | 画布 nonzero=0 |
| AC-07 | MX-09 | ✅ | 键位 Shift | 首屏与移动端可见 |
| AC-08 | MX-10 | ✅ | 原操控 | 方向键后仍进行中 |
| MX-01 | 点击开始 | ✅ | `start()` | 开局 Hold 空、Next 有块 |
| MX-11 | tick 不改 Hold | ✅ | `tick` 未写 holdType | 独立探针 exit 0 |
| MX-12 | 暂停展示 Hold | ✅ | 渲染读 snapshot | 暂停截图 |

## 缺失清单

无（❌ / `IMPL` = 0）。
