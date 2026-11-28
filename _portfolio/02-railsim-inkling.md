---
title: "Post-training Inkling 2 Small to run a railway"
excerpt: "RL with Tinker on real Dutch train disruptions. Thinking Machines' Inkling 2 Small, fine-tuned with reinforcement learning on RailSimEnv's train split through the Tinker API (a rank-8 LoRA trained on the environment's own reward).<br/><img src='/images/work/railsim.jpg' alt='' style='max-width:520px;width:100%;border-radius:8px;margin-top:8px'>"
collection: portfolio
date: 2026-11-15
permalink: /portfolio/railsim-inkling/
header:
  teaser: "work/railsim.jpg"
---

<video src="/videos/railsim-duel.mp4" poster="/videos/railsim-duel.jpg" controls muted loop playsinline preload="metadata" style="width:100%;border-radius:8px;background:#000"></video>

*The same disruption, before and after RL. Untrained, Inkling 2 Small scores 0.13 and breaks the rules; after RL it scores 0.94.*

*RL with Tinker on real Dutch train disruptions* · Nov 2026

Thinking Machines' Inkling 2 Small, fine-tuned with reinforcement learning on RailSimEnv's train split through the Tinker API (a rank-8 LoRA trained on the environment's own reward).

[Read the article](https://huggingface.co/spaces/bpHigh/RailSimEnv-Inkling) · [The environment](https://huggingface.co/spaces/bpHigh/RailSimEnv)

## How it works

- Base Inkling 2 Small started at 0.119 on the 45 hard eval tasks, below a simple rule-based dispatcher (0.180).
- RL taught it to stop running out of words: 0.186 after 23 steps at 64K context.
- Switching to the long-context model lifted it to 0.259 before any training, and 0.316 after a second round of RL.
- Featured by @tinkerapi: “The best thing it learned: stop overthinking and submit a plan before the commuters get angry (and you run out of tokens).”

## Results

**Mean reward on 45 held-out tasks, before and after RL.** 1.0 = the solver's proven optimum on every task.

| | Score |
|---|---:|
| 64K context | 0.119 |
| 64K context + RL | 0.186 |
| 262K context | 0.259 |
| 262K context + RL | 0.316 |
| *rule-based dispatcher* | *0.18* |

[Open this on the interactive desktop](/#/item/railsim-inkling)
