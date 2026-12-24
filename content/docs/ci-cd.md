---
title: CI/CD Integration
description: Run ERBoard as a deterministic engineering quality gate inside GitHub Actions and automated pipelines.
section: Workflows
---

ERBoard is designed for headless CI/CD pipelines with pure JSON `stdout`, `stderr`-only diagnostics, read-only filesystem safety, and deterministic exit codes (`0` pass, `1` quality gate violation, `2` config error).

## GitHub Actions Example

Because ERBoard is published on PyPI, **any repository** (Python, Go, TypeScript, Java, Rust, etc.) can drop in a single `uvx` step without cloning ERBoard:

```yaml
name: Engineering Review Gate

on:
  pull_request:
    branches: [ main ]

jobs:
  review:
    runs-on: ubuntu-latest
    steps:
      - name: Checkout code
        uses: actions/checkout@v4

      - name: Install uv
        uses: astral-sh/setup-uv@v3
        with:
          version: "latest"

      - name: Run Engineering Review Gate
        # Swap in --vertex-ai, --openrouter --zdr, or a self-hosted --ollama runner as needed
        env:
          ERB_GEMINI_API_KEY: ${{ secrets.ERB_GEMINI_API_KEY }}
        run: |
          uvx --python 3.13 erboard==0.2.0 review . \
            --profile quality \
            --thinking-level low \
            --fail-on high \
            --format json \
            --no-confirmation \
            -o erboard-report.json

      - name: Upload Review Artifact
        if: always()
        uses: actions/upload-artifact@v4
        with:
          name: engineering-review-report
          path: erboard-report.json
```

## CI Best Practices

- **Pin the package version (`erboard==0.2.0`)**: Keeps schema contracts and exit behavior predictable across builds.
- **Always pass `--no-confirmation` (or `ERB_NO_CONFIRMATION=1`)**: Prevents interactive privacy prompts in headless runners.
- **Capture redacted CI logs on failure**: Set `ERB_LOG_FILE=erboard-debug.jsonl` and upload it with `if: failure()` to inspect redacted diagnostic logs when a CI review fails.
- **Pick a focused profile for PR gates**: Use `--profile quality` or `--profile security,reliability` on pull requests for fast feedback, and schedule `--profile auto` or `--profile full` nightly.
- **Tune reasoning depth per job**: Pass `--thinking-level` (or set `ERB_GEMINI_THINKING_LEVEL`) on Gemini/Vertex AI jobs to balance speed vs. depth (e.g., `low` on PR checks, `medium`/`high` on nightly or release audits).
- **Rely on offline pre-flight validation**: Before making any network call, `erboard review` checks flags, profiles, `--skip` targets, `--agent-config`, and missing non-interactive credentials—failing fast with exit code `2` and pure `stderr` error panels while keeping `--format json` `stdout` clean.
- **Verify provider terms for private repositories**: Pair CI with `--vertex-ai` (using Workload Identity Federation / ADC), `--openrouter --zdr`, or a self-hosted `--ollama` runner, and review the authoritative provider policies in [Providers, Models & Privacy](/docs/providers-and-models/#data-privacy--security-for-private-repositories) before auditing proprietary code.
