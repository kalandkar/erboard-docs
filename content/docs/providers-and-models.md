---
title: Providers, Models & Privacy
description: Configure Google Gemini, Vertex AI, OpenRouter (--zdr), and local/cloud Ollama models with clear data privacy controls.
section: Core Usage
---

ERBoard supports four provider layers out of the box—covering fast cloud defaults, enterprise GCP workflows, multi-model routing, and 100% air-gapped local execution.

## Supported Providers

| Provider | CLI Selection | Default Model | Required Auth | Optional Environment Variables |
| :--- | :--- | :--- | :--- | :--- |
| **Google Gemini** | `--gemini` *(default)* | `gemini-3.5-flash-lite` | `ERB_GEMINI_API_KEY` | `ERB_GEMINI_MODEL`, `ERB_LLM_MODEL`, `ERB_GEMINI_THINKING_LEVEL` |
| **Google Cloud Vertex AI** | `--vertex-ai`, `--vertex` | `gemini-3.5-flash-lite` | ADC / IAM or `ERB_VERTEX_API_KEY` | `ERB_VERTEX_PROJECT`, `ERB_VERTEX_LOCATION`, `ERB_GEMINI_THINKING_LEVEL`, `~/.erboard/vertex_locations.json` |
| **OpenRouter** | `--openrouter` | `cohere/north-mini-code:free` | `ERB_OPENROUTER_API_KEY` | `ERB_OPENROUTER_MODEL`, `ERB_OPENROUTER_BASE_URL`, `ERB_OPENROUTER_ZDR` |
| **Ollama** | `--ollama` | `qwen3.5:9b` (local), `gemma4:31b-cloud` (cloud) | None (local) or `ollama signin` (cloud) | `ERB_OLLAMA_MODEL`, `ERB_OLLAMA_BASE_URL`, `ERB_OLLAMA_REASONING_EFFORT` |

## Choosing the Right Model for Reviews

Because ERBoard orchestrates up to **24 specialist agents** that emit strict **structured JSON schemas** across **50k–120k token** repository slices, model characteristics matter more than headline benchmarks:

1. **Native Structured JSON Output (`json_schema`)**: Prioritize models with native schema-guided output. ERBoard includes `<think>`-tag stripping, JSON auto-repair, and self-healing retries, but native schema adherence finishes faster with zero retry overhead.
2. **Reasoning Models & Thinking Budgets**: Reasoning models excel at cross-file security and concurrency bugs, provided they leave enough time and output budget for the final JSON payload.
   - **Moderate / Configurable Reasoning**: `gemini-3.5-flash-lite`, `qwen3.5:9b`, and `gemma4:31b-cloud` balance accuracy and latency cleanly.
   - **Heavy Reasoning Models**: Deep reasoning models (`deepseek/deepseek-r1`, `70B+` thinking models) can spend >60s thinking on large prompts. Raise `ERB_LLM_TIMEOUT_SECONDS=180` (cloud default is `60s`) or tune `ERB_OLLAMA_REASONING_EFFORT=low` / `none`.
