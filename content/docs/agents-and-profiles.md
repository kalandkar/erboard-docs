---
title: Agents & Review Profiles
description: How ERBoard's 24 defect review specialists, context-aware --profile auto, and agent_config.json work.
section: Workflows
---

## Profiles vs. Agents

- **Agent**: An individual domain specialist evaluating one engineering discipline (e.g., `architecture`, `caching`, `security`).
- **Profile**: A predefined execution scope resolving one or more agents. Foundation prerequisites (such as `repository-analyst`) are resolved automatically in topological order.

## Available Profiles

| Profile | Category / Scope | Resolved Agents |
| :--- | :--- | :--- |
| `auto` *(default)* | Context-Aware | Statically detects repository archetypes (`cli`, `service`, `worker`, `frontend`, `library`, `tooling`, `unknown`) and conditional signals, running only relevant specialists. |
| `full` | Comprehensive Defect Review | Executes all **24 Engineering Defect Review agents** (1 foundation `repository-analyst` + 23 specialists), excluding the isolated hiring-signals workflow. |
| `quality` | Composite Quality | `architecture`, `code-quality`, `maintainability`, `api-design` |
| `architecture` | Architecture Group | `architecture`, `api-design` |
| `performance` | Performance Group | `performance`, `scalability` |
| `reliability` | Reliability Group | `reliability`, `distributed-systems`, `event-driven-systems` |
| `security` | Application Security | `security` |
| `dependency-security` | Supply Chain | `dependency-security` |
| `data-architecture` | Data Layer | `data-architecture` |
| `caching` | Cache Engineering | `caching` |
| `testing` | Test Strategy | `testing` |
| `observability` | Telemetry & Metrics | `observability` |
| `devops` | CI/CD & Delivery | `devops` |
| `production-readiness` | Operational Safety | `production-readiness` |
| `infrastructure-cost` | Infrastructure & Cost | `infrastructure-cost` |
| `documentation` | Technical Docs | `documentation` |
| `developer-experience` | DevEx & Tooling | `developer-experience` |
| `product-engineering` | Domain & Workflows | `product-engineering` |
| `frontend-engineering` | Frontend Systems | `frontend-engineering` |
| `ai-llm-engineering` | AI/LLM Integration | `ai-llm-engineering` |
| `hiring-signals` | Hiring & Craft Signals | Isolated full-repository 18-dimension craft workflow (see [Hiring Signals](/docs/hiring-signals/)). |

### Combining Multiple Profiles & Skipping Agents

```bash
# Combine profiles (deterministic union, each agent runs once)
erboard review . --profile architecture --profile security --profile caching
erboard review . --profile architecture,security,caching

# Skip specific agents without changing your profile
erboard review . --skip devops
erboard review . --skip devops,caching
```

## Customizing `--profile auto` (`agent_config.json`)

The `auto` profile resolves `agent_config.json` through a **4-tier fallback hierarchy**:

1. `--agent-config <path>` — explicit CLI override
2. `<target-repo>/.erboard/agent_config.json` — per-repository config committed with your codebase *(opt-in via `--trust-repo-config`)*
3. `~/.erboard/agent_config.json` — global user config (auto-created on first run)
4. Built-in defaults

> [!NOTE]
> Tier 2 (`<target-repo>/.erboard/agent_config.json`) is **ignored by default** so untrusted repositories cannot silently alter or disable security specialists. Pass `--trust-repo-config` to opt in (or pass `--agent-config <path>` explicitly); if a trusted config excludes security agents, ERBoard emits a warning to `stderr`.

```json
{
  "version": 2,
  "always_include": [
    "repository-analyst", "architecture", "code-quality",
    "maintainability", "security", "dependency-security",
    "testing", "documentation", "developer-experience"
  ],
  "project_types": {
    "service": [
      "api-design", "performance", "scalability", "reliability",
      "distributed-systems", "data-architecture", "caching",
      "observability", "devops", "production-readiness",
      "infrastructure-cost", "product-engineering"
    ],
    "cli": ["performance", "reliability", "product-engineering"],
    "worker": [
      "performance", "scalability", "reliability", "distributed-systems",
      "event-driven-systems", "data-architecture", "caching",
      "observability", "devops", "production-readiness",
      "infrastructure-cost", "product-engineering"
    ],
    "frontend": [
      "frontend-engineering", "performance", "reliability",
      "caching", "product-engineering"
    ],
    "library": ["api-design", "performance", "reliability"],
    "tooling": ["performance", "reliability"],
    "unknown": ["performance", "reliability", "product-engineering"]
  },
  "conditional_signals": {
    "has_ci_or_infra": ["devops", "infrastructure-cost"],
    "has_ai_llm": ["ai-llm-engineering"],
    "has_database_or_data_layer": ["data-architecture"],
    "has_event_messaging": ["event-driven-systems"]
  },
  "exclude_agents": []
}
```

