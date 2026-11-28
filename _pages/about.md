---
permalink: /about/
title: "Bhavish Pahwa"
excerpt: "About me"
author_profile: true
redirect_from:
  - /about.html
---

<p style="padding:10px 14px;border-radius:8px;background:#f2f5fa;font-size:0.9em">This is the plain version of the site. <a href="/">Open the interactive desktop</a> for the full portfolio with live Spaces, results charts and a terminal.</p>

Bhavish is an AI Fellow at the Gates Foundation's India Country Office, working on applied AI for global health, development and education. Before that he spent two years as an AI Research Engineer on Microsoft's PROSE team, contributing to the Excel Agent and the =COPILOT function and building the evaluation backbone for spreadsheet agents.

He builds **reinforcement-learning environments and evaluations from real-world data** and post-trains models on them: train dispatching on a real Dutch line ([RailSimEnv](/portfolio/railsim/)), flood-control dam operations through real 2025 floods ([FloodGate](/portfolio/floodgate/)), cyclone response on the Andhra Pradesh and Odisha coast ([CycloneSim](/portfolio/cyclonesim/)), editing real office documents ([Office-Docs RL Env](/portfolio/officedocs/)) and carrom physics ([Carrom Physics Gym](/portfolio/carrom/)). Most are graded against a proven optimum, so a score means something. He post-trained Thinking Machines' Inkling 2 Small on RailSim with Tinker, taking it from 0.119 to 0.316 on held-out tasks ([write-up](/portfolio/railsim-inkling/)).

He has published at ICLR ([MMTEB](/publication/mmteb)) and ACL venues, and contributes to open-source ML libraries (MTEB, LlamaIndex, Keras-IO).

[Résumé (PDF)](/files/Bhavish_Pahwa_Resume.pdf) · [Portfolio](/portfolio/) · [Publications](/publications/)

# News

<div style="overflow-y:scroll; height:14em;">
<ul>
<li class="a"><strong>Nov, 2026</strong>: <a href="/portfolio/cyclonesim/">CycloneSim</a> ran live through Cyclone Akvan, scoring models every 6 hours from IMD forecasts only.</li>
<li class="a"><strong>Nov, 2026</strong>: Post-trained Inkling 2 Small on <a href="/portfolio/railsim-inkling/">RailSim</a> with Tinker (0.119 → 0.316). Featured by Tinker.</li>
<li class="a"><strong>Nov, 2026</strong>: Released <a href="/portfolio/railsim/">RailSimEnv</a> and <a href="/portfolio/floodgate/">FloodGate</a>, OpenEnv environments graded against proven optima.</li>
<li class="a"><strong>Aug, 2026</strong>: Joined the Gates Foundation India Country Office as an AI Fellow.</li>
<li class="a"><strong>Apr, 2026</strong>: Built the <a href="/portfolio/carrom/">Carrom Physics Gym</a> and the <a href="/portfolio/officedocs/">Office-Docs RL Env</a> for the Meta PyTorch / Hugging Face / Unsloth OpenEnv Challenge.</li>
<li class="a"><strong>Apr, 2025</strong>: <a href="https://iclr.cc/virtual/2025/poster/27651" target="_blank">MMTEB</a> presented at ICLR 2025.</li>
<li class="a"><strong>Aug, 2024</strong>: Co-authored the CONDA data contamination report at ACL 2024.</li>
<li class="a"><strong>Apr, 2024</strong>: Joined Microsoft's PROSE team as an AI Research Engineer.</li>
<li class="a"><strong>2023</strong>: Won the Streamlit LLM Hackathon with research_buddy and demoed it at Snowflake BUILD.</li>
<li class="a"><strong>July, 2023</strong>: Attended <a href="https://2023.aclweb.org/" target="_blank">ACL 2023</a> and had poster presentations at co-located workshops <a href="https://semeval.github.io/SemEval2023/" target="_blank">SEMEVAL-2023</a> and <a href="https://wassa-workshop.github.io/" target="_blank">WASSA-2023</a>. Also thankful to the ACL D&I Committee for providing me the virtual registration and ACL membership fees waiver</li>
<li class="a"><strong>MAY, 2022</strong>: Attended <a href="https://www.2022.aclweb.org/" target="_blank">ACL 2022</a> as a student volunteer as well as had a poster presentation at co-located workshop <a href="https://dravidianlangtech.github.io/2022/" target="_blank">DravidianLangTech-2022</a></li>
</ul>
</div>
<br>

# Work Experience

<ul>
{% for item in site.data.workex.experiences %}
<li class="a">
  <table class="a"><tr>
  <td class="a" width="20%">{% if item.img-path %}<img class="padded-image" src="/images/{{ item.img-path }}" alt="{{ item.name }}" style="width:100%">{% else %}<div style="aspect-ratio:1;max-width:120px;border-radius:12px;background:#2c3e50;color:#fff;display:flex;align-items:center;justify-content:center;font-weight:700;font-size:1.6em">{{ item.initials }}</div>{% endif %}</td>
  <td class="a" width="80%">
  <span class="designation">{{ item.designation }}</span><br>
  <a class="company" href="{{ item.url }}" target="_blank">{{ item.name }}</a><br>
  <span class="date">{{item.date}}</span><br>
  <p class="desc">
  <br>
  {{item.desc}}
  </p><br>
  </td>
  </tr></table>
  </li>
{% endfor %}
</ul>

<br>
