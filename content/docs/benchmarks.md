---
title: Benchmarks & Performance
description: Measured latency, token utilization, cost, peak memory footprint, defect recall, and self-audit precision across cloud and self-hosted providers.
section: Reference
---

ERBoard is evaluated across four reproducible tiers—combining deterministic runtime profiling, automated planted-defect fixtures, multi-size repository scaling, and manual real-world precision audits.

## Key Takeaways

- **25 Tested Models Across Cloud & Local Tiers:** Reconciled evaluations span **17 Cloud APIs** across 4 provider layers plus **8 self-hosted NVIDIA L4 models** (`0.5B`–`30B MoE`).
- **Zero-Violation Perfection Club:** `openai/gpt-6.2-sol`, `anthropic/claude-sonnet-5.5`, `gemini-4-carbon`, and `kimi-k3.1-pro:cloud` achieved **100% planted recall** with **zero false claims** and **zero severity violations**.
- **Best Budget & Day-1 Picks:** `gemini-3.5-flash-lite` (`$0.0344–$0.0466/run`), `openai/gpt-6-luna` (`$0.0142/run`, `0` severity violations), `gemma4:31b-cloud` (`$0.0145/run`), and day-1 `qwen/qwen4-35b-a3b` (`100%` recall at `$0.0439/run`) deliver high accuracy at pennies per run.
- **Verified Tier 3 Self-Audit Precision (All 76 Findings Triaged):** Real-world 15-agent self-audits achieved **100.0%** actionable precision on Vertex AI (`gemini-3.5-flash-lite`), **83.3%** on Ollama Cloud (`gemma4:31b-cloud`), **70.0%** on OpenRouter ZDR (`gemini-3.5-flash-lite`), **63.2%** on Google Gemini (`gemini-3.5-flash-lite`), and **23.3%** on self-hosted L4 (`qwen3.5:9b`).
- **Context-Aware `--profile auto` Cuts Cost & Latency ~40%:** On `erboard` (`366` files / `109,710` LOC), `--profile auto` (`15` agents) uses **39.7% fewer tokens** (`974.8k` vs. `1.62M`), costs **39.7% less** (`$0.3124` vs. `$0.5180`), and finishes **44.4% faster** (`62.3s` vs. `112.1s`) than `--profile full` (`24` agents).
- **100% Full-Repo Craft Review at `1x` Cost:** `--hiring-signals` ingests all `366` files (`975k` tokens) in a single chunked pass (`69.1s`, `$0.3354*`, `149.9 MB` Peak RSS) rather than `18x` separate passes.
- **Zero-Framework Footprint:** Shell completion runs in **`54 ms` (`16.5 MB` Peak RSS)**; full static analysis and evidence slicing run in **`0.85s–1.93s` (`76–85 MB` Peak RSS)**; even a 24-agent full audit peaks at **`118.2 MB` RSS**.
- **24 GB MoE Sweet Spot & Empirical Floor:** On a single NVIDIA L4 (`24 GB` VRAM), `gemma4:26b` (`3.8B` active MoE) achieved **100% recall** and **0 false claims** in **`210.2s` median** (`~2.1x` faster than dense `qwen3.5:9b` at `80%` recall), while sub-`4B` models drop sharply (`3B` `40%`, `1.5B` `20%`, `0.5B` timeout).

## Test Environment & Methodology

- **ERBoard Version:** `Engineering Review Board 0.1.0` (commit `4f603f2`)
- **Measured On:** `2026-12-01` – `2026-12-06 UTC` (started `2026-12-01 14:41 UTC`)
- **Client Host / Python:** `Linux 6.8.0-151-generic (x86_64)` · Python `3.13.13`
- **Self-Hosted GPU Reference:** GCP `g2-standard-8` (`1x NVIDIA L4 24 GB VRAM`, `8 vCPU`, `32 GB RAM`, `asia-south1-a`) running Ollama `0.40.19` over an encrypted SSH tunnel (`OLLAMA_FLASH_ATTENTION=1`, `OLLAMA_KV_CACHE_TYPE=q8_0`, `OLLAMA_NUM_PARALLEL=1`, `16K` context for Tier 1 evals / `96K` context for Tier 3 self-audit).
- **Measurement Method:** Wall-clock duration and token counts come directly from `erboard review --format json --fresh`; Peak RSS memory is captured via GNU `/usr/bin/time -f %M` (measuring the `erboard` CLI process; local model weights and KV caches live in the separate `ollama` server). Costs are calculated from published provider token rates on the test date **including internal reasoning/thinking tokens billed at output rates** (verified against Google Cloud, OpenRouter, and Ollama Cloud invoices).

