# 证据包（gpd-rnd-issue-1798255241099073812-soft-hard-drop-score）

- 生成时间：2026-12-26T04:46:18.393Z
- 变更文件：10 个
- 测试命令：5 条（exit 0：2；非 0：0；缺退出码：3）
- 视觉证据目录：`openspec/changes/gpd-rnd-issue-1798255241099073812-soft-hard-drop-score/deliverables/evidence/qa-visual/`（7 个文件）
- AC 候选证据：7 个

## 变更文件

| 状态 | 路径 |
|---|---|
| A | `openspec/changes/gpd-rnd-issue-1798255241099073812-soft-hard-drop-score/.openspec.yaml` |
| A | `openspec/changes/gpd-rnd-issue-1798255241099073812-soft-hard-drop-score/deliverables/carry-over-list.md` |
| A | `openspec/changes/gpd-rnd-issue-1798255241099073812-soft-hard-drop-score/deliverables/design-review-round1.md` |
| A | `openspec/changes/gpd-rnd-issue-1798255241099073812-soft-hard-drop-score/deliverables/dev-log.md` |
| A | `openspec/changes/gpd-rnd-issue-1798255241099073812-soft-hard-drop-score/deliverables/tiering.md` |
| A | `openspec/changes/gpd-rnd-issue-1798255241099073812-soft-hard-drop-score/deliverables/workflow-state.md` |
| A | `openspec/changes/gpd-rnd-issue-1798255241099073812-soft-hard-drop-score/design.md` |
| A | `openspec/changes/gpd-rnd-issue-1798255241099073812-soft-hard-drop-score/proposal.md` |
| A | `openspec/changes/gpd-rnd-issue-1798255241099073812-soft-hard-drop-score/specs/tetris-game/spec.md` |
| A | `openspec/changes/gpd-rnd-issue-1798255241099073812-soft-hard-drop-score/tasks.md` |

## diffstat

| 文件 | + | - |
|---|---|---|
| `openspec/changes/gpd-rnd-issue-1798255241099073812-soft-hard-drop-score/.openspec.yaml` | 2 | 0 |
| `openspec/changes/gpd-rnd-issue-1798255241099073812-soft-hard-drop-score/deliverables/carry-over-list.md` | 6 | 0 |
| `openspec/changes/gpd-rnd-issue-1798255241099073812-soft-hard-drop-score/deliverables/design-review-round1.md` | 80 | 0 |
| `openspec/changes/gpd-rnd-issue-1798255241099073812-soft-hard-drop-score/deliverables/dev-log.md` | 73 | 0 |
| `openspec/changes/gpd-rnd-issue-1798255241099073812-soft-hard-drop-score/deliverables/tiering.md` | 72 | 0 |
| `openspec/changes/gpd-rnd-issue-1798255241099073812-soft-hard-drop-score/deliverables/workflow-state.md` | 41 | 0 |
| `openspec/changes/gpd-rnd-issue-1798255241099073812-soft-hard-drop-score/design.md` | 76 | 0 |
| `openspec/changes/gpd-rnd-issue-1798255241099073812-soft-hard-drop-score/proposal.md` | 63 | 0 |
| `openspec/changes/gpd-rnd-issue-1798255241099073812-soft-hard-drop-score/specs/tetris-game/spec.md` | 46 | 0 |
| `openspec/changes/gpd-rnd-issue-1798255241099073812-soft-hard-drop-score/tasks.md` | 15 | 0 |

```text
.../.openspec.yaml                                 |  2 +
 .../deliverables/carry-over-list.md                |  6 ++
 .../deliverables/design-review-round1.md           | 80 ++++++++++++++++++++++
 .../deliverables/dev-log.md                        | 73 ++++++++++++++++++++
 .../deliverables/tiering.md                        | 72 +++++++++++++++++++
 .../deliverables/workflow-state.md                 | 41 +++++++++++
 .../design.md                                      | 76 ++++++++++++++++++++
 .../proposal.md                                    | 63 +++++++++++++++++
 .../specs/tetris-game/spec.md                      | 46 +++++++++++++
 .../tasks.md                                       | 15 ++++
 10 files changed, 474 insertions(+)
```

