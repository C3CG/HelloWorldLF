# Tasks: 开始界面补充快捷键提示

本轮 propose 重跑重写本文件。

- [x] **T1**（R-01 R-03 / D-01 / INV-01 INV-02 INV-03 / AC-01）：在 `index.html` 的 `#overlay-idle` 说明文字下方、`#btn-start` 之前新增一行快捷键提示，内容包含 `P` 暂停/继续、`R` 重开、空格 硬降。禁止修改既有元素 `id`，禁止改 `src/**`。
  - 范围：`index.html`
  - 验收：打开开始界面可见该行，且三项键位说明齐全。

- [x] **T2**（R-04 / D-02 / INV-05 / AC-01）：在 `styles.css` 为提示行补充样式，保证桌面与约 360px 窄屏下文字居中、可换行、不横向溢出、不遮挡「开始游戏」按钮。
  - 范围：`styles.css`
  - 验收：桌面与约 360px 宽度下提示居中完整可见，开始按钮可点且不被覆盖。

- [x] **T3**（R-06 / D-03 / INV-01 INV-02 INV-05 / AC-01）：新增静态测试，断言提示文案与窄屏相关样式约束。
  - 范围：`tests/idle-shortcut-hint.test.js`
  - 验收：`node --test tests/idle-shortcut-hint.test.js` 通过。

- [x] **T4**（R-05 R-08 / INV-04 / AC-01）：运行 `npm test`，确认全部既有与新增用例通过。
  - 范围：测试执行，不改产品语义
  - 验收：仓库根 `npm test` 退出码 0。
