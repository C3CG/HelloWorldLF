# PRD 目录

- 命名：`PRD-<编号>-<短描述>.md`，或目录 `PRD-<编号>/prd.md`（反交底放同目录 `req-handback.md`）。
- 锁记录写入 `openspec/locks/prd-<PRD-ID>.json`，由 `gpd-rnd lock-review` 校验 sha256。
- 锁定标记：文件内写 `状态：已锁定`。
