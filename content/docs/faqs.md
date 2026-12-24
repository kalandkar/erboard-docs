---
title: Frequently Asked Questions
description: Design rationale, multi-agent tradeoffs, token economics, determinism, and privacy answers.
section: Reference
---

## Why use `erboard review` instead of directly prompting frontier models?

ERBoard does not compete with frontier models—it **wraps them** (Gemini, Vertex AI, OpenRouter, or local Ollama) in deterministic engineering guardrails that ad-hoc chat cannot guarantee:

1. **Eliminates Single-Prompt Attention Dilution**: Asking one prompt to audit architecture, security, reliability, caching, testing, and DevOps at once causes models to skim. ERBoard runs a topological DAG (`repository-analyst` -> scoped specialists -> `ReviewSynthesisAgent`), giving each discipline dedicated context and strict boundaries.
2. **Enforces Verifiable Evidence Grounding**: Every code slice is registered with a deterministic `ev-...` evidence ID mapped to exact file/line ranges. Ungrounded or out-of-scope findings are coerced or rejected by runtime validators.
3. **Deduplicates & Prioritizes Deterministically**: Overlapping findings across specialists are collapsed into consensus findings preserving provenance, and `P0`–`P3` priorities are derived deterministically from a `Severity x Confidence` matrix.
4. **Built for Real Workflows & CI/CD**: Automatic secret exclusion, deterministic `--fail-on` exit codes, pure JSON `stdout`, resumable disk checkpoints, adaptive rate pacing, and offline HTML5 dashboards work out of the box.

## Why 24 defect agents and 1 hiring-signals agent?

ERBoard's 25-agent roster balances **signal-to-noise ratio, token economics, and two opposite context strategies**:

- **Why 24 defect agents (not 40+)**: Every extra specialist requires its own LLM call and context slice. Even within the 24 agents, `--profile auto` statically detects your repository archetypes so only the relevant subset executes.
- **Broad coverage inside existing prompts**: Concerns such as cloud cost optimization (`infrastructure-cost`), WCAG/ARIA accessibility (`frontend-engineering`), rollback safety (`devops`, `production-readiness`), and AI/LLM evals (`ai-llm-engineering`) are already built into existing specialists.
- **Deliberate current boundaries**: To stay lean and stack-neutral, ERBoard does not currently attempt deep multi-file Terraform/Helm IAM policy audits, GDPR/CCPA legal compliance audits, SPDX license compliance, i18n/l10n, or formal RTO/RPO disaster recovery audits.
- **Why 1 unified `hiring-signals` engine instead of 18 separate agents**: Defect hunting needs breadth over narrow 12–24 file slices. Craft evaluation requires depth across 100% of the repository. Consolidating all 18 dimensions into one chunked engine gives full-repo coverage at **`1x` token cost** instead of `18x`.

## Why 18 disciplines for Hiring Signals?

Bug counts alone do not tell a hiring panel whether a candidate writes maintainable, production-ready software. The 18 dimensions (17 universal craft dimensions + 1 adaptive archetype-specific dimension) capture what both technical interviewers and hiring managers evaluate—classified strictly into **Demonstrated Strengths**, **Potential Signals**, **Actionable Polish Gaps**, and **Unknowns** across three stakeholder lenses, without making subjective hire/no-hire claims.

## Are ERBoard's reviews deterministic—and does it replace linters or humans?

- **Deterministic envelope, probabilistic reasoning**: LLM prose is inherently probabilistic. What *is* deterministic in ERBoard is everything around the model: static repository/archetype detection, `ev-...` evidence registration, schema/category validation, `Severity x Confidence` priority math, and `--fail-on` CI exit codes.
- **Resilient checkpoints & rate-limit retries**: Checkpoints use atomic validation before hydrating evidence and exact resolved repository-path matching (preventing collisions between identically named folders). Rate-limit retries walk wrapped exception chains (`__cause__` / `__context__`) to accurately detect HTTP `429` limits and honor provider `Retry-After` delays.
- **Complements linters and humans**: Keep fast static tools (Ruff, ESLint, TypeScript, Semgrep) for syntax and AST rules. Use ERBoard for cross-file architectural, reliability, security, and craft review—with humans owning triage and merge decisions.

## Does ERBoard send private code or secrets to third-party servers?

You choose where your repository context is processed:

- **Automatic Secret Exclusion & Inline Redaction**: Honors `.gitignore` and `.erboardignore` filtering, excludes sensitive files (`.env`, `*.pem`, `*.key`, `id_rsa*`, `credentials.json`, `keys*.json`, `secrets.*`, `.aws/`, `.ssh/`, `.gnupg/`), and deterministically scrubs inline secret literals locally (`<REDACTED_SECRET:...>`) before any prompt leaves your machine.
- **Interactive Confirmation**: Terminal runs display where code will be sent and ask for explicit confirmation before calling any provider.
- **Local & Cloud Controls**: Run **100% offline via local `--ollama`** (zero data leaves your machine), route to your own GCP project and region via `--vertex-ai`, or attach per-request `provider.zdr: true` with `--openrouter --zdr`.

Cloud data retention, logging, and training policies are governed by your chosen provider and billing tier—always verify the authoritative provider links in [Providers, Models & Privacy](/docs/providers-and-models/#data-privacy--security-for-private-repositories).

## Why build a custom multi-agent engine instead of using LangChain, LangGraph, or CrewAI?

ERBoard is built directly on official model SDKs (`google-genai`, `openai`, and Ollama REST) without heavyweight orchestration middleware. That keeps CLI startup fast, minimizes dependency bloat, and gives ERBoard exact control over its topological DAG scheduler, scoped evidence slicing, self-healing JSON retries, incremental disk checkpoints, and adaptive rate pacing.
