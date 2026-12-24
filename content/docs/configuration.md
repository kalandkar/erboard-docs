---
title: Configuration & Environment Variables
description: 3-tier environment resolution, interactive and CI setup commands, and complete ERB_* variable reference.
section: Core Usage
---

## Layered Environment Resolution

ERBoard resolves configuration using a deterministic 3-tier precedence hierarchy:

```text
1. Shell Process Environment (Highest priority: export ERB_GEMINI_API_KEY=...)
       ↓
2. Target Repository .env (<target-repo>/.erboard/.env or <target-repo>/.env — opt-in via --trust-repo-env)
       ↓
3. Global User Configuration (~/.erboard/.env, managed by `erboard setup`)
```

> [!NOTE]
> Tier 2 (`<target-repo>/.erboard/.env` or `<target-repo>/.env`) is **ignored by default** when reviewing untrusted repositories. Pass `--trust-repo-env` to opt in; even when enabled, Tier 2 is strictly restricted to safe review-tuning overrides (model, thinking level, timeout, retry, and logging keys)—API keys, base URLs, `ERB_CHROME_BINARY`, `ERB_HOME`, `ERB_NO_CONFIRMATION`, and non-allowlisted variables are always blocked.

## Setup Commands (`erboard setup`)

### Interactive Setup

Run the interactive wizard to select a provider, save credentials to `~/.erboard/.env`, and refresh local model completion catalogs:

```bash
erboard setup
```

### Non-Interactive Setup (CI/CD & Scripts)

```bash
# 1. Google Gemini (Google AI Studio)
erboard setup --provider gemini --api-key "$GEMINI_API_KEY" --non-interactive

# 2. Google Cloud Vertex AI (Mode A — ADC / IAM with GCP Project & Region)
erboard setup --provider vertex-ai \
  --vertex-project "$GOOGLE_CLOUD_PROJECT" \
  --vertex-location global \
  --non-interactive

# 3. Google Cloud Vertex AI (Mode B — Express API Key)
erboard setup --provider vertex-ai --api-key "$VERTEX_API_KEY" --non-interactive

# 4. OpenRouter (Multi-Provider Cloud Inference)
erboard setup --provider openrouter \
  --api-key "$OPENROUTER_API_KEY" \
  --model "anthropic/claude-sonnet-5.5" \
  --non-interactive

# 5. Ollama (Local / Offline Inference)
erboard setup --provider ollama --model "qwen3.5:9b" --non-interactive
```

## Environment Variables Reference

| Variable | Description | Default |
| :--- | :--- | :--- |
| `ERB_LLM_PROVIDER` | Default LLM provider (`gemini`, `vertex-ai`, `openrouter`, `ollama`). | `gemini` |
| `ERB_GEMINI_API_KEY` | API key for Google Gemini (AI Studio). | *None* |
| `ERB_GEMINI_MODEL` | Model override for Google Gemini. | `gemini-3.5-flash-lite` |
| `ERB_GEMINI_THINKING_LEVEL` | Optional Gemini / Vertex AI reasoning depth (`minimal`, `low`, `medium`, `high`, `xhigh`). Overridden by CLI `--thinking-level`. Safe to set in Tier 2 repo `.env` when `--trust-repo-env` is enabled. | *None* (model default) |
| `ERB_VERTEX_PROJECT` | Google Cloud Project ID for Vertex AI (enables ADC/IAM Mode A). | *None* (or `GOOGLE_CLOUD_PROJECT`) |
| `ERB_VERTEX_LOCATION` | Region slug for Vertex AI (cataloged in `~/.erboard/vertex_locations.json`). | `global` (or `GOOGLE_CLOUD_LOCATION`) |
| `ERB_VERTEX_API_KEY` | API key for Vertex AI Express Mode (Mode B; mutually exclusive with project ID). | *None* |
| `ERB_LLM_MODEL` | Fallback model override for Gemini and Vertex AI. | *None* |
| `ERB_LLM_TIMEOUT_SECONDS` | Per-request timeout in seconds. | `60.0` (cloud), `300.0` (Ollama) |
| `ERB_LLM_MAX_RETRIES` | Maximum retry attempts on transient provider errors. | `2` |
| `ERB_OPENROUTER_API_KEY` | API key for OpenRouter inference. | *None* |
| `ERB_OPENROUTER_MODEL` | Model override for OpenRouter. | `cohere/north-mini-code:free` |
| `ERB_OPENROUTER_BASE_URL` | Base API URL for OpenRouter. | `https://openrouter.ai/api/v1` |
| `ERB_OPENROUTER_ZDR` | Enforce OpenRouter Zero Data Retention (`1`, `true`, `yes`). Rejects `:free` models. | `false` |
| `ERB_OLLAMA_MODEL` | Model override for Ollama. | `qwen3.5:9b` |
| `ERB_OLLAMA_BASE_URL` | Base API URL for local or remote LAN Ollama daemon. | `http://localhost:11434` |
| `ERB_OLLAMA_REASONING_EFFORT` | Optional reasoning effort level for Ollama (`none`, `low`, `medium`, `high`). | *None* |
| `ERB_NO_CONFIRMATION` | Skip interactive data privacy confirmation prompt (`1`, `true`, `yes`). Equivalent to `--no-confirmation`. | `false` |
| `ERB_HOME` | Parent base directory override for config, checkpoints, diagnostic logs, and reports (`$ERB_HOME/.erboard`), honored consistently across the CLI, `install.sh` / `uninstall.sh`, and `install.ps1` / `uninstall.ps1`. | `~` (`~/.erboard`) |
| `ERB_LOG_LEVEL` | Diagnostic disk log level (`DEBUG`, `INFO`, `WARNING`, `ERROR`, `OFF`). | `INFO` |
| `ERB_LOG_MAX_FILES` | Max retained `.jsonl` log files per project (clamped `1–1000`). | `30` |
| `ERB_LOG_FILE` | Explicit `.jsonl` log path override (useful in CI; never pruned). | *None* |
| `ERB_PWSH_PROFILE` | Optional custom PowerShell profile path override for `erboard completion install/uninstall powershell`. | *Auto-detected* |
| `ERB_CHROME_BINARY` | Path or executable name of Chromium/Chrome/Edge for headless HTML-to-PDF export. | *Auto-detected* |
