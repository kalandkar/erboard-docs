---
title: CLI Reference & Quality Gates
description: Complete reference for ERBoard commands, review options, shell autocomplete, priority derivation, exit codes, and JSON output.
section: Core Usage
---

The ERBoard CLI entry point is `erboard`.

## Commands

| Command | Arguments | Description |
| :--- | :--- | :--- |
| `erboard review` | `<repository>` | Execute an AI engineering review on the target directory. |
| `erboard dashboard` | `[repository_or_project]` | Open or serve local HTML dashboard (`127.0.0.1` default; `/defects` or `/signals` with `--hiring-signals`). Omit target to choose interactively, pass `--lan` for read-only LAN sharing with QR code (`--qr`/`--no-qr`), `--refresh-ui` to rebuild UI assets without LLM calls, or `--all` to refresh all projects. |
| `erboard reports` | `[repository_or_project]` | Alias for `erboard dashboard` — view, serve (`127.0.0.1` default, `/defects` & `/signals`, `--lan` read-only + QR), or refresh historical evaluation reports. |
| `erboard logs` | `[target] [-f\|--follow] [--copy <dest>] [--path] [--list] [--raw] [--level] [--agent]` | Browse, inspect, copy, or live-follow redacted per-session JSONL diagnostic logs under `~/.erboard/logs/`. |
| `erboard analyze` | `<repository>` | Perform static repository analysis and output structure intelligence as JSON (supports `-o` / `--output <file>`). |
| `erboard evidence` | `<repository>` | Extract and display structured repository evidence items as JSON (supports `-o` / `--output <file>`). |
| `erboard setup` | *None* | Interactive or `--non-interactive` setup for LLM provider credentials and default models. |
| `erboard models` | `[--refresh] [--gemini] [--vertex-ai] [--openrouter] [--zdr] [--ollama]` | List recommended and cached LLM models or refresh provider catalogs (`~/.erboard/completions/`). |
| `erboard completion` | `[install\|show\|uninstall]` | Install, display, or remove terminal autocomplete scripts (`bash`, `zsh`, `fish`, and `powershell` for PowerShell 5.1 & `pwsh` 7+). |
| `erboard doctor` | `[--json] [--gemini] [--vertex-ai] [--openrouter] [--zdr] [--ollama] [--model]` | Run offline environment, storage, auth, and shell integration diagnostics (`0` healthy, `1` failed checks, `2` config error). |
| `erboard version` | *None* | Display the installed ERBoard version. |

## `erboard review` Options

```bash
erboard review [OPTIONS] <repository>
```