## 测试命令与退出码

| 来源 | 命令 | 退出码 |
|---|---|---|
| `openspec/changes/gpd-rnd-issue-1798255241099073812-soft-hard-drop-score/deliverables/carry-over-list.md:5` | `node --test tests/engine.test.js` | （未记录） |
| `openspec/changes/gpd-rnd-issue-1798255241099073812-soft-hard-drop-score/deliverables/dev-log.md:13` | `openspec validate --strict` | （未记录） |
| `openspec/changes/gpd-rnd-issue-1798255241099073812-soft-hard-drop-score/deliverables/dev-log.md:14` | `gpd-rnd check-lite-change --change "gpd-rnd-issue-1798255241099073812-soft-hard-drop-score" --target .` | （未记录） |
| `openspec/changes/gpd-rnd-issue-1798255241099073812-soft-hard-drop-score/deliverables/dev-log.md:24` | `node --test tests/engine.test.js` | 0 |
| `openspec/changes/gpd-rnd-issue-1798255241099073812-soft-hard-drop-score/deliverables/dev-log.md:46` | `npm test` | 0 |

package.json 测试脚本候选：
- `test`：`node --test tests/*.test.js`

## 视觉 / 浏览器证据

| 文件 | 字节 |
|---|---|
| `openspec/changes/gpd-rnd-issue-1798255241099073812-soft-hard-drop-score/deliverables/evidence/qa-visual/AC-01-AC-06-after-soft-drop.png` | 143889 |
| `openspec/changes/gpd-rnd-issue-1798255241099073812-soft-hard-drop-score/deliverables/evidence/qa-visual/AC-02-AC-06-after-hard-drop.png` | 145509 |
| `openspec/changes/gpd-rnd-issue-1798255241099073812-soft-hard-drop-score/deliverables/evidence/qa-visual/AC-03-after-gravity-wait.png` | 143780 |
| `openspec/changes/gpd-rnd-issue-1798255241099073812-soft-hard-drop-score/deliverables/evidence/qa-visual/AC-06-home-idle.png` | 153559 |
| `openspec/changes/gpd-rnd-issue-1798255241099073812-soft-hard-drop-score/deliverables/evidence/qa-visual/AC-06-hud-total-only.png` | 162042 |
| `openspec/changes/gpd-rnd-issue-1798255241099073812-soft-hard-drop-score/deliverables/evidence/qa-visual/AC-06-playing-start.png` | 144339 |
| `openspec/changes/gpd-rnd-issue-1798255241099073812-soft-hard-drop-score/deliverables/evidence/qa-visual/AC-07-paused-no-score-change.png` | 162136 |

## AC 候选证据

### AC-01

- 定义：`openspec/changes/gpd-rnd-issue-1798255241099073812-soft-hard-drop-score/deliverables/design-review-round1.md:30`
- 引用：`openspec/changes/gpd-rnd-issue-1798255241099073812-soft-hard-drop-score/design.md:59`、`openspec/changes/gpd-rnd-issue-1798255241099073812-soft-hard-drop-score/tasks.md:5`、`openspec/changes/gpd-rnd-issue-1798255241099073812-soft-hard-drop-score/tasks.md:13`
- 候选证据：`openspec/changes/gpd-rnd-issue-1798255241099073812-soft-hard-drop-score/deliverables/evidence/qa-visual/AC-01-AC-06-after-soft-drop.png`

### AC-02

- 定义：`openspec/changes/gpd-rnd-issue-1798255241099073812-soft-hard-drop-score/design.md:60`
- 引用：（无）
- 候选证据：`openspec/changes/gpd-rnd-issue-1798255241099073812-soft-hard-drop-score/deliverables/evidence/qa-visual/AC-02-AC-06-after-hard-drop.png`

### AC-03

- 定义：`openspec/changes/gpd-rnd-issue-1798255241099073812-soft-hard-drop-score/design.md:61`
- 引用：（无）
- 候选证据：`openspec/changes/gpd-rnd-issue-1798255241099073812-soft-hard-drop-score/deliverables/evidence/qa-visual/AC-03-after-gravity-wait.png`

### AC-04

