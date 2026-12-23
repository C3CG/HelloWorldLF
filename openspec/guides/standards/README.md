# 规范索引（openspec/guides/standards）

| 文件 | 用途 | 主要使用方 |
|---|---|---|
| `review-standards.md` | 评审判据（ALG-01～05）与评级/收敛规则 | pm / sa / cr / qa / design-review / accept |
| `prd-template.md` | PRD 结构、条目编号、锁定标记 | pm |
| `detailed-design-review-template.md` | 设计评审缺陷四列表与数据状态断言 | design-review / sa |
| `interaction-matrix-template.md` | UI/接口交互与预期效果矩阵 | design-review / accept |
| `cr-whitelist.md` | 代码评审白名单与分级判据 | cr |
| `coding-standards.md` | 提交、测试、敏感信息与命名约定 | dev / cr |
| `ambiguity-dict.json` | 歧义词典（待确认类词形） | 全部角色 / `gpd-rnd ambiguity` |

> 目录定位：本目录属 `openspec/guides/` 统一命名空间，同级的 `flow-guides/` 是操作手册、`skeletons/` 是记录骨架（`*.template.md`）。
> 修改本目录：改 `tools/gpd-rnd/templates/openspec/guides/standards/**` 模板源并重建镜像，各业务仓执行 `gpd-rnd sync-spec --write` 对齐，勿在业务仓直接改（会被判漂移覆盖）。
