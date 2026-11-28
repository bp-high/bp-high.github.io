---
title: "RailSimEnv"
excerpt: "Dispatch trains on a real single-track Dutch line. Agents dispatch Arriva's trains on the single-track Groningen–Leeuwarden line after real 2025 disruptions: breakdowns, a level-crossing collision, signal and points failures, on their real day and time, with every train where it really was.<br/><img src='/images/work/railsim-duel.jpg' alt='' style='max-width:520px;width:100%;border-radius:8px;margin-top:8px'>"
collection: portfolio
date: 2026-11-14
permalink: /portfolio/railsim/
header:
  teaser: "work/railsim-duel.jpg"
---

<video src="/videos/railsim-replay.mp4" poster="/videos/railsim-replay.jpg" controls muted loop playsinline preload="metadata" style="width:100%;border-radius:8px;background:#000"></video>

*Every graded plan replays in 3D on the line's real OpenStreetMap track.*

*Dispatch trains on a real single-track Dutch line* · Nov 2026

Agents dispatch Arriva's trains on the single-track Groningen–Leeuwarden line after real 2025 disruptions: breakdowns, a level-crossing collision, signal and points failures, on their real day and time, with every train where it really was.

[Launch the Space](https://huggingface.co/spaces/bpHigh/RailSimEnv) · [GitHub](https://github.com/bp-high/RLSimEnvs)

## How it works

- Agents hold, short-turn and cancel trains through MCP tools (get_situation, check_plan, submit_plan) so opposing trains cross safely. One graded submit per episode.
- A deterministic pure-Python grader scores each plan against a proven CP-SAT optimum, with hard rule checks for single-track crossings, headways, station capacity and closures.
- 45 eval tasks chosen for hardness and 159 train tasks on other days, rebuilt from Rijden de Treinen archives and OpenStreetMap.
- The best model reaches the optimum on only 12 of 45 tasks. Every plan replays in 3D on the real track, with a train-graph viewer.

## Results

**Mean reward on the 45 eval tasks.** One rollout per model, same rules for every model. Real dispatchers' plans score 0.502.

| | Score |
|---|---:|
| Qwen3.8-2.4T-A95B | 0.556 |
| DeepSeek-V4.1-Flash | 0.534 |
| Real dispatchers | 0.502 |
| Claude Sonnet 5.5 | 0.467 |
| GLM-5.3-Flash | 0.36 |
| Change nothing | 0.105 |
| *greedy dispatcher* | *0.18* |

[Open this on the interactive desktop](/#/item/railsim)