| Option | Flag(s) | Allowed Values | Default | Description |
| :--- | :--- | :--- | :--- | :--- |
| **Profile** | `--profile` | `auto`, `full`, `quality`, or domain profile (comma-separated or repeatable) | `auto` | Review profile(s) to execute. `auto` selects agents from repository context; `full` runs all 24 defect agents. |
| **Hiring Signals** | `--hiring-signals` | *Flag* | `False` | Run the isolated full-repository Hiring Signals workflow (`hiring-signals-report.html`). |
| **Skip Agents** | `--skip` | Agent name(s) | *None* | Skip individual agents (comma-separated or repeatable, e.g., `--skip devops,caching`). |
| **Agent Config** | `--agent-config` | File path | *Hierarchy* | Path to a custom `agent_config.json`, overriding automatic config lookup. |
| **Quality Gate** | `--fail-on` | `none`, `info`, `low`, `medium`, `high`, `critical` | `none` | Exit with code `1` when synthesized findings meet or exceed this severity. |
| **Format** | `--format`, `--output-format` | `terminal`, `json`, `text` | `terminal` | Output report format (`--format json` emits strictly valid JSON to `stdout`). |
| **Output File** | `--output`, `-o` | File path | *stdout* | Write formatted report to a file instead of standard output. |
| **Provider** | `--gemini` | *Flag* | *Default* | Use Google Gemini (AI Studio). |
| | `--vertex-ai`, `--vertex` | *Flag* | `False` | Use Google Cloud Vertex AI. |
| | `--openrouter` | *Flag* | `False` | Use OpenRouter multi-provider API. |
| | `--zdr` | *Flag* | `False` | Enforce OpenRouter Zero Data Retention (`provider.zdr: true`). OpenRouter only; rejects `:free` models. |
| | `--ollama` | *Flag* | `False` | Use local, LAN, or Cloud Ollama inference. |
| **Vertex Options** | `--vertex-project` | GCP project ID | *None* | Google Cloud Project ID for Vertex AI (ADC authentication). |
| | `--vertex-location` | Region slug | `global` | Vertex AI regional endpoint (e.g., `global`, `us-central1`, `eu`). |
| **Model** | `--model` | String | *Provider default* | Override the default LLM model name. |
| **Thinking Level** | `--thinking-level` | `minimal`, `low`, `medium`, `high`, `xhigh` | *Model default* (or `ERB_GEMINI_THINKING_LEVEL`) | Controls Gemini and Vertex AI reasoning depth (`types.ThinkingConfig`). Overrides `ERB_GEMINI_THINKING_LEVEL`. Emits a `stderr` warning and continues normally when passed with `--openrouter` or `--ollama`. Displays `Model: <model> (thinking: <level>)` in the run header when set. |
| **Serve Dashboard** | `--serve`, `--open` / `--no-serve`, `--no-open` | *Flag* | *Interactive TTY* | Serve the HTML dashboard locally via HTTP and open in the default browser. |
| **Refresh UI** | `--refresh-ui` | *Flag* | `False` | Overwrite dashboard UI assets (`report.html`, `style.css`, `main.js`, `docs.json`) with latest packaged versions. |
| **Fresh Start** | `--fresh` | *Flag* | `False` | Discard any saved checkpoint and start a fresh review from scratch. |
| **Fail Fast** | `--fail-fast` | *Flag* | `False` | Abort immediately if any specialist agent fails. |
| **Debug** | `--debug` | *Flag* | `False` | Emit diagnostics (provider latency, retries, Gemini/Vertex AI thinking-level traces, Ollama thinking trace) to `stderr` **and** upgrade the active `.jsonl` disk log to `DEBUG`. |
| **Skip Confirmation** | `-y`, `--yes`, `--no-confirmation` | *Flag* | `False` | Skip interactive data privacy confirmation prompt before sending code (also honors `ERB_NO_CONFIRMATION=1`). |
| **Trust Repo Env** | `--trust-repo-env` | *Flag* | `False` | Opt in to loading allowlisted review-tuning overrides from `<repo>/.erboard/.env` or `<repo>/.env` (API keys, base URLs, `ERB_CHROME_BINARY`, `ERB_HOME`, `ERB_NO_CONFIRMATION`, and non-allowlisted vars are always blocked). |
| **Trust Repo Config** | `--trust-repo-config` | *Flag* | `False` | Opt in to loading `<repo>/.erboard/agent_config.json` for `--profile auto` (ignored by default for untrusted repos; emits a `stderr` warning if security agents are excluded). |

> [!NOTE]
> Provider flags, `--model`, `--debug`, and `-y`/`--yes`/`--no-confirmation` may also be supplied before the subcommand (e.g., `erboard -y --debug review .`).

## `erboard dashboard` / `reports` Options

```bash
erboard dashboard [OPTIONS] [repository_or_project]
```

| Option | Flag(s) | Allowed Values | Default | Description |
| :--- | :--- | :--- | :--- | :--- |
| **Hiring Signals** | `--hiring-signals` | *Flag* | `False` | Open the Hiring Signals dossier (`/signals`) instead of Defect Review (`/defects`). |
| **Refresh UI** | `--refresh-ui` | *Flag* | `False` | Rebuild dashboard templates, assets, and manifests without LLM calls. |
| **All Projects** | `--all` | *Flag* | `False` | Refresh UI assets and manifests across all reviewed projects (combine with `--refresh-ui`). |
| **Host** | `--host` | IP / Hostname | `127.0.0.1` | Bind address for the HTTP server (loopback only by default). |
| **LAN Sharing** | `--lan` | *Flag* | `False` | Bind to `0.0.0.0` for read-only Wi-Fi/LAN standup sharing and print LAN URL + terminal QR code. |
| **Terminal QR** | `--qr`, `--no-qr` | *Flag* | `True` *(with `--lan`)* | Print or suppress the scannable terminal QR code when `--lan` (or `--host 0.0.0.0`) is enabled. |
| **Port** | `--port` | Integer | `8765` | HTTP port for the local dashboard server. |
| **Open Browser** | `--open`, `--no-open` | *Flag* | `True` | Automatically launch the dashboard URL in your default browser. |
| **Serve HTTP** | `--serve`, `--no-serve` | *Flag* | `True` | Start the local HTTP server (`--no-serve` prints/refreshes file paths without serving). |

