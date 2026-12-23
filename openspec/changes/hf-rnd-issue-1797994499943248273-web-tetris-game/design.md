# Technical Design: Web 页面俄罗斯方块游戏

- **Change ID**: `hf-rnd-issue-1797994499943248273-web-tetris-game`
- **工单号**: `issue-1797994499943248273`

## 1. 设计决策（ADR）

### D-01 技术栈与零依赖架构
- **决策**: 采用纯原生 `HTML + CSS + ES Modules JavaScript`（`package.json` 仅设置 `"type": "module"` 与 `"scripts": { "test": "node --test tests/*.test.js" }`），零第三方运行时与构建依赖。
- **备选与否决**:
  - 备选 A（Vite + TypeScript + Vitest）：需 `npm install` 拉取依赖，在离线/受限沙箱环境增加构建失败风险，且对单一小游戏属于过度工程（违反 KISS/YAGNI）。
- **仓库证据**: 当前 `HelloWorldLF` 根目录仅含 `.gitattributes` 与 `openspec/`，无既有前端工程配置，且运行环境内置 Node 22.24.0（支持原生 ES Modules 与 `node:test`）。

### D-02 引擎与渲染解耦
- **决策**: 核心游戏状态机与规则全部收口在 `src/engine.js`（零 DOM/Canvas/window 依赖），通过纯方法暴露操作与只读快照；渲染层 `src/renderer.js` 与交互层 `src/main.js` 仅消费引擎状态。
- **收益**: 引擎可在 Node 环境直接做确定性单元测试（支持注入自定义随机源 `rng` 以构造固定方块序列）。

### D-03 方块生成与旋转/墙踢策略
- **决策**:
  - 使用 7-bag 随机算法（每袋包含 I/O/T/S/Z/J/L 各 1 个并洗牌），避免长序列饥饿。
  - 顺时针旋转采用矩阵转置+行反转；O 型方块旋转为恒等变换。
  - 基础墙踢偏移表按顺序尝试 `[0, -1, 1, -2, 2]`（水平）与必要时向上微调 `(0, -1)`，命中首个无碰撞位置即生效，否则拒绝旋转。

### D-04 计分、升级与下落速度模型
- **决策**:
  - 消行分：`1行=100, 2行=300, 3行=500, 4行=800`，均乘以当前 `level`（初始 `level = 1`）。
  - 软降每下移 1 格 +1 分；硬降每下移 1 格 +2 分。
  - 等级公式：`level = Math.floor(lines / 10) + 1`。
  - 下落间隔：`dropIntervalMs = Math.max(100, 800 - (level - 1) * 70)`（毫秒）。

### D-05 本地最高分存储与容错
- **决策**: `src/storage.js` 封装 `localStorage` 读写，key 为 `tetris_high_score_v1`。若浏览器隐私模式或禁用存储抛出异常，或读取到非法非负整数，均静默降级为内存值 `0`，不阻塞游戏主流程。

## 2. 模块与目录结构

```text
HelloWorldLF/
├── index.html          # 页面入口、Canvas 主棋盘与右侧 HUD 面板
├── styles.css          # 暗色现代风样式与基础响应式布局
├── package.json        # "type": "module" 与 node --test 脚本
├── src/
│   ├── constants.js    # 10x20 维度、7 种方块矩阵、高对比度配色、计分/速度常量
│   ├── engine.js       # TetrisEngine 纯逻辑类（碰撞/旋转/墙踢/Ghost/消行/计分/状态机）
│   ├── renderer.js     # Canvas 2D 渲染（主棋盘、网格线、Ghost Piece、Next 预览）
│   ├── storage.js      # localStorage 最高分读写与异常降级
│   └── main.js         # requestAnimationFrame 主循环、键盘/按钮事件绑定与 HUD 更新
└── tests/
    └── engine.test.js  # Node 内置 node:test 单元测试套件
```

## 3. 核心状态机与不变量（Invariants）

- **状态枚举**: `idle` | `playing` | `paused` | `gameover`。
- **INV-01 棋盘尺寸不变量**: `board` 恒为 20 行 × 10 列二维数组，单元格值为 `null` 或方块类型标识（`'I'|'O'|'T'|'S'|'Z'|'J'|'L'`）。
- **INV-02 非重叠不变量**: `playing` 状态下当前活动方块的所有非空单元均在合法列范围 `[0, 9]`、行 `< 20` 内，且不与 `board` 中已锁定单元重叠。
- **INV-03 暂停与结束隔离**: 在 `idle`、`paused`、`gameover` 状态下，移动/旋转/软降/硬降/tick 操作均为空操作（no-op），不改变棋盘与分数。
- **INV-04 最高分单调非减**: `highScore >= score` 恒成立，分数刷新时即时同步存储层。

## 4. 交互与界面布局（桌面端 Web UI）

- **首屏布局**: 居中双栏布局（左侧 10×20 Canvas 主棋盘，右侧信息面板）；小视口下自动缩放或上下排布，无横向溢出。
- **右侧面板内容**: 分数（Score）、最高分（Best）、等级（Level）、消行数（Lines）、Next 方块预览 Canvas、控制按钮（开始/暂停/重开）与键位提示卡片。
- **键盘映射**:
  - `ArrowLeft` / `KeyA`: 左移
  - `ArrowRight` / `KeyD`: 右移
  - `ArrowDown` / `KeyS`: 软降
  - `ArrowUp` / `KeyW`: 顺时针旋转
  - `Space`: 硬降（需 `preventDefault()` 防止页面滚动）
  - `KeyP`: 暂停 / 继续
  - `KeyR`: 重新开始

## 5. 质量属性与失败/回滚策略

- **性能**: 单次渲染仅绘制 200 个网格单元 + 活动方块/投影，60fps `requestAnimationFrame` 开销极低，无内存泄漏。
- **安全与隐私**: 纯客户端静态页面，无网络请求、无敏感数据。
- **失败处理**: `localStorage` 异常静默降级；非法键盘事件忽略；`gameover` 后允许一键重开恢复干净状态。
- **迁移与回滚**: 绿地新增文件，回滚只需移除新增文件或回退分支 commit，无历史数据兼容负担。

## 6. 验收映射

| 需求/设计 | 验证方式 |
|---|---|
| R-01, R-02, R-03, R-04, R-05 / D-02..D-04 | `npm test` (`node --test tests/engine.test.js`) 全部通过 |
| R-06 / D-05 | 本地静态服务打开 `index.html`，桌面浏览器实测完整一局（开始→移动/旋转/墙踢/Ghost/硬降→暂停/继续→消行计分→Game Over→重开→刷新保留最高分） |
