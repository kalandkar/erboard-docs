---
title: ERBoard Documentation
description: Evidence-grounded, multi-agent engineering reviews locally or in CI.
section: Getting Started
---

**ERBoard (Engineering Review Board)** is a multi-agent engineering review CLI tool built to evaluate software repositories across production engineering disciplines. Rather than acting as a simple code wrapper or generic prompt assistant, ERBoard orchestrates specialized review agents—each focused on a specific discipline—operating on static repository intelligence and structured code evidence.

Specialist findings are consolidated and synthesized by a dedicated synthesis agent to eliminate duplicates, surface cross-cutting architectural themes, and derive actionable priorities (`P0`–`P3`). Findings can then be evaluated against deterministic quality gates (`--fail-on`) to enforce engineering standards locally and in CI/CD.

## Two Isolated Review Workflows

ERBoard separates review execution into two distinct pipelines designed for opposite context strategies:

| Dimension | Engineering Defect Review (`erboard review .`) | Hiring Signals Assessment (`erboard review . --hiring-signals`) |
| :--- | :--- | :--- |
| **Goal** | Uncover concrete bugs, security flaws, and architectural risks | Evaluate full-repo engineering craft, maturity, and portfolio readiness |
| **Execution Model** | Up to **24 specialist agents** in a topological DAG | **1 unified engine** (`HiringSignalAgent`) across sequential chunks |
| **Repository Ingestion** | High-signal slices of **12–24 targeted files** per discipline | **100% repository context dump** (`context.md`), chunked at `<= 120k` tokens |
| **Token Efficiency** | Narrow discipline slices avoid context explosion | All 18 dimensions evaluated in **1 pass (`1x` cost vs `18x`)** |
| **CI/CD Quality Gate** | Enforces `--fail-on` with deterministic exit codes (`0` / `1`) | Gate bypassed (always exits `0` on completion) |
| **Offline Dashboard** | `report.html` (triage, consensus badges, delta diffs) | `hiring-signals-report.html` (KPI scorecard, 3 stakeholder lenses, chunk telemetry, 2-option PDF dossier export) |

## Where to Start

- **[Installation](/docs/installation/)**: Install globally via one-line installer, `uv tool`, `pipx`, or run zero-install with `uvx`.
- **[Quick Start](/docs/quick-start/)**: Configure a provider and run your first audit in under 2 minutes.
- **[CLI Reference](/docs/cli-reference/)**: All subcommands (including `erboard logs`), `erboard review` options, Bash/Zsh/Fish/PowerShell autocomplete, quality gates, and JSON schema.
- **[Providers, Models & Privacy](/docs/providers-and-models/)**: Gemini, Vertex AI, OpenRouter (`--zdr`), and 100% offline Ollama setup and model recommendations.
- **[Agents & Review Profiles](/docs/agents-and-profiles/)**: Context-aware `--profile auto`, custom `agent_config.json`, and all 24 defect agents.
- **[Hiring Signals Assessment](/docs/hiring-signals/)**: Full-repository 18-dimension craft evaluation and stakeholder dossiers.
- **[HTML Dashboards & Reports](/docs/dashboards/)**: Self-contained offline dashboards, interactive triage, `--lan` read-only sharing & QR codes, PDF export, and `--refresh-ui`.
- **[Configuration & Env Vars](/docs/configuration/)**: Layered `.env` resolution, non-interactive setup, and every `ERB_*` variable.
- **[CI/CD Integration](/docs/ci-cd/)**: Drop-in GitHub Actions quality gate recipes.
- **[Benchmarks & Performance](/docs/benchmarks/)**: Measured recall, false-claim rates, cost/latency scaling across 25 cloud & local models, self-audit precision, and Peak RSS footprint.
- **[FAQs](/docs/faqs/)**: Design rationale, model tradeoffs, privacy boundaries, and common questions.

> [!TIP]
> Looking for internal system architecture, Mermaid flowcharts, or contributor setup? See the [main GitHub repository](https://github.com/kalandkar/erboard) (`docs/` and `HACKING.md`).