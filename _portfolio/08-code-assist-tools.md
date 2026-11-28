---
title: "code-assist-tools"
excerpt: "Grounding coding agents in real codebases. Tools that make coding agents (Claude Code, opencode) work better on large production repositories."
collection: portfolio
date: 2026-09-19
permalink: /portfolio/code-assist-tools/
---

*Grounding coding agents in real codebases* · 2026

Tools that make coding agents (Claude Code, opencode) work better on large production repositories.

[GitHub](https://github.com/bp-high/code-assist-tools)

## How it works

- Cartograph: a SCIP-based code knowledge graph served over MCP with about 15 tools. Hybrid graph retrieval lifts recall@5 by 27–59% over lexical search on production Go repositories, measured with a graph-as-ground-truth eval harness.
- Palate, a GEPA-style optimizer for agent playbooks; Almanac, a version-aware dependency deprecation scanner and codemod.
- Crucible mines git history into verifiable SWE-bench-style tasks (115 commits to 34 tasks, graded by the repo's own tests).
- Validated end to end on four production open-source repositories across Go, TypeScript and Python.

[Open this on the interactive desktop](/#/item/code-assist-tools)
