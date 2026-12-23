# 规范索引（openspec/standards）

| 文件 | 用途 | 主要使用方 |
|---|---|---|
| `review-standards.md` | 评审判据（ALG-01～05）与评级/收敛规则 | pm / sa / cr / qa / design-review / accept |
| `PRD模板.md` | PRD 结构、条目编号、锁定标记 | pm |
| `详细设计评审模板.md` | 设计评审缺陷四列表与数据状态断言 | design-review / sa |
| `交互矩阵模板.md` | UI/接口交互与预期效果矩阵 | design-review / accept |
| `cr-whitelist.md` | 代码评审白名单与分级判据 | cr |
| `编码规范.md` | 提交、测试、敏感信息与命名约定 | dev / cr |
| `ambiguity-dict.json` | 歧义词典（待确认类词形） | 全部角色 / `hf-rnd ambiguity` |

> 团队可按需扩充；修改本目录需走业务仓 MR，并与 `tools/hf-rnd` 的校验口径保持一致。