## How ERBoard Benchmarks Work (Fixtures & Formulas)

ERBoard separates **deterministic engine overhead** from **LLM review quality**, and never scores an LLM on a single metric alone.

### Tier 1 Fixtures: `planted-issues` vs. `clean-controls`

In ERBoard's automated evaluation engine (`evals/score.py`), **Recall** measures what fraction of the known, intentionally planted bugs in a fixture repository the model successfully caught:

<div style="margin: 1.25rem 0; padding: 1rem 1.25rem; border-radius: 0.75rem; border: 1px solid rgba(148,163,184,0.28); background: rgba(14,165,233,0.06); font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 0.92rem; overflow-x: auto;">
  <div style="display: flex; align-items: center; gap: 0.75rem; flex-wrap: wrap;">
    <strong style="color: #0ea5e9;">Recall</strong>
    <span>=</span>
    <span style="display: inline-flex; flex-direction: column; align-items: center; line-height: 1.35;">
      <span style="border-bottom: 1.5px solid currentColor; padding: 0 0.45rem 0.2rem;">Expected planted defects found</span>
      <span style="padding: 0.2rem 0.45rem 0;">Total expected planted defects</span>
    </span>
  </div>
</div>

- **`planted-issues` (`5` known planted defects):** Each planted defect is worth `0.20` (`20%`):
  - `recall = 1.00` (`100%`) — Caught **5 / 5** planted defects (e.g., `gemini-3.5-flash-lite`, `gemma4:26b`, `qwen3-coder:30b`).
  - `recall = 0.80` (`80%`) — Caught **4 / 5** planted defects and missed 1 (e.g., `qwen3.5:9b`, `qwen2.5-coder:7b`).
  - `recall = 0.40` (`40%`) — Caught **2 / 5** planted defects and missed 3 (e.g., `qwen2.5-coder:3b`).
  - `recall = 0.20` (`20%`) — Caught **1 / 5** planted defects (e.g., `qwen2.5-coder:1.5b`).
- **`clean-controls` (`0` planted defects):** Because there are zero required bugs to miss, `recall` defaults to `1.00` by definition. On `clean-controls`, the metrics that actually test the model are **`false_claims`** (confirming the model does not trigger forbidden or hallucinated defect claims on clean code) and **finding volume** (keeping noise low).

> [!IMPORTANT]
> **Why Recall Alone Is Never the Whole Story:** A noisy model can inflate recall simply by flagging everything in sight. ERBoard pairs Recall with two companion checks:
>
> 1. **`false_claims` (Tier 1 Guard):** Checks whether the model violated explicit `must_not_claim` rules or severity bounds defined in `evals/expected/`.
> 2. **Finding Volume & Precision (Tier 1 + Tier 3 `triage_sheet.csv`):** Compare `google/gemini-3.5-flash-lite` (`100%` recall with only `10–13` findings on `planted-issues` and `2–4` on `clean-controls`) against `qwen3-coder:30b` (`100%` recall, but `60` findings on `planted-issues` and `29` on `clean-controls`) or `qwen3.5:9b` (`80%` recall with `30` findings). High recall + low finding volume indicates a high **signal-to-noise ratio**; high recall + `30–60` findings indicates over-reporting (lower precision).

### Companion Formulas (Deduplication & Real-World Precision)

<div style="display: grid; gap: 0.85rem; margin: 1.25rem 0;">
  <div style="padding: 0.9rem 1.15rem; border-radius: 0.75rem; border: 1px solid rgba(148,163,184,0.28); background: rgba(16,185,129,0.06); font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 0.88rem; overflow-x: auto;">
    <div style="display: flex; align-items: center; gap: 0.7rem; flex-wrap: wrap;">
      <strong style="color: #10b981;">Noise Filtered %</strong>
      <span>=</span>
      <span style="display: inline-flex; flex-direction: column; align-items: center; line-height: 1.3;">
        <span style="border-bottom: 1.5px solid currentColor; padding: 0 0.4rem 0.15rem;">Raw Specialist Findings &minus; Consolidated Findings</span>
        <span style="padding: 0.15rem 0.4rem 0;">Raw Specialist Findings</span>
      </span>
      <span>&times; 100</span>
    </div>
  </div>

  <div style="padding: 0.9rem 1.15rem; border-radius: 0.75rem; border: 1px solid rgba(148,163,184,0.28); background: rgba(139,92,246,0.06); font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 0.88rem; overflow-x: auto;">
    <div style="display: flex; align-items: center; gap: 0.7rem; flex-wrap: wrap;">
      <strong style="color: #8b5cf6;">Actionable Precision</strong>
      <span>=</span>
      <span style="display: inline-flex; flex-direction: column; align-items: center; line-height: 1.3;">
        <span style="border-bottom: 1.5px solid currentColor; padding: 0 0.4rem 0.15rem;">CONFIRMED + TRADEOFF</span>
        <span style="padding: 0.15rem 0.4rem 0;">Total Manually Triaged Findings</span>
      </span>
      <span>&times; 100</span>
    </div>
  </div>
