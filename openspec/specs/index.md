# 能力规格索引（openspec/specs）

| 能力 | 路径 | 概述 | 最近更新 |
|---|---|---|---|
| `tetris-local-leaderboard` | `openspec/specs/tetris-local-leaderboard/spec.md` | 纯前端本地 Top 5 历史排行榜（独立 `tetris_leaderboard_v1`、Game Over 边沿入榜、0 分/中途重开不入榜、旧最高分兼容与损坏静默降级）及结算页破纪录提示（开局基线判定、`prefers-reduced-motion` 静态降级） | 2026-12-25 |
| `tetris-gameover-effects` | `openspec/specs/tetris-gameover-effects/spec.md` | 俄罗斯方块纯前端 Game Over 爆炸视觉特效（全大写 `GAME OVER` 居中弹性爆出、中心粒子与冲击波炸开并自然消散、400ms 轻微震动、800ms 延迟结算、重开立即清理与 `prefers-reduced-motion` 降级） | 2026-12-24 |
| `tetris-line-clear-effects` | `openspec/specs/tetris-line-clear-effects/spec.md` | 俄罗斯方块纯前端 Canvas 2D 消行视觉特效（1–4 行烟花梯度与 Combo 增强、行高亮与带本次得分的浮字如 `TETRIS! +800`、👍 点赞气泡与 48 上限、透明顶层防遮挡画布、360 粒子上限、暂停冻结/重开清屏及 `prefers-reduced-motion` 降级） | 2026-12-25 |
| `tetris-sound-effects` | `openspec/specs/tetris-sound-effects/spec.md` | 俄罗斯方块纯前端 Web Audio API 8-bit 动作音效合成、55ms 移动节流、静音/`M` 快捷键与音量滑块控制及 `localStorage` 持久化 | 2026-12-23 |
| `tetris-game` | `openspec/specs/tetris-game/spec.md` | 纯原生 HTML/CSS/ES6 Web 俄罗斯方块游戏（10×20 棋盘、7-bag 随机、墙踢、Ghost Piece、1/2/3/4 行按 100/300/500/800 × 当前等级计分且连击不加分、软降 +1/硬降每格 +2、最高分持久化与暗色双栏界面） | 2026-12-25 |
| tetris-game | openspec/specs/tetris-game/spec.md | TBD - created by archiving change hf-rnd-issue-1797994499943 | 2026-12-31 |
| tetris-gameover-effects | openspec/specs/tetris-gameover-effects/spec.md | TBD - created by archiving change gpd-rnd-issue-179808054147 | - |
| tetris-hold | openspec/specs/tetris-hold/spec.md | TBD - created by archiving change gpd-rnd-issue-179820876939 | 2026-12-25 |
| tetris-line-clear-effects | openspec/specs/tetris-line-clear-effects/spec.md | TBD - created by archiving change gpd-rnd-issue-179801670710 | - |
| tetris-local-leaderboard | openspec/specs/tetris-local-leaderboard/spec.md | 纯前端本地 Top 5 历史排行榜与 Game Over 破纪录提示。 | - |
| tetris-sound-effects | openspec/specs/tetris-sound-effects/spec.md | TBD - created by archiving change hf-rnd-issue-1798004555255 | 2026-12-30 |
| tetris-score-badges | openspec/specs/tetris-score-badges/spec.md | TBD - created by archiving change gpd-rnd-issue-179867768846 | 2026-12-31 |

最后刷新：2026-12-25

> 归档 change 时将稳定的 specs delta 合并到本目录，并更新上表。
