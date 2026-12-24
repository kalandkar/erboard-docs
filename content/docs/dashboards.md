---
title: Interactive HTML Dashboards & Reports
description: Self-contained offline HTML5 dashboards for defect triage, delta diffs, hiring dossiers, and one-click PDF export.
section: Workflows
---

ERBoard generates 100% offline, zero-CDN HTML5 dashboards stored locally in `~/.erboard/reports/<project-name>/`. You can open, inspect, triage, and export reports at any time with zero LLM calls.

## Opening & Serving Dashboards

By default, `erboard dashboard` binds strictly to **`127.0.0.1`** (localhost only) and serves clean intent-based routes:

- **Defect review:** `http://127.0.0.1:8765/defects` *(aliases: `/report`, `/report.html`)*
- **Hiring signals:** `http://127.0.0.1:8765/signals` *(aliases: `/hiring-signals`, `/hiring-signals-report.html`)*

```bash
# Open Defect Review dashboard for the current repository
erboard dashboard .
# Alias:
erboard reports .

# Open Hiring Signals stakeholder dossier
erboard dashboard . --hiring-signals

# Choose from all reviewed projects interactively
erboard dashboard

# Share a read-only dashboard on your local Wi-Fi (prints LAN URL + scannable terminal QR code)
erboard dashboard . --lan

# Share on LAN without printing the terminal QR code
erboard dashboard . --lan --no-qr

# Pick a custom port (still local-only on 127.0.0.1)
erboard dashboard . --port 9000
```

### Read-Only LAN Sharing & Mobile QR Code

- When `--lan` (or `--host 0.0.0.0`) is passed in an interactive terminal, ERBoard prints both the Local and LAN URLs plus a high-contrast pure-stdlib terminal QR code (disable with `--no-qr`; automatically omitted when piped/non-TTY).
- **LAN clients are strictly read-only:** `POST /api/triage` and `POST /api/export-pdf` are restricted to loopback (`127.0.0.1` / `::1`). Remote browsers attempting to edit triage receive HTTP `403` (`"Cannot edit: read-only mode (LAN)"`) and revert cleanly, while remote PDF export falls back to the client browser's native print dialog.

### Local HTTP Server Hardening

Local POST endpoints (`/api/triage` and `/api/export-pdf`) enforce strict request validation even on loopback:

- **Body size caps**: `64 KB` for `/api/triage` and `25 MB` for `/api/export-pdf`.
- **Loopback CSRF checks**: Validates `Origin`, `Referer`, and `Sec-Fetch-Site` headers (rejecting cross-origin requests with HTTP `403`).
- **Content-Type & filename hygiene**: Enforces `application/json` (`415` otherwise) and sanitizes PDF `Content-Disposition` filenames.
- **Disk write reporting**: Returns HTTP `500` with explicit error details if persisting triage updates or PDF output fails.

## Defect Review Dashboard (`report.html`)

- **Interactive Findings Explorer**: Filter by severity (`CRITICAL`–`INFO`), priority (`P0`–`P3`), category, contributor (`git blame -w`), or triage status (`Open`, `In Progress`, `Acknowledged`, `False Positive`).
- **Multiple View Modes**: Switch between Card View, Group-by-File View, Compact Table View, and **By Contributor** (`git blame -w`).
- **Multi-Agent Consensus Badges**: Highlights findings independently corroborated by multiple specialists alongside registered `ev-...` source slices.
- **Run-over-Run Delta Diffs**: Compares historical runs indexed in `manifest.json` to surface newly introduced, persistent, and resolved findings.
- **Developer Utilities**: One-click **Copy AI Fix Prompt**, **Copy as Issue**, and a **2-Option PDF Export dropdown** — **Standard Engineering PDF** (telemetry omitted by default for compact sharing) vs. **Full Report + Agent Telemetry PDF** (includes the per-agent execution & token table), preserving active WYSIWYG filter/accordion state.
- **Per-Agent Telemetry**: Inspect prompt tokens, completion tokens, latency waterfalls, and deduplication ratios.

## Hiring Signals Dashboard (`hiring-signals-report.html`)

- **Dual View Modes**: Inspect a single run or toggle **Consolidated (All Reports) View** to merge historical runs with `"Verified in X / Y reports"` badges.
- **Hero Scorecard & 4 KPI Cards**: Clickable filters for Demonstrated Strengths, Potential Signals, Actionable Polish Gaps, and Unknowns.
- **3 Stakeholder Perspective Presets**: Switch seamlessly between Executive Brief, Recruiter & Hiring Manager Lens, and Senior Engineer & Architect Lens.
- **18-Category Dimension Matrix**: Filter signals across every evaluated craft dimension.
- **Chunk Execution & Token Telemetry**: Default-collapsed collapsible table showing per-chunk execution metrics (`Live` vs. `Resumed` status pills, added/raw/deduped signal counts, duration bars with `>= 20.0s` outlier highlighting, and actual token totals reconciled with `total_usage`) in Individual Run mode, and per-run summary rows in **Consolidated (All Reports)** mode. Older reports without `chunk_executions` remain fully backward compatible.
- **Export Capabilities**: One-click **Copy Markdown (MD)** for interview loops and a **2-Option PDF Export dropdown** matching `/defects` — **Standard Hiring Dossier PDF** (telemetry hidden by default) and **Full Dossier + Execution Telemetry PDF** (expands and includes the Chunk Execution & Token Telemetry table), preserving active WYSIWYG accordion and Compact View state.

## Refreshing UI Assets & Manifests (`--refresh-ui`)

Running `--refresh-ui` rebuilds dashboard templates (`report.html`, `hiring-signals-report.html`, CSS, JS, `docs.json`) and re-indexes report manifests in under 1 second at **0 token cost**:

```bash
# Refresh Defect Review dashboard UI and re-index manifest.json
erboard dashboard . --refresh-ui

# Refresh Hiring Signals dashboard UI and re-index hiring-signals_manifest.json
erboard dashboard . --hiring-signals --refresh-ui

# Refresh all historical projects at once (ideal after upgrading ERBoard)
erboard dashboard --all --refresh-ui

# Non-serving upgrade refresh (rebuilds UI assets and manifests without starting HTTP)
erboard dashboard --all --refresh-ui --no-serve
```

Upgrading ERBoard refreshes historical `/defects` and `/signals` dashboards to UI `2.1`, unlocking `/signals` chunk telemetry and 2-option PDF export on existing reports without re-running LLMs.

> [!TIP]
> If the dashboard server is already running and you manually add or delete a report JSON file, deleting `manifest.json` (or `hiring-signals_manifest.json`) causes the server to re-scan `~/.erboard/reports/<project-name>/` dynamically on your next browser refresh.