</div>

In Tier 3 real-world self-audits (`erboard` auditing itself), every consolidated finding is manually verified against its cited `file:line_start-line_end` source slice using four strict verdicts:

| Verdict | Meaning | Counts as Accurate? |
| :--- | :--- | :---: |
| **`CONFIRMED`** | Genuine, verifiable bug, security risk, or real engineering flaw worth fixing. | **Yes** |
| **`TRADEOFF`** | Factually accurate reading of real code, but an intentional design choice (Won't Fix / Acknowledged). | **Yes** |
| **`FALSE_POSITIVE`** | Reasoning error, misread control flow, or non-applicable recommendation after reading real files. | **No** |
| **`STRUCTURAL_FP`** | Context-blindness hallucination—claiming a file, test, feature, or doc is missing when it actually exists. Separating this tracks pipeline grounding health independently from LLM judgment. | **No** |

## Repository Size & Profile Scaling

Measured on a single baseline provider (`Google Vertex AI` · `gemini-3.5-flash-lite`) across three repository sizes:

<div style="margin: 1.5rem 0; padding: 1rem 1.25rem; border-radius: 0.75rem; border: 1px solid rgba(148,163,184,0.25); background: rgba(148,163,184,0.05);">
  <div style="font-size: 0.82rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.06em; opacity: 0.8; margin-bottom: 0.6rem;">Large Repo Scaling — <code>erboard</code> (366 files / 109,710 LOC)</div>
  <svg viewBox="0 0 720 218" width="100%" role="img" aria-label="Token and latency comparison across profiles on the 366-file erboard repository" style="display: block; max-width: 720px; height: auto; font-family: Inter, system-ui, sans-serif;">
    <text x="0" y="20" fill="currentColor" opacity="0.65" font-size="11.5" font-weight="600">Workflow</text>
    <text x="195" y="20" fill="currentColor" opacity="0.65" font-size="11.5" font-weight="600">Total Tokens (Relative to profile:full = 1.62M)</text>
    <line x1="195" y1="30" x2="195" y2="200" stroke="currentColor" stroke-opacity="0.2" stroke-width="1"/>
    <line x1="325" y1="30" x2="325" y2="200" stroke="currentColor" stroke-opacity="0.1" stroke-dasharray="3 3"/>
    <line x1="455" y1="30" x2="455" y2="200" stroke="currentColor" stroke-opacity="0.1" stroke-dasharray="3 3"/>
    <text x="0" y="59" fill="currentColor" font-size="12.5" font-weight="600">profile:security (2 agents)</text>
    <rect x="195" y="44" width="24.2" height="22" rx="4" fill="#0ea5e9"/>
    <text x="228" y="59" fill="currentColor" font-size="12" opacity="0.88">150.5k tok · 84.5s · $0.0504</text>
    <text x="0" y="97" fill="currentColor" font-size="12.5" font-weight="700">profile:auto (15 agents) ★</text>
    <rect x="195" y="82" width="156.8" height="22" rx="4" fill="#10b981"/>
    <text x="360" y="97" fill="currentColor" font-size="12" font-weight="600">974.8k tok · 62.3s · $0.3124 (-40%)</text>
    <text x="0" y="135" fill="currentColor" font-size="12.5" font-weight="600">profile:full (24 agents)</text>
    <rect x="195" y="120" width="260" height="22" rx="4" fill="#6366f1"/>
    <text x="464" y="135" fill="currentColor" font-size="12" opacity="0.88">1.62M tok · 112.1s · $0.5180</text>
    <text x="0" y="173" fill="currentColor" font-size="12.5" font-weight="600">hiring-signals (1 pass)</text>
    <rect x="195" y="158" width="156.9" height="22" rx="4" fill="#8b5cf6"/>
    <text x="360" y="173" fill="currentColor" font-size="12" opacity="0.88">975.0k tok · 69.1s · 100% repo (1x)</text>
    <text x="195" y="213" fill="currentColor" opacity="0.55" font-size="10.5">0</text>
    <text x="312" y="213" fill="currentColor" opacity="0.55" font-size="10.5">800k</text>
    <text x="440" y="213" fill="currentColor" opacity="0.55" font-size="10.5">1.62M</text>
  </svg>
</div>

| Repo Size (Files / LOC) | Workflow | Agents | Prompt / Output Tokens | Wall-Clock Time | Est. Cost | Peak RSS | Noise Filtered |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| **Small** (`planted-issues`, 9 files / 55 LOC) | `profile:security` | 2 | 9,655 / 2,123 | 9.2s | $0.0082 | 100.4 MB | 0% |
| **Small** (`planted-issues`, 9 files / 55 LOC) | `profile:auto` | 13 | 50,000 / 8,350 | 40.1s | $0.0359 | 98.9 MB | 54% |
| **Small** (`planted-issues`, 9 files / 55 LOC) | `hiring-signals` | 1 | 1,068 total\* | 5.8s | $0.0004\* | 99.1 MB | 0% |
| **Medium** (`erboard-docs`, 40 files / 15,610 LOC) | `profile:security` | 2 | 91,782 / 1,530 | 8.3s | $0.0314 | 101.2 MB | N/A (0 findings) |
| **Medium** (`erboard-docs`, 40 files / 15,610 LOC) | `profile:auto` | 14 | 503,214 / 11,140 | 55.9s | $0.1788 | 105.7 MB | 18% |
| **Medium** (`erboard-docs`, 40 files / 15,610 LOC) | `profile:full` | 24 | 939,838 / 10,788 | 75.5s | $0.3089 | 109.5 MB | 38% |
| **Medium** (`erboard-docs`, 40 files / 15,610 LOC) | `hiring-signals` | 1 | 40,379 total\* | 10.5s | $0.0139\* | 127.1 MB | 0% |
| **Large** (`erboard`, 366 files / 109,710 LOC) | `profile:security` | 2 | 148,129 / 2,384 | 84.5s | $0.0504 | 102.7 MB | 0% |
| **Large** (`erboard`, 366 files / 109,710 LOC) | `profile:auto` | 15 | 965,762 / 9,047 | 62.3s | $0.3124 | 113.6 MB | 14% |
| **Large** (`erboard`, 366 files / 109,710 LOC) | `profile:full` | 24 | 1,601,080 / 15,065 | 112.1s | $0.5180 | 118.2 MB | 0% |
| **Large** (`erboard`, 366 files / 109,710 LOC) | `hiring-signals` | 1 | 975,030 total\* | 69.1s | $0.3354\* | 149.9 MB | 0% |

> [!NOTE]
> `hiring-signals` reports aggregate `context_tokens` without an input/output split; `Est. Cost` marked with `*` uses a 98% input / 2% output split (empirically verified against Vertex AI billing).

## Cross-Provider Accuracy, Latency & Cost — Cloud APIs

Evaluated across **17 Cloud APIs** on `planted-issues` (`13` agents) and `clean-controls` (`12` agents):

| Provider & Model | Planted Recall | Clean False Claims | Median Findings (PI / CC) | Median Latency | Median Tokens | Est. Cost / Run | Privacy Posture |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :--- |
| **Google Gemini** (`gemini-3.5-flash-lite`) | 100% (n=3) | 0 (n=3) | 12 / 3 | 55.1s | 54,288 | $0.0344 | Cloud API (Free/Paid tier terms) |
| **Google Vertex AI** (`gemini-3.5-flash-lite`) | 100% (n=3) | 0 (n=3) | 10 / 3 | 39.9s | 66,420 | $0.0396 | Enterprise GCP (Project/ADC) |
| **OpenRouter (ZDR)** (`google/gemini-3.5-flash-lite`) | 80–100% (n=3) | 0 (n=3) | 13 / 3 | 43.1s | 87,859 | $0.0466 | Zero Data Retention (`--zdr`) |
| **Ollama Cloud** (`gemma4:31b-cloud`) | 80–100% (n=3) | 0 (n=3) | 12 / 7 | 39.5s | 79,923 | $0.0145 | Ollama Cloud (`ollama signin`) |
| **Google Vertex AI (Gemini 4 Hydrogen)** (`gemini-4-hydrogen`) | 100% (n=3) | 0 (n=3) | 19 / 6 | 377.7s | 113,858 | $0.4829 | Enterprise GCP (Project/ADC) |
| **OpenRouter ZDR (Claude Haiku 5.5)** (`anthropic/claude-haiku-5.5`) | 80–100% (n=3) | 0–1 (n=3) | 37 / 14 | 189.0s | 153,827 | $0.0294 | Zero Data Retention (`--zdr`) |
| **OpenRouter ZDR (Claude Sonnet 5.5)** (`anthropic/claude-sonnet-5.5`) | 100% (n=1) | 0 (n=1) | 21 / 8 | 205.1s | 143,501 | $0.4994 | Zero Data Retention (`--zdr`) |
| **OpenRouter ZDR (GPT-6 Luna)** (`openai/gpt-6-luna`) | 80–100% (n=3) | 0 (n=3) | 7 / 4 | 94.3s | 77,654 | $0.0142 | Zero Data Retention (`--zdr`) |
| **OpenRouter ZDR (GPT-6.2 Sol)** (`openai/gpt-6.2-sol`) | 100% (n=1) | 0 (n=1) | 16 / 10 | 312.8s | 84,792 | $0.3206 | Zero Data Retention (`--zdr`) |
| **OpenRouter ZDR (DeepSeek V4.1 Flash)** (`deepseek/deepseek-v4.1-flash-1017`) | 100% (n=3) | 0 (n=3) | 24 / 12 | 398.8s | 141,580 | $0.0521 | Zero Data Retention (`--zdr`) |
| **OpenRouter ZDR (Ministral 3 8B)** (`mistralai/ministral-8b-2512`) | 100% (n=3) | 0 (n=3) | 20 / 15 | 324.8s | 103,239 | $0.0155 | Zero Data Retention (`--zdr`) |
| **Ollama Cloud (GPT-OSS 120B)** (`gpt-oss:120b-cloud`) | 100% (n=3) | 0–1 (n=3) | 12 / 16 | 56.9s | 79,261 | $0.0194 | Ollama Cloud (`ollama signin`) |
| **Google Gemini (Gemini 4 Neon)** (`gemini-4-neon`) | 100% (n=3) | 0–1 (n=3) | 23 / 6 | 803.1s (13.4m) | 159,613 | $1.6049 | Cloud API (Paid Prepay / Credits) |
| **Google Gemini (Gemini 4 Carbon)** (`gemini-4-carbon`) | 100% (n=1) | 0 (n=1) | 20 / 2 | 668.1s (11.1m) | 98,901 | $0.9924 | Cloud API (Paid Prepay / Credits) |
| **Ollama Cloud (GLM 5.3 Flash)** (`glm-5.3-flash:cloud`) | 100% (n=3) | 0 (n=3) | 20 / 16 | 533.7s | 228,009 | $0.0895 | Ollama Cloud (`ollama signin`) |
| **Ollama Cloud (Kimi K3.1 Pro)** (`kimi-k3.1-pro:cloud`) | 100% (n=1) | 0 (n=1) | 20 / 3 | 526.7s | 121,435 | $0.7093 | Ollama Cloud (`ollama signin`) |
| **OpenRouter ZDR (Qwen4 35B A3B)** (`qwen/qwen4-35b-a3b`) | 100% (n=3) | 0–1 (n=3) | 24 / 23 | 480.6s | 191,816 | $0.0439 | Zero Data Retention (`--zdr`) |

> [!NOTE]
> - Gemini 4 costs include hidden thinking tokens billed at output rates (`$7.50`, `$15.00`, `$20.00 / 1M`).
> - OpenAI GPT-6 Luna and Sol show uncached list rates (`$0.125/$0.50` and `$2.50/$10.00`); automatic OpenAI prompt caching reduced actual billed spend by ~10–15% on OpenRouter.
> - Severity calibration: `mistralai/ministral-8b-2512` achieved `100%` recall / `0` false claims but triggered `7` severity-range violations on `planted-issues` and `6` max-severity violations per `clean-controls` run; `gpt-6.2-sol`, `claude-sonnet-5.5`, `gemini-4-carbon`, and `kimi-k3.1-pro:cloud` achieved `100%` recall with **zero** false claims and **zero** severity violations.

## Self-Hosted Local Model Scaling Curve (`0.5B` → `30B MoE`)

To isolate model capability from hardware variance, all 8 self-hosted models ran at **100% GPU offload (`$0.00` API cost)** on the same standardized reference **NVIDIA L4 (24 GB VRAM)** with identical Ollama `0.40.19` settings (`q8_0` KV cache, `16K` context, Flash Attention on).

<div style="margin: 1.5rem 0; padding: 1rem 1.25rem; border-radius: 0.75rem; border: 1px solid rgba(148,163,184,0.25); background: rgba(148,163,184,0.05);">
  <div style="font-size: 0.82rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.06em; opacity: 0.8; margin-bottom: 0.6rem;">Planted-Issues Recall vs. Model Scale (Reference NVIDIA L4 24 GB)</div>
  <svg viewBox="0 0 720 326" width="100%" role="img" aria-label="Horizontal bar chart showing planted-issues recall from 0.5B to 30B MoE on an NVIDIA L4 GPU" style="display: block; max-width: 720px; height: auto; font-family: Inter, system-ui, sans-serif;">
    <text x="0" y="20" fill="currentColor" opacity="0.65" font-size="11.5" font-weight="600">Self-Hosted Model</text>
    <text x="195" y="20" fill="currentColor" opacity="0.65" font-size="11.5" font-weight="600">Planted Recall (n=3)</text>
    <text x="448" y="20" fill="currentColor" opacity="0.65" font-size="11.5" font-weight="600">Recall · Med. Latency · Findings (PI/CC)</text>
    <line x1="195" y1="30" x2="195" y2="300" stroke="currentColor" stroke-opacity="0.2" stroke-width="1"/>
    <line x1="291" y1="30" x2="291" y2="300" stroke="currentColor" stroke-opacity="0.1" stroke-dasharray="3 3"/>
    <line x1="387" y1="30" x2="387" y2="300" stroke="currentColor" stroke-opacity="0.1" stroke-dasharray="3 3"/>
    <line x1="435" y1="30" x2="435" y2="300" stroke="currentColor" stroke-opacity="0.15" stroke-dasharray="3 3"/>
    <text x="0" y="58" fill="currentColor" font-size="12.5" font-weight="600">qwen3-coder:30b (MoE)</text>
    <rect x="195" y="44" width="240" height="20" rx="4" fill="#0ea5e9"/>
    <text x="448" y="58" fill="currentColor" font-size="12" opacity="0.88">100% · 477.5s · 60 / 29</text>
    <text x="0" y="90" fill="currentColor" font-size="12.5" font-weight="700">gemma4:26b (MoE) ★</text>
    <rect x="195" y="76" width="240" height="20" rx="4" fill="#10b981"/>
    <text x="448" y="90" fill="currentColor" font-size="12" font-weight="600">100% · 210.2s · 35 / 13 (Best L4)</text>
    <text x="0" y="122" fill="currentColor" font-size="12.5" font-weight="600">qwen3.5:9b (Dense)</text>
    <rect x="195" y="108" width="192" height="20" rx="4" fill="#38bdf8"/>
    <text x="448" y="122" fill="currentColor" font-size="12" opacity="0.88">80% · 443.2s · 30 / 11</text>
    <text x="0" y="154" fill="currentColor" font-size="12.5" font-weight="600">qwen2.5-coder:7b</text>
    <rect x="195" y="140" width="192" height="20" rx="4" fill="#38bdf8"/>
    <text x="448" y="154" fill="currentColor" font-size="12" opacity="0.88">80% · 463.6s · 51 / 28</text>
    <text x="0" y="186" fill="currentColor" font-size="12.5" font-weight="600">qwen3.5:4b (Dense)</text>
    <rect x="195" y="172" width="224" height="20" rx="4" fill="#38bdf8"/>
    <text x="448" y="186" fill="currentColor" font-size="12" opacity="0.88">80–100% · 352.9s · 38 / 32</text>
    <text x="0" y="218" fill="currentColor" font-size="12.5" font-weight="600">qwen2.5-coder:3b</text>
    <rect x="195" y="204" width="96" height="20" rx="4" fill="#f59e0b"/>
    <text x="448" y="218" fill="currentColor" font-size="12" opacity="0.88">40% (1 timeout) · 0–9 false claims</text>
    <text x="0" y="250" fill="currentColor" font-size="12.5" font-weight="600">qwen2.5-coder:1.5b</text>
    <rect x="195" y="236" width="48" height="20" rx="4" fill="#f97316"/>
    <text x="448" y="250" fill="currentColor" font-size="12" opacity="0.88">20% · 156.6s · 16 / 12</text>
    <text x="0" y="282" fill="currentColor" font-size="12.5" font-weight="600">qwen2.5-coder:0.5b</text>
    <rect x="195" y="268" width="6" height="20" rx="2" fill="#ef4444"/>
    <text x="448" y="282" fill="#ef4444" font-size="12" font-weight="600">TIMEOUT (&gt;900s, uncapped loop)</text>
    <text x="195" y="316" fill="currentColor" opacity="0.55" font-size="10.5">0%</text>
    <text x="282" y="316" fill="currentColor" opacity="0.55" font-size="10.5">40%</text>
    <text x="378" y="316" fill="currentColor" opacity="0.55" font-size="10.5">80%</text>
    <text x="422" y="316" fill="currentColor" opacity="0.55" font-size="10.5">100%</text>
  </svg>
</div>

| Model | Architecture | Planted Recall | Clean False Claims | Median Findings (PI / CC) | Median Latency | Median Tokens | Min User Hardware |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: | :--- |
| **`qwen3-coder:30b`** | 30B MoE (3.3B active) | 100% (n=3) | 0 (n=3) | 60 / 29 | 477.5s | 89,113 | 24 GB VRAM / 32 GB Mac |
| **`gemma4:26b`** | 26B MoE (3.8B active) | 100% (n=3) | 0 (n=3) | 35 / 13 | 210.2s | 83,250 | 24 GB VRAM / 32 GB Mac |
| **`qwen3.5:9b`** | 9B Dense | 80% (n=3) | 0 (n=3) | 30 / 11 | 443.2s | 79,860 | 8–12 GB VRAM / 16 GB Mac |
| **`qwen2.5-coder:7b`** | 7B Dense | 80% (n=3) | 0 (n=3) | 51 / 28 | 463.6s | 83,289 | 8 GB VRAM / 16 GB Mac |
| **`qwen3.5:4b`** | 4B Dense | 80–100% (n=3) | 0–1 (n=3) | 38 / 32 | 352.9s | 85,665 | 6–8 GB VRAM / 8 GB Mac |
| **`qwen2.5-coder:3b`** | 3B Dense | 40% (n=2/3, 1 timeout) | 0–9 (n=3) | 35 / 24 | 219.9s | 66,873 | 4–6 GB VRAM / 8 GB Mac |
| **`qwen2.5-coder:1.5b`** | 1.5B Dense | 20% (n=3) | 0 (n=3) | 16 / 12 | 156.6s | 65,160 | 2–4 GB VRAM / 8 GB Mac |
| **`qwen2.5-coder:0.5b`** | 0.5B Dense | TIMEOUT (>900s, n=0/1) | — | — / — | >900s (timeout) | — | 2 GB VRAM / CPU |

> [!TIP]
> **Two Practical Local Insights:**
> 1. **MoE beats dense on 24 GB workstations:** Because `gemma4:26b` activates only `3.8B` parameters per token, it delivered **100% recall** with **`~2.1x` lower median latency** (`210.2s`) than dense `qwen3.5:9b` (`443.2s`) and roughly half the finding noise of `qwen3-coder:30b`. At our measured GCP Spot L4 rate (`$0.51/hr` all-in across `6.55 hrs`), rented cloud GPU compute equals `~$0.03/run` for `gemma4:26b` (`~$0.20` for a `366`-file `qwen3.5:9b` self-audit); local workstation/Mac hardware remains `$0.00` API cost.
> 2. **Minimum Model Floor (`>= 4B` small repos, `>= 9B / 26B MoE` full repos):** Models below `4B` exhibit sharp recall collapse and degenerate repetition loops (`qwen2.5-coder:0.5b` timed out after agent 1/13). For large repositories sending `80k–91k` prompt tokens per specialist, also ensure `>= 128K` native context (`qwen3.5:4b`, `qwen3.5:9b`, `gemma4:26b`, `qwen3-coder:30b`); `32K` models like `qwen2.5-coder:7b` are best limited to small repos or focused profiles.

## Zero-Framework Deterministic Runtime Footprint

ERBoard avoids heavyweight agent middleware (LangChain, LangGraph, CrewAI), keeping CLI startup, static analysis, and evidence slicing lightweight enough for constrained CI containers (`512 MB–1 GB` RAM):

| Command | Repository | Median Latency | Min–Max | Peak RSS RAM |
| :--- | :--- | :---: | :---: | :---: |
| `erboard _complete (n=10)` | N/A | 54.0 ms | 52.0–56.0 ms | 16.5 MB |
| `erboard analyze (n=3)` | Small (`planted-issues`) | 851.0 ms | 848.0–1278.0 ms | 76.1 MB |
| `erboard evidence (n=3)` | Small (`planted-issues`) | 871.0 ms | 852.0–891.0 ms | 76.1 MB |
| `erboard analyze (n=3)` | Medium (`erboard-docs`) | 1578.0 ms | 1391.0–3758.0 ms | 84.7 MB |
| `erboard evidence (n=3)` | Medium (`erboard-docs`) | 1680.0 ms | 1468.0–2413.0 ms | 84.7 MB |
| `erboard analyze (n=3)` | Large (`erboard`) | 1930.0 ms | 1270.0–6106.0 ms | 78.7 MB |
| `erboard evidence (n=3)` | Large (`erboard`) | 1402.0 ms | 1375.0–2192.0 ms | 78.8 MB |

### Architectural Trade-Offs

- **Bounded evidence slicing vs. open-ended agentic tool loops:** Specialists receive deterministic `12–24` file slices (`EvidenceSelector`) instead of running unbounded shell/file-read loops. This keeps token spend and latency predictable (`~$0.31` on a `366`-file repo), at the tradeoff that a bug sitting inside an unselected obscure file may not be seen in a single pass.
- **Sequential topological DAG vs. parallel burst calls:** Agents run sequentially after `repository-analyst`, trading slightly higher wall-clock latency for zero burst `HTTP 429` rate-limit storms on free tiers, clean incremental checkpoints (automatic resume / `--fresh`), and `<= 150 MB` Peak RSS.
- **Client RSS vs. local VRAM:** Peak RSS measures only the `erboard` Python process (`~82–150 MB`); when running local `--ollama`, model weights and KV cache reside in the separate Ollama server process and GPU VRAM.

## Self-Audit Performance & Precision on `erboard` (`--profile auto`)

Real-world `15`-agent dogfooding runs auditing the `erboard` codebase (`366` files / `109,710` LOC):

| Provider & Model | Runs | Findings (Total / Avg) | Median Latency | Median Tokens | Est. Cost / Run | Peak RSS | Confirmed | Legit Tradeoff | False Positive | Structural Hallucination | Actionable Precision |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **Google Gemini** (`gemini-3.5-flash-lite`) | 3 | 19 (6.3/run) | 315.0s | 961,480 | $0.3074 | 102.1 MB | 8 | 4 | 5 | 2 | 63.2% |
| **Google Vertex AI** (`gemini-3.5-flash-lite`) | 1 | 5 | 122.4s | 973,036 | $0.3089 | 113.9 MB | 2 | 3 | 0 | 0 | 100.0% |
| **OpenRouter (ZDR)** (`google/gemini-3.5-flash-lite`) | 1 | 10 | 75.0s | 1,002,837 | $0.3262 | 112.8 MB | 4 | 3 | 2 | 1 | 70.0% |
| **Ollama Cloud** (`gemma4:31b-cloud`) | 1 | 12 | 105.2s | 992,958 | $0.1429 | 92.2 MB | 6 | 4 | 1 | 1 | 83.3% |
| **Ollama Self-Hosted (L4 24 GB)** (`qwen3.5:9b`) | 1 | 30 | 1,387.8s (23.1m) | 975,109 | $0.00 | 94.0 MB | 5 | 2 | 15 | 8 | 23.3% |

> *Self-audits were measured at commit `4f603f2`; confirmed defects identified during triage were resolved prior to tagging `v0.1.0`.*

## Reproducing These Benchmarks

All numbers above are generated directly by `evals/benchmark.py` in the main repository:

```bash
# 1. Preview every planned benchmark command ($0)
uv run python -m evals.benchmark --config evals/results/benchmark_config.json --dry-run

# 2. Run zero-LLM deterministic engine benchmarks + repo scaling
uv run python -m evals.benchmark --config evals/results/benchmark_config.json --tiers engine,scaling

# 3. Run cross-provider Tier 1 evals & Tier 3 self-audits (resumable)
uv run python -m evals.benchmark \
  --config evals/results/benchmark_config.json \
  --resume evals/results/benchmarks/<timestamp_dir> \
  --tiers evals,self-audit --verbose

# 4. Re-render benchmarks.md after completing triage_sheet.csv ($0)
uv run python -m evals.benchmark --render-only evals/results/benchmarks/<timestamp_dir>
```