---
title: "Carrom Physics Gym"
excerpt: "Teaching LLMs to play carrom. An OpenEnv-compatible physics simulation of carrom, the board game played daily by hundreds of millions across South Asia and almost absent from RL benchmarks, with full International Carrom Federation rules.<br/><img src='/images/work/carrom.jpg' alt='' style='max-width:520px;width:100%;border-radius:8px;margin-top:8px'>"
collection: portfolio
date: 2026-04-25
permalink: /portfolio/carrom/
header:
  teaser: "work/carrom.jpg"
---

![Carrom Physics Gym](/images/work/carrom.jpg)

*Teaching LLMs to play carrom* · Apr 2026

An OpenEnv-compatible physics simulation of carrom, the board game played daily by hundreds of millions across South Asia and almost absent from RL benchmarks, with full International Carrom Federation rules.

[Read the blog](https://huggingface.co/blog/bpHigh/carrom-rl-env) · [Play in the Space](https://huggingface.co/spaces/bpHigh/carrom_rl_env) · [GitHub](https://github.com/bp-high/carrom_rl_env)

## How it works

- Coulomb board friction implemented through per-body Pymunk velocity callbacks (constant deceleration, like a boric-acid-powdered board), not viscous drag.
- Dual numeric and natural-language actions and observations (“aim at queen_0 with strong force from centre”), so RL policies and LLM agents run on the same environment.
- An AgentBeats-style green-agent evaluator scores reward, win rate, ICF rule compliance and compute efficiency.
- FastAPI + WebSocket server with a Gradio board where any OpenAI-compatible endpoint can auto-play in real time. GRPO recipe with TRL and Unsloth trains for under $25 on Modal.

## Results

**Own coins potted in a 200-turn episode (seed 0).** Both LLMs won with 97% ICF rule compliance.

| | Value |
|---|---:|
| Nemotron-3-Super-120B | 13 |
| MiniMax-M2.5-fast | 8 |
| ICF-aware heuristic | 4 |
| Random policy | 4 |

[Open this on the interactive desktop](/#/item/carrom)
