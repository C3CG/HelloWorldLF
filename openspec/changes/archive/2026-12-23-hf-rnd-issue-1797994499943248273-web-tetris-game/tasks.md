# Tasks: Web 页面俄罗斯方块游戏

- **Change ID**: `hf-rnd-issue-1797994499943248273-web-tetris-game`

## 1. 项目基础与常量定义
- [x] **T-01** 创建 `package.json`（`"type": "module"`、`"test": "node --test tests/*.test.js"`）与 `src/constants.js`（10×20 尺寸、7 种方块形状矩阵与高对比度配色、计分表、墙踢偏移表）。（对应 `R-01`, `D-01`, `D-03`, `D-04`）
  - 禁止引入任何第三方 npm 依赖。

## 2. 核心游戏引擎（纯逻辑，零 DOM 依赖）
- [x] **T-02** 实现 `src/engine.js` 中的 `TetrisEngine`：棋盘初始化、7-bag 随机生成器（支持注入 `rng`）、碰撞检测、左右移动、顺时针旋转与基础墙踢。（对应 `R-01`, `R-02`, `D-02`, `D-03`, `INV-01`, `INV-02`）
- [x] **T-03** 在 `src/engine.js` 中实现软降、硬降、Ghost Piece 落点计算、满行消除、1/2/3/4 行计分、等级升级与下落间隔计算、Game Over 判定以及 `start/pause/resume/restart/tick` 状态机。（对应 `R-03`, `R-04`, `R-05`, `D-04`, `INV-03`）

## 3. 引擎单元测试
- [x] **T-04** 编写 `tests/engine.test.js`，覆盖：初始化、边界与障碍碰撞、靠墙旋转与基础墙踢、Ghost Piece 与硬降一致性、1/2/3/4 行消行计分、升级与下落加速、暂停/继续隔离、Game Over 与重开；运行 `npm test` 全部通过。（对应 `R-01..R-05`, `INV-01..INV-03`）

## 4. 存储层、渲染层与 Web 界面
- [x] **T-05** 实现 `src/storage.js`：`localStorage` 最高分读写与异常静默降级。（对应 `R-06`, `D-05`, `INV-04`）
- [x] **T-06** 实现 `index.html` 与 `styles.css`：暗色现代风双栏布局、主棋盘 Canvas、右侧信息面板（分数、最高分、等级、消行数、Next 预览、开始/暂停/重开按钮、键位提示）与基础响应式适配。（对应 `R-06`）
- [x] **T-07** 实现 `src/renderer.js` 与 `src/main.js`：Canvas 2D 绘制（棋盘网格、已锁定方块、Ghost Piece、当前方块、Next 预览）、`requestAnimationFrame` 主循环、键盘（方向键/WASD/Space/P/R）与按钮事件绑定、Game Over/暂停遮罩及最高分同步。（对应 `R-03`, `R-05`, `R-06`）

## 5. 端到端验证
- [x] **T-08** 执行 `npm test` 留存测试输出，并启动本地静态服务器验证页面可无报错加载及完整游玩链路（开始 → 暂停/继续 → 消行计分 → Game Over → 重新开始 → 刷新保留最高分）。（对应 `R-01..R-06`）
