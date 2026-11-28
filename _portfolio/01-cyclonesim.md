---
title: "CycloneSim"
excerpt: "Can AI run a cyclone response?. Cyclone response on the Andhra Pradesh and south Odisha coast through the two storms that struck it back to back in Oct–Nov 2026 (Arnab and Murasu), rebuilt from IMD bulletins, JTWC storm sizes and ERA5 rain.<br/><img src='/images/work/cyclonesim.jpg' alt='' style='max-width:520px;width:100%;border-radius:8px;margin-top:8px'>"
collection: portfolio
date: 2026-11-20
permalink: /portfolio/cyclonesim/
header:
  teaser: "work/cyclonesim.jpg"
---

![CycloneSim](/images/work/cyclonesim.jpg)

*Can AI run a cyclone response?* · Nov 2026

Cyclone response on the Andhra Pradesh and south Odisha coast through the two storms that struck it back to back in Oct–Nov 2026 (Arnab and Murasu), rebuilt from IMD bulletins, JTWC storm sizes and ERA5 rain.

[Open the 3D twin](https://huggingface.co/spaces/bpHigh/CycloneSim)

## How it works

- The model decides who to evacuate and when, where NDRF/SDRF rescue teams wait and drive, and where power crews go. Its plan is replayed on what the storm really did, and the harm (lives, days in shelters, homes without power) is priced in life-equivalents.
- Every plan is graded against the exact optimum of a linear program (HiGHS). Plan mode sees the whole window in hindsight; live mode sees only the IMD bulletins issued so far, every 6 hours.
- Ran live through Cyclone Akvan (landfall near Gopalpur, 20 Nov 2026): every 6 hours from forecasts only, Inkling 2 Small had the least harm locked in (2.1 LE, level with DeepSeek; Sonnet 6.0).
- Why DeepSeek and Inkling do better: they do more homework before committing, checking 14 and 7 districts per task (Sonnet checks 4) and testing 10 and 8 drafts in the simulator (Sonnet tests 2).
- A 3D twin over real SRTM terrain and NASA Blue Marble imagery, with VIIRS satellite clouds, night lights dimmed by the plan's power cuts, rescue trucks and shelters.

## Results

**Hindsight score on Arnab and Murasu.** 1.0 = the LP optimum. Standard procedure with hindsight scores 0.215; doing nothing 0.200.

| | Score |
|---|---:|
| DeepSeek V4.1 Flash | 0.46 |
| Inkling 2 Small | 0.46 |
| Claude Sonnet 5.5 | 0.30 |
| GLM 5.3 Flash | 0.25 |
| *standard procedure* | *0.215* |

> A research eval of AI models in a simulator, built on public data. Not a forecast or an advisory.

[Open this on the interactive desktop](/#/item/cyclonesim)
