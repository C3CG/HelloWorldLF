# gpd-rnd 研发工作流手册（团队版）

## 1. 角色与 LOOP

| 角色（LoopForge Agent） | 职责 |
|---|---|
| `gpd-rnd-sa` | 架构师（SA）：反交底、提案/设计/tasks、详细设计说明书（L2/L3 propose） |
| `gpd-rnd-tl` | 技术负责人（TL）：L1 轻量提案（仅挂 `gpd-rnd-tiering` + `gpd-rnd-propose`；最小标准 change，跳过 FIC/完整反交底/深审 references） |
| `gpd-rnd-pm` | 产品经理（PM）：首步运行 `gpd-rnd route-check` 识别人工路由；未识别时做 8 维观察与自动分级（triage） |
| `gpd-rnd-cm` | 配置管理员（CM）：归档后周卡/滚动主文档/SOP 草稿/记忆图谱（L0 memory，用 `gpd-rnd memory-sleep --prepare/--apply` 脚本化） |
| `gpd-rnd-dev` | 开发工程师：按冻结设计实现（仅挂 `gpd-rnd-apply`，references 按需） |
| `gpd-rnd-cr` | 代码评审：对齐 specs/design 审 diff |
| `gpd-rnd-qa` | 测试工程师：独立验证、证据与验收覆盖矩阵（原 VV 验收职责已合并入本角色；挂 `gpd-rnd-apply`、`gpd-rnd-verify-gate`（专项 references 按需）、`gpd-rnd-chrome-devtools-e2e`；视觉证据用 `gpd-rnd visual-run` 一次产出） |
| `gpd-rnd-dr` | 设计与原型评审 |

| LOOP | 链路 |
|---|---|
| `gpd-rnd-l0-intake` | triage（产品经理 PM：首步 `gpd-rnd route-check --file task-prompt.md --json`，exit 0 直接按人工路由提交，未识别才做 8 维观察）→ run-l1（`gpd-rnd-l1-light`，propose 用 `gpd-rnd-tl`）或 run-standard（`gpd-rnd-l2-delivery`）→ archive-run（脚本节点 `gpd-rnd archive-run`：上游证据核对 + 勾选 tasks + 归档门禁 + OpenSpec 原生归档 + 双索引刷新）→ memory（配置管理员 CM：`gpd-rnd memory-sleep --prepare/--apply` 记忆沉淀）→ publish（脚本节点：受控提交与推送 + 脏文件/分支/远端 SHA 校验，报告 `publish-report.md`）；**需求唯一入口 / 项目默认 LOOP（6 节点）** |
| `gpd-rnd-prd`（已下线） | 原 tier → req-review → prd-lock → handover → handover-review → handover-lock；2026-12-25 删除该 LOOP（PRD 能力移入 `legacy-skills/gpd-rnd-prd`，不再同步） |
| `gpd-rnd-l2-delivery` | **9 节点**：propose（SA）→ design-review（DR，独立评审一次；propose 内不派子评审）→ gate-design（脚本）→ design-lock → implement（DEV，只读 `gpd-rnd-apply`）→ code-review（CR）→ verify（QA 验证 + 验收覆盖矩阵，先跑 `gpd-rnd evidence-pack`，视觉证据用 `gpd-rnd visual-run`）→ gate-acceptance（脚本，复合复核 code-review + verify + acceptance）→ human-accept（归档由入口 LOOP 执行） |
| `gpd-rnd-l1-light` | **7 节点**：propose（TL）→ design-review（DR L1-lite 单轮轻审）→ gate-design（脚本，含 ambiguity）→ implement（DEV，只读 `gpd-rnd-apply`）→ verify（QA）→ gate-verify（脚本，失败打回 verify）→ accept（归档由入口 LOOP 执行） |

