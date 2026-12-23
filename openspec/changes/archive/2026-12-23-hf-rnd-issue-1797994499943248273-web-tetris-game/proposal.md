# Proposal: Web 页面俄罗斯方块游戏

- **Change ID**: `hf-rnd-issue-1797994499943248273-web-tetris-game`
- **工单号**: `issue-1797994499943248273`
- **流程**: 启用 `hf-rnd` / `spec-driven`（分级：L1）
- **消费方集合 (`consumerKinds`)**: `["web-ui"]`

## Why

在 `HelloWorldLF` 仓库中从零实现一个零后端依赖、打开即玩的 Web 页面俄罗斯方块游戏，提供标准 10×20 棋盘与经典 7 种方块玩法，并将核心引擎独立成可单元测试的纯逻辑模块，确保可维护性与可验证性。

## 现状与依据（简化反交底）

- **仓库现状**: `HelloWorldLF` 当前为仅含 `openspec/` 规格骨架的绿地仓库（`.gitattributes` + `openspec/`），无既有业务代码与归档规格（`openspec/specs/index.md` 为空）。
- **本地记忆检索**: `openspec/specs/index.md` 无相关归档；持久记忆检索：未配置。
- **澄清依据**: 已通过上游需求澄清确认技术栈、核心玩法、操作键位、界面风格、本地最高分存储与验收重点。

## What Changes

1. **核心游戏引擎 (`src/engine.js`)**：
   - 标准 10×20 棋盘与 7 种经典方块（I/O/T/S/Z/J/L）及 7-bag 随机生成。
   - 左右移动、顺时针旋转与基础墙踢（靠边/障碍微调）、软降、硬降（一键到底）、落点投影（Ghost Piece）计算。
   - 满行消除（1/2/3/4 行连消计分）、按累计消行数升级并加快下落速度、Game Over 判定、暂停/继续与重新开始状态管理。
2. **Web 界面与交互 (`index.html`, `styles.css`, `src/ui.js`, `src/main.js`)**：
   - 简洁暗色现代风、高对比度方块配色、基础响应式布局。
   - Canvas 渲染主棋盘（含 Ghost Piece 投影）与右侧信息面板（分数、最高分、等级、消行数、下一个方块 Next 预览、键位提示与开始/暂停/重开按钮）。
   - 桌面键盘控制（方向键 / WASD 移动与旋转、空格硬降、`P` 暂停/继续、`R` 重开）。
   - 使用 `localStorage` 持久化本地最高分（含异常降级处理）。
3. **单元测试 (`tests/engine.test.js`)**：
   - 使用 Node 22 内置 `node:test` 覆盖碰撞检测、旋转与墙踢、软降/硬降、Ghost Piece、消行计分、等级与速度变化、Game Over 与状态切换。

## Capabilities

- `tetris-game`: Web 俄罗斯方块核心引擎、桌面键盘交互、暗色 HUD 界面与本地最高分持久化。

## Non-Goals（范围外）

- 不实现 Hold（暂存方块）功能。
- 不实现联机对战、后端排行榜或账号系统。
- 不实现移动端触屏虚拟按键。
- 不实现背景音乐或操作音效。

## Impact

- **新增文件**: `index.html`、`styles.css`、`src/constants.js`、`src/engine.js`、`src/renderer.js`、`src/storage.js`、`src/main.js`、`tests/engine.test.js`、`package.json`（仅定义 `type: "module"` 与 `test` 脚本，零第三方依赖）。
- **拆分建议**: 未触发（单仓单 capability、任务切片 ≤ 10）。
- **澄清状态**: 全部需求条目已通过澄清确认，无未决阻塞项。
- **歧义探针结论**: 无未作答歧义项；非目标项（Hold、音效、移动端触屏、联机）均明确不阻塞主流程（桌面端完整游玩一局）。
