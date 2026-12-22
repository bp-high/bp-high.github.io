/* Portfolio content. Edit this file to update the desktop; no build step needed. */
window.PORTFOLIO = {
  profile: {
    name: "Bhavish Pahwa",
    short: "Bhavish",
    role: "AI Fellow, Gates Foundation India",
    headline: "I build RL environments and evals from real-world data, then post-train models on them.",
    summary:
      "AI engineer with four years of shipping LLM systems end to end: RAG and retrieval, agentic tool calling, fine-tuning, and the evaluation that keeps them honest in production. Contributed to Microsoft's Excel Agent and =COPILOT. Lately I turn real operational problems (train dispatching, dam releases, cyclone response, office documents, carrom) into OpenEnv environments graded against proven optima, and use them to benchmark and post-train models. Published at ACL venues and ICLR.",
    location: "India",
    photo: "/images/my_image.jpeg",
    resumePdf: "/files/Bhavish_Pahwa_Resume.pdf",
    // visitor counting: GoatCounter (no cookies). The script tag is in index.html and _includes/analytics-providers/custom.html
    stats: { code: "bphigh", dashboard: "https://bphigh.goatcounter.com" },
    scholar: { citations: 331, hIndex: 4, i10: 3, url: "https://scholar.google.com/citations?user=rF9f7psAAAAJ&hl=en" },
    links: [
      { id: "email", label: "Email", value: "bhavishpahwa@gmail.com", url: "mailto:bhavishpahwa@gmail.com" },
      { id: "hf", label: "Hugging Face", value: "huggingface.co/bpHigh", url: "https://huggingface.co/bpHigh" },
      { id: "github", label: "GitHub", value: "github.com/bp-high", url: "https://github.com/bp-high" },
      { id: "x", label: "X", value: "@BpHigh_BpLow", url: "https://x.com/BpHigh_BpLow" },
      { id: "linkedin", label: "LinkedIn", value: "in/bhavishpahwa", url: "https://www.linkedin.com/in/bhavishpahwa" },
      { id: "scholar", label: "Google Scholar", value: "331 citations", url: "https://scholar.google.com/citations?user=rF9f7psAAAAJ&hl=en" },
      { id: "acl", label: "ACL Anthology", value: "people/bhavish-pahwa", url: "https://aclanthology.org/people/bhavish-pahwa/" }
    ]
  },

  folders: [
    { id: "recents", name: "Recents", icon: "clock" },
    { id: "envs", name: "RL Environments", icon: "cube" },
    { id: "evals", name: "Evals & Benchmarks", icon: "gauge" },
    { id: "videos", name: "Videos", icon: "play" },
    { id: "papers", name: "Papers", icon: "doc" },
    { id: "projects", name: "Agents & Tools", icon: "spark" },
    { id: "work", name: "Experience", icon: "briefcase" },
    { id: "oss", name: "Open Source", icon: "branch" }
  ],

  items: [
    /* ---------------- RL environments ---------------- */
    {
      id: "cyclonesim",
      folder: ["envs", "evals"],
      kind: "env",
      title: "CycloneSim",
      subtitle: "Can AI run a cyclone response?",
      date: "2026-11-20",
      dateLabel: "Nov 2026",
      image: "/images/work/cyclonesim.jpg",
      video: { src: "/videos/cyclonesim.mp4", poster: "/videos/cyclonesim.jpg", ratio: "16 / 9", caption: "From the X post: Arnab and Murasu replayed with the best response, then how each model did." },
      accent: "#3b6fd8",
      glyph: "cyclone",
      tags: ["OpenEnv", "Linear programming", "Disaster response", "three.js twin"],
      blurb:
        "Cyclone response on the Andhra Pradesh and south Odisha coast through the two storms that struck it back to back in Oct–Nov 2026 (Arnab and Murasu), rebuilt from IMD bulletins, JTWC storm sizes and ERA5 rain.",
      highlights: [
        "The model decides who to evacuate and when, where NDRF/SDRF rescue teams wait and drive, and where power crews go. Its plan is replayed on what the storm really did, and the harm (lives, days in shelters, homes without power) is priced in life-equivalents.",
        "Every plan is graded against the exact optimum of a linear program (HiGHS). Plan mode sees the whole window in hindsight; live mode sees only the IMD bulletins issued so far, every 6 hours.",
        "Ran live through Cyclone Akvan (landfall near Gopalpur, 20 Nov 2026): every 6 hours from forecasts only, Inkling 2 Small had the least harm locked in (2.1 LE, level with DeepSeek; Sonnet 6.0). Part of that is luck: a timing slip cancelled its own evacuation, and then the storm weakened.",
        "Working from forecasts on the older storms, Sonnet was the best model (0.57), but a simple rule that plans for forecast errors beat every model (0.68).",
        "Why DeepSeek and Inkling do better: they do more homework before committing, checking 14 and 7 districts per task (Sonnet checks 4) and testing 10 and 8 drafts in the simulator (Sonnet tests 2).",
        "A 3D twin over real SRTM terrain and NASA Blue Marble imagery, with VIIRS satellite clouds, night lights dimmed by the plan's power cuts, rescue trucks and shelters."
      ],
      chart: {
        title: "Hindsight score on Arnab and Murasu",
        note: "1.0 = the LP optimum. Standard procedure with hindsight scores 0.215; doing nothing 0.200.",
        max: 0.6,
        refLine: { value: 0.215, label: "standard procedure 0.215" },
        rows: [
          { label: "DeepSeek V4.1 Flash", value: 0.46 },
          { label: "Inkling 2 Small", value: 0.46 },
          { label: "Claude Sonnet 5.5", value: 0.30 },
          { label: "GLM 5.3 Flash", value: 0.25 }
        ]
      },
      stats: [
        { k: "24", v: "tasks" },
        { k: "26", v: "districts" },
        { k: "63", v: "IMD bulletins" }
      ],
      links: [
        { label: "Open the 3D twin", url: "https://huggingface.co/spaces/bpHigh/CycloneSim", embed: "https://bphigh-cyclonesim.static.hf.space/index.html", primary: true }
      ],
      disclaimer: "A research eval of AI models in a simulator, built on public data. Not a forecast or an advisory."
    },
    {
      id: "railsim-inkling",
      folder: ["envs"],
      kind: "env",
      title: "Post-training Inkling 2 Small to run a railway",
      shortTitle: "RailSim × Inkling",
      subtitle: "RL with Tinker on real Dutch train disruptions",
      date: "2026-11-15",
      dateLabel: "Nov 2026",
      image: "/images/work/railsim.jpg",
      video: { src: "/videos/railsim-duel.mp4", poster: "/videos/railsim-duel.jpg", ratio: "1280 / 478", caption: "The same disruption, before and after RL. Untrained, Inkling 2 Small scores 0.13 and breaks the rules; after RL it scores 0.94." },
      accent: "#2f7d6b",
      glyph: "train",
      tags: ["Tinker API", "LoRA RL", "Long context", "Featured by Tinker"],
      blurb:
        "Thinking Machines' Inkling 2 Small, fine-tuned with reinforcement learning on RailSimEnv's train split through the Tinker API (a rank-8 LoRA trained on the environment's own reward).",
      highlights: [
        "Base Inkling 2 Small started at 0.119 on the 45 hard eval tasks, below a simple rule-based dispatcher (0.180).",
        "RL taught it to stop running out of words: 0.186 after 23 steps at 64K context.",
        "Switching to the long-context model lifted it to 0.259 before any training, and 0.316 after a second round of RL.",
        "Featured by @tinkerapi: “The best thing it learned: stop overthinking and submit a plan before the commuters get angry (and you run out of tokens).”"
      ],
      chart: {
        title: "Mean reward on 45 held-out tasks, before and after RL",
        note: "1.0 = the solver's proven optimum on every task.",
        max: 0.4,
        refLine: { value: 0.18, label: "rule-based dispatcher 0.180" },
        rows: [
          { label: "64K context", value: 0.119, muted: true },
          { label: "64K context + RL", value: 0.186 },
          { label: "262K context", value: 0.259, muted: true },
          { label: "262K context + RL", value: 0.316 }
        ]
      },
      stats: [
        { k: "0.119 → 0.316", v: "mean reward" },
        { k: "rank 8", v: "LoRA" },
        { k: "45", v: "eval tasks" }
      ],
      links: [
        { label: "Read the article", url: "https://huggingface.co/spaces/bpHigh/RailSimEnv-Inkling", embed: "https://bphigh-railsimenv-inkling.static.hf.space/index.html", primary: true },
        { label: "The environment", url: "https://huggingface.co/spaces/bpHigh/RailSimEnv" }
      ]
    },
    {
      id: "railsim",
      folder: ["envs", "evals"],
      kind: "env",
      title: "RailSimEnv",
      subtitle: "Dispatch trains on a real single-track Dutch line",
      date: "2026-11-14",
      dateLabel: "Nov 2026",
      image: "/images/work/railsim-duel.jpg",
      video: { src: "/videos/railsim-replay.mp4", poster: "/videos/railsim-replay.jpg", ratio: "16 / 9", caption: "Every graded plan replays in 3D on the line's real OpenStreetMap track." },
      accent: "#1f6f9e",
      glyph: "train",
      tags: ["OpenEnv", "MCP tools", "CP-SAT", "OpenStreetMap"],
      blurb:
        "Agents dispatch Arriva's trains on the single-track Groningen–Leeuwarden line after real 2025 disruptions: breakdowns, a level-crossing collision, signal and points failures, on their real day and time, with every train where it really was.",
      highlights: [
        "Agents hold, short-turn and cancel trains through MCP tools (get_situation, check_plan, submit_plan) so opposing trains cross safely. One graded submit per episode.",
        "A deterministic pure-Python grader scores each plan against a proven CP-SAT optimum, with hard rule checks for single-track crossings, headways, station capacity and closures.",
        "45 eval tasks chosen for hardness and 159 train tasks on other days, rebuilt from Rijden de Treinen archives and OpenStreetMap.",
        "The best model reaches the optimum on only 12 of 45 tasks. Every plan replays in 3D on the real track, with a train-graph viewer."
      ],
      chart: {
        title: "Mean reward on the 45 eval tasks",
        note: "One rollout per model, same rules for every model. Real dispatchers' plans score 0.502.",
        max: 0.6,
        refLine: { value: 0.18, label: "greedy dispatcher 0.180" },
        rows: [
          { label: "Qwen3.8-2.4T-A95B", value: 0.556 },
          { label: "DeepSeek-V4.1-Flash", value: 0.534 },
          { label: "Real dispatchers", value: 0.502, muted: true },
          { label: "Claude Sonnet 5.5", value: 0.467 },
          { label: "GLM-5.3-Flash", value: 0.36 },
          { label: "Change nothing", value: 0.105, muted: true }
        ]
      },
      stats: [
        { k: "204", v: "tasks" },
        { k: "12 / 45", v: "best at optimum" },
        { k: "CP-SAT", v: "proven optimum" }
      ],
      links: [
        { label: "Launch the Space", url: "https://huggingface.co/spaces/bpHigh/RailSimEnv", embed: "https://bphigh-railsimenv.hf.space/web", primary: true },
        { label: "GitHub", url: "https://github.com/bp-high/RLSimEnvs" }
      ]
    },
    {
      id: "floodgate",
      folder: ["envs", "evals"],
      kind: "env",
      title: "FloodGate",
      subtitle: "Run the Army Corps' Cumberland dams through real 2025 floods",
      date: "2026-11-03",
      dateLabel: "Nov 2026",
      image: null,
      accent: "#0f7c8c",
      glyph: "wave",
      tags: ["OpenEnv", "Stochastic LP", "Water resources", "Live mode"],
      blurb:
        "The agent is the U.S. Army Corps of Engineers' water manager for the four flood-control dams above Nashville (Wolf Creek, Dale Hollow, Center Hill, J. Percy Priest), run through the real February and April 2025 Cumberland River floods.",
      highlights: [
        "Every 6 hours it sets each dam's release. Water takes 2–26 hours to reach the flood gauges, and every acre-foot held back is risk for the next storm.",
        "Live mode: the agent commits one day at a time and sees 8 forecast scenarios, each replaying the error path of a real 2025 NWS river forecast. Committed water cannot be recalled.",
        "Each decision is graded against the scenario-optimal decision from a two-stage stochastic LP, so luck does not count.",
        "No model solves a task, and none reaches a perfect solver that simply plans on the mean forecast. Beam over-releases into a river already in flood; more reasoning effort does not change its score."
      ],
      chart: {
        title: "Mean reward on 24 tasks (live mode)",
        note: "1.0 = the scenario-optimal decisions. A perfect solver on the mean forecast scores 0.552.",
        max: 0.6,
        refLine: { value: 0.215, label: "hold every release 0.215" },
        rows: [
          { label: "Solver on mean forecast", value: 0.552, muted: true },
          { label: "DeepSeek-V4.1-Flash", value: 0.364 },
          { label: "Beam-1.0, effort high", value: 0.237 },
          { label: "Beam-1.0, default", value: 0.236 }
        ]
      },
      stats: [
        { k: "4", v: "dams" },
        { k: "8", v: "forecast scenarios" },
        { k: "0 / 24", v: "solved by any model" }
      ],
      links: [
        { label: "Launch the Space", url: "https://huggingface.co/spaces/bpHigh/FloodGate", embed: "https://bphigh-floodgate.hf.space/web", primary: true },
        { label: "Dataset", url: "https://huggingface.co/datasets/bpHigh/FloodGate" }
      ]
    },
    {
      id: "officedocs",
      folder: ["envs", "evals"],
      kind: "env",
      title: "Office-Docs RL Env",
      subtitle: "Agents edit real xlsx, docx and pptx files with code",
      date: "2026-04-26",
      dateLabel: "Apr 2026",
      image: "/images/work/officedocs.jpg",
      accent: "#2e8b57",
      glyph: "sheet",
      tags: ["OpenEnv Challenge", "GRPO", "LoRA SFT", "Anti-reward-hacking"],
      blurb:
        "An OpenEnv code-execution environment for real office work: 119 tasks across Excel, Word and PowerPoint from Finch (FinWorkBench), OSWorld-Verified and PPTArena, with stratified train and eval splits.",
      highlights: [
        "A 6-component shaped reward (exec health, library engagement, mutation, validity, progress to gold, per-task evaluator) clamped so agents can't farm small rewards.",
        "A four-layer anti-reward-hacking stack: randomized gold stash, byte-equality grading floor, early-submit gate and teacher-trajectory filtering.",
        "Post-trained Qwen2.5-Coder-3B with LoRA SFT and GRPO (TRL, Unsloth), distilling Kimi-K2.5 teacher trajectories for a 6–11× lift over the base model, then benchmarked frontier models on the held-out split for accuracy against cost.",
        "Live Space with a leaderboard, training plots and step-by-step replays. Built for the Meta PyTorch / Hugging Face / Unsloth OpenEnv Challenge."
      ],
      chart: {
        title: "Average score on the 22-task eval split",
        note: "The 3B student's SFT lift is 6–11× over its base, but it stays near the reward floor.",
        max: 0.6,
        rows: [
          { label: "Kimi-K2.5 (teacher)", value: 0.481 },
          { label: "MiniMax-M2.1", value: 0.39 },
          { label: "Qwen-3B + SFT (8K)", value: 0.011 },
          { label: "Qwen-3B + SFT (4K)", value: 0.006 },
          { label: "Qwen2.5-Coder-3B", value: 0.001, muted: true }
        ]
      },
      stats: [
        { k: "119", v: "tasks" },
        { k: "3", v: "file formats" },
        { k: "4", v: "anti-hack layers" }
      ],
      links: [
        { label: "Read the blog", url: "https://huggingface.co/blog/bpHigh/office-docs-rl-env", primary: true },
        { label: "Launch the Space", url: "https://huggingface.co/spaces/bpHigh/financial-task-env", embed: "https://bphigh-financial-task-env.hf.space/dashboard/" },
        { label: "GitHub", url: "https://github.com/bp-high/openenv_financial_task_env" },
        { label: "Training runs", url: "https://huggingface.co/spaces/bpHigh/trackio-office-grpo" }
      ]
    },
    {
      id: "carrom",
      folder: ["envs"],
      kind: "env",
      title: "Carrom Physics Gym",
      subtitle: "Teaching LLMs to play carrom",
      date: "2026-04-25",
      dateLabel: "Apr 2026",
      image: "/images/work/carrom.jpg",
      accent: "#b5651d",
      glyph: "carrom",
      tags: ["OpenEnv", "Pymunk physics", "GRPO on Modal", "Green-agent evaluator"],
      blurb:
        "An OpenEnv-compatible physics simulation of carrom, the board game played daily by hundreds of millions across South Asia and almost absent from RL benchmarks, with full International Carrom Federation rules.",
      highlights: [
        "Coulomb board friction implemented through per-body Pymunk velocity callbacks (constant deceleration, like a boric-acid-powdered board), not viscous drag.",
        "Dual numeric and natural-language actions and observations (“aim at queen_0 with strong force from centre”), so RL policies and LLM agents run on the same environment.",
        "An AgentBeats-style green-agent evaluator scores reward, win rate, ICF rule compliance and compute efficiency.",
        "FastAPI + WebSocket server with a Gradio board where any OpenAI-compatible endpoint can auto-play in real time. GRPO recipe with TRL and Unsloth trains for under $25 on Modal."
      ],
      chart: {
        title: "Own coins potted in a 200-turn episode (seed 0)",
        note: "Both LLMs won with 97% ICF rule compliance.",
        max: 14,
        format: "int",
        rows: [
          { label: "Nemotron-3-Super-120B", value: 13 },
          { label: "MiniMax-M2.5-fast", value: 8 },
          { label: "ICF-aware heuristic", value: 4, muted: true },
          { label: "Random policy", value: 4, muted: true }
        ]
      },
      stats: [
        { k: "19", v: "pieces" },
        { k: "97%", v: "ICF compliance" },
        { k: "< $25", v: "GRPO run" }
      ],
      links: [
        { label: "Read the blog", url: "https://huggingface.co/blog/bpHigh/carrom-rl-env", primary: true },
        { label: "Play in the Space", url: "https://huggingface.co/spaces/bpHigh/carrom_rl_env", embed: "https://bphigh-carrom-rl-env.hf.space/" },
        { label: "GitHub", url: "https://github.com/bp-high/carrom_rl_env" }
      ]
    },
    {
      id: "ember",
      folder: ["projects"],
      kind: "sim",
      title: "Ember",
      subtitle: "An LLM agent living in a virtual world",
      date: "2026-05-26",
      dateLabel: "May 2026",
      image: null,
      accent: "#d2541f",
      glyph: "flame",
      tags: ["LLM agents", "Simulated world", "FastAPI", "Gemini", "Gemma"],
      blurb:
        "A small virtual world where an LLM agent lives through a fire emergency: it reads the scene as narrative plus structured observations, decides what to do, and pursues goals that can be checked.",
      highlights: [
        "The agent acts through a five-verb action grammar, alongside scripted characters for comparison.",
        "Every step's reasoning is logged as JSONL, and a live FastAPI dashboard lets you watch the agent think and act in the world.",
        "Evaluated Gemini and Gemma agents."
      ],
      links: [{ label: "GitHub", url: "https://github.com/bp-high/ember", primary: true }]
    },

    /* ---------------- Evals & benchmarks ---------------- */
    {
      id: "mmteb",
      folder: ["evals", "papers"],
      kind: "paper",
      title: "MMTEB: Massive Multilingual Text Embedding Benchmark",
      shortTitle: "MMTEB",
      subtitle: "ICLR 2025 · co-author",
      date: "2025-04-24",
      dateLabel: "ICLR 2025",
      venue: "International Conference on Learning Representations (ICLR 2025)",
      authors: "K. Enevoldsen, I. Chung, I. Kerboua, M. Kardos, A. Mathur, D. Stap, J. Gala, … B. Pahwa, … et al.",
      role: "Co-author",
      citations: 273,
      accent: "#6a4fd0",
      glyph: "globe",
      tags: ["Embeddings", "Multilingual", "Benchmark"],
      blurb:
        "A community-built expansion of MTEB to more than 500 quality-controlled evaluation tasks across 250+ languages, including new task types such as instruction following, long-document retrieval and code retrieval, plus a downsampled benchmark that keeps model rankings while cutting compute.",
      highlights: [
        "Contributed to the MTEB library (PRs 502, 535, 506) as part of the open, community-driven effort behind the paper."
      ],
      links: [
        { label: "ICLR poster", url: "https://iclr.cc/virtual/2025/poster/27651", primary: true },
        { label: "arXiv", url: "https://arxiv.org/abs/2502.13595" },
        { label: "MTEB on GitHub", url: "https://github.com/embeddings-benchmark/mteb" }
      ]
    },
    {
      id: "spreadsheet-evals",
      folder: ["evals"],
      kind: "work",
      title: "Spreadsheet-agent evals at Microsoft",
      shortTitle: "Spreadsheet Agent Evals",
      subtitle: "The evaluation backbone for Excel Agent",
      date: "2025-10-01",
      dateLabel: "2024–2026",
      accent: "#1d7a46",
      glyph: "sheet",
      tags: ["LLM-as-Judge", "Sandboxed execution", "SpreadsheetBench"],
      blurb:
        "Built the evaluation backbone for spreadsheet agents on Microsoft's PROSE team, behind the publicly released Excel Agent and =COPILOT function.",
      highlights: [
        "Engineered “sheetjson”, a normalized representation of Excel state, and “sheetdiff” for structured comparison, powering LLM-as-Judge grading with secure sandboxed execution of model-generated code.",
        "Wrote automated benchmark validators that surfaced correctness issues in SpreadsheetBench, a widely used public benchmark, feeding into a verified release of it.",
        "Fine-tuned and shipped a sentence-transformer classifier that flags unsuccessful Copilot responses (apologies, silent task failures) in production."
      ],
      links: []
    },
    {
      id: "conda",
      folder: ["evals", "papers"],
      kind: "paper",
      title: "Data Contamination Report from the 2024 CONDA Shared Task",
      shortTitle: "CONDA Contamination Report",
      subtitle: "CONDA @ ACL 2024 · co-author",
      date: "2024-08-16",
      dateLabel: "ACL 2024",
      venue: "1st Workshop on Data Contamination (CONDA) @ ACL 2024",
      authors: "O. Sainz, I. García-Ferrero, A. Jacovi, J. A. Campos, Y. Elazar, E. Agirre, … B. Pahwa, … et al.",
      role: "Co-author",
      citations: 31,
      accent: "#7a5c2e",
      glyph: "flask",
      tags: ["Data contamination", "Evaluation"],
      blurb:
        "A community effort that collects and documents evidence of evaluation datasets leaking into model training corpora, in a shared, publicly searchable database.",
            links: [
        { label: "ACL Anthology", url: "https://aclanthology.org/2024.conda-1.4/", primary: true },
        { label: "PDF", url: "https://aclanthology.org/2024.conda-1.4.pdf" },
        { label: "arXiv", url: "https://arxiv.org/abs/2407.21530" }
      ]
    },

    /* ---------------- Papers ---------------- */
    {
      id: "semeval23",
      folder: ["papers"],
      kind: "paper",
      title: "BpHigh at SemEval-2023 Task 7: Can Fine-tuned Cross-encoders Outperform GPT-3.5 in NLI Tasks on Clinical Trial Data?",
      shortTitle: "SemEval-2023 · NLI4CT",
      subtitle: "SemEval @ ACL 2023 · first author",
      date: "2023-07-13",
      dateLabel: "ACL 2023",
      venue: "17th International Workshop on Semantic Evaluation (SemEval-2023) @ ACL 2023, Toronto",
      authors: "Bhavish Pahwa, Bhavika Pahwa",
      role: "First author",
      citations: 14,
      accent: "#c0392b",
      glyph: "doc",
      tags: ["NLI", "Clinical trials", "Cross-encoders", "GPT-3.5"],
      blurb:
        "Smaller fine-tuned cross-encoders beat GPT-3.5 on multi-evidence NLI over clinical trial records, and GPT-3.5's few-shot performance improves when examples are chosen by semantic similarity.",
      links: [
        { label: "ACL Anthology", url: "https://aclanthology.org/2023.semeval-1.266/", primary: true },
        { label: "PDF", url: "https://aclanthology.org/2023.semeval-1.266.pdf" },
        { label: "Talk video", url: "https://aclanthology.org/2023.semeval-1.266.mp4" }
      ]
    },
    {
      id: "wassa23",
      folder: ["papers"],
      kind: "paper",
      title: "BpHigh at WASSA 2023: Using Contrastive Learning to build Sentence Transformer models for Multi-Class Emotion Classification in Code-mixed Urdu",
      shortTitle: "WASSA 2023 · Code-mixed Urdu",
      subtitle: "WASSA @ ACL 2023 · sole author",
      date: "2023-07-14",
      dateLabel: "ACL 2023",
      venue: "13th Workshop on Computational Approaches to Subjectivity, Sentiment & Social Media Analysis (WASSA) @ ACL 2023",
      authors: "Bhavish Pahwa",
      role: "Sole author",
      citations: 4,
      accent: "#16a085",
      glyph: "doc",
      tags: ["Contrastive learning", "Sentence transformers", "Code-mixed", "Emotion"],
      blurb:
        "Contrastive fine-tuning of sentence transformers for multi-class emotion classification on code-mixed Urdu text.",
      links: [
        { label: "ACL Anthology", url: "https://aclanthology.org/2023.wassa-1.59/", primary: true },
        { label: "PDF", url: "https://aclanthology.org/2023.wassa-1.59.pdf" },
        { label: "Code", url: "https://github.com/bp-high/WASSA_Code-Mixed_Shared_Task" }
      ]
    },
    {
      id: "tamilnlp22",
      folder: ["papers"],
      kind: "paper",
      title: "BpHigh@TamilNLP-ACL2022: Effects of Data Augmentation on Indic-Transformer based classifier for Abusive Comments Detection in Tamil",
      shortTitle: "DravidianLangTech 2022 · Tamil",
      subtitle: "DravidianLangTech @ ACL 2022 · sole author",
      date: "2022-05-22",
      dateLabel: "ACL 2022",
      venue: "Second Workshop on Speech and Language Technologies for Dravidian Languages @ ACL 2022, Dublin",
      authors: "Bhavish Pahwa",
      role: "Sole author",
      citations: 8,
      accent: "#d35400",
      glyph: "doc",
      tags: ["Low-resource NLP", "Data augmentation", "Abusive language"],
      blurb:
        "Data augmentation strategies for Indic-transformer classifiers detecting abusive comments in Tamil, a low-resource language that multilingual models handle poorly.",
      links: [
        { label: "ACL Anthology", url: "https://aclanthology.org/2022.dravidianlangtech-1.22/", primary: true },
        { label: "PDF", url: "https://aclanthology.org/2022.dravidianlangtech-1.22.pdf" },
        { label: "Code", url: "https://github.com/bp-high/BpHigh_at_Dravidian_Lang_Tech_ACL-2022" }
      ]
    },
    {
      id: "pommerman",
      folder: ["papers"],
      kind: "paper",
      title: "Automated Gaming Pommerman: FFA",
      shortTitle: "Pommerman FFA",
      subtitle: "arXiv 2019 · co-author",
      date: "2019-07-14",
      dateLabel: "2019",
      venue: "arXiv preprint 1907.06096",
      authors: "M. N. Singh, A. Dhull, B. Pahwa, M. K. Sharma",
      role: "Co-author",
      citations: 1,
      accent: "#7f8c8d",
      glyph: "doc",
      tags: ["Game AI", "Multi-agent"],
      blurb: "Agents for the free-for-all mode of Pommerman, a multi-agent Bomberman-style benchmark.",
      links: [{ label: "arXiv", url: "https://arxiv.org/abs/1907.06096", primary: true }]
    },

    /* ---------------- Agents & tools ---------------- */
    {
      id: "code-assist-tools",
      folder: ["projects"],
      kind: "project",
      title: "code-assist-tools",
      subtitle: "Grounding coding agents in real codebases",
      date: "2026-09-19",
      dateLabel: "2026",
      accent: "#34495e",
      glyph: "code",
      tags: ["MCP", "SCIP", "Coding agents", "SWE-bench-style tasks"],
      blurb: "Tools that make coding agents (Claude Code, opencode) work better on large production repositories.",
      highlights: [
        "Cartograph: a SCIP-based code knowledge graph served over MCP with about 15 tools. Hybrid graph retrieval lifts recall@5 by 27–59% over lexical search on production Go repositories, measured with a graph-as-ground-truth eval harness.",
        "Palate, a GEPA-style optimizer for agent playbooks; Almanac, a version-aware dependency deprecation scanner and codemod.",
        "Crucible mines git history into verifiable SWE-bench-style tasks (115 commits to 34 tasks, graded by the repo's own tests).",
        "Validated end to end on four production open-source repositories across Go, TypeScript and Python."
      ],
      links: [{ label: "GitHub", url: "https://github.com/bp-high/code-assist-tools", primary: true }]
    },
    {
      id: "vla-memory",
      folder: ["projects"],
      kind: "project",
      title: "Episodic Visual Memory for VLA Policies",
      subtitle: "Retrieval-augmented memory for robot policies",
      date: "2026-06-01",
      dateLabel: "2026",
      accent: "#8e44ad",
      glyph: "eye",
      tags: ["VLA", "SigLIP", "Qdrant", "Robotics"],
      blurb:
        "Retrieval-augmented memory for frozen vision-language-action policies: demonstration frames embedded with SigLIP and indexed in Qdrant with recent-context windows, so retrieved expert action chunks condition the policy on long-horizon manipulation states.",
      links: []
    },
    {
      id: "research-buddy",
      folder: ["projects"],
      kind: "project",
      title: "research_buddy",
      subtitle: "Winner, Streamlit LLM Hackathon 2023",
      date: "2023-09-27",
      dateLabel: "2023",
      accent: "#e74c3c",
      glyph: "trophy",
      tags: ["RAG", "Streamlit", "Snowflake BUILD"],
      blurb:
        "A document question-answering assistant over research papers with retrieval and summarization. Won the Streamlit LLM Hackathon 2023 and was demoed at the Snowflake BUILD conference.",
      links: [
        { label: "GitHub", url: "https://github.com/bp-high/research_buddy", primary: true },
        { label: "Space", url: "https://huggingface.co/spaces/bpHigh/AI-Research-Buddy" }
      ]
    },

    /* ---------------- Experience ---------------- */
    {
      id: "gates",
      logo: "/images/gates-foundation.svg",
      folder: ["work"],
      kind: "job",
      title: "Gates Foundation, India Country Office",
      shortTitle: "Gates Foundation",
      subtitle: "AI Fellow · New Delhi",
      date: "2026-08-01",
      dateLabel: "Aug 2026 – now",
      accent: "#2c3e50",
      glyph: "building",
      blurb: "Applied AI for global health, development and education across the foundation's India portfolio.",
      links: []
    },
    {
      id: "microsoft",
      logo: "/images/microsoft.svg",
      folder: ["work"],
      kind: "job",
      title: "Microsoft, PROSE team",
      shortTitle: "Microsoft",
      subtitle: "AI Research Engineer · Bangalore",
      date: "2024-04-01",
      dateLabel: "Apr 2024 – Apr 2026",
      accent: "#0067b8",
      glyph: "building",
      blurb: "Research and engineering behind the Excel Agent and the =COPILOT function, both publicly released: LLM-driven workflow automation on real customer spreadsheets.",
      highlights: [
        "Built the evaluation backbone for spreadsheet agents (sheetjson, sheetdiff, LLM-as-Judge with sandboxed code execution).",
        "Benchmark validators that surfaced correctness issues in SpreadsheetBench, feeding into its verified release.",
        "Shipped a sentence-transformer classifier flagging unsuccessful Copilot responses in production.",
        "Differentially private n-gram analytics for privacy-preserving usage insights across Copilot surfaces; co-authored the Microsoft Data Science blog post."
      ],
      links: []
    },
    {
      id: "mindtickle",
      logo: "/images/mindtickle.png",
      folder: ["work"],
      kind: "job",
      title: "Mindtickle",
      subtitle: "SDE-1 (ML) · Pune",
      date: "2022-07-01",
      dateLabel: "Jul 2022 – Mar 2024",
      accent: "#5b3cc4",
      glyph: "building",
      blurb: "Owned the AI Call Navigator feature for Mindtickle Copilot end to end, from architecture and dataset curation through fine-tuning, evaluation and rollout.",
      highlights: [
        "Knowledge extraction service turning sales-call transcripts into structured insights with a fine-tuned GPT-3.5.",
        "LLM-based search and retrieval for better context grounding in downstream Copilot features.",
        "Reference-free evaluation metrics for summarization and paraphrase quality; a gender-neutral rewriting pipeline for EU compliance."
      ],
      links: []
    },
    {
      id: "amazon",
      logo: "/images/amazon.png",
      folder: ["work"],
      kind: "job",
      title: "Amazon",
      subtitle: "SDE Intern · Chennai",
      date: "2022-01-01",
      dateLabel: "Jan – Jun 2022",
      accent: "#e67e22",
      glyph: "building",
      blurb: "Backend services for the Monetization and Upper Funnel team in the Amazon Academy org (Java, Spring Boot).",
      links: []
    },
    {
      id: "dbs",
      logo: "/images/dbs.png",
      folder: ["work"],
      kind: "job",
      title: "DBS Bank",
      subtitle: "Data Science Intern",
      date: "2021-05-01",
      dateLabel: "May – Aug 2021",
      accent: "#c0392b",
      glyph: "building",
      blurb: "Worked with the data science and NLP team in the Credit & Operational Risk department.",
      links: []
    },
    {
      id: "bits",
      folder: ["work"],
      kind: "edu",
      title: "BITS Pilani, Hyderabad Campus",
      shortTitle: "BITS Pilani",
      subtitle: "B.E. Computer Science",
      date: "2018-08-01",
      dateLabel: "2018 – 2022",
      accent: "#2471a3",
      glyph: "cap",
      blurb: "B.E. in Computer Science. NTSE Scholar (2016, top 1000 students in India).",
      links: []
    },

    /* ---------------- Open source ---------------- */
    {
      id: "oss-mteb",
      folder: ["oss"],
      kind: "oss",
      title: "MTEB",
      subtitle: "PRs 502, 535, 506",
      date: "2024-06-01",
      dateLabel: "2024",
      accent: "#6a4fd0",
      glyph: "branch",
      blurb: "Contributions to the Massive Text Embedding Benchmark, which led to co-authorship on MMTEB (ICLR 2025).",
      links: [
        { label: "PR 502", url: "https://github.com/embeddings-benchmark/mteb/pull/502", primary: true },
        { label: "PR 535", url: "https://github.com/embeddings-benchmark/mteb/pull/535" },
        { label: "PR 506", url: "https://github.com/embeddings-benchmark/mteb/pull/506" }
      ]
    },
    {
      id: "oss-llamaindex",
      folder: ["oss"],
      kind: "oss",
      title: "LlamaIndex & LlamaHub",
      subtitle: "PRs 8250, 7705 · LlamaHub 241, 285",
      date: "2023-10-01",
      dateLabel: "2023",
      accent: "#a855f7",
      glyph: "branch",
      blurb: "Contributions to the LlamaIndex RAG framework and its LlamaHub loaders.",
      links: [
        { label: "PR 8250", url: "https://github.com/run-llama/llama_index/pull/8250", primary: true },
        { label: "PR 7705", url: "https://github.com/run-llama/llama_index/pull/7705" },
        { label: "LlamaHub 241", url: "https://github.com/run-llama/llama-hub/pull/241" },
        { label: "LlamaHub 285", url: "https://github.com/run-llama/llama-hub/pull/285" }
      ]
    },
    {
      id: "oss-keras",
      folder: ["oss"],
      kind: "oss",
      title: "Keras-IO",
      subtitle: "PR 940",
      date: "2022-06-01",
      dateLabel: "2022",
      accent: "#d00000",
      glyph: "branch",
      blurb: "A contribution to the official Keras code examples.",
      links: [{ label: "PR 940", url: "https://github.com/keras-team/keras-io/pull/940", primary: true }]
    },
    {
      id: "oss-qgentic",
      folder: ["oss"],
      kind: "oss",
      title: "Qgentic-AI",
      subtitle: "Agentic system for Kaggle competitions",
      date: "2025-06-01",
      dateLabel: "2025",
      accent: "#20beff",
      glyph: "branch",
      blurb: "Contributor to Qgentic-AI, an agentic system that competes in Kaggle competitions.",
      links: []
    }
  ],

  news: [
    { date: "Nov 2026", text: "CycloneSim ran live through Cyclone Akvan, scoring models every 6 hours from IMD forecasts only.", item: "cyclonesim" },
    { date: "Nov 2026", text: "Post-trained Inkling 2 Small on RailSim with Tinker: 0.119 → 0.316. Featured by @tinkerapi.", item: "railsim-inkling" },
    { date: "Nov 2026", text: "Released RailSimEnv and FloodGate, OpenEnv environments graded against proven optima.", item: "railsim" },
    { date: "Aug 2026", text: "Joined the Gates Foundation India Country Office as an AI Fellow.", item: "gates" },
    { date: "Apr 2026", text: "Built the Carrom Physics Gym and Office-Docs RL Env for the Meta PyTorch / Hugging Face / Unsloth OpenEnv Challenge.", item: "carrom" },
    { date: "Apr 2025", text: "MMTEB presented at ICLR 2025 in Singapore.", item: "mmteb" },
    { date: "Aug 2024", text: "CONDA data contamination report at ACL 2024.", item: "conda" },
    { date: "Apr 2024", text: "Joined Microsoft's PROSE team as an AI Research Engineer.", item: "microsoft" },
    { date: "2023", text: "Won the Streamlit LLM Hackathon; demoed research_buddy at Snowflake BUILD.", item: "research-buddy" },
    { date: "Jul 2023", text: "Posters at SemEval-2023 and WASSA-2023 at ACL 2023, with support from the ACL D&I committee.", item: "semeval23" },
    { date: "May 2022", text: "Student volunteer at ACL 2022 and a poster at DravidianLangTech-2022.", item: "tamilnlp22" }
  ],

  skills: [
    ["Languages", "Python, Java, Go, TypeScript, SQL"],
    ["RL & training", "PyTorch, Transformers, TRL, Unsloth, Tinker, LoRA SFT, GRPO, distillation, reward design"],
    ["Environments & evals", "OpenEnv, MCP tools, CP-SAT / LP graders, LLM-as-Judge, benchmark creation, anti-reward-hacking"],
    ["LLM apps", "Agentic tool calling, RAG, Qdrant, sentence-transformers, SigLIP, LangChain, LlamaIndex"],
    ["Infra", "FastAPI, WebSocket, Docker, Modal, Gradio, Streamlit, sandboxed execution, PostgreSQL"]
  ]
};