- 所有需求统一经 `gpd-rnd-l0-intake` 自动分级与路由；L1/L2 不再单独派发。入口 LOOP 的 L0 指编排层级，不是分级档位 L0（微改动在入口并入 L1）。
> **如何指定流程路由（人工路由）—— 需求描述怎么填**
>
> **位置：需求描述正文区、建议第一行**；必须写在 `## LoopForge 澄清结论` **之前**（该标题之后的内容在派发时会被截断，不进入运行输入；写在之后的指令不会生效）。
>
> 在需求「说明」里**单独一行**写以下任意一种（整行就是指令，不要夹在句子里，允许行首 `-` 列表符）：
>
> | 想走的流程 | 规范写法（优先） | 口语写法（同样单独成行） |
> |---|---|---|
> | L1 轻量交付 | `路由：L1`（`Route: L1` / `gpd-route: l1`） | `按轻量流程执行`、`走轻量交付`、`用轻量变更交付 LOOP` |
> | L2 标准交付 | `路由：L2` | `按标准交付 LOOP 执行`、`走标准流程`、`按完整流程执行` |
> | L3 高风险 | `路由：L3` | `按高风险流程执行`、`用高风险交付 LOOP`、`走 L3 流程` |
>
> - 优先级：规范写法 > 口语写法；多条冲突取正文最靠前一条，并在 `intake-triage.md` 记「路由冲突告警」。
> - 值非法（如 `路由：L4`、`路由：标准`）视为无效指令，回退自动分级并记「人工指令无效，已回退」。
> - 平台需求表单「说明」下方有路由快捷按钮（插入第一行 `路由：Lx`）与实时回显（已识别路由：Lx / 未识别告警 / 指令位于澄清结论之后的告警）；提交前也可本地自检：`gpd-rnd route-check --file desc.md --json`（退出码 0 = 已识别 / 1 = 未识别）；triage 节点首步执行 `gpd-rnd route-check --file task-prompt.md --json` 自动定位平台落盘的 `.agentflow/runtime/*/task-prompt.md`。
> - 识别到合法人工路由时 triage 直接执行（不做 8 维观察与硬触发评估，仅记录路由来源与人工指令原文）；不写或无效时按 `gpd-rnd-tiering` 做 8 维观察自动分级并写 `intake-triage.md`（L1 → route=l1，L2/L3 → 默认标准分支）。

## 2. 产物与校验

- 规格与评审材料在 `openspec/`，校验入口 `tools/gpd-rnd/`；命令写法 `node tools/gpd-rnd/cli.mjs <子命令> --target .`。
- 当前仓库检出在运行工作区一级子目录时，`--target .` 会自动定位；所有 `openspec/` 路径相对仓库根。
- 关键门禁：`prd-lock-check`、`handover`、`ambiguity`、`check-lite-change`、`archive-check`、`tasks-check`、`archive-run`、`gate-counts`、`review-rounds`、`gate-run`（统一入口：`--stage ambiguity|design-review|design|verify|code-review|acceptance|archive|prd`，按基线分支差异定位当前 change，退出码 0 通过 / 1 阻断 / 2 用法错误）、`evidence-pack`（QA 证据包：`deliverables/evidence/evidence.json` + `index.md`，变更文件/diffstat/测试命令与退出码/`qa-visual/` 截图/AC 候选证据；QA 先读 evidence 再定点核验，CR 只读引用）、`route-check`（人工路由识别，支持 `--file task-prompt.md`/`--auto` 自动定位 runtime 输入）、`visual-run`（QA 视觉证据：`--script <scenario.mjs>` 自动起静态服务 + 加载 Playwright + 截图到 `qa-visual/` + 摘要 `visual-run.json` + 自动清理；场景模板 `templates/qa/visual-scenario.mjs`）、`memory-sleep`（L0 记忆沉淀：`--prepare` 周次/周卡路径/未覆盖归档/草稿/图谱上下文，`--apply` 重建滚动主文档 + 敏感扫描 + 提交图谱候选，幂等）、`publish`（归档提交/推送与远端 SHA 核对）。
- 读一次纪律：同一节点内同一路径只允许一次全量 Read 并记行号；复核用 `Grep -n` 定位后按 offset/limit ≤80 行读取；编辑后用测试、`node --check` 或 `git diff` 验证，不重读整文件；评审/验证节点不改业务代码，禁止重复 Read 同一文件；禁止全仓遍历。
- 角色提交终态统一走 gate MCP：`submit_gate_result({decision:"pass|rework|fail|human", reason, actionRequired?（human 必填）, summary?, findings?[{severity?,title,evidence?}], route?（仅 pass/human）})`；同一 decision 重复提交幂等成功，不同 decision 被拒绝。
- 平台强制门禁：**工作流 Script 节点为唯一裁判**（角色级 `verification` 已关闭，不再双跑；propose/QA 的 `loop` 策略保留，自修正通过 Script 门 `onFailure: reject` 打回 propose/verify 实现；Script 门失败按 `rejectTo` 打回对应上游节点）：
  - `gpd-rnd-l1-light`：`gate-design`（`gate-run --stage design`：含 ambiguity + 设计评审 + openspec validate + L1 体量，失败打回 propose）与 `gate-verify`（`--stage verify`，失败打回 verify 自修正）；
  - `gpd-rnd-l2-delivery`：`gate-design`（`--stage design`，失败打回 propose）与 `gate-acceptance`（`--stage acceptance`：复合复核 code-review + verify + acceptance-coverage，失败打回 verify 自修正；verify 已合并原 accept 的验收覆盖职责）；`code-review` 由 `--stage acceptance` 复核 Verdict；
  - `gpd-rnd-l0-intake`：`archive-run`（脚本节点：上游证据核对 → 勾选 tasks → 归档门禁 → `openspec archive` → 双索引刷新，失败 `fail`）→ `memory`（记忆沉淀）→ `publish`；`archive-run` 与 `memory` 设 `joinRule: none_failed_min_one_success` 汇合 L1/L2 两分支（否则未命中分支的 skipped 会按默认 all_success 跳过下游节点）。
  - 所有角色 `verification: []`；`loop.enabled=true` 仅保留 propose（`gpd-rnd-sa` / `gpd-rnd-tl`）与 QA（`gpd-rnd-qa`），其余角色关闭。`gate-run --stage ambiguity` 仍可独立调用（无活跃 change 放行；只扫文本/需求源文档，跳过图片二进制与评审/验证证据文件，识别「无待确认项」「均已关闭」等否定/关闭声明）；`--stage prd` 按需人工/脚本调用。