## Why Breadth (24 Agents) Is Separated from Depth (`--hiring-signals`)

Running 24 specialists over an entire multi-thousand-file codebase would overwhelm context windows and token budgets. Instead, **Engineering Defect Review** uses `EvidenceSelector` to give each specialist a scoped, high-signal slice of **12–24 files and manifests** relevant to its discipline, then deduplicates overlapping observations with `ReviewSynthesisAgent`.

By contrast, evaluating a candidate's engineering craft requires **100% repository coverage**, so [Hiring Signals](/docs/hiring-signals/) runs a separate unified 18-dimension pass over chunked full-repo dumps at `1x` token cost.

## All 24 Defect Review Agents

Every specialist depends on and consumes the structured baseline built by `repository-analyst`:

| Agent Name | Group | Dependencies | Focus Area |
| :--- | :--- | :--- | :--- |
| `repository-analyst` | `foundation` | *None* | Maps repository structure, entry points, stack, and dependencies. |
| `architecture` | `architecture` | `repository-analyst` | High-level system design, module boundaries, modularity, and cohesion. |
| `api-design` | `architecture` | `repository-analyst` | API contracts, REST conventions, error formats, and versioning. |
| `code-quality` | `quality` | `repository-analyst` | Code hygiene, antipatterns, error handling, and idiomatic practices. |
| `maintainability` | `quality` | `repository-analyst` | Technical debt, coupling, refactoring risks, and complexity. |
| `performance` | `performance` | `repository-analyst` | Algorithmic efficiency, resource utilization, and runtime bottlenecks. |
| `scalability` | `performance` | `repository-analyst` | Concurrency, horizontal scaling boundaries, and contention. |
| `reliability` | `reliability` | `repository-analyst` | Fault tolerance, retry policies, circuit breakers, and timeouts. |
| `distributed-systems` | `reliability` | `repository-analyst` | Consensus, distributed state, consistency, and network partitions. |
| `event-driven-systems` | `reliability` | `repository-analyst` | Messaging semantics, event idempotency, backpressure, and schemas. |
| `data-architecture` | `data-architecture` | `repository-analyst` | Data modeling, migrations, query patterns, and integrity constraints. |
| `caching` | `caching` | `repository-analyst` | Invalidation strategies, cache stampede risks, and TTL correctness. |
| `security` | `security` | `repository-analyst` | Injection, authentication, authorization, and secret management. |
| `dependency-security` | `dependency-security` | `repository-analyst` | Supply-chain integrity, pinned lockfiles, and dependency exposure. |
| `testing` | `testing` | `repository-analyst` | Test coverage, test pyramid balance, assertions, and isolation. |
| `observability` | `observability` | `repository-analyst` | Structured logging, metrics instrumentation, tracing, and alerts. |
| `devops` | `devops` | `repository-analyst` | CI/CD pipelines, containerization, build reproducibility, and release safety. |
| `production-readiness` | `production-readiness` | `repository-analyst` | Health checks, graceful shutdown, config validation, and runbooks. |
| `infrastructure-cost` | `infrastructure-cost` | `repository-analyst` | Resource sizing, egress patterns, unconstrained compute, and cloud costs. |
| `documentation` | `documentation` | `repository-analyst` | README completeness, API doc accuracy, and documentation drift. |
| `developer-experience` | `developer-experience` | `repository-analyst` | Local setup friction, dev toolchains, linting, and feedback loops. |
| `product-engineering` | `product-engineering` | `repository-analyst` | Domain rules, workflow completeness, edge cases, and state machines. |
| `frontend-engineering` | `frontend-engineering` | `repository-analyst` | Component architecture, state management, bundle size, and accessibility. |
| `ai-llm-engineering` | `ai-llm-engineering` | `repository-analyst` | Prompt injection, output validation, token usage, and model fallbacks. |