3. **Parameter Scale & MoE Sweet Spots** *(empirically measured on our [Benchmarks](/docs/benchmarks/#self-hosted-local-model-scaling-curve-05b--30b-moe) page)*:
   - **`< 4B` (Smoke Tests Only — Not for Audits)**: `0.5B` timed out in generation loops, `1.5B` dropped to `20%` recall, and `3B` fell to `40%` recall with up to `9` false claims. Fits in `2–4 GB` VRAM, but misses multi-file bugs.
   - **`4B–9B` Dense (Local Daily Driver)**: `qwen3.5:4b` (`6–8 GB` VRAM, `256K` context) hit `80–100%` recall on small fixtures; `qwen3.5:9b` (`8–12 GB` VRAM, `256K` context) maintains `0` false claims and completes full `366`-file self-audits offline.
   - **`24B–35B` Dense / Active MoE (Best Local & Cloud Efficiency)**: `gemma4:26b` (`3.8B` active MoE, `24 GB` VRAM) hit **100% recall** and **0 false claims** at `~2x` the speed of dense `9B`; `qwen3-coder:30b` (`3.3B` active MoE) also achieved `100%` recall with higher finding volume; `gemma4:31b-cloud`, `cohere/north-mini-code:free`, and `recursive/flint:free` bring this tier to cloud workflows.
   - **`70B+` & Frontier Models**: `llama3.3:70b`, `openai/gpt-6.2-sol`, and `anthropic/claude-sonnet-5.5` deliver deep precision for repeated pre-release audits, with `gemini-4-carbon` for one-off deep security passes and `--hiring-signals`.
4. **Large Context Window (`>= 128k`) & High TPM Quota**: `repository-analyst` commonly sends **50k–80k input tokens**, and `--hiring-signals` processes up to **120k tokens per chunk**. Models capped at `32K` (e.g., `qwen2.5-coder:7b`) handle small fixtures cleanly but truncate large repositories.

### Recommended Models by Use Case

*Treat these as verified starting points—see [Benchmarks & Performance](/docs/benchmarks/) for measured recall, latency, cost, and hardware specs across 25 tested models.*

| Use Case | Recommended Models | Why They Work Well |
| :--- | :--- | :--- |
| **Fast Default & CI/CD Gates** | `gemini-3.5-flash-lite` *(Gemini / Vertex / OpenRouter ZDR)* | Native JSON schema support, 1M context window, `100%` recall / `0` false claims in `40–55s` (`~$0.03–$0.05` small, `~$0.31` large auto). |
| **Ultra-Budget Cloud ZDR** | `openai/gpt-6-luna` *(OpenRouter ZDR, `$0.014/run`, `0` severity violations)*, `gemma4:31b-cloud` *(Ollama Cloud, `$0.015/run`, `83.3%` Tier 3 precision)*, `deepseek/deepseek-v4.1-flash-1017` *(OpenRouter ZDR, `$0.052/run`, `100%` recall)* | Low-cost per-run pricing with strong recall and verified accuracy across ZDR and Ollama Cloud routes. |
| **Deep Frontier Architecture & Security Audits** | `openai/gpt-6.2-sol` *(OpenRouter ZDR, `$0.32/run`)*, `anthropic/claude-sonnet-5.5` *(OpenRouter ZDR, `$0.50/run`)*, `gemini-4-carbon` *(Gemini, `$0.99/run`, lowest clean-repo noise)*, `kimi-k3.1-pro:cloud` *(Ollama Cloud, `$0.71/run`)* | Zero-violation precision and deep multi-file reasoning for systemic architecture, concurrency, and security audits. |
| **Free Cloud Tier (Public Repos)** | `cohere/north-mini-code:free` *(OpenRouter)*, `recursive/flint:free` *(OpenRouter)*, `gemini-3.5-flash-lite` *(AI Studio Free)* | Built for codebase investigation with `256k–1M` context and structured outputs; avoid low-TPM free endpoints (`<= 15k TPM`) on large repos. |
| **100% Offline Local (`--ollama`)** | `gemma4:26b` *(24 GB VRAM / 32 GB Mac — best local: `100%` recall in `210s`)*, `qwen3.5:9b` *(8–12 GB VRAM — default)*, `qwen3.5:4b` *(6–8 GB VRAM — lightweight)* | Zero bytes leave your machine; `gemma4:26b` hit `100%` recall in `210s` on an L4, while `qwen3.5:9b` handles full `96K` self-audits on mid-range GPUs. |
| **Large Cloud Model via Ollama** | `gemma4:31b-cloud` *(Ollama Cloud, `$0.015` small / `$0.14` large auto)*, `gpt-oss:120b-cloud` *(Ollama Cloud, `$0.019/run`)*, `kimi-k3.1-pro:cloud` *(Ollama Cloud)* | Low-cost frontier-scale inference via `ollama signin` without needing local GPU VRAM. |

> [!TIP]
> Run `erboard models` to inspect recommended and cached models for your provider, or press `<Tab>` after `--model` to browse `[RECOMMENDED]` tags directly in your terminal.


## Ready-to-Use Provider Command Recipes

### 1. Google Gemini (Google AI Studio)

```bash
# Inline one-liner
ERB_GEMINI_API_KEY="AIza..." erboard review . --model gemini-3.5-flash-lite

# Persistent shell env
export ERB_GEMINI_API_KEY="your-api-key"
erboard review .
```

### 2. Google Cloud Vertex AI (`--vertex-ai` / `--vertex`)

```bash
# Mode A: Enterprise ADC / IAM (Project Mode)
gcloud auth application-default login
erboard review . --vertex-ai --vertex-project "your-gcp-project-id" --vertex-location global

# Mode A via environment variables
export ERB_VERTEX_PROJECT="your-gcp-project-id"
export ERB_VERTEX_LOCATION="us-central1"
erboard review . --vertex-ai

# Mode B: Vertex AI Express API Key (no GCP project ID)
ERB_VERTEX_API_KEY="AQ..." erboard review . --vertex-ai
```

> [!IMPORTANT]
> **Vertex AI Dual Auth Modes Are Mutually Exclusive:** Mode A (GCP project ID + ADC/IAM) sets `api_key=None`; Mode B (`ERB_VERTEX_API_KEY`) must be used without a project ID. Passing both raises a configuration conflict.

> [!NOTE]
> **Catalog Discovery & Error Diagnostics:** `erboard models --refresh --vertex-ai` queries the global endpoint (`aiplatform.googleapis.com`) by default (respecting `ERB_VERTEX_LOCATION` for regional endpoints) and attaches the `x-goog-user-project` quota project header resolved from `ERB_VERTEX_PROJECT`, `GOOGLE_CLOUD_PROJECT`, or ADC. Billing- or region-eligibility `403` responses are classified separately from missing IAM role errors and fail fast with actionable alternative model / `--gemini` guidance.

### Controlling Reasoning Depth (`--thinking-level`)

On Google Gemini and Vertex AI, `--thinking-level` (or `ERB_GEMINI_THINKING_LEVEL`) controls model reasoning depth via `types.ThinkingConfig`:

```bash
# Override thinking depth on Gemini or Vertex AI (e.g. gemini-3.5-flash-lite defaults to minimal)
erboard review . --vertex-ai --model gemini-3.5-flash-lite --thinking-level medium

# Or set a persistent default via environment variable
export ERB_GEMINI_THINKING_LEVEL=medium
```

Accepted values are `minimal`, `low`, `medium`, `high`, and `xhigh`. Supported levels vary by model and are validated locally in offline pre-flight against `~/.erboard/completions/gemini_thinking_levels.json` (updated automatically during `erboard models --refresh`, with a built-in fallback). Legacy Gemini 2.5 and earlier models do not support `thinking_level` on `generateContent` and are blocked before calling the API.

### 3. OpenRouter (`--openrouter`)

```bash
# Frontier model via OpenRouter
ERB_OPENROUTER_API_KEY="sk-or-..." erboard review . --openrouter --model "anthropic/claude-sonnet-5.5"

# Enforced Zero Data Retention per request (attaches provider.zdr: true)
ERB_OPENROUTER_API_KEY="sk-or-..." erboard review . --openrouter --zdr --model "anthropic/claude-sonnet-5.5"

# DeepSeek reasoning model
ERB_LLM_TIMEOUT_SECONDS=180 ERB_OPENROUTER_API_KEY="sk-or-..." \
  erboard review . --openrouter --model "deepseek/deepseek-r1"
```

> [!NOTE]
> Passing `--zdr` (or setting `ERB_OPENROUTER_ZDR=1`) rejects `:free` models upfront with exit code `2` so `--zdr` runs only route through paid ZDR-eligible endpoints.

### 4. Ollama Local, Cloud & Remote LAN (`--ollama`)

```bash
# 100% Offline Local Inference
erboard review . --ollama --model "qwen3.5:9b"

# Ollama Cloud Inference (proxied via local Ollama daemon)
ollama signin
erboard review . --ollama --model "gemma4:31b-cloud"

# Remote / LAN Ollama Server
ERB_OLLAMA_BASE_URL="http://192.168.1.100:11434" erboard review . --ollama --model "llama3.3:70b"
```

### 5. Production Workflow Recipes

```bash
# CI/CD Quality Gate (exit 1 on HIGH or CRITICAL findings)
erboard review . --vertex-ai --vertex-project "$GOOGLE_CLOUD_PROJECT" \
  --thinking-level medium --fail-on high --format json \
  -o erboard-report.json --no-confirmation

# Interactive HTML Report Dashboard
erboard review . --gemini --serve

# Focused Security & Architecture Audit
erboard review . --openrouter --model "anthropic/claude-sonnet-5.5" \
  --profile security,architecture

# Offline Candidate Code Evaluation
erboard review ./candidate-submission --ollama --model "qwen3.5:9b" \
  --hiring-signals -o candidate-eval.md
```

## Data Privacy & Security for Private Repositories

### What ERBoard Controls Locally

- **Targeted Code Transmission**: Defect reviews transmit scoped 12–24 file excerpts; `--hiring-signals` transmits chunked repository source text.
- **Automatic Secret Exclusion (`.gitignore` / `.erboardignore` + Credentials)**: Honors `.gitignore` and `.erboardignore` rules and automatically excludes sensitive files (`.env`, `.env.*` except safe templates like `.env.example`, `*.pem`, `*.key`, `*.p12`, `*.pfx`, `*.jks`, `*.keystore`, `id_rsa*`, `id_ed25519*`, `*.tfvars`, `.npmrc`, `.pypirc`, `.netrc`, `credentials.json`, `keys*.json`, `secrets.*`, `service-account*.json`, `.aws/`, `.ssh/`, `.gnupg/`) locally before any prompt or context dump is constructed.
- **Deterministic Inline Secret Redaction**: Hardcoded secrets (API keys, private key blocks, JWTs, Bearer tokens, URI passwords, sensitive literal assignments) are automatically scrubbed locally to `<REDACTED_SECRET:<type>>` (preserving exact 1-based line numbers) before any prompt leaves your machine or hits `context.md` / checkpoints / reports.
- **Untrusted Repository Isolation**: Target-repository `.env` and `.erboard/agent_config.json` files are ignored by default unless explicitly opted in via `--trust-repo-env` / `--trust-repo-config`, and repository `.env` files are filtered through a strict non-privileged allowlist (never allowing API keys, base URLs, `ERB_CHROME_BINARY`, `ERB_HOME`, or `ERB_NO_CONFIRMATION`).
- **Interactive Confirmation Gate**: Interactive terminal runs display where repository context will be sent and require explicit confirmation before making LLM calls. Pass `-y` / `--no-confirmation` (or set `ERB_NO_CONFIRMATION=1`) in headless CI/CD pipelines.
- **Redacted CLI Auth & Error Output**: CLI `Auth:` lines, Vertex AI privacy notices, and fatal error panels omit raw GCP project IDs and masked API key fragments by default—showing only the configuration source to reduce accidental leakage in terminal recordings, CI logs, and screenshots.
- **Client-Side Routing Controls**: Local Ollama keeps all inference on your machine; `--vertex-ai` routes to your configured GCP project and region (Mode A uses ADC/IAM without an API key); `--openrouter --zdr` sends `provider.zdr: true` and blocks `:free` models before any wire request.

### Provider Modes & Authoritative Terms

| Mode | What ERBoard Guarantees | Where to Verify Provider Policy |
| :--- | :--- | :--- |
| **Local Ollama (`--ollama` on `localhost`)** | Zero code or metadata leaves your machine. | Local only (no external terms) |
| **Google Cloud Vertex AI (`--vertex-ai`)** | Sends code to your configured GCP project & region (no API key in Mode A); ERBoard never enables grounding, context caching, or payload logging. | [Vertex AI ZDR & Data Governance](https://docs.cloud.google.com/gemini-enterprise-agent-platform/resources/zero-data-retention) · [GCP Setup Checklist](/docs/vertex-ai-zdr/) |
| **Google Gemini (`--gemini`)** | Sends code to the Gemini Developer API. Free vs. Paid Cloud-billed projects have materially different data-handling and logging defaults. | [Gemini API Terms](https://aistudio.google.com/docs/terms) · [Logs Policy](https://aistudio.google.com/docs/logs-policy) · [Google DPA](https://business.safety.google/processorterms/) |
| **OpenRouter (`--openrouter`)** | Sends `provider.zdr: true` per request and blocks `:free` routes upfront when `--zdr` is passed. | [OpenRouter Privacy & ZDR](https://openrouter.ai/docs/privacy) · [Privacy Settings](https://openrouter.ai/settings/privacy) |
| **Ollama Cloud (`:cloud` / `-cloud`)** | Proxied through your signed-in local Ollama daemon to Ollama Cloud infrastructure (code leaves your machine). | [Ollama Privacy Policy](https://ollama.com/privacy) |

> [!IMPORTANT]
> Cloud data retention, request logging, human review, regional residency, and model-improvement policies are governed strictly by your chosen provider, billing tier, and region—not by ERBoard. Always verify the linked provider terms before auditing confidential or proprietary code.

### Local Dashboard Binding Note

By default, `erboard dashboard` binds strictly to **`127.0.0.1`** (localhost only).

To share a read-only report over Wi-Fi/LAN in standups (with an automatic terminal QR code and localhost-only write guards on `/api/triage` and `/api/export-pdf`), opt in explicitly:

```bash
erboard dashboard . --lan
```

Local POST endpoints (`/api/triage`, `/api/export-pdf`) enforce loopback CSRF checks (`Origin`/`Referer`/`Sec-Fetch-Site`), `application/json` `Content-Type`, and strict payload size caps in addition to the localhost-only write guards when `--lan` is active.