## 3. 资产职责与单一真相源

| 资产 | 位置 | 职责 |
|---|---|---|
| 输入档案 | `openspec/prds/<id>/prd.md` | 产品需求：背景、目标、范围 `R-xx`、非目标、验收标准 `AC-xx`；不写实现细节 |
| 反交底 | `openspec/prds/<id>/prd-analysis.md`、`code-evidence.md` | PRD 条目 × 代码支持度矩阵与锚点索引（禁止 `需求分析文档.md`、`代码证据锚点.md`、`req-handover.md` 等旧名/副本） |
| 活动变更 | `openspec/changes/<id>/` | proposal（变更清单 + 影响能力 + 引用 PRD `R-xx`/`AC-xx`）、specs delta（Requirement/Scenario）、design（方案/不变量/风险，不复述 AC）、tasks、deliverables |
| 变更档案 | `openspec/changes/archive/<日期>-<id>/` | 已完成变更的档案（proposal/design/tasks/delta；`deliverables/` 为过程产物，仅留工作区不入库） |
| 当前真相 | `openspec/specs/<capability>/spec.md` | 当前系统行为约定（Requirement/Scenario），由归档 delta 合并演进；历史由 archive delta + git 提供 |
| 可复用经验 | `openspec/memory/` | 周卡、滚动主文档、记忆图谱（已提炼的工程实践） |

- **引用而非复制**：同一事实只写一处并沿用编号（`R-xx` / `AC-xx` / `INV-xx` / `D-xx`）；proposal 与 design 通过编号引用 PRD，不重复其正文。
- **禁止同内容副本**：PRD 统一 `openspec/prds/<id>/prd.md`（禁止 `prds/<id>.md` 副本、`prds/<id>/PRD.md` 旧大写名）；反交底统一 `openspec/prds/<id>/prd-analysis.md`（`code-evidence.md` 为锚点索引；禁止 `需求分析文档.md`、`代码证据锚点.md`、`req-handover.md` 等旧名/副本）；`evidence-pack`、`handover`、`prd-lock-check`、`prd-naming`、`gate-run --stage prd` 统一按规范路径查找（旧文件名仅只读兼容并告警）。
- **过程产物不入库**：`openspec/prds/<id>/deliverables/`、`openspec/changes/archive/<id>/deliverables/` 由 `openspec/.gitignore` 忽略，仅供本地门禁读取；归档检索只读 `design.md`/`specs/`/`tasks.md` 与 `archive/index.md` 摘要，不读历史 `deliverables/`。
- 完整约定见 `openspec/README.md`。
