---
title: Hiring Signals Assessment
description: Full-repository 18-dimension engineering craft assessment and stakeholder dossier generation via --hiring-signals.
section: Workflows
---

The **Hiring Signals Assessment** (`--hiring-signals`) is completely isolated from standard defect reviews: running `erboard review .` never prompts for hiring signals, and `--hiring-signals` never pollutes defect reports or fails CI quality gates.

```bash
# Assess current repository
erboard review . --hiring-signals

# Assess a candidate submission offline using local Ollama
erboard review ./candidate-submission --ollama --model "qwen3.5:9b" --hiring-signals
```

## 3-Step Full-Repository Pipeline

1. **Full Repository Context Dump (`context.md`)**:
   - Walks 100% of source files while honoring `.gitignore`/`.erboardignore` exclusions, skipping binaries and noise directories (`.git`, `node_modules`, `.venv`, `__pycache__`, `dist`, `build`, etc.), excluding sensitive credential files, and deterministically redacting inline secret literals locally (`<REDACTED_SECRET:...>`) before writing `context.md`.
   - Summarizes huge lockfiles (`uv.lock`, `package-lock.json`, `Cargo.lock`, `poetry.lock`, etc.) with metadata and a 30-line excerpt—proving lockfile discipline without burning token quotas.
   - Registers deterministic `ev-...` evidence IDs for every file so every signal cites verifiable source lines.
2. **Boundary-Safe Token Chunking (`<= 120k` tokens)**:
   - Estimates token counts and partitions the dump cleanly along file boundaries into chunks of at most **120,000 tokens** (splitting a single file into sub-parts only if that single file exceeds the chunk budget).
3. **Unified 18-Dimension Pass with `AdaptiveRatePacer` (`1x` Token Cost)**:
   - A single `HiringSignalAgent` evaluates all **18 craft dimensions** per chunk sequentially, avoiding the `18x` token cost of running 18 separate agents over the entire codebase.
   - **Zero-Config Pacing**: Paid keys and local Ollama stream back-to-back with `0s` artificial delay; if HTTP `429` limits are hit on free tiers, `AdaptiveRatePacer` dynamically paces across a rolling 60-second window.
   - Prior signal summaries are forwarded between chunks to prevent duplicates, and checkpoints are saved after each chunk so interrupted runs resume seamlessly.

## The 18 Evaluated Craft Dimensions

1. Code Craft & Professionalism
2. Repository Organization & Hygiene
3. Architecture & Technical Decision-Making
4. Testing & Verification Discipline
5. Tooling, Automation & DevEx
6. CI/CD & Delivery Maturity
7. Reliability & Operational Readiness
8. Security & Privacy Maturity
9. Documentation & Technical Communication
10. API, Integration & Interoperability
11. Data Engineering, Persistence & Messaging
12. Performance & Resource Efficiency
13. Product Thinking & Workflow Completeness
14. Collaboration & Team-Readiness Signals
15. Ownership & Engineering Judgment
16. Project Completeness & Portfolio Presentation
17. Evidence Quality & Traceable Claims
18. Project-Specific Signals *(dynamically adapted to detected archetypes such as `cli`, `service`, `worker`, or `frontend`)*

## 4 Calibrated Evidence States

ERBoard intentionally avoids subjective "hire / no-hire" verdicts. Every signal is classified strictly by observable evidence:

- **Demonstrated Strengths**: Concrete, verifiable evidence of sound engineering in the codebase.
- **Potential Signals**: Emerging strengths worth confirming in a live technical interview.
- **Actionable Polish Gaps**: Clear omissions or rough edges with guidance on closing each one.
- **Unknowns**: Areas static source code alone cannot prove (such as live incident handling or team rituals).

## 3 Stakeholder Lenses

Every hiring dossier synthesizes the evidence for three distinct audiences:

- **Executive Brief**: High-level snapshot of engineering maturity for leadership.
- **Recruiter & Hiring Manager Lens**: Non-technical summary of project clarity, completeness, and work-sample readiness.
- **Senior Engineer & Architect Lens**: Deep technical lens on modularity, testing discipline, error safety, and live interview follow-ups.

## Dedicated Output Artifacts

Stored under `~/.erboard/reports/<project-name>/`, separate from defect review files:

| Artifact | File Name | Description |
| :--- | :--- | :--- |
| **JSON Report** | `<project>_hiring-signals_report_<ddmmyyyy_hhmmss>.json` | Structured JSON containing summaries, stakeholder lenses, categorized signals, per-chunk execution telemetry (`chunk_executions`), and reconciled actual token totals (`total_usage`). |
| **Stakeholder UI** | `hiring-signals-report.html` | 100% offline executive dashboard (zero CDN). |
| **UI Assets** | `portfolio.js`, `portfolio.css` | Client-side search, cross-run synthesis, dark/light themes, and print rules. |
| **Manifest** | `hiring-signals_manifest.json` | Chronological index of historical hiring-signals runs (newest first). |

See [HTML Dashboards & Reports](/docs/dashboards/) for viewing, the collapsible **Chunk Execution & Token Telemetry** table, consolidated multi-run mode, Markdown copy, and **2-option PDF dossier export**.
