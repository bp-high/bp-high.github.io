---
title: "Office-Docs RL Env"
excerpt: "Agents edit real xlsx, docx and pptx files with code. An OpenEnv code-execution environment for real office work: 119 tasks across Excel, Word and PowerPoint from Finch (FinWorkBench), OSWorld-Verified and PPTArena, with stratified train and eval splits.<br/><img src='/images/work/officedocs.jpg' alt='' style='max-width:520px;width:100%;border-radius:8px;margin-top:8px'>"
collection: portfolio
date: 2026-04-26
permalink: /portfolio/officedocs/
header:
  teaser: "work/officedocs.jpg"
---

![Office-Docs RL Env](/images/work/officedocs.jpg)

*Agents edit real xlsx, docx and pptx files with code* · Apr 2026

An OpenEnv code-execution environment for real office work: 119 tasks across Excel, Word and PowerPoint from Finch (FinWorkBench), OSWorld-Verified and PPTArena, with stratified train and eval splits.

[Read the blog](https://huggingface.co/blog/bpHigh/office-docs-rl-env) · [Launch the Space](https://huggingface.co/spaces/bpHigh/financial-task-env) · [GitHub](https://github.com/bp-high/openenv_financial_task_env) · [Training runs](https://huggingface.co/spaces/bpHigh/trackio-office-grpo)

## How it works

- A 6-component shaped reward (exec health, library engagement, mutation, validity, progress to gold, per-task evaluator) clamped so agents can't farm small rewards.
- A four-layer anti-reward-hacking stack: randomized gold stash, byte-equality grading floor, early-submit gate and teacher-trajectory filtering.
- Post-trained Qwen2.5-Coder-3B with LoRA SFT and GRPO (TRL, Unsloth), distilling Kimi-K2.5 teacher trajectories for a 6–11× lift over the base model, then benchmarked frontier models on the held-out split for accuracy against cost.
- Live Space with a leaderboard, training plots and step-by-step replays. Built for the Meta PyTorch / Hugging Face / Unsloth OpenEnv Challenge.

## Results

**Average score on the 22-task eval split.** The 3B student's SFT lift is 6–11× over its base, but it stays near the reward floor.

| | Score |
|---|---:|
| Kimi-K2.5 (teacher) | 0.481 |
| MiniMax-M2.1 | 0.39 |
| Qwen-3B + SFT (8K) | 0.011 |
| Qwen-3B + SFT (4K) | 0.006 |
| Qwen2.5-Coder-3B | 0.001 |

[Open this on the interactive desktop](/#/item/officedocs)