## Terminal Autocomplete (`<Space>` & `<Tab>`)

ERBoard ships with fast, cache-backed shell autocomplete for `bash`, `zsh`, `fish`, and `powershell` (PowerShell 5.1 & `pwsh` 7+), ordered by practical relevance and backed by locally cached model catalogs in `~/.erboard/completions/`.

`--thinking-level` autocompletes dynamically in all four shells, filtering allowed levels for the selected `--model` using `~/.erboard/completions/gemini_thinking_levels.json` (refreshed automatically from Google AI Studio's `thinking.md` during `erboard models --refresh` for Gemini/Vertex AI, with a built-in offline fallback):

```bash
# Auto-detect shell and install completions
erboard completion install

# Install for a specific shell
erboard completion install bash
erboard completion install zsh
erboard completion install fish
erboard completion install powershell

# Print completion script to stdout
erboard completion show zsh
erboard completion show powershell

# Remove completions and shell hooks
erboard completion uninstall
```

On PowerShell, activate newly installed completions by reloading your profile (`. $PROFILE`) or restarting PowerShell.

## Diagnostic Logs (`erboard logs`)

ERBoard automatically writes redacted per-run JSONL diagnostic logs under `~/.erboard/logs/<project-slug>-<hash>/` (and `_global/` for non-repository commands), alongside 0-byte `_live/*.pid<PID>` markers for active runs. Inline secret literals and user home directory paths (`~`) are scrubbed before hitting disk, and rolling retention enforces up to `30` log files per project and a `100 MB` global cap.

```bash
erboard logs                 # Interactive project & session picker/pager
erboard logs .               # Inspect logs for the current repository
erboard logs . -f            # Live-follow an active review in another terminal
erboard logs . --copy .      # Safely copy latest redacted .jsonl log for bug reports
erboard logs --path          # Print path to newest log file
erboard logs . --raw --level WARNING
```

## Findings & Quality Gates

### Synthesized Finding Fields

Each consolidated finding includes:

- `id`: Unique finding identifier (e.g., `rel:1`, `sec:2`).
- `finding_ids`: Source specialist finding IDs preserving consensus provenance (e.g., `["reliability:1", "caching:2"]`).
- `title`, `summary`, `impact`, `recommendation`: Concrete defect description and actionable fix guidance.
- `category`: Engineering discipline (e.g., `security`, `reliability`, `code-quality`).
- `severity`: Impact rating (`CRITICAL`, `HIGH`, `MEDIUM`, `LOW`, `INFO`).
- `confidence`: Calibrated score between `0.0` and `1.0`.
- `priority`: Deterministically derived urgency (`P0`–`P3`).
- `evidence_ids` / `evidence`: Registered `ev-...` keys and file/line references.

### Priority Derivation Matrix

Priorities are calculated deterministically from **Severity** and **Confidence**:

| Severity | Confidence `>= 0.8` | Confidence `0.5 <= c < 0.8` | Confidence `< 0.5` |
| :--- | :---: | :---: | :---: |
| **CRITICAL** | **P0** | **P1** | **P2** |
| **HIGH** | **P1** | **P2** | **P3** |
| **MEDIUM** | **P2** | **P3** | **P3** |
| **LOW** | **P3** | **P3** | **P3** |
| **INFO** | **P3** | **P3** | **P3** |

### Quality Gate Thresholds (`--fail-on`)

| Threshold | Gate Fails (Exit Code `1`) On |
| :--- | :--- |
| `none` *(default)* | Never fails (always exits `0` on completion). |
| `info` | `INFO`, `LOW`, `MEDIUM`, `HIGH`, or `CRITICAL`. |
| `low` | `LOW`, `MEDIUM`, `HIGH`, or `CRITICAL`. |
| `medium` | `MEDIUM`, `HIGH`, or `CRITICAL`. |
| `high` | `HIGH` or `CRITICAL`. |
| `critical` | `CRITICAL` only. |

### Exit Code Contract

- **`0`**: Review completed and quality gate passed.
- **`1`**: Review completed, but one or more findings violated `--fail-on`.
- **`2`**: Invalid CLI options or configuration failure (exits before any LLM network call).
- **`130`**: Cancelled by user (`SIGINT` / `Ctrl+C`).

### Offline Pre-Flight Validation & Error Panels

`erboard review` validates all locally verifiable options in a single 100% offline pass (zero network calls) **before** showing the interactive Data Privacy confirmation prompt:

- Repository path existence and directory check
- OpenRouter `--zdr` compatibility (rejects `:free` models and non-OpenRouter providers)
- `--profile` values and `--skip` agent names (protecting `repository-analyst` from being skipped)
- `--thinking-level` values and local per-model compatibility (rejecting unsupported levels or legacy `gemini-2.5-*` models before calling the API)
- `--agent-config` file existence and JSON/schema parsing
- Non-interactive missing provider credentials (preserving interactive TTY `erboard setup` / API-key prompts)

Validation is completely silent on the happy path (no banner or spinner). On parse-time typos—unknown flags, unknown subcommands, invalid choices, or missing arguments—ERBoard renders a single `stderr`-only Rich error panel (exit code `2`, keeping `--format json` `stdout` pure) with `Did you mean:` fuzzy suggestions and a copy-pasteable reconstructed `Suggested command:` that automatically redacts sensitive argument values (`--api-key`, `-k`, `--token`, `--password`, `--secret`) to `<REDACTED>`.

## Progress, Checkpoints & Cancellation

- **Live Progress**: Displays stage-by-stage Rich terminal progress to `stderr` (keeping `stdout` pure for JSON piping). Interactive terminal runs show a transient startup spinner after privacy confirmation (suppressed in `--format json` and non-TTY runs), actual repository scan timing, and live elapsed timers (`(12s)`, `(1m 04s)`) on active specialist agents, retry countdowns, and synthesis spinners.
- **Privacy-Safe Auth Output**: Terminal `Auth:` lines, the Vertex AI privacy notice, and fatal error `Using:` lines automatically omit raw GCP project IDs and masked API key fragments—showing only the configuration source (e.g., `~/.erboard/.env` or env/CLI override).
- **Automatic Resume**: Reviews persist incremental checkpoints after each completed agent. Re-running resumes automatically from where you stopped; pass `--fresh` to discard saved state and start over.
- **Clean `Ctrl+C` Cancellation**: Pressing `Ctrl+C` restores the terminal, preserves completed checkpoint work, exits cleanly with code `130`, and never writes corrupt partial JSON.

## JSON Output Schema

```bash
erboard review . --format json
```

```json
{
  "repository": "my-service",
  "summary": "The repository exhibits solid modular boundaries but lacks timeout policies on outbound HTTP calls.",
  "themes": [
    {
      "title": "Unbounded External Calls",
      "summary": "Multiple services make unmonitored external calls without timeout configurations.",
      "finding_ids": ["rel:1"]
    }
  ],
  "findings": [
    {
      "id": "rel:1",
      "finding_ids": ["reliability:1"],
      "title": "Missing HTTP client request timeouts",
      "summary": "Outbound HTTP requests in the payment integration client do not declare explicit timeouts.",
      "impact": "Slow third-party responses can exhaust thread pools and cascade failures.",
      "recommendation": "Configure explicit connect and read timeouts (e.g., 5 seconds) on all client instances.",
      "category": "reliability",
      "severity": "high",
      "confidence": 0.95,
      "priority": "p1",
      "evidence_ids": ["ev-pyproject", "ev-payment-client"],
      "evidence": ["src/clients/payment.py:45"]
    }
  ],
  "statistics": {
    "agents_executed": 24,
    "raw_findings": 42,
    "consolidated_findings": 14,
    "themes": 3,
    "total_tokens": 58420,
    "prompt_tokens": 46100,
    "completion_tokens": 12320
  },
  "policy": {
    "fail_on": "high",
    "matching_finding_ids": ["rel:1"],
    "passed": false
  },
  "duration_seconds": 18.42
}
```
