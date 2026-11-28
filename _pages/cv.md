---
layout: archive
title: "CV"
permalink: /cv/
author_profile: true
redirect_from:
  - /resume
---

{% include base_path %}

**[Download the résumé (PDF)](/files/Bhavish_Pahwa_Resume.pdf)** · [View it on the interactive desktop](/#/app/resume)

AI engineer with 4 years of experience shipping LLM-powered applications end to end, from RAG and retrieval pipelines to agentic tool-calling systems, fine-tuning, and the evaluation and monitoring that keeps them working in production. Contributed to publicly released Microsoft features (Excel Agent, =COPILOT). Published at ACL venues and ICLR.

Experience
======
* **AI Fellow**, Gates Foundation, India Country Office, New Delhi · *Aug 2026 – Present*
  * Applied AI for global health, development and education across the foundation's India portfolio.
* **AI Research Engineer**, Microsoft, PROSE Team, Bangalore · *Apr 2024 – Apr 2026*
  * Research and engineering behind the Excel Agent and the =COPILOT function, both publicly released.
  * Built the evaluation backbone for spreadsheet agents: "sheetjson" and "sheetdiff" powering LLM-as-Judge grading with sandboxed execution of model-generated code.
  * Automated benchmark validators that surfaced correctness issues in SpreadsheetBench, feeding into a verified release.
  * Fine-tuned and shipped a sentence-transformer classifier flagging unsuccessful Copilot responses in production.
  * Differentially private n-gram analytics for privacy-preserving usage insights; co-authored the Microsoft Data Science blog post.
* **SDE-1 (ML)**, Mindtickle, Pune · *Jul 2022 – Mar 2024*
  * Owned the AI Call Navigator feature for Mindtickle Copilot end to end.
  * Knowledge extraction from sales-call transcripts with a fine-tuned GPT-3.5; LLM-based search and retrieval; reference-free evaluation metrics; a gender-neutral rewriting pipeline for EU compliance.
* **SDE Intern**, Amazon, Chennai · *Jan 2022 – Jun 2022*
  * Backend services for the Monetization and Upper Funnel team in Amazon Academy (Java, Spring Boot).

Selected projects
======
* **[CycloneSim](/portfolio/cyclonesim/)** (2026): cyclone response on the real 2026 Andhra–Odisha storms, graded against an LP optimum; ran live through Cyclone Akvan.
* **[RailSimEnv](/portfolio/railsim/)** (2026): OpenEnv train-dispatching environment on real 2025 Dutch rail disruptions, graded against a proven CP-SAT optimum. [Post-trained Inkling 2 Small](/portfolio/railsim-inkling/) on it with Tinker: 0.119 → 0.316.
* **[FloodGate](/portfolio/floodgate/)** (2026): running four Cumberland River dams through the real 2025 floods, graded against a two-stage stochastic LP.
* **[Office-Document RL Environment](/portfolio/officedocs/)** (2026): 119 xlsx/docx/pptx tasks, 6-component shaped reward, four-layer anti-reward-hacking stack; LoRA SFT + GRPO on Qwen2.5-Coder-3B.
* **[Carrom Physics Gym](/portfolio/carrom/)** (2026): physics-based OpenEnv carrom with full ICF rules and a green-agent evaluator; GRPO for under $25 on Modal.
* **[code-assist-tools](/portfolio/code-assist-tools/)** (2026): Cartograph (SCIP code graph over MCP, +27–59% recall@5), Palate, Almanac, Crucible.
* **[research_buddy](/portfolio/research-buddy/)** (2023): winner, Streamlit LLM Hackathon 2023.

Publications
======
  <ul>{% for post in site.publications reversed %}
    {% include archive-single-cv.html %}
  {% endfor %}</ul>

Open source
======
Keras-IO (PR 940) · MTEB (PRs 502, 535, 506) · LlamaIndex (PRs 8250, 7705) · LlamaHub (PRs 241, 285) · Qgentic-AI

Education
======
* B.E. Computer Science, BITS Pilani Hyderabad Campus, 2018 – 2022

Awards
======
* Winner, Streamlit LLM Hackathon 2023
* Demo presenter, Snowflake BUILD Conference 2023
* NTSE Scholarship 2016 (top 1000 students in India)
