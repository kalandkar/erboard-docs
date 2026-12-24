---
title: Vertex AI Zero Data Retention (ZDR)
description: Project-level Google Cloud checklist for pairing ERBoard's --vertex-ai flag with Google Cloud Zero Data Retention controls.
section: Core Usage
---

> [!NOTE]
> Google Cloud rebranded **Vertex AI** to **Gemini Enterprise Agent Platform** while keeping endpoints such as `aiplatform.googleapis.com` and ERBoard's `--vertex-ai` flag compatible. Policies, eligibility, and API defaults change over time—always treat Google Cloud's official [Zero Data Retention](https://docs.cloud.google.com/gemini-enterprise-agent-platform/resources/zero-data-retention) and [Data Governance](https://cloud.google.com/vertex-ai/generative-ai/docs/data-governance) documentation as authoritative. ERBoard cannot inspect or modify project-level GCP settings on your behalf.

Achieving Zero Data Retention (ZDR) on Google Cloud is a **project-level GCP configuration** that you manage outside ERBoard. The checklist below summarizes the standard GCP controls to verify with your cloud team:

## 1. Use Mode A (Project + ADC), a Billed Project, and an Explicit Region

Configure ERBoard with a billed GCP project via ADC/IAM (Mode A) and target an explicit regional endpoint (such as `us-central1` or `europe-west1`) rather than `global` or Express API keys (`AQ.`):

```bash
gcloud auth application-default login
erboard review . \
  --vertex-ai \
  --vertex-project "your-gcp-project-id" \
  --vertex-location "us-central1"
```

## 2. Disable In-Memory Caching Project-Wide

Check your project's `cacheConfig` setting and disable in-memory caching if required by your compliance posture:

```bash
PROJECT_ID="your-gcp-project-id"

curl -X PATCH \
  -H "Authorization: Bearer $(gcloud auth print-access-token)" \
  -H "Content-Type: application/json" \
  "https://us-central1-aiplatform.googleapis.com/v1/projects/${PROJECT_ID}/cacheConfig" \
  -d "{\"name\": \"projects/${PROJECT_ID}/cacheConfig\", \"disableCache\": true}"

# Verify
curl -H "Authorization: Bearer $(gcloud auth print-access-token)" \
  "https://us-central1-aiplatform.googleapis.com/v1/projects/${PROJECT_ID}/cacheConfig"
```

## 3. Request the Abuse-Monitoring Exemption (If Required)

Review Google Cloud's current abuse-monitoring logging policy and, if your organization requires an exemption, request one through your Google Cloud account team (eligibility requirements are governed by Google Cloud).

## 4. Keep Data-Storing Features Disabled

Ensure features such as Google Search grounding, explicit context caching, Live API session resumption, model tuning/datasets, and Cloud Logging request/response payload logging remain disabled on your Vertex endpoints. ERBoard does not enable any of these features.

## 5. Verify and Document for Audits

Record your `cacheConfig` verification output, logging exclusions, explicit regional endpoint, and any GCP exemption approvals as part of your internal compliance documentation.

> [!NOTE]
> **Operational Notes:**
> 1. `erboard models --refresh --vertex-ai` uses the global `aiplatform.googleapis.com` endpoint by default and sends `x-goog-user-project` (resolved from `ERB_VERTEX_PROJECT`, `GOOGLE_CLOUD_PROJECT`, or ADC) for reliable publisher model discovery.
> 2. If a gated or preview model returns a billing- or region-eligibility `403`, ERBoard classifies it separately from missing IAM roles and suggests switching to a generally available Vertex model (such as `gemini-3.5-flash-lite`, `gemini-3.8-flash`, or `gemini-4-hydrogen`) rather than modifying IAM bindings.