- 定义：`openspec/changes/gpd-rnd-issue-1798255241099073812-soft-hard-drop-score/deliverables/carry-over-list.md:6`
- 引用：`openspec/changes/gpd-rnd-issue-1798255241099073812-soft-hard-drop-score/deliverables/design-review-round1.md:69`、`openspec/changes/gpd-rnd-issue-1798255241099073812-soft-hard-drop-score/deliverables/design-review-round1.md:71`、`openspec/changes/gpd-rnd-issue-1798255241099073812-soft-hard-drop-score/deliverables/design-review-round1.md:72`、`openspec/changes/gpd-rnd-issue-1798255241099073812-soft-hard-drop-score/design.md:62`
- 候选证据：（缺口，需补齐）

### AC-05

- 定义：`openspec/changes/gpd-rnd-issue-1798255241099073812-soft-hard-drop-score/design.md:63`
- 引用：`openspec/changes/gpd-rnd-issue-1798255241099073812-soft-hard-drop-score/tasks.md:5`
- 候选证据：（缺口，需补齐）

### AC-06

- 定义：`openspec/changes/gpd-rnd-issue-1798255241099073812-soft-hard-drop-score/deliverables/design-review-round1.md:30`
- 引用：`openspec/changes/gpd-rnd-issue-1798255241099073812-soft-hard-drop-score/deliverables/dev-log.md:71`、`openspec/changes/gpd-rnd-issue-1798255241099073812-soft-hard-drop-score/design.md:64`、`openspec/changes/gpd-rnd-issue-1798255241099073812-soft-hard-drop-score/tasks.md:9`
- 候选证据：`openspec/changes/gpd-rnd-issue-1798255241099073812-soft-hard-drop-score/deliverables/evidence/qa-visual/AC-01-AC-06-after-soft-drop.png`、`openspec/changes/gpd-rnd-issue-1798255241099073812-soft-hard-drop-score/deliverables/evidence/qa-visual/AC-02-AC-06-after-hard-drop.png`、`openspec/changes/gpd-rnd-issue-1798255241099073812-soft-hard-drop-score/deliverables/evidence/qa-visual/AC-03-after-gravity-wait.png`、`openspec/changes/gpd-rnd-issue-1798255241099073812-soft-hard-drop-score/deliverables/evidence/qa-visual/AC-06-home-idle.png`、`openspec/changes/gpd-rnd-issue-1798255241099073812-soft-hard-drop-score/deliverables/evidence/qa-visual/AC-06-hud-total-only.png`、`openspec/changes/gpd-rnd-issue-1798255241099073812-soft-hard-drop-score/deliverables/evidence/qa-visual/AC-06-playing-start.png`、`openspec/changes/gpd-rnd-issue-1798255241099073812-soft-hard-drop-score/deliverables/evidence/qa-visual/AC-07-paused-no-score-change.png`

### AC-07

- 定义：`openspec/changes/gpd-rnd-issue-1798255241099073812-soft-hard-drop-score/deliverables/carry-over-list.md:5`
- 引用：`openspec/changes/gpd-rnd-issue-1798255241099073812-soft-hard-drop-score/deliverables/design-review-round1.md:30`、`openspec/changes/gpd-rnd-issue-1798255241099073812-soft-hard-drop-score/deliverables/design-review-round1.md:62`、`openspec/changes/gpd-rnd-issue-1798255241099073812-soft-hard-drop-score/deliverables/design-review-round1.md:64`、`openspec/changes/gpd-rnd-issue-1798255241099073812-soft-hard-drop-score/deliverables/design-review-round1.md:65`、`openspec/changes/gpd-rnd-issue-1798255241099073812-soft-hard-drop-score/design.md:65`、`openspec/changes/gpd-rnd-issue-1798255241099073812-soft-hard-drop-score/tasks.md:5`、`openspec/changes/gpd-rnd-issue-1798255241099073812-soft-hard-drop-score/tasks.md:13`
- 候选证据：`openspec/changes/gpd-rnd-issue-1798255241099073812-soft-hard-drop-score/deliverables/evidence/qa-visual/AC-07-paused-no-score-change.png`

## 缺口提示

- 3 条测试命令未记录退出码，请 QA 补实跑结论
