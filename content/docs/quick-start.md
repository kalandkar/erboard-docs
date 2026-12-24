---
title: Quick Start
description: Configure a provider and run your first defect audit, CI gate, hiring signals assessment, and dashboard.
section: Getting Started
---

Once `erboard` is installed, you can audit any repository from any directory in five quick steps.

## 1. Configure Credentials

Run the interactive setup wizard (saved to `~/.erboard/.env`), or export an API key in your shell:

```bash
erboard setup
```

Or configure inline via environment variable:

```bash
export ERB_GEMINI_API_KEY="your-gemini-api-key"
```

Prefer 100% offline local inference with zero API keys? Run with `--ollama` (requires [Ollama](https://ollama.ai/) running locally):

```bash
ollama pull qwen3.5:9b
erboard review . --ollama --model qwen3.5:9b
```

See [Configuration](/docs/configuration/) for non-interactive CI setup and layered `.env` precedence.

## 2. Run a Context-Aware Defect Review

```bash
# Audit the current directory using --profile auto (default)
erboard review .

# Or audit any target path
erboard review /path/to/my-project
```

By default, `--profile auto` statically detects your project archetypes (`cli`, `service`, `worker`, `frontend`, `library`, `tooling`) and executes only the relevant engineering review specialists.

## 3. Run Focused Profiles & CI Quality Gates

Target specific disciplines and enforce deterministic build failures with `--fail-on`:

```bash
# Composite code quality & architecture pass
erboard review . --profile quality

# Security audit that exits with code 1 on HIGH or CRITICAL findings
erboard review . --profile security --fail-on high

# Combine multiple profiles or skip individual agents
erboard review . --profile architecture,security,caching --skip devops

# Tune reasoning depth on Gemini or Vertex AI
erboard review . --vertex-ai --model gemini-3.5-flash-lite --thinking-level medium
```

## 4. Run a Full-Repository Hiring Signals Assessment

Evaluate engineering craft across 100% of a repository and generate a stakeholder hiring dossier:

```bash
erboard review /path/to/candidate-repo --hiring-signals
```

Hiring signals runs completely isolated from defect reviews and never fails a CI quality gate. See [Hiring Signals](/docs/hiring-signals/) for details.

## 5. Open Offline HTML Dashboards

View historical reviews, triage findings, inspect delta diffs, copy AI fix prompts, or export PDFs at zero token cost:

```bash
# Open Defect Review dashboard
erboard dashboard .

# Open Hiring Signals stakeholder dossier
erboard dashboard . --hiring-signals
```
