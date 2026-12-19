[English](./README.md) | [简体中文](./README.zh-CN.md)

# MetricLens

**Zero-upload, browser-native multi-agent data & experimentation workbench built for the [Open Agentic Web Challenge](https://cognizant-agenticweb.devpost.com/).**

- **Live Demo (GitHub Pages)**: https://lajoyazyh.github.io/metriclens/
- **Agent Manifest**: https://lajoyazyh.github.io/metriclens/agent-manifest.json
- **Portable Network JSON**: https://lajoyazyh.github.io/metriclens/metriclens.network.json
- **Spec Compliance**: Open Agentic Web MVP Profile 0.3 (`cognizant-ai-labs/agentic-web`)
- **UI Languages**: English (default) / 简体中文 (one-click toggle)

---

## Why MetricLens?

Analysts, indie builders, and product teams routinely want to audit CSV/JSON exports, spot outliers, generate quick charts, and write executive briefs—without uploading sensitive data to a third-party backend.

**MetricLens** runs 100% client-side in your browser. It pairs a refined analytical workspace with a portable 4-agent network and registered `actions.agentTools` (`read`, `write`, and `irreversible`), executing cleanly inside the official `nsDeploy` browser runtime with **BYOK (Bring Your Own Key)** support—plus **Zero-Key Quick Demo** buttons so judges and visitors can test every tool call immediately.

---

## Multi-Agent Architecture

Defined declaratively in [`metriclens.hocon`](./metriclens.hocon) and compiled to [`metriclens.network.json`](./metriclens.network.json) via the official `build_network.mjs`:

| Agent | Role | Registered Tools |
| :--- | :--- | :--- |
| `analyst_coordinator` *(front agent)* | Coordinates workflows and synthesizes grounded answers | `website_get_workspace_state`, `data_auditor`, `viz_architect`, `report_editor` |
| `data_auditor` | Queries aggregations, applies filters, detects outliers/missing values, flags rows | `website_get_workspace_state`, `website_query_dataset`, `website_apply_filters`, `website_flag_anomaly_rows` |
| `viz_architect` | Designs and mounts interactive SVG chart cards on the canvas | `website_get_workspace_state`, `website_add_chart_card` |
| `report_editor` | Drafts grounded executive briefs and locks signed snapshots | `website_get_workspace_state`, `website_draft_executive_brief`, `website_publish_signed_report` |

## Registered `actions.agentTools`

Declared in [`agent-manifest.json`](./agent-manifest.json) and implemented in [`site-actions.js`](./site-actions.js):

| Tool | Effect | Description |
| :--- | :--- | :--- |
| `website_get_workspace_state` | `read` | Returns schema, KPIs, row counts, active filters, charts, anomalies, brief status, and state version |
| `website_query_dataset` | `read` | Runs in-browser equality filter, `groupBy`, and numeric aggregations (`sum`, `avg`, `count`, `min`, `max`) |
| `website_apply_filters` | `write` | Applies or clears workspace column filters |
| `website_flag_anomaly_rows` | `write` | Highlights anomalous `row_id` entries in the table with severity and reason |
| `website_add_chart_card` | `write` | Renders `bar`, `line`, `scatter`, or `funnel` SVG chart cards directly on the canvas |
| `website_draft_executive_brief` | `write` | Writes or updates the structured Executive Brief panel |
| `website_publish_signed_report` | `irreversible` | **Human-in-the-loop confirmation gate** — locks a timestamped snapshot and enables JSON/Markdown export |

---

## Quick Start (Local)

Zero build step required. Serve the folder with CORS enabled:

```bash
# Using Node (recommended)
node <path-to-agentic-web>/skills/agentify-website/scripts/serve_site.mjs . --port 8187

# Then open http://localhost:8187
```

### Verify Open Agentic Web Spec Conformance

```bash
node <path-to-agentic-web>/skills/agentify-website/scripts/build_network.mjs metriclens.hocon --manifest agent-manifest.json --check
node <path-to-agentic-web>/conformance/check_site.mjs https://lajoyazyh.github.io/metriclens/metriclens
```

---

## Privacy & BYOK Guarantees

- **Zero backend / zero data upload**: Built-in datasets and uploaded CSV/JSON files are parsed strictly in browser memory.
- **Visitor-controlled inference**: In Live BYOK mode, your API key stays in your browser and is never written to URLs, manifests, network JSON, or traces.
- **Confirmation gate**: `publish_signed_report` enforces a read-only preflight check (`checkPublishReport`) and opens an explicit review dialog before locking any report.

---

## Repository Structure

```text
metriclens/
├── index.html                  # Main studio UI + official runtime mount slots
├── styles.css                  # Analytical workspace + runtime theme styles
├── site.js                     # Official nsDeploy browser runtime boot & review dialog
├── site-actions.js             # Registered read/write/irreversible site actions
├── agent-manifest.json         # Public Open Agentic Web MVP 0.3 manifest
├── metriclens.hocon            # Source HOCON multi-agent graph
├── metriclens.network.json     # Compiled resolved data-only network definition
├── agent-mcp.json              # Generated static MCP metadata
├── links.json                  # Peer-link configuration
├── bridge/                     # Generated cross-site action bridge
├── .well-known/                # Generated nsdeploy discovery descriptors
├── runtime/                    # Official agentic-web patched nsDeploy runtime (Apache-2.0)
├── js/                         # app.js, state.js, datasets.js, charts.js, i18n.js
├── SUBMISSION.md               # Devpost submission copy & screenshot checklist
└── VIDEO_SCRIPT.md             # <= 2-minute human voiceover screen-recording script
```

## License & Attribution

- MetricLens application code is released under the [MIT License](./LICENSE) © 2026 `lajoyazyh`.
- The bundled `runtime/` folder is copied unchanged from [`cognizant-ai-labs/agentic-web`](https://github.com/cognizant-ai-labs/agentic-web) (derived from `cognizant-ai-labs/nsdeploy`, Apache License 2.0 — see `runtime/LICENSE.txt`).
