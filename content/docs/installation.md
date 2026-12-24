---
title: Installation
description: Install ERBoard globally on Linux, macOS, or Windows, or run without installing via uvx.
section: Getting Started
---

ERBoard can be installed globally as a standalone CLI tool or executed without installing via `uvx`.

## Prerequisites

- **Operating System**: Linux (`x86_64`, `aarch64`), macOS (Intel, Apple Silicon), or native Windows (PowerShell 5.1+ / PowerShell 7+, or WSL).
- **Python**: Version `3.13` (strictly required by core dependencies and typing constructs).
- **Package Manager (Recommended)**: [`uv`](https://docs.astral.sh/uv/) or [`pipx`](https://pipx.pypa.io/) for isolated tool installation.
- **LLM Access**: Any supported cloud provider (Google Gemini, Google Cloud Vertex AI, OpenRouter) or local [Ollama](https://ollama.ai/). See [Providers & Models](/docs/providers-and-models/).

> [!IMPORTANT]
> ERBoard requires **Python 3.13**. Standalone tool installations via `uv tool` or `pipx` must target a Python 3.13 runtime (for example, `uv python install 3.13` or `--python 3.13`).

## Option A: One-Line Installer (Recommended)

### Linux, macOS, or WSL

```bash
curl -fsSL https://raw.githubusercontent.com/kalandkar/erboard/main/install.sh | bash
```

The installer detects `uv`, `pipx`, or Python `3.13`, installs the standalone executable to `~/.local/bin/erboard`, configures shell autocomplete, and prompts to set up your credentials.

### Native Windows (PowerShell 5.1+ / PowerShell 7+)

```powershell
powershell -ExecutionPolicy ByPass -c "irm https://raw.githubusercontent.com/kalandkar/erboard/main/install.ps1 | iex"
```

To pass options through the one-line installer:

```powershell
# Skip interactive setup prompt
& ([scriptblock]::Create((irm https://raw.githubusercontent.com/kalandkar/erboard/main/install.ps1))) -NoSetup

# Automatically install uv if missing
& ([scriptblock]::Create((irm https://raw.githubusercontent.com/kalandkar/erboard/main/install.ps1))) -InstallUv -NoSetup
```

Supported installer flags:

- `-InstallUv`: Automatically install `uv` if missing without prompting (or set `$env:ERB_INSTALL_UV="1"`).
- `-NoSetup`: Skip the interactive `erboard setup` credential wizard (or set `$env:ERB_NO_SETUP="1"`).
- `-NoCompletion`: Skip shell autocompletion setup (or set `$env:ERB_NO_COMPLETION="1"`).
- `-Help`: Show usage instructions.

#### Windows Notes

- **PATH Persistence**: `install.ps1` appends the tool bin directory (`uv tool dir --bin` or `%USERPROFILE%\.local\bin`) to your User `PATH`. Restart your terminal for changes to take effect.
- **Execution Policy**: `irm ... | iex` streams the script in-session and is not blocked by `Restricted` or `RemoteSigned` execution policies.
- **Shell Autocompletion**: `install.ps1` automatically installs native `<Tab>` / `<Space>` PowerShell 5.1 / `pwsh` 7+ autocomplete whenever the persistent execution policy allows local scripts (`RemoteSigned`, `Unrestricted`, or `Bypass`), and also configures Git Bash (`~/.bashrc`) if present. If the policy is `Restricted`, `install.ps1` prints copy-paste commands to enable it (`Set-ExecutionPolicy -Scope CurrentUser -ExecutionPolicy RemoteSigned` + `erboard completion install powershell`) or load completions for the current session only (`erboard completion show powershell | Out-String | Invoke-Expression`).

## Option B: Global Install via `uv tool` or `pipx` (PyPI)

```bash
# Using uv (fastest — installs from PyPI)
uv tool install --python 3.13 erboard

# Using pipx (from PyPI)
pipx install erboard

# Bleeding edge (directly from GitHub main branch; requires git on PATH)
uv tool install --python 3.13 git+https://github.com/kalandkar/erboard.git
```

## Option C: Run Without Installing (`uvx`)

Try ERBoard with nothing installed permanently. `uv` downloads the PyPI package into a temporary cached environment across Linux, macOS, and Windows:

```bash
# Run the latest release from PyPI
uvx --python 3.13 erboard review .

# Pin a specific release version
uvx --python 3.13 erboard==0.2.0 review .

# Run unreleased main branch directly from GitHub
uvx --python 3.13 --from git+https://github.com/kalandkar/erboard.git erboard review .
```

Pass an API key inline for a one-off run without creating `~/.erboard/.env`:

```bash
# Linux, macOS, or WSL (Bash / Zsh)
ERB_GEMINI_API_KEY="your_key" uvx --python 3.13 erboard review .
```

```powershell
# Native Windows (PowerShell)
$env:ERB_GEMINI_API_KEY="your_key"; uvx --python 3.13 erboard review .
```

Reports are persisted to `-o <file>` or `~/.erboard/reports/`, so they remain available after the temporary `uvx` environment exits.

## Verify Installation

```bash
erboard version
erboard doctor
```

## Upgrading ERBoard

```bash
# Upgrade via uv tool (or pipx upgrade erboard)
uv tool upgrade erboard

# Refresh saved offline dashboards to the latest UI assets (0 tokens)
erboard dashboard --all --refresh-ui --no-serve
```

## Uninstallation

> [!CAUTION]
> Passing `--purge` (Linux/macOS) or `-Purge` (Windows) permanently deletes `~/.erboard`, removing all saved API keys, custom `agent_config.json` files, diagnostic logs (`~/.erboard/logs/`), and historical review reports.

### Linux, macOS, or WSL

```bash
# One-line uninstaller (keeps ~/.erboard data by default unless --purge is chosen)
curl -fsSL https://raw.githubusercontent.com/kalandkar/erboard/main/uninstall.sh | bash

# Or uninstall via package manager
uv tool uninstall erboard
# or: pipx uninstall erboard
```

Both `install.sh` and `uninstall.sh` treat `ERB_HOME` consistently as the parent directory (`$ERB_HOME/.erboard`), reject unknown CLI flags with exit code `2`, and enforce strict path and symlink safety guards before `--purge` deletes data.

### Native Windows (PowerShell)

```powershell
# Interactive uninstaller (prompts before removing credentials or reports)
irm https://raw.githubusercontent.com/kalandkar/erboard/main/uninstall.ps1 | iex

# Non-interactive uninstall keeping ~/.erboard configuration and reports
& ([scriptblock]::Create((irm https://raw.githubusercontent.com/kalandkar/erboard/main/uninstall.ps1))) -KeepData

# Complete wipe (removes binary + permanently deletes %USERPROFILE%\.erboard)
& ([scriptblock]::Create((irm https://raw.githubusercontent.com/kalandkar/erboard/main/uninstall.ps1))) -Purge
```

> [!NOTE]
> Looking to clone ERBoard for local development? See [Developing ERBoard (HACKING.md)](https://github.com/kalandkar/erboard/blob/main/HACKING.md).
