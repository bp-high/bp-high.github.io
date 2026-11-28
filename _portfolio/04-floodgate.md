---
title: "FloodGate"
excerpt: "Run the Army Corps' Cumberland dams through real 2025 floods. The agent is the U.S. Army Corps of Engineers' water manager for the four flood-control dams above Nashville (Wolf Creek, Dale Hollow, Center Hill, J. Percy Priest), run through the real February and April 2025 Cumberland River floods."
collection: portfolio
date: 2026-11-03
permalink: /portfolio/floodgate/
---

*Run the Army Corps' Cumberland dams through real 2025 floods* · Nov 2026

The agent is the U.S. Army Corps of Engineers' water manager for the four flood-control dams above Nashville (Wolf Creek, Dale Hollow, Center Hill, J. Percy Priest), run through the real February and April 2025 Cumberland River floods.

[Launch the Space](https://huggingface.co/spaces/bpHigh/FloodGate) · [Dataset](https://huggingface.co/datasets/bpHigh/FloodGate)

## How it works

- Every 6 hours it sets each dam's release. Water takes 2–26 hours to reach the flood gauges, and every acre-foot held back is risk for the next storm.
- Live mode: the agent commits one day at a time and sees 8 forecast scenarios, each replaying the error path of a real 2025 NWS river forecast. Committed water cannot be recalled.
- Each decision is graded against the scenario-optimal decision from a two-stage stochastic LP, so luck does not count.
- No model solves a task, and none reaches a perfect solver that simply plans on the mean forecast. Beam over-releases into a river already in flood; more reasoning effort does not change its score.

## Results

**Mean reward on 24 tasks (live mode).** 1.0 = the scenario-optimal decisions. A perfect solver on the mean forecast scores 0.552.

| | Score |
|---|---:|
| Solver on mean forecast | 0.552 |
| DeepSeek-V4.1-Flash | 0.364 |
| Beam-1.0, effort high | 0.237 |
| Beam-1.0, default | 0.236 |
| *hold every release* | *0.215* |

[Open this on the interactive desktop](/#/item/floodgate)
